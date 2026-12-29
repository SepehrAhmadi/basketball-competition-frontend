import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  CreateOrganizerRolePayload,
  OrganizerPermissionCatalogGroup,
  OrganizerRoleItem,
  UpdateOrganizerRolePayload,
  useOrganizerRolesState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerRolesState>;

export function useOrganizerRolesActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let rolesReqId = 0;
  let catalogReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchRoles = async (options?: {
    search?: string;
    organizerId?: number;
  }): Promise<OrganizerRoleItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.roles.value = [];
      return [];
    }

    const requestId = ++rolesReqId;
    state.loading.value = true;

    try {
      const search = options?.search?.trim();
      const res = await organizerApi.get<{
        data?: { items?: OrganizerRoleItem[] };
      }>(
        "/organizer/roles",
        search ? { params: { search } } : undefined,
        targetId,
      );
      if (requestId !== rolesReqId) return state.roles.value;

      const rawItems = res.data?.data?.items;
      const items = Array.isArray(rawItems) ? rawItems : [];
      state.roles.value = items;
      state.loaded.value = true;
      return items;
    } catch (err: any) {
      if (requestId !== rolesReqId) return state.roles.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست نقش‌ها";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.roles.value;
    } finally {
      if (requestId === rolesReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchPermissionCatalog = async (
    force = false,
    organizerId?: number,
  ): Promise<OrganizerPermissionCatalogGroup[]> => {
    if (state.catalogLoaded.value && !force) {
      return state.permissionCatalog.value;
    }

    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.permissionCatalog.value = [];
      return [];
    }

    const requestId = ++catalogReqId;
    state.catalogLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: OrganizerPermissionCatalogGroup[];
      }>("/organizer/roles/permissions", undefined, targetId);
      if (requestId !== catalogReqId) return state.permissionCatalog.value;

      const raw = res.data?.data;
      const catalog = Array.isArray(raw) ? raw : [];
      state.permissionCatalog.value = catalog;
      state.catalogLoaded.value = true;
      return catalog;
    } catch (err: any) {
      if (requestId !== catalogReqId) return state.permissionCatalog.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت کاتالوگ دسترسی‌ها";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.permissionCatalog.value;
    } finally {
      if (requestId === catalogReqId) {
        state.catalogLoading.value = false;
      }
    }
  };

  const createRole = async (
    payload: CreateOrganizerRolePayload,
  ): Promise<OrganizerRoleItem | null> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerRoleItem;
      }>("/organizer/roles", payload);

      const created = res.data?.data ?? null;
      if (created) {
        state.roles.value = [...state.roles.value, created];
        state.loaded.value = true;
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return created;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ایجاد نقش";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
      handlerStore.loadingBtn = false;
    }
  };

  const updateRole = async (
    roleId: number,
    payload: UpdateOrganizerRolePayload,
  ): Promise<OrganizerRoleItem | null> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerRoleItem;
      }>(`/organizer/roles/${roleId}`, payload);

      const updated = res.data?.data ?? null;
      if (updated) {
        state.roles.value = state.roles.value.map((role) =>
          role.id === roleId ? updated : role,
        );
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return updated;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ویرایش نقش";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
      handlerStore.loadingBtn = false;
    }
  };

  const deleteRole = async (roleId: number): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    state.deletingId.value = roleId;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/roles/${roleId}`,
      );
      state.roles.value = state.roles.value.filter((role) => role.id !== roleId);
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return true;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در حذف نقش";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.deletingId.value = null;
      handlerStore.loadingBtn = false;
    }
  };

  const reset = () => {
    rolesReqId += 1;
    catalogReqId += 1;
    state.roles.value = [];
    state.permissionCatalog.value = [];
    state.loading.value = false;
    state.catalogLoading.value = false;
    state.submitting.value = false;
    state.deletingId.value = null;
    state.loaded.value = false;
    state.catalogLoaded.value = false;
  };

  return {
    fetchRoles,
    fetchPermissionCatalog,
    createRole,
    updateRole,
    deleteRole,
    reset,
  };
}
