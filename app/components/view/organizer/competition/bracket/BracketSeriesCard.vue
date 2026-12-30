<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  bestOfShort,
  organizerSeriesStatusBadgeClass,
  organizerSeriesStatusLabel,
} from "~/composables/organizer/competition/bracketPreview";
import type {
  BracketSeriesItem,
  BracketSeriesTeamSlot,
} from "~/store/organizer/brackets/state";

const props = withDefaults(
  defineProps<{
    series: BracketSeriesItem;
    previewMode?: boolean;
    canOpenGames?: boolean;
  }>(),
  {
    previewMode: false,
    canOpenGames: false,
  },
);

const emit = defineEmits<{
  (e: "open-games", series: BracketSeriesItem): void;
}>();

const isWinner = (slot: BracketSeriesTeamSlot) =>
  slot.leagueTeamId !== null &&
  props.series.winnerLeagueTeamId === slot.leagueTeamId;

const canManageSeriesGames = computed(
  () =>
    (props.series.teamA.leagueTeamId !== null &&
      props.series.teamB.leagueTeamId !== null) ||
    (props.series.gamesCount ?? 0) > 0,
);

const hasAnyLock = computed(() =>
  Boolean(
    props.series.addGameLock ||
      (props.series.teamA.swapLock &&
        props.series.teamA.leagueTeamId !== null) ||
      (props.series.teamB.swapLock && props.series.teamB.leagueTeamId !== null),
  ),
);
</script>

<template>
  <div
    class="flex w-[264px] min-w-[264px] shrink-0 flex-col gap-2 rounded-2xl border bg-card p-3 shadow-xs! transition-shadow hover:shadow-sm!"
    :class="
      series.status === 'FINISHED'
        ? 'border-emerald-400/70 dark:border-emerald-500/50'
        : 'border-border/70'
    "
    dir="rtl"
  >
    <!-- Header -->
    <div class="flex items-center justify-between gap-1.5">
      <div class="flex min-w-0 flex-wrap items-center gap-1">
        <span class="text-[11px] font-bold text-muted-foreground">
          بازی {{ series.slot }}
        </span>
        <Badge
          variant="secondary"
          class="rounded-full px-1.5 py-0 text-[9.5px] font-semibold"
        >
          {{ bestOfShort(series.bestOf) }}
        </Badge>
        <Badge
          variant="outline"
          class="rounded-full px-1.5 py-0 text-[9.5px] font-semibold"
          :class="organizerSeriesStatusBadgeClass(series.status)"
        >
          {{ organizerSeriesStatusLabel(series.status) }}
        </Badge>
      </div>

      <!-- Actions (live mode only) -->
      <div v-if="!previewMode" class="flex shrink-0 items-center gap-1">
        <!-- Info / Locks DropdownMenu -->
        <DropdownMenu dir="rtl">
          <DropdownMenuTrigger as-child>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              class="relative size-7 cursor-pointer rounded-full"
              aria-label="اطلاعات سری"
            >
              <icon-info-circle
                class="size-3.5"
                :class="
                  hasAnyLock ? 'text-amber-600 dark:text-amber-400' : ''
                "
                aria-hidden="true"
              />
              <span
                v-if="hasAnyLock"
                class="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-amber-500"
                aria-hidden="true"
              />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            dir="rtl"
            class="flex max-w-72 min-w-56 flex-col gap-1 rounded-2xl p-2 text-[11px]"
          >
            <DropdownMenuLabel
              class="px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground"
            >
              جزئیات و محدودیت‌های سری
            </DropdownMenuLabel>

            <DropdownMenuItem
              class="pointer-events-none gap-2 rounded-lg px-1.5 py-1 text-[11px] focus:bg-transparent"
            >
              <span
                class="size-2 shrink-0 rounded-full bg-muted-foreground/50"
              />
              <span>
                تعداد بازی ثبت‌شده: {{ series.gamesCount }} از
                {{ series.bestOf }}
              </span>
            </DropdownMenuItem>

            <DropdownMenuItem
              v-if="series.addGameLock"
              class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
            >
              <span
                class="mt-1.5 size-2 shrink-0 rounded-full bg-amber-500"
              />
              <span>{{ series.addGameLock.message }}</span>
            </DropdownMenuItem>

            <DropdownMenuItem
              v-if="series.teamA.swapLock && series.teamA.leagueTeamId !== null"
              class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
            >
              <span class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" />
              <span>
                جابه‌جایی {{ series.teamA.team?.name }}:
                {{ series.teamA.swapLock.message }}
              </span>
            </DropdownMenuItem>

            <DropdownMenuItem
              v-if="series.teamB.swapLock && series.teamB.leagueTeamId !== null"
              class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
            >
              <span class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" />
              <span>
                جابه‌جایی {{ series.teamB.team?.name }}:
                {{ series.teamB.swapLock.message }}
              </span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <!-- Open Series Games Sheet -->
        <Tooltip v-if="canOpenGames">
          <TooltipTrigger as-child>
            <span class="inline-flex">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-7 rounded-full"
                :class="
                  canManageSeriesGames
                    ? 'cursor-pointer'
                    : 'cursor-not-allowed opacity-50'
                "
                :disabled="!canManageSeriesGames"
                aria-label="مدیریت بازی‌های این سری"
                @click="canManageSeriesGames && emit('open-games', series)"
              >
                <icon-list class="size-3.5" aria-hidden="true" />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent side="top">
            {{
              canManageSeriesGames
                ? "مدیریت بازی‌های این سری"
                : "ابتدا هر دو تیم این سری باید مشخص شوند"
            }}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>

    <!-- Teams -->
    <div class="flex flex-col gap-1.5">
      <!-- Team A -->
      <div
        class="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5"
        :class="
          isWinner(series.teamA)
            ? 'border-emerald-300/80 bg-emerald-50/80 font-bold dark:border-emerald-800/60 dark:bg-emerald-950/40'
            : 'border-border/50 bg-muted/40'
        "
      >
        <div class="flex min-w-0 flex-1 items-center gap-1.5">
          <span
            v-if="series.teamA.seed != null"
            class="shrink-0 rounded-md bg-background px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground"
          >
            #{{ series.teamA.seed }}
          </span>
          <span
            class="truncate text-xs"
            :class="
              series.teamA.team
                ? 'text-foreground'
                : 'text-[11px] font-normal text-muted-foreground italic'
            "
          >
            {{ series.teamA.team?.name ?? "برنده‌ی سری قبل" }}
          </span>
          <Badge
            v-if="series.teamA.isBye"
            variant="outline"
            class="shrink-0 rounded-full border-sky-200/80 bg-sky-50/80 px-1.5 py-0 text-[9px] font-semibold text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300"
          >
            Bye
          </Badge>
          <Badge
            v-if="series.teamA.teamStatus === 'DELETED'"
            variant="outline"
            class="shrink-0 rounded-full border-destructive/40 bg-destructive/10 px-1.5 py-0 text-[9px] text-destructive"
          >
            حذف‌شده
          </Badge>
        </div>
        <span
          class="min-w-6 shrink-0 rounded-lg px-1.5 py-0.5 text-center text-xs font-bold"
          :class="
            isWinner(series.teamA)
              ? 'bg-emerald-600 text-white'
              : 'bg-background text-foreground/80'
          "
        >
          {{ series.winsA }}
        </span>
      </div>

      <!-- Team B -->
      <div
        class="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5"
        :class="
          isWinner(series.teamB)
            ? 'border-emerald-300/80 bg-emerald-50/80 font-bold dark:border-emerald-800/60 dark:bg-emerald-950/40'
            : 'border-border/50 bg-muted/40'
        "
      >
        <div class="flex min-w-0 flex-1 items-center gap-1.5">
          <span
            v-if="series.teamB.seed != null"
            class="shrink-0 rounded-md bg-background px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground"
          >
            #{{ series.teamB.seed }}
          </span>
          <span
            class="truncate text-xs"
            :class="
              series.teamB.team
                ? 'text-foreground'
                : 'text-[11px] font-normal text-muted-foreground italic'
            "
          >
            {{ series.teamB.team?.name ?? "برنده‌ی سری قبل" }}
          </span>
          <Badge
            v-if="series.teamB.isBye"
            variant="outline"
            class="shrink-0 rounded-full border-sky-200/80 bg-sky-50/80 px-1.5 py-0 text-[9px] font-semibold text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300"
          >
            Bye
          </Badge>
          <Badge
            v-if="series.teamB.teamStatus === 'DELETED'"
            variant="outline"
            class="shrink-0 rounded-full border-destructive/40 bg-destructive/10 px-1.5 py-0 text-[9px] text-destructive"
          >
            حذف‌شده
          </Badge>
        </div>
        <span
          class="min-w-6 shrink-0 rounded-lg px-1.5 py-0.5 text-center text-xs font-bold"
          :class="
            isWinner(series.teamB)
              ? 'bg-emerald-600 text-white'
              : 'bg-background text-foreground/80'
          "
        >
          {{ series.winsB }}
        </span>
      </div>
    </div>
  </div>
</template>
