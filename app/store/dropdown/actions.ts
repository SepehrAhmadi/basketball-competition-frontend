import { useApi } from "~/composables/useApi";
import {
  useOrganizerApi,
  useOrganizerGlobalApi,
} from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "../handler";
import { useOrganizerWorkspaceStore } from "../organizer/workspace";
import type {
  OrganizerEntityKind,
  OrganizerType,
} from "../organizer/workspace/state";
import type { SeasonStatusFilter } from "../organizer/seasons/state";
import type { LeagueSeriesStatus } from "../organizer/league-series/state";
import type {
  GroupRoundTypeValue,
  LeagueEditionStatus,
  LeagueFormatValue,
} from "../organizer/leagues/state";
import type { TeamMemberRoleValue } from "../organizer/league-teams/state";
import {
  DEFAULT_GAME_STATUS_OPTIONS,
  DEFAULT_GROUP_ROUND_TYPE_OPTIONS,
  DEFAULT_LEAGUE_FORMAT_OPTIONS,
  DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS,
  DEFAULT_LEAGUE_STATUS_OPTIONS,
  DEFAULT_SEASON_STATUS_OPTIONS,
  DEFAULT_TEAM_MEMBER_ROLE_OPTIONS,
  type DropdownOption,
  type GameEventTypeOption,
  type GameStatusValue,
  type OrganizerLeagueEditionDropdownOption,
  type OrganizerLeagueTeamDropdownOption,
  type OrganizerSeasonDropdownOption,
  type useDropdownState,
} from "./state";

type StateType = ReturnType<typeof useDropdownState>;

function extractDropdownItems<T>(raw: unknown): DropdownOption<T>[] {
  if (Array.isArray(raw)) {
    return raw as DropdownOption<T>[];
  }
  if (raw && typeof raw === "object") {
    const items = (raw as { items?: unknown }).items;
    if (Array.isArray(items)) {
      return items as DropdownOption<T>[];
    }
  }
  return [];
}

export function useDropdownActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let organizerSeasonsReqId = 0;
  let organizerAgeCategoriesReqId = 0;
  let organizerSeriesReqId = 0;
  let organizerFormSeriesReqId = 0;
  let organizerEditionsReqId = 0;
  let organizerOrganizationsReqId = 0;
  let teamMemberRolesReqId = 0;
  let leagueMetaReqId = 0;
  let gameStatusesReqId = 0;
  let gameEventTypesReqId = 0;
  let organizerLeagueGroupsReqId = 0;
  let organizerLeagueTeamsReqId = 0;

  const handleOrganizerForbidden = async (status?: number) => {
    if (status === 403) {
      const workspaceStore = useOrganizerWorkspaceStore();
      await workspaceStore.fetchMyWorkspaces(true);
    }
  };

  // ── Public dropdowns ────────────────────────────────────────────────────────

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

  const getRoles = () => {
    if (Array.isArray(state.roles.value) && state.roles.value.length > 0) {
      return Promise.resolve(state.roles.value);
    }
    const axios = useApi();

    return axios
      .get("/dropdown/roles")
      .then((res) => {
        state.roles.value = res.data.data.roles;
        return state.roles.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  const getCoachDegree = () => {
    if (
      Array.isArray(state.coachDegree.value) &&
      state.coachDegree.value.length > 0
    ) {
      return Promise.resolve(state.coachDegree.value);
    }
    const axios = useApi();

    return axios
      .get("/dropdown/coach-degrees")
      .then((res) => {
        state.coachDegree.value = res.data.data.degrees;
        return state.coachDegree.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  const getRefereeDegree = () => {
    if (
      Array.isArray(state.refereeDegrees.value) &&
      state.refereeDegrees.value.length > 0
    ) {
      return Promise.resolve(state.refereeDegrees.value);
    }
    const axios = useApi();

    return axios
      .get("/dropdown/referee-levels")
      .then((res) => {
        state.refereeDegrees.value = res.data.data.levels;
        return state.refereeDegrees.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  const getPlayerPositions = () => {
    if (state.playerPositions.value.length > 0) {
      return Promise.resolve(state.playerPositions.value);
    }
    const axios = useApi();

    return axios
      .get("/dropdown/player-positions")
      .then((res) => {
        const list = res.data.data?.positions ?? [];
        state.playerPositions.value = Array.isArray(list) ? list : [];
        return state.playerPositions.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      });
  };

  // ── Global organizer & enum dropdowns ───────────────────────────────────────

  const fetchOrganizerMetaDropdowns = async (force = false): Promise<void> => {
    if (state.organizerMetaLoaded.value && !force) return;

    const axios = useApi();
    try {
      const [typesRes, kindsRes] = await Promise.all([
        axios.get<{
          data?: { organizerTypes?: DropdownOption<OrganizerType>[] };
        }>("/dropdown/organizer-types"),
        axios.get<{
          data?: {
            entityKinds?: DropdownOption<OrganizerEntityKind>[];
          };
        }>("/dropdown/organizer-entity-kinds"),
      ]);

      const types = typesRes.data?.data?.organizerTypes;
      const kinds = kindsRes.data?.data?.entityKinds;
      state.organizerTypes.value = Array.isArray(types) ? types : [];
      state.entityKinds.value = Array.isArray(kinds) ? kinds : [];
      state.organizerMetaLoaded.value = true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در دریافت اطلاعات پایه برگزارکننده";
      handlerStore.setError(message);
    }
  };

  const fetchSeasonStatusOptions = async (
    force = false,
  ): Promise<DropdownOption<SeasonStatusFilter>[]> => {
    if (state.seasonStatusOptionsLoaded.value && !force) {
      return state.seasonStatusOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    state.seasonStatusOptionsLoading.value = true;

    try {
      const res = await globalApi.get<{
        data?: DropdownOption<SeasonStatusFilter>[];
      }>("/dropdown/season-statuses");
      const raw = res.data?.data;
      if (Array.isArray(raw) && raw.length > 0) {
        state.seasonStatusOptions.value = raw;
      } else {
        state.seasonStatusOptions.value = [...DEFAULT_SEASON_STATUS_OPTIONS];
      }
      state.seasonStatusOptionsLoaded.value = true;
      return state.seasonStatusOptions.value;
    } catch {
      state.seasonStatusOptions.value = [...DEFAULT_SEASON_STATUS_OPTIONS];
      return state.seasonStatusOptions.value;
    } finally {
      state.seasonStatusOptionsLoading.value = false;
    }
  };

  const fetchLeagueSeriesStatusOptions = async (
    force = false,
  ): Promise<DropdownOption<LeagueSeriesStatus>[]> => {
    if (state.leagueSeriesStatusOptionsLoaded.value && !force) {
      return state.leagueSeriesStatusOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    state.leagueSeriesStatusOptionsLoading.value = true;

    try {
      const res = await globalApi.get<{
        data?:
          | DropdownOption<LeagueSeriesStatus>[]
          | { items?: DropdownOption<LeagueSeriesStatus>[] };
      }>("/dropdowns/league-series-statuses");
      const items = extractDropdownItems<LeagueSeriesStatus>(res.data?.data);
      state.leagueSeriesStatusOptions.value =
        items.length > 0 ? items : [...DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS];
      state.leagueSeriesStatusOptionsLoaded.value = true;
      return state.leagueSeriesStatusOptions.value;
    } catch {
      state.leagueSeriesStatusOptions.value = [
        ...DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS,
      ];
      return state.leagueSeriesStatusOptions.value;
    } finally {
      state.leagueSeriesStatusOptionsLoading.value = false;
    }
  };

  const fetchLeagueMetaDropdowns = async (force = false): Promise<void> => {
    if (state.leagueMetaDropdownsLoaded.value && !force) return;

    const globalApi = useOrganizerGlobalApi();
    const requestId = ++leagueMetaReqId;

    const [statusesRes, formatsRes, roundTypesRes] = await Promise.allSettled([
      globalApi.get<{ data?: unknown }>("/dropdown/league-statuses"),
      globalApi.get<{ data?: unknown }>("/dropdown/league-formats"),
      globalApi.get<{ data?: unknown }>("/dropdown/group-round-types"),
    ]);

    if (requestId !== leagueMetaReqId) return;

    if (statusesRes.status === "fulfilled") {
      const items = extractDropdownItems<LeagueEditionStatus>(
        statusesRes.value.data?.data,
      );
      state.leagueStatusOptions.value =
        items.length > 0 ? items : [...DEFAULT_LEAGUE_STATUS_OPTIONS];
    } else {
      state.leagueStatusOptions.value = [...DEFAULT_LEAGUE_STATUS_OPTIONS];
    }

    if (formatsRes.status === "fulfilled") {
      const items = extractDropdownItems<LeagueFormatValue>(
        formatsRes.value.data?.data,
      );
      state.leagueFormatOptions.value =
        items.length > 0 ? items : [...DEFAULT_LEAGUE_FORMAT_OPTIONS];
    } else {
      state.leagueFormatOptions.value = [...DEFAULT_LEAGUE_FORMAT_OPTIONS];
    }

    if (roundTypesRes.status === "fulfilled") {
      const items = extractDropdownItems<GroupRoundTypeValue>(
        roundTypesRes.value.data?.data,
      );
      state.groupRoundTypeOptions.value =
        items.length > 0 ? items : [...DEFAULT_GROUP_ROUND_TYPE_OPTIONS];
    } else {
      state.groupRoundTypeOptions.value = [...DEFAULT_GROUP_ROUND_TYPE_OPTIONS];
    }

    state.leagueMetaDropdownsLoaded.value = true;
  };

  const fetchTeamMemberRoleOptions = async (
    force = false,
  ): Promise<DropdownOption<TeamMemberRoleValue>[]> => {
    if (state.teamMemberRolesLoaded.value && !force) {
      return state.teamMemberRoleOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    const requestId = ++teamMemberRolesReqId;
    try {
      const res = await globalApi.get<{ data?: unknown }>(
        "/dropdown/team-member-roles",
      );
      if (requestId !== teamMemberRolesReqId) {
        return state.teamMemberRoleOptions.value;
      }
      const items = extractDropdownItems<TeamMemberRoleValue>(res.data?.data);
      state.teamMemberRoleOptions.value =
        items.length > 0 ? items : [...DEFAULT_TEAM_MEMBER_ROLE_OPTIONS];
      state.teamMemberRolesLoaded.value = true;
      return state.teamMemberRoleOptions.value;
    } catch {
      state.teamMemberRoleOptions.value = [...DEFAULT_TEAM_MEMBER_ROLE_OPTIONS];
      return state.teamMemberRoleOptions.value;
    }
  };

  // ── Organizer-scoped dropdowns ──────────────────────────────────────────────

  const fetchOrganizerSeasonOptions = async (
    force = false,
    organizerId?: number,
  ): Promise<OrganizerSeasonDropdownOption[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.organizerSeasonOptions.value = [];
      state.organizerSeasonsLoaded.value = false;
      state.organizerSeasonsOrganizerId.value = null;
      return [];
    }

    if (
      state.organizerSeasonsLoaded.value &&
      state.organizerSeasonsOrganizerId.value === targetId &&
      !force
    ) {
      return state.organizerSeasonOptions.value;
    }

    const requestId = ++organizerSeasonsReqId;
    state.organizerSeasonsLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: OrganizerSeasonDropdownOption[] };
      }>(
        "/organizer/dropdowns/seasons",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== organizerSeasonsReqId) {
        return state.organizerSeasonOptions.value;
      }

      const items = res.data?.data?.items;
      state.organizerSeasonOptions.value = Array.isArray(items) ? items : [];
      state.organizerSeasonsLoaded.value = true;
      state.organizerSeasonsOrganizerId.value = targetId;
      return state.organizerSeasonOptions.value;
    } catch (err: any) {
      if (requestId !== organizerSeasonsReqId) {
        return state.organizerSeasonOptions.value;
      }
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست فصل‌ها";
      handlerStore.setError(message);
      await handleOrganizerForbidden(err?.response?.status);
      return state.organizerSeasonOptions.value;
    } finally {
      if (requestId === organizerSeasonsReqId) {
        state.organizerSeasonsLoading.value = false;
      }
    }
  };

  const fetchOrganizerAgeCategoryOptions = async (
    force = false,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return state.organizerAgeCategoryOptions.value;

    if (
      state.organizerAgeCategoriesLoaded.value &&
      state.organizerAgeCategoriesOrganizerId.value === targetId &&
      !force
    ) {
      return state.organizerAgeCategoryOptions.value;
    }

    const requestId = ++organizerAgeCategoriesReqId;
    state.organizerAgeCategoriesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/age-categories",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== organizerAgeCategoriesReqId) {
        return state.organizerAgeCategoryOptions.value;
      }

      const items = extractDropdownItems<number>(res.data?.data);
      state.organizerAgeCategoryOptions.value = items;
      state.organizerAgeCategoriesLoaded.value = true;
      state.organizerAgeCategoriesOrganizerId.value = targetId;
      return state.organizerAgeCategoryOptions.value;
    } catch (err: any) {
      if (requestId !== organizerAgeCategoriesReqId) {
        return state.organizerAgeCategoryOptions.value;
      }
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست رده‌های سنی";
      handlerStore.setError(message);
      await handleOrganizerForbidden(err?.response?.status);
      return state.organizerAgeCategoryOptions.value;
    } finally {
      if (requestId === organizerAgeCategoriesReqId) {
        state.organizerAgeCategoriesLoading.value = false;
      }
    }
  };

  const fetchOrganizerLeagueSeriesOptions = async (
    force = false,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.organizerLeagueSeriesOptions.value = [];
      state.organizerLeagueSeriesLoaded.value = false;
      state.organizerLeagueSeriesOrganizerId.value = null;
      return [];
    }

    if (
      state.organizerLeagueSeriesLoaded.value &&
      state.organizerLeagueSeriesOrganizerId.value === targetId &&
      !force
    ) {
      return state.organizerLeagueSeriesOptions.value;
    }

    const requestId = ++organizerSeriesReqId;
    state.organizerLeagueSeriesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/league-series",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== organizerSeriesReqId) {
        return state.organizerLeagueSeriesOptions.value;
      }

      const items = extractDropdownItems<number>(res.data?.data);
      state.organizerLeagueSeriesOptions.value = items;
      state.organizerLeagueSeriesLoaded.value = true;
      state.organizerLeagueSeriesOrganizerId.value = targetId;
      return items;
    } catch (err: any) {
      if (requestId !== organizerSeriesReqId) {
        return state.organizerLeagueSeriesOptions.value;
      }
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست سری‌های لیگ";
      handlerStore.setError(message);
      await handleOrganizerForbidden(err?.response?.status);
      return state.organizerLeagueSeriesOptions.value;
    } finally {
      if (requestId === organizerSeriesReqId) {
        state.organizerLeagueSeriesLoading.value = false;
      }
    }
  };

  const fetchOrganizerFormLeagueSeriesOptions = async (
    ageCategoryId: number,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.organizerFormLeagueSeriesOptions.value = [];
      return [];
    }

    const requestId = ++organizerFormSeriesReqId;
    state.organizerFormLeagueSeriesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/league-series",
        {
          params: {
            ageCategoryId,
            status: "ACTIVE",
            page: 1,
            pageSize: 100,
          },
        },
        targetId,
      );
      if (requestId !== organizerFormSeriesReqId) {
        return state.organizerFormLeagueSeriesOptions.value;
      }

      const items = extractDropdownItems<number>(res.data?.data);
      state.organizerFormLeagueSeriesOptions.value = items;
      return items;
    } catch (err: any) {
      if (requestId !== organizerFormSeriesReqId) {
        return state.organizerFormLeagueSeriesOptions.value;
      }
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست سری‌های فعال";
      handlerStore.setError(message);
      await handleOrganizerForbidden(err?.response?.status);
      state.organizerFormLeagueSeriesOptions.value = [];
      return [];
    } finally {
      if (requestId === organizerFormSeriesReqId) {
        state.organizerFormLeagueSeriesLoading.value = false;
      }
    }
  };

  const fetchOrganizerLeagueEditionOptions = async (options?: {
    search?: string;
    seasonId?: number | null;
    seriesId?: number | null;
    page?: number;
    pageSize?: number;
    organizerId?: number;
  }): Promise<OrganizerLeagueEditionDropdownOption[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.organizerLeagueEditionOptions.value = [];
      return [];
    }

    const requestId = ++organizerEditionsReqId;
    state.organizerLeagueEditionsLoading.value = true;

    const params: Record<string, string | number> = {
      page: options?.page ?? 1,
      pageSize: options?.pageSize ?? 100,
    };
    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;
    if (options?.seasonId) params.seasonId = options.seasonId;
    if (options?.seriesId) params.seriesId = options.seriesId;

    try {
      const res = await organizerApi.get<{
        data?: { items?: OrganizerLeagueEditionDropdownOption[] };
      }>("/organizer/dropdowns/league-editions", { params }, targetId);
      if (requestId !== organizerEditionsReqId) {
        return state.organizerLeagueEditionOptions.value;
      }

      const raw = res.data?.data?.items;
      const items = Array.isArray(raw) ? raw : [];
      state.organizerLeagueEditionOptions.value = items;
      return items;
    } catch (err: any) {
      if (requestId !== organizerEditionsReqId) {
        return state.organizerLeagueEditionOptions.value;
      }
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست دوره‌های لیگ";
      handlerStore.setError(message);
      await handleOrganizerForbidden(err?.response?.status);
      return state.organizerLeagueEditionOptions.value;
    } finally {
      if (requestId === organizerEditionsReqId) {
        state.organizerLeagueEditionsLoading.value = false;
      }
    }
  };

  const fetchOrganizerOrganizationOptions = async (
    force = false,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return [];

    if (
      state.organizerOrganizationsLoaded.value &&
      state.organizerOrganizationsOrganizerId.value === targetId &&
      !force
    ) {
      return state.organizerOrganizationOptions.value;
    }

    const requestId = ++organizerOrganizationsReqId;
    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/organizations",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== organizerOrganizationsReqId) {
        return state.organizerOrganizationOptions.value;
      }
      const items = extractDropdownItems<number>(res.data?.data);
      state.organizerOrganizationOptions.value = items;
      state.organizerOrganizationsLoaded.value = true;
      state.organizerOrganizationsOrganizerId.value = targetId;
      return items;
    } catch {
      return state.organizerOrganizationOptions.value;
    }
  };

  const fetchGameStatusOptions = async (
    force = false,
  ): Promise<DropdownOption<GameStatusValue>[]> => {
    if (state.gameStatusesLoaded.value && !force) {
      return state.gameStatusOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    const requestId = ++gameStatusesReqId;
    try {
      const res = await globalApi.get<{
        data?:
          | { statuses?: DropdownOption<GameStatusValue>[] }
          | DropdownOption<GameStatusValue>[];
      }>("/dropdown/game-statuses");
      if (requestId !== gameStatusesReqId) {
        return state.gameStatusOptions.value;
      }
      const rawData = res.data?.data;
      const items =
        rawData && !Array.isArray(rawData) && Array.isArray(rawData.statuses)
          ? rawData.statuses
          : extractDropdownItems<GameStatusValue>(rawData);
      state.gameStatusOptions.value =
        items.length > 0 ? items : [...DEFAULT_GAME_STATUS_OPTIONS];
      state.gameStatusesLoaded.value = true;
      return state.gameStatusOptions.value;
    } catch {
      if (requestId === gameStatusesReqId) {
        state.gameStatusOptions.value = [...DEFAULT_GAME_STATUS_OPTIONS];
      }
      return state.gameStatusOptions.value;
    }
  };

  const fetchGameEventTypeOptions = async (
    force = false,
  ): Promise<GameEventTypeOption[]> => {
    if (state.gameEventTypesLoaded.value && !force) {
      return state.gameEventTypeOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    const requestId = ++gameEventTypesReqId;
    state.gameEventTypesLoading.value = true;
    try {
      const res = await globalApi.get<{
        data?: { eventTypes?: GameEventTypeOption[] } | GameEventTypeOption[];
      }>("/dropdown/game-event-types");
      if (requestId !== gameEventTypesReqId) {
        return state.gameEventTypeOptions.value;
      }
      const rawData = res.data?.data;
      const items =
        rawData && !Array.isArray(rawData) && Array.isArray(rawData.eventTypes)
          ? rawData.eventTypes
          : Array.isArray(rawData)
            ? rawData
            : [];
      state.gameEventTypeOptions.value = items;
      if (items.length > 0) {
        state.gameEventTypesLoaded.value = true;
      }
      return state.gameEventTypeOptions.value;
    } catch (err: any) {
      if (requestId !== gameEventTypesReqId) {
        return state.gameEventTypeOptions.value;
      }
      if (state.gameEventTypeOptions.value.length === 0) {
        const message =
          err?.response?.data?.message || "خطا در دریافت انواع رویدادهای بازی";
        handlerStore.setError(message);
      }
      return state.gameEventTypeOptions.value;
    } finally {
      if (requestId === gameEventTypesReqId) {
        state.gameEventTypesLoading.value = false;
      }
    }
  };

  const fetchOrganizerLeagueGroupOptions = async (
    leagueEditionId: number | string,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.organizerLeagueGroupOptions.value = [];
      return [];
    }

    const requestId = ++organizerLeagueGroupsReqId;
    state.organizerLeagueGroupsLoading.value = true;
    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/league-groups",
        {
          params: { leagueEditionId, page: 1, pageSize: 100 },
        },
        targetId,
      );
      if (requestId !== organizerLeagueGroupsReqId) {
        return state.organizerLeagueGroupOptions.value;
      }
      const items = extractDropdownItems<number>(res.data?.data);
      state.organizerLeagueGroupOptions.value = items;
      return items;
    } catch (err: any) {
      if (requestId !== organizerLeagueGroupsReqId) {
        return state.organizerLeagueGroupOptions.value;
      }
      state.organizerLeagueGroupOptions.value = [];
      await handleOrganizerForbidden(err?.response?.status);
      return [];
    } finally {
      if (requestId === organizerLeagueGroupsReqId) {
        state.organizerLeagueGroupsLoading.value = false;
      }
    }
  };

  const fetchOrganizerLeagueTeamOptions = async (
    leagueEditionId: number | string,
    groupId?: number | null,
    organizerId?: number,
  ): Promise<OrganizerLeagueTeamDropdownOption[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.organizerLeagueTeamOptions.value = [];
      return [];
    }

    const requestId = ++organizerLeagueTeamsReqId;
    state.organizerLeagueTeamsLoading.value = true;
    try {
      const res = await organizerApi.get<{
        data?: { items?: OrganizerLeagueTeamDropdownOption[] };
      }>(
        "/organizer/dropdowns/league-teams",
        {
          params: {
            leagueEditionId,
            page: 1,
            pageSize: 100,
            ...(groupId ? { groupId } : {}),
          },
        },
        targetId,
      );
      if (requestId !== organizerLeagueTeamsReqId) {
        return state.organizerLeagueTeamOptions.value;
      }
      const raw = res.data?.data?.items;
      const items = Array.isArray(raw) ? raw : [];
      state.organizerLeagueTeamOptions.value = items;
      return items;
    } catch (err: any) {
      if (requestId !== organizerLeagueTeamsReqId) {
        return state.organizerLeagueTeamOptions.value;
      }
      state.organizerLeagueTeamOptions.value = [];
      await handleOrganizerForbidden(err?.response?.status);
      return [];
    } finally {
      if (requestId === organizerLeagueTeamsReqId) {
        state.organizerLeagueTeamsLoading.value = false;
      }
    }
  };

  const clearCompetitionDropdowns = () => {
    organizerLeagueGroupsReqId += 1;
    organizerLeagueTeamsReqId += 1;
    state.organizerLeagueGroupOptions.value = [];
    state.organizerLeagueGroupsLoading.value = false;
    state.organizerLeagueTeamOptions.value = [];
    state.organizerLeagueTeamsLoading.value = false;
  };

  const fetchOrganizerLeagueDropdowns = async (
    force = false,
    organizerId?: number,
  ): Promise<void> => {
    await Promise.allSettled([
      fetchOrganizerSeasonOptions(force, organizerId),
      fetchOrganizerAgeCategoryOptions(force, organizerId),
      fetchOrganizerLeagueSeriesOptions(force, organizerId),
      fetchLeagueMetaDropdowns(force),
    ]);
  };

  const resetOrganizerFormLeagueSeries = () => {
    organizerFormSeriesReqId += 1;
    state.organizerFormLeagueSeriesOptions.value = [];
    state.organizerFormLeagueSeriesLoading.value = false;
  };

  const resetOrganizerDropdowns = () => {
    organizerSeasonsReqId += 1;
    organizerAgeCategoriesReqId += 1;
    organizerSeriesReqId += 1;
    organizerFormSeriesReqId += 1;
    organizerEditionsReqId += 1;
    organizerOrganizationsReqId += 1;

    state.organizerSeasonOptions.value = [];
    state.organizerSeasonsLoading.value = false;
    state.organizerSeasonsLoaded.value = false;
    state.organizerSeasonsOrganizerId.value = null;

    state.organizerAgeCategoryOptions.value = [];
    state.organizerAgeCategoriesLoading.value = false;
    state.organizerAgeCategoriesLoaded.value = false;
    state.organizerAgeCategoriesOrganizerId.value = null;

    state.organizerLeagueSeriesOptions.value = [];
    state.organizerLeagueSeriesLoading.value = false;
    state.organizerLeagueSeriesLoaded.value = false;
    state.organizerLeagueSeriesOrganizerId.value = null;

    state.organizerFormLeagueSeriesOptions.value = [];
    state.organizerFormLeagueSeriesLoading.value = false;

    state.organizerLeagueEditionOptions.value = [];
    state.organizerLeagueEditionsLoading.value = false;

    state.organizerOrganizationOptions.value = [];
    state.organizerOrganizationsLoaded.value = false;
    state.organizerOrganizationsOrganizerId.value = null;

    clearCompetitionDropdowns();
  };

  return {
    getSeasonOptions,
    getAgeCategoryOptions,
    getSeriesOptions,
    getEditionOptions,
    getRoles,
    getCoachDegree,
    getRefereeDegree,
    getPlayerPositions,
    fetchOrganizerMetaDropdowns,
    fetchSeasonStatusOptions,
    fetchLeagueSeriesStatusOptions,
    fetchLeagueMetaDropdowns,
    fetchTeamMemberRoleOptions,
    fetchOrganizerSeasonOptions,
    fetchOrganizerAgeCategoryOptions,
    fetchOrganizerLeagueSeriesOptions,
    fetchOrganizerFormLeagueSeriesOptions,
    fetchOrganizerLeagueEditionOptions,
    fetchOrganizerOrganizationOptions,
    fetchGameStatusOptions,
    fetchGameEventTypeOptions,
    fetchOrganizerLeagueGroupOptions,
    fetchOrganizerLeagueTeamOptions,
    clearCompetitionDropdowns,
    fetchOrganizerLeagueDropdowns,
    resetOrganizerFormLeagueSeries,
    resetOrganizerDropdowns,
  };
}
