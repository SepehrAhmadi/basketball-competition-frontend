import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  OrganizerRegistrationRequestItem,
  RegistrationRequestDirection,
  RegistrationRequestStatus,
  useOrganizerRegistrationRequestsState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerRegistrationRequestsState>;

export interface FetchRegistrationRequestsOptions {
  page?: number;
  pageSize?: number;
  direction?: RegistrationRequestDirection | null;
  status?: RegistrationRequestStatus | null;
  seasonId?: number | null;
  seriesId?: number | null;
  editionId?: number | null;
  organizationId?: number | null;
  search?: string;
  organizerId?: number;
}

export function useOrganizerRegistrationRequestsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let listReqId = 0;
  let summaryReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchRequests = async (
    options?: FetchRegistrationRequestsOptions,
  ): Promise<OrganizerRegistrationRequestItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.list.value = [];
      state.meta.value = {
        total: 0,
        page: 1,
        pageSize: options?.pageSize ?? 10,
      };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 10;
    const params: Record<string, string | number> = { page, pageSize };

    if (options?.direction) params.direction = options.direction;
    if (options?.status) params.status = options.status;
    if (options?.seasonId) params.seasonId = options.seasonId;
    if (options?.seriesId) params.seriesId = options.seriesId;
    if (options?.editionId) params.editionId = options.editionId;
    if (options?.organizationId) params.organizationId = options.organizationId;
    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;

    const requestId = ++listReqId;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerRegistrationRequestItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>("/organizer/registration-requests", { params }, targetId);

      if (requestId !== listReqId) return state.list.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      state.list.value = items;
      state.meta.value = {
        total: typeof data?.total === "number" ? data.total : items.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      return items;
    } catch (err: any) {
      if (requestId !== listReqId) return state.list.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست درخواست‌های ثبت‌نام";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.list.value;
    } finally {
      if (requestId === listReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchSummary = async (options?: {
    force?: boolean;
    organizerId?: number;
  }): Promise<number> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.pendingCount.value = 0;
      state.summaryOrganizerId.value = null;
      return 0;
    }

    if (
      !options?.force &&
      state.summaryOrganizerId.value === targetId &&
      state.summaryLoading.value
    ) {
      return state.pendingCount.value;
    }

    const requestId = ++summaryReqId;
    state.summaryLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { pendingCount?: number };
      }>("/organizer/registration-requests/summary", undefined, targetId);

      if (requestId !== summaryReqId) return state.pendingCount.value;

      const count = res.data?.data?.pendingCount;
      state.pendingCount.value = typeof count === "number" ? count : 0;
      state.summaryOrganizerId.value = targetId;
      return state.pendingCount.value;
    } catch {
      return state.pendingCount.value;
    } finally {
      if (requestId === summaryReqId) {
        state.summaryLoading.value = false;
      }
    }
  };

  const approveRequest = async (
    requestId: number,
    organizerId?: number,
  ): Promise<OrganizerRegistrationRequestItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.actionLoadingId.value = requestId;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerRegistrationRequestItem;
      }>(
        `/organizer/registration-requests/${requestId}/approve`,
        undefined,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "درخواست ثبت‌نام با موفقیت تایید شد.",
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در تایید درخواست ثبت‌نام";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.actionLoadingId.value === requestId) {
        state.actionLoadingId.value = null;
      }
    }
  };

  const rejectRequest = async (
    requestId: number,
    responseNote?: string,
    organizerId?: number,
  ): Promise<OrganizerRegistrationRequestItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    // Backend uses .strict() Zod schema — omit responseNote when empty
    const trimmed = responseNote?.trim();
    const body: { responseNote?: string } = trimmed
      ? { responseNote: trimmed }
      : {};

    state.actionLoadingId.value = requestId;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerRegistrationRequestItem;
      }>(
        `/organizer/registration-requests/${requestId}/reject`,
        body,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "درخواست ثبت‌نام با موفقیت رد شد.",
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در رد درخواست ثبت‌نام";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.actionLoadingId.value === requestId) {
        state.actionLoadingId.value = null;
      }
    }
  };

  const cancelInvite = async (
    requestId: number,
    organizerId?: number,
  ): Promise<OrganizerRegistrationRequestItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.actionLoadingId.value = requestId;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerRegistrationRequestItem;
      }>(
        `/organizer/registration-requests/${requestId}/cancel`,
        undefined,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "دعوت‌نامه با موفقیت لغو شد.",
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در لغو دعوت‌نامه";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.actionLoadingId.value === requestId) {
        state.actionLoadingId.value = null;
      }
    }
  };

  const reset = () => {
    listReqId += 1;
    summaryReqId += 1;
    state.list.value = [];
    state.meta.value = { total: 0, page: 1, pageSize: 10 };
    state.loading.value = false;
    state.pendingCount.value = 0;
    state.summaryLoading.value = false;
    state.summaryOrganizerId.value = null;
    state.actionLoadingId.value = null;
  };

  return {
    fetchRequests,
    fetchSummary,
    approveRequest,
    rejectRequest,
    cancelInvite,
    reset,
  };
}
