import { useApi } from "~/composables/useApi";
import type {
  HomeFeedData,
  LiveGameSummaryPayload,
  useHomeState,
} from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useHomeState>;

export function useHomeActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let latestHomeRequest = 0;

  const getHomeFeed = (options?: { silent?: boolean }) => {
    const axios = useApi();
    const requestId = ++latestHomeRequest;
    const silent = options?.silent === true;
    if (!silent) {
      state.loading.value = true;
    }

    return axios
      .get("/home")
      .then((res) => {
        if (requestId !== latestHomeRequest) return res.data.data as HomeFeedData;
        const data = (res.data.data ?? null) as HomeFeedData | null;
        state.homeData.value = data;
        state.initialized.value = true;
        return data;
      })
      .catch((err) => {
        if (requestId !== latestHomeRequest) return null;
        console.log(err);
        if (!silent) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        if (requestId === latestHomeRequest && !silent) {
          state.loading.value = false;
        }
      });
  };

  const applyLiveGameUpdate = (payload: LiveGameSummaryPayload) => {
    const current = state.homeData.value;
    if (!current || !payload?.gameId) return;

    const liveIdx = current.liveGames.findIndex((g) => g.id === payload.gameId);
    const isMyLiveGame = current.myStatus?.liveGame?.id === payload.gameId;

    if (payload.status === "LIVE") {
      let patched = false;

      if (liveIdx !== -1) {
        const existing = current.liveGames[liveIdx];
        if (existing) {
          current.liveGames[liveIdx] = {
            ...existing,
            status: payload.status,
            currentPeriod: payload.currentPeriod,
            homeScore: payload.homeScore,
            awayScore: payload.awayScore,
            resultType: payload.resultType,
          };
          patched = true;
        }
      }

      if (isMyLiveGame && current.myStatus?.liveGame) {
        current.myStatus.liveGame = {
          ...current.myStatus.liveGame,
          status: payload.status,
          currentPeriod: payload.currentPeriod,
          homeScore: payload.homeScore,
          awayScore: payload.awayScore,
          resultType: payload.resultType,
        };
        patched = true;
      }

      if (!patched) {
        void getHomeFeed({ silent: true });
      }
      return;
    }

    if (liveIdx !== -1 || isMyLiveGame) {
      void getHomeFeed({ silent: true });
    }
  };

  return {
    getHomeFeed,
    applyLiveGameUpdate,
  };
}
