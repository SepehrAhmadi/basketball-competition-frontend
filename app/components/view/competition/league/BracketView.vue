<template>
  <div class="flex flex-col gap-3">
    <!-- Loading -->
    <Card
      v-if="bracketLoading && !bracket"
      class="w-full shadow-xs! rounded-4xl py-5 gap-4"
      aria-hidden="true"
    >
      <CardContent class="flex flex-col gap-3">
        <div class="flex items-center gap-2">
          <Skeleton
            v-for="n in 3"
            :key="`round-chip-skeleton-${n}`"
            class="h-7 w-20 rounded-full"
          />
        </div>
        <div class="flex flex-col gap-2">
          <Skeleton
            v-for="n in 3"
            :key="`series-skeleton-${n}`"
            class="h-24 w-full rounded-3xl"
          />
        </div>
      </CardContent>
    </Card>

    <!-- Not published yet -->
    <Card v-else-if="!bracket" class="w-full shadow-xs! rounded-4xl">
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          براکت این لیگ هنوز منتشر نشده است.
        </div>
      </CardContent>
    </Card>

    <!-- Published bracket -->
    <InfiniteScroll v-else :has-more="false" :loading="bracketLoading">
      <Card class="w-full shadow-xs! rounded-4xl py-5 gap-4">
        <CardContent class="px-4 flex flex-col gap-3">
          <!-- Round jump chips -->
          <div
            v-if="rounds.length > 0"
            class="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
          >
            <button
              v-for="round in rounds"
              :key="`round-btn-${round.roundNumber}`"
              type="button"
              :aria-pressed="activeRound === round.roundNumber"
              :aria-label="`رفتن به ${roundLabel(round.roundNumber, totalRounds)}`"
              :class="
                cn(
                  'shrink-0 rounded-full px-3 py-1 text-[9px] font-medium transition-colors whitespace-nowrap border',
                  activeRound === round.roundNumber
                    ? 'bg-primary text-white border-transparent'
                    : 'bg-background text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700',
                )
              "
              @click="scrollToRound(round.roundNumber)"
            >
              {{ roundLabel(round.roundNumber, totalRounds) }}
            </button>
          </div>

          <!-- Horizontally scrollable bracket canvas -->
          <div
            ref="scrollContainer"
            class="overflow-x-auto pb-2 bracket-scroll"
          >
            <div class="inline-flex items-stretch gap-4 min-w-full">
              <div
                v-for="round in rounds"
                :key="round.roundNumber"
                :ref="(el) => setRoundRef(round.roundNumber, el)"
                class="w-64 min-w-64 shrink-0 flex flex-col"
              >
                <div
                  class="flex items-center justify-between gap-2 px-3 py-2 mb-3 rounded-2xl bg-background border border-gray-200 dark:border-gray-700"
                >
                  <span class="text-[10px] font-semibold">
                    {{ roundLabel(round.roundNumber, totalRounds) }}
                  </span>
                  <span
                    class="text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300"
                  >
                    {{ bestOfShort(round.bestOf) }}
                  </span>
                </div>

                <div class="flex-1 flex flex-col justify-around gap-3">
                  <div
                    v-for="cell in roundCells(round)"
                    :key="`r-${round.roundNumber}-s-${cell.slot}`"
                    class="flex items-center"
                  >
                    <ViewCompetitionLeagueBracketSeriesCard
                      v-if="cell.series"
                      :series="cell.series"
                      @select="openSeriesDrawer"
                    />
                    <div
                      v-else
                      class="w-full h-28 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 opacity-30"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </InfiniteScroll>

    <ViewCompetitionLeagueBracketSeriesGamesDrawer
      v-model:open="drawerOpen"
      :league-id="leagueId"
      :series="selectedSeries"
      :total-rounds="totalRounds"
      :games="seriesGames"
      :loading="seriesGamesLoading"
    />
  </div>
</template>

<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useCompetitionStore } from "~/store/competition";
import { bestOfShort, roundLabel } from "~/utils/bracket";

const props = defineProps<{
  leagueId: number | string;
}>();

const competitionStore = useCompetitionStore();
const { bracket, bracketLoading, seriesGames, seriesGamesLoading } =
  storeToRefs(competitionStore);

const rounds = computed<any[]>(() => bracket.value?.rounds ?? []);
const totalRounds = computed<number>(() => bracket.value?.totalRounds ?? 1);
const bracketSize = computed<number>(() => bracket.value?.size ?? 0);

const activeRound = ref<number>(1);
const scrollContainer = ref<HTMLElement | null>(null);
const roundElements = new Map<number, HTMLElement>();

const setRoundRef = (roundNumber: number, el: unknown) => {
  if (el instanceof HTMLElement) {
    roundElements.set(roundNumber, el);
  }
};

const scrollToRound = (roundNumber: number) => {
  activeRound.value = roundNumber;
  const container = scrollContainer.value;
  const target = roundElements.get(roundNumber);
  if (!container || !target) return;

  const containerRect = container.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const delta = targetRect.right - containerRect.right;
  container.scrollTo({
    left: container.scrollLeft + delta,
    behavior: "smooth",
  });
};

const roundCells = (round: any) => {
  const slotsCount =
    bracketSize.value > 0
      ? Math.max(1, bracketSize.value / 2 ** round.roundNumber)
      : (round.series?.length ?? 0);
  const bySlot = new Map<number, any>();
  for (const s of round.series ?? []) {
    bySlot.set(s.slot, s);
  }
  const cells: { slot: number; series: any | null }[] = [];
  for (let slot = 1; slot <= slotsCount; slot += 1) {
    cells.push({ slot, series: bySlot.get(slot) ?? null });
  }
  return cells;
};

const drawerOpen = ref(false);
const selectedSeries = ref<any | null>(null);

const openSeriesDrawer = (series: any) => {
  selectedSeries.value = series;
  drawerOpen.value = true;
  competitionStore.getPublicSeriesGames(props.leagueId, series.id);
};

watch(
  () => props.leagueId,
  () => {
    drawerOpen.value = false;
    selectedSeries.value = null;
    activeRound.value = 1;
  },
);
</script>

<style scoped>
.bracket-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
}

.bracket-scroll::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.bracket-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.bracket-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}
</style>
