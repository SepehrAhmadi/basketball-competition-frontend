import { defineStore } from "pinia";
import { useOrganizerGroupsState } from "./state";
import { useOrganizerGroupsActions } from "./actions";

export const useOrganizerGroupsStore = defineStore("organizerGroups", () => {
  const state = useOrganizerGroupsState();
  const actions = useOrganizerGroupsActions(state);

  return {
    ...state,
    ...actions,
  };
});
