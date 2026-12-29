import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  AgeCategoryOption,
  CreateOrganizerCutoffPayload,
  OrganizerCutoffItem,
  OrganizerSeasonOption,
  UpdateOrganizerCutoffPayload,
  useOrganizerCutoffsState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerCutoffsState>;

export function useOrganizerCutoffsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let listReqId = 0;
  let detailReqId = 0;
  let ageCatReqId = 0;
  let seasonsReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchCutoffs = async (options?: {
    page?: number;
    pageSize?: number;
    seasonId?: number | null;
    ageCategoryId?: number | null;
    organizerId?: number;
    append?: boolean;
  }): Promise<OrganizerCutoffItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.cutoffs.value = [];
      state.meta.value = { total: 0, page: 1, pageSize: options?.pageSize ?? 10 };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 10;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, number> = { page, pageSize };
    if (options?.seasonId) {
      params.seasonId = options.seasonId;
    }
    if (options?.ageCategoryId) {
      params.ageCategoryId = options.ageCategoryId;
    }

    const requestId = ++listReqId;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerCutoffItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>("/organizer/age-category-cutoffs", { params }, targetId);

      if (requestId !== listReqId) return state.cutoffs.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(state.cutoffs.value.map((c) => c.id));
        state.cutoffs.value = [
          ...state.cutoffs.value,
          ...items.filter((item) => !seen.has(item.id)),
        ];
      } else {
        state.cutoffs.value = items;
      }
      state.meta.value = {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.cutoffs.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      state.loaded.value = true;
      return state.cutoffs.value;
    } catch (err: any) {
      if (requestId !== listReqId) return state.cutoffs.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست حدنصاب‌های سنی";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.cutoffs.value;
    } finally {
      if (requestId === listReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchCutoffById = async (
    cutoffId: number,
    organizerId?: number,
  ): Promise<OrganizerCutoffItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    const requestId = ++detailReqId;
    state.detailLoading.value = true;

    try {
      const res = await organizerApi.get<{ data?: OrganizerCutoffItem }>(
        `/organizer/age-category-cutoffs/${cutoffId}`,
        undefined,
        targetId,
      );
      if (requestId !== detailReqId) return state.cutoffDetail.value;

      const detail = res.data?.data ?? null;
      state.cutoffDetail.value = detail;
      return detail;
    } catch (err: any) {
      if (requestId !== detailReqId) return state.cutoffDetail.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت اطلاعات حدنصاب سنی";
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

  const fetchSeasonOptions = async (
    force = false,
    organizerId?: number,
  ): Promise<OrganizerSeasonOption[]> => {
    if (state.seasonsLoaded.value && !force) {
      return state.seasonOptions.value;
    }

    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.seasonOptions.value = [];
      state.seasonsLoaded.value = false;
      return [];
    }

    const requestId = ++seasonsReqId;
    state.seasonsLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: OrganizerSeasonOption[] };
      }>(
        "/organizer/dropdowns/seasons",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== seasonsReqId) return state.seasonOptions.value;

      const items = res.data?.data?.items;
      state.seasonOptions.value = Array.isArray(items) ? items : [];
      state.seasonsLoaded.value = true;
      return state.seasonOptions.value;
    } catch (err: any) {
      if (requestId !== seasonsReqId) return state.seasonOptions.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست فصل‌ها";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.seasonOptions.value;
    } finally {
      if (requestId === seasonsReqId) {
        state.seasonsLoading.value = false;
      }
    }
  };

  const createCutoff = async (
    payload: CreateOrganizerCutoffPayload,
    organizerId?: number,
  ): Promise<OrganizerCutoffItem | null> => {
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
        data?: OrganizerCutoffItem;
      }>("/organizer/age-category-cutoffs", payload, undefined, targetId);
      handlerStore.setSuccess(
        res.data?.message || "حدنصاب سنی جدید با موفقیت ایجاد شد.",
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در ایجاد حدنصاب سنی";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateCutoff = async (
    cutoffId: number,
    payload: UpdateOrganizerCutoffPayload,
    organizerId?: number,
  ): Promise<OrganizerCutoffItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    // PUT endpoint uses .strict() schema — only send seasonId and/or minBirthDate.
    const body: UpdateOrganizerCutoffPayload = {
      ...(payload.seasonId !== undefined ? { seasonId: payload.seasonId } : {}),
      ...(payload.minBirthDate !== undefined
        ? { minBirthDate: payload.minBirthDate }
        : {}),
    };

    state.submitting.value = true;
    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerCutoffItem;
      }>(
        `/organizer/age-category-cutoffs/${cutoffId}`,
        body,
        undefined,
        targetId,
      );
      const updated = res.data?.data ?? null;
      if (updated) {
        state.cutoffDetail.value = updated;
      }
      handlerStore.setSuccess(
        res.data?.message || "حدنصاب سنی با موفقیت به‌روزرسانی شد.",
      );
      return updated;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در ویرایش حدنصاب سنی";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const deleteCutoff = async (
    cutoffId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.deletingId.value = cutoffId;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/age-category-cutoffs/${cutoffId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "حدنصاب سنی با موفقیت حذف شد.",
      );
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در حذف حدنصاب سنی";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.deletingId.value === cutoffId) {
        state.deletingId.value = null;
      }
    }
  };

  const reset = () => {
    listReqId += 1;
    detailReqId += 1;
    seasonsReqId += 1;
    state.cutoffs.value = [];
    state.meta.value = { total: 0, page: 1, pageSize: 10 };
    state.cutoffDetail.value = null;
    state.seasonOptions.value = [];
    state.seasonsLoaded.value = false;
    state.loading.value = false;
    state.detailLoading.value = false;
    state.seasonsLoading.value = false;
    state.submitting.value = false;
    state.deletingId.value = null;
    state.loaded.value = false;
  };

  return {
    fetchCutoffs,
    fetchCutoffById,
    fetchAgeCategoryOptions,
    fetchSeasonOptions,
    createCutoff,
    updateCutoff,
    deleteCutoff,
    reset,
  };
}
