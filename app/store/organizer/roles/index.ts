import { computed, watch } from "vue";
import { defineStore } from "pinia";
import { MAX_ROLES_PER_ORGANIZER, useOrganizerRolesState } from "./state";
import { useOrganizerRolesActions } from "./actions";

export const useOrganizerRolesStore = defineStore("organizerRolesStore", () => {
  const state = useOrganizerRolesState();
  const actions = useOrganizerRolesActions(state);

  const canCreateMoreRoles = computed(
    () => state.roles.value.length < MAX_ROLES_PER_ORGANIZER,
  );

  const tokenCookie = useCookie<string | null>("token");
  watch(tokenCookie, (val) => {
    if (import.meta.client && !val) {
      actions.reset();
    }
  });

  return {
    ...state,
    ...actions,
    canCreateMoreRoles,
  };
});
