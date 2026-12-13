import { useApi } from "~/composables/useApi";
import type {
  CrossLeagueGameItem,
  MyGamesFilterQuery,
  ScheduleFilterQuery,
  useScheduleState,
} from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useScheduleState>;

export function useScheduleActions(state: StateType) {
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

  const mergeUniqueGames = (
    target: CrossLeagueGameItem[],
    incoming: CrossLeagueGameItem[],
  ) => {
    const existingIds = new Set(target.map((item) => Number(item.id)));
    incoming.forEach((item) => {
      if (!existingIds.has(Number(item.id))) {
        target.push(item);
      }
    });
  };

  let latestUpcomingRequest = 0;

  const getPublicUpcoming = (
    query: ScheduleFilterQuery = {},
    append = false,
  ) => {
    const axios = useApi();
    const requestId = append ? latestUpcomingRequest : ++latestUpcomingRequest;
    state.upcomingLoading.value = true;

    return axios
      .get("/games/schedule", {
        params: cleanQuery({ ...query, tab: "upcoming" }),
      })
      .then((res) => {
        if (!append && requestId !== latestUpcomingRequest) return res.data.data;

        const data = res.data.data;
        const page = Number(data?.upcoming?.page ?? query.page ?? 1);
        const upcomingItems = (data?.upcoming?.items ?? []) as CrossLeagueGameItem[];

        if (page === 1 && !append) {
          state.liveGames.value = (data?.live ?? []) as CrossLeagueGameItem[];
        }

        if (append) {
          mergeUniqueGames(state.upcomingGames.value, upcomingItems);
        } else {
          state.upcomingGames.value = upcomingItems;
        }

        state.upcomingMeta.value = {
          total: data?.upcoming?.total ?? state.upcomingGames.value.length,
          page,
          pageSize:
            data?.upcoming?.pageSize ??
            Number(query.pageSize ?? upcomingItems.length),
        };
        state.upcomingInitialized.value = true;
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestUpcomingRequest) {
          state.upcomingLoading.value = false;
        }
      });
  };

  let latestResultsRequest = 0;

  const getPublicResults = (
    query: ScheduleFilterQuery = {},
    append = false,
  ) => {
    const axios = useApi();
    const requestId = append ? latestResultsRequest : ++latestResultsRequest;
    state.resultsLoading.value = true;

    return axios
      .get("/games/schedule", {
        params: cleanQuery({ ...query, tab: "results" }),
      })
      .then((res) => {
        if (!append && requestId !== latestResultsRequest) return res.data.data;

        const data = res.data.data;
        const resultItems = (data?.results?.items ?? []) as CrossLeagueGameItem[];

        if (append) {
          mergeUniqueGames(state.resultsGames.value, resultItems);
        } else {
          state.resultsGames.value = resultItems;
        }

        state.resultsMeta.value = {
          total: data?.results?.total ?? state.resultsGames.value.length,
          page: data?.results?.page ?? Number(query.page ?? 1),
          pageSize:
            data?.results?.pageSize ??
            Number(query.pageSize ?? resultItems.length),
        };
        state.resultsInitialized.value = true;
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestResultsRequest) {
          state.resultsLoading.value = false;
        }
      });
  };

  const resetPublicSchedule = () => {
    state.liveGames.value = [];
    state.upcomingGames.value = [];
    state.upcomingMeta.value = null;
    state.upcomingInitialized.value = false;
    state.resultsGames.value = [];
    state.resultsMeta.value = null;
    state.resultsInitialized.value = false;
  };

  let latestMyGamesRequest = 0;

  const getMyGames = (query: MyGamesFilterQuery = {}, append = false) => {
    const axios = useApi();
    const requestId = append ? latestMyGamesRequest : ++latestMyGamesRequest;
    state.myGamesLoading.value = true;

    return axios
      .get("/users/me/games", {
        params: cleanQuery(query as Record<string, unknown>),
      })
      .then((res) => {
        if (!append && requestId !== latestMyGamesRequest) return res.data.data;

        const data = res.data.data;
        const resultItems = (data?.results?.items ?? []) as CrossLeagueGameItem[];

        if (!append) {
          state.myUpcomingGames.value = (data?.upcoming ??
            []) as CrossLeagueGameItem[];
          state.myResultsGames.value = resultItems;
        } else {
          mergeUniqueGames(state.myResultsGames.value, resultItems);
        }

        state.myResultsMeta.value = {
          total: data?.results?.total ?? state.myResultsGames.value.length,
          page: data?.results?.page ?? Number(query.page ?? 1),
          pageSize:
            data?.results?.pageSize ??
            Number(query.pageSize ?? resultItems.length),
        };
        state.myGamesInitialized.value = true;
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestMyGamesRequest) {
          state.myGamesLoading.value = false;
        }
      });
  };

  const resetMyGames = () => {
    state.myUpcomingGames.value = [];
    state.myResultsGames.value = [];
    state.myResultsMeta.value = null;
    state.myGamesInitialized.value = false;
  };

  return {
    getPublicUpcoming,
    getPublicResults,
    resetPublicSchedule,
    getMyGames,
    resetMyGames,
  };
}
