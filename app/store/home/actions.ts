import { useApi } from "~/composables/useApi";
import type { HomeFeedData, useHomeState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useHomeState>;

export function useHomeActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let latestHomeRequest = 0;

  const getHomeFeed = () => {
    const axios = useApi();
    const requestId = ++latestHomeRequest;
    state.loading.value = true;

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
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestHomeRequest) {
          state.loading.value = false;
        }
      });
  };

  return {
    getHomeFeed,
  };
}
