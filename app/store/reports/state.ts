import { ref } from "vue";
import type {
  DerivedStatTotals,
  PaginationMeta,
  PerGameStatAverages,
  ScopeFilterValue,
  TeamAggregateStats,
} from "../publicProfile/state";

export type PublicPlayerLeaderMetric =
  | "eff"
  | "ppg"
  | "rpg"
  | "apg"
  | "spg"
  | "bpg"
  | "fgPct"
  | "fg3Pct"
  | "ftPct";

export type PublicTeamLeaderMetric =
  | "winPct"
  | "ppgFor"
  | "ppgAgainst"
  | "pointDiff"
  | "trb"
  | "ast"
  | "fgPct"
  | "fg3Pct";

export interface PlayerLeaderItem {
  rank: number;
  userId: number;
  fullName: string;
  photoUrl: string | null;
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
    organization: { id: number; name: string };
  } | null;
  gamesPlayed: number;
  gamesStarted: number;
  metricValue: number;
  perGame: PerGameStatAverages;
  totals: DerivedStatTotals;
}

export interface TeamLeaderItem {
  rank: number;
  teamId: number;
  name: string;
  logoUrl: string | null;
  organization: { id: number; name: string };
  ageCategory: { id: number; name: string } | null;
  metricValue: number;
  summary: TeamAggregateStats;
}

export interface SingleGamePlayerRecord {
  userId: number;
  fullName: string;
  photoUrl: string | null;
  team: { id: number; name: string; logoUrl: string | null };
  opponent: { id: number; name: string; logoUrl: string | null };
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
  value: number;
}

export interface SingleGameMatchRecord {
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  scheduledTime: string | null;
  homeTeam: { id: number; name: string; logoUrl: string | null };
  awayTeam: { id: number; name: string; logoUrl: string | null };
  homeScore: number;
  awayScore: number;
  totalPoints: number;
  margin: number;
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
}

export interface SingleGameTeamRecord {
  team: { id: number; name: string; logoUrl: string | null };
  opponent: { id: number; name: string; logoUrl: string | null };
  teamScore: number | null;
  opponentScore: number | null;
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  league: {
    seriesId: number;
    seriesName: string;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
  value: number;
}

export interface RecordsReportResult {
  playerHighs: {
    mostPoints: SingleGamePlayerRecord | null;
    mostRebounds: SingleGamePlayerRecord | null;
    mostAssists: SingleGamePlayerRecord | null;
    mostSteals: SingleGamePlayerRecord | null;
    mostBlocks: SingleGamePlayerRecord | null;
    mostThreePointers: SingleGamePlayerRecord | null;
    highestEfficiency: SingleGamePlayerRecord | null;
  };
  gameHighs: {
    highestScoringGame: SingleGameMatchRecord | null;
    closestGame: SingleGameMatchRecord | null;
    largestMarginGame: SingleGameMatchRecord | null;
    mostTeamRebounds: SingleGameTeamRecord | null;
  };
}

export interface PlayerLeadersQuery extends ScopeFilterValue {
  metric: PublicPlayerLeaderMetric;
  minGames?: number;
  search?: string | null;
  page: number;
  pageSize: number;
}

export interface TeamLeadersQuery extends ScopeFilterValue {
  metric: PublicTeamLeaderMetric;
  minGames?: number;
  search?: string | null;
  page: number;
  pageSize: number;
}

export function useReportsState() {
  const playerLeaders = ref<PlayerLeaderItem[]>([]);
  const playerLeadersMeta = ref<PaginationMeta | null>(null);
  const playerLeadersLoading = ref(false);
  const playerLeadersInitialized = ref(false);

  const playerSearchItems = ref<PlayerLeaderItem[]>([]);
  const playerSearchMeta = ref<PaginationMeta | null>(null);
  const playerSearchLoading = ref(false);
  const playerSearchInitialized = ref(false);

  const teamLeaders = ref<TeamLeaderItem[]>([]);
  const teamLeadersMeta = ref<PaginationMeta | null>(null);
  const teamLeadersLoading = ref(false);
  const teamLeadersInitialized = ref(false);

  const teamSearchItems = ref<TeamLeaderItem[]>([]);
  const teamSearchMeta = ref<PaginationMeta | null>(null);
  const teamSearchLoading = ref(false);
  const teamSearchInitialized = ref(false);

  const records = ref<RecordsReportResult | null>(null);
  const recordsLoading = ref(false);
  const recordsInitialized = ref(false);

  return {
    playerLeaders,
    playerLeadersMeta,
    playerLeadersLoading,
    playerLeadersInitialized,
    playerSearchItems,
    playerSearchMeta,
    playerSearchLoading,
    playerSearchInitialized,
    teamLeaders,
    teamLeadersMeta,
    teamLeadersLoading,
    teamLeadersInitialized,
    teamSearchItems,
    teamSearchMeta,
    teamSearchLoading,
    teamSearchInitialized,
    records,
    recordsLoading,
    recordsInitialized,
  };
}
