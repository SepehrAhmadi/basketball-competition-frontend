import { computed, watch } from "vue";
import { defineStore } from "pinia";
import { MAX_OWNED_ORGANIZERS, useOrganizerWorkspaceState } from "./state";
import { useOrganizerWorkspaceActions } from "./actions";

export const useOrganizerWorkspaceStore = defineStore(
  "organizerWorkspaceStore",
  () => {
    const state = useOrganizerWorkspaceState();
    const actions = useOrganizerWorkspaceActions(state);

    const activeWorkspace = computed(() => {
      if (state.activeOrganizerId.value === null) return null;
      return (
        state.workspaces.value.find(
          (w) => w.id === state.activeOrganizerId.value,
        ) ?? null
      );
    });

    const hasWorkspaces = computed(() => state.workspaces.value.length > 0);

    const ownedCount = computed(
      () =>
        state.workspaces.value.filter(
          (w) =>
            w.membership.isOwner &&
            (w.membership.status ?? "ACTIVE") === "ACTIVE",
        ).length,
    );

    const canCreateMore = computed(
      () => ownedCount.value < MAX_OWNED_ORGANIZERS,
    );

    const tokenCookie = useCookie<string | null>("token");
    watch(tokenCookie, (val) => {
      if (import.meta.client && !val) {
        actions.reset();
      }
    });

    const workspaceRefreshTick = useState<number>(
      "organizer-workspaces-refresh-tick",
      () => 0,
    );
    watch(workspaceRefreshTick, () => {
      if (import.meta.client && state.loaded.value) {
        void actions.fetchMyWorkspaces(true);
      }
    });

    return {
      ...state,
      ...actions,
      activeWorkspace,
      hasWorkspaces,
      ownedCount,
      canCreateMore,
    };
  },
);
