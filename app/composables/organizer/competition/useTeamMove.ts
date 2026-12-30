import type {
  GroupTeamItem,
  OrganizerGroupItem,
} from "~/store/organizer/groups/state";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useGroupsBoard } from "./useGroupsBoard";

export function useTeamMove(
  ctx: CompetitionContext,
  board: ReturnType<typeof useGroupsBoard>,
) {
  const { groupStore, handlerStore, mutating, busyTeamId, canEdit } = ctx;

  const sortUnassigned = (list: GroupTeamItem[]) =>
    [...list].sort((a, b) => a.leagueTeamId - b.leagueTeamId);

  const setGroupTeams = (groupId: number, teams: GroupTeamItem[]) => {
    groupStore.groupList = groupStore.groupList.map((g) =>
      g.id === groupId ? { ...g, teams, teamsCount: teams.length } : g,
    );
  };

  const findTeam = (leagueTeamId: number) => {
    for (const g of groupStore.groupList) {
      const team = g.teams.find((t) => t.leagueTeamId === leagueTeamId);
      if (team) return { team, fromGroupId: g.id as number | null };
    }
    const team = groupStore.unassignedList.find(
      (t) => t.leagueTeamId === leagueTeamId,
    );
    return team ? { team, fromGroupId: null as number | null } : null;
  };

  const moveTeam = async (
    leagueTeamId: number,
    toGroupId: number | null,
  ): Promise<void> => {
    const leagueId = ctx.selectedLeagueId.value;
    if (!leagueId || !canEdit.value) return;

    const found = findTeam(leagueTeamId);
    if (!found) return;
    const { team, fromGroupId } = found;
    if (fromGroupId === toGroupId) return;

    const srcGroup = groupStore.groupList.find((g) => g.id === fromGroupId);
    const dstGroup = groupStore.groupList.find((g) => g.id === toGroupId);
    const lock = srcGroup?.lock ?? dstGroup?.lock;
    if (lock) {
      handlerStore.setError(lock.message);
      return;
    }

    mutating.value = true;
    busyTeamId.value = leagueTeamId;

    const snapshot: {
      groups: OrganizerGroupItem[];
      unassigned: GroupTeamItem[];
      unassignedCount: number;
    } = {
      groups: groupStore.groupList.map((g) => ({
        ...g,
        teams: [...g.teams],
      })),
      unassigned: [...groupStore.unassignedList],
      unassignedCount: groupStore.unassignedCount,
    };

    // Optimistic update
    if (fromGroupId !== null) {
      const src = groupStore.groupList.find((g) => g.id === fromGroupId);
      if (src) {
        setGroupTeams(
          fromGroupId,
          src.teams.filter((t) => t.leagueTeamId !== leagueTeamId),
        );
      }
    } else {
      groupStore.unassignedList = groupStore.unassignedList.filter(
        (t) => t.leagueTeamId !== leagueTeamId,
      );
      groupStore.unassignedCount = Math.max(0, groupStore.unassignedCount - 1);
    }

    if (toGroupId !== null) {
      const dst = groupStore.groupList.find((g) => g.id === toGroupId);
      if (dst) {
        setGroupTeams(toGroupId, [...dst.teams, team]);
      }
    } else {
      groupStore.unassignedList = sortUnassigned([
        ...groupStore.unassignedList,
        team,
      ]);
      groupStore.unassignedCount += 1;
    }

    try {
      const data =
        toGroupId !== null
          ? await groupStore.assignTeam(leagueId, toGroupId, leagueTeamId)
          : await groupStore.unassignTeam(
              leagueId,
              fromGroupId as number,
              leagueTeamId,
            );

      if (data) {
        (data.affectedGroups ?? []).forEach((affected) => {
          const g = groupStore.groupList.find((x) => x.id === affected.id);
          if (g) {
            g.teamsCount = affected.teamsCount;
            g.qualifiers = affected.qualifiers;
            g.issues = affected.issues ?? [];
          }
        });
        if (data.unassignedCount !== undefined) {
          groupStore.unassignedCount = data.unassignedCount;
        }
        if (data.issues) {
          groupStore.groupIssues = data.issues;
        }
        await board.refreshData();
        return;
      }

      // Rollback on failure
      groupStore.groupList = snapshot.groups;
      groupStore.unassignedList = snapshot.unassigned;
      groupStore.unassignedCount = snapshot.unassignedCount;
      await board.refreshData();
    } finally {
      mutating.value = false;
      busyTeamId.value = null;
    }
  };

  return { moveTeam };
}
