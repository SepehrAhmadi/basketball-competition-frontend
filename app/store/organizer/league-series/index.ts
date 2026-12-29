import { defineStore } from "pinia";
import { useOrganizerLeagueSeriesActions } from "./actions";
import { useOrganizerLeagueSeriesState } from "./state";

export const useOrganizerLeagueSeriesStore = defineStore(
  "organizerLeagueSeriesStore",
  () => {
    const state = useOrganizerLeagueSeriesState();
    const actions = useOrganizerLeagueSeriesActions(state);

    return {
      ...state,
      ...actions,
    };
  },
);
