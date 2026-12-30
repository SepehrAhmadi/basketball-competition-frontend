<script setup lang="ts">
import { ref } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BEST_OF_OPTIONS,
  bestOfShort,
  organizerRoundLabel,
} from "~/composables/organizer/competition/bracketPreview";
import type {
  BestOfValue,
  BracketRoundItem,
  BracketSeriesItem,
} from "~/store/organizer/brackets/state";
import BracketSeriesCard from "./BracketSeriesCard.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    size: number;
    totalRounds: number;
    rounds: BracketRoundItem[];
    previewMode?: boolean;
    canUpdateBestOf?: boolean;
    canOpenGames?: boolean;
    isSuspended?: boolean;
    loading?: boolean;
  }>(),
  {
    previewMode: false,
    canUpdateBestOf: false,
    canOpenGames: false,
    isSuspended: false,
    loading: false,
  },
);

const emit = defineEmits<{
  (
    e: "change-best-of",
    payload: { roundNumber: number; bestOf: BestOfValue },
  ): void;
  (e: "open-games", series: BracketSeriesItem): void;
}>();

const activeRound = ref(1);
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

  // Scroll ONLY the bracket container (never scrollIntoView in RTL).
  const containerRect = container.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();
  const delta = targetRect.right - containerRect.right + 16;
  container.scrollTo({
    left: container.scrollLeft + delta,
    behavior: "smooth",
  });
};

const roundCells = (round: BracketRoundItem) => {
  const slotsCount =
    props.size > 0
      ? Math.max(1, props.size / 2 ** round.roundNumber)
      : (round.series?.length ?? 0);
  const bySlot = new Map<number, BracketSeriesItem>();
  for (const s of round.series ?? []) {
    bySlot.set(s.slot, s);
  }
  const cells: { slot: number; series: BracketSeriesItem | null }[] = [];
  for (let slot = 1; slot <= slotsCount; slot += 1) {
    cells.push({ slot, series: bySlot.get(slot) ?? null });
  }
  return cells;
};
</script>

<template>
  <Card
    class="h-full gap-0 overflow-hidden rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
    dir="rtl"
  >
    <CardContent class="flex h-full flex-col p-0">
      <!-- Top Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 px-4 pt-4"
        :class="rounds.length === 0 ? 'pb-4' : 'pb-3'"
      >
        <div class="flex items-center gap-2">
          <div
            class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-muted text-primary"
          >
            <icon-cup class="size-4" aria-hidden="true" />
          </div>
          <h3 class="text-sm font-bold text-foreground">{{ title }}</h3>
          <Badge
            v-if="previewMode"
            variant="outline"
            class="rounded-full border-sky-200/80 bg-sky-50/80 px-2 py-0.5 text-[10px] font-semibold text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300"
          >
            پیش‌نمایش
          </Badge>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <slot name="actions" />
        </div>
      </div>

      <!-- Round Quick-Jump Pills -->
      <div
        v-if="rounds.length > 0"
        class="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-4 pb-3"
      >
        <button
          v-for="round in rounds"
          :key="`jump-${round.roundNumber}`"
          type="button"
          :aria-pressed="activeRound === round.roundNumber"
          class="h-7 shrink-0 cursor-pointer rounded-full border px-3 text-[11px] whitespace-nowrap transition-colors"
          :class="
            activeRound === round.roundNumber
              ? 'border-transparent bg-primary font-semibold text-primary-foreground shadow-xs'
              : 'border-border/70 bg-muted/40 font-medium text-foreground/75 hover:bg-muted hover:text-foreground'
          "
          @click="scrollToRound(round.roundNumber)"
        >
          {{ organizerRoundLabel(round.roundNumber, totalRounds) }}
        </button>
      </div>

      <!-- Horizontally Scrollable Bracket Canvas -->
      <div
        ref="scrollContainer"
        class="bracket-scroll flex-1 overflow-x-auto border-t border-border/60"
      >
        <div class="inline-flex min-w-full items-stretch gap-5 px-4 pt-4 pb-3">
          <div
            v-for="round in rounds"
            :key="round.roundNumber"
            :ref="(el) => setRoundRef(round.roundNumber, el)"
            class="flex w-[264px] min-w-[264px] shrink-0 flex-col"
          >
            <!-- Round Column Header -->
            <div
              class="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-border/70 bg-muted/40 px-3 py-2"
            >
              <span class="truncate text-xs font-bold text-foreground">
                {{ organizerRoundLabel(round.roundNumber, totalRounds) }}
              </span>

              <!-- Best-Of Control -->
              <template v-if="!previewMode && canUpdateBestOf && !isSuspended">
                <Tooltip v-if="round.bestOfLock">
                  <TooltipTrigger as-child>
                    <span class="inline-flex shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled
                        class="h-6 cursor-not-allowed gap-1 rounded-full px-2 text-[10.5px] opacity-60"
                      >
                        <icon-lock class="size-3" aria-hidden="true" />
                        <span>{{ bestOfShort(round.bestOf) }}</span>
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side="top">
                    {{ round.bestOfLock.message }}
                  </TooltipContent>
                </Tooltip>

                <DropdownMenu v-else dir="rtl">
                  <DropdownMenuTrigger as-child>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      :disabled="loading"
                      class="h-6 shrink-0 cursor-pointer gap-1 rounded-full bg-card px-2 text-[10.5px] font-semibold"
                    >
                      <span>{{ bestOfShort(round.bestOf) }}</span>
                      <icon-arrow-down
                        class="size-3 opacity-70"
                        aria-hidden="true"
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    dir="rtl"
                    class="min-w-36 rounded-2xl p-1.5"
                  >
                    <DropdownMenuItem
                      v-for="opt in BEST_OF_OPTIONS"
                      :key="opt.value"
                      class="cursor-pointer justify-between gap-2 rounded-xl px-2.5 py-1.5 text-xs"
                      @click="
                        opt.value !== round.bestOf &&
                          emit('change-best-of', {
                            roundNumber: round.roundNumber,
                            bestOf: opt.value,
                          })
                      "
                    >
                      <span>{{ opt.label }}</span>
                      <icon-check
                        v-if="round.bestOf === opt.value"
                        class="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </template>

              <Tooltip v-else-if="!previewMode && canUpdateBestOf && isSuspended">
                <TooltipTrigger as-child>
                  <Badge
                    variant="secondary"
                    class="shrink-0 cursor-default rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
                  >
                    {{ bestOfShort(round.bestOf) }}
                  </Badge>
                </TooltipTrigger>
                <TooltipContent side="top">
                  این برگزارکننده در حالت تعلیق قرار دارد.
                </TooltipContent>
              </Tooltip>

              <Badge
                v-else
                variant="secondary"
                class="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold"
              >
                {{ bestOfShort(round.bestOf) }}
              </Badge>
            </div>

            <!-- Series Slots -->
            <div class="flex flex-1 flex-col justify-around">
              <div
                v-for="cell in roundCells(round)"
                :key="`${round.roundNumber}-${cell.slot}`"
                class="relative flex flex-1 items-center py-2"
              >
                <BracketSeriesCard
                  v-if="cell.series"
                  :series="cell.series"
                  :preview-mode="previewMode"
                  :can-open-games="canOpenGames"
                  @open-games="emit('open-games', $event)"
                />
                <div
                  v-else
                  class="flex h-[124px] w-[264px] min-w-[264px] shrink-0 items-center justify-center rounded-2xl border border-dashed border-border/70 bg-muted/20 text-[11px] text-muted-foreground"
                >
                  استراحت (Bye)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<style scoped>
.bracket-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.45) transparent;
}

.bracket-scroll::-webkit-scrollbar {
  width: 5px;
  height: 5px;
}

.bracket-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.bracket-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.45);
  border-radius: 9999px;
}

.bracket-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.75);
}

.bracket-scroll::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
