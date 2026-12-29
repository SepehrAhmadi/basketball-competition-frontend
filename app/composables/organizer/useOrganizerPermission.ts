import { computed } from "vue";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

export const ORGANIZER_PERMISSION_CODES = [
  "organizer.settings.view",
  "organizer.settings.update",
  "organizer.roles.view",
  "organizer.roles.manage",
  "organizer.members.view",
  "organizer.members.manage",
  "seasons.view",
  "seasons.create",
  "seasons.update",
  "seasons.delete",
  "age-category-cutoffs.view",
  "age-category-cutoffs.create",
  "age-category-cutoffs.update",
  "age-category-cutoffs.delete",
  "league-series.view",
  "league-series.create",
  "league-series.update",
  "league-series.delete",
  "leagues.view",
  "leagues.create",
  "leagues.update",
  "leagues.delete",
  "leagues.publish",
  "league-teams.view",
  "league-teams.create",
  "league-teams.delete",
  "league-registrations.view",
  "league-registrations.review",
  "league-roster.view",
  "league-roster.create",
  "league-roster.delete",
  "competition.view",
  "groups.view",
  "groups.create",
  "groups.update",
  "groups.delete",
  "games.view",
  "games.create",
  "games.update",
  "games.result",
  "games.delete",
  "brackets.view",
  "brackets.create",
  "brackets.update",
  "brackets.delete",
  "reports.view",
  "reports.audit.view",
  "billing.view",
  "billing.manage",
] as const;

export type OrganizerPermission = (typeof ORGANIZER_PERMISSION_CODES)[number];

export function useOrganizerPermission() {
  const workspaceStore = useOrganizerWorkspaceStore();

  const activeWorkspace = computed(() => workspaceStore.activeWorkspace);
  const membership = computed(() => activeWorkspace.value?.membership ?? null);
  const isOwner = computed(() => Boolean(membership.value?.isOwner));
  const isSuspended = computed(
    () => activeWorkspace.value?.status === "SUSPENDED",
  );
  const permissions = computed<Set<string>>(
    () => new Set(membership.value?.permissions ?? []),
  );

  const hasPermission = (perm: OrganizerPermission | string): boolean => {
    if (!activeWorkspace.value) return false;
    if (isOwner.value) return true;
    return permissions.value.has(perm);
  };

  const hasAnyPermission = (
    perms: readonly (OrganizerPermission | string)[],
  ): boolean => {
    if (!activeWorkspace.value) return false;
    if (perms.length === 0) return true;
    if (isOwner.value) return true;
    return perms.some((p) => permissions.value.has(p));
  };

  const hasAllPermissions = (
    perms: readonly (OrganizerPermission | string)[],
  ): boolean => {
    if (!activeWorkspace.value) return false;
    if (isOwner.value) return true;
    return perms.every((p) => permissions.value.has(p));
  };

  const canGrantPermissions = (targetPermissions: readonly string[]): boolean => {
    if (!activeWorkspace.value) return false;
    if (isOwner.value) return true;
    return targetPermissions.every((p) => permissions.value.has(p));
  };

  const canManageRole = (rolePermissions: readonly string[]): boolean => {
    return (
      !isSuspended.value &&
      hasPermission("organizer.roles.manage") &&
      canGrantPermissions(rolePermissions)
    );
  };

  const canManageMember = (member: {
    id: number;
    isOwner: boolean;
    permissions: readonly string[];
  }): boolean => {
    return (
      !isSuspended.value &&
      hasPermission("organizer.members.manage") &&
      !member.isOwner &&
      member.id !== membership.value?.id &&
      canGrantPermissions(member.permissions)
    );
  };

  return {
    activeWorkspace,
    membership,
    isOwner,
    isSuspended,
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canGrantPermissions,
    canManageRole,
    canManageMember,
  };
}
