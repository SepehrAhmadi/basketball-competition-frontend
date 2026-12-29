import { defineStore } from "pinia";
import { useOrganizerCutoffsActions } from "./actions";
import { useOrganizerCutoffsState } from "./state";

export const useOrganizerCutoffsStore = defineStore(
  "organizerCutoffsStore",
  () => {
    const state = useOrganizerCutoffsState();
    const actions = useOrganizerCutoffsActions(state);

    return {
      ...state,
      ...actions,
    };
  },
);
