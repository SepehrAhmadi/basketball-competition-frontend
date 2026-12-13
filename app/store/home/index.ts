import { defineStore } from "pinia";
import { useHomeState } from "./state";
import { useHomeActions } from "./actions";

export const useHomeStore = defineStore("homeStore", () => {
  const state = useHomeState();
  const actions = useHomeActions(state);

  return {
    ...state,
    ...actions,
  };
});
