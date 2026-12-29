import {
  useOrganizerApi,
  useOrganizerGlobalApi,
} from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import {
  DEFAULT_SEASON_STATUS_OPTIONS,
  type CreateOrganizerSeasonPayload,
  type OrganizerSeasonItem,
  type SeasonStatusFilter,
  type SeasonStatusOption,
  type UpdateOrganizerSeasonPayload,
  type useOrganizerSeasonsState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerSeasonsState>;

export function useOrganizerSeasonsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let listReqId = 0;
  let detailReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchSeasons = async (options?: {
    page?: number;
    pageSize?: number;
    status?: SeasonStatusFilter | null;
    organizerId?: number;
    append?: boolean;
  }): Promise<OrganizerSeasonItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.seasons.value = [];
      state.meta.value = { total: 0, page: 1, pageSize: options?.pageSize ?? 10 };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 10;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = { page, pageSize };
    if (options?.status) {
      params.status = options.status;
    }

    const requestId = ++listReqId;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerSeasonItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>("/organizer/seasons", { params }, targetId);

      if (requestId !== listReqId) return state.seasons.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(state.seasons.value.map((s) => s.id));
        state.seasons.value = [
          ...state.seasons.value,
          ...items.filter((item) => !seen.has(item.id)),
        ];
      } else {
        state.seasons.value = items;
      }
      state.meta.value = {
        total: typeof data?.total === "number" ? data.total : state.seasons.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      state.loaded.value = true;
      return state.seasons.value;
    } catch (err: any) {
      if (requestId !== listReqId) return state.seasons.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست فصل‌ها";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.seasons.value;
    } finally {
      if (requestId === listReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchSeasonById = async (
    seasonId: number,
    organizerId?: number,
  ): Promise<OrganizerSeasonItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    const requestId = ++detailReqId;
    state.detailLoading.value = true;

    try {
      const res = await organizerApi.get<{ data?: OrganizerSeasonItem }>(
        `/organizer/seasons/${seasonId}`,
        undefined,
        targetId,
      );
      if (requestId !== detailReqId) return state.seasonDetail.value;

      const detail = res.data?.data ?? null;
      state.seasonDetail.value = detail;
      return detail;
    } catch (err: any) {
      if (requestId !== detailReqId) return state.seasonDetail.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت اطلاعات فصل";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (requestId === detailReqId) {
        state.detailLoading.value = false;
      }
    }
  };

  const fetchStatusOptions = async (
    force = false,
  ): Promise<SeasonStatusOption[]> => {
    if (state.statusOptionsLoaded.value && !force) {
      return state.statusOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    state.statusOptionsLoading.value = true;

    try {
      const res = await globalApi.get<{ data?: SeasonStatusOption[] }>(
        "/dropdown/season-statuses",
      );
      const raw = res.data?.data;
      if (Array.isArray(raw) && raw.length > 0) {
        state.statusOptions.value = raw;
      } else {
        state.statusOptions.value = [...DEFAULT_SEASON_STATUS_OPTIONS];
      }
      state.statusOptionsLoaded.value = true;
      return state.statusOptions.value;
    } catch {
      state.statusOptions.value = [...DEFAULT_SEASON_STATUS_OPTIONS];
      return state.statusOptions.value;
    } finally {
      state.statusOptionsLoading.value = false;
    }
  };

  const createSeason = async (
    payload: CreateOrganizerSeasonPayload,
    organizerId?: number,
  ): Promise<OrganizerSeasonItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerSeasonItem;
      }>("/organizer/seasons", payload, undefined, targetId);
      handlerStore.setSuccess(res.data?.message || "فصل جدید با موفقیت ایجاد شد.");
      return res.data?.data ?? null;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ایجاد فصل";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateSeason = async (
    seasonId: number,
    payload: UpdateOrganizerSeasonPayload,
    organizerId?: number,
  ): Promise<OrganizerSeasonItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerSeasonItem;
      }>(`/organizer/seasons/${seasonId}`, payload, undefined, targetId);
      const updated = res.data?.data ?? null;
      if (updated) {
        state.seasonDetail.value = updated;
      }
      handlerStore.setSuccess(
        res.data?.message || "اطلاعات فصل با موفقیت به‌روزرسانی شد.",
      );
      return updated;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ویرایش فصل";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const deleteSeason = async (
    seasonId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.deletingId.value = seasonId;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/seasons/${seasonId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(res.data?.message || "فصل با موفقیت حذف شد.");
      return true;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در حذف فصل";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.deletingId.value === seasonId) {
        state.deletingId.value = null;
      }
    }
  };

  const reset = () => {
    listReqId += 1;
    detailReqId += 1;
    state.seasons.value = [];
    state.meta.value = { total: 0, page: 1, pageSize: 10 };
    state.seasonDetail.value = null;
    state.loading.value = false;
    state.detailLoading.value = false;
    state.submitting.value = false;
    state.deletingId.value = null;
    state.loaded.value = false;
  };

  return {
    fetchSeasons,
    fetchSeasonById,
    fetchStatusOptions,
    createSeason,
    updateSeason,
    deleteSeason,
    reset,
  };
}
