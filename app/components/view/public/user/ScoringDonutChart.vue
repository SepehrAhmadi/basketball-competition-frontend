<template>
  <Card v-if="totalPoints > 0" class="w-full shadow-xs! rounded-4xl py-4 gap-0">
    <CardContent class="px-4 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 text-gray-700 dark:text-gray-200">
          <icon-chart class="size-3.75" />
          <span class="text-[11px] font-semibold">ترکیب منبع امتیازات</span>
        </div>
        <span class="text-[10px] text-gray-500 dark:text-gray-400 tabular-nums">
          مجموع {{ totalPoints }} امتیاز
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
                {{ avgPoints }}
              </span>
              <span class="text-[8px] text-gray-500 dark:text-gray-400">
                امتیاز / بازی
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
            <div class="flex items-center gap-1.5 shrink-0 tabular-nums">
              <span class="font-bold">{{ slice.pct }}%</span>
              <span class="text-[9px] text-gray-500 dark:text-gray-400">
                ({{ slice.value }})
              </span>
            </div>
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
import type { DerivedStatTotals } from "~/store/publicProfile/state";

interface SliceDatum {
  key: "fg2" | "fg3" | "ft";
  label: string;
  value: number;
  pct: number;
  fill: string;
  dotClass: string;
  fg2?: number;
  fg3?: number;
  ft?: number;
}

const props = defineProps<{
  totals: DerivedStatTotals;
  avgPoints: number;
}>();

const fg2Points = computed(() => props.totals.fg2m * 2);
const fg3Points = computed(() => props.totals.fg3m * 3);
const ftPoints = computed(() => props.totals.ftm);
const totalPoints = computed(
  () => fg2Points.value + fg3Points.value + ftPoints.value,
);

const chartConfig: ChartConfig = {
  fg2: { label: "۲ امتیازی", color: "var(--chart-2)" },
  fg3: { label: "۳ امتیازی", color: "var(--chart-1)" },
  ft: { label: "پرتاب آزاد", color: "var(--chart-4)" },
};

const slices = computed<SliceDatum[]>(() => {
  const total = totalPoints.value;
  if (total <= 0) return [];
  const pct = (v: number) => Math.round((v / total) * 100);
  return [
    {
      key: "fg2",
      label: "۲ امتیازی",
      value: fg2Points.value,
      fg2: fg2Points.value,
      pct: pct(fg2Points.value),
      fill: "var(--chart-2)",
      dotClass: "bg-chart-2",
    },
    {
      key: "fg3",
      label: "۳ امتیازی",
      value: fg3Points.value,
      fg3: fg3Points.value,
      pct: pct(fg3Points.value),
      fill: "var(--chart-1)",
      dotClass: "bg-chart-1",
    },
    {
      key: "ft",
      label: "پرتاب آزاد",
      value: ftPoints.value,
      ft: ftPoints.value,
      pct: pct(ftPoints.value),
      fill: "var(--chart-4)",
      dotClass: "bg-chart-4",
    },
  ];
});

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
