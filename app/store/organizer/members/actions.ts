import { useOrganizerApi } from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  CreateOrganizerInvitePayload,
  ListOrganizerInvitesParams,
  ListOrganizerMembersParams,
  OrganizerMemberInviteItem,
  OrganizerMemberItem,
  OrganizerMemberStatus,
  TransferOwnershipResult,
  useOrganizerMembersState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerMembersState>;

export function useOrganizerMembersActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let membersReqId = 0;
  let invitesReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchMembers = async (
    params: ListOrganizerMembersParams = {},
  ): Promise<OrganizerMemberItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(params.organizerId);
    if (!targetId) {
      state.members.value = [];
      state.membersTotal.value = 0;
      return [];
    }

    const requestId = ++membersReqId;
    const page = params.page ?? state.membersPage.value;
    const pageSize = params.pageSize ?? state.membersPageSize.value;
    const search = params.search?.trim();

    state.membersLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerMemberItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>(
        "/organizer/members",
        {
          params: {
            page,
            pageSize,
            ...(params.status ? { status: params.status } : {}),
            ...(params.roleId ? { roleId: params.roleId } : {}),
            ...(search ? { search } : {}),
          },
        },
        targetId,
      );
      if (requestId !== membersReqId) return state.members.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      state.members.value = items;
      state.membersTotal.value =
        typeof data?.total === "number" ? data.total : items.length;
      state.membersPage.value = typeof data?.page === "number" ? data.page : page;
      state.membersPageSize.value =
        typeof data?.pageSize === "number" ? data.pageSize : pageSize;
      return items;
    } catch (err: any) {
      if (requestId !== membersReqId) return state.members.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست همکاران";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.members.value;
    } finally {
      if (requestId === membersReqId) {
        state.membersLoading.value = false;
      }
    }
  };

  const replaceMemberRoles = async (
    memberId: number,
    roleIds: number[],
  ): Promise<OrganizerMemberItem | null> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    state.actionMemberId.value = memberId;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.put<{
        message?: string;
        data?: OrganizerMemberItem;
      }>(`/organizer/members/${memberId}/roles`, { roleIds });

      const updated = res.data?.data ?? null;
      if (updated) {
        state.members.value = state.members.value.map((m) =>
          m.id === memberId ? updated : m,
        );
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return updated;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در به‌روزرسانی نقش‌های همکار";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
      state.actionMemberId.value = null;
      handlerStore.loadingBtn = false;
    }
  };

  const updateMemberStatus = async (
    memberId: number,
    status: OrganizerMemberStatus,
  ): Promise<OrganizerMemberItem | null> => {
    const organizerApi = useOrganizerApi();
    state.actionMemberId.value = memberId;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.patch<{
        message?: string;
        data?: OrganizerMemberItem;
      }>(`/organizer/members/${memberId}/status`, { status });

      const updated = res.data?.data ?? null;
      if (updated) {
        state.members.value = state.members.value.map((m) =>
          m.id === memberId ? updated : m,
        );
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return updated;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در تغییر وضعیت همکار";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.actionMemberId.value = null;
      handlerStore.loadingBtn = false;
    }
  };

  const removeMember = async (memberId: number): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    state.actionMemberId.value = memberId;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/members/${memberId}`,
      );
      state.members.value = state.members.value.filter((m) => m.id !== memberId);
      state.membersTotal.value = Math.max(0, state.membersTotal.value - 1);
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return true;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در حذف همکار";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.actionMemberId.value = null;
      handlerStore.loadingBtn = false;
    }
  };

  const leaveOrganizer = async (): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.post<{ message?: string }>(
        "/organizer/members/leave",
      );
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در خروج از برگزارکننده";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      state.submitting.value = false;
      handlerStore.loadingBtn = false;
    }
  };

  const transferOwnership = async (
    memberId: number,
    previousOwnerRoleIds?: number[],
  ): Promise<TransferOwnershipResult | null> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    state.actionMemberId.value = memberId;
    handlerStore.loadingBtn = true;

    try {
      const payload =
        previousOwnerRoleIds !== undefined ? { previousOwnerRoleIds } : {};
      const res = await organizerApi.post<{
        message?: string;
        data?: TransferOwnershipResult;
      }>(`/organizer/members/${memberId}/transfer-ownership`, payload);

      const result = res.data?.data ?? null;
      if (result) {
        state.members.value = state.members.value.map((m) => {
          if (m.id === result.newOwner.id) return result.newOwner;
          if (m.id === result.previousOwner.id) return result.previousOwner;
          return m;
        });
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
      return result;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در انتقال مالکیت";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
      state.actionMemberId.value = null;
      handlerStore.loadingBtn = false;
    }
  };

  const fetchInvites = async (
    params: ListOrganizerInvitesParams = {},
  ): Promise<OrganizerMemberInviteItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(params.organizerId);
    if (!targetId) {
      state.invites.value = [];
      state.invitesTotal.value = 0;
      return [];
    }

    const requestId = ++invitesReqId;
    const page = params.page ?? state.invitesPage.value;
    const pageSize = params.pageSize ?? state.invitesPageSize.value;
    const search = params.search?.trim();

    state.invitesLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerMemberInviteItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>(
        "/organizer/members/invites",
        {
          params: {
            page,
            pageSize,
            ...(params.status ? { status: params.status } : {}),
            ...(search ? { search } : {}),
          },
        },
        targetId,
      );
      if (requestId !== invitesReqId) return state.invites.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      state.invites.value = items;
      state.invitesTotal.value =
        typeof data?.total === "number" ? data.total : items.length;
      state.invitesPage.value = typeof data?.page === "number" ? data.page : page;
      state.invitesPageSize.value =
        typeof data?.pageSize === "number" ? data.pageSize : pageSize;
      return items;
    } catch (err: any) {
      if (requestId !== invitesReqId) return state.invites.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت لیست دعوت‌نامه‌ها";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.invites.value;
    } finally {
      if (requestId === invitesReqId) {
        state.invitesLoading.value = false;
      }
    }
  };

  const createInvite = async (
    payload: CreateOrganizerInvitePayload,
  ): Promise<OrganizerMemberInviteItem | null> => {
    const organizerApi = useOrganizerApi();
    state.submitting.value = true;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerMemberInviteItem;
      }>("/organizer/members/invites", payload);

      const created = res.data?.data ?? null;
      if (created) {
        state.invites.value = [created, ...state.invites.value];
        state.invitesTotal.value += 1;
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return created;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در ارسال دعوت‌نامه همکاری";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.submitting.value = false;
      handlerStore.loadingBtn = false;
    }
  };

  const cancelInvite = async (
    inviteId: number,
  ): Promise<OrganizerMemberInviteItem | null> => {
    const organizerApi = useOrganizerApi();
    state.actionInviteId.value = inviteId;
    handlerStore.loadingBtn = true;

    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: OrganizerMemberInviteItem;
      }>(`/organizer/members/invites/${inviteId}/cancel`);

      const updated = res.data?.data ?? null;
      if (updated) {
        state.invites.value = state.invites.value.map((invite) =>
          invite.id === inviteId ? updated : invite,
        );
      }
      if (res.data?.message) {
        handlerStore.setSuccess(res.data.message);
      }
      return updated;
    } catch (err: any) {
      const message = err?.response?.data?.message || "خطا در لغو دعوت‌نامه";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      state.actionInviteId.value = null;
      handlerStore.loadingBtn = false;
    }
  };

  const reset = () => {
    membersReqId += 1;
    invitesReqId += 1;
    state.members.value = [];
    state.membersTotal.value = 0;
    state.membersPage.value = 1;
    state.membersLoading.value = false;
    state.invites.value = [];
    state.invitesTotal.value = 0;
    state.invitesPage.value = 1;
    state.invitesLoading.value = false;
    state.submitting.value = false;
    state.actionMemberId.value = null;
    state.actionInviteId.value = null;
  };

  return {
    fetchMembers,
    replaceMemberRoles,
    updateMemberStatus,
    removeMember,
    leaveOrganizer,
    transferOwnership,
    fetchInvites,
    createInvite,
    cancelInvite,
    reset,
  };
}
