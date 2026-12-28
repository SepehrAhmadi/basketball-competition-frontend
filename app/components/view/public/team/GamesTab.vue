<template>
  <div class="flex flex-col gap-3">
    <!-- Sub-tab chips -->
    <div class="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
      <button
        v-for="chip in subTabChips"
        :key="chip.value"
        type="button"
        :aria-pressed="subTab === chip.value"
        :class="
          cn(
            'shrink-0 rounded-full px-3.5 py-1.5 text-[10px] transition-colors whitespace-nowrap cursor-pointer',
            subTab === chip.value
              ? 'bg-primary text-white font-semibold shadow-xs'
              : 'bg-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300',
          )
        "
        @click="emit('update:subTab', chip.value)"
      >
        {{ chip.label }}
      </button>
    </div>

    <ViewPublicScopeFilterBar
      class="lg:hidden"
      :available-scopes="availableScopes"
      :model-value="scope"
      @update:model-value="emit('update:scope', $event)"
    />

    <!-- Initial / filter loading skeleton -->
    <div
      v-if="showSkeleton"
      class="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-3"
      aria-hidden="true"
    >
      <ViewScheduleGameCardSkeleton
        v-for="n in 4"
        :key="`team-game-skel-${n}`"
      />
    </div>

    <!-- Empty state -->
    <Card v-else-if="games.length === 0" class="w-full shadow-xs! rounded-4xl">
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-date class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          بازی‌ای برای این فیلتر یافت نشد
        </div>
      </CardContent>
    </Card>

    <!-- Infinite list -->
    <InfiniteScroll
      v-else
      :has-more="hasMore"
      :loading="loading && !reloading"
      @load-more="emit('loadMore')"
    >
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-2 lg:gap-3">
        <ViewScheduleGameCard
          v-for="game in games"
          :key="game.id"
          :game="game"
        />
      </div>
    </InfiniteScroll>
  </div>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import type {
  AvailableScopes,
  PaginationMeta,
  ScopeFilterValue,
} from "~/store/publicProfile/state";
import type { CrossLeagueGameItem } from "~/store/schedule/state";

type GamesSubTab = "all" | "upcoming" | "results";

const props = defineProps<{
  availableScopes: AvailableScopes | null;
  scope: ScopeFilterValue;
  subTab: GamesSubTab;
  games: CrossLeagueGameItem[];
  meta: PaginationMeta | null;
  loading: boolean;
  reloading?: boolean;
  initialized: boolean;
}>();

const showSkeleton = computed(
  () => props.loading && (!props.initialized || Boolean(props.reloading)),
);

const emit = defineEmits<{
  (e: "update:scope", value: ScopeFilterValue): void;
  (e: "update:subTab", value: GamesSubTab): void;
  (e: "loadMore"): void;
}>();

const subTabChips: Array<{ value: GamesSubTab; label: string }> = [
  { value: "all", label: "همه" },
  { value: "upcoming", label: "پیش‌رو" },
  { value: "results", label: "نتایج" },
];

const hasMore = computed(
  () => props.games.length < (props.meta?.total ?? 0),
);
</script>
