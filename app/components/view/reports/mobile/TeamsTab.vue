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
      class="flex flex-col gap-2"
      aria-hidden="true"
    >
      <Card
        v-for="n in 6"
        :key="`team-rep-skel-${n}`"
        class="w-full shadow-xs! rounded-4xl py-3.5 px-1"
      >
        <CardContent class="px-3 flex items-center gap-2.5">
          <Skeleton class="w-6 h-6 rounded-full shrink-0" />
          <Skeleton class="w-12 h-12 rounded-full shrink-0" />
          <div class="flex-1 min-w-0 flex flex-col gap-1">
            <Skeleton class="h-4 w-28 rounded-md" />
            <Skeleton class="h-3 w-36 rounded-md" />
            <Skeleton class="h-2.5 w-32 rounded-md" />
          </div>
          <Skeleton class="h-6 w-12 rounded-full shrink-0" />
        </CardContent>
      </Card>
    </div>

    <!-- Empty state -->
    <Card v-else-if="items.length === 0" class="w-full shadow-xs! rounded-4xl">
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          آماری برای تیم‌ها در این فیلتر یافت نشد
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

    <!-- Team leaderboard -->
    <InfiniteScroll
      v-else
      :has-more="hasMore"
      :loading="loading && !reloading"
      @load-more="emit('loadMore')"
    >
      <div class="flex flex-col gap-2">
        <NuxtLink
          v-for="team in items"
          :key="`team-leader-${team.teamId}`"
          :to="`/teams/${team.teamId}`"
          class="block"
          :aria-label="`رتبه ${team.rank}: ${team.name}`"
        >
          <Card
            class="w-full shadow-xs! rounded-4xl py-3.5 px-1 transition hover:shadow-glow-primary"
          >
            <CardContent class="px-3 flex items-center gap-2.5">
              <span
                :class="
                  cn(
                    'shrink-0 min-w-6 h-6 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums',
                    rankBadgeClass(team.rank),
                  )
                "
              >
                {{ team.rank }}
              </span>

              <div
                class="w-12 h-12 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
              >
                <img
                  v-if="team.logoUrl"
                  :src="team.logoUrl"
                  :alt="team.name"
                  class="w-full h-full object-cover"
                />
                <img
                  v-else
                  :src="teamLogo"
                  alt="لوگوی تیم"
                  class="w-full h-full object-cover p-1.5"
                />
              </div>

              <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                <span class="text-[12px] font-semibold truncate">
                  {{ team.name }}
                </span>

                <div
                  class="flex flex-wrap items-center gap-1 text-[9px] text-gray-500 dark:text-gray-400"
                >
                  <span class="truncate max-w-28">
                    {{ team.organization.name }}
                  </span>
                  <template v-if="team.ageCategory">
                    <span>·</span>
                    <span class="shrink-0">{{ team.ageCategory.name }}</span>
                  </template>
                </div>

                <div
                  class="text-[8px] text-gray-500 dark:text-gray-400 tabular-nums"
                >
                  {{ team.summary.wins }} برد · {{ team.summary.losses }} باخت ·
                  {{ team.summary.gamesPlayed }} بازی
                </div>
              </div>

              <div class="shrink-0 flex flex-col items-end gap-0.5">
                <span
                  :dir="metric === 'pointDiff' ? 'ltr' : undefined"
                  class="text-[12px] font-bold tabular-nums rounded-full px-2.5 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                >
                  {{ formatMetricValue(team.metricValue) }}
                </span>
                <span
                  v-if="metric === 'trb'"
                  class="text-[8px] text-gray-500 dark:text-gray-400 tabular-nums px-1"
                >
                  مجموع {{ team.summary.totals.trb }}
                </span>
              </div>
            </CardContent>
          </Card>
        </NuxtLink>
      </div>
    </InfiniteScroll>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import teamLogo from "~/assets/img/icon/team.png";
import type { PaginationMeta } from "~/store/publicProfile/state";
import type {
  PublicTeamLeaderMetric,
  TeamLeaderItem,
} from "~/store/reports/state";

const props = defineProps<{
  metric: PublicTeamLeaderMetric;
  items: TeamLeaderItem[];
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
  (e: "update:metric", value: PublicTeamLeaderMetric): void;
  (e: "loadMore"): void;
  (e: "clearFilters"): void;
}>();

const metricChips: Array<{ value: PublicTeamLeaderMetric; label: string }> = [
  { value: "winPct", label: "درصد برد" },
  { value: "ppgFor", label: "بهترین حمله" },
  { value: "ppgAgainst", label: "بهترین دفاع" },
  { value: "pointDiff", label: "تفاضل امتیاز" },
  { value: "trb", label: "ریباند" },
  { value: "ast", label: "پاس گل" },
  { value: "fgPct", label: "شوت کل %" },
  { value: "fg3Pct", label: "۳ امتیازی %" },
];

const formatMetricValue = (val: number): string => {
  if (
    props.metric === "winPct" ||
    props.metric === "fgPct" ||
    props.metric === "fg3Pct"
  ) {
    return `${val}%`;
  }
  if (props.metric === "pointDiff" && val > 0) {
    return `+${val}`;
  }
  return String(val);
};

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
  if (rank === 3) {
    return "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300";
  }
  return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
};
</script>
