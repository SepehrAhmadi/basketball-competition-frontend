import { watch } from "vue";
import { defineStore } from "pinia";
import { useDropdownState } from "./state";
import { useDropdownActions } from "./actions";

export const useDropdownStore = defineStore("dropdownStore", () => {
  const state = useDropdownState();
  const actions = useDropdownActions(state);

  const tokenCookie = useCookie<string | null>("token");
  watch(tokenCookie, (val) => {
    if (import.meta.client && !val) {
      actions.resetOrganizerDropdowns();
    }
  });

  return {
    ...state,
    ...actions,
  };
});
