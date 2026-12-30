<script setup lang="ts">
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import WideToolMobileBanner from "~/components/view/organizer/WideToolMobileBanner.vue";
import { useCompetition } from "~/composables/organizer/competition/useCompetitionContext";
import BracketControlBar from "./BracketControlBar.vue";
import BracketSeedsTable from "./BracketSeedsTable.vue";
import BracketTree from "./BracketTree.vue";
import BracketDeleteDialog from "./dialogs/BracketDeleteDialog.vue";
import BracketSeedsDialog from "./dialogs/BracketSeedsDialog.vue";
import BracketSeriesGamesSheet from "./dialogs/BracketSeriesGamesSheet.vue";
import BracketSwapDialog from "./dialogs/BracketSwapDialog.vue";

const competition = useCompetition();
const {
  bracketStore,
  gameStore,
  dropdownStore,
  handlerStore,
  perms,
  format,
  isSuspended,
  selection,
  bracket,
  gameActions,
} = competition;
</script>

<template>
  <div class="flex flex-col gap-4" dir="rtl">
    <!-- Soft mobile guidance banner (never hard-blocks mobile) -->
    <WideToolMobileBanner
      storage-key="bracket-editor"
      title="تجربه بهتر در صفحه‌نمایش بزرگ‌تر"
      description="برای مشاهده و مدیریت راحت‌تر جدول حذفی، استفاده از تبلت یا دسکتاپ پیشنهاد می‌شود."
    />

    <!-- Loading Skeleton -->
    <div
      v-if="
        (bracketStore.loading && !bracketStore.bracket) ||
        (bracketStore.previewLoading &&
          !bracketStore.bracket &&
          !bracketStore.preview)
      "
      class="flex flex-col gap-4"
      aria-hidden="true"
    >
      <Skeleton class="h-24 rounded-3xl" />
      <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Skeleton class="h-80 rounded-3xl xl:col-span-4" />
        <Skeleton class="h-80 rounded-3xl xl:col-span-8" />
      </div>
    </div>

    <!-- Format Not Set -->
    <Card
      v-else-if="!format"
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
          ساختار مسابقات این لیگ هنوز تعیین نشده است.
        </p>
        <Button
          v-if="perms.leaguesUpdate"
          type="button"
          size="sm"
          class="mt-1 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
          @click="selection.goEditStructure()"
        >
          <icon-edit-box class="size-3.5" aria-hidden="true" />
          <span>ویرایش ساختار</span>
        </Button>
      </CardContent>
    </Card>

    <!-- Live Bracket View -->
    <template v-else-if="bracketStore.bracket">
      <BracketControlBar />

      <BracketTree
        title="درخت مسابقات حذفی"
        :size="bracketStore.bracket.size"
        :total-rounds="bracketStore.bracket.totalRounds"
        :rounds="bracketStore.bracket.rounds"
        :can-update-best-of="perms.bracketsUpdate"
        :can-open-games="perms.gamesView"
        :is-suspended="isSuspended"
        :loading="bracketStore.submitting"
        @change-best-of="
          bracket.changeRoundBestOf($event.roundNumber, $event.bestOf)
        "
        @open-games="bracket.openSeriesGames($event)"
      />
    </template>

    <!-- Preview Mode (Before Bracket Creation) -->
    <template v-else>
      <BracketControlBar />

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <!-- Right Column: Seeds Table / Knockout Manual Ordering -->
        <div class="xl:relative xl:col-span-4">
          <Card
            class="gap-0 overflow-hidden rounded-3xl border border-border/70 bg-card py-0 shadow-xs! xl:absolute xl:inset-x-0 xl:top-0 xl:max-h-full"
          >
            <CardContent class="flex min-h-0 flex-1 flex-col p-0">
              <div class="flex shrink-0 flex-col gap-3 px-4 pt-4 pb-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <div
                      class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
                    >
                      <icon-list class="size-4" aria-hidden="true" />
                    </div>
                    <h3 class="text-sm font-bold text-foreground">
                      {{
                        format === "KNOCKOUT_ONLY"
                          ? "چیدمان سید تیم‌ها"
                          : "پیش‌نمایش سیدبندی"
                      }}
                    </h3>
                  </div>

                  <Badge
                    v-if="(bracketStore.preview?.byeCount ?? 0) > 0"
                    variant="outline"
                    class="rounded-full border-sky-200/80 bg-sky-50/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300"
                  >
                    {{ bracketStore.preview!.byeCount }} استراحت
                  </Badge>
                </div>

                <Alert
                  v-for="(issue, i) in bracketStore.preview?.issues ?? []"
                  :key="`${issue.code}-${i}`"
                  class="rounded-2xl px-3 py-2 text-[11.5px] leading-5"
                  :class="
                    issue.severity === 'WARNING'
                      ? 'border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200'
                      : 'border-sky-200/80 bg-sky-50/70 text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200'
                  "
                >
                  <AlertDescription class="text-[11.5px] leading-5">
                    {{ issue.message }}
                  </AlertDescription>
                </Alert>
              </div>

              <BracketSeedsTable
                v-if="format === 'KNOCKOUT_ONLY'"
                :items="bracket.knockoutCandidates.value"
                mode="knockout-order"
                layout="list"
                flush
                :disabled="isSuspended || bracketStore.submitting"
                @move-up="bracket.moveCandidateUp($event)"
                @move-down="bracket.moveCandidateDown($event)"
              />
              <BracketSeedsTable
                v-else
                :items="bracketStore.preview?.seeds ?? []"
                mode="grouped-preview"
                layout="list"
                flush
              />
            </CardContent>
          </Card>
        </div>

        <!-- Left Column: Live Preview Bracket Tree -->
        <div class="xl:col-span-8">
          <BracketTree
            v-if="bracket.previewTree.value"
            title="پیش‌نمایش درخت براکت"
            :size="bracket.previewTree.value.size"
            :total-rounds="bracket.previewTree.value.totalRounds"
            :rounds="bracket.previewTree.value.rounds"
            preview-mode
          />

          <Card
            v-else
            class="flex h-full items-center justify-center gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
          >
            <CardContent
              class="flex flex-col items-center justify-center gap-2.5 px-6 py-16 text-center"
            >
              <div
                class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <icon-row-chart class="size-6" aria-hidden="true" />
              </div>
              <p class="max-w-md text-xs leading-6 text-muted-foreground">
                {{
                  bracketStore.createLock?.message ??
                  "پس از تکمیل مرحله‌ی گروهی و داشتن حداقل ۲ تیم، پیش‌نمایش براکت نمایش داده می‌شود."
                }}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </template>

    <!-- Dialogs & Series Games Sheet -->
    <BracketSeedsDialog
      v-model:open="bracket.seedsDialogOpen.value"
      :seeds="bracket.liveSeeds.value"
    />

    <BracketSwapDialog
      v-model:open="bracket.swapDialogOpen.value"
      :options="bracket.swappableOptions.value"
      :loading="bracketStore.submitting"
      @submit="bracket.submitSwap($event.firstKey, $event.secondKey)"
    />

    <BracketDeleteDialog
      v-model:open="bracket.deleteDialogOpen.value"
      :loading="bracketStore.submitting"
      @confirm="bracket.confirmDelete()"
    />

    <BracketSeriesGamesSheet
      v-model:open="bracket.seriesSheetOpen.value"
      :series="bracket.activeSeries.value"
      :total-rounds="bracketStore.bracket?.totalRounds ?? 1"
      :games="bracketStore.seriesGames"
      :games-loading="bracketStore.seriesGamesLoading"
      :statuses="dropdownStore.gameStatusOptions"
      :can="{
        create: perms.gamesCreate,
        update: perms.gamesUpdate,
        result: perms.gamesResult,
        delete: perms.gamesDelete,
      }"
      :submitting="gameStore.submitting"
      :is-suspended="isSuspended"
      :reset-tick="bracket.seriesFormResetTick.value"
      @create-game="bracket.createSeriesGame($event)"
      @update-schedule="
        bracket.updateSeriesGameSchedule($event.gameId, {
          scheduledDate: $event.scheduledDate,
          scheduledTime: $event.scheduledTime,
        })
      "
      @game-action="gameActions.handle($event.key, $event.game)"
      @invalid="handlerStore.setError($event)"
    />
  </div>
</template>
