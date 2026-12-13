<template>
  <section class="mb-5">
    <div
      class="flex justify-between items-center gap-2 mb-2 px-3! text-gray-600 dark:text-gray-200"
    >
      <div class="flex items-center gap-2">
        <span
          class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
          aria-hidden="true"
        />
        <div class="text-[11px] font-medium">در حال برگزاری</div>
      </div>

      <NuxtLink
        to="/schedule"
        class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
        aria-label="مشاهده همه بازی‌های زنده"
      >
        <span>مشاهده همه</span>
        <icon-arrow-left class="size-3.5" />
      </NuxtLink>
    </div>

    <Swiper
      dir="rtl"
      :slides-per-view="mappedGames.length > 1 ? 1.08 : 1"
      :space-between="10"
      :centered-slides="mappedGames.length > 1"
      :grab-cursor="true"
      :class="mappedGames.length > 1 ? 'items-stretch' : 'items-stretch px-3!'"
    >
      <SwiperSlide
        v-for="game in mappedGames"
        :key="`home-live-${game.id}`"
        class="h-auto!"
      >
        <ViewScheduleGameCard :game="game" />
      </SwiperSlide>
    </Swiper>
  </section>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import type { MinimalGameItem } from "~/store/home/state";
import type { CrossLeagueGameItem } from "~/store/schedule/state";

const props = defineProps<{
  games: MinimalGameItem[];
}>();

const mappedGames = computed<CrossLeagueGameItem[]>(() =>
  props.games.map((g) => ({
    id: g.id,
    status: g.status,
    resultType: g.resultType,
    group: null,
    bracketSeries: null,
    homeTeam: {
      leagueTeamId: g.homeTeam.leagueTeamId,
      team: {
        id: g.homeTeam.teamId,
        name: g.homeTeam.name,
        logoUrl: g.homeTeam.logoUrl,
      },
      organization: null,
    },
    awayTeam: {
      leagueTeamId: g.awayTeam.leagueTeamId,
      team: {
        id: g.awayTeam.teamId,
        name: g.awayTeam.name,
        logoUrl: g.awayTeam.logoUrl,
      },
      organization: null,
    },
    scheduledDate: g.scheduledDate,
    scheduledTime: g.scheduledTime,
    currentPeriod: g.currentPeriod,
    homeScore: g.homeScore,
    awayScore: g.awayScore,
    winnerLeagueTeamId: g.winnerLeagueTeamId,
    forfeitLeagueTeamId: null,
    rescheduledFrom: null,
    rescheduledTo: null,
    league: {
      ...g.league,
      seriesLogoUrl: null,
      editionStatus: "ACTIVE",
    },
  })),
);
</script>
