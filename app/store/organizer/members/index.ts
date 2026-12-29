import { watch } from "vue";
import { defineStore } from "pinia";
import { useOrganizerMembersState } from "./state";
import { useOrganizerMembersActions } from "./actions";

export const useOrganizerMembersStore = defineStore(
  "organizerMembersStore",
  () => {
    const state = useOrganizerMembersState();
    const actions = useOrganizerMembersActions(state);

    const tokenCookie = useCookie<string | null>("token");
    watch(tokenCookie, (val) => {
      if (import.meta.client && !val) {
        actions.reset();
      }
    });

    return {
      ...state,
      ...actions,
    };
  },
);
