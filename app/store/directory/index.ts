import { defineStore } from "pinia";
import { useDirectoryState } from "./state";
import { useDirectoryActions } from "./actions";

export const useDirectoryStore = defineStore("directoryStore", () => {
  const state = useDirectoryState();
  const actions = useDirectoryActions(state);

  return {
    ...state,
    ...actions,
  };
});
