import { defineStore } from "pinia";
import { useOrganizerSeasonsActions } from "./actions";
import { useOrganizerSeasonsState } from "./state";

export const useOrganizerSeasonsStore = defineStore(
  "organizerSeasonsStore",
  () => {
    const state = useOrganizerSeasonsState();
    const actions = useOrganizerSeasonsActions(state);

    return {
      ...state,
      ...actions,
    };
  },
);
