import { ref } from "vue";

export type LeagueEditionStatus =
  | "INACTIVE"
  | "REGISTRATION"
  | "ACTIVE"
  | "FINISHED";

export type LeagueRegistrationMode = "OPEN" | "APPROVAL_REQUIRED";

export type LeagueFormatValue =
  | "GROUPS_KNOCKOUT"
  | "SINGLE_GROUP_KNOCKOUT"
  | "KNOCKOUT_ONLY";

export type GroupRoundTypeValue = "ONE_ROUND" | "DOUBLE_ROUND";

export type LeagueEditionAdvisorySeverity = "INFO" | "WARNING" | "BLOCKER";

export interface LeagueEditionAdvisory {
  code: string;
  severity: LeagueEditionAdvisorySeverity;
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export interface LeagueEditionStatusOptionLock {
  status: LeagueEditionStatus;
  lock: LeagueEditionAdvisory | null;
}

export interface OrganizerLeagueEditionItem {
  id: number;
  series: { id: number; name: string; logoUrl: string | null };
  description: string | null;
  status: LeagueEditionStatus;
  startDate: string | null;
  endDate: string | null;
  rosterDeadline: string | null;
  ageCategoryCutoffId: number;
  format: LeagueFormatValue | null;
  winPoints: number;
  lossPoints: number;
  groupRoundType: GroupRoundTypeValue | null;
  defaultQualifiersPerGroup: number | null;
  maxTeams: number | null;
  registrationMode: LeagueRegistrationMode;
  minPlayersPerTeam: number | null;
  maxPlayersPerTeam: number | null;
  ageCategory: { id: number; name: string };
  season: { id: number; name: string };
  minBirthDate: string | null;
  teamsCount: number;
  remainingSlots: number | null;
  isFull: boolean;
  pendingRequestsCount: number;
  pendingInvitesCount: number;
  deleteLock: LeagueEditionAdvisory | null;
  registrationModeLock: LeagueEditionAdvisory | null;
  statusOptions: LeagueEditionStatusOptionLock[];
  createdAt?: string;
  updatedAt?: string;
}

export interface OrganizerLeagueEditionListMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface OrganizerLeagueFormatDetail {
  edition: {
    id: number;
    format: LeagueFormatValue | null;
    winPoints: number;
    lossPoints: number;
    groupRoundType: GroupRoundTypeValue | null;
    defaultQualifiersPerGroup: number | null;
  };
  lock: LeagueEditionAdvisory | null;
}

export interface DropdownOption<T = number> {
  value: T;
  label: string;
}

export type CutoffPreviewResult = {
  id: number;
  minBirthDate: string | null;
} | null;

export interface CreateOrganizerLeagueEditionPayload {
  seriesId: number;
  seasonId: number;
  startDate?: string | null;
  endDate?: string | null;
  rosterDeadline?: string | null;
  registrationMode?: LeagueRegistrationMode;
  maxTeams?: number | null;
  minPlayersPerTeam?: number | null;
  maxPlayersPerTeam?: number | null;
  description?: string | null;
}

export interface UpdateOrganizerLeagueEditionPayload {
  startDate?: string | null;
  endDate?: string | null;
  rosterDeadline?: string | null;
  registrationMode?: LeagueRegistrationMode;
  maxTeams?: number | null;
  minPlayersPerTeam?: number | null;
  maxPlayersPerTeam?: number | null;
  description?: string | null;
}

export interface UpdateOrganizerLeagueFormatPayload {
  format: LeagueFormatValue;
  winPoints: number;
  lossPoints: number;
  groupRoundType?: GroupRoundTypeValue;
  defaultQualifiersPerGroup?: number;
}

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

export function useOrganizerLeaguesState() {
  const leagueList = ref<OrganizerLeagueEditionItem[]>([]);
  const meta = ref<OrganizerLeagueEditionListMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const leagueDetail = ref<OrganizerLeagueEditionItem | null>(null);
  const formatDetail = ref<OrganizerLeagueFormatDetail | null>(null);

  const seasonOptions = ref<DropdownOption<number>[]>([]);
  const ageCategoryOptions = ref<DropdownOption<number>[]>([]);
  const filterSeriesOptions = ref<DropdownOption<number>[]>([]);
  const formSeriesOptions = ref<DropdownOption<number>[]>([]);
  const statusOptions = ref<DropdownOption<LeagueEditionStatus>[]>([
    ...DEFAULT_LEAGUE_STATUS_OPTIONS,
  ]);
  const formatOptions = ref<DropdownOption<LeagueFormatValue>[]>([
    ...DEFAULT_LEAGUE_FORMAT_OPTIONS,
  ]);
  const groupRoundTypeOptions = ref<DropdownOption<GroupRoundTypeValue>[]>([
    ...DEFAULT_GROUP_ROUND_TYPE_OPTIONS,
  ]);

  const loading = ref(false);
  const detailLoading = ref(false);
  const formatLoading = ref(false);
  const formSeriesLoading = ref(false);
  const cutoffLoading = ref(false);
  const submitting = ref(false);
  const formatSubmitting = ref(false);
  const updatingStatusId = ref<number | null>(null);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);
  const dropdownsLoaded = ref(false);

  return {
    leagueList,
    meta,
    leagueDetail,
    formatDetail,
    seasonOptions,
    ageCategoryOptions,
    filterSeriesOptions,
    formSeriesOptions,
    statusOptions,
    formatOptions,
    groupRoundTypeOptions,
    loading,
    detailLoading,
    formatLoading,
    formSeriesLoading,
    cutoffLoading,
    submitting,
    formatSubmitting,
    updatingStatusId,
    deletingId,
    loaded,
    dropdownsLoaded,
  };
}
