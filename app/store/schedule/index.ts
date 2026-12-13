import { defineStore } from "pinia";
import { useScheduleState } from "./state";
import { useScheduleActions } from "./actions";

export const useScheduleStore = defineStore("scheduleStore", () => {
  const state = useScheduleState();
  const actions = useScheduleActions(state);

  return {
    ...state,
    ...actions,
  };
});
