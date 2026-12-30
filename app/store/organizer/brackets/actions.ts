import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type { OrganizerGameItem } from "../games/state";
import type { CompetitionAdvisory } from "../groups/state";
import type {
  BestOfValue,
  BracketStatus,
  CreateOrganizerBracketPayload,
  OrganizerBracketData,
  OrganizerBracketPreview,
  SwapBracketSlotsPayload,
  useOrganizerBracketsState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerBracketsState>;

interface BracketResponsePayload {
  edition?: Record<string, any> | null;
  bracket?: OrganizerBracketData | null;
  createLock?: CompetitionAdvisory | null;
}

export function useOrganizerBracketsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let latestBracketRequest = 0;
  let latestPreviewRequest = 0;
  let latestSeriesGamesRequest = 0;

  const errorMessage = (err: any, fallback: string): string =>
    err?.response?.data?.message || fallback;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const base = (editionId: number | string) =>
    `/organizer/league-editions/${editionId}/bracket`;

  const applyBracketResponse = (data?: BracketResponsePayload) => {
    state.bracketEdition.value = data?.edition ?? null;
    state.bracket.value = data?.bracket ?? null;
    if (data && "createLock" in data) {
      state.createLock.value = data.createLock ?? null;
    }
  };

  const fetchBracket = async (
    editionId: number | string,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    const requestId = ++latestBracketRequest;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{ data?: BracketResponsePayload }>(
        base(editionId),
        undefined,
        targetId,
      );
      if (requestId !== latestBracketRequest) return true;
      applyBracketResponse(res.data?.data ?? {});
      return true;
    } catch (err: any) {
      if (requestId !== latestBracketRequest) return false;
      handlerStore.setError(errorMessage(err, "خطا در دریافت اطلاعات براکت"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (requestId === latestBracketRequest) {
        state.loading.value = false;
      }
    }
  };

  const fetchPreview = async (
    editionId: number | string,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    const requestId = ++latestPreviewRequest;
    state.previewLoading.value = true;

    try {
      const res = await organizerApi.get<{ data?: OrganizerBracketPreview }>(
        `${base(editionId)}/preview`,
        undefined,
        targetId,
      );
      if (requestId !== latestPreviewRequest) return true;
      const data = res.data?.data ?? null;
      state.preview.value = data;
      if (data && "createLock" in data) {
        state.createLock.value = data.createLock ?? null;
      }
      return true;
    } catch (err: any) {
      if (requestId !== latestPreviewRequest) return false;
      handlerStore.setError(errorMessage(err, "خطا در دریافت پیش‌نمایش براکت"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (requestId === latestPreviewRequest) {
        state.previewLoading.value = false;
      }
    }
  };

  const createBracket = async (
    editionId: number | string,
    body: CreateOrganizerBracketPayload,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: BracketResponsePayload;
      }>(base(editionId), body, undefined, targetId);
      applyBracketResponse(res.data?.data ?? {});
      handlerStore.setSuccess(res.data?.message || "براکت با موفقیت ساخته شد.");
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در ساخت براکت"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateRoundBestOf = async (
    editionId: number | string,
    roundNumber: number,
    bestOf: BestOfValue,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.patch<{
        message?: string;
        data?: BracketResponsePayload;
      }>(`${base(editionId)}/rounds/${roundNumber}`, { bestOf }, undefined, targetId);
      applyBracketResponse(res.data?.data ?? {});
      handlerStore.setSuccess(
        res.data?.message || "تعداد بازی‌های این دور به‌روزرسانی شد.",
      );
      return true;
    } catch (err: any) {
      handlerStore.setError(
        errorMessage(err, "خطا در به‌روزرسانی تعداد بازی‌های دور"),
      );
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const swapSlots = async (
    editionId: number | string,
    body: SwapBracketSlotsPayload,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: BracketResponsePayload;
      }>(`${base(editionId)}/swap`, body, undefined, targetId);
      applyBracketResponse(res.data?.data ?? {});
      handlerStore.setSuccess(
        res.data?.message || "جایگاه تیم‌ها با موفقیت جابه‌جا شد.",
      );
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در جابه‌جایی تیم‌ها"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateBracketStatus = async (
    editionId: number | string,
    status: BracketStatus,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.patch<{
        message?: string;
        data?: BracketResponsePayload;
      }>(`${base(editionId)}/status`, { status }, undefined, targetId);
      applyBracketResponse(res.data?.data ?? {});
      handlerStore.setSuccess(
        res.data?.message || "وضعیت براکت با موفقیت به‌روزرسانی شد.",
      );
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در تغییر وضعیت براکت"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const deleteBracket = async (
    editionId: number | string,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        base(editionId),
        undefined,
        targetId,
      );
      state.bracket.value = null;
      handlerStore.setSuccess(res.data?.message || "براکت با موفقیت حذف شد.");
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در حذف براکت"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const fetchSeriesGames = async (
    editionId: number | string,
    bracketSeriesId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    const requestId = ++latestSeriesGamesRequest;
    state.seriesGamesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: OrganizerGameItem[] };
      }>(
        `/organizer/league-editions/${editionId}/games`,
        { params: { bracketSeriesId, page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== latestSeriesGamesRequest) return true;
      state.seriesGames.value = Array.isArray(res.data?.data?.items)
        ? res.data.data.items
        : [];
      return true;
    } catch (err: any) {
      if (requestId !== latestSeriesGamesRequest) return false;
      handlerStore.setError(
        errorMessage(err, "خطا در دریافت بازی‌های این سری"),
      );
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (requestId === latestSeriesGamesRequest) {
        state.seriesGamesLoading.value = false;
      }
    }
  };

  const reset = () => {
    latestBracketRequest += 1;
    latestPreviewRequest += 1;
    latestSeriesGamesRequest += 1;
    state.loading.value = false;
    state.previewLoading.value = false;
    state.submitting.value = false;
    state.bracket.value = null;
    state.bracketEdition.value = null;
    state.createLock.value = null;
    state.preview.value = null;
    state.seriesGames.value = [];
    state.seriesGamesLoading.value = false;
  };

  return {
    fetchBracket,
    fetchPreview,
    createBracket,
    updateRoundBestOf,
    swapSlots,
    updateBracketStatus,
    deleteBracket,
    fetchSeriesGames,
    reset,
  };
}
