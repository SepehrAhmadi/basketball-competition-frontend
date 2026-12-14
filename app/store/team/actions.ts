import { useApi } from "~/composables/useApi";
import type { useTeamState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useTeamState>;

export function useTeamActions(state: StateType) {
  const handlerStore = useHandlerStore();

  // ─── Read actions ──────────────────────────────────────────────────────

  const getTeams = (
    query: {
      page?: number;
      pageSize?: number;
      organizationId?: number | string;
    } = {},
  ) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/teams", { params: query })
      .then((res) => {
        const data = res.data.data;
        state.teamList.value = data?.items ?? data ?? [];
        state.teamListMeta.value = data
          ? {
              total: data.total ?? state.teamList.value.length,
              page: data.page ?? query.page ?? 1,
              pageSize:
                data.pageSize ?? query.pageSize ?? state.teamList.value.length,
            }
          : null;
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

  const getTeamById = (teamId: number | string) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get(`/teams/${teamId}`)
      .then((res) => {
        state.teamDetail.value = res.data.data;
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

  const getRoster = (
    teamId: number | string,
    query: {
      page?: number;
      pageSize?: number;
      seasonId?: number | string;
      role?: string;
    } = {},
    append = false,
  ) => {
    const axios = useApi();
    const loadingRef =
      query.role === "COACH"
        ? append
          ? state.coachRosterLoadingMore
          : state.coachRosterLoading
        : query.role === "PLAYER"
          ? append
            ? state.playerRosterLoadingMore
            : state.playerRosterLoading
          : state.loading;
    loadingRef.value = true;

    return axios
      .get(`/teams/${teamId}/roster`, { params: query })
      .then((res) => {
        const data = res.data.data;
        const incomingItems = data?.items ?? data ?? [];
        state.roster.value = incomingItems;

        const mergeRosterData = (current: any) => {
          if (!append || !current || Array.isArray(current)) return data;
          const prevItems = current.items ?? [];
          const existingIds = new Set(
            prevItems.map((item: any) => Number(item.id)),
          );
          const merged = [
            ...prevItems,
            ...incomingItems.filter(
              (item: any) => !existingIds.has(Number(item.id)),
            ),
          ];
          return { ...data, items: merged };
        };

        if (query.role === "COACH") {
          state.coachRoster.value = mergeRosterData(state.coachRoster.value);
          state.coachRosterMeta.value = data
            ? {
                total: data.total ?? incomingItems.length,
                page: data.page ?? query.page ?? 1,
                pageSize:
                  data.pageSize ?? query.pageSize ?? incomingItems.length,
              }
            : null;
        }
        if (query.role === "PLAYER") {
          state.playerRoster.value = mergeRosterData(state.playerRoster.value);
          state.playerRosterMeta.value = data
            ? {
                total: data.total ?? incomingItems.length,
                page: data.page ?? query.page ?? 1,
                pageSize:
                  data.pageSize ?? query.pageSize ?? incomingItems.length,
              }
            : null;
        }
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        loadingRef.value = false;
      });
  };

  // ─── Mutation actions ──────────────────────────────────────────────────

  const createTeam = (formData: FormData) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post("/teams", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const updateTeam = (teamId: number | string, formData: FormData) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/teams/${teamId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => {
        state.teamDetail.value = res.data.data;
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const deleteTeam = (teamId: number | string) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    handlerStore.postCheck = true;

    return axios
      .delete(`/teams/${teamId}`)
      .then((res) => {
        state.teamList.value = state.teamList.value.filter(
          (team: any) => team.id !== teamId,
        );
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        setTimeout(() => {
          handlerStore.postCheck = false;
          handlerStore.loadingBtn = false;
        }, 500);
      });
  };

  const updateTeamLogo = (teamId: number | string, formData: FormData) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/teams/${teamId}/logo`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => {
        if (state.teamDetail.value) {
          state.teamDetail.value = {
            ...state.teamDetail.value,
            logo: res.data.data?.logo,
          };
        }
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  // ─── Roster mutation actions ───────────────────────────────────────────

  const addRosterMember = (teamId: number | string, data: any) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(`/teams/${teamId}/roster`, data)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const updateRosterMember = (
    teamId: number | string,
    memberId: number | string,
    data: any,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .put(`/teams/${teamId}/roster/${memberId}`, data)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const removeRosterMember = (
    teamId: number | string,
    memberId: number | string,
    seasonId: any,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    handlerStore.postCheck = true;

    return axios
      .delete(`/teams/${teamId}/roster/${memberId}`, { data: { seasonId } })
      .then((res) => {
        state.roster.value = state.roster.value.filter(
          (member: any) => member.id !== memberId,
        );
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        setTimeout(() => {
          handlerStore.postCheck = false;
          handlerStore.loadingBtn = false;
        }, 500);
      });
  };

  const leaveRosterMember = async (
    teamId: number | string,
    memberId: number | string,
    seasonId: number | string,
  ): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    try {
      const res = await axios.post(
        `/teams/${teamId}/roster/${memberId}/leave`,
        { seasonId: Number(seasonId) },
      );
      handlerStore.setSuccess(res.data.message);
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطای سرور";
      handlerStore.setError(message);
      return false;
    } finally {
      handlerStore.loadingBtn = false;
    }
  };

  return {
    getTeams,
    getTeamById,
    getRoster,
    createTeam,
    updateTeam,
    deleteTeam,
    updateTeamLogo,
    addRosterMember,
    updateRosterMember,
    removeRosterMember,
    leaveRosterMember,
  };
}
