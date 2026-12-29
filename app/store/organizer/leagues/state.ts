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

export function useOrganizerLeaguesState() {
  const leagueList = ref<OrganizerLeagueEditionItem[]>([]);
  const meta = ref<OrganizerLeagueEditionListMeta>({
    total: 0,
    page: 1,
    pageSize: 10,
  });
  const leagueDetail = ref<OrganizerLeagueEditionItem | null>(null);
  const formatDetail = ref<OrganizerLeagueFormatDetail | null>(null);

  const loading = ref(false);
  const detailLoading = ref(false);
  const formatLoading = ref(false);
  const cutoffLoading = ref(false);
  const submitting = ref(false);
  const formatSubmitting = ref(false);
  const updatingStatusId = ref<number | null>(null);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);

  return {
    leagueList,
    meta,
    leagueDetail,
    formatDetail,
    loading,
    detailLoading,
    formatLoading,
    cutoffLoading,
    submitting,
    formatSubmitting,
    updatingStatusId,
    deletingId,
    loaded,
  };
}
