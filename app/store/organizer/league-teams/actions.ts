import {
  useOrganizerApi,
  useOrganizerGlobalApi,
} from "~/composables/organizer/useOrganizerApi";
import { useHandlerStore } from "~/store/handler";
import type { OrganizerLeagueEditionItem } from "~/store/organizer/leagues/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import {
  DEFAULT_TEAM_MEMBER_ROLE_OPTIONS,
  type DropdownOption,
  type LeagueInviteStatus,
  type LeagueTeamAdvisory,
  type OrganizerEligibleTeamItem,
  type OrganizerLeagueInviteItem,
  type OrganizerLeagueTeamItem,
  type RegisterOrInviteResult,
  type RosterCandidateItem,
  type RosterSnapshotMemberItem,
  type TeamMemberRoleValue,
  type useOrganizerLeagueTeamsState,
} from "./state";

type StateType = ReturnType<typeof useOrganizerLeagueTeamsState>;

function extractDropdownItems<T>(raw: unknown): DropdownOption<T>[] {
  if (Array.isArray(raw)) {
    return raw as DropdownOption<T>[];
  }
  if (raw && typeof raw === "object" && "items" in raw) {
    const items = (raw as { items?: unknown }).items;
    if (Array.isArray(items)) {
      return items as DropdownOption<T>[];
    }
  }
  return [];
}

export function useOrganizerLeagueTeamsActions(state: StateType) {
  const handlerStore = useHandlerStore();

  let editionReqId = 0;
  let listReqId = 0;
  let sidebarReqId = 0;
  let eligibleReqId = 0;
  let invitesReqId = 0;
  let pendingCountReqId = 0;
  let rosterReqId = 0;
  let orgDropdownReqId = 0;
  let rolesDropdownReqId = 0;

  const handleForbidden = async (status?: number) => {
    if (status === 403) {
      await useOrganizerWorkspaceStore().fetchMyWorkspaces(true);
    }
  };

  const fetchEditionDetail = async (
    editionId: number,
    options?: { silent?: boolean; organizerId?: number },
  ): Promise<{ data: OrganizerLeagueEditionItem | null; status: number | null }> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) return { data: null, status: null };

    const silent = options?.silent === true;
    const requestId = ++editionReqId;
    if (!silent) {
      state.editionLoading.value = true;
      state.editionNotFound.value = false;
    }

    try {
      const res = await organizerApi.get<{ data?: OrganizerLeagueEditionItem }>(
        `/organizer/league-editions/${editionId}`,
        undefined,
        targetId,
      );
      if (requestId !== editionReqId) {
        return { data: state.editionDetail.value, status: 200 };
      }

      const detail = res.data?.data ?? null;
      state.editionDetail.value = detail;
      state.editionNotFound.value = !detail;
      return { data: detail, status: 200 };
    } catch (err: any) {
      if (requestId !== editionReqId) {
        return { data: null, status: null };
      }
      const status = err?.response?.status ?? null;
      if (status === 404) {
        state.editionDetail.value = null;
        state.editionNotFound.value = true;
      } else if (!silent && status !== 403) {
        const message =
          err?.response?.data?.message || "خطا در دریافت اطلاعات دوره لیگ";
        handlerStore.setError(message);
      }
      await handleForbidden(status ?? undefined);
      return { data: null, status };
    } finally {
      if (!silent && requestId === editionReqId) {
        state.editionLoading.value = false;
      }
    }
  };

  const fetchLeagueTeams = async (
    editionId: number,
    options?: {
      page?: number;
      pageSize?: number;
      search?: string;
      append?: boolean;
      organizerId?: number;
    },
  ): Promise<{ items: OrganizerLeagueTeamItem[]; status: number | null }> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.leagueTeamList.value = [];
      state.leagueTeamMeta.value = {
        total: 0,
        page: 1,
        pageSize: options?.pageSize ?? 12,
      };
      return { items: [], status: null };
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 12;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = { page, pageSize };
    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;

    const requestId = ++listReqId;
    state.leagueTeamLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerLeagueTeamItem[];
          total?: number;
          page?: number;
          pageSize?: number;
          registerLock?: LeagueTeamAdvisory | null;
        };
      }>(`/organizer/league-editions/${editionId}/teams`, { params }, targetId);

      if (requestId !== listReqId) {
        return { items: state.leagueTeamList.value, status: 200 };
      }

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(state.leagueTeamList.value.map((item) => item.id));
        state.leagueTeamList.value = [
          ...state.leagueTeamList.value,
          ...items.filter((item) => !seen.has(item.id)),
        ];
      } else {
        state.leagueTeamList.value = items;
      }

      state.leagueTeamMeta.value = {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.leagueTeamList.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      state.registerLock.value = data?.registerLock ?? null;
      state.editionNotFound.value = false;
      return { items: state.leagueTeamList.value, status: 200 };
    } catch (err: any) {
      if (requestId !== listReqId) {
        return { items: state.leagueTeamList.value, status: null };
      }
      const status = err?.response?.status ?? null;
      if (status === 404) {
        state.editionNotFound.value = true;
      } else {
        const message =
          err?.response?.data?.message || "خطا در دریافت لیست تیم‌های لیگ";
        handlerStore.setError(message);
      }
      await handleForbidden(status ?? undefined);
      return { items: state.leagueTeamList.value, status };
    } finally {
      if (requestId === listReqId) {
        state.leagueTeamLoading.value = false;
      }
    }
  };

  const fetchSidebarTeams = async (
    editionId: number,
    organizerId?: number,
  ): Promise<OrganizerLeagueTeamItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.sidebarTeamList.value = [];
      state.sidebarTotal.value = 0;
      return [];
    }

    const requestId = ++sidebarReqId;
    state.sidebarLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerLeagueTeamItem[];
          total?: number;
          registerLock?: LeagueTeamAdvisory | null;
        };
      }>(
        `/organizer/league-editions/${editionId}/teams`,
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );

      if (requestId !== sidebarReqId) return state.sidebarTeamList.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      state.sidebarTeamList.value = items;
      state.sidebarTotal.value =
        typeof data?.total === "number" ? data.total : items.length;
      state.registerLock.value = data?.registerLock ?? null;
      return items;
    } catch (err: any) {
      if (requestId !== sidebarReqId) return state.sidebarTeamList.value;
      await handleForbidden(err?.response?.status);
      return state.sidebarTeamList.value;
    } finally {
      if (requestId === sidebarReqId) {
        state.sidebarLoading.value = false;
      }
    }
  };

  const fetchEligibleTeams = async (
    editionId: number,
    options?: {
      page?: number;
      pageSize?: number;
      search?: string;
      organizationId?: number | null;
      sameAgeCategoryOnly?: boolean;
      append?: boolean;
      organizerId?: number;
    },
  ): Promise<OrganizerEligibleTeamItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.eligibleTeamList.value = [];
      state.eligibleTeamMeta.value = {
        total: 0,
        page: 1,
        pageSize: options?.pageSize ?? 12,
      };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 12;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = { page, pageSize };

    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;
    if (options?.organizationId) params.organizationId = options.organizationId;
    if (options?.sameAgeCategoryOnly) params.sameAgeCategoryOnly = "true";

    const requestId = ++eligibleReqId;
    state.eligibleLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerEligibleTeamItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>(
        `/organizer/league-editions/${editionId}/eligible-teams`,
        { params },
        targetId,
      );

      if (requestId !== eligibleReqId) return state.eligibleTeamList.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(
          state.eligibleTeamList.value.map((item) => item.team.id),
        );
        state.eligibleTeamList.value = [
          ...state.eligibleTeamList.value,
          ...items.filter((item) => !seen.has(item.team.id)),
        ];
      } else {
        state.eligibleTeamList.value = items;
      }

      state.eligibleTeamMeta.value = {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.eligibleTeamList.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      return state.eligibleTeamList.value;
    } catch (err: any) {
      if (requestId !== eligibleReqId) return state.eligibleTeamList.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت تیم‌های واجد شرایط";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.eligibleTeamList.value;
    } finally {
      if (requestId === eligibleReqId) {
        state.eligibleLoading.value = false;
      }
    }
  };

  const fetchInvites = async (
    editionId: number,
    options?: {
      page?: number;
      pageSize?: number;
      status?: LeagueInviteStatus | null;
      search?: string;
      append?: boolean;
      organizerId?: number;
    },
  ): Promise<OrganizerLeagueInviteItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) {
      state.inviteList.value = [];
      state.inviteMeta.value = {
        total: 0,
        page: 1,
        pageSize: options?.pageSize ?? 12,
      };
      return [];
    }

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 12;
    const append = Boolean(options?.append && page > 1);
    const params: Record<string, string | number> = {
      page,
      pageSize,
      editionId,
      direction: "ORGANIZER_INVITE",
    };

    if (options?.status) params.status = options.status;
    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;

    const requestId = ++invitesReqId;
    state.inviteLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: OrganizerLeagueInviteItem[];
          total?: number;
          page?: number;
          pageSize?: number;
        };
      }>("/organizer/registration-requests", { params }, targetId);

      if (requestId !== invitesReqId) return state.inviteList.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      if (append) {
        const seen = new Set(state.inviteList.value.map((item) => item.id));
        state.inviteList.value = [
          ...state.inviteList.value,
          ...items.filter((item) => !seen.has(item.id)),
        ];
      } else {
        state.inviteList.value = items;
      }

      state.inviteMeta.value = {
        total:
          typeof data?.total === "number"
            ? data.total
            : state.inviteList.value.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      return state.inviteList.value;
    } catch (err: any) {
      if (requestId !== invitesReqId) return state.inviteList.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت دعوت‌های ارسالی";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return state.inviteList.value;
    } finally {
      if (requestId === invitesReqId) {
        state.inviteLoading.value = false;
      }
    }
  };

  const fetchPendingInvitesCount = async (
    editionId: number,
    organizerId?: number,
  ): Promise<number> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      state.pendingInvitesCount.value = 0;
      return 0;
    }

    const requestId = ++pendingCountReqId;
    try {
      const res = await organizerApi.get<{ data?: { total?: number } }>(
        "/organizer/registration-requests",
        {
          params: {
            editionId,
            direction: "ORGANIZER_INVITE",
            status: "PENDING",
            page: 1,
            pageSize: 1,
          },
        },
        targetId,
      );
      if (requestId !== pendingCountReqId) {
        return state.pendingInvitesCount.value;
      }
      const total = res.data?.data?.total;
      state.pendingInvitesCount.value = typeof total === "number" ? total : 0;
      return state.pendingInvitesCount.value;
    } catch {
      return state.pendingInvitesCount.value;
    }
  };

  const registerOrInviteTeam = async (
    editionId: number,
    teamId: number,
    note?: string,
    organizerId?: number,
  ): Promise<RegisterOrInviteResult | null> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return null;
    }

    // Backend uses .strict() Zod schema — never send note: null or note: ""
    const trimmedNote = note?.trim();
    const body: { teamId: number; note?: string } = { teamId };
    if (trimmedNote) {
      body.note = trimmedNote;
    }

    state.addingTeamId.value = teamId;
    try {
      const res = await organizerApi.post<{
        message?: string;
        data?: RegisterOrInviteResult;
      }>(`/organizer/league-editions/${editionId}/teams`, body, undefined, targetId);
      handlerStore.setSuccess(
        res.data?.message ||
          (res.data?.data?.mode === "DIRECT"
            ? "تیم با موفقیت به لیگ اضافه شد."
            : "دعوت‌نامه با موفقیت ارسال شد."),
      );
      return res.data?.data ?? null;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در افزودن یا دعوت تیم به لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return null;
    } finally {
      if (state.addingTeamId.value === teamId) {
        state.addingTeamId.value = null;
      }
    }
  };

  const removeTeamFromLeague = async (
    editionId: number,
    leagueTeamId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.removingLeagueTeamId.value = leagueTeamId;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/league-editions/${editionId}/teams/${leagueTeamId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "تیم با موفقیت از لیگ حذف شد.",
      );
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در حذف تیم از لیگ";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.removingLeagueTeamId.value === leagueTeamId) {
        state.removingLeagueTeamId.value = null;
      }
    }
  };

  const cancelInvite = async (
    requestId: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) {
      handlerStore.setError("ابتدا یک برگزارکننده انتخاب کنید.");
      return false;
    }

    state.cancelingInviteId.value = requestId;
    try {
      const res = await organizerApi.post<{ message?: string }>(
        `/organizer/registration-requests/${requestId}/cancel`,
        undefined,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "دعوت‌نامه با موفقیت لغو شد.",
      );
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در لغو دعوت‌نامه";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.cancelingInviteId.value === requestId) {
        state.cancelingInviteId.value = null;
      }
    }
  };

  const fetchRosterCandidates = async (
    editionId: number,
    leagueTeamId: number,
    options?: {
      page?: number;
      pageSize?: number;
      role?: TeamMemberRoleValue | null;
      search?: string;
      organizerId?: number;
    },
  ): Promise<RosterCandidateItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) return [];

    const page = options?.page ?? 1;
    const pageSize = options?.pageSize ?? 20;
    const params: Record<string, string | number> = { page, pageSize };
    if (options?.role) params.role = options.role;
    const trimmedSearch = options?.search?.trim();
    if (trimmedSearch) params.search = trimmedSearch;

    const requestId = ++rosterReqId;
    state.rosterLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: RosterCandidateItem[];
          total?: number;
          page?: number;
          pageSize?: number;
          playersCount?: number;
          minPlayersPerTeam?: number | null;
          maxPlayersPerTeam?: number | null;
          issues?: LeagueTeamAdvisory[];
          addPlayersLock?: LeagueTeamAdvisory | null;
          rosterLock?: LeagueTeamAdvisory | null;
        };
      }>(
        `/organizer/league-editions/${editionId}/teams/${leagueTeamId}/members/candidates`,
        { params },
        targetId,
      );

      if (requestId !== rosterReqId) return state.rosterItems.value;

      const data = res.data?.data;
      const items = Array.isArray(data?.items) ? data.items : [];
      state.rosterItems.value = items;
      state.rosterMeta.value = {
        total: typeof data?.total === "number" ? data.total : items.length,
        page: typeof data?.page === "number" ? data.page : page,
        pageSize: typeof data?.pageSize === "number" ? data.pageSize : pageSize,
      };
      state.rosterPlayersCount.value = data?.playersCount ?? 0;
      state.rosterMinPlayers.value = data?.minPlayersPerTeam ?? null;
      state.rosterMaxPlayers.value = data?.maxPlayersPerTeam ?? null;
      state.rosterIssues.value = Array.isArray(data?.issues) ? data.issues : [];
      state.rosterLock.value = data?.rosterLock ?? null;
      state.addPlayersLock.value = data?.addPlayersLock ?? null;
      return items;
    } catch (err: any) {
      if (requestId !== rosterReqId) return state.rosterItems.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت اعضای ترکیب تیم";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      state.rosterItems.value = [];
      return [];
    } finally {
      if (requestId === rosterReqId) {
        state.rosterLoading.value = false;
      }
    }
  };

  const fetchRosterMembersSnapshot = async (
    editionId: number,
    leagueTeamId: number,
    options?: {
      role?: TeamMemberRoleValue | null;
      search?: string;
      organizerId?: number;
    },
  ): Promise<RosterCandidateItem[]> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(options?.organizerId);
    if (!targetId) return [];

    const params: Record<string, string | number> = { page: 1, pageSize: 100 };
    if (options?.role) params.role = options.role;

    const requestId = ++rosterReqId;
    state.rosterLoading.value = true;

    try {
      const res = await organizerApi.get<{
        data?: {
          items?: RosterSnapshotMemberItem[];
          total?: number;
          playersCount?: number;
          minPlayersPerTeam?: number | null;
          maxPlayersPerTeam?: number | null;
          issues?: LeagueTeamAdvisory[];
          addPlayersLock?: LeagueTeamAdvisory | null;
          rosterLock?: LeagueTeamAdvisory | null;
        };
      }>(
        `/organizer/league-editions/${editionId}/teams/${leagueTeamId}/members`,
        { params },
        targetId,
      );

      if (requestId !== rosterReqId) return state.rosterItems.value;

      const data = res.data?.data;
      const rawItems = Array.isArray(data?.items) ? data.items : [];
      const term = (options?.search ?? "").trim().toLowerCase();
      const normalized: RosterCandidateItem[] = rawItems
        .map((m) => ({
          leagueTeamMemberId: m.id,
          teamMemberId: m.teamMemberId,
          userId: m.userId,
          fullName: m.fullName,
          avatarUrl: m.avatarUrl,
          role: m.role,
          jerseyNumber: m.jerseyNumber,
          isHeadCoach: m.isHeadCoach,
          phone: m.phone,
          birthDate: m.birthDate,
          selected: true,
          eligible: true,
          ineligibility: null,
        }))
        .filter((m) => {
          if (!term) return true;
          return (
            String(m.fullName ?? "").toLowerCase().includes(term) ||
            String(m.phone ?? "").toLowerCase().includes(term)
          );
        });

      state.rosterItems.value = normalized;
      state.rosterMeta.value = {
        total: normalized.length,
        page: 1,
        pageSize: 100,
      };
      state.rosterPlayersCount.value = data?.playersCount ?? 0;
      state.rosterMinPlayers.value = data?.minPlayersPerTeam ?? null;
      state.rosterMaxPlayers.value = data?.maxPlayersPerTeam ?? null;
      state.rosterIssues.value = Array.isArray(data?.issues) ? data.issues : [];
      state.rosterLock.value = data?.rosterLock ?? null;
      state.addPlayersLock.value = data?.addPlayersLock ?? null;
      return normalized;
    } catch (err: any) {
      if (requestId !== rosterReqId) return state.rosterItems.value;
      const message =
        err?.response?.data?.message || "خطا در دریافت اسنپ‌شات ترکیب تیم";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      state.rosterItems.value = [];
      return [];
    } finally {
      if (requestId === rosterReqId) {
        state.rosterLoading.value = false;
      }
    }
  };

  const addRosterMember = async (
    editionId: number,
    leagueTeamId: number,
    teamMemberId: number,
    busyKey: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    state.togglingMemberKey.value = busyKey;
    try {
      const res = await organizerApi.post<{ message?: string }>(
        `/organizer/league-editions/${editionId}/teams/${leagueTeamId}/members`,
        { teamMemberIds: [teamMemberId] },
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "عضو با موفقیت به ترکیب اضافه شد.",
      );
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در افزودن عضو به ترکیب";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.togglingMemberKey.value === busyKey) {
        state.togglingMemberKey.value = null;
      }
    }
  };

  const removeRosterMember = async (
    editionId: number,
    leagueTeamId: number,
    memberId: number,
    busyKey: number,
    organizerId?: number,
  ): Promise<boolean> => {
    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return false;

    state.togglingMemberKey.value = busyKey;
    try {
      const res = await organizerApi.delete<{ message?: string }>(
        `/organizer/league-editions/${editionId}/teams/${leagueTeamId}/members/${memberId}`,
        undefined,
        targetId,
      );
      handlerStore.setSuccess(
        res.data?.message || "عضو با موفقیت از ترکیب حذف شد.",
      );
      return true;
    } catch (err: any) {
      const message =
        err?.response?.data?.message || "خطا در حذف عضو از ترکیب";
      handlerStore.setError(message);
      await handleForbidden(err?.response?.status);
      return false;
    } finally {
      if (state.togglingMemberKey.value === busyKey) {
        state.togglingMemberKey.value = null;
      }
    }
  };

  const fetchOrganizationDropdown = async (
    force = false,
    organizerId?: number,
  ): Promise<DropdownOption<number>[]> => {
    if (state.organizationsLoaded.value && !force) {
      return state.organizationOptions.value;
    }

    const organizerApi = useOrganizerApi();
    const targetId = organizerApi.resolveOrganizerId(organizerId);
    if (!targetId) return [];

    const requestId = ++orgDropdownReqId;
    try {
      const res = await organizerApi.get<{
        data?: { items?: DropdownOption<number>[] };
      }>(
        "/organizer/dropdowns/organizations",
        { params: { page: 1, pageSize: 100 } },
        targetId,
      );
      if (requestId !== orgDropdownReqId) return state.organizationOptions.value;
      const items = extractDropdownItems<number>(res.data?.data);
      state.organizationOptions.value = items;
      state.organizationsLoaded.value = true;
      return items;
    } catch {
      return state.organizationOptions.value;
    }
  };

  const fetchTeamMemberRoles = async (
    force = false,
  ): Promise<DropdownOption<TeamMemberRoleValue>[]> => {
    if (state.rolesLoaded.value && !force) {
      return state.teamMemberRoleOptions.value;
    }

    const globalApi = useOrganizerGlobalApi();
    const requestId = ++rolesDropdownReqId;
    try {
      const res = await globalApi.get<{ data?: unknown }>(
        "/dropdown/team-member-roles",
      );
      if (requestId !== rolesDropdownReqId) {
        return state.teamMemberRoleOptions.value;
      }
      const items = extractDropdownItems<TeamMemberRoleValue>(res.data?.data);
      state.teamMemberRoleOptions.value =
        items.length > 0 ? items : [...DEFAULT_TEAM_MEMBER_ROLE_OPTIONS];
      state.rolesLoaded.value = true;
      return state.teamMemberRoleOptions.value;
    } catch {
      state.teamMemberRoleOptions.value = [...DEFAULT_TEAM_MEMBER_ROLE_OPTIONS];
      return state.teamMemberRoleOptions.value;
    }
  };

  const resetRoster = () => {
    rosterReqId += 1;
    state.rosterItems.value = [];
    state.rosterMeta.value = { total: 0, page: 1, pageSize: 20 };
    state.rosterLoading.value = false;
    state.rosterPlayersCount.value = 0;
    state.rosterMinPlayers.value = null;
    state.rosterMaxPlayers.value = null;
    state.rosterIssues.value = [];
    state.rosterLock.value = null;
    state.addPlayersLock.value = null;
    state.togglingMemberKey.value = null;
  };

  const reset = () => {
    editionReqId += 1;
    listReqId += 1;
    sidebarReqId += 1;
    eligibleReqId += 1;
    invitesReqId += 1;
    pendingCountReqId += 1;
    orgDropdownReqId += 1;
    rolesDropdownReqId += 1;

    state.editionDetail.value = null;
    state.editionLoading.value = false;
    state.editionNotFound.value = false;
    state.leagueTeamList.value = [];
    state.leagueTeamMeta.value = { total: 0, page: 1, pageSize: 12 };
    state.leagueTeamLoading.value = false;
    state.registerLock.value = null;
    state.sidebarTeamList.value = [];
    state.sidebarTotal.value = 0;
    state.sidebarLoading.value = false;
    state.eligibleTeamList.value = [];
    state.eligibleTeamMeta.value = { total: 0, page: 1, pageSize: 12 };
    state.eligibleLoading.value = false;
    state.inviteList.value = [];
    state.inviteMeta.value = { total: 0, page: 1, pageSize: 12 };
    state.inviteLoading.value = false;
    state.pendingInvitesCount.value = 0;
    state.organizationOptions.value = [];
    state.organizationsLoaded.value = false;
    state.addingTeamId.value = null;
    state.removingLeagueTeamId.value = null;
    state.cancelingInviteId.value = null;
    resetRoster();
  };

  return {
    fetchEditionDetail,
    fetchLeagueTeams,
    fetchSidebarTeams,
    fetchEligibleTeams,
    fetchInvites,
    fetchPendingInvitesCount,
    registerOrInviteTeam,
    removeTeamFromLeague,
    cancelInvite,
    fetchRosterCandidates,
    fetchRosterMembersSnapshot,
    addRosterMember,
    removeRosterMember,
    fetchOrganizationDropdown,
    fetchTeamMemberRoles,
    resetRoster,
    reset,
  };
}
