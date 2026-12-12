import { useApi } from "~/composables/useApi";
import type { useCompetitionState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useCompetitionState>;

interface GamesQuery {
  page?: number | null;
  pageSize?: number | null;
  status?: "SCHEDULED" | "LIVE" | "FINISHED" | "CANCELED" | null;
  groupId?: number | string | null;
  leagueTeamId?: number | string | null;
  search?: string | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  [key: string]: unknown;
}

export function useCompetitionActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const cleanQuery = (query: Record<string, unknown>) => {
    const cleaned: Record<string, unknown> = {};
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (typeof value === "string" && value.trim() === "") return;
      cleaned[key] = value;
    });
    return cleaned;
  };

  // ─── Groups ────────────────────────────────────────────────────────────

  let latestGroupsRequest = 0;

  const getPublicGroups = (editionId: number | string) => {
    const axios = useApi();
    const requestId = ++latestGroupsRequest;
    state.groupsLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/groups`)
      .then((res) => {
        if (requestId !== latestGroupsRequest) return res.data.data;
        const data = res.data.data;
        state.groupsFormat.value = data?.edition?.format ?? data?.format ?? null;
        state.groups.value = data?.groups ?? [];
        return data;
      })
      .catch((err) => {
        if (requestId !== latestGroupsRequest) return null;
        state.groupsFormat.value = null;
        state.groups.value = [];
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (requestId === latestGroupsRequest) {
          state.groupsLoading.value = false;
        }
      });
  };

  // ─── Games ─────────────────────────────────────────────────────────────

  let latestRequest = 0;

  const getPublicGames = (
    editionId: number | string,
    query: GamesQuery = {},
    append = false,
  ) => {
    const axios = useApi();
    const requestId = ++latestRequest;
    state.gamesLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/games`, { params: cleanQuery(query) })
      .then((res) => {
        if (requestId !== latestRequest) return res.data.data;

        const data = res.data.data;
        const items = data?.items ?? [];

        if (append) {
          const existingIds = new Set(
            state.games.value.map((item: any) => Number(item.id)),
          );
          items.forEach((item: any) => {
            if (!existingIds.has(Number(item.id))) {
              state.games.value.push(item);
            }
          });
        } else {
          state.games.value = items;
        }

        state.gamesMeta.value = {
          total: data?.total ?? state.games.value.length,
          page: data?.page ?? query.page ?? 1,
          pageSize: data?.pageSize ?? query.pageSize ?? items.length,
        };

        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (requestId === latestRequest) {
          state.gamesLoading.value = false;
        }
      });
  };

  const resetGames = () => {
    state.games.value = [];
    state.gamesMeta.value = null;
    state.teamOptions.value = [];
  };

  const resetBracket = () => {
    state.bracket.value = null;
    state.seriesGames.value = [];
  };

  const resetScoresheet = () => {
    state.scoresheet.value = null;
    state.scoresheetError.value = false;
  };

  const resetCompetition = () => {
    state.groups.value = [];
    state.groupsFormat.value = null;
    resetGames();
    resetBracket();
    resetScoresheet();
  };

  // ─── Bracket ───────────────────────────────────────────────────────────

  let latestBracketRequest = 0;

  const getPublicBracket = (editionId: number | string) => {
    const axios = useApi();
    const requestId = ++latestBracketRequest;
    state.bracketLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/bracket`)
      .then((res) => {
        if (requestId !== latestBracketRequest) return res.data.data;
        const data = res.data.data;
        state.bracket.value = data?.bracket ?? null;
        return data;
      })
      .catch((err) => {
        if (requestId !== latestBracketRequest) return null;
        state.bracket.value = null;
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestBracketRequest) {
          state.bracketLoading.value = false;
        }
      });
  };

  let latestSeriesGamesRequest = 0;

  const getPublicSeriesGames = (
    editionId: number | string,
    seriesId: number | string,
  ) => {
    const axios = useApi();
    const requestId = ++latestSeriesGamesRequest;
    state.seriesGamesLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/games`, {
        params: { bracketSeriesId: seriesId, page: 1, pageSize: 100 },
      })
      .then((res) => {
        if (requestId !== latestSeriesGamesRequest) return res.data.data;
        const data = res.data.data;
        state.seriesGames.value = data?.items ?? [];
        return data;
      })
      .catch((err) => {
        if (requestId !== latestSeriesGamesRequest) return null;
        state.seriesGames.value = [];
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestSeriesGamesRequest) {
          state.seriesGamesLoading.value = false;
        }
      });
  };

  // ─── Single game scoresheet ───────────────────────────────────────────

  let latestScoresheetRequest = 0;

  const getPublicScoresheet = (
    editionId: number | string,
    gameId: number | string,
    options?: { silent?: boolean },
  ) => {
    const axios = useApi();
    const requestId = ++latestScoresheetRequest;
    const silent = options?.silent === true;

    if (!silent) {
      state.scoresheetLoading.value = true;
      state.scoresheetError.value = false;
    }

    return axios
      .get(`/league-editions/${editionId}/games/${gameId}/scoresheet`)
      .then((res) => {
        if (requestId !== latestScoresheetRequest) return res.data.data;
        const data = res.data.data;
        state.scoresheet.value = data ?? null;
        state.scoresheetError.value = false;
        return data;
      })
      .catch((err) => {
        if (requestId !== latestScoresheetRequest) return null;
        if (!silent) {
          state.scoresheet.value = null;
          state.scoresheetError.value = true;
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (!silent && requestId === latestScoresheetRequest) {
          state.scoresheetLoading.value = false;
        }
      });
  };

  // ─── League teams (filter options) ─────────────────────────────────────

  const getPublicLeagueTeams = (editionId: number | string) => {
    const axios = useApi();
    state.teamOptionsLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/teams`, {
        params: { page: 1, pageSize: 100 },
      })
      .then((res) => {
        const items = res.data.data?.items ?? [];
        state.teamOptions.value = items.map((item: any) => ({
          value: item.id,
          label: item.team?.name ?? "—",
        }));
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.teamOptionsLoading.value = false;
      });
  };

  return {
    getPublicGroups,
    getPublicGames,
    getPublicLeagueTeams,
    getPublicBracket,
    getPublicSeriesGames,
    getPublicScoresheet,
    resetGames,
    resetBracket,
    resetScoresheet,
    resetCompetition,
  };
}
