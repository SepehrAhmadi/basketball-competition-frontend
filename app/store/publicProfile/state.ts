import { ref } from "vue";
import type { CrossLeagueGameItem } from "../schedule/state";

export interface AvailableScopeEdition {
  id: number;
  seriesId: number;
  seriesName: string;
  seasonId: number;
  seasonName: string;
  ageCategoryId: number;
  ageCategoryName: string;
  status: string;
}

export interface AvailableScopes {
  seasons: { id: number; name: string }[];
  ageCategories: { id: number; name: string }[];
  series: { id: number; name: string; ageCategoryId: number }[];
  editions: AvailableScopeEdition[];
}

export interface ScopeFilterValue {
  seasonId: number | null;
  ageCategoryId: number | null;
  seriesId: number | null;
  editionId: number | null;
}

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface DerivedStatTotals {
  fg2m: number;
  fg2a: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  orb: number;
  drb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  points: number;
  fgm: number;
  fga: number;
  trb: number;
  fgPct: number | null;
  fg2Pct: number | null;
  fg3Pct: number | null;
  ftPct: number | null;
  eff: number;
}

export interface PerGameStatAverages {
  points: number;
  fgm: number;
  fga: number;
  fg2m: number;
  fg2a: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  orb: number;
  drb: number;
  trb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  eff: number;
}

export interface PlayerAggregateStats {
  gamesPlayed: number;
  gamesStarted: number;
  totals: DerivedStatTotals;
  perGame: PerGameStatAverages;
}

export interface TeamAggregateStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winPct: number | null;
  forfeitLosses: number;
  pointsFor: number;
  pointsAgainst: number;
  ppgFor: number;
  ppgAgainst: number;
  pointDiff: number;
  boxScoreGames: number;
  totals: DerivedStatTotals;
  perGame: PerGameStatAverages;
}

export interface TeamTopPlayerHighlight {
  userId: number;
  fullName: string;
  photoUrl: string | null;
  gamesPlayed: number;
  perGameValue: number;
  totalValue: number;
}

export interface SingleTeamStatsResult {
  summary: TeamAggregateStats;
  topPlayers: {
    topScorer: TeamTopPlayerHighlight | null;
    topRebounder: TeamTopPlayerHighlight | null;
    topAssister: TeamTopPlayerHighlight | null;
    topEff: TeamTopPlayerHighlight | null;
  };
}

export interface PlayerGameLogItem {
  gameId: number;
  leagueEditionId: number;
  scheduledDate: string | null;
  scheduledTime: string | null;
  team: { id: number; name: string; logoUrl: string | null };
  opponent: { id: number; name: string; logoUrl: string | null };
  isHome: boolean;
  teamScore: number | null;
  opponentScore: number | null;
  result: "W" | "L" | null;
  league: {
    seriesId: number;
    seriesName: string;
    editionId: number;
    ageCategory: { id: number; name: string };
    season: { id: number; name: string };
  };
  isStarter: boolean;
  stats: DerivedStatTotals;
}

export interface PublicOrganizationDetail {
  id: number;
  name: string;
  logoUrl: string | null;
  city: string | null;
  description: string | null;
  stats: {
    activeTeamsCount: number;
    activeMembersCount: number;
    editionsCount: number;
  };
  teams: {
    id: number;
    name: string;
    logoUrl: string | null;
    foundedDate: string | null;
    ageCategory: { id: number; name: string } | null;
  }[];
  editions: {
    id: number;
    status: string;
    series: {
      id: number;
      name: string;
      logoUrl: string | null;
      ageCategory: { id: number; name: string };
    };
    season: { id: number; name: string };
    teams: { leagueTeamId: number; teamId: number; teamName: string }[];
  }[];
}

export interface PublicTeamDetail {
  id: number;
  name: string;
  logoUrl: string | null;
  foundedDate: string | null;
  organization: {
    id: number;
    name: string;
    logoUrl: string | null;
    city: string | null;
  };
  ageCategory: { id: number; name: string } | null;
  recentForm: ("W" | "L")[];
  availableScopes: AvailableScopes;
}

export interface PublicTeamRoster {
  season: { id: number; name: string; isActive: boolean } | null;
  availableSeasons: { id: number; name: string; isActive: boolean }[];
  coaches: {
    userId: number;
    fullName: string;
    photoUrl: string | null;
    isHeadCoach: boolean;
    degree: string | null;
  }[];
  players: {
    userId: number;
    fullName: string;
    photoUrl: string | null;
    age: number | null;
    jerseyNumber: number | null;
    position: string | null;
    height: number | null;
  }[];
}

export interface PublicUserDetail {
  id: number;
  fullName: string;
  photoUrl: string | null;
  age: number | null;
  roles: string[];
  player: { position: string | null; height: number | null } | null;
  coach: { degree: string | null } | null;
  referee: { licenseLevel: string | null } | null;
  managedOrganizations: {
    id: number;
    name: string;
    logoUrl: string | null;
    city: string | null;
  }[];
  careerHistory: {
    season: { id: number; name: string; isActive: boolean };
    role: string;
    jerseyNumber: number | null;
    isHeadCoach: boolean;
    team: {
      id: number;
      name: string;
      logoUrl: string | null;
      ageCategory: { id: number; name: string } | null;
    };
    organization: { id: number; name: string };
  }[];
  hasPlayerStats: boolean;
  availableScopes: AvailableScopes;
}

export interface TeamGamesQuery extends ScopeFilterValue {
  tab: "all" | "upcoming" | "results";
  page: number;
  pageSize: number;
}

export interface UserGameLogQuery extends ScopeFilterValue {
  page: number;
  pageSize: number;
}

export function usePublicProfileState() {
  // Organization
  const organization = ref<PublicOrganizationDetail | null>(null);
  const organizationLoading = ref(false);
  const organizationNotFound = ref(false);

  // Team
  const team = ref<PublicTeamDetail | null>(null);
  const teamLoading = ref(false);
  const teamNotFound = ref(false);
  const teamStats = ref<SingleTeamStatsResult | null>(null);
  const teamStatsLoading = ref(false);
  const teamRecentResults = ref<CrossLeagueGameItem[]>([]);
  const teamGames = ref<CrossLeagueGameItem[]>([]);
  const teamGamesMeta = ref<PaginationMeta | null>(null);
  const teamGamesLoading = ref(false);
  const teamGamesInitialized = ref(false);
  const teamRoster = ref<PublicTeamRoster | null>(null);
  const teamRosterLoading = ref(false);

  // User
  const user = ref<PublicUserDetail | null>(null);
  const userLoading = ref(false);
  const userNotFound = ref(false);
  const userStats = ref<PlayerAggregateStats | null>(null);
  const userStatsLoading = ref(false);
  const userGameLog = ref<PlayerGameLogItem[]>([]);
  const userGameLogMeta = ref<PaginationMeta | null>(null);
  const userGameLogLoading = ref(false);
  const userGameLogInitialized = ref(false);

  return {
    organization,
    organizationLoading,
    organizationNotFound,
    team,
    teamLoading,
    teamNotFound,
    teamStats,
    teamStatsLoading,
    teamRecentResults,
    teamGames,
    teamGamesMeta,
    teamGamesLoading,
    teamGamesInitialized,
    teamRoster,
    teamRosterLoading,
    user,
    userLoading,
    userNotFound,
    userStats,
    userStatsLoading,
    userGameLog,
    userGameLogMeta,
    userGameLogLoading,
    userGameLogInitialized,
  };
}
