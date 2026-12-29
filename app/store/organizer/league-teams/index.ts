import { defineStore } from "pinia";
import { useOrganizerLeagueTeamsActions } from "./actions";
import { useOrganizerLeagueTeamsState } from "./state";

export const useOrganizerLeagueTeamsStore = defineStore(
  "organizer-league-teams",
  () => {
    const state = useOrganizerLeagueTeamsState();
    const actions = useOrganizerLeagueTeamsActions(state);
    return { ...state, ...actions };
  },
);
