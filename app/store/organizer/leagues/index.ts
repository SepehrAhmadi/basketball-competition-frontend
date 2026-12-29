import { defineStore } from "pinia";
import { useOrganizerLeaguesActions } from "./actions";
import { useOrganizerLeaguesState } from "./state";

export const useOrganizerLeaguesStore = defineStore("organizer-leagues", () => {
  const state = useOrganizerLeaguesState();
  const actions = useOrganizerLeaguesActions(state);
  return { ...state, ...actions };
});
