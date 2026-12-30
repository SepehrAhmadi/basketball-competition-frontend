import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type { CompetitionAdvisory } from "../groups/state";
import type {
  CreateOrganizerGamePayload,
  EnterOrganizerGameResultPayload,
  OrganizerGameItem,
  OrganizerGamesQueryParams,
  OrganizerGamesSummary,
  UpdateOrganizerGameSchedulePayload,
  UpdateOrganizerGameStatusPayload,
  useOrganizerGamesState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerGamesState>;

export function useOrganizerGamesActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let latestGamesRequest = 0;
  let latestPairRequest = 0;
  let activeLeagueId: number | string | null = null;

  const errorMessage = (err: any, fallback: string): string =>
    err?.response?.data?.message || fallback;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const base = (editionId: number | string) =>
    `/organizer/league-editions/${editionId}/games`;

  const fetchGames = async (
    editionId: number | string,
    params: OrganizerGamesQueryParams,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    activeLeagueId = editionId;
    const requestId = ++latestGamesRequest;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerGameItem[];
          total?: number;
          page?: number;
          pageSize?: number;
          summary?: OrganizerGamesSummary | null;
          lock?: CompetitionAdvisory | null;
          edition?: Record<string, any> | null;
        };
      }>(base(editionId), { params }, targetId);

      if (requestId !== latestGamesRequest) return true;

      const data = res.data?.data;
      state.gameList.value = Array.isArray(data?.items) ? data.items : [];
      state.gameListMeta.value = {
        total: typeof data?.total === "number" ? data.total : state.gameList.value.length,
        page: typeof data?.page === "number" ? data.page : (params.page ?? 1),
        pageSize:
          typeof data?.pageSize === "number"
            ? data.pageSize
            : (params.pageSize ?? 12),
      };
      state.gameSummary.value = data?.summary ?? null;
      state.gameLock.value = data?.lock ?? null;
      state.gameLeague.value = data?.edition ?? null;
      return true;
    } catch (err: any) {
      if (requestId !== latestGamesRequest) return false;
      handlerStore.setError(errorMessage(err, "خطا در دریافت لیست بازی‌ها"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (requestId === latestGamesRequest) {
        state.loading.value = false;
      }
    }
  };

  const fetchGameById = async (
    editionId: number | string,
    gameId: number | string,
    organizerId?: number,
  ): Promise<OrganizerGameItem | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    try {
      const res = await organizerApi.get<{ data?: OrganizerGameItem }>(
        `${base(editionId)}/${gameId}`,
        undefined,
        targetId,
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در دریافت اطلاعات بازی"));
      await handleForbidden(err?.response?.status);
      return null;
    }
  };

  const fetchPairGames = async (
    editionId: number | string,
    params: OrganizerGamesQueryParams,
    organizerId?: number,
  ): Promise<OrganizerGameItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return [];

    const requestId = ++latestPairRequest;
    const requestedLeagueId = editionId;

    try {
      const res = await organizerApi.get<{
        data?: { items?: OrganizerGameItem[] };
      }>(base(editionId), { params }, targetId);
      if (requestId !== latestPairRequest || activeLeagueId !== requestedLeagueId) {
        return [];
      }
      return Array.isArray(res.data?.data?.items) ? res.data.data.items : [];
    } catch {
      return [];
    }
  };

  const createGame = async (
    editionId: number | string,
    payload: CreateOrganizerGamePayload,
    organizerId?: number,
  ): Promise<OrganizerGameItem | null> => {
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
        data?: OrganizerGameItem;
      }>(base(editionId), payload, undefined, targetId);
      handlerStore.setSuccess(res.data?.message || "بازی با موفقیت ثبت شد.");
      return res.data?.data ?? ({} as OrganizerGameItem);
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در ثبت بازی"));
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
    }
  };

  const mutate = async (
    method: "put" | "patch" | "delete",
    url: string,
    fallbackError: string,
    fallbackSuccess: string,
    body?: unknown,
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
      const res =
        method === "delete"
          ? await organizerApi.delete<{ message?: string }>(
              url,
              undefined,
              targetId,
            )
          : method === "patch"
            ? await organizerApi.patch<{ message?: string }>(
                url,
                body,
                undefined,
                targetId,
              )
            : await organizerApi.put<{ message?: string }>(
                url,
                body,
                undefined,
                targetId,
              );
      handlerStore.setSuccess(res.data?.message || fallbackSuccess);
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, fallbackError));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateGameSchedule = (
    editionId: number | string,
    gameId: number,
    body: UpdateOrganizerGameSchedulePayload,
    organizerId?: number,
  ) =>
    mutate(
      "put",
      `${base(editionId)}/${gameId}`,
      "خطا در ویرایش زمان‌بندی بازی",
      "زمان‌بندی بازی با موفقیت به‌روزرسانی شد.",
      body,
      organizerId,
    );

  const updateGameStatus = (
    editionId: number | string,
    gameId: number,
    body: UpdateOrganizerGameStatusPayload,
    organizerId?: number,
  ) =>
    mutate(
      "patch",
      `${base(editionId)}/${gameId}/status`,
      "خطا در تغییر وضعیت بازی",
      "وضعیت بازی با موفقیت به‌روزرسانی شد.",
      body,
      organizerId,
    );

  const enterGameResult = (
    editionId: number | string,
    gameId: number,
    body: EnterOrganizerGameResultPayload,
    organizerId?: number,
  ) =>
    mutate(
      "put",
      `${base(editionId)}/${gameId}/result`,
      "خطا در ثبت نتیجه بازی",
      "نتیجه بازی با موفقیت ثبت شد.",
      body,
      organizerId,
    );

  const clearGameResult = (
    editionId: number | string,
    gameId: number,
    organizerId?: number,
  ) =>
    mutate(
      "delete",
      `${base(editionId)}/${gameId}/result`,
      "خطا در پاک‌کردن نتیجه بازی",
      "نتیجه بازی با موفقیت پاک شد.",
      undefined,
      organizerId,
    );

  const deleteGame = (
    editionId: number | string,
    gameId: number,
    organizerId?: number,
  ) =>
    mutate(
      "delete",
      `${base(editionId)}/${gameId}`,
      "خطا در حذف بازی",
      "بازی با موفقیت حذف شد.",
      undefined,
      organizerId,
    );

  const reset = () => {
    latestGamesRequest += 1;
    latestPairRequest += 1;
    activeLeagueId = null;
    state.loading.value = false;
    state.submitting.value = false;
    state.gameList.value = [];
    state.gameListMeta.value = null;
    state.gameSummary.value = null;
    state.gameLock.value = null;
    state.gameLeague.value = null;
  };

  return {
    fetchGames,
    fetchGameById,
    fetchPairGames,
    createGame,
    updateGameSchedule,
    updateGameStatus,
    enterGameResult,
    clearGameResult,
    deleteGame,
    reset,
  };
}
