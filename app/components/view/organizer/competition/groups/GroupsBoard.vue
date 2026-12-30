<script setup lang="ts">
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ConfirmDialog from "~/components/ConfirmDialog.vue";
import { useCompetition } from "~/composables/organizer/competition/useCompetitionContext";
import GroupCard from "./GroupCard.vue";
import GroupFormSheet from "./GroupFormSheet.vue";
import UnassignedTeamsPanel from "./UnassignedTeamsPanel.vue";

const competition = useCompetition();
const {
  groupStore,
  board,
  teamMove,
  dragDrop,
  selection,
  perms,
  isSuspended,
  canEdit,
  canManage,
  busyTeamId,
  mutating,
  isGroupedFormat,
  format,
  league,
  summary,
  qualifiersLabel,
  qualifiersPlaceholder,
} = competition;

const {
  unassignedQuery,
  unassignedFailed,
  hasMoreUnassigned,
  formSheetOpen,
  formMode,
  editingGroupId,
  editingGroup,
  groupFormBlock,
  deleteDialogOpen,
  deleteTarget,
} = board;

const emit = defineEmits<{
  (e: "open-games", groupId: number): void;
}>();

const deleteDescription = computed(() => {
  const target = deleteTarget.value;
  if (!target) return "";
  const count = target.teams?.length ?? 0;
  return count > 0
    ? `آیا از حذف «${target.name}» مطمئن هستید؟ ${count} تیم این گروه بدون گروه می‌شوند.`
    : `آیا از حذف «${target.name}» مطمئن هستید؟`;
});
</script>

<template>
  <div>
    <!-- Format not grouped -->
    <Card
      v-if="!isGroupedFormat"
      class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
    >
      <CardContent
        class="flex flex-col items-center justify-center gap-3 py-14 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-row-chart class="size-6" aria-hidden="true" />
        </div>
        <p class="text-sm font-medium text-muted-foreground">
          {{
            format === "KNOCKOUT_ONLY"
              ? "این لیگ مرحله گروهی ندارد."
              : "ساختار مسابقات این لیگ هنوز تعیین نشده است."
          }}
        </p>
        <Button
          v-if="perms.leaguesUpdate && !isSuspended"
          type="button"
          size="sm"
          class="mt-1 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
          @click="selection.goEditStructure()"
        >
          <icon-edit class="size-3.5" aria-hidden="true" />
          <span>ویرایش ساختار</span>
        </Button>
      </CardContent>
    </Card>

    <!-- Groups Board -->
    <div
      v-else
      class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]"
    >
      <!-- Unassigned Teams Column -->
      <div class="lg:sticky lg:top-20 lg:self-start">
        <UnassignedTeamsPanel
          :teams="groupStore.unassignedList"
          :unassigned-count="groupStore.unassignedCount"
          :query="unassignedQuery"
          :loading="
            groupStore.unassignedLoading &&
            groupStore.unassignedList.length === 0
          "
          :failed="unassignedFailed"
          :has-more="hasMoreUnassigned"
          :loading-more="groupStore.unassignedLoading"
          :groups="groupStore.groupList"
          :can-edit="canEdit"
          :can-manage="canManage"
          :busy-team-id="busyTeamId"
          :no-registered-teams="summary.noRegisteredTeams"
          :can-view-league-teams="perms.leagueTeamsView"
          :league-id="league.id"
          :drag-drop="dragDrop"
          @update:query="unassignedQuery = $event"
          @search="board.onUnassignedSearch()"
          @retry="board.loadUnassigned()"
          @load-more="board.loadMoreUnassigned()"
          @move="teamMove.moveTeam($event.leagueTeamId, $event.toGroupId)"
        />
      </div>

      <!-- Groups Grid Column -->
      <div class="min-w-0">
        <Card
          v-if="groupStore.groupList.length === 0"
          class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-3 py-16 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-layer class="size-6" aria-hidden="true" />
            </div>
            <p class="text-sm font-medium text-muted-foreground">
              هنوز گروهی ساخته نشده است.
            </p>
            <Button
              v-if="perms.groupsCreate && !groupFormBlock"
              type="button"
              size="sm"
              class="mt-1 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="board.openCreateSheet()"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>افزودن گروه</span>
            </Button>
          </CardContent>
        </Card>

        <div v-else class="flex flex-col gap-4">
          <GroupCard
            v-for="g in groupStore.groupList"
            :key="g.id"
            :group="g"
            :groups="groupStore.groupList"
            :can-edit="canEdit"
            :can-manage="canManage"
            :can-edit-group="perms.groupsUpdate && !isSuspended"
            :can-delete-group="perms.groupsDelete && !isSuspended"
            :can-open-games="perms.gamesView"
            :edit-disabled="Boolean(groupStore.groupLock) || mutating"
            :delete-disabled="
              Boolean(g.lock) || Boolean(groupStore.groupLock) || mutating
            "
            :league-lock="groupStore.groupLock"
            :busy-team-id="busyTeamId"
            :is-editing="formSheetOpen && editingGroupId === g.id"
            :drag-drop="dragDrop"
            @move="teamMove.moveTeam($event.leagueTeamId, $event.toGroupId)"
            @open-games="emit('open-games', $event)"
            @edit="board.openEditSheet($event)"
            @delete="board.requestDelete($event)"
          />
        </div>
      </div>
    </div>

    <!-- Group Create / Edit Sheet (Drawer on mobile, Sheet on desktop) -->
    <GroupFormSheet
      :open="formSheetOpen"
      :mode="formMode"
      :group="editingGroup"
      :qualifiers-label="qualifiersLabel"
      :qualifiers-placeholder="qualifiersPlaceholder"
      :submitting="groupStore.submitting"
      @update:open="
        (val) => {
          if (!val) board.closeFormSheet();
        }
      "
      @submit="board.submitGroup($event)"
    />

    <!-- Delete Confirm Dialog -->
    <ConfirmDialog
      v-model:open="deleteDialogOpen"
      title="حذف گروه"
      :description="deleteDescription"
      confirm-text="حذف گروه"
      variant="destructive"
      icon="trash"
      :loading="Boolean(deleteTarget && groupStore.deletingId === deleteTarget.id)"
      @confirm="board.confirmDelete()"
    />
  </div>
</template>
