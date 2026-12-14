import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { UserNotificationItem } from "../notification/state";
import type {
  MembershipRequestItem,
  MembershipRequestStatus,
  useRequestState,
} from "./state";

type StateType = ReturnType<typeof useRequestState>;

export interface FetchSentOptions {
  scope?: "ALL" | "MINE";
  organizationId?: number;
  teamId?: number;
  seasonId?: number;
  role?: "COACH" | "PLAYER";
  status?: MembershipRequestStatus;
  page?: number;
  pageSize?: number;
  append?: boolean;
  target?: "profile" | "organization";
}

export interface CreateRequestPayload {
  teamId: number;
  seasonId: number;
  userId: number;
  role: "COACH" | "PLAYER";
  jerseyNumber?: number;
  isHeadCoach?: boolean;
  note?: string;
}

export function useRequestActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const fetchSummary = async () => {
    const axios = useApi();
    try {
      const res = await axios.get("/requests/summary");
      state.incomingPendingCount.value =
        res.data.data?.incomingPendingCount ?? 0;
    } catch {
      // silent
    }
  };

  const fetchIncoming = async (
    options: {
      status?: MembershipRequestStatus;
      page?: number;
      append?: boolean;
    } = {},
  ) => {
    const axios = useApi();
    const targetPage = options.page ?? 1;
    const isAppend = Boolean(options.append && targetPage > 1);

    if (isAppend) {
      state.incomingLoadingMore.value = true;
    } else {
      state.incomingLoading.value = true;
    }

    try {
      const res = await axios.get("/requests/incoming", {
        params: {
          page: targetPage,
          pageSize: state.pageSize.value,
          ...(options.status ? { status: options.status } : {}),
        },
      });
      const data = res.data.data;
      const incoming: MembershipRequestItem[] = data?.items ?? [];

      if (isAppend) {
        const existingIds = new Set(state.incomingItems.value.map((i) => i.id));
        state.incomingItems.value = [
          ...state.incomingItems.value,
          ...incoming.filter((i) => !existingIds.has(i.id)),
        ];
      } else {
        state.incomingItems.value = incoming;
      }

      state.incomingTotal.value = data?.total ?? incoming.length;
      state.incomingPage.value = data?.page ?? targetPage;
      if (typeof data?.pendingCount === "number") {
        state.incomingPendingCount.value = data.pendingCount;
      }
    } catch (err: any) {
      const message =
        err.response?.data?.message || "خطا در دریافت درخواست‌های دریافتی";
      handlerStore.setError(message);
    } finally {
      state.incomingLoading.value = false;
      state.incomingLoadingMore.value = false;
    }
  };

  const fetchSent = async (options: FetchSentOptions = {}) => {
    const axios = useApi();
    const targetPage = options.page ?? 1;
    const isAppend = Boolean(options.append && targetPage > 1);
    const target = options.target ?? "profile";

    const itemsRef =
      target === "organization" ? state.orgSentItems : state.sentItems;
    const totalRef =
      target === "organization" ? state.orgSentTotal : state.sentTotal;
    const pageRef =
      target === "organization" ? state.orgSentPage : state.sentPage;
    const loadingRef =
      target === "organization" ? state.orgSentLoading : state.sentLoading;
    const loadingMoreRef =
      target === "organization"
        ? state.orgSentLoadingMore
        : state.sentLoadingMore;

    if (isAppend) {
      loadingMoreRef.value = true;
    } else {
      loadingRef.value = true;
    }

    try {
      const res = await axios.get("/requests/sent", {
        params: {
          page: targetPage,
          pageSize: options.pageSize ?? state.pageSize.value,
          scope: options.scope ?? "ALL",
          ...(options.organizationId
            ? { organizationId: options.organizationId }
            : {}),
          ...(options.teamId ? { teamId: options.teamId } : {}),
          ...(options.seasonId ? { seasonId: options.seasonId } : {}),
          ...(options.role ? { role: options.role } : {}),
          ...(options.status ? { status: options.status } : {}),
        },
      });
      const data = res.data.data;
      const incoming: MembershipRequestItem[] = data?.items ?? [];

      if (isAppend) {
        const existingIds = new Set(itemsRef.value.map((i) => i.id));
        itemsRef.value = [
          ...itemsRef.value,
          ...incoming.filter((i) => !existingIds.has(i.id)),
        ];
      } else {
        itemsRef.value = incoming;
      }

      totalRef.value = data?.total ?? incoming.length;
      pageRef.value = data?.page ?? targetPage;
      return data;
    } catch (err: any) {
      const message =
        err.response?.data?.message || "خطا در دریافت درخواست‌های ارسالی";
      handlerStore.setError(message);
      return null;
    } finally {
      loadingRef.value = false;
      loadingMoreRef.value = false;
    }
  };

  const createRequest = async (payload: CreateRequestPayload) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    try {
      const res = await axios.post("/requests", payload);
      handlerStore.setSuccess(res.data.message);
      return res.data.data as
        | { mode: "DIRECT"; member: unknown }
        | { mode: "REQUEST"; request: MembershipRequestItem };
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در ارسال درخواست";
      handlerStore.setError(message);
      return null;
    } finally {
      handlerStore.loadingBtn = false;
    }
  };

  const replaceInList = (
    list: MembershipRequestItem[],
    updated: MembershipRequestItem,
  ) => list.map((item) => (item.id === updated.id ? updated : item));

  const acceptRequest = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    try {
      const res = await axios.post(`/requests/${requestId}/accept`);
      const data = res.data.data as {
        request: MembershipRequestItem;
        member: unknown;
        jerseyCleared: boolean;
      };
      if (data?.request) {
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          data.request,
        );
      }
      if (state.incomingPendingCount.value > 0) {
        state.incomingPendingCount.value -= 1;
      }
      handlerStore.setSuccess(res.data.message);
      return data;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در پذیرش درخواست";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
    }
  };

  const rejectRequest = async (requestId: number, responseNote?: string) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    try {
      const body = responseNote?.trim()
        ? { responseNote: responseNote.trim() }
        : {};
      const res = await axios.post(`/requests/${requestId}/reject`, body);
      const updated = res.data.data as MembershipRequestItem;
      if (updated) {
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          updated,
        );
      }
      if (state.incomingPendingCount.value > 0) {
        state.incomingPendingCount.value -= 1;
      }
      handlerStore.setSuccess(res.data.message);
      return updated;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در رد درخواست";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
    }
  };

  const cancelRequest = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    try {
      const res = await axios.post(`/requests/${requestId}/cancel`);
      const updated = res.data.data as MembershipRequestItem;
      if (updated) {
        state.sentItems.value = replaceInList(state.sentItems.value, updated);
        state.orgSentItems.value = replaceInList(
          state.orgSentItems.value,
          updated,
        );
      }
      handlerStore.setSuccess(res.data.message);
      return updated;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در لغو درخواست";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
    }
  };

  const fetchTeamPendingRequests = async (params: {
    teamId: number;
    seasonId: number | string;
    role: "COACH" | "PLAYER";
  }): Promise<MembershipRequestItem[]> => {
    const axios = useApi();
    try {
      const res = await axios.get("/requests/sent", {
        params: {
          scope: "ALL",
          teamId: params.teamId,
          seasonId: Number(params.seasonId),
          role: params.role,
          status: "PENDING",
          page: 1,
          pageSize: 50,
        },
      });
      return (res.data.data?.items ?? []) as MembershipRequestItem[];
    } catch {
      return [];
    }
  };

  const handleRealtimeNotification = (notification: UserNotificationItem) => {
    if (notification.entityType !== "MEMBERSHIP_REQUEST") return;
    void fetchSummary();
    state.realtimeTick.value += 1;
  };

  const reset = () => {
    state.incomingItems.value = [];
    state.incomingTotal.value = 0;
    state.incomingPage.value = 1;
    state.incomingPendingCount.value = 0;
    state.sentItems.value = [];
    state.sentTotal.value = 0;
    state.sentPage.value = 1;
    state.orgSentItems.value = [];
    state.orgSentTotal.value = 0;
    state.orgSentPage.value = 1;
    state.actionLoadingId.value = null;
  };

  return {
    fetchSummary,
    fetchIncoming,
    fetchSent,
    fetchTeamPendingRequests,
    createRequest,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    handleRealtimeNotification,
    reset,
  };
}
