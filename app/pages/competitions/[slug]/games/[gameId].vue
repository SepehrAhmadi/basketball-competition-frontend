<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useCompetitionStore } from "~/store/competition";
import { useLeagueStore } from "~/store/league";
import IconArrowRight from "~/components/icon/arrow-right.vue";
import IconRefresh from "~/components/icon/refresh.vue";
import IconDocument from "~/components/icon/document.vue";
import IconUsers from "~/components/icon/users.vue";
import MatchOverviewTab, {
  type BoxScorePlayerRow,
} from "~/components/view/competition/game/MatchOverviewTab.vue";
import MatchBoxScoreTab from "~/components/view/competition/game/MatchBoxScoreTab.vue";
import PlayerStatsDrawer from "~/components/view/competition/game/PlayerStatsDrawer.vue";
import teamLogo from "~/assets/img/icon/team.png";

definePageMeta({
  layout: "default",
});

const route = useRoute();
const competitionStore = useCompetitionStore();
const leagueStore = useLeagueStore();

const { scoresheet, scoresheetLoading, scoresheetError } =
  storeToRefs(competitionStore);

const slug = computed(() => String(route.params.slug ?? ""));
const gameId = computed(() => String(route.params.gameId ?? ""));

const resolvedEditionId = ref<number | string | null>(null);
const resolvingEdition = ref(false);
const refreshing = ref(false);
const activeTab = ref<"overview" | "boxscore">("overview");

const playerDrawerOpen = ref(false);
const selectedPlayer = ref<BoxScorePlayerRow | null>(null);
const selectedTeamName = ref("");

const openPlayerDrawer = (payload: {
  player: BoxScorePlayerRow;
  teamName: string;
}) => {
  selectedPlayer.value = payload.player;
  selectedTeamName.value = payload.teamName;
  playerDrawerOpen.value = true;
};

const edition = computed(() => scoresheet.value?.edition ?? null);
const game = computed(() => scoresheet.value?.game ?? null);
const quarterScores = computed(() => scoresheet.value?.quarterScores ?? []);
const onCourt = computed(
  () => scoresheet.value?.onCourt ?? { home: [], away: [] },
);
const teamStats = computed(
  () =>
    scoresheet.value?.teamStats ?? {
      home: {},
      away: {},
    },
);
const boxScore = computed(
  () => scoresheet.value?.boxScore ?? { home: [], away: [] },
);

const isInitialLoading = computed(
  () => scoresheetLoading.value && !scoresheet.value,
);

const statusLabels: Record<string, string> = {
  SCHEDULED: "برنامه‌ریزی‌شده",
  LIVE: "در حال برگزاری",
  FINISHED: "تمام‌شده",
  CANCELED: "کنسل‌شده",
};

const getStatusLabel = (status: string): string =>
  statusLabels[status] ?? status;

const getStatusClass = (status: string): string => {
  switch (status) {
    case "LIVE":
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
    case "FINISHED":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
    case "CANCELED":
      return "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400";
    case "SCHEDULED":
    default:
      return "bg-gray-200 text-gray-700 dark:bg-gray-500/15 dark:text-gray-300";
  }
};

const getPeriodLabel = (period?: number | null): string => {
  if (!period) return "";
  return period <= 4 ? `Q${period}` : `OT${period - 4}`;
};

const hasScore = computed(
  () =>
    (game.value?.status === "FINISHED" || game.value?.status === "LIVE") &&
    game.value?.homeScore !== null &&
    game.value?.homeScore !== undefined &&
    game.value?.awayScore !== null &&
    game.value?.awayScore !== undefined,
);

const getScoreClass = (side: "home" | "away"): string => {
  if (!game.value) {
    return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  }
  if (
    game.value.winnerLeagueTeamId === null ||
    game.value.winnerLeagueTeamId === undefined
  ) {
    if (game.value.status === "LIVE") {
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
    }
    return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  }

  const team =
    side === "home" ? game.value.homeTeam : game.value.awayTeam;
  const isWinner =
    Number(game.value.winnerLeagueTeamId) === Number(team?.leagueTeamId);

  return isWinner
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
    : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
};

const teamNameByLeagueTeamId = (leagueTeamId: number): string => {
  if (!game.value) return "—";
  if (Number(game.value.homeTeam?.leagueTeamId) === Number(leagueTeamId)) {
    return game.value.homeTeam?.team?.name ?? "—";
  }
  if (Number(game.value.awayTeam?.leagueTeamId) === Number(leagueTeamId)) {
    return game.value.awayTeam?.team?.name ?? "—";
  }
  return "—";
};

const resolveEditionIdAndLoad = async () => {
  if (resolvingEdition.value) return;
  resolvingEdition.value = true;
  scoresheetError.value = false;

  try {
    const queryEdition = route.query.editionId;
    if (
      typeof queryEdition === "string" &&
      queryEdition.trim() !== "" &&
      !Number.isNaN(Number(queryEdition))
    ) {
      resolvedEditionId.value = Number(queryEdition);
      await competitionStore.getPublicScoresheet(
        resolvedEditionId.value,
        gameId.value,
      );
      return;
    }

    if (slug.value) {
      const series = await leagueStore.getPublicSeriesById(slug.value);
      const fallbackEditionId =
        series?.latestSeasonEdition?.id ??
        series?.defaultEdition?.id ??
        series?.seasons?.[0]?.edition?.id ??
        null;
      if (fallbackEditionId) {
        resolvedEditionId.value = fallbackEditionId;
        await competitionStore.getPublicScoresheet(
          fallbackEditionId,
          gameId.value,
        );
        return;
      }
    }

    scoresheetError.value = true;
  } finally {
    resolvingEdition.value = false;
  }
};

const handleRefresh = async () => {
  if (!resolvedEditionId.value || refreshing.value) return;
  refreshing.value = true;
  await competitionStore.getPublicScoresheet(
    resolvedEditionId.value,
    gameId.value,
    { silent: true },
  );
  refreshing.value = false;
};

const goBackToCompetition = () => {
  navigateTo({
    path: `/competitions/${slug.value}`,
    query: {
      ...(resolvedEditionId.value
        ? { editionId: String(resolvedEditionId.value) }
        : {}),
      tab: "games",
    },
  });
};

// Keep selectedPlayer synced on live poll updates when drawer is open
watch(
  boxScore,
  (nextBox) => {
    if (!playerDrawerOpen.value || !selectedPlayer.value) return;
    const allPlayers = [...(nextBox.home ?? []), ...(nextBox.away ?? [])];
    const updated = allPlayers.find(
      (p) =>
        Number(p.leagueTeamMemberId) ===
        Number(selectedPlayer.value?.leagueTeamMemberId),
    );
    if (updated) {
      selectedPlayer.value = updated;
    }
  },
  { deep: true },
);

// ─── Realtime (Socket.IO, public — works for guests too) ───────────────
const { $socket } = useNuxtApp();
const tokenCookie = useCookie<string | null>("token");
const numericGameId = computed(() => Number(gameId.value));

const subscribeToGame = () => {
  if (!$socket || !Number.isInteger(numericGameId.value)) return;
  $socket.emit("game:subscribe", numericGameId.value);
};

const ensureConnected = () => {
  if (!$socket) return;
  if (!$socket.connected && !$socket.active) {
    $socket.connect();
  }
};

const onScoresheetUpdated = (payload: any) => {
  if (Number(payload?.gameId) !== numericGameId.value) return;
  if (!payload?.scoresheet) return;
  competitionStore.scoresheet = payload.scoresheet;
};

// After (re)connect: resubscribe and re-sync to catch missed updates
const onSocketConnect = () => {
  subscribeToGame();
  if (resolvedEditionId.value) {
    competitionStore.getPublicScoresheet(
      resolvedEditionId.value,
      gameId.value,
      { silent: true },
    );
  } else {
    void resolveEditionIdAndLoad();
  }
};

// Login/logout makes the header reconnect the shared socket; make sure we
// stay connected (as guest or user) while this page is open.
watch(tokenCookie, () => {
  setTimeout(ensureConnected, 0);
});

const onSocketDisconnect = (reason: string) => {
  if (reason === "io client disconnect") {
    setTimeout(ensureConnected, 50);
  }
};

onMounted(() => {
  resolveEditionIdAndLoad();
  if ($socket) {
    $socket.on("connect", onSocketConnect);
    $socket.on("disconnect", onSocketDisconnect);
    $socket.on("game:scoresheet_updated", onScoresheetUpdated);
    if ($socket.connected) {
      subscribeToGame();
    } else {
      ensureConnected();
    }
  }
});

onUnmounted(() => {
  if ($socket) {
    $socket.off("connect", onSocketConnect);
    $socket.off("disconnect", onSocketDisconnect);
    $socket.off("game:scoresheet_updated", onScoresheetUpdated);
    if ($socket.connected) {
      $socket.emit("game:unsubscribe", numericGameId.value);
    }
    // Guests have no other use for the socket
    if (!tokenCookie.value) {
      $socket.disconnect();
    }
  }
  competitionStore.resetScoresheet();
});
</script>

<template>
  <div dir="rtl" class="mt-2 px-3 lg:px-0 flex flex-col gap-3 lg:gap-5">
    <!-- Top Action Bar -->
    <div class="flex items-center justify-between gap-2">
      <Button
        variant="outline"
        size="sm"
        class="rounded-full gap-1.5 text-[11px] h-8 px-3"
        aria-label="بازگشت به صفحه مسابقات"
        @click="goBackToCompetition"
      >
        <IconArrowRight class="w-3.5 h-3.5" />
        <span>بازگشت به مسابقات</span>
      </Button>

      <Button
        variant="outline"
        size="icon"
        class="rounded-full size-8"
        :disabled="refreshing || isInitialLoading"
        aria-label="بروزرسانی اطلاعات بازی"
        @click="handleRefresh"
      >
        <IconRefresh
          :class="cn('w-3.5 h-3.5', refreshing && 'animate-spin')"
        />
      </Button>
    </div>

    <!-- Loading Skeleton -->
    <template v-if="isInitialLoading">
      <Card class="w-full shadow-xs! rounded-4xl gap-4 py-5">
        <CardContent class="px-4 flex flex-col gap-4">
          <div class="flex justify-between items-center">
            <Skeleton class="h-4 w-24 rounded-full" />
            <Skeleton class="h-4 w-20 rounded-full" />
          </div>
          <div class="flex items-center justify-between gap-3">
            <div class="flex flex-col items-center gap-2 flex-1">
              <Skeleton class="w-12 h-12 rounded-full" />
              <Skeleton class="h-3.5 w-20 rounded-full" />
            </div>
            <Skeleton class="h-10 w-24 rounded-2xl" />
            <div class="flex flex-col items-center gap-2 flex-1">
              <Skeleton class="w-12 h-12 rounded-full" />
              <Skeleton class="h-3.5 w-20 rounded-full" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Skeleton class="h-10 w-full rounded-full" />
      <Card class="w-full shadow-xs! rounded-4xl py-5">
        <CardContent class="px-4 flex flex-col gap-3">
          <Skeleton class="h-4 w-32 rounded-full" />
          <Skeleton class="h-24 w-full rounded-2xl" />
        </CardContent>
      </Card>
    </template>

    <!-- Error State -->
    <Card
      v-else-if="scoresheetError && !game"
      class="w-full shadow-xs! rounded-4xl py-8"
    >
      <CardContent class="px-4 flex flex-col items-center text-center gap-3">
        <span class="text-xs font-medium text-gray-600 dark:text-gray-300">
          اطلاعات این مسابقه در دسترس نیست
        </span>
        <div class="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            class="rounded-full text-[11px]"
            :disabled="scoresheetLoading"
            @click="resolveEditionIdAndLoad"
          >
            <Spinner v-if="scoresheetLoading" />
            <span v-else>تلاش مجدد</span>
          </Button>
          <Button
            size="sm"
            class="rounded-full text-[11px]"
            @click="goBackToCompetition"
          >
            بازگشت
          </Button>
        </div>
      </CardContent>
    </Card>

    <!-- Main Match Content -->
    <template v-else-if="game">
      <!-- Scoreboard Header Card -->
      <Card
        :class="
          cn(
            'w-full shadow-xs! rounded-4xl gap-3 py-4 lg:py-6',
            game.status === 'CANCELED' && 'opacity-60',
          )
        "
      >
        <CardContent class="px-4 lg:px-8 flex flex-col gap-3 lg:gap-5">
          <!-- Context Badges + Status -->
          <div
            class="flex justify-between items-center gap-2 text-[10px] text-gray-600 dark:text-gray-300"
          >
            <div class="flex flex-wrap items-center gap-1 min-w-0">
              <span
                v-if="edition?.series?.name"
                class="w-fit truncate max-w-44 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
              >
                {{ edition.series.name }}
              </span>
              <span
                v-if="game.group"
                class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400"
              >
                {{ game.group.name }}
              </span>
              <span
                v-else-if="game.bracketSeries"
                class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
              >
                حذفی · دور {{ game.bracketSeries.roundNumber }}
                <template v-if="game.bracketSeries.gameNumberInSeries">
                  (بازی {{ game.bracketSeries.gameNumberInSeries }})
                </template>
              </span>
            </div>

            <span
              :class="
                cn(
                  'inline-flex items-center gap-1 w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5',
                  getStatusClass(game.status),
                )
              "
            >
              <span
                v-if="game.status === 'LIVE'"
                class="size-1.5 rounded-full bg-sport-accent animate-pulse"
                aria-hidden="true"
              />
              {{ getStatusLabel(game.status) }}
              <template v-if="game.status === 'LIVE' && game.currentPeriod">
                · {{ getPeriodLabel(game.currentPeriod) }}
              </template>
            </span>
          </div>

          <!-- Teams & Big Scoreboard -->
          <div class="flex items-center justify-between gap-2 lg:gap-6 py-1 lg:py-2 max-w-3xl lg:mx-auto w-full">
            <!-- Home Team -->
            <div class="flex flex-col items-center gap-1.5 lg:gap-2 min-w-0 flex-1">
              <div
                class="shrink-0 w-12 h-12 lg:w-18 lg:h-18 rounded-full border border-gray-300 bg-primary overflow-hidden"
              >
                <img
                  v-if="game.homeTeam?.team?.logoUrl"
                  :src="game.homeTeam.team.logoUrl"
                  :alt="game.homeTeam?.team?.name ?? 'لوگوی تیم'"
                  class="object-cover w-full h-full"
                />
                <img
                  v-else
                  :src="teamLogo"
                  alt="لوگوی تیم"
                  class="object-cover w-full h-full p-1.5"
                />
              </div>
              <span
                :class="
                  cn(
                    'text-[12px] lg:text-base font-semibold truncate max-w-full text-center',
                    game.status === 'CANCELED' && 'line-through',
                    game.winnerLeagueTeamId === game.homeTeam?.leagueTeamId &&
                      'font-bold',
                  )
                "
              >
                {{ game.homeTeam?.team?.name ?? "—" }}
              </span>
              <span
                v-if="game.homeTeam?.organization"
                class="text-[9px] lg:text-xs text-gray-500 dark:text-gray-400 truncate max-w-full text-center"
              >
                {{ game.homeTeam.organization.name }}
              </span>
            </div>

            <!-- Score / VS Center -->
            <div
              class="flex flex-col items-center justify-center gap-1.5 lg:gap-2 shrink-0 min-w-24 lg:min-w-44"
            >
              <div v-if="hasScore" class="flex items-center gap-1.5 lg:gap-3">
                <span
                  :class="
                    cn(
                      'px-3 py-1.5 lg:px-5 lg:py-2.5 rounded-2xl text-lg lg:text-3xl font-bold tabular-nums min-w-11 lg:min-w-16 text-center',
                      getScoreClass('home'),
                    )
                  "
                >
                  {{ game.homeScore }}
                </span>
                <span class="text-xs lg:text-lg font-bold text-gray-400">-</span>
                <span
                  :class="
                    cn(
                      'px-3 py-1.5 lg:px-5 lg:py-2.5 rounded-2xl text-lg lg:text-3xl font-bold tabular-nums min-w-11 lg:min-w-16 text-center',
                      getScoreClass('away'),
                    )
                  "
                >
                  {{ game.awayScore }}
                </span>
              </div>
              <span
                v-else
                class="text-base lg:text-2xl font-bold leading-none text-gray-700 dark:text-gray-200"
              >
                VS
              </span>

              <div
                class="flex flex-col items-center leading-tight text-[9px] lg:text-xs text-gray-500 dark:text-gray-400"
              >
                <span v-if="game.scheduledDate">{{ game.scheduledDate }}</span>
                <span v-else>تاریخ نامشخص</span>
                <span v-if="game.scheduledTime">{{ game.scheduledTime }}</span>
              </div>
            </div>

            <!-- Away Team -->
            <div class="flex flex-col items-center gap-1.5 lg:gap-2 min-w-0 flex-1">
              <div
                class="shrink-0 w-12 h-12 lg:w-18 lg:h-18 rounded-full border border-gray-300 bg-primary overflow-hidden"
              >
                <img
                  v-if="game.awayTeam?.team?.logoUrl"
                  :src="game.awayTeam.team.logoUrl"
                  :alt="game.awayTeam?.team?.name ?? 'لوگوی تیم'"
                  class="object-cover w-full h-full"
                />
                <img
                  v-else
                  :src="teamLogo"
                  alt="لوگوی تیم"
                  class="object-cover w-full h-full p-1.5"
                />
              </div>
              <span
                :class="
                  cn(
                    'text-[12px] lg:text-base font-semibold truncate max-w-full text-center',
                    game.status === 'CANCELED' && 'line-through',
                    game.winnerLeagueTeamId === game.awayTeam?.leagueTeamId &&
                      'font-bold',
                  )
                "
              >
                {{ game.awayTeam?.team?.name ?? "—" }}
              </span>
              <span
                v-if="game.awayTeam?.organization"
                class="text-[9px] lg:text-xs text-gray-500 dark:text-gray-400 truncate max-w-full text-center"
              >
                {{ game.awayTeam.organization.name }}
              </span>
            </div>
          </div>

          <!-- Forfeit Notice -->
          <div
            v-if="
              game.resultType === 'FORFEIT' && game.forfeitLeagueTeamId != null
            "
            class="text-center text-[10px] text-red-600 dark:text-red-400 font-medium pt-1 border-t border-gray-100 dark:border-gray-800"
          >
            باخت فنی (فورفیت):
            {{ teamNameByLeagueTeamId(game.forfeitLeagueTeamId) }}
          </div>
        </CardContent>
      </Card>

      <!-- 2-Tab Navigation -->
      <Tabs v-model="activeTab" dir="rtl" class="w-full gap-3 lg:gap-5">
        <TabsList
          class="w-full lg:max-w-md lg:mx-auto h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
        >
          <TabsTrigger
            value="overview"
            class="flex-1 rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
          >
            <IconDocument class="size-4" />
            خلاصه بازی
          </TabsTrigger>
          <TabsTrigger
            value="boxscore"
            class="flex-1 rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
          >
            <IconUsers class="size-4" />
            آمار بازیکنان
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" class="mt-0">
          <MatchOverviewTab
            :game="game"
            :quarter-scores="quarterScores"
            :on-court="onCourt"
            :team-stats="teamStats"
            @select-player="openPlayerDrawer"
          />
        </TabsContent>

        <TabsContent value="boxscore" class="mt-0">
          <MatchBoxScoreTab
            :game="game"
            :box-score="boxScore"
            :team-stats="teamStats"
            @select-player="openPlayerDrawer"
          />
        </TabsContent>
      </Tabs>

      <!-- Player Details Drawer -->
      <PlayerStatsDrawer
        v-model:open="playerDrawerOpen"
        :player="selectedPlayer"
        :team-name="selectedTeamName"
        :is-live="game.status === 'LIVE'"
      />
    </template>
  </div>
</template>
