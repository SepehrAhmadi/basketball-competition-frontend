import { defineStore } from "pinia";
import { usePublicProfileState } from "./state";
import { usePublicProfileActions } from "./actions";

export const usePublicProfileStore = defineStore("publicProfileStore", () => {
  const state = usePublicProfileState();
  const actions = usePublicProfileActions(state);

  return {
    ...state,
    ...actions,
  };
});
