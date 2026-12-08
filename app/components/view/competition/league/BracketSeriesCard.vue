<template>
  <button
    type="button"
    :aria-label="cardAriaLabel"
    :class="
      cn(
        'w-full text-right rounded-3xl bg-card border border-gray-200 dark:border-gray-700 p-3.5 transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 hover:shadow-glow-primary cursor-pointer',
      )
    "
    @click="emit('select', series)"
  >
    <!-- Header -->
    <div class="flex items-center justify-between gap-2 mb-2.5">
      <div class="flex items-center gap-1.5">
        <span class="text-[11px] text-gray-500 dark:text-gray-400">
          بازی {{ series.slot }}
        </span>
        <span
          class="text-[9px] font-semibold rounded-full px-1.5 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300"
        >
          {{ bestOfShort(series.bestOf) }}
        </span>
      </div>
      <span
        :class="
          cn(
            'inline-flex items-center gap-1 text-[9px] font-semibold rounded-full px-2 py-0.5 shrink-0',
            seriesStatusClass(series.status),
          )
        "
      >
        <span
          v-if="series.status === 'IN_PROGRESS'"
          class="size-1.5 rounded-full bg-sport-accent animate-pulse"
          aria-hidden="true"
        />
        {{ seriesStatusLabel(series.status) }}
      </span>
    </div>

    <!-- Teams -->
    <div class="flex flex-col divide-y divide-gray-100 dark:divide-gray-800">
      <div
        v-for="side in sides"
        :key="side.key"
        class="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
      >
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div
            class="shrink-0 w-6 h-6 rounded-full border border-gray-300 bg-primary flex items-center justify-center overflow-hidden"
          >
            <img
              v-if="side.slot?.team?.logoUrl"
              :src="side.slot.team.logoUrl"
              :alt="side.slot.team.name"
              class="w-full h-full object-cover"
            />
            <img
              v-else
              :src="teamLogo"
              alt="لوگوی تیم"
              class="w-full h-full object-cover p-0.5"
            />
          </div>

          <span
            v-if="side.slot?.seed != null"
            class="text-[10px] text-gray-400 dark:text-gray-500 shrink-0"
          >
            #{{ side.slot.seed }}
          </span>

          <span
            :class="
              cn(
                'text-[12px] truncate',
                side.isWinner && 'font-bold',
                !side.slot?.team && 'text-gray-400 dark:text-gray-500',
              )
            "
          >
            {{
              side.slot?.team?.name ??
              (side.slot?.isBye ? "استراحت" : "تعیین نشده")
            }}
          </span>
        </div>

        <span
          :class="
            cn(
              'min-w-6 text-center text-[12px] font-semibold rounded-md px-1.5 py-0.5 shrink-0',
              side.isWinner
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
            )
          "
        >
          {{ side.wins }}
        </span>
      </div>
    </div>
  </button>
</template>

<script setup lang="ts">
import { cn } from "@/lib/utils";
import {
  bestOfShort,
  seriesStatusClass,
  seriesStatusLabel,
} from "~/utils/bracket";
import teamLogo from "~/assets/img/icon/team.png";

const props = defineProps<{
  series: any;
}>();

const emit = defineEmits<{
  (e: "select", series: any): void;
}>();

const isWinner = (slot: any): boolean =>
  props.series.winnerLeagueTeamId != null &&
  slot?.leagueTeamId != null &&
  Number(props.series.winnerLeagueTeamId) === Number(slot.leagueTeamId);

const sides = computed(() => [
  {
    key: "A",
    slot: props.series.teamA,
    wins: props.series.winsA ?? 0,
    isWinner: isWinner(props.series.teamA),
  },
  {
    key: "B",
    slot: props.series.teamB,
    wins: props.series.winsB ?? 0,
    isWinner: isWinner(props.series.teamB),
  },
]);

const cardAriaLabel = computed(() => {
  const nameA = props.series.teamA?.team?.name ?? "تعیین نشده";
  const nameB = props.series.teamB?.team?.name ?? "تعیین نشده";
  return `جزئیات سری ${nameA} و ${nameB}`;
});
</script>
