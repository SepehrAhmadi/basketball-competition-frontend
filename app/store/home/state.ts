import { ref } from "vue";

export interface MinimalGameTeamItem {
  leagueTeamId: number;
  teamId: number;
  name: string;
  logoUrl: string | null;
}

export interface MinimalGameLeagueInfo {
  seriesId: number;
  seriesName: string;
  editionId: number;
  ageCategory: { id: number; name: string };
  season: { id: number; name: string };
}

export interface MinimalGameItem {
  id: number;
  leagueEditionId: number;
  status: string;
  resultType: string | null;
  scheduledDate: string | null;
  scheduledTime: string | null;
  currentPeriod: number | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerLeagueTeamId: number | null;
  homeTeam: MinimalGameTeamItem;
  awayTeam: MinimalGameTeamItem;
  league: MinimalGameLeagueInfo;
}

export interface HomeMyLastGame extends MinimalGameItem {
  myPlayerStats: {
    points: number;
    trb: number;
    ast: number;
    eff: number;
  } | null;
}

export interface HomeMyStatus {
  liveGame: MinimalGameItem | null;
  nextGame: MinimalGameItem | null;
  lastGame: HomeMyLastGame | null;
}

export interface HomeLeaderHighlight {
  userId: number;
  fullName: string;
  photoUrl: string | null;
  team: { id: number; name: string; logoUrl: string | null } | null;
  gamesPlayed: number;
  value: number;
}

export interface HomeTopLeaders {
  season: { id: number; name: string } | null;
  topEff: HomeLeaderHighlight | null;
  topScorer: HomeLeaderHighlight | null;
  topRebounder: HomeLeaderHighlight | null;
  topAssister: HomeLeaderHighlight | null;
}

export interface HomeOrganizationCard {
  entityType: "ORGANIZATION";
  id: number;
  name: string;
  logoUrl: string | null;
  city: string | null;
  activeTeamsCount: number;
}

export interface LiveGameSummaryPayload {
  gameId: number;
  leagueEditionId: number;
  status: string;
  currentPeriod: number | null;
  homeScore: number | null;
  awayScore: number | null;
  resultType: string | null;
  timestamp?: string;
}

export interface HomeFeedData {
  myStatus: HomeMyStatus | null;
  liveGames: MinimalGameItem[];
  upcomingGames: MinimalGameItem[];
  recentResults: MinimalGameItem[];
  topLeaders: HomeTopLeaders;
  openRegistrations: any[];
  featuredOrganizations: HomeOrganizationCard[];
}

export function useHomeState() {
  const homeData = ref<HomeFeedData | null>(null);
  const loading = ref(false);
  const initialized = ref(false);

  return {
    homeData,
    loading,
    initialized,
  };
}
