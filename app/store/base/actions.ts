import { useApi } from "~/composables/useApi";
import type { useBaseState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useBaseState>;

export function useBaseActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const getRoles = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/dropdown/roles")
      .then((res) => {
        state.roles.value = res.data.data.roles;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
state.loading.value = false;
      });
  };

  const getCoachDegree = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/dropdown/coach-degrees")
      .then((res) => {
        state.coachDegree.value = res.data.data.degrees;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
state.loading.value = false;
      });
  };

  const getRefereeDegree = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/dropdown/referee-levels")
      .then((res) => {
        state.refereeDegrees.value = res.data.data.levels;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
state.loading.value = false;
      });
  };

  const getSeasons = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/seasons")
      .then((res) => {
        state.seasons.value = res.data.data.items;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
state.loading.value = false;
      });
  };

  const getAgeCategories = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/dropdown/age-categories", {
        params: { page: 1, pageSize: 100 },
      })
      .then((res) => {
        const list = res.data.data?.items ?? [];
        state.ageCategories.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const getPlayerPositions = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/dropdown/player-positions")
      .then((res) => {
        const list = res.data.data?.positions ?? [];
        state.playerPositions.value = Array.isArray(list) ? list : [];
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  return {
    getRoles,
    getCoachDegree,
    getRefereeDegree,
    getPlayerPositions,
    getSeasons,
    getAgeCategories,
  };
}
