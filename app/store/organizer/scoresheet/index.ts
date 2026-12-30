import { defineStore } from "pinia";
import { useOrganizerScoresheetActions } from "./actions";
import { useOrganizerScoresheetState } from "./state";

export const useOrganizerScoresheetStore = defineStore(
  "organizerScoresheet",
  () => {
    const state = useOrganizerScoresheetState();
    const actions = useOrganizerScoresheetActions(state);

    return {
      ...state,
      ...actions,
    };
  },
);
