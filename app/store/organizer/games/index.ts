import { defineStore } from "pinia";
import { useOrganizerGamesActions } from "./actions";
import { useOrganizerGamesState } from "./state";

export const useOrganizerGamesStore = defineStore("organizerGames", () => {
  const state = useOrganizerGamesState();
  const actions = useOrganizerGamesActions(state);

  return {
    ...state,
    ...actions,
  };
});
