import { ref } from "vue";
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

export interface DropdownOption<T = number> {
  value: T;
  label: string;
}

export interface OrganizerSeasonDropdownOption extends DropdownOption<number> {
  isActive?: boolean;
}

export interface OrganizerLeagueEditionDropdownOption
  extends DropdownOption<number> {
  status?: LeagueEditionStatus;
  seasonId?: number;
  ageCategoryId?: number;
  seriesId?: number;
}

export const DEFAULT_SEASON_STATUS_OPTIONS: DropdownOption<SeasonStatusFilter>[] =
  [
    { value: "ACTIVE", label: "فعال" },
    { value: "INACTIVE", label: "غیرفعال" },
  ];

export const DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS: DropdownOption<LeagueSeriesStatus>[] =
  [
    { value: "ACTIVE", label: "فعال" },
    { value: "INACTIVE", label: "غیرفعال" },
  ];

export const DEFAULT_LEAGUE_STATUS_OPTIONS: DropdownOption<LeagueEditionStatus>[] =
  [
    { value: "INACTIVE", label: "غیرفعال" },
    { value: "REGISTRATION", label: "در حال ثبت‌نام" },
    { value: "ACTIVE", label: "در جریان" },
    { value: "FINISHED", label: "تمام‌شده" },
  ];

export const DEFAULT_LEAGUE_FORMAT_OPTIONS: DropdownOption<LeagueFormatValue>[] =
  [
    { value: "GROUPS_KNOCKOUT", label: "گروهی + حذفی" },
    { value: "SINGLE_GROUP_KNOCKOUT", label: "تک‌گروه + حذفی" },
    { value: "KNOCKOUT_ONLY", label: "فقط حذفی" },
  ];

export const DEFAULT_GROUP_ROUND_TYPE_OPTIONS: DropdownOption<GroupRoundTypeValue>[] =
  [
    { value: "ONE_ROUND", label: "یک‌دوره (همه با همه)" },
    { value: "DOUBLE_ROUND", label: "رفت و برگشت" },
  ];

export type GameStatusValue = "SCHEDULED" | "LIVE" | "FINISHED" | "CANCELED";

export interface GameEventTypeOption {
  value: string;
  label: string;
  group: string;
  isAction: boolean;
}

export interface OrganizerLeagueTeamDropdownOption
  extends DropdownOption<number> {
  organizationName?: string | null;
}

export const DEFAULT_GAME_STATUS_OPTIONS: DropdownOption<GameStatusValue>[] = [
  { value: "SCHEDULED", label: "برنامه‌ریزی‌شده" },
  { value: "LIVE", label: "در حال برگزاری" },
  { value: "FINISHED", label: "تمام‌شده" },
  { value: "CANCELED", label: "لغوشده" },
];

export const DEFAULT_TEAM_MEMBER_ROLE_OPTIONS: DropdownOption<TeamMemberRoleValue>[] =
  [
    { value: "PLAYER", label: "بازیکن" },
    { value: "COACH", label: "مربی" },
  ];

export function useDropdownState() {
  // Public dropdowns
  const seasonOptions = ref<any[]>([]);
  const ageCategoryOptions = ref<any[]>([]);
  const seriesOptions = ref<
    Array<{ value: number; label: string; ageCategoryId?: number }>
  >([]);
  const editionOptions = ref<
    Array<{
      value: number;
      label: string;
      seriesId?: number;
      seasonId?: number;
      ageCategoryId?: number;
    }>
  >([]);
  const roles = ref<any>(null);
  const coachDegree = ref<any>(null);
  const refereeDegrees = ref<any>(null);
  const playerPositions = ref<DropdownOption<string>[]>([]);

  // Global organizer & enum dropdowns
  const organizerTypes = ref<DropdownOption<OrganizerType>[]>([]);
  const entityKinds = ref<DropdownOption<OrganizerEntityKind>[]>([]);
  const organizerMetaLoaded = ref(false);

  const seasonStatusOptions = ref<DropdownOption<SeasonStatusFilter>[]>([
    ...DEFAULT_SEASON_STATUS_OPTIONS,
  ]);
  const seasonStatusOptionsLoading = ref(false);
  const seasonStatusOptionsLoaded = ref(false);

  const leagueSeriesStatusOptions = ref<DropdownOption<LeagueSeriesStatus>[]>([
    ...DEFAULT_LEAGUE_SERIES_STATUS_OPTIONS,
  ]);
  const leagueSeriesStatusOptionsLoading = ref(false);
  const leagueSeriesStatusOptionsLoaded = ref(false);

  const leagueStatusOptions = ref<DropdownOption<LeagueEditionStatus>[]>([
    ...DEFAULT_LEAGUE_STATUS_OPTIONS,
  ]);
  const leagueFormatOptions = ref<DropdownOption<LeagueFormatValue>[]>([
    ...DEFAULT_LEAGUE_FORMAT_OPTIONS,
  ]);
  const groupRoundTypeOptions = ref<DropdownOption<GroupRoundTypeValue>[]>([
    ...DEFAULT_GROUP_ROUND_TYPE_OPTIONS,
  ]);
  const leagueMetaDropdownsLoaded = ref(false);

  const teamMemberRoleOptions = ref<DropdownOption<TeamMemberRoleValue>[]>([
    ...DEFAULT_TEAM_MEMBER_ROLE_OPTIONS,
  ]);
  const teamMemberRolesLoaded = ref(false);

  // Organizer-scoped dropdowns
  const organizerSeasonOptions = ref<OrganizerSeasonDropdownOption[]>([]);
  const organizerSeasonsLoading = ref(false);
  const organizerSeasonsLoaded = ref(false);
  const organizerSeasonsOrganizerId = ref<number | null>(null);

  const organizerAgeCategoryOptions = ref<DropdownOption<number>[]>([]);
  const organizerAgeCategoriesLoading = ref(false);
  const organizerAgeCategoriesLoaded = ref(false);
  const organizerAgeCategoriesOrganizerId = ref<number | null>(null);

  const organizerLeagueSeriesOptions = ref<DropdownOption<number>[]>([]);
  const organizerLeagueSeriesLoading = ref(false);
  const organizerLeagueSeriesLoaded = ref(false);
  const organizerLeagueSeriesOrganizerId = ref<number | null>(null);

  const organizerFormLeagueSeriesOptions = ref<DropdownOption<number>[]>([]);
  const organizerFormLeagueSeriesLoading = ref(false);

  const organizerLeagueEditionOptions = ref<
    OrganizerLeagueEditionDropdownOption[]
  >([]);
  const organizerLeagueEditionsLoading = ref(false);

  const organizerOrganizationOptions = ref<DropdownOption<number>[]>([]);
  const organizerOrganizationsLoaded = ref(false);
  const organizerOrganizationsOrganizerId = ref<number | null>(null);

  const gameStatusOptions = ref<DropdownOption<GameStatusValue>[]>([
    ...DEFAULT_GAME_STATUS_OPTIONS,
  ]);
  const gameStatusesLoaded = ref(false);

  const gameEventTypeOptions = ref<GameEventTypeOption[]>([]);
  const gameEventTypesLoading = ref(false);
  const gameEventTypesLoaded = ref(false);

  const organizerLeagueGroupOptions = ref<DropdownOption<number>[]>([]);
  const organizerLeagueGroupsLoading = ref(false);

  const organizerLeagueTeamOptions = ref<OrganizerLeagueTeamDropdownOption[]>(
    [],
  );
  const organizerLeagueTeamsLoading = ref(false);

  return {
    seasonOptions,
    ageCategoryOptions,
    seriesOptions,
    editionOptions,
    roles,
    coachDegree,
    refereeDegrees,
    playerPositions,
    organizerTypes,
    entityKinds,
    organizerMetaLoaded,
    seasonStatusOptions,
    seasonStatusOptionsLoading,
    seasonStatusOptionsLoaded,
    leagueSeriesStatusOptions,
    leagueSeriesStatusOptionsLoading,
    leagueSeriesStatusOptionsLoaded,
    leagueStatusOptions,
    leagueFormatOptions,
    groupRoundTypeOptions,
    leagueMetaDropdownsLoaded,
    teamMemberRoleOptions,
    teamMemberRolesLoaded,
    organizerSeasonOptions,
    organizerSeasonsLoading,
    organizerSeasonsLoaded,
    organizerSeasonsOrganizerId,
    organizerAgeCategoryOptions,
    organizerAgeCategoriesLoading,
    organizerAgeCategoriesLoaded,
    organizerAgeCategoriesOrganizerId,
    organizerLeagueSeriesOptions,
    organizerLeagueSeriesLoading,
    organizerLeagueSeriesLoaded,
    organizerLeagueSeriesOrganizerId,
    organizerFormLeagueSeriesOptions,
    organizerFormLeagueSeriesLoading,
    organizerLeagueEditionOptions,
    organizerLeagueEditionsLoading,
    organizerOrganizationOptions,
    organizerOrganizationsLoaded,
    organizerOrganizationsOrganizerId,
    gameStatusOptions,
    gameStatusesLoaded,
    gameEventTypeOptions,
    gameEventTypesLoading,
    gameEventTypesLoaded,
    organizerLeagueGroupOptions,
    organizerLeagueGroupsLoading,
    organizerLeagueTeamOptions,
    organizerLeagueTeamsLoading,
  };
}
