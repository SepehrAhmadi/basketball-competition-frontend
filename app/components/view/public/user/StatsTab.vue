<template>
  <div class="flex flex-col gap-3">
    <ViewPublicScopeFilterBar
      class="lg:hidden"
      :available-scopes="availableScopes"
      :model-value="scope"
      @update:model-value="emit('update:scope', $event)"
    />

    <!-- Display mode pills -->
    <div class="flex items-center gap-2">
      <button
        type="button"
        :aria-pressed="displayMode === 'perGame'"
        :class="
          cn(
            'rounded-full px-3.5 py-1.5 text-[10px] transition-colors cursor-pointer',
            displayMode === 'perGame'
              ? 'bg-primary text-white font-semibold shadow-xs'
              : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
          )
        "
        @click="displayMode = 'perGame'"
      >
        میانگین هر بازی
      </button>
      <button
        type="button"
        :aria-pressed="displayMode === 'total'"
        :class="
          cn(
            'rounded-full px-3.5 py-1.5 text-[10px] transition-colors cursor-pointer',
            displayMode === 'total'
              ? 'bg-primary text-white font-semibold shadow-xs'
              : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
          )
        "
        @click="displayMode = 'total'"
      >
        مجموع کل
      </button>
    </div>

    <!-- Stats skeleton -->
    <Card
      v-if="statsLoading"
      class="w-full shadow-xs! rounded-4xl py-4 gap-0"
      aria-hidden="true"
    >
      <CardContent class="px-4 flex flex-col gap-3">
        <div class="flex items-center justify-between gap-2">
          <Skeleton class="h-3.5 w-20 rounded-md" />
          <Skeleton class="h-3.5 w-20 rounded-md" />
        </div>
        <div class="grid grid-cols-4 gap-2">
          <Skeleton
            v-for="n in 4"
            :key="`user-stat-skel-${n}`"
            class="h-14 rounded-2xl"
          />
        </div>
        <div
          class="rounded-3xl border border-gray-100 dark:border-gray-800 px-3.5 divide-y divide-gray-100 dark:divide-gray-800"
        >
          <div
            v-for="r in 8"
            :key="`user-stat-row-skel-${r}`"
            class="flex items-center justify-between py-2.5"
          >
            <Skeleton class="h-3.5 w-28 rounded-md" />
            <Skeleton class="h-3.5 w-12 rounded-md" />
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Empty stats -->
    <Card
      v-else-if="!stats || stats.gamesPlayed === 0"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-chart class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          آماری برای این بازه ثبت نشده است
        </div>
      </CardContent>
    </Card>

    <!-- Player stats summary -->
    <template v-else>
      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <div
            class="flex items-center justify-between gap-2 text-[10px] text-gray-500 dark:text-gray-400"
          >
            <span class="tabular-nums">تعداد بازی: {{ stats.gamesPlayed }}</span>
            <span class="tabular-nums">شروع‌کننده: {{ stats.gamesStarted }}</span>
          </div>

          <div class="grid grid-cols-4 gap-2">
            <div
              v-for="item in highlightStats"
              :key="item.label"
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
            >
              <span class="text-sm font-bold tabular-nums">
                {{ item.value }}
              </span>
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                {{ item.label }}
              </span>
            </div>
          </div>

          <div
            class="rounded-3xl border border-gray-100 dark:border-gray-800 px-3.5 divide-y divide-gray-100 dark:divide-gray-800"
          >
            <div
              v-for="row in detailRows"
              :key="row.label"
              class="flex items-center justify-between py-2.5 text-[11px]"
            >
              <span class="text-gray-500 dark:text-gray-400">
                {{ row.label }}
              </span>
              <span class="font-semibold tabular-nums">{{ row.value }}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="grid grid-cols-1 gap-3">
        <ViewPublicUserFormAreaChart
          v-if="gameLog.length >= 2"
          :game-log="gameLog"
        />

        <ViewPublicUserScoringDonutChart
          class="lg:hidden"
          :totals="stats.totals"
          :avg-points="stats.perGame.points"
        />
      </div>
    </template>

    <!-- Game Log -->
    <div class="flex flex-col gap-2 mt-1">
      <div
        class="flex items-center justify-between gap-2 px-1 text-gray-600 dark:text-gray-200"
      >
        <div class="flex items-center gap-2">
          <icon-date class="size-3.75" />
          <span class="text-[11px] font-medium">تاریخچه بازی‌ها</span>
        </div>
        <span
          v-if="gameLogMeta && gameLogInitialized"
          class="text-[10px] text-gray-500 dark:text-gray-400 tabular-nums"
        >
          {{ gameLogMeta.total }} بازی
        </span>
      </div>

      <div
        v-if="showGameLogSkeleton"
        class="flex flex-col gap-2"
        aria-hidden="true"
      >
        <Card
          v-for="n in 3"
          :key="`gamelog-skel-${n}`"
          class="w-full shadow-xs! rounded-3xl py-3.5 gap-0"
        >
          <CardContent class="px-4 flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <Skeleton class="h-4 w-32 rounded-full" />
              <div class="flex items-center gap-1.5">
                <Skeleton class="h-3 w-14 rounded-md" />
                <Skeleton class="h-4 w-9 rounded-full" />
              </div>
            </div>
            <div class="flex items-center justify-between gap-2">
              <Skeleton class="h-4 w-44 rounded-md" />
              <Skeleton class="h-6 w-14 rounded-lg shrink-0" />
            </div>
            <div class="grid grid-cols-6 gap-1.5">
              <Skeleton
                v-for="p in 6"
                :key="`gamelog-pill-skel-${n}-${p}`"
                class="h-9 rounded-xl"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card
        v-else-if="gameLog.length === 0"
        class="w-full shadow-xs! rounded-4xl"
      >
        <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
          <icon-date class="size-8 text-gray-500 dark:text-gray-300" />
          <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
            بازی ثبت‌شده‌ای برای این بازه وجود ندارد
          </div>
        </CardContent>
      </Card>

      <InfiniteScroll
        v-else
        :has-more="hasMoreGameLog"
        :loading="gameLogLoading && !gameLogReloading"
        @load-more="emit('loadMore')"
      >
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-3">
          <NuxtLink
            v-for="item in gameLog"
            :key="`log-${item.gameId}`"
            :to="`/competitions/${item.league.seriesId}/games/${item.gameId}?editionId=${item.leagueEditionId}`"
            class="block"
            :aria-label="`جزئیات بازی ${item.team.name} مقابل ${item.opponent.name}`"
          >
            <Card
              class="w-full shadow-xs! rounded-3xl py-3.5 gap-0 transition hover:shadow-glow-primary"
            >
              <CardContent class="px-4 flex flex-col gap-2.5">
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="w-fit max-w-44 truncate text-[9px] font-semibold rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                  >
                    {{ item.league.seriesName }} · {{ item.league.season.name }}
                  </span>

                  <div class="flex items-center gap-1.5 shrink-0">
                    <span
                      v-if="item.scheduledDate"
                      class="text-[9px] text-gray-500 dark:text-gray-400"
                    >
                      {{ item.scheduledDate }}
                    </span>
                    <span
                      v-if="item.result"
                      :class="
                        cn(
                          'text-[8px] font-semibold rounded-full px-2 py-0.5',
                          item.result === 'W'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400',
                        )
                      "
                    >
                      {{ item.result === "W" ? "برد" : "باخت" }}
                    </span>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <span class="text-[11px] font-semibold truncate">
                      {{ item.team.name }} مقابل {{ item.opponent.name }}
                    </span>
                    <span
                      v-if="item.isStarter"
                      class="shrink-0 text-[8px] rounded-full px-1.5 py-0.5 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    >
                      شروع‌کننده
                    </span>
                  </div>

                  <span
                    dir="ltr"
                    class="shrink-0 text-[12px] font-bold tabular-nums px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800"
                  >
                    {{ item.teamScore ?? "—" }} - {{ item.opponentScore ?? "—" }}
                  </span>
                </div>

                <div class="grid grid-cols-6 gap-1.5">
                  <div
                    v-for="pill in gameStatPills(item)"
                    :key="pill.label"
                    class="rounded-xl bg-muted/40 border border-gray-100 dark:border-gray-800 py-1 px-1 flex flex-col items-center"
                  >
                    <span class="text-[11px] font-bold tabular-nums">
                      {{ pill.value }}
                    </span>
                    <span class="text-[8px] text-gray-500 dark:text-gray-400">
                      {{ pill.label }}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </NuxtLink>
        </div>
      </InfiniteScroll>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import type {
  AvailableScopes,
  PaginationMeta,
  PlayerAggregateStats,
  PlayerGameLogItem,
  ScopeFilterValue,
} from "~/store/publicProfile/state";

const props = defineProps<{
  availableScopes: AvailableScopes | null;
  scope: ScopeFilterValue;
  stats: PlayerAggregateStats | null;
  statsLoading: boolean;
  gameLog: PlayerGameLogItem[];
  gameLogMeta: PaginationMeta | null;
  gameLogLoading: boolean;
  gameLogReloading?: boolean;
  gameLogInitialized: boolean;
}>();

const showGameLogSkeleton = computed(
  () =>
    props.gameLogLoading &&
    (!props.gameLogInitialized || Boolean(props.gameLogReloading)),
);

const emit = defineEmits<{
  (e: "update:scope", value: ScopeFilterValue): void;
  (e: "loadMore"): void;
}>();

const displayMode = ref<"perGame" | "total">("perGame");

const formatPct = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return "—";
  return `${val}%`;
};

const formatRatioPct = (
  made: number,
  att: number,
  pct: number | null | undefined,
): string => {
  if (displayMode.value === "perGame") return formatPct(pct);
  const ratio = `${made}/${att}`;
  if (pct === null || pct === undefined) return ratio;
  return `${ratio} (${pct}%)`;
};

const highlightStats = computed(() => {
  const s = props.stats;
  if (!s) return [];
  const src = displayMode.value === "perGame" ? s.perGame : s.totals;
  return [
    { label: "امتیاز", value: src.points },
    { label: "ریباند", value: src.trb },
    { label: "پاس گل", value: src.ast },
    { label: "کارایی", value: src.eff },
  ];
});

const detailRows = computed(() => {
  const s = props.stats;
  if (!s) return [];
  const src = displayMode.value === "perGame" ? s.perGame : s.totals;
  return [
    { label: "توپ‌ربایی (STL)", value: String(src.stl) },
    { label: "بلاک (BLK)", value: String(src.blk) },
    { label: "ترن‌اور (TOV)", value: String(src.tov) },
    { label: "خطا (PF)", value: String(src.pf) },
    {
      label: "شوت کل (FG%)",
      value: formatRatioPct(s.totals.fgm, s.totals.fga, s.totals.fgPct),
    },
    {
      label: "پرتاب ۲ امتیازی (2P%)",
      value: formatRatioPct(s.totals.fg2m, s.totals.fg2a, s.totals.fg2Pct),
    },
    {
      label: "پرتاب ۳ امتیازی (3P%)",
      value: formatRatioPct(s.totals.fg3m, s.totals.fg3a, s.totals.fg3Pct),
    },
    {
      label: "پرتاب آزاد (FT%)",
      value: formatRatioPct(s.totals.ftm, s.totals.fta, s.totals.ftPct),
    },
  ];
});

const hasMoreGameLog = computed(
  () => props.gameLog.length < (props.gameLogMeta?.total ?? 0),
);

const gameStatPills = (item: PlayerGameLogItem) => [
  { label: "PTS", value: item.stats.points },
  { label: "REB", value: item.stats.trb },
  { label: "AST", value: item.stats.ast },
  { label: "STL", value: item.stats.stl },
  { label: "BLK", value: item.stats.blk },
  { label: "EFF", value: item.stats.eff },
];
</script>
