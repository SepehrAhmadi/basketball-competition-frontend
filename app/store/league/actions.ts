import { useApi } from "~/composables/useApi";
import type { useLeagueState } from "./state";
import { useHandlerStore } from "../handler";

type StateType = ReturnType<typeof useLeagueState>;

export function useLeagueActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const cleanParams = (query: Record<string, unknown>) => {
    const cleaned: Record<string, unknown> = {};
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (typeof value === "string" && value.trim() === "") return;
      cleaned[key] = value;
    });
    return cleaned;
  };

  const setListMeta = (
    metaRef: { value: any },
    listRef: { value: any[] },
    data: any,
    query: { page?: number | null; pageSize?: number | null },
  ) => {
    metaRef.value = data
      ? {
          total: data.total ?? listRef.value.length,
          page: data.page ?? query.page ?? 1,
          pageSize: data.pageSize ?? query.pageSize ?? listRef.value.length,
        }
      : null;
  };

  // ─── Public registration editions slider ───────────────────────────────

  let registrationRequestId = 0;

  const getRegistrationEditions = (
    query: { page?: number; pageSize?: number } = {},
    append = false,
  ) => {
    const axios = useApi();
    const requestId = append ? registrationRequestId : ++registrationRequestId;
    if (append) {
      state.registrationLoadingMore.value = true;
    } else {
      state.registrationLoading.value = true;
    }

    return axios
      .get("/league-editions", {
        params: cleanParams({
          ...query,
          status: "REGISTRATION",
          openRegistration: "true",
        }),
      })
      .then((res) => {
        if (!append && requestId !== registrationRequestId) {
          return res.data.data;
        }
        const data = res.data.data;
        const items = data?.items ?? [];
        if (append) {
          const existingIds = new Set(
            state.registrationList.value.map((item: any) => Number(item.id)),
          );
          items.forEach((item: any) => {
            if (!existingIds.has(Number(item.id))) {
              state.registrationList.value.push(item);
            }
          });
        } else {
          state.registrationList.value = items;
        }
        setListMeta(
          state.registrationListMeta,
          state.registrationList,
          data,
          query,
        );
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (append) {
          state.registrationLoadingMore.value = false;
        } else {
          state.registrationLoading.value = false;
          state.registrationInitialized.value = true;
        }
      });
  };

  // ─── Public league series list & detail ────────────────────────────────

  let seriesListRequestId = 0;

  const getPublicSeriesList = (
    query: {
      page?: number | null;
      pageSize?: number | null;
      search?: string | null;
      ageCategoryId?: number | string | null;
      status?: "REGISTRATION" | "ACTIVE" | "FINISHED" | "NOT_HELD" | null;
    } = {},
  ) => {
    const axios = useApi();
    const requestId = ++seriesListRequestId;
    state.seriesLoading.value = true;

    return axios
      .get("/league-series", { params: cleanParams(query) })
      .then((res) => {
        if (requestId !== seriesListRequestId) return res.data.data;
        const data = res.data.data;
        const items = data?.items ?? [];
        state.seriesList.value = items;
        state.seriesLatestSeason.value =
          data?.latestSeason ?? items[0]?.latestSeason ?? null;
        setListMeta(state.seriesListMeta, state.seriesList, data, query);
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (requestId === seriesListRequestId) {
          state.seriesLoading.value = false;
        }
      });
  };

  let seriesDetailRequestId = 0;

  const getPublicSeriesById = (seriesId: number | string) => {
    const axios = useApi();
    const requestId = ++seriesDetailRequestId;
    state.seriesDetailLoading.value = true;

    return axios
      .get(`/league-series/${seriesId}`)
      .then((res) => {
        if (requestId !== seriesDetailRequestId) return res.data.data;
        state.seriesDetail.value = res.data.data;
        return res.data.data;
      })
      .catch((err) => {
        if (requestId !== seriesDetailRequestId) return null;
        state.seriesDetail.value = null;
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === seriesDetailRequestId) {
          state.seriesDetailLoading.value = false;
        }
      });
  };

  // ─── Profile: My series & My editions ──────────────────────────────────

  const getMySeries = (
    query: {
      page?: number;
      pageSize?: number;
      status?: "PENDING_APPROVAL" | "REGISTRATION" | "ACTIVE" | "FINISHED" | null;
      seasonId?: number | string | null;
      ageCategoryId?: number | string | null;
      search?: string | null;
    } = {},
    append = false,
  ) => {
    const axios = useApi();
    if (append) {
      state.mySeriesLoadingMore.value = true;
    } else {
      state.mySeriesLoading.value = true;
    }

    return axios
      .get("/league-series/me", { params: cleanParams(query) })
      .then((res) => {
        const data = res.data.data;
        const items = data?.items ?? [];
        if (append) {
          const existingIds = new Set(
            state.mySeriesList.value.map((item: any) =>
              Number(item.series?.id),
            ),
          );
          items.forEach((item: any) => {
            if (!existingIds.has(Number(item.series?.id))) {
              state.mySeriesList.value.push(item);
            }
          });
        } else {
          state.mySeriesList.value = items;
        }
        setListMeta(state.mySeriesListMeta, state.mySeriesList, data, query);
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (append) {
          state.mySeriesLoadingMore.value = false;
        } else {
          state.mySeriesLoading.value = false;
        }
      });
  };

  let myEditionsRequestId = 0;

  const getMyEditions = (
    query: {
      page?: number;
      pageSize?: number;
      status?: "REGISTRATION" | "ACTIVE" | "FINISHED";
      seriesId?: number | string;
    } = {},
  ) => {
    const axios = useApi();
    const requestId = ++myEditionsRequestId;
    state.myEditionsLoading.value = true;

    return axios
      .get("/league-editions/me", { params: cleanParams(query) })
      .then((res) => {
        if (requestId !== myEditionsRequestId) return res.data.data;
        const data = res.data.data;
        state.myEditions.value = data?.items ?? [];
        setListMeta(state.myEditionsMeta, state.myEditions, data, query);
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (requestId === myEditionsRequestId) {
          state.myEditionsLoading.value = false;
        }
      });
  };

  // ─── Edition detail & team/roster reads ────────────────────────────────

  let leagueDetailRequestId = 0;

  const getLeagueById = (editionId: number | string) => {
    const axios = useApi();
    const requestId = ++leagueDetailRequestId;
    state.leagueDetailLoading.value = true;
    state.loading.value = true;

    return axios
      .get(`/league-editions/${editionId}`)
      .then((res) => {
        if (requestId !== leagueDetailRequestId) return res.data.data;
        state.leagueDetail.value = res.data.data;
        return res.data.data;
      })
      .catch((err) => {
        if (requestId !== leagueDetailRequestId) return null;
        state.leagueDetail.value = null;
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        if (requestId === leagueDetailRequestId) {
          state.leagueDetailLoading.value = false;
          state.loading.value = false;
        }
      });
  };

  const getLeagueTeams = (
    editionId: number | string,
    query: { page?: number; pageSize?: number; search?: string } = {},
  ) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get(`/league-editions/${editionId}/teams`, { params: cleanParams(query) })
      .then((res) => {
        const data = res.data.data;
        state.leagueTeams.value = data?.items ?? data ?? [];
        setListMeta(state.leagueTeamsMeta, state.leagueTeams, data, query);
        return data;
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

  let myTeamsRequestId = 0;

  const getMyLeagueTeams = (editionId: number | string) => {
    const axios = useApi();
    const requestId = ++myTeamsRequestId;
    state.myTeamsLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/my-teams`)
      .then((res) => {
        if (requestId !== myTeamsRequestId) return res.data.data;
        const data = res.data.data;
        state.myTeams.value = data?.items ?? [];
        state.myPendingRequests.value = data?.pendingRequests ?? [];
        state.myTeamsEdition.value = data?.edition ?? null;
        state.myTeamsMeta.value = data
          ? { total: data.total ?? state.myTeams.value.length }
          : null;
        return data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (requestId === myTeamsRequestId) {
          state.myTeamsLoading.value = false;
        }
      });
  };

  const getLeagueTeamById = (
    editionId: number | string,
    leagueTeamId: number | string,
  ) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get(`/league-editions/${editionId}/teams/${leagueTeamId}`)
      .then((res) => {
        state.leagueTeamDetail.value = res.data.data;
        return res.data.data;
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

  const getLeagueTeamMembers = (
    editionId: number | string,
    leagueTeamId: number | string,
    query: {
      page?: number;
      pageSize?: number;
      role?: "COACH" | "PLAYER";
    } = {},
  ) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get(`/league-editions/${editionId}/teams/${leagueTeamId}/members`, {
        params: cleanParams(query),
      })
      .then((res) => {
        const data = res.data.data;
        state.leagueMembers.value = data?.items ?? data ?? [];
        setListMeta(state.leagueMembersMeta, state.leagueMembers, data, query);
        state.leagueMembersCan.value = data?.can ?? null;
        return data;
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

  let eligibleTeamsRequestId = 0;

  const getEligibleTeams = (
    editionId: number | string,
    query: {
      page?: number;
      pageSize?: number;
      search?: string;
      organizationId?: number | string;
      sameAgeCategoryOnly?: "true" | "false";
    } = {},
    append = false,
  ) => {
    const axios = useApi();
    const requestId = append ? eligibleTeamsRequestId : ++eligibleTeamsRequestId;
    if (append) {
      state.eligibleTeamsLoadingMore.value = true;
    } else {
      state.eligibleTeamsLoading.value = true;
    }

    return axios
      .get(`/league-editions/${editionId}/eligible-teams`, {
        params: cleanParams(query),
      })
      .then((res) => {
        if (requestId !== eligibleTeamsRequestId) return res.data.data;
        const data = res.data.data;
        const items = data?.items ?? data ?? [];
        if (append) {
          const existingIds = new Set(
            state.eligibleTeams.value.map((item: any) => Number(item.team?.id)),
          );
          items.forEach((item: any) => {
            if (!existingIds.has(Number(item.team?.id))) {
              state.eligibleTeams.value.push(item);
            }
          });
        } else {
          state.eligibleTeams.value = items;
        }
        setListMeta(state.eligibleTeamsMeta, state.eligibleTeams, data, query);
        return data;
      })
      .catch((err) => {
        if (requestId !== eligibleTeamsRequestId) return;
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (append) {
          state.eligibleTeamsLoadingMore.value = false;
        } else if (requestId === eligibleTeamsRequestId) {
          state.eligibleTeamsLoading.value = false;
        }
      });
  };

  const getMemberCandidates = (
    editionId: number | string,
    leagueTeamId: number | string,
    query: {
      page?: number;
      pageSize?: number;
      role?: "COACH" | "PLAYER";
      search?: string;
    } = {},
  ) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get(
        `/league-editions/${editionId}/teams/${leagueTeamId}/members/candidates`,
        {
          params: cleanParams(query),
        },
      )
      .then((res) => {
        const data = res.data.data;
        state.memberCandidates.value = data?.items ?? data ?? [];
        setListMeta(
          state.memberCandidatesMeta,
          state.memberCandidates,
          data,
          query,
        );
        return data;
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

  // ─── Mutation actions ──────────────────────────────────────────────────

  const getMyEditionRequests = (
    editionId: number | string,
    options: { silent?: boolean } = {},
  ) => {
    const axios = useApi();
    state.myEditionRequestsLoading.value = true;

    return axios
      .get(`/league-editions/${editionId}/registration-requests/my`)
      .then((res) => {
        const items = res.data.data?.items ?? [];
        state.myEditionRequests.value = items;
        return res.data.data;
      })
      .catch((err) => {
        if (!options.silent) {
          const message = err.response?.data?.message || "خطای سرور";
          handlerStore.setError(message);
        }
        return null;
      })
      .finally(() => {
        state.myEditionRequestsLoading.value = false;
      });
  };

  const submitRegistrationRequest = (
    editionId: number | string,
    data: { teamId: number | string; note?: string },
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(`/league-editions/${editionId}/registration-requests`, {
        teamId: Number(data.teamId),
        ...(data.note?.trim() ? { note: data.note.trim() } : {}),
      })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        throw err;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const cancelEditionRegistrationRequest = (
    editionId: number | string,
    requestId: number | string,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(
        `/league-editions/${editionId}/registration-requests/${requestId}/cancel`,
      )
      .then((res) => {
        const updated = res.data.data;
        if (updated) {
          state.myEditionRequests.value = state.myEditionRequests.value.map(
            (item: any) =>
              Number(item.id) === Number(requestId) ? updated : item,
          );
        }
        state.myPendingRequests.value = state.myPendingRequests.value.filter(
          (item: any) => Number(item.id) !== Number(requestId),
        );
        handlerStore.setSuccess(res.data.message);
        return updated;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return null;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const registerTeam = (
    editionId: number | string,
    data: { teamId: number | string },
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(`/league-editions/${editionId}/teams`, data)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res.data.data;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        throw err;
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const unregisterTeam = (
    editionId: number | string,
    leagueTeamId: number | string,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    handlerStore.postCheck = true;

    return axios
      .delete(`/league-editions/${editionId}/teams/${leagueTeamId}`)
      .then((res) => {
        state.leagueTeams.value = state.leagueTeams.value.filter(
          (team: any) => Number(team.id) !== Number(leagueTeamId),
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

  const addMembers = (
    editionId: number | string,
    leagueTeamId: number | string,
    data: { teamSeasonMemberIds: (number | string)[] },
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .post(`/league-editions/${editionId}/teams/${leagueTeamId}/members`, data)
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

  const removeMember = (
    editionId: number | string,
    leagueTeamId: number | string,
    memberId: number | string,
  ) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    handlerStore.postCheck = true;

    return axios
      .delete(
        `/league-editions/${editionId}/teams/${leagueTeamId}/members/${memberId}`,
      )
      .then((res) => {
        state.leagueMembers.value = state.leagueMembers.value.filter(
          (member: any) => Number(member.id) !== Number(memberId),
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

  return {
    getRegistrationEditions,
    getPublicSeriesList,
    getPublicSeriesById,
    getMySeries,
    getMyEditions,
    getLeagueById,
    getMyLeagueTeams,
    getLeagueTeamById,
    getLeagueTeams,
    getLeagueTeamMembers,
    getEligibleTeams,
    getMemberCandidates,
    getMyEditionRequests,
    submitRegistrationRequest,
    cancelEditionRegistrationRequest,
    registerTeam,
    unregisterTeam,
    addMembers,
    removeMember,
  };
}
