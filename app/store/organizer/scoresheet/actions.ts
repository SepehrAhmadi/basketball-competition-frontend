import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  ManualStatRowPayload,
  OrganizerScoresheetData,
  RecordScoresheetEventPayload,
  UpdateLineupPayload,
  useOrganizerScoresheetState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerScoresheetState>;

const SCORESHEET_REQUEST_TIMEOUT_MS = 15_000;

export function useOrganizerScoresheetActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let latestRequest = 0;

  const extractErrorMessage = (err: any): string => {
    if (err?.code === "ECONNABORTED" || !err?.response) {
      return "اتصال به سرور برقرار نشد یا زمان درخواست به پایان رسید. لطفاً اتصال اینترنت را بررسی کنید.";
    }
    return err.response?.data?.message || "خطای سرور";
  };

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const base = (editionId: number | string, gameId: number | string) =>
    `/organizer/league-editions/${editionId}/games/${gameId}/scoresheet`;

  const getScoresheet = async (
    editionId: number | string,
    gameId: number | string,
    options?: { silent?: boolean; organizerId?: number },
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) return false;

    const requestId = ++latestRequest;
    const silent = options?.silent ?? false;

    if (!silent) {
      state.loading.value = true;
      state.loadError.value = false;
      state.errorMessage.value = null;
    }

    try {
      const res = await organizerApi.get<{
        data?: OrganizerScoresheetData | null;
      }>(
        base(editionId, gameId),
        { timeout: SCORESHEET_REQUEST_TIMEOUT_MS },
        targetId,
      );
      if (requestId !== latestRequest) return true;
      state.scoresheet.value = res.data?.data ?? null;
      state.loadError.value = false;
      state.errorMessage.value = null;
      return true;
    } catch (err: any) {
      if (requestId !== latestRequest) return false;
      const msg = extractErrorMessage(err);
      if (!silent || !state.scoresheet.value) {
        state.loadError.value = true;
        state.errorMessage.value = msg;
        handlerStore.setError(msg);
      }
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (!silent && requestId === latestRequest) {
        state.loading.value = false;
      }
    }
  };

  const mutate = async (
    method: "post" | "put" | "patch" | "delete",
    url: string,
    body?: unknown,
    options?: { silentSuccess?: boolean; organizerId?: number },
  ): Promise<boolean> => {
    if (state.mutating.value) return false;

    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    const silent = options?.silentSuccess ?? false;
    state.mutating.value = true;

    try {
      const res = await organizerApi.request<{
        message?: string;
        data?: OrganizerScoresheetData | null;
      }>(
        {
          method,
          url,
          timeout: SCORESHEET_REQUEST_TIMEOUT_MS,
          ...(body !== undefined ? { data: body } : {}),
        },
        targetId,
      );

      if (res.data?.data) {
        state.scoresheet.value = res.data.data;
      }
      if (!silent && res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return true;
    } catch (err: any) {
      handlerStore.setError(extractErrorMessage(err));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.mutating.value = false;
    }
  };

  const updateLineup = (
    editionId: number | string,
    gameId: number | string,
    body: UpdateLineupPayload,
  ) => mutate("put", `${base(editionId, gameId)}/lineup`, body);

  const updatePeriod = (
    editionId: number | string,
    gameId: number | string,
    period: number,
  ) =>
    mutate(
      "patch",
      `${base(editionId, gameId)}/period`,
      { period },
      { silentSuccess: true },
    );

  const recordEvent = (
    editionId: number | string,
    gameId: number | string,
    body: RecordScoresheetEventPayload,
  ) =>
    mutate("post", `${base(editionId, gameId)}/events`, body, {
      silentSuccess: true,
    });

  const deleteEvent = (
    editionId: number | string,
    gameId: number | string,
    eventId: number,
  ) =>
    mutate("delete", `${base(editionId, gameId)}/events/${eventId}`, undefined, {
      silentSuccess: true,
    });

  const finishGame = (
    editionId: number | string,
    gameId: number | string,
    body?: { resultNote?: string | null },
  ) => mutate("post", `${base(editionId, gameId)}/finish`, body ?? {});

  const saveManualStats = (
    editionId: number | string,
    gameId: number | string,
    body: { stats: ManualStatRowPayload[] },
  ) => mutate("put", `${base(editionId, gameId)}/stats`, body);

  const resetScoresheet = () => {
    latestRequest += 1;
    state.loading.value = false;
    state.mutating.value = false;
    state.scoresheet.value = null;
    state.loadError.value = false;
    state.errorMessage.value = null;
  };

  return {
    getScoresheet,
    updateLineup,
    updatePeriod,
    recordEvent,
    deleteEvent,
    finishGame,
    saveManualStats,
    resetScoresheet,
  };
}
