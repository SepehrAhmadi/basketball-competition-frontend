import { defineStore } from "pinia";
import { useOrganizerBracketsActions } from "./actions";
import { useOrganizerBracketsState } from "./state";

export const useOrganizerBracketsStore = defineStore(
  "organizerBrackets",
  () => {
    const state = useOrganizerBracketsState();
    const actions = useOrganizerBracketsActions(state);

    return {
      ...state,
      ...actions,
    };
  },
);
