import { ref } from "vue";
import type { GameStatusValue } from "~/store/dropdown/state";
import type { CompetitionAdvisory } from "../groups/state";

export interface GameTeamItem {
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

export interface GameBracketSeriesRef {
  id: number;
  roundNumber: number;
  slot: number;
  bestOf: number;
  gameNumberInSeries: number | null;
}

export type GameResultType = "NORMAL" | "FORFEIT";

export interface OrganizerGameItem {
  id: number;
  status: GameStatusValue;
  resultType: GameResultType | null;
  group: { id: number; name: string } | null;
  bracketSeries: GameBracketSeriesRef | null;
  homeTeam: GameTeamItem;
  awayTeam: GameTeamItem;
  scheduledDate: string | null;
  scheduledTime: string | null;
  currentPeriod: number | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerLeagueTeamId: number | null;
  forfeitLeagueTeamId: number | null;
  rescheduledFrom: { id: number; status: string } | null;
  rescheduledTo: { id: number; status: string } | null;
  resultNote: string | null;
  cancelReason: string | null;
  scheduleLock: CompetitionAdvisory | null;
  startLock: CompetitionAdvisory | null;
  cancelLock: CompetitionAdvisory | null;
  resultLock: CompetitionAdvisory | null;
  deleteLock: CompetitionAdvisory | null;
  issues: CompetitionAdvisory[];
}

export interface OrganizerGamesSummary {
  byStatus?: Record<string, number>;
  resultPending?: number;
  unfinished?: number;
  issues?: CompetitionAdvisory[];
}

export interface OrganizerGamesListMeta {
  total: number;
  page: number;
  pageSize: number;
}

export interface OrganizerGamesQueryParams {
  page?: number;
  pageSize?: number;
  search?: string;
  stage?: "GROUP" | "BRACKET";
  groupId?: number;
  bracketSeriesId?: number;
  status?: GameStatusValue;
  leagueTeamId?: number;
  dateFrom?: string;
  dateTo?: string;
  resultPending?: "true";
}

export interface CreateOrganizerGamePayload {
  bracketSeriesId?: number | null;
  homeLeagueTeamId: number;
  awayLeagueTeamId: number;
  scheduledDate?: string | null;
  scheduledTime?: string | null;
  rescheduledFromGameId?: number | null;
}

export interface UpdateOrganizerGameSchedulePayload {
  scheduledDate?: string | null;
  scheduledTime?: string | null;
}

export interface UpdateOrganizerGameStatusPayload {
  status: "LIVE" | "CANCELED";
  cancelReason?: string | null;
}

export type EnterOrganizerGameResultPayload =
  | {
      resultType: "NORMAL";
      homeScore: number;
      awayScore: number;
      resultNote?: string | null;
    }
  | {
      resultType: "FORFEIT";
      forfeitLeagueTeamId: number;
      resultNote?: string | null;
    };

export function useOrganizerGamesState() {
  const loading = ref(false);
  const submitting = ref(false);
  const gameList = ref<OrganizerGameItem[]>([]);
  const gameListMeta = ref<OrganizerGamesListMeta | null>(null);
  const gameSummary = ref<OrganizerGamesSummary | null>(null);
  const gameLock = ref<CompetitionAdvisory | null>(null);
  const gameLeague = ref<Record<string, any> | null>(null);

  return {
    loading,
    submitting,
    gameList,
    gameListMeta,
    gameSummary,
    gameLock,
    gameLeague,
  };
}
