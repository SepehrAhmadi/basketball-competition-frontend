import { ref } from "vue";
import type { MinimalGameLeagueInfo } from "../home/state";

export interface CrossLeagueGameTeam {
  leagueTeamId: number;
  team: {
    id: number;
    name: string;
    logoUrl: string | null;
  };
  organization: {
    id: number;
    name: string;
  } | null;
  teamStatus?: string;
}

export interface CrossLeagueGameItem {
  id: number;
  status: string;
  resultType: string | null;
  group: { id: number; name: string } | null;
  bracketSeries: {
    id: number;
    roundNumber: number;
    slot: number;
    bestOf: number;
    gameNumberInSeries: number | null;
  } | null;
  homeTeam: CrossLeagueGameTeam;
  awayTeam: CrossLeagueGameTeam;
  scheduledDate: string | null;
  scheduledTime: string | null;
  currentPeriod: number | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerLeagueTeamId: number | null;
  forfeitLeagueTeamId: number | null;
  rescheduledFrom: { id: number; status: string } | null;
  rescheduledTo: { id: number; status: string } | null;
  league: MinimalGameLeagueInfo & {
    seriesLogoUrl: string | null;
    editionStatus: string;
  };
}

export interface SchedulePaginationMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface ScheduleFilterQuery {
  page?: number | null;
  pageSize?: number | null;
  ageCategoryId?: number | string | null;
  seriesId?: number | string | null;
  editionId?: number | string | null;
}

export interface MyGamesFilterQuery extends ScheduleFilterQuery {
  seasonId?: number | string | null;
}

export function useScheduleState() {
  // Public schedule
  const liveGames = ref<CrossLeagueGameItem[]>([]);
  const upcomingGames = ref<CrossLeagueGameItem[]>([]);
  const upcomingMeta = ref<SchedulePaginationMeta | null>(null);
  const upcomingLoading = ref(false);
  const upcomingInitialized = ref(false);

  const resultsGames = ref<CrossLeagueGameItem[]>([]);
  const resultsMeta = ref<SchedulePaginationMeta | null>(null);
  const resultsLoading = ref(false);
  const resultsInitialized = ref(false);

  // Profile: my games
  const myUpcomingGames = ref<CrossLeagueGameItem[]>([]);
  const myResultsGames = ref<CrossLeagueGameItem[]>([]);
  const myResultsMeta = ref<SchedulePaginationMeta | null>(null);
  const myGamesLoading = ref(false);
  const myGamesInitialized = ref(false);

  return {
    liveGames,
    upcomingGames,
    upcomingMeta,
    upcomingLoading,
    upcomingInitialized,
    resultsGames,
    resultsMeta,
    resultsLoading,
    resultsInitialized,
    myUpcomingGames,
    myResultsGames,
    myResultsMeta,
    myGamesLoading,
    myGamesInitialized,
  };
}
