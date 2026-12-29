import { ref } from "vue";
import type { OrganizerPermission } from "~/composables/organizer/useOrganizerPermission";

export const MAX_ROLES_PER_ORGANIZER = 50;

export interface OrganizerPermissionCatalogEntry {
  code: OrganizerPermission;
  label: string;
  requires: OrganizerPermission[];
}

export interface OrganizerPermissionCatalogGroup {
  title: string;
  permissions: OrganizerPermissionCatalogEntry[];
}

export interface OrganizerRoleItem {
  id: number;
  organizerId: number;
  name: string;
  description: string | null;
  permissions: OrganizerPermission[];
  membersCount: number;
  pendingInvitesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrganizerRolePayload {
  name: string;
  description?: string | null;
  permissions: OrganizerPermission[];
}

export interface UpdateOrganizerRolePayload {
  name?: string;
  description?: string | null;
  permissions?: OrganizerPermission[];
}

export function useOrganizerRolesState() {
  const roles = ref<OrganizerRoleItem[]>([]);
  const permissionCatalog = ref<OrganizerPermissionCatalogGroup[]>([]);
  const loading = ref(false);
  const catalogLoading = ref(false);
  const submitting = ref(false);
  const deletingId = ref<number | null>(null);
  const loaded = ref(false);
  const catalogLoaded = ref(false);

  return {
    roles,
    permissionCatalog,
    loading,
    catalogLoading,
    submitting,
    deletingId,
    loaded,
    catalogLoaded,
  };
}
