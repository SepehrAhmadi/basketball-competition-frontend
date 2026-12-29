<template>
  <Card
    role="button"
    tabindex="0"
    :aria-label="`مشاهده جزئیات بازی ${game.homeTeam?.team?.name ?? ''} مقابل ${game.awayTeam?.team?.name ?? ''}`"
    :class="
      cn(
        'h-full w-full shadow-xs! rounded-4xl gap-3 py-4 cursor-pointer transition hover:shadow-glow-primary',
        game.status === 'CANCELED' && 'opacity-60',
      )
    "
    @click="navigateToCrossLeagueGame(game)"
    @keydown.enter.prevent="navigateToCrossLeagueGame(game)"
  >
    <CardContent class="px-4 flex flex-col gap-3">
      <div
        class="flex justify-between items-center gap-2 text-[10px] text-gray-600 dark:text-gray-300"
      >
        <div class="flex flex-wrap justify-start items-center gap-1 min-w-0">
          <span
            class="w-fit max-w-40 truncate text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            {{ game.league.seriesName }} · {{ game.league.ageCategory.name }}
          </span>
          <span
            v-if="game.group"
            class="w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400"
          >
            {{ game.group.name }}
          </span>
          <span
            v-else-if="game.bracketSeries"
            class="w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5 bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400"
          >
            حذفی · دور {{ game.bracketSeries.roundNumber }}
            <template v-if="game.bracketSeries.gameNumberInSeries">
              (بازی {{ game.bracketSeries.gameNumberInSeries }})
            </template>
          </span>
        </div>

        <div class="flex justify-end items-center gap-1 shrink-0">
          <span
            :class="
              cn(
                'inline-flex items-center gap-1 w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5',
                getGameStatusClass(game.status),
              )
            "
          >
            <span
              v-if="game.status === 'LIVE'"
              class="size-1.5 rounded-full bg-sport-accent animate-pulse"
              aria-hidden="true"
            />
            {{ getGameStatusLabel(game.status) }}
            <template v-if="game.status === 'LIVE' && game.currentPeriod">
              · {{ getPeriodLabel(game.currentPeriod) }}
            </template>
          </span>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2">
        <NuxtLink
          v-if="game.homeTeam?.team?.id"
          :to="`/teams/${game.homeTeam.team.id}`"
          class="flex flex-col items-center gap-1 min-w-0 flex-1 hover:opacity-80 transition-opacity"
          :aria-label="`مشاهده تیم ${game.homeTeam?.team?.name ?? ''}`"
          @click.stop
        >
          <div
            class="shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-primary overflow-hidden"
          >
            <img
              v-if="game.homeTeam?.team?.logoUrl"
              :src="game.homeTeam.team.logoUrl"
              :alt="game.homeTeam?.team?.name ?? 'لوگوی تیم'"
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
                'text-[10px] font-semibold truncate max-w-full',
                game.status === 'CANCELED' && 'line-through',
                game.winnerLeagueTeamId === game.homeTeam?.leagueTeamId &&
                  'font-bold',
              )
            "
            :title="game.homeTeam?.team?.name ?? '—'"
          >
            {{ game.homeTeam?.team?.name ?? "—" }}
          </span>
          <span
            v-if="game.homeTeam?.organization"
            class="text-[8px] text-gray-500 dark:text-gray-400 truncate max-w-full"
          >
            {{ game.homeTeam.organization.name }}
          </span>
        </NuxtLink>

        <div v-else class="flex flex-col items-center gap-1 min-w-0 flex-1">
          <div
            class="shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-primary overflow-hidden"
          >
            <img
              v-if="game.homeTeam?.team?.logoUrl"
              :src="game.homeTeam.team.logoUrl"
              :alt="game.homeTeam?.team?.name ?? 'لوگوی تیم'"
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
                'text-[10px] font-semibold truncate max-w-full',
                game.status === 'CANCELED' && 'line-through',
                game.winnerLeagueTeamId === game.homeTeam?.leagueTeamId &&
                  'font-bold',
              )
            "
            :title="game.homeTeam?.team?.name ?? '—'"
          >
            {{ game.homeTeam?.team?.name ?? "—" }}
          </span>
          <span
            v-if="game.homeTeam?.organization"
            class="text-[8px] text-gray-500 dark:text-gray-400 truncate max-w-full"
          >
            {{ game.homeTeam.organization.name }}
          </span>
        </div>

        <div class="flex flex-col items-center gap-1 shrink-0 min-w-[80px]">
          <div v-if="hasGameScore(game)" class="flex items-center gap-1">
            <span
              :class="
                cn(
                  'min-w-10 text-center rounded-lg px-2 py-1 text-[14px] font-bold',
                  getGameScoreClass(game, 'home'),
                )
              "
            >
              {{ game.homeScore }}
            </span>
            <span class="text-[10px] text-gray-400">-</span>
            <span
              :class="
                cn(
                  'min-w-10 text-center rounded-lg px-2 py-1 text-[14px] font-bold',
                  getGameScoreClass(game, 'away'),
                )
              "
            >
              {{ game.awayScore }}
            </span>
          </div>
          <span
            v-else
            class="text-[14px] font-bold leading-none text-gray-700 dark:text-gray-200"
          >
            VS
          </span>
          <div
            class="flex flex-col items-center leading-tight text-[9px] text-gray-500 dark:text-gray-400"
          >
            <span v-if="game.scheduledDate">{{ game.scheduledDate }}</span>
            <span v-else>تاریخ نامشخص</span>
            <span v-if="game.scheduledTime">{{ game.scheduledTime }}</span>
          </div>
        </div>

        <NuxtLink
          v-if="game.awayTeam?.team?.id"
          :to="`/teams/${game.awayTeam.team.id}`"
          class="flex flex-col items-center gap-1 min-w-0 flex-1 hover:opacity-80 transition-opacity"
          :aria-label="`مشاهده تیم ${game.awayTeam?.team?.name ?? ''}`"
          @click.stop
        >
          <div
            class="shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-primary overflow-hidden"
          >
            <img
              v-if="game.awayTeam?.team?.logoUrl"
              :src="game.awayTeam.team.logoUrl"
              :alt="game.awayTeam?.team?.name ?? 'لوگوی تیم'"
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
                'text-[10px] font-semibold truncate max-w-full',
                game.status === 'CANCELED' && 'line-through',
                game.winnerLeagueTeamId === game.awayTeam?.leagueTeamId &&
                  'font-bold',
              )
            "
            :title="game.awayTeam?.team?.name ?? '—'"
          >
            {{ game.awayTeam?.team?.name ?? "—" }}
          </span>
          <span
            v-if="game.awayTeam?.organization"
            class="text-[8px] text-gray-500 dark:text-gray-400 truncate max-w-full"
          >
            {{ game.awayTeam.organization.name }}
          </span>
        </NuxtLink>

        <div v-else class="flex flex-col items-center gap-1 min-w-0 flex-1">
          <div
            class="shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-primary overflow-hidden"
          >
            <img
              v-if="game.awayTeam?.team?.logoUrl"
              :src="game.awayTeam.team.logoUrl"
              :alt="game.awayTeam?.team?.name ?? 'لوگوی تیم'"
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
                'text-[10px] font-semibold truncate max-w-full',
                game.status === 'CANCELED' && 'line-through',
                game.winnerLeagueTeamId === game.awayTeam?.leagueTeamId &&
                  'font-bold',
              )
            "
            :title="game.awayTeam?.team?.name ?? '—'"
          >
            {{ game.awayTeam?.team?.name ?? "—" }}
          </span>
          <span
            v-if="game.awayTeam?.organization"
            class="text-[8px] text-gray-500 dark:text-gray-400 truncate max-w-full"
          >
            {{ game.awayTeam.organization.name }}
          </span>
        </div>
      </div>

      <div
        v-if="forfeitNote"
        class="text-[10px] text-gray-600 dark:text-gray-300"
      >
        {{ forfeitNote }}
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import teamLogo from "~/assets/img/icon/team.png";
import type { CrossLeagueGameItem } from "~/store/schedule/state";

const props = defineProps<{
  game: CrossLeagueGameItem;
}>();

const {
  getGameStatusLabel,
  getGameStatusClass,
  getPeriodLabel,
  hasGameScore,
  getGameScoreClass,
  navigateToCrossLeagueGame,
} = useGameFormatters();

const forfeitNote = computed(() => {
  const g = props.game;
  if (g.resultType !== "FORFEIT" || g.forfeitLeagueTeamId == null) return null;
  const forfeitName =
    Number(g.homeTeam?.leagueTeamId) === Number(g.forfeitLeagueTeamId)
      ? g.homeTeam?.team?.name
      : Number(g.awayTeam?.leagueTeamId) === Number(g.forfeitLeagueTeamId)
        ? g.awayTeam?.team?.name
        : null;
  return `فورفیت: ${forfeitName ?? "—"} حاضر نشد؛ نتیجه ۲۰ بر ۰ ثبت شده است.`;
});
</script>
