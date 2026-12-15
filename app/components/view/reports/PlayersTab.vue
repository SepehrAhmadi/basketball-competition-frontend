<template>
  <div class="flex flex-col gap-3">
    <!-- Metric selector chips -->
    <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
      <button
        v-for="chip in metricChips"
        :key="chip.value"
        type="button"
        :aria-pressed="metric === chip.value"
        :class="
          cn(
            'shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition-colors whitespace-nowrap cursor-pointer',
            metric === chip.value
              ? 'bg-primary text-white font-semibold shadow-xs'
              : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
          )
        "
        @click="emit('update:metric', chip.value)"
      >
        {{ chip.label }}
      </button>
    </div>

    <!-- Loading skeleton -->
    <div
      v-if="showSkeleton"
      class="flex flex-col gap-3"
      aria-hidden="true"
    >
      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-3 grid grid-cols-3 gap-2 items-end">
          <div
            class="rounded-3xl border border-gray-100 dark:border-gray-800 bg-muted/30 px-2 py-3 flex flex-col items-center gap-1.5"
          >
            <Skeleton class="w-7 h-5 rounded-full" />
            <Skeleton class="w-11 h-11 rounded-full" />
            <Skeleton class="h-3.5 w-16 rounded-md" />
            <Skeleton class="h-2.5 w-12 rounded-md" />
            <Skeleton class="h-5 w-10 rounded-full" />
            <Skeleton class="h-2.5 w-8 rounded-md" />
          </div>
          <div
            class="rounded-3xl border border-gray-100 dark:border-gray-800 bg-muted/60 px-2 py-3.5 flex flex-col items-center gap-1.5"
          >
            <Skeleton class="w-7 h-5 rounded-full" />
            <Skeleton class="w-14 h-14 rounded-full" />
            <Skeleton class="h-3.5 w-18 rounded-md" />
            <Skeleton class="h-2.5 w-14 rounded-md" />
            <Skeleton class="h-5 w-12 rounded-full" />
            <Skeleton class="h-2.5 w-8 rounded-md" />
          </div>
          <div
            class="rounded-3xl border border-gray-100 dark:border-gray-800 bg-muted/30 px-2 py-3 flex flex-col items-center gap-1.5"
          >
            <Skeleton class="w-7 h-5 rounded-full" />
            <Skeleton class="w-11 h-11 rounded-full" />
            <Skeleton class="h-3.5 w-16 rounded-md" />
            <Skeleton class="h-2.5 w-12 rounded-md" />
            <Skeleton class="h-5 w-10 rounded-full" />
            <Skeleton class="h-2.5 w-8 rounded-md" />
          </div>
        </CardContent>
      </Card>

      <Card
        v-for="n in 5"
        :key="`player-rep-skel-${n}`"
        class="w-full shadow-xs! rounded-4xl py-3 px-1"
      >
        <CardContent class="px-3 flex items-center gap-2.5">
          <Skeleton class="w-6 h-6 rounded-full shrink-0" />
          <Skeleton class="w-11 h-11 rounded-full shrink-0" />
          <div class="flex-1 min-w-0 flex flex-col gap-1">
            <Skeleton class="h-4 w-28 rounded-md" />
            <Skeleton class="h-3 w-32 rounded-md" />
            <Skeleton class="h-2.5 w-36 rounded-md" />
          </div>
          <Skeleton class="h-6 w-12 rounded-full shrink-0" />
        </CardContent>
      </Card>
    </div>

    <!-- Empty state -->
    <Card v-else-if="items.length === 0" class="w-full shadow-xs! rounded-4xl">
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-chart class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          آماری برای این فیلتر یافت نشد
        </div>
        <Button
          v-if="hasActiveFilter"
          size="sm"
          variant="outline"
          aria-label="حذف فیلترها"
          @click="emit('clearFilters')"
        >
          حذف فیلترها
        </Button>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Top 3 Podium Card -->
      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-3">
          <div
            :class="
              cn(
                'grid gap-2 items-end',
                podiumSlots.length === 3
                  ? 'grid-cols-3'
                  : podiumSlots.length === 2
                    ? 'grid-cols-2'
                    : 'grid-cols-1',
              )
            "
          >
            <NuxtLink
              v-for="player in podiumSlots"
              :key="`podium-${player.userId}`"
              :to="`/users/${player.userId}`"
              :class="
                cn(
                  'rounded-3xl border border-gray-100 dark:border-gray-800 bg-muted/30 px-2 py-3 flex flex-col items-center text-center gap-1.5 transition hover:shadow-glow-primary',
                  player.rank === 1 && 'bg-muted/60 py-3.5',
                )
              "
              :aria-label="`رتبه ${player.rank}: ${player.fullName}`"
            >
              <span
                :class="
                  cn(
                    'min-w-6 h-5 px-2 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums',
                    rankBadgeClass(player.rank),
                  )
                "
              >
                {{ player.rank }}
              </span>

              <div
                :class="
                  cn(
                    'rounded-full border border-gray-200 dark:border-gray-700 bg-muted overflow-hidden shrink-0',
                    player.rank === 1 ? 'w-14 h-14' : 'w-11 h-11',
                  )
                "
              >
                <img
                  :src="player.photoUrl || defaultAvatar"
                  :alt="player.fullName"
                  class="w-full h-full object-cover"
                />
              </div>

              <div class="w-full min-w-0 flex flex-col gap-0.5">
                <div class="text-[11px] font-semibold truncate">
                  {{ player.fullName }}
                </div>
                <div
                  class="text-[9px] text-gray-500 dark:text-gray-400 truncate"
                >
                  {{ player.team?.name ?? "—" }}
                </div>
              </div>

              <span
                class="text-[11px] font-bold tabular-nums rounded-full px-2.5 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
              >
                {{ formatMetricValue(player.metricValue) }}
              </span>

              <span class="text-[8px] text-gray-500 dark:text-gray-400 tabular-nums">
                {{ player.gamesPlayed }} بازی
                <template v-if="metric === 'rpg'">
                  · مجموع {{ player.totals.trb }}
                </template>
              </span>
            </NuxtLink>
          </div>
        </CardContent>
      </Card>

      <!-- Leaderboard List -->
      <InfiniteScroll
        :has-more="hasMore"
        :loading="loading && !reloading"
        @load-more="emit('loadMore')"
      >
        <div v-if="restItems.length > 0" class="flex flex-col gap-2">
          <NuxtLink
            v-for="player in restItems"
            :key="`leader-${player.userId}`"
            :to="`/users/${player.userId}`"
            class="block"
            :aria-label="`رتبه ${player.rank}: ${player.fullName}`"
          >
            <Card
              class="w-full shadow-xs! rounded-4xl py-3 px-1 transition hover:shadow-glow-primary"
            >
              <CardContent class="px-3 flex items-center gap-2.5">
                <span
                  class="shrink-0 min-w-6 h-6 px-1.5 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200 text-[10px] font-bold flex items-center justify-center tabular-nums"
                >
                  {{ player.rank }}
                </span>

                <div
                  class="w-11 h-11 rounded-full border border-gray-200 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
                >
                  <img
                    :src="player.photoUrl || defaultAvatar"
                    :alt="player.fullName"
                    class="w-full h-full object-cover"
                  />
                </div>

                <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                  <span class="text-[12px] font-semibold truncate">
                    {{ player.fullName }}
                  </span>
                  <div
                    class="flex flex-wrap items-center gap-1 text-[9px] text-gray-500 dark:text-gray-400"
                  >
                    <span v-if="player.team" class="truncate max-w-28">
                      {{ player.team.name }}
                    </span>
                    <span v-if="player.team">·</span>
                    <span class="tabular-nums shrink-0">
                      {{ player.gamesPlayed }} بازی
                    </span>
                  </div>
                  <div
                    class="text-[8px] text-gray-500 dark:text-gray-400 tabular-nums truncate"
                  >
                    امتیاز {{ player.perGame.points }} · ریباند
                    {{ player.perGame.trb }} · پاس {{ player.perGame.ast }}
                  </div>
                </div>

                <div class="shrink-0 flex flex-col items-end gap-0.5">
                  <span
                    class="text-[12px] font-bold tabular-nums rounded-full px-2.5 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                  >
                    {{ formatMetricValue(player.metricValue) }}
                  </span>
                  <span
                    v-if="metric === 'rpg'"
                    class="text-[8px] text-gray-500 dark:text-gray-400 tabular-nums px-1"
                  >
                    مجموع {{ player.totals.trb }}
                  </span>
                </div>
              </CardContent>
            </Card>
          </NuxtLink>
        </div>
      </InfiniteScroll>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import defaultAvatar from "~/assets/img/avatar.png";
import type { PaginationMeta } from "~/store/publicProfile/state";
import type {
  PlayerLeaderItem,
  PublicPlayerLeaderMetric,
} from "~/store/reports/state";

const props = defineProps<{
  metric: PublicPlayerLeaderMetric;
  items: PlayerLeaderItem[];
  meta: PaginationMeta | null;
  loading: boolean;
  reloading?: boolean;
  initialized: boolean;
  hasActiveFilter: boolean;
}>();

const showSkeleton = computed(
  () => props.loading && (!props.initialized || Boolean(props.reloading)),
);

const emit = defineEmits<{
  (e: "update:metric", value: PublicPlayerLeaderMetric): void;
  (e: "loadMore"): void;
  (e: "clearFilters"): void;
}>();

const metricChips: Array<{ value: PublicPlayerLeaderMetric; label: string }> = [
  { value: "eff", label: "کارایی" },
  { value: "ppg", label: "امتیاز" },
  { value: "rpg", label: "ریباند" },
  { value: "apg", label: "پاس گل" },
  { value: "spg", label: "توپ‌ربایی" },
  { value: "bpg", label: "بلاک" },
  { value: "fg3Pct", label: "۳ امتیازی %" },
  { value: "fgPct", label: "شوت کل %" },
  { value: "ftPct", label: "پرتاب آزاد %" },
];

const isPercentMetric = computed(
  () =>
    props.metric === "fgPct" ||
    props.metric === "fg3Pct" ||
    props.metric === "ftPct",
);

const formatMetricValue = (val: number): string =>
  isPercentMetric.value ? `${val}%` : String(val);

const podiumSlots = computed(() => {
  const top = props.items.slice(0, 3);
  if (top.length === 3) {
    return [top[1]!, top[0]!, top[2]!];
  }
  return top;
});

const restItems = computed(() => props.items.slice(3));

const hasMore = computed(
  () => props.items.length < (props.meta?.total ?? 0),
);

const rankBadgeClass = (rank: number) => {
  if (rank === 1) {
    return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300";
  }
  if (rank === 2) {
    return "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200";
  }
  return "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300";
};
</script>
