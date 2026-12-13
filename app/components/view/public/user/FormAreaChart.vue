<template>
  <Card v-if="chartData.length >= 2" class="w-full shadow-xs! rounded-4xl py-4 gap-0">
    <CardContent class="px-4 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 text-gray-700 dark:text-gray-200">
          <icon-chart class="size-3.75" />
          <span class="text-[11px] font-semibold">روند بازی‌های اخیر</span>
        </div>

        <div class="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <button
            v-for="m in metricOptions"
            :key="m.key"
            type="button"
            :aria-pressed="selectedMetric === m.key"
            :class="
              cn(
                'shrink-0 rounded-full px-2.5 py-1 text-[9px] transition-colors cursor-pointer',
                selectedMetric === m.key
                  ? 'bg-primary text-white font-semibold'
                  : 'bg-muted text-gray-600 dark:text-gray-300',
              )
            "
            @click="selectedMetric = m.key"
          >
            {{ m.label }}
          </button>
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
                :y="yAccessor"
                :color="`url(#${gradientId})`"
                :line="true"
                line-color="var(--color-value)"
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
                color="var(--color-value)"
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
import { cn } from "~/lib/utils";
import type { PlayerGameLogItem } from "~/store/publicProfile/state";

type MetricKey = "points" | "eff" | "trb" | "ast";

interface FormDatum {
  idx: number;
  shortLabel: string;
  fullLabel: string;
  value: number;
}

const props = defineProps<{
  gameLog: PlayerGameLogItem[];
}>();

const metricOptions: Array<{ key: MetricKey; label: string }> = [
  { key: "points", label: "امتیاز" },
  { key: "eff", label: "کارایی" },
  { key: "trb", label: "ریباند" },
  { key: "ast", label: "پاس" },
];

const selectedMetric = ref<MetricKey>("points");
const uid = useId().replace(/:/g, "");
const gradientId = computed(() => `player-form-grad-${uid}`);

const svgDefs = computed(
  () => `<linearGradient id="${gradientId.value}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="5%" stop-color="var(--color-value)" stop-opacity="0.38" />
    <stop offset="95%" stop-color="var(--color-value)" stop-opacity="0.02" />
  </linearGradient>`,
);

const activeMetricLabel = computed(
  () =>
    metricOptions.find((m) => m.key === selectedMetric.value)?.label ?? "امتیاز",
);

const chartConfig = computed<ChartConfig>(() => ({
  value: {
    label: activeMetricLabel.value,
    color: "var(--chart-1)",
  },
}));

const chartData = computed<FormDatum[]>(() => {
  const recent = props.gameLog.slice(0, 10).reverse();
  return recent.map((item, idx) => ({
    idx,
    shortLabel: `#${idx + 1}`,
    fullLabel: `${item.opponent.name}${item.scheduledDate ? ` (${item.scheduledDate})` : ""}`,
    value: item.stats[selectedMetric.value],
  }));
});

const xAccessor = (d: FormDatum) => d.idx;
const yAccessor = (d: FormDatum) => d.value;

const formatXTick = (val: number) => {
  const item = chartData.value[Math.round(val)];
  return item ? item.shortLabel : "";
};

const tooltipTemplate = computed(() =>
  componentToString(chartConfig.value, ChartTooltipContent, {
    labelFormatter: (x: number | Date) => {
      const idx = typeof x === "number" ? Math.round(x) : 0;
      return chartData.value[idx]?.fullLabel ?? "";
    },
  }),
);
</script>
