import { ref } from "vue";
import type { LeagueFormatValue } from "../leagues/state";

export type CompetitionAdvisorySeverity = "INFO" | "WARNING" | "BLOCKER";

export interface CompetitionAdvisory {
  code: string;
  severity: CompetitionAdvisorySeverity;
  message: string;
  params: Record<string, string | number | boolean | null>;
}

export interface GroupStandingRow {
  leagueTeamId: number;
  rank: number | null;
  played: number | null;
  won: number | null;
  lost: number | null;
  points: number | null;
  pointsFor: number | null;
  pointsAgainst: number | null;
  difference: number | null;
  qualified?: boolean;
}

export interface GroupTeamItem {
  leagueTeamId: number;
  teamStatus?: string;
  team?: {
    id: number;
    name: string;
    logoUrl?: string | null;
  } | null;
  organization?: {
    id: number;
    name: string;
  } | null;
}

export interface OrganizerGroupItem {
  id: number;
  name: string;
  teamsCount: number;
  qualifiers: number | null;
  qualifiersOverride: number | null;
  gamesCount: number;
  finishedGamesCount: number;
  lock: CompetitionAdvisory | null;
  qualifiersLock: CompetitionAdvisory | null;
  issues: CompetitionAdvisory[];
  teams: GroupTeamItem[];
  standings: GroupStandingRow[];
}

export interface OrganizerGroupLeagueSummary {
  id: number;
  format: LeagueFormatValue | null;
  defaultQualifiersPerGroup: number | null;
}

export interface OrganizerUnassignedMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateOrganizerGroupPayload {
  name: string;
  qualifiersOverride?: number | null;
}

export interface UpdateOrganizerGroupPayload {
  name: string;
  qualifiersOverride: number | null;
}

export interface MoveTeamResponseData {
  affectedGroups?: Array<{
    id: number;
    teamsCount: number;
    qualifiers: number | null;
    issues?: CompetitionAdvisory[];
  }>;
  unassignedCount?: number;
  issues?: CompetitionAdvisory[];
}

export function useOrganizerGroupsState() {
  const loading = ref(false);
  const submitting = ref(false);
  const deletingId = ref<number | null>(null);

  const groupList = ref<OrganizerGroupItem[]>([]);
  const groupLeague = ref<OrganizerGroupLeagueSummary | null>(null);
  const groupLock = ref<CompetitionAdvisory | null>(null);
  const groupIssues = ref<CompetitionAdvisory[]>([]);
  const unassignedCount = ref(0);

  const unassignedList = ref<GroupTeamItem[]>([]);
  const unassignedMeta = ref<OrganizerUnassignedMeta | null>(null);
  const unassignedLoading = ref(false);

  return {
    loading,
    submitting,
    deletingId,
    groupList,
    groupLeague,
    groupLock,
    groupIssues,
    unassignedCount,
    unassignedList,
    unassignedMeta,
    unassignedLoading,
  };
}
