import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  CompetitionAdvisory,
  CreateOrganizerGroupPayload,
  GroupTeamItem,
  MoveTeamResponseData,
  OrganizerGroupItem,
  OrganizerGroupLeagueSummary,
  OrganizerUnassignedMeta,
  UpdateOrganizerGroupPayload,
  useOrganizerGroupsState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerGroupsState>;

export function useOrganizerGroupsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let latestGroupsRequest = 0;
  let latestUnassignedRequest = 0;

  const errorMessage = (err: any, fallback: string): string =>
    err?.response?.data?.message || fallback;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchGroups = async (
    editionId: number | string,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    const requestId = ++latestGroupsRequest;
    state.loading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          edition?: OrganizerGroupLeagueSummary | null;
          lock?: CompetitionAdvisory | null;
          groups?: OrganizerGroupItem[];
          issues?: CompetitionAdvisory[];
          unassignedCount?: number;
        };
      }>(`/organizer/league-editions/${editionId}/groups`, undefined, targetId);

      if (requestId !== latestGroupsRequest) return true;

      const data = res.data?.data;
      state.groupLeague.value = data?.edition ?? null;
      state.groupLock.value = data?.lock ?? null;
      state.groupList.value = Array.isArray(data?.groups) ? data.groups : [];
      state.groupIssues.value = Array.isArray(data?.issues) ? data.issues : [];
      state.unassignedCount.value =
        typeof data?.unassignedCount === "number" ? data.unassignedCount : 0;
      return true;
    } catch (err: any) {
      if (requestId !== latestGroupsRequest) return false;
      handlerStore.setError(
        errorMessage(err, "خطا در دریافت لیست گروه‌های لیگ"),
      );
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (requestId === latestGroupsRequest) {
        state.loading.value = false;
      }
    }
  };

  const fetchUnassignedTeams = async (
    editionId: number | string,
    options?: {
      page?: number;
      pageSize?: number;
      search?: string;
      append?: boolean;
    },
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 100;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = { page, pageSize };
    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;

    const requestId = ++latestUnassignedRequest;
    state.unassignedLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: GroupTeamItem[];
          meta?: OrganizerUnassignedMeta;
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>(
        `/organizer/league-editions/${editionId}/groups/unassigned-teams`,
        { params },
        targetId,
      );

      if (requestId !== latestUnassignedRequest) return true;

      const data = res.data?.data;
      const items = Array.isArray(data?.items)
        ? data.items
        : Array.isArray(data)
          ? (data as GroupTeamItem[])
          : [];

      if (append) {
        const seen = new Set(
          state.unassignedList.value.map((t) => t.leagueTeamId),
        );
        state.unassignedList.value = [
          ...state.unassignedList.value,
          ...items.filter((t) => !seen.has(t.leagueTeamId)),
        ];
      } else {
        state.unassignedList.value = items;
      }

      state.unassignedMeta.value = data?.meta ?? {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.unassignedList.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      return true;
    } catch (err: any) {
      if (requestId !== latestUnassignedRequest) return false;
      handlerStore.setError(
        errorMessage(err, "خطا در دریافت تیم‌های بدون گروه"),
      );
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (requestId === latestUnassignedRequest) {
        state.unassignedLoading.value = false;
      }
    }
  };

  const createGroup = async (
    editionId: number | string,
    payload: CreateOrganizerGroupPayload,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    const body: CreateOrganizerGroupPayload = { name: payload.name };
    if (
      payload.qualifiersOverride !== null &&
      payload.qualifiersOverride !== undefined
    ) {
      body.qualifiersOverride = payload.qualifiersOverride;
    }

    state.submitting.value = true;
    try {
      const res = await organizerApi.post<{ message?: string }>(
        `/organizer/league-editions/${editionId}/groups`,
        body,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(res.data?.message || "گروه با موفقیت ایجاد شد.");
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در ایجاد گروه"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const updateGroup = async (
    editionId: number | string,
    groupId: number,
    payload: UpdateOrganizerGroupPayload,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    const body: UpdateOrganizerGroupPayload = {
      name: payload.name,
      qualifiersOverride: payload.qualifiersOverride,
    };

    state.submitting.value = true;
    try {
      const res = await organizerApi.put<{ message?: string }>(
        `/organizer/league-editions/${editionId}/groups/${groupId}`,
        body,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "اطلاعات گروه با موفقیت به‌روزرسانی شد.",
      );
      return true;
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در ویرایش گروه"));
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
    }
  };

  const deleteGroup = async (
    editionId: number | string,
    groupId: number,
    organizerId?: number,
  ): Promise<Record<string, unknown> | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    state.deletingId.value = groupId;
    try {
      const res = await organizerApi.delete<{
        message?: string;
        data?: Record<string, unknown>;
      }>(
        `/organizer/league-editions/${editionId}/groups/${groupId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(res.data?.message || "گروه با موفقیت حذف شد.");
      return res.data?.data ?? {};
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در حذف گروه"));
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.deletingId.value === groupId) {
        state.deletingId.value = null;
      }
    }
  };

  const assignTeam = async (
    editionId: number | string,
    groupId: number,
    leagueTeamId: number,
    organizerId?: number,
  ): Promise<MoveTeamResponseData | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    try {
      const res = await organizerApi.put<{ data?: MoveTeamResponseData }>(
        `/organizer/league-editions/${editionId}/groups/${groupId}/teams/${leagueTeamId}`,
        undefined,
        undefined,
        targetId,
      );
      return res.data?.data ?? {};
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در انتقال تیم به گروه"));
      await handleForbidden(err?.response?.status);
      return null;
    }
  };

  const unassignTeam = async (
    editionId: number | string,
    groupId: number,
    leagueTeamId: number,
    organizerId?: number,
  ): Promise<MoveTeamResponseData | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return null;

    try {
      const res = await organizerApi.delete<{ data?: MoveTeamResponseData }>(
        `/organizer/league-editions/${editionId}/groups/${groupId}/teams/${leagueTeamId}`,
        undefined,
        targetId,
      );
      return res.data?.data ?? {};
    } catch (err: any) {
      handlerStore.setError(errorMessage(err, "خطا در حذف تیم از گروه"));
      await handleForbidden(err?.response?.status);
      return null;
    }
  };

  const reset = () => {
    latestGroupsRequest += 1;
    latestUnassignedRequest += 1;

    state.loading.value = false;
    state.submitting.value = false;
    state.deletingId.value = null;
    state.groupList.value = [];
    state.groupLeague.value = null;
    state.groupLock.value = null;
    state.groupIssues.value = [];
    state.unassignedCount.value = 0;
    state.unassignedList.value = [];
    state.unassignedMeta.value = null;
    state.unassignedLoading.value = false;
  };

  return {
    fetchGroups,
    fetchUnassignedTeams,
    createGroup,
    updateGroup,
    deleteGroup,
    assignTeam,
    unassignTeam,
    reset,
  };
}
