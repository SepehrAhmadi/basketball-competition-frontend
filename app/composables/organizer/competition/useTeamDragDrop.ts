import { computed, ref, watch } from "vue";
import type { CompetitionContext } from "./useCompetitionContext";
import type { useTeamMove } from "./useTeamMove";
import type { DropTarget } from "./types";

export function useTeamDragDrop(
  ctx: CompetitionContext,
  teamMove: ReturnType<typeof useTeamMove>,
) {
  const draggingTeamId = ref<number | null>(null);
  const draggingFromGroupId = ref<number | null>(null);
  const dragOverTarget = ref<DropTarget>(null);

  const isDragging = computed(() => draggingTeamId.value !== null);

  watch(isDragging, (value) => {
    ctx.isDragging.value = value;
  });

  const targetToGroupId = (target: Exclude<DropTarget, null>): number | null =>
    target === "unassigned" ? null : target;

  const isDropTargetValid = (
    target: Exclude<DropTarget, null>,
    isTargetLocked: boolean,
  ): boolean => {
    if (!ctx.canEdit.value || draggingTeamId.value === null || isTargetLocked) {
      return false;
    }
    return draggingFromGroupId.value !== targetToGroupId(target);
  };

  const resetDrag = () => {
    draggingTeamId.value = null;
    draggingFromGroupId.value = null;
    dragOverTarget.value = null;
  };

  const onDragStart = (
    event: DragEvent,
    leagueTeamId: number,
    fromGroupId: number | null,
    isSourceLocked = false,
    teamStatus?: string,
  ) => {
    if (!ctx.canEdit.value || isSourceLocked || teamStatus === "DELETED") {
      event.preventDefault();
      return;
    }

    draggingTeamId.value = leagueTeamId;
    draggingFromGroupId.value = fromGroupId;
    dragOverTarget.value = null;

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", String(leagueTeamId));
    }
  };

  const onDragEnd = () => {
    resetDrag();
  };

  const onDragOver = (
    event: DragEvent,
    target: Exclude<DropTarget, null>,
    isTargetLocked: boolean,
  ) => {
    if (!isDropTargetValid(target, isTargetLocked)) return;

    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "move";
    }
    if (dragOverTarget.value !== target) {
      dragOverTarget.value = target;
    }
  };

  const onDragLeave = (
    event: DragEvent,
    target: Exclude<DropTarget, null>,
  ) => {
    const current = event.currentTarget as HTMLElement | null;
    const related = event.relatedTarget as Node | null;
    if (current && related && current.contains(related)) return;
    if (dragOverTarget.value === target) {
      dragOverTarget.value = null;
    }
  };

  const onDrop = (
    event: DragEvent,
    toGroupId: number | null,
    isTargetLocked: boolean,
  ) => {
    event.preventDefault();
    const target: Exclude<DropTarget, null> =
      toGroupId === null ? "unassigned" : toGroupId;
    const valid = isDropTargetValid(target, isTargetLocked);

    const rawId =
      draggingTeamId.value ??
      Number(event.dataTransfer?.getData("text/plain") || NaN);
    const leagueTeamId = Number.isInteger(rawId) && rawId > 0 ? rawId : null;

    resetDrag();

    if (!valid || !leagueTeamId) return;
    void teamMove.moveTeam(leagueTeamId, toGroupId);
  };

  return {
    draggingTeamId,
    draggingFromGroupId,
    dragOverTarget,
    isDragging,
    isDropTargetValid,
    onDragStart,
    onDragEnd,
    onDragOver,
    onDragLeave,
    onDrop,
    resetDrag,
  };
}
