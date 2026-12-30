import { ref } from "vue";
import type { OrganizerGameItem } from "../games/state";
import type { CompetitionAdvisory } from "../groups/state";

export type BestOfValue = 1 | 3 | 5 | 7;
export type BracketStatus = "DRAFT" | "PUBLISHED";
export type BracketSlot = "A" | "B";
export type BracketSeriesStatus =
  | "PENDING"
  | "READY"
  | "IN_PROGRESS"
  | "FINISHED";

export interface BracketTeamSummary {
  id: number;
  name: string;
  logoUrl: string | null;
}

export type BracketOrganizationSummary = {
  id: number;
  name: string;
} | null;

export interface BracketSeriesTeamSlot {
  leagueTeamId: number | null;
  seed: number | null;
  team: BracketTeamSummary | null;
  organization: BracketOrganizationSummary;
  teamStatus?: string;
  isBye: boolean;
  fromSeriesId: number | null;
  swapLock: CompetitionAdvisory | null;
}

export interface BracketSeriesItem {
  id: number;
  roundNumber: number;
  slot: number;
  status: BracketSeriesStatus;
  bestOf: BestOfValue;
  winsA: number;
  winsB: number;
  winnerLeagueTeamId: number | null;
  nextSeriesId: number | null;
  feedsIntoSlot: BracketSlot | null;
  gamesCount: number;
  teamA: BracketSeriesTeamSlot;
  teamB: BracketSeriesTeamSlot;
  addGameLock: CompetitionAdvisory | null;
}

export interface BracketRoundItem {
  roundNumber: number;
  bestOf: BestOfValue;
  bestOfLock: CompetitionAdvisory | null;
  series: BracketSeriesItem[];
}

export interface BracketSeedItem {
  seed: number;
  leagueTeamId: number;
  team: BracketTeamSummary;
  organization: BracketOrganizationSummary;
  teamStatus?: string;
  isBye: boolean;
  entrySeriesId?: number;
  entrySlot?: BracketSlot;
  groupId?: number | null;
  groupName?: string | null;
  rankInGroup?: number | null;
  avgPoints?: number | null;
  avgDifference?: number | null;
}

export interface OrganizerBracketData {
  id: number;
  status: BracketStatus;
  size: number;
  totalRounds: number;
  seeds: BracketSeedItem[];
  rounds: BracketRoundItem[];
  issues: CompetitionAdvisory[];
  publishLock: CompetitionAdvisory | null;
  unpublishLock: CompetitionAdvisory | null;
  deleteLock: CompetitionAdvisory | null;
}

export interface BracketCandidateItem {
  leagueTeamId: number;
  team: BracketTeamSummary;
  organization: BracketOrganizationSummary;
  teamStatus?: string;
}

export interface OrganizerBracketPreview {
  edition: Record<string, any> | null;
  createLock: CompetitionAdvisory | null;
  canCreate: boolean;
  mode: "GROUPED" | "KNOCKOUT_ONLY" | null;
  size: number;
  totalRounds: number;
  byeCount: number;
  firstRoundSeriesCount: number;
  seeds: BracketSeedItem[];
  candidates: BracketCandidateItem[];
  issues: CompetitionAdvisory[];
}

export interface CreateOrganizerBracketPayload {
  defaultBestOf?: BestOfValue;
  roundBestOf?: Record<string, BestOfValue>;
  seeds?: number[];
}

export interface SwapBracketSlotsPayload {
  first: { seriesId: number; slot: BracketSlot };
  second: { seriesId: number; slot: BracketSlot };
}

export function useOrganizerBracketsState() {
  const loading = ref(false);
  const previewLoading = ref(false);
  const submitting = ref(false);

  const bracket = ref<OrganizerBracketData | null>(null);
  const bracketEdition = ref<Record<string, any> | null>(null);
  const createLock = ref<CompetitionAdvisory | null>(null);
  const preview = ref<OrganizerBracketPreview | null>(null);

  const seriesGames = ref<OrganizerGameItem[]>([]);
  const seriesGamesLoading = ref(false);

  return {
    loading,
    previewLoading,
    submitting,
    bracket,
    bracketEdition,
    createLock,
    preview,
    seriesGames,
    seriesGamesLoading,
  };
}
