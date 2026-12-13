<template>
  <Card
    role="button"
    tabindex="0"
    :aria-label="`مشاهده بازی ${game.homeTeam.name} مقابل ${game.awayTeam.name}`"
    :class="
      cn(
        'w-full shadow-xs! rounded-3xl py-3 gap-0 cursor-pointer transition hover:shadow-glow-primary',
        game.status === 'CANCELED' && 'opacity-60',
      )
    "
    @click="navigateToCrossLeagueGame(game)"
    @keydown.enter.prevent="navigateToCrossLeagueGame(game)"
  >
    <CardContent class="px-3.5 flex flex-col gap-2.5">
      <div
        class="flex justify-between items-center gap-2 text-[9px] text-gray-500 dark:text-gray-400"
      >
        <div class="flex items-center gap-1.5 min-w-0">
          <span class="font-medium text-gray-700 dark:text-gray-200 truncate">
            {{ game.league.seriesName }}
          </span>
          <span
            class="shrink-0 text-[8px] rounded-full px-1.5 py-0.5 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
          >
            {{ game.league.ageCategory.name }}
          </span>
        </div>

        <div class="flex items-center gap-1 shrink-0">
          <span
            v-if="game.status === 'LIVE'"
            :class="
              cn(
                'inline-flex items-center gap-1 text-[8px] font-semibold rounded-full px-2 py-0.5',
                getGameStatusClass(game.status),
              )
            "
          >
            <span
              class="size-1.5 rounded-full bg-sport-accent animate-pulse"
              aria-hidden="true"
            />
            زنده
            <template v-if="game.currentPeriod">
              · {{ getPeriodLabel(game.currentPeriod) }}
            </template>
          </span>
          <span v-else class="whitespace-nowrap">
            {{ game.scheduledDate ?? "تاریخ نامشخص" }}
            <template v-if="game.scheduledTime">
              · {{ game.scheduledTime }}
            </template>
          </span>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0 flex-1">
          <div
            class="shrink-0 w-7 h-7 rounded-full border border-gray-300 bg-primary overflow-hidden"
          >
            <img
              v-if="game.homeTeam.logoUrl"
              :src="game.homeTeam.logoUrl"
              :alt="game.homeTeam.name"
              class="object-cover w-full h-full rounded-full"
            />
            <img
              v-else
              :src="teamLogo"
              alt="لوگوی تیم"
              class="object-cover w-full h-full rounded-full p-1"
            />
          </div>
          <span
            :class="
              cn(
                'text-[10px] font-semibold truncate',
                game.winnerLeagueTeamId === game.homeTeam.leagueTeamId &&
                  'font-bold',
              )
            "
            :title="game.homeTeam.name"
          >
            {{ game.homeTeam.name }}
          </span>
        </div>

        <div class="shrink-0 flex items-center justify-center min-w-[68px]">
          <div v-if="hasGameScore(game)" class="flex items-center gap-1">
            <span
              :class="
                cn(
                  'min-w-7.5 text-center rounded-md px-1.5 py-0.5 text-[12px] font-bold',
                  getGameScoreClass(game, 'home'),
                )
              "
            >
              {{ game.homeScore }}
            </span>
            <span class="text-[9px] text-gray-400">-</span>
            <span
              :class="
                cn(
                  'min-w-7.5 text-center rounded-md px-1.5 py-0.5 text-[12px] font-bold',
                  getGameScoreClass(game, 'away'),
                )
              "
            >
              {{ game.awayScore }}
            </span>
          </div>
          <span
            v-else
            class="text-[11px] font-bold text-gray-600 dark:text-gray-300"
          >
            VS
          </span>
        </div>

        <div class="flex items-center justify-end gap-2 min-w-0 flex-1">
          <span
            :class="
              cn(
                'text-[10px] font-semibold truncate text-end',
                game.winnerLeagueTeamId === game.awayTeam.leagueTeamId &&
                  'font-bold',
              )
            "
            :title="game.awayTeam.name"
          >
            {{ game.awayTeam.name }}
          </span>
          <div
            class="shrink-0 w-7 h-7 rounded-full border border-gray-300 bg-primary overflow-hidden"
          >
            <img
              v-if="game.awayTeam.logoUrl"
              :src="game.awayTeam.logoUrl"
              :alt="game.awayTeam.name"
              class="object-cover w-full h-full rounded-full"
            />
            <img
              v-else
              :src="teamLogo"
              alt="لوگوی تیم"
              class="object-cover w-full h-full rounded-full p-1"
            />
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import teamLogo from "~/assets/img/icon/team.png";
import type { MinimalGameItem } from "~/store/home/state";

defineProps<{
  game: MinimalGameItem;
}>();

const {
  getGameStatusClass,
  getPeriodLabel,
  hasGameScore,
  getGameScoreClass,
  navigateToCrossLeagueGame,
} = useGameFormatters();
</script>
