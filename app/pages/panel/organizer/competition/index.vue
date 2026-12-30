<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import GroupsBoard from "~/components/view/organizer/competition/groups/GroupsBoard.vue";
import LeagueInfoCard from "~/components/view/organizer/competition/league/LeagueInfoCard.vue";
import LeagueStatsCard from "~/components/view/organizer/competition/league/LeagueStatsCard.vue";
import LeagueToolbar from "~/components/view/organizer/competition/league/LeagueToolbar.vue";
import ViewSwitch from "~/components/view/organizer/competition/league/ViewSwitch.vue";
import {
  createCompetitionContext,
  provideCompetition,
} from "~/composables/organizer/competition/useCompetitionContext";
import { useGroupsBoard } from "~/composables/organizer/competition/useGroupsBoard";
import { useLeagueSelection } from "~/composables/organizer/competition/useLeagueSelection";
import { useTeamDragDrop } from "~/composables/organizer/competition/useTeamDragDrop";
import { useTeamMove } from "~/composables/organizer/competition/useTeamMove";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const route = useRoute();
const router = useRouter();

const ctx = createCompetitionContext();
const board = useGroupsBoard(ctx);
const teamMove = useTeamMove(ctx, board);
const dragDrop = useTeamDragDrop(ctx, teamMove);
const selection = useLeagueSelection(ctx, { board });

provideCompetition({
  ...ctx,
  board,
  teamMove,
  dragDrop,
  selection,
});

const {
  perms,
  isSuspended,
  selectedLeagueId,
  league,
  pageState,
  activeView,
  mutating,
  format,
  isGroupedFormat,
  hasMultipleViews,
  formatLabel,
  roundTypeLabel,
  qualifiersLabel,
  defaultQualifiers,
  minBirthDate,
  canGroups,
  canGames,
  canBrackets,
  groupStore,
  dropdownStore,
  workspaceStore,
  summary,
} = ctx;

const { groupFormBlock } = board;

const statusLabelsMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  dropdownStore.leagueStatusOptions.forEach((opt) => {
    map[opt.value] = opt.label;
  });
  return map;
});

const isRefreshing = computed(
  () =>
    pageState.value === "loading" ||
    groupStore.loading ||
    groupStore.unassignedLoading,
);

const canShowAddGroupButton = computed(
  () => activeView.value === "groups" && perms.value.groupsCreate,
);

const handleOpenGamesForGroup = (groupId: number) => {
  if (!canGames.value) return;
  activeView.value = "games";
  void router.replace({
    query: {
      ...route.query,
      ...(selectedLeagueId.value
        ? { leagueId: String(selectedLeagueId.value) }
        : {}),
      view: "games",
      groupId: String(groupId),
    },
  });
};

watch(activeView, (view) => {
  board.closeFormSheet();
  if (route.query.view !== view) {
    const nextQuery: Record<string, string> = {};
    if (selectedLeagueId.value) {
      nextQuery.leagueId = String(selectedLeagueId.value);
    }
    nextQuery.view = view;
    if (view === "games" && typeof route.query.groupId === "string") {
      nextQuery.groupId = route.query.groupId;
    }
    void router.replace({ query: nextQuery });
  }
});

watch(
  () => workspaceStore.activeOrganizerId,
  (nextId, prevId) => {
    if (prevId !== undefined && nextId !== prevId) {
      void selection.resetForWorkspaceSwitch();
    }
  },
);

onMounted(() => {
  selection.init();
});

onBeforeUnmount(() => {
  board.dispose();
  selection.dispose();
});
</script>

<template>
  <div class="flex flex-col gap-5" dir="rtl">
    <!-- No Permission Guard -->
    <Card
      v-if="!perms.competitionView"
      class="gap-0 rounded-4xl py-0 shadow-xs!"
    >
      <CardContent
        class="flex flex-col items-center justify-center gap-2.5 py-16 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-lock class="size-6" aria-hidden="true" />
        </div>
        <p class="text-sm font-medium text-muted-foreground">
          شما دسترسی لازم برای مشاهده این بخش را ندارید.
        </p>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Suspended Workspace Banner -->
      <Alert
        v-if="isSuspended"
        class="rounded-3xl border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <AlertTitle class="text-xs font-bold">
          برگزارکننده در حالت تعلیق است
        </AlertTitle>
        <AlertDescription class="text-[11.5px] leading-5">
          امکان مشاهده اطلاعات وجود دارد اما ایجاد، ویرایش، حذف گروه و جابه‌جایی
          تیم‌ها موقتاً غیرفعال است.
        </AlertDescription>
      </Alert>

      <!-- Standard Header Card & League Selector -->
      <LeagueToolbar
        :model-value="selectedLeagueId"
        :items="selection.leagueOptions.value"
        :search-term="selection.searchTerm.value"
        :select-disabled="mutating"
        :refresh-disabled="!selectedLeagueId || mutating || isRefreshing"
        :refresh-loading="isRefreshing"
        :options-loading="dropdownStore.organizerLeagueEditionsLoading"
        :status-labels="statusLabelsMap"
        @select="selection.onLeagueSelect($event)"
        @search="selection.onLeagueSearch($event)"
        @refresh="selection.onRefresh()"
      />

      <!-- View Tabs Row (Full width, after league selected) -->
      <div
        v-if="pageState === 'ready' && Boolean(league) && hasMultipleViews"
        class="w-full"
      >
        <ViewSwitch
          :model-value="activeView"
          :can-groups="canGroups"
          :can-games="canGames"
          :can-brackets="canBrackets"
          @update:model-value="activeView = $event"
        />
      </div>

      <!-- Idle State -->
      <Card
        v-if="pageState === 'idle'"
        class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
      >
        <CardContent
          class="flex flex-col items-center justify-center gap-3 py-16 text-center"
        >
          <div
            class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
          >
            <icon-row-chart class="size-6" aria-hidden="true" />
          </div>
          <p class="text-sm font-medium text-muted-foreground">
            برای شروع، یک دوره لیگ را انتخاب کنید.
          </p>
        </CardContent>
      </Card>

      <!-- Loading Skeleton -->
      <div
        v-else-if="pageState === 'loading'"
        class="flex flex-col gap-4"
        aria-hidden="true"
      >
        <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <Skeleton class="h-36 rounded-3xl xl:col-span-7" />
          <Skeleton class="h-36 rounded-3xl xl:col-span-5" />
        </div>
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton class="h-72 rounded-3xl lg:col-span-4 2xl:col-span-3" />
          <div class="grid grid-cols-1 gap-4 lg:col-span-8 2xl:col-span-9 2xl:grid-cols-2">
            <Skeleton class="h-72 rounded-3xl" />
            <Skeleton class="h-72 rounded-3xl" />
          </div>
        </div>
      </div>

      <!-- Error State -->
      <Card
        v-else-if="pageState === 'error'"
        class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
      >
        <CardContent
          class="flex flex-col items-center justify-center gap-3 py-16 text-center"
        >
          <div
            class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
          >
            <icon-row-chart class="size-6" aria-hidden="true" />
          </div>
          <p class="text-sm font-medium text-muted-foreground">
            دریافت اطلاعات لیگ ناموفق بود یا دوره لیگ مورد نظر یافت نشد.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="mt-1 cursor-pointer gap-1.5 rounded-full px-5 text-xs"
            @click="selection.loadLeague(selectedLeagueId)"
          >
            <icon-refresh class="size-3.5" aria-hidden="true" />
            <span>تلاش دوباره</span>
          </Button>
        </CardContent>
      </Card>

      <!-- Ready State -->
      <template v-else-if="pageState === 'ready' && league">
        <!-- Compact Top Cards: League Info + League Status -->
        <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
          <div class="xl:col-span-7">
            <LeagueInfoCard
              :league="league"
              :format="format"
              :is-grouped-format="isGroupedFormat"
              :format-label="formatLabel"
              :round-type-label="roundTypeLabel"
              :qualifiers-label="qualifiersLabel"
              :default-qualifiers="defaultQualifiers"
              :min-birth-date="minBirthDate"
              :status-label="statusLabelsMap[league.status]"
            />
          </div>

          <div class="xl:col-span-5">
            <LeagueStatsCard
              :can-groups="canGroups"
              :is-grouped-format="isGroupedFormat"
              :teams-count="league.teamsCount ?? 0"
              :group-count="summary.groupCount"
              :assigned-count="summary.assignedCount"
              :unassigned-count="groupStore.unassignedCount"
              :total-qualifiers="summary.totalQualifiers"
              :group-lock="groupStore.groupLock"
              :group-issues="groupStore.groupIssues"
            >
              <template #footer-action>
                <template v-if="canShowAddGroupButton">
                  <Tooltip v-if="groupFormBlock">
                    <TooltipTrigger as-child>
                      <span class="inline-flex">
                        <Button
                          type="button"
                          size="sm"
                          disabled
                          class="h-8 gap-1 rounded-full bg-primary px-3.5 text-xs font-semibold text-white opacity-55"
                        >
                          <icon-plus class="size-3.5" aria-hidden="true" />
                          <span>افزودن گروه</span>
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="top">
                      {{ groupFormBlock.text }}
                    </TooltipContent>
                  </Tooltip>

                  <Button
                    v-else
                    type="button"
                    size="sm"
                    class="h-8 cursor-pointer gap-1 rounded-full bg-primary px-3.5 text-xs font-semibold text-white hover:bg-primary/90"
                    @click="board.openCreateSheet()"
                  >
                    <icon-plus class="size-3.5" aria-hidden="true" />
                    <span>افزودن گروه</span>
                  </Button>
                </template>
              </template>
            </LeagueStatsCard>
          </div>
        </div>

        <!-- No Accessible View Guard -->
        <Card
          v-if="!canGroups && !canGames && !canBrackets"
          class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-2.5 py-16 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-lock class="size-6" aria-hidden="true" />
            </div>
            <p class="text-sm font-medium text-muted-foreground">
              برای مشاهده بخش‌های این صفحه دسترسی لازم را ندارید.
            </p>
          </CardContent>
        </Card>

        <!-- Groups View -->
        <GroupsBoard
          v-else-if="activeView === 'groups' && canGroups"
          @open-games="handleOpenGamesForGroup"
        />

        <!-- Games View Placeholder (F3.8) -->
        <Card
          v-else-if="activeView === 'games' && canGames"
          class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-2.5 py-16 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-cup class="size-6" aria-hidden="true" />
            </div>
            <h3 class="text-sm font-bold text-foreground">مدیریت بازی‌ها</h3>
            <p class="text-xs text-muted-foreground">
              بخش مدیریت بازی‌ها، زمان‌بندی و ثبت نتیجه به‌زودی اضافه می‌شود.
            </p>
          </CardContent>
        </Card>

        <!-- Bracket View Placeholder (F3.9) -->
        <Card
          v-else-if="activeView === 'bracket' && canBrackets"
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
            <h3 class="text-sm font-bold text-foreground">جدول حذفی (براکت)</h3>
            <p class="text-xs text-muted-foreground">
              بخش جدول حذفی و سری بازی‌ها به‌زودی اضافه می‌شود.
            </p>
          </CardContent>
        </Card>
      </template>
    </template>
  </div>
</template>
