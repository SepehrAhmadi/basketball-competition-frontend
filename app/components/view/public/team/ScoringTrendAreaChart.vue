<template>
  <Card v-if="chartData.length >= 2" class="w-full shadow-xs! rounded-4xl py-4 gap-0">
    <CardContent class="px-4 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-1.5 text-gray-700 dark:text-gray-200">
          <icon-chart class="size-3.75" />
          <span class="text-[11px] font-semibold">روند امتیاز زده و خورده</span>
        </div>

        <div class="flex items-center gap-3 text-[9px] text-gray-500 dark:text-gray-400">
          <span class="inline-flex items-center gap-1">
            <span class="size-2 rounded-full bg-chart-2" aria-hidden="true" />
            امتیاز تیم
          </span>
          <span class="inline-flex items-center gap-1">
            <span class="size-2 rounded-full bg-chart-1" aria-hidden="true" />
            امتیاز حریف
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
                :y="allowedAccessor"
                :color="`url(#${allowedGradId})`"
                :line="true"
                line-color="var(--color-allowed)"
                :line-width="2"
                :curve-type="CurveType.MonotoneX"
              />
              <VisArea
                :x="xAccessor"
                :y="scoredAccessor"
                :color="`url(#${scoredGradId})`"
                :line="true"
                line-color="var(--color-scored)"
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
                :num-ticks="Math.min(chartData.length, 5)"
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
                color="var(--color-scored)"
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
import type { CrossLeagueGameItem } from "~/store/schedule/state";

interface ScoringDatum {
  idx: number;
  shortLabel: string;
  fullLabel: string;
  scored: number;
  allowed: number;
}

const props = defineProps<{
  teamId: number;
  games: CrossLeagueGameItem[];
}>();

const uid = useId().replace(/:/g, "");
const scoredGradId = computed(() => `team-scored-grad-${uid}`);
const allowedGradId = computed(() => `team-allowed-grad-${uid}`);

const svgDefs = computed(
  () => `<linearGradient id="${scoredGradId.value}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="5%" stop-color="var(--color-scored)" stop-opacity="0.34" />
    <stop offset="95%" stop-color="var(--color-scored)" stop-opacity="0.02" />
  </linearGradient>
  <linearGradient id="${allowedGradId.value}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="5%" stop-color="var(--color-allowed)" stop-opacity="0.28" />
    <stop offset="95%" stop-color="var(--color-allowed)" stop-opacity="0.02" />
  </linearGradient>`,
);

const chartConfig: ChartConfig = {
  scored: { label: "امتیاز تیم", color: "var(--chart-2)" },
  allowed: { label: "امتیاز حریف", color: "var(--chart-1)" },
};

const chartData = computed<ScoringDatum[]>(() => {
  const finished = props.games
    .filter(
      (g) =>
        g.status === "FINISHED" &&
        g.homeScore !== null &&
        g.awayScore !== null,
    )
    .slice(0, 8)
    .reverse();

  return finished.map((g, idx) => {
    const isHome = Number(g.homeTeam?.team?.id) === Number(props.teamId);
    const scored = Number(isHome ? g.homeScore : g.awayScore);
    const allowed = Number(isHome ? g.awayScore : g.homeScore);
    const oppName =
      (isHome ? g.awayTeam?.team?.name : g.homeTeam?.team?.name) ?? "حریف";
    return {
      idx,
      shortLabel: `#${idx + 1}`,
      fullLabel: `مقابل ${oppName}${g.scheduledDate ? ` (${g.scheduledDate})` : ""}`,
      scored,
      allowed,
    };
  });
});

const xAccessor = (d: ScoringDatum) => d.idx;
const scoredAccessor = (d: ScoringDatum) => d.scored;
const allowedAccessor = (d: ScoringDatum) => d.allowed;

const formatXTick = (val: number) => {
  const item = chartData.value[Math.round(val)];
  return item ? item.shortLabel : "";
};

const tooltipTemplate = computed(() =>
  componentToString(chartConfig, ChartTooltipContent, {
    labelFormatter: (x: number | Date) => {
      const idx = typeof x === "number" ? Math.round(x) : 0;
      return chartData.value[idx]?.fullLabel ?? "";
    },
  }),
);
</script>
