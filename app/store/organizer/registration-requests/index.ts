import { defineStore } from "pinia";
import { useOrganizerRegistrationRequestsActions } from "./actions";
import { useOrganizerRegistrationRequestsState } from "./state";

export const useOrganizerRegistrationRequestsStore = defineStore(
  "organizerRegistrationRequestsStore",
  () => {
    const state = useOrganizerRegistrationRequestsState();
    const actions = useOrganizerRegistrationRequestsActions(state);
    return { ...state, ...actions };
  },
);
