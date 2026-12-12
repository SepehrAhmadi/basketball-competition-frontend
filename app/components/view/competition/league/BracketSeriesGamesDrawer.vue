<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none" dir="rtl">
      <DrawerHeader class="flex flex-row items-center justify-between gap-2 border-b border-gray-200 dark:border-gray-800">
        <div class="flex flex-col gap-0.5 text-right min-w-0">
          <DrawerTitle class="text-[12px] font-semibold truncate">
            {{ seriesTitle }}
          </DrawerTitle>
          <DrawerDescription class="text-[10px]">
            بازی‌های ثبت‌شده در این سری
          </DrawerDescription>
        </div>
        <Button
          size="icon"
          variant="ghost"
          aria-label="بستن"
          @click="emit('update:open', false)"
        >
          <icon-close class="size-5" />
        </Button>
      </DrawerHeader>

      <div class="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        <!-- Series summary -->
        <Card
          v-if="series"
          class="w-full shadow-xs! rounded-3xl py-4 gap-3 bg-muted/60 dark:bg-muted/30 border-2 border-gray-200 dark:border-gray-700"
        >
          <CardContent class="px-4 flex flex-col gap-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <span class="text-[9px] font-semibold text-gray-600 dark:text-gray-300">
                  نتیجه سری
                </span>
                <span
                  class="text-[8px] font-semibold rounded-full px-2 py-0.5 bg-background text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700"
                >
                  {{ bestOfShort(series.bestOf) }}
                </span>
              </div>
              <span
                :class="
                  cn(
                    'text-[8px] font-semibold rounded-full px-2 py-0.5',
                    seriesStatusClass(series.status),
                  )
                "
              >
                {{ seriesStatusLabel(series.status) }}
              </span>
            </div>

            <div class="flex items-center justify-between gap-2">
              <div class="flex flex-col items-center gap-1 min-w-0 flex-1">
                <div
                  class="shrink-0 w-10 h-10 rounded-full border border-gray-300 bg-primary overflow-hidden"
                >
                  <img
                    v-if="series.teamA?.team?.logoUrl"
                    :src="series.teamA.team.logoUrl"
                    :alt="series.teamA.team.name"
                    class="w-full h-full object-cover"
                  />
                  <img
                    v-else
                    :src="teamLogo"
                    alt="لوگوی تیم"
                    class="w-full h-full object-cover p-1"
                  />
                </div>
                <span class="text-[10px] font-semibold truncate max-w-full">
                  {{ series.teamA?.team?.name ?? "تعیین نشده" }}
                </span>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <span
                  class="min-w-9 text-center px-2.5 py-1 rounded-lg bg-background border border-gray-200 dark:border-gray-700 text-[14px] font-bold"
                >
                  {{ series.winsA ?? 0 }}
                </span>
                <span class="text-gray-400 text-[10px]">-</span>
                <span
                  class="min-w-9 text-center px-2.5 py-1 rounded-lg bg-background border border-gray-200 dark:border-gray-700 text-[14px] font-bold"
                >
                  {{ series.winsB ?? 0 }}
                </span>
              </div>

              <div class="flex flex-col items-center gap-1 min-w-0 flex-1">
                <div
                  class="shrink-0 w-10 h-10 rounded-full border border-gray-300 bg-primary overflow-hidden"
                >
                  <img
                    v-if="series.teamB?.team?.logoUrl"
                    :src="series.teamB.team.logoUrl"
                    :alt="series.teamB.team.name"
                    class="w-full h-full object-cover"
                  />
                  <img
                    v-else
                    :src="teamLogo"
                    alt="لوگوی تیم"
                    class="w-full h-full object-cover p-1"
                  />
                </div>
                <span class="text-[10px] font-semibold truncate max-w-full">
                  {{ series.teamB?.team?.name ?? "تعیین نشده" }}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div class="flex items-center gap-2 pt-1">
          <icon-cup class="size-3.75 text-gray-500 dark:text-gray-300" />
          <span class="text-[10px] text-gray-500 dark:text-gray-300">
            بازی‌های این سری
          </span>
        </div>

        <!-- Loading -->
        <div v-if="loading" class="flex flex-col gap-2" aria-hidden="true">
          <Card
            v-for="n in 2"
            :key="`series-game-skeleton-${n}`"
            class="w-full shadow-xs! rounded-4xl py-4"
          >
            <CardContent class="px-4 flex flex-col gap-3">
              <Skeleton class="h-4 w-24 rounded-md" />
              <Skeleton class="h-12 w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>

        <!-- Empty -->
        <Card
          v-else-if="games.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent class="flex flex-col items-center justify-center gap-2 p-6">
            <icon-cup class="size-8 text-gray-500 dark:text-gray-300" />
            <div class="text-[11px] text-gray-500 dark:text-gray-300 text-center">
              هنوز بازی‌ای برای این سری ثبت نشده است.
            </div>
          </CardContent>
        </Card>

        <!-- Games list -->
        <div v-else class="flex flex-col gap-2">
          <Card
            v-for="game in games"
            :key="game.id"
            role="button"
            tabindex="0"
            :aria-label="`مشاهده جزئیات بازی ${game.homeTeam?.team?.name ?? ''} مقابل ${game.awayTeam?.team?.name ?? ''}`"
            :class="
              cn(
                'w-full shadow-xs! rounded-4xl gap-3 py-4 cursor-pointer transition-colors hover:border-gray-300 dark:hover:border-gray-700',
                game.status === 'CANCELED' && 'opacity-60',
              )
            "
            @click="openGamePage(game)"
            @keydown.enter.prevent="openGamePage(game)"
          >
            <CardContent class="px-4 flex flex-col gap-3">
              <div
                class="flex justify-between items-center gap-2 text-[10px] text-gray-600 dark:text-gray-300"
              >
                <div class="flex justify-start items-center gap-1">
                  <span
                    v-if="game.bracketSeries?.gameNumberInSeries"
                    class="w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400"
                  >
                    بازی {{ game.bracketSeries.gameNumberInSeries }}
                  </span>
                </div>
                <span
                  :class="
                    cn(
                      'inline-flex items-center gap-1 w-fit shrink-0 text-[7px] font-semibold rounded-full px-2 py-0.5',
                      getStatusClass(game.status),
                    )
                  "
                >
                  <span
                    v-if="game.status === 'LIVE'"
                    class="size-1.5 rounded-full bg-sport-accent animate-pulse"
                    aria-hidden="true"
                  />
                  {{ getStatusLabel(game.status) }}
                  <template v-if="game.status === 'LIVE' && game.currentPeriod">
                    · {{ getPeriodLabel(game.currentPeriod) }}
                  </template>
                </span>
              </div>

              <div class="flex items-center justify-between gap-2">
                <div class="flex flex-col items-center gap-1 min-w-0 flex-1">
                  <div
                    class="shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-primary overflow-hidden"
                  >
                    <img
                      v-if="game.homeTeam?.team?.logoUrl"
                      :src="game.homeTeam.team.logoUrl"
                      :alt="game.homeTeam?.team?.name ?? 'لوگوی تیم'"
                      class="object-cover w-full h-full"
                    />
                    <img
                      v-else
                      :src="teamLogo"
                      alt="لوگوی تیم"
                      class="object-cover w-full h-full p-1"
                    />
                  </div>
                  <span
                    :class="
                      cn(
                        'text-[10px] font-semibold truncate max-w-full',
                        game.status === 'CANCELED' && 'line-through',
                        game.winnerLeagueTeamId ===
                          game.homeTeam?.leagueTeamId && 'font-bold',
                      )
                    "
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

                <div
                  class="flex flex-col items-center gap-1 shrink-0 min-w-[80px]"
                >
                  <div v-if="hasScore(game)" class="flex items-center gap-1">
                    <span
                      :class="
                        cn(
                          'min-w-10 text-center rounded-lg px-2 py-1 text-[14px] font-bold',
                          getScoreClass(game, 'home'),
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
                          getScoreClass(game, 'away'),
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
                    <span v-if="game.scheduledDate">
                      {{ game.scheduledDate }}
                    </span>
                    <span v-else>تاریخ نامشخص</span>
                    <span v-if="game.scheduledTime">
                      {{ game.scheduledTime }}
                    </span>
                  </div>
                </div>

                <div class="flex flex-col items-center gap-1 min-w-0 flex-1">
                  <div
                    class="shrink-0 w-9 h-9 rounded-full border border-gray-300 bg-primary overflow-hidden"
                  >
                    <img
                      v-if="game.awayTeam?.team?.logoUrl"
                      :src="game.awayTeam.team.logoUrl"
                      :alt="game.awayTeam?.team?.name ?? 'لوگوی تیم'"
                      class="object-cover w-full h-full"
                    />
                    <img
                      v-else
                      :src="teamLogo"
                      alt="لوگوی تیم"
                      class="object-cover w-full h-full p-1"
                    />
                  </div>
                  <span
                    :class="
                      cn(
                        'text-[10px] font-semibold truncate max-w-full',
                        game.status === 'CANCELED' && 'line-through',
                        game.winnerLeagueTeamId ===
                          game.awayTeam?.leagueTeamId && 'font-bold',
                      )
                    "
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
            </CardContent>
          </Card>
        </div>
      </div>

      <DrawerFooter class="border-t border-gray-200 dark:border-gray-800">
        <Button
          variant="outline"
          class="w-full"
          aria-label="بستن جزئیات سری"
          @click="emit('update:open', false)"
        >
          بستن
        </Button>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</template>

<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  bestOfShort,
  roundLabel,
  seriesStatusClass,
  seriesStatusLabel,
} from "~/utils/bracket";
import teamLogo from "~/assets/img/icon/team.png";

const props = defineProps<{
  open: boolean;
  leagueId?: number | string;
  series: any | null;
  totalRounds: number;
  games: any[];
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
}>();

const route = useRoute();

const openGamePage = (game: any) => {
  const slug = route.params.slug;
  if (!slug || !game?.id) return;
  emit("update:open", false);
  navigateTo({
    path: `/competitions/${slug}/games/${game.id}`,
    query: props.leagueId ? { editionId: String(props.leagueId) } : undefined,
  });
};

const getPeriodLabel = (period?: number | null): string => {
  if (!period) return "";
  return period <= 4 ? `Q${period}` : `OT${period - 4}`;
};

const seriesTitle = computed(() => {
  if (!props.series) return "جزئیات سری";
  return `${roundLabel(props.series.roundNumber, props.totalRounds)} — بازی ${props.series.slot}`;
});

const statusLabels: Record<string, string> = {
  SCHEDULED: "برنامه‌ریزی‌شده",
  LIVE: "در حال برگزاری",
  FINISHED: "تمام‌شده",
  CANCELED: "کنسل‌شده",
};

const getStatusLabel = (status: string): string =>
  statusLabels[status] ?? status;

const getStatusClass = (status: string): string => {
  switch (status) {
    case "LIVE":
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
    case "FINISHED":
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400";
    case "CANCELED":
      return "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400";
    default:
      return "bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400";
  }
};

const hasScore = (game: any): boolean =>
  (game.status === "FINISHED" || game.status === "LIVE") &&
  game.homeScore !== null &&
  game.homeScore !== undefined &&
  game.awayScore !== null &&
  game.awayScore !== undefined;

const getScoreClass = (game: any, side: "home" | "away"): string => {
  if (game.winnerLeagueTeamId == null) {
    if (game.status === "LIVE") {
      return "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400";
    }
    return "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
  }
  const team = side === "home" ? game.homeTeam : game.awayTeam;
  const isWinner =
    Number(game.winnerLeagueTeamId) === Number(team?.leagueTeamId);
  return isWinner
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
    : "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400";
};
</script>
