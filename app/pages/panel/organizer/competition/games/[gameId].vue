<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import FinishGameDialog from "~/components/view/organizer/competition/scoresheet/dialogs/FinishGameDialog.vue";
import StartersDialog from "~/components/view/organizer/competition/scoresheet/dialogs/StartersDialog.vue";
import ScoresheetActionPad from "~/components/view/organizer/competition/scoresheet/ScoresheetActionPad.vue";
import ScoresheetHeaderBar from "~/components/view/organizer/competition/scoresheet/ScoresheetHeaderBar.vue";
import ScoresheetManualTable from "~/components/view/organizer/competition/scoresheet/ScoresheetManualTable.vue";
import ScoresheetTeamPanel from "~/components/view/organizer/competition/scoresheet/ScoresheetTeamPanel.vue";
import WideToolMobileBanner from "~/components/view/organizer/WideToolMobileBanner.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useDropdownStore } from "~/store/dropdown";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerScoresheetStore } from "~/store/organizer/scoresheet";
import type {
  ManualStatRowPayload,
  OrganizerScoresheetData,
} from "~/store/organizer/scoresheet/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const route = useRoute();
const router = useRouter();
const { $socket } = useNuxtApp();
const scoresheetStore = useOrganizerScoresheetStore();
const dropdownStore = useDropdownStore();
const handlerStore = useHandlerStore();
const workspaceStore = useOrganizerWorkspaceStore();
const { hasPermission, isSuspended } = useOrganizerPermission();

const canView = computed(() => hasPermission("games.view"));
const canEdit = computed(
  () => !isSuspended.value && hasPermission("games.result"),
);

const gameId = computed(() => Number(route.params.gameId));
const editionId = computed(() => Number(route.query.editionId));
const validParams = computed(
  () =>
    Number.isInteger(gameId.value) &&
    gameId.value > 0 &&
    Number.isInteger(editionId.value) &&
    editionId.value > 0,
);

const fromView = computed(() =>
  route.query.from === "bracket" ? "bracket" : "games",
);

const scoresheet = computed(() => scoresheetStore.scoresheet);

const mode = ref<"live" | "manual">("live");
const initializedModeForGame = ref<number | null>(null);
const selectedMemberId = ref<number | null>(null);
const swapState = ref<{ side: "home" | "away"; outMemberId: number } | null>(
  null,
);
const startersDialogOpen = ref(false);
const startersSide = ref<"home" | "away">("home");
const finishDialogOpen = ref(false);
const manualTableRef = ref<{ submit: () => void } | null>(null);

const canLiveEdit = computed(
  () => canEdit.value && scoresheet.value?.liveLock === null,
);

const canSaveManual = computed(
  () =>
    mode.value === "manual" &&
    canEdit.value &&
    scoresheet.value?.game?.status !== "LIVE" &&
    !scoresheet.value?.statsLock,
);

const latestUndoableEvent = computed(() =>
  (scoresheet.value?.recentEvents ?? []).find(
    (ev) => ev.eventType !== "SUB_IN" && ev.eventType !== "SUB_OUT",
  ),
);

const isTied = computed(() => {
  const g = scoresheet.value?.game;
  if (!g) return true;
  return (g.homeScore ?? 0) === (g.awayScore ?? 0);
});

const finishDisabled = computed(() => !canLiveEdit.value || isTied.value);

const finishTooltip = computed(() => {
  if (isSuspended.value) return "این برگزارکننده در حالت تعلیق قرار دارد.";
  if (scoresheet.value?.liveLock) return scoresheet.value.liveLock.message;
  if (isTied.value) {
    return "در بسکتبال نتیجه‌ی مساوی ثبت نمی‌شود؛ وقت اضافه را ثبت کنید.";
  }
  return "";
});

const hasLineupIncomplete = computed(() =>
  (scoresheet.value?.issues ?? []).some((i) => i.code === "LINEUP_INCOMPLETE"),
);

const selectedPlayerInfo = computed(() => {
  const s = scoresheet.value;
  if (!s || selectedMemberId.value === null) return null;

  const homeMatch = (s.rosters?.home ?? []).find(
    (p) => p.leagueTeamMemberId === selectedMemberId.value,
  );
  if (homeMatch) {
    return {
      leagueTeamMemberId: homeMatch.leagueTeamMemberId,
      jerseyNumber: homeMatch.jerseyNumber,
      fullName: homeMatch.fullName,
      teamName: s.game.homeTeam.team.name,
    };
  }

  const awayMatch = (s.rosters?.away ?? []).find(
    (p) => p.leagueTeamMemberId === selectedMemberId.value,
  );
  if (awayMatch) {
    return {
      leagueTeamMemberId: awayMatch.leagueTeamMemberId,
      jerseyNumber: awayMatch.jerseyNumber,
      fullName: awayMatch.fullName,
      teamName: s.game.awayTeam.team.name,
    };
  }

  return null;
});

const startersTargetTeamName = computed(() => {
  const g = scoresheet.value?.game;
  if (!g) return "";
  return startersSide.value === "home"
    ? g.homeTeam.team.name
    : g.awayTeam.team.name;
});

const startersTargetRoster = computed(() => {
  const s = scoresheet.value;
  if (!s) return [];
  return startersSide.value === "home" ? s.rosters.home : s.rosters.away;
});

const syncSelection = (s: OrganizerScoresheetData | null) => {
  if (!s) return;
  if (initializedModeForGame.value !== s.game.id) {
    mode.value = s.game.status === "LIVE" ? "live" : "manual";
    initializedModeForGame.value = s.game.id;
  }
  const all = [...(s.rosters?.home ?? []), ...(s.rosters?.away ?? [])];
  if (
    selectedMemberId.value === null ||
    !all.some((p) => p.leagueTeamMemberId === selectedMemberId.value)
  ) {
    const firstOnCourt =
      s.onCourt?.home?.[0] ??
      s.onCourt?.away?.[0] ??
      s.rosters?.home?.[0] ??
      s.rosters?.away?.[0];
    selectedMemberId.value = firstOnCourt?.leagueTeamMemberId ?? null;
  }
};

const load = async (options?: { silent?: boolean }) => {
  const silent = options?.silent ?? false;
  if (!canView.value || !validParams.value) return;
  if (!silent && scoresheetStore.loading) return;
  const ok = await scoresheetStore.getScoresheet(
    editionId.value,
    gameId.value,
    { silent },
  );
  if (ok) syncSelection(scoresheetStore.scoresheet);
};

// Re-sync silently after network or socket reconnect to recover any missed updates.
// Intentionally do NOT overwrite scoresheet with public `game:scoresheet_updated`
// payload because it omits rosters, recentEvents, locks, and issues.
let sawSocketDisconnect = false;

const resyncAfterReconnect = () => {
  if (!canView.value || !validParams.value || scoresheetStore.mutating) return;
  void load({ silent: Boolean(scoresheet.value) });
};

const onWindowOnline = () => {
  resyncAfterReconnect();
};

const onSocketDisconnect = () => {
  sawSocketDisconnect = true;
};

const onSocketConnect = () => {
  if (sawSocketDisconnect || !scoresheet.value || scoresheetStore.loadError) {
    sawSocketDisconnect = false;
    resyncAfterReconnect();
  }
};

const handleBack = () => {
  if (
    Number.isInteger(editionId.value) &&
    editionId.value > 0
  ) {
    void router.push({
      path: "/panel/organizer/competition",
      query: {
        leagueId: String(editionId.value),
        view: fromView.value,
      },
    });
    return;
  }
  void router.push("/panel/organizer/competition");
};

const onChangePeriod = (period: number) => {
  if (!canLiveEdit.value) return;
  void scoresheetStore.updatePeriod(editionId.value, gameId.value, period);
};

const onRecordEvent = (eventType: string) => {
  if (!canLiveEdit.value || selectedMemberId.value === null) return;
  void scoresheetStore.recordEvent(editionId.value, gameId.value, {
    leagueTeamMemberId: selectedMemberId.value,
    eventType,
  });
};

const onDeleteEvent = (eventId: number) => {
  if (!canLiveEdit.value) return;
  void scoresheetStore.deleteEvent(editionId.value, gameId.value, eventId);
};

const onUndo = () => {
  if (!canLiveEdit.value || !latestUndoableEvent.value) return;
  void scoresheetStore.deleteEvent(
    editionId.value,
    gameId.value,
    latestUndoableEvent.value.id,
  );
};

const startSwap = (side: "home" | "away", outMemberId: number) => {
  if (!canLiveEdit.value) return;
  swapState.value = { side, outMemberId };
};

const completeSwap = async (side: "home" | "away", inMemberId: number) => {
  if (!canLiveEdit.value || !scoresheet.value) return;
  const leagueTeamId =
    side === "home"
      ? scoresheet.value.game.homeTeam.leagueTeamId
      : scoresheet.value.game.awayTeam.leagueTeamId;
  const outMemberId =
    swapState.value?.side === side ? swapState.value.outMemberId : null;

  const ok = await scoresheetStore.updateLineup(editionId.value, gameId.value, {
    mode: "SUBSTITUTE",
    leagueTeamId,
    outMemberId,
    inMemberId,
  });
  if (ok) {
    swapState.value = null;
    selectedMemberId.value = inMemberId;
  }
};

const openStarters = (side: "home" | "away") => {
  if (!canLiveEdit.value) return;
  startersSide.value = side;
  startersDialogOpen.value = true;
};

const onSubmitStarters = async (memberIds: number[]) => {
  if (!canLiveEdit.value || !scoresheet.value) return;
  const leagueTeamId =
    startersSide.value === "home"
      ? scoresheet.value.game.homeTeam.leagueTeamId
      : scoresheet.value.game.awayTeam.leagueTeamId;
  const ok = await scoresheetStore.updateLineup(editionId.value, gameId.value, {
    mode: "SET_STARTERS",
    leagueTeamId,
    memberIds,
  });
  if (ok) {
    startersDialogOpen.value = false;
    selectedMemberId.value = memberIds[0] ?? selectedMemberId.value;
  }
};

const onConfirmFinish = async (resultNote: string | null) => {
  if (!canLiveEdit.value) return;
  const ok = await scoresheetStore.finishGame(editionId.value, gameId.value, {
    resultNote,
  });
  if (ok) {
    finishDialogOpen.value = false;
    mode.value = "manual";
  }
};

const onSaveManualStats = (stats: ManualStatRowPayload[]) => {
  if (!canSaveManual.value) return;
  void scoresheetStore.saveManualStats(editionId.value, gameId.value, {
    stats,
  });
};

const loadEventTypes = async () => {
  if (dropdownStore.gameEventTypesLoading) return;
  await dropdownStore.fetchGameEventTypeOptions();
};

watch(
  () => [route.params.gameId, route.query.editionId],
  () => {
    initializedModeForGame.value = null;
    selectedMemberId.value = null;
    swapState.value = null;
    void load();
  },
);

watch(
  () => workspaceStore.activeOrganizerId,
  (nextId, prevId) => {
    if (prevId !== undefined && nextId !== prevId) {
      scoresheetStore.resetScoresheet();
      void router.replace("/panel/organizer/competition");
    }
  },
);

onMounted(() => {
  if (!dropdownStore.gameEventTypeOptions.length) {
    void loadEventTypes();
  }
  void load();

  window.addEventListener("online", onWindowOnline);
  if ($socket) {
    $socket.on("disconnect", onSocketDisconnect);
    $socket.on("connect", onSocketConnect);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("online", onWindowOnline);
  if ($socket) {
    $socket.off("disconnect", onSocketDisconnect);
    $socket.off("connect", onSocketConnect);
  }
  scoresheetStore.resetScoresheet();
});
</script>

<template>
  <div class="flex flex-col gap-3" dir="rtl">
    <!-- No Permission Guard -->
    <Card
      v-if="!canView"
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

    <!-- Invalid Params -->
    <Card
      v-else-if="!validParams"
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
          شناسه‌ی بازی یا دوره‌ی لیگ نامعتبر است.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="cursor-pointer gap-1.5 rounded-full px-5 text-xs"
          @click="handleBack"
        >
          <icon-arrow-right class="size-3.5" aria-hidden="true" />
          <span>بازگشت</span>
        </Button>
      </CardContent>
    </Card>

    <!-- Loading Skeleton -->
    <div
      v-else-if="scoresheetStore.loading && !scoresheet"
      class="flex flex-col gap-3"
      aria-hidden="true"
    >
      <Skeleton class="h-15 rounded-3xl" />
      <Skeleton class="h-18 rounded-3xl" />
      <div class="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <Skeleton class="h-96 rounded-3xl lg:col-span-4" />
        <Skeleton class="h-96 rounded-3xl lg:col-span-4" />
        <Skeleton class="h-96 rounded-3xl lg:col-span-4" />
      </div>
    </div>

    <!-- Load Error -->
    <Card
      v-else-if="scoresheetStore.loadError && !scoresheet"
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
          {{ scoresheetStore.errorMessage || "دریافت اسکورشیت بازی ناموفق بود." }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="scoresheetStore.loading"
            class="cursor-pointer gap-1.5 rounded-full px-5 text-xs"
            @click="load()"
          >
            <icon-refresh class="size-3.5" aria-hidden="true" />
            <span>تلاش دوباره</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="cursor-pointer gap-1.5 rounded-full px-5 text-xs"
            @click="handleBack"
          >
            <icon-arrow-right class="size-3.5" aria-hidden="true" />
            <span>بازگشت</span>
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Ready -->
    <template v-else-if="scoresheet">
      <WideToolMobileBanner
        storage-key="live-scoresheet"
        title="تجربه بهتر برای آمارگیری زنده"
        description="برای سرعت و دقت بالاتر در ثبت رویدادها و جدول آمار، استفاده از تبلت یا دسکتاپ پیشنهاد می‌شود."
        class="mb-0"
      />

      <!-- Suspended Workspace Banner -->
      <Alert
        v-if="isSuspended"
        class="rounded-3xl border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <AlertTitle class="text-xs font-bold">
          برگزارکننده در حالت تعلیق است
        </AlertTitle>
        <AlertDescription class="text-[11.5px] leading-5">
          امکان مشاهده اسکورشیت و آمار وجود دارد اما ثبت رویداد، تغییر ترکیب،
          پایان بازی و ویرایش آمار موقتاً غیرفعال است.
        </AlertDescription>
      </Alert>

      <ScoresheetHeaderBar
        :scoresheet="scoresheet"
        :mode="mode"
        :can-edit="canEdit"
        :can-live-edit="canLiveEdit"
        :can-save-manual="canSaveManual"
        :mutating="scoresheetStore.mutating"
        :refreshing="scoresheetStore.loading"
        :can-undo="Boolean(latestUndoableEvent)"
        :finish-disabled="finishDisabled"
        :finish-tooltip="finishTooltip"
        @update:mode="mode = $event"
        @change-period="onChangePeriod"
        @undo="onUndo"
        @open-finish="finishDialogOpen = true"
        @save-manual="manualTableRef?.submit()"
        @refresh="load()"
        @back="handleBack"
      />

      <!-- Active Locks & Issues -->
      <div
        v-if="
          (mode === 'live' && scoresheet.liveLock) ||
          (mode === 'manual' &&
            scoresheet.statsLock &&
            scoresheet.game.status !== 'LIVE') ||
          (scoresheet.issues?.length ?? 0) > 0
        "
        class="flex flex-col gap-2"
      >
        <Alert
          v-if="mode === 'live' && scoresheet.liveLock"
          class="rounded-2xl border-sky-300/70 bg-sky-50/70 text-sky-900 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200"
        >
          <AlertDescription class="text-xs leading-5">
            {{ scoresheet.liveLock.message }}
          </AlertDescription>
        </Alert>

        <Alert
          v-if="
            mode === 'manual' &&
            scoresheet.statsLock &&
            scoresheet.game.status !== 'LIVE'
          "
          class="rounded-2xl border-sky-300/70 bg-sky-50/70 text-sky-900 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200"
        >
          <AlertDescription class="text-xs leading-5">
            {{ scoresheet.statsLock.message }}
          </AlertDescription>
        </Alert>

        <Alert
          v-for="(issue, idx) in scoresheet.issues ?? []"
          :key="`${issue.code}-${idx}`"
          class="rounded-2xl border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          <AlertDescription class="text-xs leading-5">
            {{ issue.message }}
          </AlertDescription>
        </Alert>
      </div>

      <!-- Live 3-Column Cockpit -->
      <div
        v-if="mode === 'live'"
        class="grid grid-cols-1 gap-3 lg:grid-cols-12"
      >
        <div class="lg:col-span-4 lg:h-[calc(100vh-245px)] lg:min-h-[480px]">
          <ScoresheetTeamPanel
            side="home"
            :team="scoresheet.game.homeTeam"
            :roster="scoresheet.rosters.home"
            :selected-member-id="selectedMemberId"
            :swap-out-member-id="
              swapState?.side === 'home' ? swapState.outMemberId : null
            "
            :editable="canLiveEdit"
            :mutating="scoresheetStore.mutating"
            @select="selectedMemberId = $event"
            @start-swap="startSwap('home', $event)"
            @cancel-swap="swapState = null"
            @complete-swap="completeSwap('home', $event)"
            @open-starters="openStarters('home')"
          />
        </div>

        <div class="lg:col-span-4 lg:h-[calc(100vh-245px)] lg:min-h-[480px]">
          <ScoresheetActionPad
            :selected-player="selectedPlayerInfo"
            :event-types="dropdownStore.gameEventTypeOptions"
            :recent-events="scoresheet.recentEvents ?? []"
            :editable="canLiveEdit"
            :mutating="scoresheetStore.mutating"
            :reloading-events="dropdownStore.gameEventTypesLoading"
            @record="onRecordEvent"
            @delete-event="onDeleteEvent"
            @reload-events="loadEventTypes"
          />
        </div>

        <div class="lg:col-span-4 lg:h-[calc(100vh-245px)] lg:min-h-[480px]">
          <ScoresheetTeamPanel
            side="away"
            :team="scoresheet.game.awayTeam"
            :roster="scoresheet.rosters.away"
            :selected-member-id="selectedMemberId"
            :swap-out-member-id="
              swapState?.side === 'away' ? swapState.outMemberId : null
            "
            :editable="canLiveEdit"
            :mutating="scoresheetStore.mutating"
            @select="selectedMemberId = $event"
            @start-swap="startSwap('away', $event)"
            @cancel-swap="swapState = null"
            @complete-swap="completeSwap('away', $event)"
            @open-starters="openStarters('away')"
          />
        </div>
      </div>

      <!-- Manual / Live Read-Only Box Score Table -->
      <ScoresheetManualTable
        v-else
        ref="manualTableRef"
        :scoresheet="scoresheet"
        :can-edit="canEdit"
        :mutating="scoresheetStore.mutating"
        @save="onSaveManualStats"
        @invalid="handlerStore.setError($event)"
        @back-to-live="mode = 'live'"
      />

      <!-- Dialogs -->
      <StartersDialog
        v-model:open="startersDialogOpen"
        :team-name="startersTargetTeamName"
        :roster="startersTargetRoster"
        :loading="scoresheetStore.mutating"
        @submit="onSubmitStarters"
      />

      <FinishGameDialog
        v-model:open="finishDialogOpen"
        :game="scoresheet.game"
        :has-lineup-warning="hasLineupIncomplete"
        :loading="scoresheetStore.mutating"
        @confirm="onConfirmFinish"
      />
    </template>
  </div>
</template>
