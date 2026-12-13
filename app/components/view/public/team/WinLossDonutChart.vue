<template>
  <Card v-if="summary.gamesPlayed > 0" class="w-full shadow-xs! rounded-4xl py-4 gap-0">
    <CardContent class="px-4 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 text-gray-700 dark:text-gray-200">
          <icon-chart class="size-3.75" />
          <span class="text-[11px] font-semibold">تراز برد و باخت</span>
        </div>
        <span class="text-[10px] text-gray-500 dark:text-gray-400 tabular-nums">
          {{ summary.gamesPlayed }} بازی
        </span>
      </div>

      <div class="flex items-center justify-between gap-4">
        <ClientOnly>
          <div dir="ltr" class="relative w-32 h-32 shrink-0">
            <ChartContainer
              :config="chartConfig"
              class="w-32 h-32 aspect-square"
            >
              <VisSingleContainer :data="svgSlices">
                <VisDonut
                  :value="valueAccessor"
                  :color="colorAccessor"
                  :arc-width="16"
                  :corner-radius="4"
                  :pad-angle="0.04"
                />
                <ChartTooltip :triggers="tooltipTriggers" />
              </VisSingleContainer>
            </ChartContainer>

            <div
              class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
            >
              <span class="text-sm font-bold tabular-nums leading-tight">
                {{ summary.winPct !== null ? `${summary.winPct}%` : "—" }}
              </span>
              <span class="text-[8px] text-gray-500 dark:text-gray-400">
                درصد برد
              </span>
            </div>
          </div>
        </ClientOnly>

        <div class="flex-1 min-w-0 flex flex-col gap-2">
          <div
            v-for="slice in slices"
            :key="slice.key"
            class="flex items-center justify-between gap-2 text-[11px]"
          >
            <div class="flex items-center gap-1.5 min-w-0">
              <span
                :class="cn('size-2.5 rounded-full shrink-0', slice.dotClass)"
                aria-hidden="true"
              />
              <span class="text-gray-600 dark:text-gray-300 truncate">
                {{ slice.label }}
              </span>
            </div>
            <span class="font-bold tabular-nums shrink-0">
              {{ slice.value }}
            </span>
          </div>

          <div
            class="pt-1.5 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 text-[11px]"
          >
            <span class="text-gray-500 dark:text-gray-400">تفاضل میانگین</span>
            <span dir="ltr" class="font-bold tabular-nums">
              {{
                summary.pointDiff > 0
                  ? `+${summary.pointDiff}`
                  : String(summary.pointDiff)
              }}
            </span>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { Donut } from "@unovis/ts";
import { VisDonut, VisSingleContainer } from "@unovis/vue";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  componentToString,
} from "@/components/ui/chart";
import { cn } from "~/lib/utils";
import type { TeamAggregateStats } from "~/store/publicProfile/state";

interface SliceDatum {
  key: "wins" | "losses";
  label: string;
  value: number;
  fill: string;
  dotClass: string;
  wins?: number;
  losses?: number;
}

const props = defineProps<{
  summary: TeamAggregateStats;
}>();

const chartConfig: ChartConfig = {
  wins: { label: "برد", color: "var(--chart-2)" },
  losses: { label: "باخت", color: "var(--chart-1)" },
};

const slices = computed<SliceDatum[]>(() => [
  {
    key: "wins",
    label: "برد",
    value: props.summary.wins,
    wins: props.summary.wins,
    fill: "var(--chart-2)",
    dotClass: "bg-chart-2",
  },
  {
    key: "losses",
    label: "باخت",
    value: props.summary.losses,
    losses: props.summary.losses,
    fill: "var(--chart-1)",
    dotClass: "bg-chart-1",
  },
]);

const svgSlices = computed(() => slices.value.filter((s) => s.value > 0));

const valueAccessor = (d: SliceDatum) => d.value;
const colorAccessor = (d: SliceDatum) => d.fill;

const tooltipTriggers = computed(() => ({
  [Donut.selectors.segment]: componentToString(
    chartConfig,
    ChartTooltipContent,
    { hideLabel: true },
  ),
}));
</script>
