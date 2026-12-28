<template>
  <div class="flex flex-col gap-3">
    <ViewPublicScopeFilterBar
      class="lg:hidden"
      :available-scopes="availableScopes"
      :model-value="scope"
      @update:model-value="emit('update:scope', $event)"
    />

    <!-- Loading skeleton -->
    <div v-if="loading" class="flex flex-col gap-3" aria-hidden="true">
      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <Skeleton class="h-4 w-24 rounded-md" />
          <div class="grid grid-cols-4 gap-2">
            <Skeleton
              v-for="n in 4"
              :key="`team-sum-skel-${n}`"
              class="h-14 rounded-2xl"
            />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <Skeleton class="h-11 rounded-2xl" />
            <Skeleton class="h-11 rounded-2xl" />
          </div>
        </CardContent>
      </Card>

      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <Skeleton class="h-4 w-28 rounded-md" />
            <Skeleton class="h-3 w-24 rounded-md" />
          </div>
          <div class="grid grid-cols-4 gap-2">
            <Skeleton
              v-for="n in 4"
              :key="`team-box-skel-${n}`"
              class="h-14 rounded-2xl"
            />
          </div>
          <div
            class="rounded-3xl border border-gray-100 dark:border-gray-800 px-3.5 divide-y divide-gray-100 dark:divide-gray-800"
          >
            <div
              v-for="r in 6"
              :key="`team-box-row-skel-${r}`"
              class="flex items-center justify-between py-2.5"
            >
              <Skeleton class="h-3.5 w-28 rounded-md" />
              <Skeleton class="h-3.5 w-10 rounded-md" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2 px-1">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-28 rounded-md" />
        </div>
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
          <Card
            v-for="n in 4"
            :key="`team-top-skel-${n}`"
            class="w-full shadow-xs! rounded-3xl py-3 gap-0"
          >
            <CardContent class="px-3 flex flex-col gap-2">
              <div class="flex justify-between items-center">
                <Skeleton class="h-3 w-16 rounded-md" />
                <Skeleton class="h-5 w-9 rounded-full" />
              </div>
              <div class="flex items-center gap-2">
                <Skeleton class="w-9 h-9 rounded-full shrink-0" />
                <div class="flex flex-col gap-1 flex-1">
                  <Skeleton class="h-3.5 w-20 rounded-md" />
                  <Skeleton class="h-2.5 w-16 rounded-md" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <Card
      v-else-if="!stats || stats.summary.gamesPlayed === 0"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-chart class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          آماری برای این بازه ثبت نشده است
        </div>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Team Outcome Summary Card -->
      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[12px] font-semibold">خلاصه عملکرد</span>
            <span
              v-if="stats.summary.forfeitLosses > 0"
              class="text-[9px] text-gray-500 dark:text-gray-400"
            >
              شامل {{ stats.summary.forfeitLosses }} باخت فورفیت
            </span>
          </div>

          <div class="grid grid-cols-4 gap-2">
            <div
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
            >
              <span class="text-sm font-bold tabular-nums">
                {{ stats.summary.gamesPlayed }}
              </span>
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                بازی
              </span>
            </div>

            <div
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
            >
              <span dir="ltr" class="text-sm font-bold tabular-nums">
                {{ stats.summary.wins }} - {{ stats.summary.losses }}
              </span>
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                برد / باخت
              </span>
            </div>

            <div
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
            >
              <span class="text-sm font-bold tabular-nums">
                {{
                  stats.summary.winPct !== null
                    ? `${stats.summary.winPct}%`
                    : "—"
                }}
              </span>
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                درصد برد
              </span>
            </div>

            <div
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
            >
              <span dir="ltr" class="text-sm font-bold tabular-nums">
                {{ formattedPointDiff }}
              </span>
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                تفاضل میانگین
              </span>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-3 flex items-center justify-between gap-2"
            >
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                میانگین امتیاز زده
              </span>
              <span class="text-sm font-bold tabular-nums">
                {{ stats.summary.ppgFor }}
              </span>
            </div>

            <div
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-3 flex items-center justify-between gap-2"
            >
              <span class="text-[10px] text-gray-500 dark:text-gray-400">
                میانگین امتیاز خورده
              </span>
              <span class="text-sm font-bold tabular-nums">
                {{ stats.summary.ppgAgainst }}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <!-- Team Outcome Charts (mobile only; moved under team card on desktop) -->
      <div class="grid grid-cols-1 gap-3 lg:hidden">
        <ViewPublicTeamWinLossDonutChart :summary="stats.summary" />

        <ViewPublicTeamScoringTrendAreaChart
          v-if="recentResults.length >= 2"
          :team-id="teamId"
          :games="recentResults"
        />
      </div>

      <!-- Team Box Score Averages / Totals Card -->
      <template v-if="stats.summary.boxScoreGames > 0">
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

        <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
          <CardContent class="px-4 flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[12px] font-semibold">
                {{
                  displayMode === "perGame"
                    ? "میانگین آمار تیمی"
                    : "مجموع آمار تیمی"
                }}
              </span>
              <span class="text-[9px] text-gray-500 dark:text-gray-400">
                بر اساس {{ stats.summary.boxScoreGames }} بازی دارای آمار
              </span>
            </div>

            <div class="grid grid-cols-4 gap-2">
              <div
                v-for="pill in boxScorePills"
                :key="pill.label"
                class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-0.5"
              >
                <span class="text-sm font-bold tabular-nums">
                  {{ pill.value }}
                </span>
                <span class="text-[10px] text-gray-500 dark:text-gray-400">
                  {{ pill.label }}
                </span>
              </div>
            </div>

            <div
              class="rounded-3xl border border-gray-100 dark:border-gray-800 px-3.5 divide-y divide-gray-100 dark:divide-gray-800"
            >
              <div
                v-for="row in boxScoreRows"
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
      </template>

      <!-- Top Players Grid -->
      <div v-if="topPlayerCards.length > 0" class="flex flex-col gap-2">
        <div
          class="flex items-center gap-2 px-1 text-gray-600 dark:text-gray-200"
        >
          <icon-chart class="size-3.75" />
          <span class="text-[11px] font-medium">برترین بازیکنان تیم</span>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-3">
          <NuxtLink
            v-for="card in topPlayerCards"
            :key="card.key"
            :to="`/users/${card.item.userId}`"
            class="block"
            :aria-label="`${card.label}: ${card.item.fullName}`"
          >
            <Card
              class="w-full shadow-xs! rounded-3xl py-3 gap-0 h-full transition hover:shadow-glow-primary"
            >
              <CardContent class="px-3 flex flex-col gap-2">
                <div class="flex items-center justify-between gap-1">
                  <span class="text-[9px] text-gray-500 dark:text-gray-400">
                    {{ card.label }}
                  </span>
                  <span
                    class="text-[11px] font-bold rounded-full px-2 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100 tabular-nums"
                  >
                    {{ card.item.perGameValue }}
                  </span>
                </div>

                <div class="flex items-center gap-2 min-w-0">
                  <div
                    class="shrink-0 w-9 h-9 rounded-full border border-gray-200 dark:border-gray-700 bg-muted overflow-hidden"
                  >
                    <img
                      :src="card.item.photoUrl || defaultAvatar"
                      :alt="card.item.fullName"
                      class="w-full h-full object-cover"
                    />
                  </div>
                  <div class="min-w-0 flex flex-col gap-0.5">
                    <div class="text-[10px] font-semibold truncate">
                      {{ card.item.fullName }}
                    </div>
                    <div
                      class="text-[8px] text-gray-500 dark:text-gray-400 truncate tabular-nums"
                    >
                      {{ card.item.gamesPlayed }} بازی · مجموع
                      {{ card.item.totalValue }}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </NuxtLink>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import defaultAvatar from "~/assets/img/avatar.png";
import type {
  AvailableScopes,
  ScopeFilterValue,
  SingleTeamStatsResult,
  TeamTopPlayerHighlight,
} from "~/store/publicProfile/state";
import type { CrossLeagueGameItem } from "~/store/schedule/state";

const props = defineProps<{
  teamId: number;
  availableScopes: AvailableScopes | null;
  scope: ScopeFilterValue;
  stats: SingleTeamStatsResult | null;
  recentResults: CrossLeagueGameItem[];
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:scope", value: ScopeFilterValue): void;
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

const formattedPointDiff = computed(() => {
  const diff = props.stats?.summary.pointDiff ?? 0;
  if (diff > 0) return `+${diff}`;
  return String(diff);
});

const boxScorePills = computed(() => {
  const summary = props.stats?.summary;
  if (!summary) return [];
  const src =
    displayMode.value === "perGame" ? summary.perGame : summary.totals;
  return [
    { label: "ریباند", value: src.trb },
    { label: "پاس گل", value: src.ast },
    { label: "توپ‌ربایی", value: src.stl },
    { label: "بلاک", value: src.blk },
  ];
});

const boxScoreRows = computed(() => {
  const summary = props.stats?.summary;
  if (!summary) return [];
  const src =
    displayMode.value === "perGame" ? summary.perGame : summary.totals;
  return [
    {
      label: "درصد شوت کل (FG%)",
      value: formatRatioPct(
        summary.totals.fgm,
        summary.totals.fga,
        summary.totals.fgPct,
      ),
    },
    {
      label: "درصد ۳ امتیازی (3P%)",
      value: formatRatioPct(
        summary.totals.fg3m,
        summary.totals.fg3a,
        summary.totals.fg3Pct,
      ),
    },
    {
      label: "درصد پرتاب آزاد (FT%)",
      value: formatRatioPct(
        summary.totals.ftm,
        summary.totals.fta,
        summary.totals.ftPct,
      ),
    },
    { label: "ترن‌اور (TOV)", value: String(src.tov) },
    { label: "خطای تیمی (PF)", value: String(src.pf) },
    { label: "کارایی تیمی (EFF)", value: String(src.eff) },
  ];
});

const topPlayerCards = computed(() => {
  const top = props.stats?.topPlayers;
  if (!top) return [];
  const entries: Array<{
    key: string;
    label: string;
    item: TeamTopPlayerHighlight | null;
  }> = [
    { key: "eff", label: "برترین کارایی", item: top.topEff },
    { key: "ppg", label: "امتیازآورترین", item: top.topScorer },
    { key: "rpg", label: "بیشترین ریباند", item: top.topRebounder },
    { key: "apg", label: "بیشترین پاس گل", item: top.topAssister },
  ];
  return entries.filter(
    (entry): entry is { key: string; label: string; item: TeamTopPlayerHighlight } =>
      entry.item !== null,
  );
});
</script>
