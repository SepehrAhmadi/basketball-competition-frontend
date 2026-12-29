import {
  useOrganizerApi,
  useOrganizerGlobalApi,
} from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import {
  DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS,
  type AgeCategoryOption,
  type CreateOrganizerLeagueSeriesPayload,
  type LeagueSeriesStatus,
  type LeagueSeriesStatusOption,
  type OrganizerLeagueSeriesItem,
  type UpdateOrganizerLeagueSeriesPayload,
  type useOrganizerLeagueSeriesState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerLeagueSeriesState>;

export function useOrganizerLeagueSeriesActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let listReqId = 0;
  let detailReqId = 0;
  let ageCatReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchLeagueSeries = async (options?: {
    page?: number;
    pageSize?: number;
    search?: string;
    ageCategoryId?: number | null;
    status?: LeagueSeriesStatus | null;
    organizerId?: number;
    append?: boolean;
  }): Promise<OrganizerLeagueSeriesItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.seriesList.value = [];
      state.meta.value = { total: 0, page: 1, pageSize: options?.pageSize ?? 10 };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 10;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = { page, pageSize };

    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) {
      params.search = trimmedSearch;
    }
    if (options?.ageCategoryId) {
      params.ageCategoryId = options.ageCategoryId;
    }
    if (options?.status) {
      params.status = options.status;
    }

    const requestId = ++listReqId;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerLeagueSeriesItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>("/organizer/league-series", { params }, targetId);

      if (requestId !== listReqId) return state.seriesList.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(state.seriesList.value.map((s) => s.id));
        state.seriesList.value = [
          ...state.seriesList.value,
          ...items.filter((item) => !seen.has(item.id)),
        ];
      } else {
        state.seriesList.value = items;
      }
      state.meta.value = {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.seriesList.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      state.loaded.value = true;
      return state.seriesList.value;
    } catch (err: any) {
      if (requestId !== listReqId) return state.seriesList.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست سری لیگ‌ها";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.seriesList.value;
    } finally {
      if (requestId === listReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchLeagueSeriesById = async (
    seriesId: number,
    organizerId?: number,
  ): Promise<OrganizerLeagueSeriesItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    const requestId = ++detailReqId;
    state.detailLoading.value = true;

    try {
      const res = await organizerApi.get<{ data?: OrganizerLeagueSeriesItem }>(
        `/organizer/league-series/${seriesId}`,
        undefined,
        targetId,
      );
      if (requestId !== detailReqId) return state.seriesDetail.value;

      const detail = res.data?.data ?? null;
      state.seriesDetail.value = detail;
      return detail;
    } catch (err: any) {
      if (requestId !== detailReqId) return state.seriesDetail.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت اطلاعات سری لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (requestId === detailReqId) {
        state.detailLoading.value = false;
      }
    }
  };

  const fetchAgeCategoryOptions = async (
    force = false,
    organizerId?: number,
  ): Promise<AgeCategoryOption[]> => {
    if (state.ageCategoriesLoaded.value && !force) {
      return state.ageCategoryOptions.value;
    }

    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return state.ageCategoryOptions.value;

    const requestId = ++ageCatReqId;
    state.ageCategoriesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: AgeCategoryOption[] };
      }>(
        "/organizer/dropdowns/age-categories",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== ageCatReqId) return state.ageCategoryOptions.value;

      const items = res.data?.data?.items;
      state.ageCategoryOptions.value = Array.isArray(items) ? items : [];
      state.ageCategoriesLoaded.value = true;
      return state.ageCategoryOptions.value;
    } catch (err: any) {
      if (requestId !== ageCatReqId) return state.ageCategoryOptions.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست رده‌های سنی";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.ageCategoryOptions.value;
    } finally {
      if (requestId === ageCatReqId) {
        state.ageCategoriesLoading.value = false;
      }
    }
  };

  const fetchStatusOptions = async (
    force = false,
  ): Promise<LeagueSeriesStatusOption[]> => {
    if (state.statusOptionsLoaded.value && !force) {
      return state.statusOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    state.statusOptionsLoading.value = true;

    try {
      const res = await globalApi.get<{
        data?:
          | LeagueSeriesStatusOption[]
          | { items?: LeagueSeriesStatusOption[] };
      }>("/dropdowns/league-series-statuses");
      const raw = res.data?.data;
      const items = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.items)
          ? raw.items
          : [];
      state.statusOptions.value =
        items.length > 0 ? items : [...DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS];
      state.statusOptionsLoaded.value = true;
      return state.statusOptions.value;
    } catch {
      state.statusOptions.value = [...DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS];
      return state.statusOptions.value;
    } finally {
      state.statusOptionsLoading.value = false;
    }
  };

  const createLeagueSeries = async (
    payload: CreateOrganizerLeagueSeriesPayload,
    organizerId?: number,
  ): Promise<OrganizerLeagueSeriesItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    const formData = new FormData();
    formData.append("name", payload.name.trim());
    formData.append("ageCategoryId", String(payload.ageCategoryId));
    if (payload.logo) {
      formData.append("logo", payload.logo);
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerLeagueSeriesItem;
      }>(
        "/organizer/league-series",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "سری لیگ جدید با موفقیت ایجاد شد.",
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در ایجاد سری لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateLeagueSeries = async (
    seriesId: number,
    payload: UpdateOrganizerLeagueSeriesPayload,
    organizerId?: number,
  ): Promise<OrganizerLeagueSeriesItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    // PUT endpoint uses .strict() schema — NEVER append ageCategoryId.
    const formData = new FormData();
    formData.append("name", payload.name.trim());
    if (payload.logo) {
      formData.append("logo", payload.logo);
    }
    formData.append("removeLogo", String(Boolean(payload.removeLogo)));

    state.submitting.value = true;
    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerLeagueSeriesItem;
      }>(
        `/organizer/league-series/${seriesId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } },
        targetId,
      );
      const updated = res.data?.data ?? null;
      if (updated) {
        state.seriesDetail.value = updated;
      }
      handlerStore.setSuccess(
        res.data?.message || "اطلاعات سری لیگ با موفقیت به‌روزرسانی شد.",
      );
      return updated;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در ویرایش سری لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateLeagueSeriesStatus = async (
    seriesId: number,
    status: LeagueSeriesStatus,
    organizerId?: number,
  ): Promise<OrganizerLeagueSeriesItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.togglingStatusId.value = seriesId;
    try {
      const res = await organizerApi.patch<{
        message?: string;
        data?: OrganizerLeagueSeriesItem;
      }>(
        `/organizer/league-series/${seriesId}/status`,
        { status },
        undefined,
        targetId,
      );
      const updated = res.data?.data ?? null;
      if (updated) {
        state.seriesList.value = state.seriesList.value.map((item) =>
          item.id === seriesId ? updated : item,
        );
        if (state.seriesDetail.value?.id === seriesId) {
          state.seriesDetail.value = updated;
        }
      }
      handlerStore.setSuccess(
        res.data?.message || "وضعیت سری لیگ با موفقیت تغییر کرد.",
      );
      return updated;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در تغییر وضعیت سری لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.togglingStatusId.value === seriesId) {
        state.togglingStatusId.value = null;
      }
    }
  };

  const deleteLeagueSeries = async (
    seriesId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.deletingId.value = seriesId;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/league-series/${seriesId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "سری لیگ با موفقیت حذف شد.",
      );
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در حذف سری لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.deletingId.value === seriesId) {
        state.deletingId.value = null;
      }
    }
  };

  const reset = () => {
    listReqId += 1;
    detailReqId += 1;
    ageCatReqId += 1;
    state.seriesList.value = [];
    state.meta.value = { total: 0, page: 1, pageSize: 10 };
    state.seriesDetail.value = null;
    state.loading.value = false;
    state.detailLoading.value = false;
    state.ageCategoriesLoading.value = false;
    state.submitting.value = false;
    state.togglingStatusId.value = null;
    state.deletingId.value = null;
    state.loaded.value = false;
  };

  return {
    fetchLeagueSeries,
    fetchLeagueSeriesById,
    fetchAgeCategoryOptions,
    fetchStatusOptions,
    createLeagueSeries,
    updateLeagueSeries,
    updateLeagueSeriesStatus,
    deleteLeagueSeries,
    reset,
  };
}
