<script setup lang="ts">
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { OrganizerScoresheetData } from "~/store/organizer/scoresheet/state";

const props = withDefaults(
  defineProps<{
    scoresheet: OrganizerScoresheetData;
    mode: "live" | "manual";
    canEdit: boolean;
    canLiveEdit: boolean;
    canSaveManual: boolean;
    mutating: boolean;
    refreshing?: boolean;
    canUndo: boolean;
    finishDisabled: boolean;
    finishTooltip: string;
  }>(),
  {
    refreshing: false,
  },
);

const emit = defineEmits<{
  (e: "update:mode", value: "live" | "manual"): void;
  (e: "change-period", period: number): void;
  (e: "undo"): void;
  (e: "open-finish"): void;
  (e: "save-manual"): void;
  (e: "refresh"): void;
  (e: "back"): void;
}>();

const game = computed(() => props.scoresheet.game);

const modeToggleLabel = computed(() => {
  if (props.mode === "live") {
    return game.value.status === "LIVE" ? "جدول آمار بازی" : "جدول آمار دستی";
  }
  return game.value.status === "LIVE"
    ? "بازگشت به اسکورشیت زنده"
    : "نمای رویدادها";
});

const currentPeriod = computed<number>(() => game.value.currentPeriod ?? 1);

const periodLabel = (p: number) => (p <= 4 ? `Q${p}` : `OT${p - 4}`);

const periodOptions = computed(() => {
  const maxQ = Math.max(
    4,
    currentPeriod.value,
    ...(props.scoresheet.quarterScores ?? []).map((q) => q.period),
  );
  const list: number[] = [];
  for (let i = 1; i <= maxQ; i++) list.push(i);
  return list;
});

const nextOtPeriod = computed(() => {
  const last = periodOptions.value[periodOptions.value.length - 1] ?? 4;
  return last >= 4 ? last + 1 : 5;
});

const homeFouls = computed<number | null>(
  () => props.scoresheet.teamStats?.home?.currentPeriodFouls ?? null,
);
const awayFouls = computed<number | null>(
  () => props.scoresheet.teamStats?.away?.currentPeriodFouls ?? null,
);
</script>

<template>
  <div class="flex flex-col gap-2">
    <!-- Row 1: Action Toolbar -->
    <div
      class="flex flex-wrap items-center justify-between gap-2 rounded-3xl border border-border/70 bg-card px-3 py-2 shadow-xs!"
    >
      <!-- Right (RTL start): Actions -->
      <div class="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          class="h-8.5 cursor-pointer gap-1.5 rounded-full px-3.5 text-xs"
          @click="emit('update:mode', mode === 'live' ? 'manual' : 'live')"
        >
          <icon-clipboard class="size-3.5" aria-hidden="true" />
          <span>{{ modeToggleLabel }}</span>
        </Button>

        <Button
          v-if="mode === 'live' && canLiveEdit"
          type="button"
          variant="outline"
          size="sm"
          :disabled="!canUndo || mutating"
          class="h-8.5 gap-1.5 rounded-full px-3.5 text-xs disabled:cursor-not-allowed"
          :class="canUndo && !mutating ? 'cursor-pointer' : 'opacity-55'"
          @click="emit('undo')"
        >
          <icon-refresh class="size-3.5" aria-hidden="true" />
          <span>واگرد</span>
        </Button>

        <Tooltip
          v-if="game.status === 'LIVE' && canEdit"
          :disabled="!finishTooltip"
        >
          <TooltipTrigger as-child>
            <span class="inline-flex">
              <Button
                type="button"
                size="sm"
                :disabled="finishDisabled || mutating"
                class="h-8.5 gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
                :class="
                  finishDisabled || mutating ? 'opacity-55' : 'cursor-pointer'
                "
                @click="emit('open-finish')"
              >
                <icon-check-circle class="size-3.5" aria-hidden="true" />
                <span>پایان مسابقه</span>
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent v-if="finishTooltip" side="top">
            {{ finishTooltip }}
          </TooltipContent>
        </Tooltip>

        <Button
          v-if="canSaveManual"
          type="button"
          size="sm"
          :disabled="mutating"
          class="h-8.5 cursor-pointer gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
          @click="emit('save-manual')"
        >
          <Spinner v-if="mutating" class="size-3.5" />
          <icon-check v-else class="size-3.5" aria-hidden="true" />
          <span>ذخیره آمار بازیکنان</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="mutating || refreshing"
          class="h-8.5 cursor-pointer gap-1.5 rounded-full px-3.5 text-xs disabled:cursor-not-allowed"
          aria-label="بروزرسانی"
          @click="emit('refresh')"
        >
          <Spinner v-if="refreshing" class="size-3.5" />
          <icon-refresh v-else class="size-3.5" aria-hidden="true" />
          <span>بروزرسانی</span>
        </Button>
      </div>

      <!-- Left (RTL end): Back -->
      <Button
        type="button"
        variant="outline"
        size="sm"
        class="h-8.5 cursor-pointer gap-1.5 rounded-full px-3.5 text-xs"
        @click="emit('back')"
      >
        <icon-arrow-right class="size-3.5" aria-hidden="true" />
        <span>بازگشت</span>
      </Button>
    </div>

    <!-- Row 2: Live Scoreboard & Period Controls -->
    <div
      class="grid grid-cols-1 items-center gap-2.5 rounded-3xl border border-border/70 bg-card px-3 py-2.5 shadow-xs! sm:px-4 sm:py-3 md:grid-cols-12"
    >
      <!-- Right (RTL first col): Quarter Selector (top-right aligned) -->
      <div
        class="flex flex-wrap items-center justify-start gap-2 self-start md:col-span-3"
      >
        <span class="text-[11px] font-medium text-muted-foreground">
          کوارتر:
        </span>
        <div
          class="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border/70 bg-muted/40 p-1"
        >
          <Button
            v-for="p in periodOptions"
            :key="p"
            type="button"
            size="sm"
            :variant="currentPeriod === p ? 'default' : 'ghost'"
            :disabled="mode !== 'live' || !canLiveEdit || mutating"
            class="h-7 min-w-8 rounded-xl px-2 text-[11px] font-semibold tabular-nums disabled:cursor-not-allowed"
            :class="
              currentPeriod === p
                ? 'bg-primary text-white shadow-xs hover:bg-primary/90'
                : 'text-muted-foreground hover:text-foreground'
            "
            @click="emit('change-period', p)"
          >
            {{ periodLabel(p) }}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            :disabled="
              mode !== 'live' || !canLiveEdit || mutating || nextOtPeriod > 20
            "
            class="h-7 rounded-xl px-2 text-[11px] font-semibold text-muted-foreground hover:text-foreground disabled:cursor-not-allowed"
            @click="emit('change-period', nextOtPeriod)"
          >
            +OT
          </Button>
        </div>
      </div>

      <!-- Center: Teams (with Team Fouls Lights) & Score -->
      <div
        class="flex w-full items-center justify-center gap-3 sm:gap-6 md:col-span-6"
      >
        <!-- Home Team -->
        <div class="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
          <div
            class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40 sm:size-11"
          >
            <img
              v-if="game.homeTeam.team.logoUrl"
              :src="game.homeTeam.team.logoUrl"
              :alt="`لوگوی ${game.homeTeam.team.name}`"
              class="h-full w-full object-cover"
            />
            <icon-users
              v-else
              class="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <span class="text-xs font-bold leading-4 text-foreground sm:text-sm">
            {{ game.homeTeam.team.name }}
          </span>
          <span
            v-if="game.homeTeam.organization?.name"
            class="text-[11px] leading-3.5 text-muted-foreground"
          >
            {{ game.homeTeam.organization.name }}
          </span>

          <!-- Home Team Fouls Lights -->
          <Tooltip>
            <TooltipTrigger as-child>
              <div
                class="mt-0.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-border/60 bg-muted/35 px-2 py-0.5"
              >
                <span class="text-[10px] font-medium text-muted-foreground">
                  خطای تیمی
                </span>
                <span class="inline-flex items-center gap-1">
                  <span
                    v-for="dot in 5"
                    :key="dot"
                    class="size-2 rounded-full transition-colors"
                    :class="
                      dot <= (homeFouls ?? 0)
                        ? (homeFouls ?? 0) >= 5
                          ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.55)]'
                          : 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.45)]'
                        : 'bg-muted-foreground/25'
                    "
                  />
                </span>
                <span
                  v-if="(homeFouls ?? 0) >= 5"
                  class="text-[10px] font-bold text-red-600 dark:text-red-400"
                >
                  جریمه
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {{ homeFouls ?? 0 }} از ۵ خطای تیمی در این کوارتر
            </TooltipContent>
          </Tooltip>
        </div>

        <!-- Score Boxes -->
        <div class="flex shrink-0 items-center gap-2">
          <div
            class="flex min-w-12 items-center justify-center rounded-2xl border border-border/70 bg-muted/50 px-3 py-1 text-xl font-extrabold text-foreground tabular-nums sm:text-2xl"
          >
            {{ game.homeScore ?? 0 }}
          </div>
          <span class="text-base font-bold text-muted-foreground">:</span>
          <div
            class="flex min-w-12 items-center justify-center rounded-2xl border border-border/70 bg-muted/50 px-3 py-1 text-xl font-extrabold text-foreground tabular-nums sm:text-2xl"
          >
            {{ game.awayScore ?? 0 }}
          </div>
        </div>

        <!-- Away Team -->
        <div class="flex min-w-0 flex-1 flex-col items-center gap-1 text-center">
          <div
            class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40 sm:size-11"
          >
            <img
              v-if="game.awayTeam.team.logoUrl"
              :src="game.awayTeam.team.logoUrl"
              :alt="`لوگوی ${game.awayTeam.team.name}`"
              class="h-full w-full object-cover"
            />
            <icon-users
              v-else
              class="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <span class="text-xs font-bold leading-4 text-foreground sm:text-sm">
            {{ game.awayTeam.team.name }}
          </span>
          <span
            v-if="game.awayTeam.organization?.name"
            class="text-[11px] leading-3.5 text-muted-foreground"
          >
            {{ game.awayTeam.organization.name }}
          </span>

          <!-- Away Team Fouls Lights -->
          <Tooltip>
            <TooltipTrigger as-child>
              <div
                class="mt-0.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-border/60 bg-muted/35 px-2 py-0.5"
              >
                <span class="text-[10px] font-medium text-muted-foreground">
                  خطای تیمی
                </span>
                <span class="inline-flex items-center gap-1">
                  <span
                    v-for="dot in 5"
                    :key="dot"
                    class="size-2 rounded-full transition-colors"
                    :class="
                      dot <= (awayFouls ?? 0)
                        ? (awayFouls ?? 0) >= 5
                          ? 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.55)]'
                          : 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.45)]'
                        : 'bg-muted-foreground/25'
                    "
                  />
                </span>
                <span
                  v-if="(awayFouls ?? 0) >= 5"
                  class="text-[10px] font-bold text-red-600 dark:text-red-400"
                >
                  جریمه
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {{ awayFouls ?? 0 }} از ۵ خطای تیمی در این کوارتر
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <!-- Left (RTL last col): Spacer to keep center scoreboard balanced -->
      <div class="hidden md:col-span-3 md:block" aria-hidden="true" />
    </div>
  </div>
</template>
