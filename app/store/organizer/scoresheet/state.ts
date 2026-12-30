import { ref } from "vue";
import type { OrganizerGameItem } from "../games/state";
import type { CompetitionAdvisory } from "../groups/state";

export interface ScoresheetPlayerRow {
  leagueTeamMemberId: number;
  userId: number;
  fullName: string;
  photoUrl: string | null;
  age: number | null;
  positions: string[];
  height: number | null;
  jerseyNumber: number | null;
  isStarter: boolean;
  isOnCourt: boolean;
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

export interface ScoresheetTeamTotals {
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
  currentPeriodFouls: number | null;
}

export interface ScoresheetQuarterScore {
  period: number;
  label: string;
  homeScore: number;
  awayScore: number;
  homeFouls: number;
  awayFouls: number;
}

export interface ScoresheetRecentEvent {
  id: number;
  period: number;
  periodLabel: string;
  leagueTeamId: number;
  leagueTeamMemberId: number;
  jerseyNumber: number | null;
  playerName: string;
  eventType: string;
  pointsDelta: number;
  createdAt: string;
}

export interface OrganizerScoresheetData {
  edition: Record<string, any>;
  game: OrganizerGameItem;
  quarterScores: ScoresheetQuarterScore[];
  onCourt: {
    home: ScoresheetPlayerRow[];
    away: ScoresheetPlayerRow[];
  };
  teamStats: {
    home: ScoresheetTeamTotals;
    away: ScoresheetTeamTotals;
  };
  boxScore: {
    home: ScoresheetPlayerRow[];
    away: ScoresheetPlayerRow[];
  };
  rosters: {
    home: ScoresheetPlayerRow[];
    away: ScoresheetPlayerRow[];
  };
  recentEvents: ScoresheetRecentEvent[];
  hasLiveEvents: boolean;
  liveLock: CompetitionAdvisory | null;
  statsLock: CompetitionAdvisory | null;
  issues: CompetitionAdvisory[];
}

export type UpdateLineupPayload =
  | {
      mode: "SET_STARTERS";
      leagueTeamId: number;
      memberIds: number[];
    }
  | {
      mode: "SUBSTITUTE";
      leagueTeamId: number;
      outMemberId?: number | null;
      inMemberId: number;
    };

export interface RecordScoresheetEventPayload {
  leagueTeamMemberId: number;
  eventType: string;
}

export interface ManualStatRowPayload {
  leagueTeamMemberId: number;
  isStarter?: boolean;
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
}

export function useOrganizerScoresheetState() {
  const loading = ref(false);
  const mutating = ref(false);
  const scoresheet = ref<OrganizerScoresheetData | null>(null);
  const loadError = ref(false);
  const errorMessage = ref<string | null>(null);

  return {
    loading,
    mutating,
    scoresheet,
    loadError,
    errorMessage,
  };
}
