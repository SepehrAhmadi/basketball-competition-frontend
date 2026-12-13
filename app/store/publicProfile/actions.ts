import { useApi } from "~/composables/useApi";
import type { CrossLeagueGameItem } from "../schedule/state";
import type {
  PlayerAggregateStats,
  PlayerGameLogItem,
  PublicOrganizationDetail,
  PublicTeamDetail,
  PublicTeamRoster,
  PublicUserDetail,
  ScopeFilterValue,
  SingleTeamStatsResult,
  TeamGamesQuery,
  UserGameLogQuery,
  usePublicProfileState,
} from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof usePublicProfileState>;

export function usePublicProfileActions(state: StateType) {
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

  let orgReqId = 0;
  let teamReqId = 0;
  let teamStatsReqId = 0;
  let teamRecentReqId = 0;
  let teamGamesReqId = 0;
  let teamRosterReqId = 0;
  let userReqId = 0;
  let userStatsReqId = 0;
  let userGameLogReqId = 0;

  const getOrganization = (id: number | string) => {
    const axios = useApi();
    const requestId = ++orgReqId;
    state.organizationLoading.value = true;
    state.organizationNotFound.value = false;

    return axios
      .get(`/public/organizations/${id}`)
      .then((res) => {
        if (requestId !== orgReqId) return null;
        const data = (res.data?.data ?? null) as PublicOrganizationDetail | null;
        state.organization.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== orgReqId) return null;
        if (err.response?.status === 404) {
          state.organization.value = null;
          state.organizationNotFound.value = true;
          return null;
        }
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === orgReqId) {
          state.organizationLoading.value = false;
        }
      });
  };

  const getTeam = (id: number | string) => {
    const axios = useApi();
    const requestId = ++teamReqId;
    state.teamLoading.value = true;
    state.teamNotFound.value = false;

    return axios
      .get(`/public/teams/${id}`)
      .then((res) => {
        if (requestId !== teamReqId) return null;
        const data = (res.data?.data ?? null) as PublicTeamDetail | null;
        state.team.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamReqId) return null;
        if (err.response?.status === 404) {
          state.team.value = null;
          state.teamNotFound.value = true;
          return null;
        }
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === teamReqId) {
          state.teamLoading.value = false;
        }
      });
  };

  const getTeamStats = (id: number | string, scope: ScopeFilterValue) => {
    const axios = useApi();
    const requestId = ++teamStatsReqId;
    state.teamStatsLoading.value = true;

    return axios
      .get(`/public/teams/${id}/stats`, {
        params: cleanQuery({
          seasonId: scope.seasonId,
          ageCategoryId: scope.ageCategoryId,
          seriesId: scope.seriesId,
          editionId: scope.editionId,
        }),
      })
      .then((res) => {
        if (requestId !== teamStatsReqId) return null;
        const data = (res.data?.data ?? null) as SingleTeamStatsResult | null;
        state.teamStats.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamStatsReqId) return null;
        if (err.response?.status !== 404) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (requestId === teamStatsReqId) {
          state.teamStatsLoading.value = false;
        }
      });
  };

  const getTeamRecentResults = (
    id: number | string,
    scope: ScopeFilterValue,
  ) => {
    const axios = useApi();
    const requestId = ++teamRecentReqId;

    return axios
      .get(`/public/teams/${id}/games`, {
        params: cleanQuery({
          tab: "results",
          seasonId: scope.seasonId,
          ageCategoryId: scope.ageCategoryId,
          seriesId: scope.seriesId,
          editionId: scope.editionId,
          page: 1,
          pageSize: 8,
        }),
      })
      .then((res) => {
        if (requestId !== teamRecentReqId) return null;
        const incoming = (res.data?.data?.items ?? []) as CrossLeagueGameItem[];
        state.teamRecentResults.value = incoming;
        return incoming;
      })
      .catch((err) => {
        if (requestId !== teamRecentReqId) return null;
        if (err.response?.status !== 404) {
          console.log(err);
        }
        return null;
      });
  };

  const getTeamGames = (
    id: number | string,
    query: TeamGamesQuery,
    append = false,
  ) => {
    const axios = useApi();
    const requestId = append ? teamGamesReqId : ++teamGamesReqId;
    state.teamGamesLoading.value = true;

    return axios
      .get(`/public/teams/${id}/games`, {
        params: cleanQuery({
          tab: query.tab,
          seasonId: query.seasonId,
          ageCategoryId: query.ageCategoryId,
          seriesId: query.seriesId,
          editionId: query.editionId,
          page: query.page,
          pageSize: query.pageSize,
        }),
      })
      .then((res) => {
        if (!append && requestId !== teamGamesReqId) return null;
        const data = res.data?.data;
        const incoming = (data?.items ?? []) as CrossLeagueGameItem[];

        if (append) {
          const existingIds = new Set(state.teamGames.value.map((g) => g.id));
          incoming.forEach((game) => {
            if (!existingIds.has(game.id)) {
              state.teamGames.value.push(game);
            }
          });
        } else {
          state.teamGames.value = incoming;
        }

        state.teamGamesMeta.value = {
          total: data?.total ?? state.teamGames.value.length,
          page: data?.page ?? Number(query.page ?? 1),
          pageSize: data?.pageSize ?? Number(query.pageSize ?? incoming.length),
        };
        state.teamGamesInitialized.value = true;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamGamesReqId) return null;
        if (err.response?.status !== 404) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (requestId === teamGamesReqId) {
          state.teamGamesLoading.value = false;
        }
      });
  };

  const getTeamRoster = (id: number | string, seasonId?: number | null) => {
    const axios = useApi();
    const requestId = ++teamRosterReqId;
    state.teamRosterLoading.value = true;

    return axios
      .get(`/public/teams/${id}/roster`, {
        params: cleanQuery({ seasonId }),
      })
      .then((res) => {
        if (requestId !== teamRosterReqId) return null;
        const data = (res.data?.data ?? null) as PublicTeamRoster | null;
        state.teamRoster.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamRosterReqId) return null;
        if (err.response?.status !== 404) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (requestId === teamRosterReqId) {
          state.teamRosterLoading.value = false;
        }
      });
  };

  const getUser = (id: number | string) => {
    const axios = useApi();
    const requestId = ++userReqId;
    state.userLoading.value = true;
    state.userNotFound.value = false;

    return axios
      .get(`/public/users/${id}`)
      .then((res) => {
        if (requestId !== userReqId) return null;
        const data = (res.data?.data ?? null) as PublicUserDetail | null;
        state.user.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== userReqId) return null;
        if (err.response?.status === 404) {
          state.user.value = null;
          state.userNotFound.value = true;
          return null;
        }
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === userReqId) {
          state.userLoading.value = false;
        }
      });
  };

  const getUserStats = (id: number | string, scope: ScopeFilterValue) => {
    const axios = useApi();
    const requestId = ++userStatsReqId;
    state.userStatsLoading.value = true;

    return axios
      .get(`/public/users/${id}/stats`, {
        params: cleanQuery({
          seasonId: scope.seasonId,
          ageCategoryId: scope.ageCategoryId,
          seriesId: scope.seriesId,
          editionId: scope.editionId,
        }),
      })
      .then((res) => {
        if (requestId !== userStatsReqId) return null;
        const data = (res.data?.data ?? null) as PlayerAggregateStats | null;
        state.userStats.value = data;
        return data;
      })
      .catch((err) => {
        if (requestId !== userStatsReqId) return null;
        if (err.response?.status !== 404) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (requestId === userStatsReqId) {
          state.userStatsLoading.value = false;
        }
      });
  };

  const getUserGameLog = (
    id: number | string,
    query: UserGameLogQuery,
    append = false,
  ) => {
    const axios = useApi();
    const requestId = append ? userGameLogReqId : ++userGameLogReqId;
    state.userGameLogLoading.value = true;

    return axios
      .get(`/public/users/${id}/game-log`, {
        params: cleanQuery({
          seasonId: query.seasonId,
          ageCategoryId: query.ageCategoryId,
          seriesId: query.seriesId,
          editionId: query.editionId,
          page: query.page,
          pageSize: query.pageSize,
        }),
      })
      .then((res) => {
        if (!append && requestId !== userGameLogReqId) return null;
        const data = res.data?.data;
        const incoming = (data?.items ?? []) as PlayerGameLogItem[];

        if (append) {
          const existingIds = new Set(
            state.userGameLog.value.map((g) => g.gameId),
          );
          incoming.forEach((item) => {
            if (!existingIds.has(item.gameId)) {
              state.userGameLog.value.push(item);
            }
          });
        } else {
          state.userGameLog.value = incoming;
        }

        state.userGameLogMeta.value = {
          total: data?.total ?? state.userGameLog.value.length,
          page: data?.page ?? Number(query.page ?? 1),
          pageSize: data?.pageSize ?? Number(query.pageSize ?? incoming.length),
        };
        state.userGameLogInitialized.value = true;
        return data;
      })
      .catch((err) => {
        if (requestId !== userGameLogReqId) return null;
        if (err.response?.status !== 404) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (requestId === userGameLogReqId) {
          state.userGameLogLoading.value = false;
        }
      });
  };

  const resetOrganization = () => {
    orgReqId += 1;
    state.organization.value = null;
    state.organizationLoading.value = false;
    state.organizationNotFound.value = false;
  };

  const resetTeam = () => {
    teamReqId += 1;
    teamStatsReqId += 1;
    teamRecentReqId += 1;
    teamGamesReqId += 1;
    teamRosterReqId += 1;
    state.team.value = null;
    state.teamLoading.value = false;
    state.teamNotFound.value = false;
    state.teamStats.value = null;
    state.teamStatsLoading.value = false;
    state.teamRecentResults.value = [];
    state.teamGames.value = [];
    state.teamGamesMeta.value = null;
    state.teamGamesLoading.value = false;
    state.teamGamesInitialized.value = false;
    state.teamRoster.value = null;
    state.teamRosterLoading.value = false;
  };

  const resetUser = () => {
    userReqId += 1;
    userStatsReqId += 1;
    userGameLogReqId += 1;
    state.user.value = null;
    state.userLoading.value = false;
    state.userNotFound.value = false;
    state.userStats.value = null;
    state.userStatsLoading.value = false;
    state.userGameLog.value = [];
    state.userGameLogMeta.value = null;
    state.userGameLogLoading.value = false;
    state.userGameLogInitialized.value = false;
  };

  return {
    getOrganization,
    getTeam,
    getTeamStats,
    getTeamRecentResults,
    getTeamGames,
    getTeamRoster,
    getUser,
    getUserStats,
    getUserGameLog,
    resetOrganization,
    resetTeam,
    resetUser,
  };
}
