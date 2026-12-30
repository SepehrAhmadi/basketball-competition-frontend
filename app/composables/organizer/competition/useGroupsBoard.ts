import { computed, ref, watch } from "vue";
import type { OrganizerGroupItem } from "~/store/organizer/groups/state";
import type { CompetitionContext } from "./useCompetitionContext";
import type { GroupFormPayload } from "./types";

const UNASSIGNED_PAGE_SIZE = 100;

export function useGroupsBoard(ctx: CompetitionContext) {
  const { groupStore, leaguesStore, selectedLeagueId, canGroups } = ctx;

  const unassignedQuery = ref("");
  const unassignedFailed = ref(false);
  let unassignedTimeout: ReturnType<typeof setTimeout> | null = null;

  const formSheetOpen = ref(false);
  const formMode = ref<"create" | "edit">("create");
  const editingGroupId = ref<number | null>(null);
  const editingGroup = computed<OrganizerGroupItem | null>(
    () =>
      groupStore.groupList.find((g) => g.id === editingGroupId.value) ?? null,
  );

  const deleteDialogOpen = ref(false);
  const deleteTarget = ref<OrganizerGroupItem | null>(null);

  const hasMoreUnassigned = computed(
    () =>
      groupStore.unassignedList.length <
      (groupStore.unassignedMeta?.total ?? 0),
  );

  const groupFormBlock = computed<{
    type: "info" | "warning";
    text: string;
  } | null>(() => {
    if (ctx.isSuspended.value) {
      return {
        type: "warning",
        text: "این برگزارکننده در حالت تعلیق قرار دارد.",
      };
    }
    if (groupStore.groupLock) {
      return { type: "warning", text: groupStore.groupLock.message };
    }
    if (!ctx.isGroupedFormat.value) {
      return { type: "info", text: "ابتدا ساختار مسابقات را تعیین کنید." };
    }
    if (!ctx.perms.value.groupsCreate) {
      return { type: "info", text: "دسترسی ایجاد گروه ندارید." };
    }
    if (ctx.isSingleGroup.value && groupStore.groupList.length >= 1) {
      return { type: "info", text: "در این ساختار فقط یک گروه مجاز است." };
    }
    return null;
  });

  const clearSearchTimeout = () => {
    if (unassignedTimeout) {
      clearTimeout(unassignedTimeout);
      unassignedTimeout = null;
    }
  };

  const fetchGroups = (): Promise<boolean> => {
    const id = selectedLeagueId.value;
    if (!canGroups.value || !id) return Promise.resolve(false);
    return groupStore.fetchGroups(id);
  };

  const loadUnassigned = async (): Promise<void> => {
    const id = selectedLeagueId.value;
    if (!id) return;
    const ok = await groupStore.fetchUnassignedTeams(id, {
      page: 1,
      pageSize: UNASSIGNED_PAGE_SIZE,
      search: unassignedQuery.value,
      append: false,
    });
    unassignedFailed.value = !ok;
  };

  const onUnassignedSearch = () => {
    clearSearchTimeout();
    unassignedTimeout = setTimeout(() => {
      void loadUnassigned();
    }, 300);
  };

  const loadMoreUnassigned = async (): Promise<void> => {
    const id = selectedLeagueId.value;
    if (!id) return;
    const nextPage = (groupStore.unassignedMeta?.page ?? 1) + 1;
    await groupStore.fetchUnassignedTeams(id, {
      page: nextPage,
      pageSize: UNASSIGNED_PAGE_SIZE,
      search: unassignedQuery.value,
      append: true,
    });
  };

  const refreshData = async (withLeague = false): Promise<void> => {
    const id = selectedLeagueId.value;
    if (!id) return;
    const token = ctx.loadToken.value;
    const groupsTask = fetchGroups();
    const leagueTask = withLeague
      ? leaguesStore.fetchLeagueById(id, { silent: true }).then((lg) => {
          if (token === ctx.loadToken.value && lg) {
            ctx.league.value = lg;
          }
        })
      : Promise.resolve();

    const [ok] = await Promise.all([groupsTask, leagueTask]);
    if (token !== ctx.loadToken.value) return;
    if (ok && ctx.isGroupedFormat.value) {
      await loadUnassigned();
    }
  };

  const openCreateSheet = () => {
    if (groupFormBlock.value) return;
    formMode.value = "create";
    editingGroupId.value = null;
    formSheetOpen.value = true;
  };

  const openEditSheet = (group: OrganizerGroupItem) => {
    if (ctx.isSuspended.value || groupStore.groupLock) return;
    formMode.value = "edit";
    editingGroupId.value = group.id;
    formSheetOpen.value = true;
  };

  const closeFormSheet = () => {
    formSheetOpen.value = false;
    editingGroupId.value = null;
    formMode.value = "create";
  };

  const submitGroup = async (payload: GroupFormPayload): Promise<void> => {
    const leagueId = selectedLeagueId.value;
    if (!leagueId) return;

    const ok =
      formMode.value === "edit" && editingGroupId.value !== null
        ? await groupStore.updateGroup(leagueId, editingGroupId.value, {
            name: payload.name,
            qualifiersOverride: payload.qualifiersOverride,
          })
        : await groupStore.createGroup(leagueId, {
            name: payload.name,
            ...(payload.qualifiersOverride !== null
              ? { qualifiersOverride: payload.qualifiersOverride }
              : {}),
          });

    if (ok) {
      closeFormSheet();
    }
    await refreshData();
  };

  const requestDelete = (group: OrganizerGroupItem) => {
    if (ctx.isSuspended.value || group.lock || groupStore.groupLock) return;
    deleteTarget.value = group;
    deleteDialogOpen.value = true;
  };

  const confirmDelete = async (): Promise<void> => {
    const leagueId = selectedLeagueId.value;
    const target = deleteTarget.value;
    if (!leagueId || !target) return;

    const data = await groupStore.deleteGroup(leagueId, target.id);
    deleteDialogOpen.value = false;
    deleteTarget.value = null;

    if (data && editingGroupId.value === target.id) {
      closeFormSheet();
    }
    await refreshData();
  };

  const resetBoard = () => {
    clearSearchTimeout();
    unassignedQuery.value = "";
    unassignedFailed.value = false;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    closeFormSheet();
  };

  watch(
    () => [groupStore.groupLock, groupStore.groupList] as const,
    () => {
      if (!formSheetOpen.value || formMode.value !== "edit" || !editingGroupId.value) {
        return;
      }
      const exists = groupStore.groupList.some(
        (g) => g.id === editingGroupId.value,
      );
      if (groupStore.groupLock || !exists) {
        closeFormSheet();
      }
    },
  );

  return {
    unassignedQuery,
    unassignedFailed,
    formSheetOpen,
    formMode,
    editingGroupId,
    editingGroup,
    groupFormBlock,
    deleteDialogOpen,
    deleteTarget,
    hasMoreUnassigned,
    fetchGroups,
    loadUnassigned,
    onUnassignedSearch,
    loadMoreUnassigned,
    refreshData,
    openCreateSheet,
    openEditSheet,
    closeFormSheet,
    submitGroup,
    requestDelete,
    confirmDelete,
    resetBoard,
    dispose: clearSearchTimeout,
  };
}
