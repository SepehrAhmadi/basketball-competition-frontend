import type { GameStatusValue } from "~/store/dropdown/state";
import type { CompetitionAdvisory } from "~/store/organizer/groups/state";

export type CompetitionView = "groups" | "games" | "bracket";
export type PageState = "idle" | "loading" | "ready" | "error";
export type DropTarget = number | "unassigned" | null;

export type GameActionKey =
  | "scoresheet"
  | "reschedule"
  | "result"
  | "schedule"
  | "start"
  | "cancel"
  | "clear"
  | "delete";

export type GameConfirmType = "start" | "clear" | "delete";
export type GameStageFilter = "GROUP" | "BRACKET";
export type GameFormMode = "create" | "edit" | "reschedule";

export interface GameFilterState {
  search: string;
  stage: GameStageFilter | null;
  groupId: number | null;
  status: GameStatusValue | null;
  leagueTeamId: number | null;
  dateFrom: string;
  dateTo: string;
  resultPending: boolean;
}

export interface ResultFormState {
  type: "NORMAL" | "FORFEIT";
  homeScore: string | number;
  awayScore: string | number;
  forfeitId: number | null;
  note: string;
}

export interface MoveRequest {
  leagueTeamId: number;
  toGroupId: number | null;
}

export interface GroupFormPayload {
  name: string;
  qualifiersOverride: number | null;
}

export type { CompetitionAdvisory };
