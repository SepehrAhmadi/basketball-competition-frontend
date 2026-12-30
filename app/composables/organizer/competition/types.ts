import type { CompetitionAdvisory } from "~/store/organizer/groups/state";

export type CompetitionView = "groups" | "games" | "bracket";
export type PageState = "idle" | "loading" | "ready" | "error";
export type DropTarget = number | "unassigned" | null;

export interface MoveRequest {
  leagueTeamId: number;
  toGroupId: number | null;
}

export interface GroupFormPayload {
  name: string;
  qualifiersOverride: number | null;
}

export type { CompetitionAdvisory };
