<template>
  <div class="flex flex-col gap-4">
    <!-- Loading skeleton -->
    <div
      v-if="loading || !initialized"
      class="flex flex-col gap-4"
      aria-hidden="true"
    >
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2 px-1">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-32 rounded-md" />
        </div>
        <Card
          v-for="n in 4"
          :key="`record-player-skel-${n}`"
          class="w-full shadow-xs! rounded-4xl py-4 gap-0"
        >
          <CardContent class="px-4 flex flex-col gap-2.5">
            <div class="flex justify-between items-center gap-2">
              <Skeleton class="h-3.5 w-32 rounded-md" />
              <Skeleton class="h-5 w-10 rounded-full" />
            </div>
            <div class="flex items-center gap-2.5">
              <Skeleton class="w-10 h-10 rounded-full shrink-0" />
              <div class="flex-1 flex flex-col gap-1">
                <Skeleton class="h-4 w-28 rounded-md" />
                <Skeleton class="h-3 w-40 rounded-md" />
              </div>
            </div>
            <div
              class="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2"
            >
              <Skeleton class="h-3 w-36 rounded-md" />
              <Skeleton class="h-3 w-16 rounded-md" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2 px-1">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-36 rounded-md" />
        </div>
        <Card
          v-for="n in 3"
          :key="`record-game-skel-${n}`"
          class="w-full shadow-xs! rounded-4xl py-4 gap-0"
        >
          <CardContent class="px-4 flex flex-col gap-2.5">
            <div class="flex justify-between items-center gap-2">
              <Skeleton class="h-3.5 w-28 rounded-md" />
              <Skeleton class="h-5 w-20 rounded-full" />
            </div>
            <div class="flex items-center justify-between gap-2">
              <Skeleton class="h-4 w-44 rounded-md" />
              <Skeleton class="h-6 w-14 rounded-lg shrink-0" />
            </div>
            <div class="flex justify-between items-center gap-2">
              <Skeleton class="h-3 w-32 rounded-md" />
              <Skeleton class="h-3 w-16 rounded-md" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Empty state -->
    <Card
      v-else-if="playerRecordCards.length === 0 && gameRecordCards.length === 0"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          رکوردی برای این فیلتر یافت نشد
        </div>
        <Button
          v-if="hasActiveFilter"
          size="sm"
          variant="outline"
          aria-label="حذف فیلترها"
          @click="emit('clearFilters')"
        >
          حذف فیلترها
        </Button>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Player Single-Game Records -->
      <section v-if="playerRecordCards.length > 0" class="flex flex-col gap-2">
        <div
          class="flex items-center gap-2 px-1 text-gray-600 dark:text-gray-200"
        >
          <icon-user class="size-3.75" />
          <span class="text-[11px] font-medium">رکوردهای فردی تک‌بازی</span>
        </div>

        <Card
          v-for="entry in playerRecordCards"
          :key="entry.key"
          class="w-full shadow-xs! rounded-4xl py-4 gap-0"
        >
          <CardContent class="px-4 flex flex-col gap-2.5">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[11px] font-semibold text-gray-700 dark:text-gray-200">
                {{ entry.title }}
              </span>
              <span
                class="text-[12px] font-bold tabular-nums rounded-full px-2.5 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
              >
                {{ entry.item.value }}
              </span>
            </div>

            <NuxtLink
              :to="`/users/${entry.item.userId}`"
              class="flex items-center gap-2.5 min-w-0 hover:opacity-80 transition-opacity"
              :aria-label="`مشاهده پروفایل ${entry.item.fullName}`"
            >
              <div
                class="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
              >
                <img
                  :src="entry.item.photoUrl || defaultAvatar"
                  :alt="entry.item.fullName"
                  class="w-full h-full object-cover"
                />
              </div>

              <div class="min-w-0 flex flex-col gap-0.5">
                <span class="text-[12px] font-semibold truncate">
                  {{ entry.item.fullName }}
                </span>
                <span class="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                  {{ entry.item.team.name }} مقابل {{ entry.item.opponent.name }}
                </span>
              </div>
            </NuxtLink>

            <NuxtLink
              :to="`/competitions/${entry.item.league.seriesId}/games/${entry.item.gameId}?editionId=${entry.item.leagueEditionId}`"
              class="pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 text-[9px] text-gray-500 dark:text-gray-400 hover:opacity-80 transition-opacity"
            >
              <span class="truncate">
                {{ entry.item.league.seriesName }} ·
                {{ entry.item.league.season.name }}
                <template v-if="entry.item.scheduledDate">
                  · {{ entry.item.scheduledDate }}
                </template>
              </span>
              <span class="inline-flex items-center gap-0.5 shrink-0 font-medium">
                مشاهده بازی
                <icon-arrow-left class="size-3" />
              </span>
            </NuxtLink>
          </CardContent>
        </Card>
      </section>

      <!-- Game & Team Records -->
      <section v-if="gameRecordCards.length > 0" class="flex flex-col gap-2">
        <div
          class="flex items-center gap-2 px-1 text-gray-600 dark:text-gray-200"
        >
          <icon-cup class="size-3.75" />
          <span class="text-[11px] font-medium">رکوردهای تیمی و مسابقاتی</span>
        </div>

        <NuxtLink
          v-for="entry in gameRecordCards"
          :key="entry.key"
          :to="`/competitions/${entry.league.seriesId}/games/${entry.gameId}?editionId=${entry.leagueEditionId}`"
          class="block"
          :aria-label="`${entry.title}: ${entry.teamsLabel}`"
        >
          <Card
            class="w-full shadow-xs! rounded-4xl py-4 gap-0 transition hover:shadow-glow-primary"
          >
            <CardContent class="px-4 flex flex-col gap-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-semibold text-gray-700 dark:text-gray-200">
                  {{ entry.title }}
                </span>
                <span
                  class="text-[11px] font-bold tabular-nums rounded-full px-2.5 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                >
                  {{ entry.badge }}
                </span>
              </div>

              <div class="flex items-center justify-between gap-2">
                <span class="text-[11px] font-semibold truncate flex-1">
                  {{ entry.teamsLabel }}
                </span>
                <span
                  dir="ltr"
                  class="shrink-0 text-[12px] font-bold tabular-nums px-2.5 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800"
                >
                  {{ entry.scoreLabel }}
                </span>
              </div>

              <div
                class="flex items-center justify-between gap-2 text-[9px] text-gray-500 dark:text-gray-400"
              >
                <span class="truncate">
                  {{ entry.league.seriesName }} ·
                  {{ entry.league.season.name }}
                </span>
                <span v-if="entry.scheduledDate" class="shrink-0">
                  {{ entry.scheduledDate }}
                </span>
              </div>
            </CardContent>
          </Card>
        </NuxtLink>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import defaultAvatar from "~/assets/img/avatar.png";
import type {
  RecordsReportResult,
  SingleGamePlayerRecord,
} from "~/store/reports/state";

const props = defineProps<{
  records: RecordsReportResult | null;
  loading: boolean;
  initialized: boolean;
  hasActiveFilter: boolean;
}>();

const emit = defineEmits<{
  (e: "clearFilters"): void;
}>();

const playerRecordCards = computed(() => {
  const highs = props.records?.playerHighs;
  if (!highs) return [];
  const list: Array<{
    key: string;
    title: string;
    item: SingleGamePlayerRecord | null;
  }> = [
    { key: "mostPoints", title: "بیشترین امتیاز در یک بازی", item: highs.mostPoints },
    {
      key: "highestEfficiency",
      title: "بیشترین کارایی در یک بازی",
      item: highs.highestEfficiency,
    },
    {
      key: "mostRebounds",
      title: "بیشترین ریباند در یک بازی",
      item: highs.mostRebounds,
    },
    {
      key: "mostAssists",
      title: "بیشترین پاس گل در یک بازی",
      item: highs.mostAssists,
    },
    {
      key: "mostSteals",
      title: "بیشترین توپ‌ربایی در یک بازی",
      item: highs.mostSteals,
    },
    { key: "mostBlocks", title: "بیشترین بلاک در یک بازی", item: highs.mostBlocks },
    {
      key: "mostThreePointers",
      title: "بیشترین پرتاب ۳ امتیازی موفق",
      item: highs.mostThreePointers,
    },
  ];
  return list.filter(
    (entry): entry is { key: string; title: string; item: SingleGamePlayerRecord } =>
      entry.item !== null,
  );
});

const gameRecordCards = computed(() => {
  const highs = props.records?.gameHighs;
  if (!highs) return [];
  const entries: Array<{
    key: string;
    title: string;
    badge: string;
    teamsLabel: string;
    scoreLabel: string;
    gameId: number;
    leagueEditionId: number;
    scheduledDate: string | null;
    league: {
      seriesId: number;
      seriesName: string;
      ageCategory: { id: number; name: string };
      season: { id: number; name: string };
    };
  }> = [];

  if (highs.highestScoringGame) {
    const g = highs.highestScoringGame;
    entries.push({
      key: "highestScoringGame",
      title: "پرگل‌ترین بازی",
      badge: `مجموع ${g.totalPoints} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (highs.closestGame) {
    const g = highs.closestGame;
    entries.push({
      key: "closestGame",
      title: "نزدیک‌ترین بازی",
      badge: `اختلاف ${g.margin} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (highs.largestMarginGame) {
    const g = highs.largestMarginGame;
    entries.push({
      key: "largestMarginGame",
      title: "بیشترین اختلاف امتیاز",
      badge: `اختلاف ${g.margin} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (highs.mostTeamRebounds) {
    const t = highs.mostTeamRebounds;
    entries.push({
      key: "mostTeamRebounds",
      title: "بیشترین ریباند تیمی در یک بازی",
      badge: `مجموع ${t.value} ریباند`,
      teamsLabel: `${t.team.name} مقابل ${t.opponent.name}`,
      scoreLabel: `${t.teamScore ?? "—"} - ${t.opponentScore ?? "—"}`,
      gameId: t.gameId,
      leagueEditionId: t.leagueEditionId,
      scheduledDate: t.scheduledDate,
      league: t.league,
    });
  }

  return entries;
});
</script>
