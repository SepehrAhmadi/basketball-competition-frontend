import { useApi } from "~/composables/useApi";
import type { useDropdownState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useDropdownState>;

export function useDropdownActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const getSeasonOptions = () => {
    if (state.seasonOptions.value.length > 0) {
      return Promise.resolve(state.seasonOptions.value);
    }
    const axios = useApi();

    return axios
      .get("/dropdown/seasons", { params: { pageSize: 100 } })
      .then((res) => {
        state.seasonOptions.value = res.data.data.items ?? [];
        return state.seasonOptions.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  const getAgeCategoryOptions = () => {
    if (state.ageCategoryOptions.value.length > 0) {
      return Promise.resolve(state.ageCategoryOptions.value);
    }
    const axios = useApi();

    return axios
      .get("/dropdown/age-categories", { params: { pageSize: 100 } })
      .then((res) => {
        state.ageCategoryOptions.value = res.data.data.items ?? [];
        return state.ageCategoryOptions.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  const getSeriesOptions = () => {
    if (state.seriesOptions.value.length > 0) {
      return Promise.resolve(state.seriesOptions.value);
    }
    const axios = useApi();

    return axios
      .get("/league-series", { params: { pageSize: 100 } })
      .then((res) => {
        const items = res.data.data?.items ?? [];
        state.seriesOptions.value = items.map((item: any) => ({
          value: Number(item.id),
          label: String(item.name ?? ""),
          ageCategoryId: item.ageCategory?.id
            ? Number(item.ageCategory.id)
            : undefined,
        }));
        return state.seriesOptions.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  const getEditionOptions = () => {
    if (state.editionOptions.value.length > 0) {
      return Promise.resolve(state.editionOptions.value);
    }
    const axios = useApi();

    return axios
      .get("/league-editions", { params: { pageSize: 100 } })
      .then((res) => {
        const items = res.data.data?.items ?? [];
        state.editionOptions.value = items.map((item: any) => ({
          value: Number(item.id),
          label: [item.series?.name, item.season?.name]
            .filter(Boolean)
            .join(" · "),
          seriesId: item.series?.id ? Number(item.series.id) : undefined,
          seasonId: item.season?.id ? Number(item.season.id) : undefined,
          ageCategoryId: item.ageCategory?.id
            ? Number(item.ageCategory.id)
            : undefined,
        }));
        return state.editionOptions.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  return {
    getSeasonOptions,
    getAgeCategoryOptions,
    getSeriesOptions,
    getEditionOptions,
  };
}
