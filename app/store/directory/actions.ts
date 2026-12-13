import { useApi } from "~/composables/useApi";
import type { DirectoryCard, DirectoryQuery, useDirectoryState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useDirectoryState>;

export function useDirectoryActions(state: StateType) {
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

  let latestRequest = 0;

  const getDirectory = (query: DirectoryQuery = {}, append = false) => {
    const axios = useApi();
    const requestId = append ? latestRequest : ++latestRequest;
    state.loading.value = true;

    return axios
      .get("/directory", {
        params: cleanQuery(query as Record<string, unknown>),
      })
      .then((res) => {
        if (!append && requestId !== latestRequest) return res.data.data;

        const data = res.data.data;
        const incoming = (data?.items ?? []) as DirectoryCard[];

        if (append) {
          const existingKeys = new Set(
            state.items.value.map((item) => `${item.entityType}:${item.id}`),
          );
          incoming.forEach((item) => {
            const key = `${item.entityType}:${item.id}`;
            if (!existingKeys.has(key)) {
              state.items.value.push(item);
            }
          });
        } else {
          state.items.value = incoming;
        }

        if (data?.mode) {
          state.mode.value = data.mode;
        }

        state.meta.value = {
          total: data?.total ?? state.items.value.length,
          page: data?.page ?? Number(query.page ?? 1),
          pageSize:
            data?.pageSize ?? Number(query.pageSize ?? incoming.length),
        };
        state.initialized.value = true;
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === latestRequest) {
          state.loading.value = false;
        }
      });
  };

  const resetDirectory = () => {
    state.items.value = [];
    state.meta.value = null;
    state.initialized.value = false;
  };

  return {
    getDirectory,
    resetDirectory,
  };
}
