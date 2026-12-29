import {
  useOrganizerApi,
  useOrganizerGlobalApi,
} from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import {
  DEFAULT_GROUP_ROUND_TYPE_OPTIONS,
  DEFAULT_LEAGUE_FORMAT_OPTIONS,
  DEFAULT_LEAGUE_STATUS_OPTIONS,
  type CreateOrganizerLeagueEditionPayload,
  type CutoffPreviewResult,
  type DropdownOption,
  type GroupRoundTypeValue,
  type LeagueEditionStatus,
  type LeagueFormatValue,
  type OrganizerLeagueEditionItem,
  type OrganizerLeagueFormatDetail,
  type UpdateOrganizerLeagueEditionPayload,
  type UpdateOrganizerLeagueFormatPayload,
  type useOrganizerLeaguesState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerLeaguesState>;

function extractDropdownItems<T>(raw: unknown): DropdownOption<T>[] {
  if (Array.isArray(raw)) {
    return raw as DropdownOption<T>[];
  }
  if (raw && typeof raw === "object" && "items" in raw) {
    const items = (raw as { items?: unknown }).items;
    if (Array.isArray(items)) {
      return items as DropdownOption<T>[];
    }
  }
  return [];
}

export function useOrganizerLeaguesActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let listReqId = 0;
  let detailReqId = 0;
  let formatReqId = 0;
  let formSeriesReqId = 0;
  let cutoffReqId = 0;
  let dropdownsReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchLeagues = async (options?: {
    page?: number;
    pageSize?: number;
    search?: string;
    status?: LeagueEditionStatus | null;
    seasonId?: number | null;
    seriesId?: number | null;
    ageCategoryId?: number | null;
    organizerId?: number;
    append?: boolean;
  }): Promise<OrganizerLeagueEditionItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.leagueList.value = [];
      state.meta.value = { total: 0, page: 1, pageSize: options?.pageSize ?? 10 };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 10;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = { page, pageSize };

    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;
    if (options?.status) params.status = options.status;
    if (options?.seasonId) params.seasonId = options.seasonId;
    if (options?.seriesId) params.seriesId = options.seriesId;
    if (options?.ageCategoryId) params.ageCategoryId = options.ageCategoryId;

    const requestId = ++listReqId;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerLeagueEditionItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>("/organizer/league-editions", { params }, targetId);

      if (requestId !== listReqId) return state.leagueList.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(state.leagueList.value.map((item) => item.id));
        state.leagueList.value = [
          ...state.leagueList.value,
          ...items.filter((item) => !seen.has(item.id)),
        ];
      } else {
        state.leagueList.value = items;
      }

      state.meta.value = {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.leagueList.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      state.loaded.value = true;
      return state.leagueList.value;
    } catch (err: any) {
      if (requestId !== listReqId) return state.leagueList.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست دوره‌های لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.leagueList.value;
    } finally {
      if (requestId === listReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchLeagueById = async (
    editionId: number,
    options?: { silent?: boolean; organizerId?: number },
  ): Promise<OrganizerLeagueEditionItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) return null;

    const silent = options?.silent === true;
    const requestId = ++detailReqId;
    if (!silent) {
      state.detailLoading.value = true;
    }

    try {
      const res = await organizerApi.get<{ data?: OrganizerLeagueEditionItem }>(
        `/organizer/league-editions/${editionId}`,
        undefined,
        targetId,
      );
      if (requestId !== detailReqId) return null;

      const detail = res.data?.data ?? null;
      if (!silent) {
        state.leagueDetail.value = detail;
      }
      return detail;
    } catch (err: any) {
      if (requestId !== detailReqId) return null;
      const message =
        err?.response?.data?.message || "خطا در دریافت اطلاعات دوره لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (!silent && requestId === detailReqId) {
        state.detailLoading.value = false;
      }
    }
  };

  const createLeague = async (
    payload: CreateOrganizerLeagueEditionPayload,
    organizerId?: number,
  ): Promise<OrganizerLeagueEditionItem | null> => {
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
        data?: OrganizerLeagueEditionItem;
      }>("/organizer/league-editions", payload, undefined, targetId);
      handlerStore.setSuccess(
        res.data?.message || "دوره لیگ جدید با موفقیت ایجاد شد.",
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ایجاد دوره لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateLeague = async (
    editionId: number,
    payload: UpdateOrganizerLeagueEditionPayload,
    organizerId?: number,
  ): Promise<OrganizerLeagueEditionItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    // PUT endpoint uses .strict() schema — never send seriesId, seasonId, or ageCategoryId.
    const body: UpdateOrganizerLeagueEditionPayload = {
      startDate: payload.startDate ?? null,
      endDate: payload.endDate ?? null,
      rosterDeadline: payload.rosterDeadline ?? null,
      maxTeams: payload.maxTeams ?? null,
      minPlayersPerTeam: payload.minPlayersPerTeam ?? null,
      maxPlayersPerTeam: payload.maxPlayersPerTeam ?? null,
      description: payload.description ?? null,
    };
    if (payload.registrationMode !== undefined) {
      body.registrationMode = payload.registrationMode;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerLeagueEditionItem;
      }>(`/organizer/league-editions/${editionId}`, body, undefined, targetId);
      const updated = res.data?.data ?? null;
      if (updated) {
        state.leagueDetail.value = updated;
      }
      handlerStore.setSuccess(
        res.data?.message || "اطلاعات دوره لیگ با موفقیت به‌روزرسانی شد.",
      );
      return updated;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ویرایش دوره لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateLeagueStatus = async (
    editionId: number,
    status: LeagueEditionStatus,
    organizerId?: number,
  ): Promise<OrganizerLeagueEditionItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.updatingStatusId.value = editionId;
    try {
      const res = await organizerApi.patch<{
        message?: string;
        data?: OrganizerLeagueEditionItem;
      }>(
        `/organizer/league-editions/${editionId}/status`,
        { status },
        undefined,
        targetId,
      );
      const updated = res.data?.data ?? null;
      if (updated) {
        state.leagueList.value = state.leagueList.value.map((item) =>
          item.id === editionId ? updated : item,
        );
        if (state.leagueDetail.value?.id === editionId) {
          state.leagueDetail.value = updated;
        }
      }
      handlerStore.setSuccess(
        res.data?.message || "وضعیت دوره لیگ با موفقیت تغییر کرد.",
      );
      return updated;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در تغییر وضعیت دوره لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.updatingStatusId.value === editionId) {
        state.updatingStatusId.value = null;
      }
    }
  };

  const deleteLeague = async (
    editionId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.deletingId.value = editionId;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/league-editions/${editionId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "دوره لیگ با موفقیت حذف شد.",
      );
      return true;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در حذف دوره لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.deletingId.value === editionId) {
        state.deletingId.value = null;
      }
    }
  };

  const fetchLeagueFormat = async (
    editionId: number,
    organizerId?: number,
  ): Promise<OrganizerLeagueFormatDetail | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    const requestId = ++formatReqId;
    state.formatLoading.value = true;

    try {
      const res = await organizerApi.get<{ data?: OrganizerLeagueFormatDetail }>(
        `/organizer/league-editions/${editionId}/format`,
        undefined,
        targetId,
      );
      if (requestId !== formatReqId) return null;

      const detail = res.data?.data ?? null;
      state.formatDetail.value = detail;
      return detail;
    } catch (err: any) {
      if (requestId !== formatReqId) return null;
      const message =
        err?.response?.data?.message || "خطا در دریافت ساختار مسابقات";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (requestId === formatReqId) {
        state.formatLoading.value = false;
      }
    }
  };

  const updateLeagueFormat = async (
    editionId: number,
    payload: UpdateOrganizerLeagueFormatPayload,
    organizerId?: number,
  ): Promise<OrganizerLeagueFormatDetail | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    const isGroupFormat =
      payload.format === "GROUPS_KNOCKOUT" ||
      payload.format === "SINGLE_GROUP_KNOCKOUT";

    const body: UpdateOrganizerLeagueFormatPayload = {
      format: payload.format,
      winPoints: payload.winPoints,
      lossPoints: payload.lossPoints,
    };

    if (isGroupFormat) {
      if (payload.groupRoundType !== undefined) {
        body.groupRoundType = payload.groupRoundType;
      }
      if (payload.defaultQualifiersPerGroup !== undefined) {
        body.defaultQualifiersPerGroup = payload.defaultQualifiersPerGroup;
      }
    }

    state.formatSubmitting.value = true;
    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerLeagueFormatDetail;
      }>(
        `/organizer/league-editions/${editionId}/format`,
        body,
        undefined,
        targetId,
      );
      const detail = res.data?.data ?? null;
      state.formatDetail.value = detail;
      handlerStore.setSuccess(
        res.data?.message || "ساختار مسابقات با موفقیت ذخیره شد.",
      );
      return detail;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در ذخیره ساختار مسابقات";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.formatSubmitting.value = false;
    }
  };

  const fetchCutoffPreview = async (
    ageCategoryId: number,
    seasonId: number,
    organizerId?: number,
  ): Promise<CutoffPreviewResult> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    const requestId = ++cutoffReqId;
    state.cutoffLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: Array<{ id: number; minBirthDate: string | null }> };
      }>(
        "/organizer/age-category-cutoffs",
        {
          params: {
            ageCategoryId,
            seasonId,
            page: 1,
            pageSize: 1,
          },
        },
        targetId,
      );
      if (requestId !== cutoffReqId) return null;

      const first = res.data?.data?.items?.[0];
      if (!first) return null;
      return {
        id: first.id,
        minBirthDate: first.minBirthDate ?? null,
      };
    } catch {
      return null;
    } finally {
      if (requestId === cutoffReqId) {
        state.cutoffLoading.value = false;
      }
    }
  };

  const fetchDropdowns = async (
    force = false,
    organizerId?: number,
  ): Promise<void> => {
    if (state.dropdownsLoaded.value && !force) return;

    const organizerApi = useOrganizerApi();
    const globalApi = useOrganizerGlobalApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return;

    const requestId = ++dropdownsReqId;

    const [
      seasonsRes,
      ageCatsRes,
      seriesRes,
      statusesRes,
      formatsRes,
      roundTypesRes,
    ] = await Promise.allSettled([
      organizerApi.get<{ data?: { items?: DropdownOption<number>[] } }>(
        "/organizer/dropdowns/seasons",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      ),
      organizerApi.get<{ data?: { items?: DropdownOption<number>[] } }>(
        "/organizer/dropdowns/age-categories",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      ),
      organizerApi.get<{ data?: { items?: DropdownOption<number>[] } }>(
        "/organizer/dropdowns/league-series",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      ),
      globalApi.get<{ data?: unknown }>("/dropdown/league-statuses"),
      globalApi.get<{ data?: unknown }>("/dropdown/league-formats"),
      globalApi.get<{ data?: unknown }>("/dropdown/group-round-types"),
    ]);

    if (requestId !== dropdownsReqId) return;

    if (seasonsRes.status === "fulfilled") {
      state.seasonOptions.value = extractDropdownItems<number>(
        seasonsRes.value.data?.data,
      );
    }
    if (ageCatsRes.status === "fulfilled") {
      state.ageCategoryOptions.value = extractDropdownItems<number>(
        ageCatsRes.value.data?.data,
      );
    }
    if (seriesRes.status === "fulfilled") {
      state.filterSeriesOptions.value = extractDropdownItems<number>(
        seriesRes.value.data?.data,
      );
    }

    if (statusesRes.status === "fulfilled") {
      const items = extractDropdownItems<LeagueEditionStatus>(
        statusesRes.value.data?.data,
      );
      state.statusOptions.value =
        items.length > 0 ? items : [...DEFAULT_LEAGUE_STATUS_OPTIONS];
    } else {
      state.statusOptions.value = [...DEFAULT_LEAGUE_STATUS_OPTIONS];
    }

    if (formatsRes.status === "fulfilled") {
      const items = extractDropdownItems<LeagueFormatValue>(
        formatsRes.value.data?.data,
      );
      state.formatOptions.value =
        items.length > 0 ? items : [...DEFAULT_LEAGUE_FORMAT_OPTIONS];
    } else {
      state.formatOptions.value = [...DEFAULT_LEAGUE_FORMAT_OPTIONS];
    }

    if (roundTypesRes.status === "fulfilled") {
      const items = extractDropdownItems<GroupRoundTypeValue>(
        roundTypesRes.value.data?.data,
      );
      state.groupRoundTypeOptions.value =
        items.length > 0 ? items : [...DEFAULT_GROUP_ROUND_TYPE_OPTIONS];
    } else {
      state.groupRoundTypeOptions.value = [...DEFAULT_GROUP_ROUND_TYPE_OPTIONS];
    }

    state.dropdownsLoaded.value = true;
  };

  const fetchFormSeriesByAgeCategory = async (
    ageCategoryId: number,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.formSeriesOptions.value = [];
      return [];
    }

    const requestId = ++formSeriesReqId;
    state.formSeriesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/league-series",
        {
          params: {
            ageCategoryId,
            status: "ACTIVE",
            page: 1,
            pageSize: 100,
          },
        },
        targetId,
      );
      if (requestId !== formSeriesReqId) return state.formSeriesOptions.value;

      const items = extractDropdownItems<number>(res.data?.data);
      state.formSeriesOptions.value = items;
      return items;
    } catch (err: any) {
      if (requestId !== formSeriesReqId) return state.formSeriesOptions.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست سری‌های فعال";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      state.formSeriesOptions.value = [];
      return [];
    } finally {
      if (requestId === formSeriesReqId) {
        state.formSeriesLoading.value = false;
      }
    }
  };

  const resetFormSeries = () => {
    formSeriesReqId += 1;
    state.formSeriesOptions.value = [];
    state.formSeriesLoading.value = false;
  };

  const resetFormat = () => {
    formatReqId += 1;
    state.formatDetail.value = null;
    state.formatLoading.value = false;
  };

  const reset = () => {
    listReqId += 1;
    detailReqId += 1;
    formatReqId += 1;
    formSeriesReqId += 1;
    cutoffReqId += 1;
    dropdownsReqId += 1;

    state.leagueList.value = [];
    state.meta.value = { total: 0, page: 1, pageSize: 10 };
    state.leagueDetail.value = null;
    state.formatDetail.value = null;
    state.seasonOptions.value = [];
    state.ageCategoryOptions.value = [];
    state.filterSeriesOptions.value = [];
    state.formSeriesOptions.value = [];
    state.loading.value = false;
    state.detailLoading.value = false;
    state.formatLoading.value = false;
    state.formSeriesLoading.value = false;
    state.cutoffLoading.value = false;
    state.submitting.value = false;
    state.formatSubmitting.value = false;
    state.updatingStatusId.value = null;
    state.deletingId.value = null;
    state.loaded.value = false;
    state.dropdownsLoaded.value = false;
  };

  return {
    fetchLeagues,
    fetchLeagueById,
    createLeague,
    updateLeague,
    updateLeagueStatus,
    deleteLeague,
    fetchLeagueFormat,
    updateLeagueFormat,
    fetchCutoffPreview,
    fetchDropdowns,
    fetchFormSeriesByAgeCategory,
    resetFormSeries,
    resetFormat,
    reset,
  };
}
