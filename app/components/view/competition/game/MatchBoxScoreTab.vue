<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import teamLogo from "~/assets/img/icon/team.png";
import type { BoxScorePlayerRow } from "./MatchOverviewTab.vue";

const props = defineProps<{
  game: any;
  boxScore: { home: BoxScorePlayerRow[]; away: BoxScorePlayerRow[] };
  teamStats?: { home?: any; away?: any };
}>();

const emit = defineEmits<{
  (
    e: "select-player",
    payload: { player: BoxScorePlayerRow; teamName: string },
  ): void;
}>();

const isLive = computed(() => props.game?.status === "LIVE");

const teams = computed(() => [
  {
    key: "home",
    teamId: props.game?.homeTeam?.team?.id ?? null,
    teamName: props.game?.homeTeam?.team?.name ?? "میزبان",
    logoUrl: props.game?.homeTeam?.team?.logoUrl ?? null,
    totalPoints: props.game?.homeScore ?? null,
    players: props.boxScore?.home ?? [],
    totals: props.teamStats?.home ?? null,
  },
  {
    key: "away",
    teamId: props.game?.awayTeam?.team?.id ?? null,
    teamName: props.game?.awayTeam?.team?.name ?? "میهمان",
    logoUrl: props.game?.awayTeam?.team?.logoUrl ?? null,
    totalPoints: props.game?.awayScore ?? null,
    players: props.boxScore?.away ?? [],
    totals: props.teamStats?.away ?? null,
  },
]);

const formatPct = (val: number | null | undefined): string => {
  if (val === null || val === undefined) return "—";
  return `${val}%`;
};
</script>

<template>
  <div class="flex flex-col gap-3">
    <Card
      v-for="team in teams"
      :key="team.key"
      class="w-full shadow-xs! rounded-4xl py-5 gap-3"
    >
      <CardContent class="px-4 flex flex-col gap-3">
        <!-- Team Card Header -->
        <div class="flex items-center justify-between gap-2">
          <NuxtLink
            v-if="team.teamId"
            :to="`/teams/${team.teamId}`"
            class="flex items-center gap-2 min-w-0 hover:opacity-80 transition-opacity"
            :aria-label="`مشاهده تیم ${team.teamName}`"
          >
            <div
              class="shrink-0 w-7 h-7 rounded-full border border-gray-300 bg-primary overflow-hidden"
            >
              <img
                v-if="team.logoUrl"
                :src="team.logoUrl"
                :alt="team.teamName"
                class="object-cover w-full h-full"
              />
              <img
                v-else
                :src="teamLogo"
                alt="لوگوی تیم"
                class="object-cover w-full h-full p-1"
              />
            </div>
            <div class="flex flex-col min-w-0">
              <h2 class="text-[13px] font-semibold truncate">
                {{ team.teamName }}
              </h2>
              <span class="text-[9px] text-gray-500 dark:text-gray-400">
                برای مشاهده جزئیات روی بازیکن کلیک کنید
              </span>
            </div>
          </NuxtLink>

          <div v-else class="flex items-center gap-2 min-w-0">
            <div
              class="shrink-0 w-7 h-7 rounded-full border border-gray-300 bg-primary overflow-hidden"
            >
              <img
                v-if="team.logoUrl"
                :src="team.logoUrl"
                :alt="team.teamName"
                class="object-cover w-full h-full"
              />
              <img
                v-else
                :src="teamLogo"
                alt="لوگوی تیم"
                class="object-cover w-full h-full p-1"
              />
            </div>
            <div class="flex flex-col min-w-0">
              <h2 class="text-[13px] font-semibold truncate">
                {{ team.teamName }}
              </h2>
              <span class="text-[9px] text-gray-500 dark:text-gray-400">
                برای مشاهده جزئیات روی بازیکن کلیک کنید
              </span>
            </div>
          </div>

          <span
            v-if="team.totalPoints !== null && team.totalPoints !== undefined"
            class="shrink-0 text-[11px] font-bold tabular-nums px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800"
          >
            {{ team.totalPoints }} امتیاز
          </span>
        </div>

        <div
          v-if="team.players.length === 0"
          class="text-center text-[11px] text-gray-500 dark:text-gray-400 py-6"
        >
          هنوز آماری برای بازیکنان این تیم ثبت نشده است
        </div>

        <!-- Horizontal Scrollable Box Score Table -->
        <div v-else class="overflow-x-auto -mx-1 px-1">
          <table class="w-full border-collapse min-w-max">
            <thead>
              <tr
                class="text-[10px] text-gray-500 dark:text-gray-400 font-normal"
              >
                <th
                  class="sticky right-0 z-10 bg-card text-right font-normal py-2 pl-3 pr-1 min-w-36"
                >
                  بازیکن
                </th>
                <th class="text-center font-normal py-2 px-2">PTS</th>
                <th class="text-center font-normal py-2 px-2">REB</th>
                <th class="text-center font-normal py-2 px-2">AST</th>
                <th class="text-center font-normal py-2 px-2">STL</th>
                <th class="text-center font-normal py-2 px-2">BLK</th>
                <th class="text-center font-normal py-2 px-2">TO</th>
                <th class="text-center font-normal py-2 px-2">PF</th>
                <th class="text-center font-normal py-2 px-2">2P</th>
                <th class="text-center font-normal py-2 px-2">3P</th>
                <th class="text-center font-normal py-2 px-2">FT</th>
                <th class="text-center font-normal py-2 px-2">FG%</th>
                <th class="text-center font-normal py-2 px-2">ORB</th>
                <th class="text-center font-normal py-2 px-2">DRB</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="player in team.players"
                :key="player.leagueTeamMemberId"
                tabindex="0"
                role="button"
                :aria-label="`مشاهده آمار کامل ${player.fullName}`"
                class="text-[11px] border-t border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50/70 dark:hover:bg-gray-800/40 transition-colors"
                @click="
                  emit('select-player', { player, teamName: team.teamName })
                "
                @keydown.enter.prevent="
                  emit('select-player', { player, teamName: team.teamName })
                "
              >
                <td
                  class="sticky right-0 z-10 bg-card py-2.5 pl-3 pr-1"
                >
                  <div class="flex items-center gap-1.5 min-w-0 max-w-36">
                    <span
                      v-if="isLive && player.isOnCourt"
                      class="shrink-0 size-1.5 rounded-full bg-emerald-500"
                      title="داخل زمین"
                      aria-hidden="true"
                    />
                    <span
                      class="shrink-0 min-w-5 h-5 px-1 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[10px] font-bold tabular-nums"
                    >
                      {{ player.jerseyNumber ?? "—" }}
                    </span>
                    <span class="truncate font-medium">
                      {{ player.fullName }}
                    </span>
                  </div>
                </td>
                <td class="text-center py-2.5 px-2 font-bold tabular-nums">
                  {{ player.points }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.trb }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.ast }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.stl }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.blk }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.tov }}
                </td>
                <td
                  :class="
                    cn(
                      'text-center py-2.5 px-2 tabular-nums',
                      player.pf >= 5 && 'text-red-600 dark:text-red-400 font-bold',
                    )
                  "
                >
                  {{ player.pf }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums whitespace-nowrap">
                  {{ player.fg2m }}/{{ player.fg2a }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums whitespace-nowrap">
                  {{ player.fg3m }}/{{ player.fg3a }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums whitespace-nowrap">
                  {{ player.ftm }}/{{ player.fta }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ formatPct(player.fgPct) }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.orb }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ player.drb }}
                </td>
              </tr>
              <tr
                v-if="team.totals"
                class="text-[11px] font-bold border-t-2 border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40"
              >
                <td class="sticky right-0 z-10 bg-card py-2.5 pl-3 pr-1">
                  مجموع
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.points }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.trb }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.ast }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.stl }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.blk }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.tov }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.pf }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums whitespace-nowrap">
                  {{ team.totals.fg2m }}/{{ team.totals.fg2a }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums whitespace-nowrap">
                  {{ team.totals.fg3m }}/{{ team.totals.fg3a }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums whitespace-nowrap">
                  {{ team.totals.ftm }}/{{ team.totals.fta }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">
                  {{ formatPct(team.totals.fgPct) }}
                </td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.orb }}</td>
                <td class="text-center py-2.5 px-2 tabular-nums">{{ team.totals.drb }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
