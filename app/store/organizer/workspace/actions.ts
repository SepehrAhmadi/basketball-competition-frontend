import { useApi } from "~/composables/useApi";
import {
  useOrganizerApi,
  useOrganizerGlobalApi,
} from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import {
  clearStoredOrganizerId,
  getStoredOrganizerId,
  setStoredOrganizerId,
} from "~/utils/organizerStorage";
import type {
  CheckSlugResult,
  OrganizerDropdownOption,
  OrganizerEntityKind,
  OrganizerProfile,
  OrganizerType,
  OrganizerWorkspaceItem,
  useOrganizerWorkspaceState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerWorkspaceState>;

export function useOrganizerWorkspaceActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const upsertWorkspace = (item: OrganizerWorkspaceItem) => {
    const idx = state.workspaces.value.findIndex((w) => w.id === item.id);
    if (idx >= 0) {
      const next = [...state.workspaces.value];
      next[idx] = {
        ...next[idx],
        ...item,
        membership: {
          ...next[idx]!.membership,
          ...item.membership,
        },
      };
      state.workspaces.value = next;
    } else {
      state.workspaces.value = [item, ...state.workspaces.value];
    }
  };

  const selectWorkspace = (organizerId: number) => {
    state.activeOrganizerId.value = organizerId;
    setStoredOrganizerId(organizerId);
    if (state.currentProfile.value && state.currentProfile.value.id !== organizerId) {
      state.currentProfile.value = null;
    }
  };

  const reconcileActiveWorkspace = (items: OrganizerWorkspaceItem[]) => {
    if (items.length === 0) {
      state.activeOrganizerId.value = null;
      state.currentProfile.value = null;
      setStoredOrganizerId(null);
      return;
    }

    const candidates = [state.activeOrganizerId.value, getStoredOrganizerId()];
    let resolved: OrganizerWorkspaceItem | undefined;

    for (const candidate of candidates) {
      if (candidate !== null) {
        const found = items.find((item) => item.id === candidate);
        if (found) {
          resolved = found;
          break;
        }
      }
    }

    if (!resolved) {
      resolved = items.find((item) => item.status === "ACTIVE") ?? items[0];
    }

    if (resolved) {
      const changed = state.activeOrganizerId.value !== resolved.id;
      state.activeOrganizerId.value = resolved.id;
      setStoredOrganizerId(resolved.id);
      if (changed) {
        state.currentProfile.value = null;
      }
    }
  };

  let workspacesReqId = 0;
  let profileReqId = 0;

  const fetchMyWorkspaces = async (
    force = false,
  ): Promise<OrganizerWorkspaceItem[]> => {
    if (state.loaded.value && !force) {
      return state.workspaces.value;
    }

    const organizerGlobalApi = useOrganizerGlobalApi();
    const requestId = ++workspacesReqId;
    state.loading.value = true;

    try {
      const res = await organizerGlobalApi.get<{
        data?: { items?: OrganizerWorkspaceItem[] };
      }>("/organizers/mine");
      if (requestId !== workspacesReqId) return state.workspaces.value;

      const rawItems = res.data?.data?.items;
      const items = Array.isArray(rawItems) ? rawItems : [];
      state.workspaces.value = items;
      state.loaded.value = true;
      reconcileActiveWorkspace(items);
      return items;
    } catch (err: any) {
      if (requestId !== workspacesReqId) return state.workspaces.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست برگزارکننده‌ها";
      handlerStore.setError(message);
      return state.workspaces.value;
    } finally {
      if (requestId === workspacesReqId) {
        state.loading.value = false;
      }
    }
  };

  const fetchCurrentProfile = async (
    organizerId?: number,
  ): Promise<OrganizerProfile | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.currentProfile.value = null;
      return null;
    }

    const requestId = ++profileReqId;
    state.profileLoading.value = true;

    try {
      const res = await organizerApi.get<{ data?: OrganizerProfile }>(
        "/organizer/profile",
        undefined,
        targetId,
      );
      if (requestId !== profileReqId) return state.currentProfile.value;

      const profile = res.data?.data ?? null;
      state.currentProfile.value = profile;
      if (profile) {
        upsertWorkspace(profile);
      }
      return profile;
    } catch (err: any) {
      if (requestId !== profileReqId) return state.currentProfile.value;
      const status = err?.response?.status;
      const message =
        err?.response?.data?.message || "خطا در دریافت پروفایل برگزارکننده";
      handlerStore.setError(message);

      if (status === 403) {
        await fetchMyWorkspaces(true);
      }
      return null;
    } finally {
      if (requestId === profileReqId) {
        state.profileLoading.value = false;
      }
    }
  };

  const createOrganizer = async (
    formData: FormData,
  ): Promise<OrganizerWorkspaceItem | null> => {
    const organizerGlobalApi = useOrganizerGlobalApi();
    state.submitting.value = true;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerGlobalApi.post<{
        message?: string;
        data?: OrganizerWorkspaceItem;
      }>("/organizers", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const created = res.data?.data ?? null;
      if (created) {
        upsertWorkspace(created);
        state.loaded.value = true;
        selectWorkspace(created.id);
        state.currentProfile.value = created;
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return created;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در ایجاد برگزارکننده";
      handlerStore.setError(message);
      return null;
    } finally {
      state.submitting.value = false;
      handlerStore.loadingBtn = false;
    }
  };

  const updateCurrentProfile = async (
    formData: FormData,
  ): Promise<OrganizerProfile | null> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerProfile;
      }>("/organizer/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updated = res.data?.data ?? null;
      if (updated) {
        state.currentProfile.value = updated;
        upsertWorkspace(updated);
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return updated;
    } catch (err: any) {
      const status = err?.response?.status;
      const message =
        err?.response?.data?.message || "خطا در به‌روزرسانی پروفایل برگزارکننده";
      handlerStore.setError(message);

      if (status === 403) {
        await fetchMyWorkspaces(true);
      }
      return null;
    } finally {
      state.submitting.value = false;
      handlerStore.loadingBtn = false;
    }
  };

  const checkSlug = async (slug: string): Promise<CheckSlugResult | null> => {
    const trimmed = slug.trim();
    if (!trimmed) return null;

    const organizerGlobalApi = useOrganizerGlobalApi();
    try {
      const res = await organizerGlobalApi.get<{ data?: CheckSlugResult }>(
        "/organizers/check-slug",
        { params: { slug: trimmed } },
      );
      return res.data?.data ?? null;
    } catch {
      return null;
    }
  };

  const fetchOrganizerDropdowns = async (force = false): Promise<void> => {
    if (state.dropdownsLoaded.value && !force) return;

    const axios = useApi();
    try {
      const [typesRes, kindsRes] = await Promise.all([
        axios.get<{
          data?: { organizerTypes?: OrganizerDropdownOption<OrganizerType>[] };
        }>("/dropdown/organizer-types"),
        axios.get<{
          data?: {
            entityKinds?: OrganizerDropdownOption<OrganizerEntityKind>[];
          };
        }>("/dropdown/organizer-entity-kinds"),
      ]);

      const types = typesRes.data?.data?.organizerTypes;
      const kinds = kindsRes.data?.data?.entityKinds;
      state.organizerTypes.value = Array.isArray(types) ? types : [];
      state.entityKinds.value = Array.isArray(kinds) ? kinds : [];
      state.dropdownsLoaded.value = true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در دریافت اطلاعات پایه برگزارکننده";
      handlerStore.setError(message);
    }
  };

  const reset = () => {
    state.workspaces.value = [];
    state.currentProfile.value = null;
    state.loaded.value = false;
    clearStoredOrganizerId();
  };

  return {
    selectWorkspace,
    reconcileActiveWorkspace,
    fetchMyWorkspaces,
    fetchCurrentProfile,
    createOrganizer,
    updateCurrentProfile,
    checkSlug,
    fetchOrganizerDropdowns,
    reset,
  };
}
