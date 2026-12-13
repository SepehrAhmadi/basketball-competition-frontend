<template>
  <Card v-if="chartData.length >= 2" class="w-full shadow-xs! rounded-4xl py-5 gap-3">
    <CardContent class="px-4 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-1.5">
          <IconChart class="w-4 h-4" />
          <h2 class="text-[13px] font-semibold">روند تجمعی امتیاز بازی</h2>
        </div>

        <div class="flex items-center gap-3 text-[9px] text-gray-500 dark:text-gray-400">
          <span class="inline-flex items-center gap-1 max-w-28 truncate">
            <span class="size-2 rounded-full bg-chart-2 shrink-0" aria-hidden="true" />
            <span class="truncate">{{ homeName }}</span>
          </span>
          <span class="inline-flex items-center gap-1 max-w-28 truncate">
            <span class="size-2 rounded-full bg-chart-1 shrink-0" aria-hidden="true" />
            <span class="truncate">{{ awayName }}</span>
          </span>
        </div>
      </div>

      <ClientOnly>
        <div dir="ltr" class="w-full">
          <ChartContainer
            :config="chartConfig"
            class="h-44 w-full aspect-auto"
            cursor
          >
            <VisXYContainer
              :data="chartData"
              :svg-defs="svgDefs"
              :margin="{ top: 10, right: 12, bottom: 20, left: 26 }"
            >
              <VisArea
                :x="xAccessor"
                :y="awayAccessor"
                :color="`url(#${awayGradId})`"
                :line="true"
                line-color="var(--color-away)"
                :line-width="2"
                :curve-type="CurveType.MonotoneX"
              />
              <VisArea
                :x="xAccessor"
                :y="homeAccessor"
                :color="`url(#${homeGradId})`"
                :line="true"
                line-color="var(--color-home)"
                :line-width="2"
                :curve-type="CurveType.MonotoneX"
              />
              <VisAxis
                type="x"
                :x="xAccessor"
                :tick-format="formatXTick"
                :grid-line="false"
                :domain-line="false"
                :tick-line="false"
                :num-ticks="chartData.length"
              />
              <VisAxis
                type="y"
                :grid-line="true"
                :domain-line="false"
                :tick-line="false"
                :num-ticks="4"
              />
              <ChartTooltip />
              <ChartCrosshair
                :template="tooltipTemplate"
                color="var(--color-home)"
              />
            </VisXYContainer>
          </ChartContainer>
        </div>
      </ClientOnly>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { CurveType } from "@unovis/ts";
import { VisArea, VisAxis, VisXYContainer } from "@unovis/vue";
import {
  type ChartConfig,
  ChartContainer,
  ChartCrosshair,
  ChartTooltip,
  ChartTooltipContent,
  componentToString,
} from "@/components/ui/chart";
import IconChart from "~/components/icon/chart.vue";
import type { QuarterScoreRow } from "./MatchOverviewTab.vue";

interface QuarterTrendDatum {
  idx: number;
  label: string;
  home: number;
  away: number;
}

const props = defineProps<{
  quarterScores: QuarterScoreRow[];
  homeName: string;
  awayName: string;
}>();

const uid = useId().replace(/:/g, "");
const homeGradId = computed(() => `match-home-grad-${uid}`);
const awayGradId = computed(() => `match-away-grad-${uid}`);

const svgDefs = computed(
  () => `<linearGradient id="${homeGradId.value}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="5%" stop-color="var(--color-home)" stop-opacity="0.34" />
    <stop offset="95%" stop-color="var(--color-home)" stop-opacity="0.02" />
  </linearGradient>
  <linearGradient id="${awayGradId.value}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="5%" stop-color="var(--color-away)" stop-opacity="0.28" />
    <stop offset="95%" stop-color="var(--color-away)" stop-opacity="0.02" />
  </linearGradient>`,
);

const chartConfig = computed<ChartConfig>(() => ({
  home: { label: props.homeName || "میزبان", color: "var(--chart-2)" },
  away: { label: props.awayName || "میهمان", color: "var(--chart-1)" },
}));

const chartData = computed<QuarterTrendDatum[]>(() => {
  let runningHome = 0;
  let runningAway = 0;
  return props.quarterScores.map((q, idx) => {
    runningHome += Number(q.homeScore ?? 0);
    runningAway += Number(q.awayScore ?? 0);
    return {
      idx,
      label: q.label,
      home: runningHome,
      away: runningAway,
    };
  });
});

const xAccessor = (d: QuarterTrendDatum) => d.idx;
const homeAccessor = (d: QuarterTrendDatum) => d.home;
const awayAccessor = (d: QuarterTrendDatum) => d.away;

const formatXTick = (val: number) => {
  const item = chartData.value[Math.round(val)];
  return item ? item.label : "";
};

const tooltipTemplate = computed(() =>
  componentToString(chartConfig.value, ChartTooltipContent, {
    labelFormatter: (x: number | Date) => {
      const idx = typeof x === "number" ? Math.round(x) : 0;
      const label = chartData.value[idx]?.label;
      return label ? `پایان ${label}` : "";
    },
  }),
);
</script>
