import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { UserNotificationItem } from "../notification/state";
import type {
  LeagueRegistrationRequestItem,
  LeagueRegistrationRequestStatus,
  MembershipRequestItem,
  MembershipRequestStatus,
  OrganizerInviteRequestItem,
  RequestFeedItem,
  SentRequestItem,
  SentRequestType,
  useRequestState,
} from "./state";

type StateType = ReturnType<typeof useRequestState>;

export interface FetchSentOptions {
  type?: SentRequestType;
  scope?: "ALL" | "MINE";
  organizationId?: number;
  teamId?: number;
  seasonId?: number;
  role?: "COACH" | "PLAYER";
  status?: MembershipRequestStatus | LeagueRegistrationRequestStatus;
  fromDate?: string;
  toDate?: string;
  page?: number;
  pageSize?: number;
  append?: boolean;
  target?: "profile" | "organization";
}

export interface FetchIncomingOptions {
  type?: SentRequestType | "ORGANIZER_INVITE";
  organizationId?: number;
  status?: MembershipRequestStatus | LeagueRegistrationRequestStatus;
  page?: number;
  pageSize?: number;
  append?: boolean;
  target?: "profile" | "organization";
}

export interface CreateRequestPayload {
  teamId: number;
  userId: number;
  role: "COACH" | "PLAYER";
  jerseyNumber?: number;
  isHeadCoach?: boolean;
  note?: string;
}

const feedItemKey = (item: RequestFeedItem) =>
  `${item.itemType ?? "TEAM_INVITE"}-${item.id}`;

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

  const fetchIncoming = async (options: FetchIncomingOptions = {}) => {
    const axios = useApi();
    const targetPage = options.page ?? 1;
    const isAppend = Boolean(options.append && targetPage > 1);
    const target = options.target ?? "profile";

    const isOrg = target === "organization";
    const loadingRef = isOrg ? state.orgIncomingLoading : state.incomingLoading;
    const loadingMoreRef = isOrg
      ? state.orgIncomingLoadingMore
      : state.incomingLoadingMore;
    const totalRef = isOrg ? state.orgIncomingTotal : state.incomingTotal;
    const pageRef = isOrg ? state.orgIncomingPage : state.incomingPage;
    const pendingRef = isOrg
      ? state.orgIncomingPendingCount
      : state.incomingPendingCount;

    if (isAppend) {
      loadingMoreRef.value = true;
    } else {
      loadingRef.value = true;
    }

    try {
      const res = await axios.get("/requests/incoming", {
        params: {
          page: targetPage,
          pageSize: options.pageSize ?? state.pageSize.value,
          ...(options.type && options.type !== "ALL"
            ? { type: options.type }
            : {}),
          ...(options.organizationId
            ? { organizationId: options.organizationId }
            : {}),
          ...(options.status ? { status: options.status } : {}),
        },
      });
      const data = res.data.data;
      const incoming: RequestFeedItem[] = data?.items ?? [];

      if (isOrg) {
        const leagueItems = incoming as LeagueRegistrationRequestItem[];
        if (isAppend) {
          const existingIds = new Set(
            state.orgIncomingItems.value.map((i) => i.id),
          );
          state.orgIncomingItems.value = [
            ...state.orgIncomingItems.value,
            ...leagueItems.filter((i) => !existingIds.has(i.id)),
          ];
        } else {
          state.orgIncomingItems.value = leagueItems;
        }
      } else {
        if (isAppend) {
          const existingKeys = new Set(
            state.incomingItems.value.map(feedItemKey),
          );
          state.incomingItems.value = [
            ...state.incomingItems.value,
            ...incoming.filter((i) => !existingKeys.has(feedItemKey(i))),
          ];
        } else {
          state.incomingItems.value = incoming;
        }
      }

      totalRef.value = data?.total ?? incoming.length;
      pageRef.value = data?.page ?? targetPage;
      if (typeof data?.pendingCount === "number") {
        pendingRef.value = data.pendingCount;
      }
    } catch (err: any) {
      const message =
        err.response?.data?.message || "خطا در دریافت درخواست‌های دریافتی";
      handlerStore.setError(message);
    } finally {
      loadingRef.value = false;
      loadingMoreRef.value = false;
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
          ...(options.type && options.type !== "ALL"
            ? { type: options.type }
            : {}),
          ...(options.organizationId
            ? { organizationId: options.organizationId }
            : {}),
          ...(options.teamId ? { teamId: options.teamId } : {}),
          ...(options.seasonId ? { seasonId: options.seasonId } : {}),
          ...(options.role ? { role: options.role } : {}),
          ...(options.status ? { status: options.status } : {}),
          ...(options.fromDate ? { fromDate: options.fromDate } : {}),
          ...(options.toDate ? { toDate: options.toDate } : {}),
        },
      });
      const data = res.data.data;
      const incoming: SentRequestItem[] = data?.items ?? [];

      if (isAppend) {
        const existingKeys = new Set(itemsRef.value.map(feedItemKey));
        itemsRef.value = [
          ...itemsRef.value,
          ...incoming.filter((i) => !existingKeys.has(feedItemKey(i))),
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

  const replaceInList = <T extends RequestFeedItem>(list: T[], updated: T) =>
    list.map((item) =>
      feedItemKey(item) === feedItemKey(updated) ? updated : item,
    );

  const acceptRequest = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `TEAM_INVITE-${requestId}`;
    try {
      const res = await axios.post(`/requests/${requestId}/accept`);
      const data = res.data.data as {
        request: MembershipRequestItem;
        member: unknown;
        jerseyCleared: boolean;
      };
      if (data?.request) {
        const normalized: MembershipRequestItem = {
          ...data.request,
          itemType: "TEAM_INVITE",
        };
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          normalized,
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
      state.actionLoadingKey.value = null;
    }
  };

  const rejectRequest = async (requestId: number, responseNote?: string) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `TEAM_INVITE-${requestId}`;
    try {
      const body = responseNote?.trim()
        ? { responseNote: responseNote.trim() }
        : {};
      const res = await axios.post(`/requests/${requestId}/reject`, body);
      const updated = res.data.data as MembershipRequestItem;
      if (updated) {
        const normalized: MembershipRequestItem = {
          ...updated,
          itemType: "TEAM_INVITE",
        };
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          normalized,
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
      state.actionLoadingKey.value = null;
    }
  };

  const acceptLeagueInvite = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `LEAGUE_REGISTRATION-${requestId}`;
    try {
      const res = await axios.post(
        `/league-registration-requests/${requestId}/accept`,
      );
      const updated = res.data.data as LeagueRegistrationRequestItem;
      if (updated) {
        const normalized: LeagueRegistrationRequestItem = {
          ...updated,
          itemType: "LEAGUE_REGISTRATION",
        };
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          normalized,
        );
        state.orgIncomingItems.value = replaceInList(
          state.orgIncomingItems.value,
          normalized,
        );
      }
      if (state.incomingPendingCount.value > 0) {
        state.incomingPendingCount.value -= 1;
      }
      if (state.orgIncomingPendingCount.value > 0) {
        state.orgIncomingPendingCount.value -= 1;
      }
      handlerStore.setSuccess(res.data.message);
      return updated;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در پذیرش دعوت لیگ";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
      state.actionLoadingKey.value = null;
    }
  };

  const rejectLeagueInvite = async (
    requestId: number,
    responseNote?: string,
  ) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `LEAGUE_REGISTRATION-${requestId}`;
    try {
      const body = responseNote?.trim()
        ? { responseNote: responseNote.trim() }
        : {};
      const res = await axios.post(
        `/league-registration-requests/${requestId}/reject`,
        body,
      );
      const updated = res.data.data as LeagueRegistrationRequestItem;
      if (updated) {
        const normalized: LeagueRegistrationRequestItem = {
          ...updated,
          itemType: "LEAGUE_REGISTRATION",
        };
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          normalized,
        );
        state.orgIncomingItems.value = replaceInList(
          state.orgIncomingItems.value,
          normalized,
        );
      }
      if (state.incomingPendingCount.value > 0) {
        state.incomingPendingCount.value -= 1;
      }
      if (state.orgIncomingPendingCount.value > 0) {
        state.orgIncomingPendingCount.value -= 1;
      }
      handlerStore.setSuccess(res.data.message);
      return updated;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در رد دعوت لیگ";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
      state.actionLoadingKey.value = null;
    }
  };

  const cancelRequest = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `TEAM_INVITE-${requestId}`;
    try {
      const res = await axios.post(`/requests/${requestId}/cancel`);
      const updated = res.data.data as MembershipRequestItem;
      if (updated) {
        const normalized: MembershipRequestItem = {
          ...updated,
          itemType: "TEAM_INVITE",
        };
        state.sentItems.value = replaceInList(state.sentItems.value, normalized);
        state.orgSentItems.value = replaceInList(
          state.orgSentItems.value,
          normalized,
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
      state.actionLoadingKey.value = null;
    }
  };

  const cancelLeagueRegistrationRequest = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `LEAGUE_REGISTRATION-${requestId}`;
    try {
      const res = await axios.post(
        `/league-registration-requests/${requestId}/cancel`,
      );
      const updated = res.data.data as LeagueRegistrationRequestItem;
      if (updated) {
        const normalized: LeagueRegistrationRequestItem = {
          ...updated,
          itemType: "LEAGUE_REGISTRATION",
        };
        state.sentItems.value = replaceInList(state.sentItems.value, normalized);
        state.orgSentItems.value = replaceInList(
          state.orgSentItems.value,
          normalized,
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
      state.actionLoadingKey.value = null;
    }
  };

  const fetchTeamPendingRequests = async (params: {
    teamId: number;
    role: "COACH" | "PLAYER";
  }): Promise<MembershipRequestItem[]> => {
    const axios = useApi();
    try {
      const res = await axios.get("/requests/sent", {
        params: {
          type: "TEAM_INVITE",
          scope: "ALL",
          teamId: params.teamId,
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

  const acceptOrganizerInvite = async (requestId: number) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `ORGANIZER_INVITE-${requestId}`;
    try {
      const res = await axios.post(`/organizer-invites/${requestId}/accept`);
      const data = res.data.data as {
        request: OrganizerInviteRequestItem;
        member: unknown;
      };
      if (data?.request) {
        const normalized: OrganizerInviteRequestItem = {
          ...data.request,
          itemType: "ORGANIZER_INVITE",
        };
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          normalized,
        );
      }
      if (state.incomingPendingCount.value > 0) {
        state.incomingPendingCount.value -= 1;
      }
      // Signal organizer workspace store without statically importing it into the PWA chunk.
      const workspaceRefreshTick = useState<number>(
        "organizer-workspaces-refresh-tick",
        () => 0,
      );
      workspaceRefreshTick.value += 1;
      handlerStore.setSuccess(res.data.message);
      return data;
    } catch (err: any) {
      const message =
        err.response?.data?.message || "خطا در پذیرش دعوت‌نامه همکاری";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
      state.actionLoadingKey.value = null;
    }
  };

  const rejectOrganizerInvite = async (
    requestId: number,
    responseNote?: string,
  ) => {
    const axios = useApi();
    state.actionLoadingId.value = requestId;
    state.actionLoadingKey.value = `ORGANIZER_INVITE-${requestId}`;
    try {
      const body = responseNote?.trim()
        ? { responseNote: responseNote.trim() }
        : {};
      const res = await axios.post(
        `/organizer-invites/${requestId}/reject`,
        body,
      );
      const updated = res.data.data as OrganizerInviteRequestItem;
      if (updated) {
        const normalized: OrganizerInviteRequestItem = {
          ...updated,
          itemType: "ORGANIZER_INVITE",
        };
        state.incomingItems.value = replaceInList(
          state.incomingItems.value,
          normalized,
        );
      }
      if (state.incomingPendingCount.value > 0) {
        state.incomingPendingCount.value -= 1;
      }
      handlerStore.setSuccess(res.data.message);
      return updated;
    } catch (err: any) {
      const message =
        err.response?.data?.message || "خطا در رد دعوت‌نامه همکاری";
      handlerStore.setError(message);
      return null;
    } finally {
      state.actionLoadingId.value = null;
      state.actionLoadingKey.value = null;
    }
  };

  const handleRealtimeNotification = (notification: UserNotificationItem) => {
    if (
      notification.entityType === "MEMBERSHIP_REQUEST" ||
      notification.entityType === "LEAGUE_REGISTRATION_REQUEST" ||
      notification.entityType === "ORGANIZER_MEMBER_INVITE"
    ) {
      void fetchSummary();
      state.realtimeTick.value += 1;
    }
    if (
      notification.entityType === "ORGANIZER_MEMBER" ||
      notification.entityType === "ORGANIZER"
    ) {
      const workspaceRefreshTick = useState<number>(
        "organizer-workspaces-refresh-tick",
        () => 0,
      );
      workspaceRefreshTick.value += 1;
    }
  };

  const reset = () => {
    state.incomingItems.value = [];
    state.incomingTotal.value = 0;
    state.incomingPage.value = 1;
    state.incomingPendingCount.value = 0;
    state.orgIncomingItems.value = [];
    state.orgIncomingTotal.value = 0;
    state.orgIncomingPage.value = 1;
    state.orgIncomingPendingCount.value = 0;
    state.sentItems.value = [];
    state.sentTotal.value = 0;
    state.sentPage.value = 1;
    state.orgSentItems.value = [];
    state.orgSentTotal.value = 0;
    state.orgSentPage.value = 1;
    state.actionLoadingId.value = null;
    state.actionLoadingKey.value = null;
  };

  return {
    fetchSummary,
    fetchIncoming,
    fetchSent,
    fetchTeamPendingRequests,
    createRequest,
    acceptRequest,
    rejectRequest,
    acceptLeagueInvite,
    rejectLeagueInvite,
    acceptOrganizerInvite,
    rejectOrganizerInvite,
    cancelRequest,
    cancelLeagueRegistrationRequest,
    handleRealtimeNotification,
    reset,
  };
}
