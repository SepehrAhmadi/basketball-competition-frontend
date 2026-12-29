import { useUserStore } from "~/store/user";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

export default defineNuxtRouteMiddleware(async (to) => {
  const userStore = useUserStore();
  const token = useCookie<string | null>("token").value;

  if (!userStore.userProfile) {
    if (!token) {
      return navigateTo({ path: "/auth", query: { redirect: to.fullPath } });
    }
    try {
      await userStore.getUserMe();
    } catch {
      return navigateTo({ path: "/auth", query: { redirect: to.fullPath } });
    }
    if (!userStore.userProfile) {
      return navigateTo({ path: "/auth", query: { redirect: to.fullPath } });
    }
  }

  const workspaceStore = useOrganizerWorkspaceStore();
  if (!workspaceStore.loaded) {
    await workspaceStore.fetchMyWorkspaces();
  }

  if (
    to.path !== "/panel/organizer/onboarding" &&
    !workspaceStore.hasWorkspaces
  ) {
    return navigateTo("/panel/organizer/onboarding", { replace: true });
  }
});
