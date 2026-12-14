import { defineStore } from "pinia";
import { useRequestState } from "./state";
import { useRequestActions } from "./actions";

export const useRequestStore = defineStore("request", () => {
  const state = useRequestState();
  const actions = useRequestActions(state);

  return {
    ...state,
    ...actions,
  };
});
