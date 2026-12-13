import { useApi } from "~/composables/useApi";
import type { ScopeFilterValue } from "../publicProfile/state";
import type {
  PlayerLeaderItem,
  PlayerLeadersQuery,
  RecordsReportResult,
  TeamLeaderItem,
  TeamLeadersQuery,
  useReportsState,
} from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useReportsState>;
type ReportTabKey = "players" | "teams" | "records";

export function useReportsActions(state: StateType) {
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

  let playersReqId = 0;
  let teamsReqId = 0;
  let recordsReqId = 0;

  const getPlayerLeaders = (query: PlayerLeadersQuery, append = false) => {
    const axios = useApi();
    const requestId = append ? playersReqId : ++playersReqId;
    state.playerLeadersLoading.value = true;

    return axios
      .get("/reports/leaders/players", {
        params: cleanQuery(query as unknown as Record<string, unknown>),
      })
      .then((res) => {
        if (!append && requestId !== playersReqId) return null;
        const data = res.data?.data;
        const incoming = (data?.items ?? []) as PlayerLeaderItem[];

        if (append) {
          const existingIds = new Set(
            state.playerLeaders.value.map((item) => item.userId),
          );
          incoming.forEach((item) => {
            if (!existingIds.has(item.userId)) {
              state.playerLeaders.value.push(item);
            }
          });
        } else {
          state.playerLeaders.value = incoming;
        }

        state.playerLeadersMeta.value = {
          total: data?.total ?? state.playerLeaders.value.length,
          page: data?.page ?? Number(query.page ?? 1),
          pageSize: data?.pageSize ?? Number(query.pageSize ?? incoming.length),
        };
        state.playerLeadersInitialized.value = true;
        return data;
      })
      .catch((err) => {
        if (requestId !== playersReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === playersReqId) {
          state.playerLeadersLoading.value = false;
        }
      });
  };

  const getTeamLeaders = (query: TeamLeadersQuery, append = false) => {
    const axios = useApi();
    const requestId = append ? teamsReqId : ++teamsReqId;
    state.teamLeadersLoading.value = true;

    return axios
      .get("/reports/leaders/teams", {
        params: cleanQuery(query as unknown as Record<string, unknown>),
      })
      .then((res) => {
        if (!append && requestId !== teamsReqId) return null;
        const data = res.data?.data;
        const incoming = (data?.items ?? []) as TeamLeaderItem[];

        if (append) {
          const existingIds = new Set(
            state.teamLeaders.value.map((item) => item.teamId),
          );
          incoming.forEach((item) => {
            if (!existingIds.has(item.teamId)) {
              state.teamLeaders.value.push(item);
            }
          });
        } else {
          state.teamLeaders.value = incoming;
        }

        state.teamLeadersMeta.value = {
          total: data?.total ?? state.teamLeaders.value.length,
          page: data?.page ?? Number(query.page ?? 1),
          pageSize: data?.pageSize ?? Number(query.pageSize ?? incoming.length),
        };
        state.teamLeadersInitialized.value = true;
        return data;
      })
      .catch((err) => {
        if (requestId !== teamsReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === teamsReqId) {
          state.teamLeadersLoading.value = false;
        }
      });
  };

  const getRecords = (scope: ScopeFilterValue) => {
    const axios = useApi();
    const requestId = ++recordsReqId;
    state.recordsLoading.value = true;

    return axios
      .get("/reports/records", {
        params: cleanQuery({
          seasonId: scope.seasonId,
          ageCategoryId: scope.ageCategoryId,
          seriesId: scope.seriesId,
          editionId: scope.editionId,
        }),
      })
      .then((res) => {
        if (requestId !== recordsReqId) return null;
        const data = (res.data?.data ?? null) as RecordsReportResult | null;
        state.records.value = data;
        state.recordsInitialized.value = true;
        return data;
      })
      .catch((err) => {
        if (requestId !== recordsReqId) return null;
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === recordsReqId) {
          state.recordsLoading.value = false;
        }
      });
  };

  const invalidateTabs = (
    tabs: ReportTabKey[] = ["players", "teams", "records"],
  ) => {
    if (tabs.includes("players")) {
      playersReqId += 1;
      state.playerLeaders.value = [];
      state.playerLeadersMeta.value = null;
      state.playerLeadersInitialized.value = false;
      state.playerLeadersLoading.value = false;
    }
    if (tabs.includes("teams")) {
      teamsReqId += 1;
      state.teamLeaders.value = [];
      state.teamLeadersMeta.value = null;
      state.teamLeadersInitialized.value = false;
      state.teamLeadersLoading.value = false;
    }
    if (tabs.includes("records")) {
      recordsReqId += 1;
      state.records.value = null;
      state.recordsInitialized.value = false;
      state.recordsLoading.value = false;
    }
  };

  const resetReports = () => {
    invalidateTabs(["players", "teams", "records"]);
  };

  return {
    getPlayerLeaders,
    getTeamLeaders,
    getRecords,
    invalidateTabs,
    resetReports,
  };
}
