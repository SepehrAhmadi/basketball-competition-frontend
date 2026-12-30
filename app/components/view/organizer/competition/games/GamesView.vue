<script setup lang="ts">
import { ref } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import TablePagination from "~/components/table/TablePagination.vue";
import { useCompetition } from "~/composables/organizer/competition/useCompetitionContext";
import GameCancelDialog from "./dialogs/GameCancelDialog.vue";
import GameConfirmDialog from "./dialogs/GameConfirmDialog.vue";
import GameResultDialog from "./dialogs/GameResultDialog.vue";
import GameCard from "./GameCard.vue";
import GameFilters from "./GameFilters.vue";
import GameFiltersSheet from "./GameFiltersSheet.vue";
import GameFormSheet from "./GameFormSheet.vue";
import GamesSummary from "./GamesSummary.vue";

const competition = useCompetition();
const {
  games,
  gameForm,
  gameActions,
  gameStore,
  dropdownStore,
  perms,
  isSuspended,
  selection,
} = competition;

const {
  gameFilters,
  gamePage,
  gamePageSize,
  gameTotal,
  activeAdvancedFilterCount,
  hasActiveFilters,
} = games;

const {
  formSheetOpen,
  gameForm: formModel,
  editingGame,
  rescheduleSource,
  gameFormMode,
  gameFormTitle,
  pairCount,
  pairMax,
  pairBlocked,
  formGroupOptions,
  homeOptions,
  awayOptions,
} = gameForm;

const {
  resultDialogOpen,
  resultTarget,
  cancelDialogOpen,
  cancelTarget,
  confirmOpen,
  confirmType,
  confirmTarget,
} = gameActions;

const filtersSheetOpen = ref(false);
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Compact Status Summary Strip -->
    <GamesSummary
      v-if="gameStore.gameSummary"
      :summary="gameStore.gameSummary"
      :statuses="dropdownStore.gameStatusOptions"
    />

    <!-- Standard Inline RTL Filters Row -->
    <GameFilters
      :filters="gameFilters"
      :groups="dropdownStore.organizerLeagueGroupOptions"
      :statuses="dropdownStore.gameStatusOptions"
      :advanced-count="activeAdvancedFilterCount"
      :has-active-filters="hasActiveFilters"
      @search="games.onGameSearchChange()"
      @group-change="games.onGameGroupFilterChange()"
      @filter-change="games.onGameFilterChange()"
      @open-advanced="filtersSheetOpen = true"
      @clear-filters="games.clearAllFiltersAndReload()"
    />

    <!-- Create Lock Alert (when user doesn't see the Add Game tooltip button) -->
    <Alert
      v-if="gameStore.gameLock && !perms.gamesCreate"
      class="rounded-3xl border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
    >
      <AlertDescription
        class="flex flex-wrap items-center justify-between gap-2 text-[11.5px] leading-5"
      >
        <span>{{ gameStore.gameLock.message }}</span>
        <Button
          v-if="
            perms.leaguesUpdate && gameStore.gameLock.code === 'FORMAT_NOT_SET'
          "
          type="button"
          variant="outline"
          size="sm"
          class="h-7 cursor-pointer rounded-full px-3 text-[11px]"
          @click="selection.goEditStructure()"
        >
          ویرایش ساختار
        </Button>
      </AlertDescription>
    </Alert>

    <!-- Loading Skeletons -->
    <div
      v-if="gameStore.loading && gameStore.gameList.length === 0"
      class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      aria-hidden="true"
    >
      <Skeleton v-for="i in 6" :key="i" class="h-52 rounded-3xl" />
    </div>

    <!-- Empty State -->
    <Card
      v-else-if="gameStore.gameList.length === 0"
      class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
    >
      <CardContent
        class="flex flex-col items-center justify-center gap-2.5 py-16 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-row-chart class="size-6" aria-hidden="true" />
        </div>
        <p class="text-sm font-medium text-muted-foreground">
          {{
            hasActiveFilters
              ? "بازی‌ای مطابق فیلترهای انتخاب‌شده یافت نشد."
              : "هنوز بازی‌ای برای این دوره لیگ ثبت نشده است."
          }}
        </p>
        <Button
          v-if="hasActiveFilters"
          type="button"
          variant="outline"
          size="sm"
          class="mt-1 cursor-pointer rounded-full px-5 text-xs"
          @click="games.clearAllFiltersAndReload()"
        >
          حذف فیلترها
        </Button>
      </CardContent>
    </Card>

    <!-- Game Cards Grid -->
    <template v-else>
      <div class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <GameCard
          v-for="game in gameStore.gameList"
          :key="game.id"
          :game="game"
          :statuses="dropdownStore.gameStatusOptions"
          :can="{
            create: perms.gamesCreate,
            update: perms.gamesUpdate,
            result: perms.gamesResult,
            delete: perms.gamesDelete,
          }"
          :create-lock="gameStore.gameLock"
          :is-suspended="isSuspended"
          @action="gameActions.handle($event.key, $event.game)"
        />
      </div>

      <!-- Pagination -->
      <Card
        v-if="gameTotal > gamePageSize"
        class="gap-0 overflow-hidden rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
      >
        <TablePagination
          v-model:page="gamePage"
          v-model:items-per-page="gamePageSize"
          :items-length="gameTotal"
          @update-options="games.onGamesOptionsChange($event)"
        />
      </Card>
    </template>

    <!-- Advanced Filters Sheet -->
    <GameFiltersSheet
      v-model:open="filtersSheetOpen"
      :filters="gameFilters"
      :teams="dropdownStore.organizerLeagueTeamOptions"
      :has-active-filters="hasActiveFilters"
      @filter-change="games.onGameFilterChange()"
      @date-change="games.onGameDateChange()"
      @clear-filters="games.clearAllFiltersAndReload()"
    />

    <!-- Create / Edit Schedule / Reschedule Sheet -->
    <GameFormSheet
      :open="formSheetOpen"
      :mode="gameFormMode"
      :title="gameFormTitle"
      :group-id="formModel.groupId"
      :home-id="formModel.homeId"
      :away-id="formModel.awayId"
      :date="formModel.date"
      :time="formModel.time"
      :editing-game="editingGame"
      :reschedule-source="rescheduleSource"
      :group-options="formGroupOptions"
      :home-options="homeOptions"
      :away-options="awayOptions"
      :pair-count="pairCount"
      :pair-max="pairMax"
      :pair-blocked="pairBlocked"
      :submitting="gameStore.submitting"
      @update:open="
        $event ? (formSheetOpen = true) : gameForm.closeFormSheet()
      "
      @update:group-id="formModel.groupId = $event"
      @update:home-id="formModel.homeId = $event"
      @update:away-id="formModel.awayId = $event"
      @update:date="formModel.date = $event"
      @update:time="formModel.time = $event"
      @group-change="gameForm.onFormGroupChange()"
      @swap-teams="gameForm.swapRescheduleTeams()"
      @submit="gameForm.submitGameForm()"
    />

    <!-- Dialogs -->
    <GameResultDialog
      v-model:open="resultDialogOpen"
      :target="resultTarget"
      :loading="gameActions.loading.value"
      @submit="gameActions.submitResult($event)"
    />

    <GameCancelDialog
      v-model:open="cancelDialogOpen"
      :target="cancelTarget"
      :loading="gameActions.loading.value"
      @submit="gameActions.submitCancel($event)"
    />

    <GameConfirmDialog
      v-model:open="confirmOpen"
      :type="confirmType"
      :target="confirmTarget"
      :loading="gameActions.loading.value"
      @confirm="gameActions.confirmAction()"
    />
  </div>
</template>
