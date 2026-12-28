<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import IconDocument from "~/components/icon/document.vue";
import IconUsers from "~/components/icon/users.vue";
import IconCup from "~/components/icon/cup.vue";
import teamLogo from "~/assets/img/icon/team.png";
import QuarterTrendAreaChart from "./QuarterTrendAreaChart.vue";

export interface BoxScorePlayerRow {
  leagueTeamMemberId: number;
  userId: number;
  fullName: string;
  photoUrl: string | null;
  age: number | null;
  positions: string[];
  height: number | null;
  jerseyNumber: number | null;
  isStarter: boolean;
  isOnCourt: boolean;
  fg2m: number;
  fg2a: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  orb: number;
  drb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  points: number;
  fgm: number;
  fga: number;
  trb: number;
  fgPct: number | null;
  fg2Pct: number | null;
  fg3Pct: number | null;
  ftPct: number | null;
}

export interface TeamStatTotals {
  fg2m: number;
  fg2a: number;
  fg3m: number;
  fg3a: number;
  ftm: number;
  fta: number;
  orb: number;
  drb: number;
  ast: number;
  stl: number;
  blk: number;
  tov: number;
  pf: number;
  points: number;
  fgm: number;
  fga: number;
  trb: number;
  fgPct: number | null;
  fg2Pct: number | null;
  fg3Pct: number | null;
  ftPct: number | null;
  currentPeriodFouls: number | null;
}

export interface QuarterScoreRow {
  period: number;
  label: string;
  homeScore: number;
  awayScore: number;
  homeFouls: number;
  awayFouls: number;
}

const props = defineProps<{
  game: any;
  quarterScores: QuarterScoreRow[];
  onCourt: { home: BoxScorePlayerRow[]; away: BoxScorePlayerRow[] };
  teamStats: { home: TeamStatTotals; away: TeamStatTotals };
}>();

const emit = defineEmits<{
  (
    e: "select-player",
    payload: { player: BoxScorePlayerRow; teamName: string },
  ): void;
}>();

const isLive = computed(() => props.game?.status === "LIVE");

const showOnCourtSection = computed(
  () =>
    isLive.value &&
    ((props.onCourt?.home?.length ?? 0) > 0 ||
      (props.onCourt?.away?.length ?? 0) > 0),
);

const homeName = computed(() => props.game?.homeTeam?.team?.name ?? "میزبان");
const awayName = computed(() => props.game?.awayTeam?.team?.name ?? "میهمان");

const formatShooting = (
  made: number,
  att: number,
  pct: number | null | undefined,
): string => {
  const ratio = `${made}/${att}`;
  if (pct === null || pct === undefined) return ratio;
  return `${pct}% (${ratio})`;
};

const hasAnyStats = computed(() => {
  const h = props.teamStats?.home;
  const a = props.teamStats?.away;
  if (!h || !a) return false;
  return (
    h.points +
      a.points +
      h.fga +
      a.fga +
      h.fta +
      a.fta +
      h.trb +
      a.trb +
      h.ast +
      a.ast +
      h.pf +
      a.pf >
    0
  );
});

const comparisonRows = computed(() => {
  const h = props.teamStats?.home;
  const a = props.teamStats?.away;
  if (!h || !a) return [];

  const rows: Array<{
    key: string;
    label: string;
    homeVal: string;
    awayVal: string;
    homeHighlight?: boolean;
    awayHighlight?: boolean;
  }> = [];

  if (isLive.value && h.currentPeriodFouls !== null && a.currentPeriodFouls !== null) {
    rows.push({
      key: "teamFouls",
      label: "خطای تیمی کوارتر",
      homeVal: `${h.currentPeriodFouls} / 5`,
      awayVal: `${a.currentPeriodFouls} / 5`,
      homeHighlight: h.currentPeriodFouls >= 5,
      awayHighlight: a.currentPeriodFouls >= 5,
    });
  }

  rows.push(
    {
      key: "fg",
      label: "شوت کل (FG)",
      homeVal: formatShooting(h.fgm, h.fga, h.fgPct),
      awayVal: formatShooting(a.fgm, a.fga, a.fgPct),
    },
    {
      key: "fg2",
      label: "۲ امتیازی",
      homeVal: formatShooting(h.fg2m, h.fg2a, h.fg2Pct),
      awayVal: formatShooting(a.fg2m, a.fg2a, a.fg2Pct),
    },
    {
      key: "fg3",
      label: "۳ امتیازی",
      homeVal: formatShooting(h.fg3m, h.fg3a, h.fg3Pct),
      awayVal: formatShooting(a.fg3m, a.fg3a, a.fg3Pct),
    },
    {
      key: "ft",
      label: "پرتاب آزاد",
      homeVal: formatShooting(h.ftm, h.fta, h.ftPct),
      awayVal: formatShooting(a.ftm, a.fta, a.ftPct),
    },
    {
      key: "reb",
      label: "ریباند (حمله/دفاع)",
      homeVal: `${h.trb} (${h.orb}/${h.drb})`,
      awayVal: `${a.trb} (${a.orb}/${a.drb})`,
    },
    {
      key: "ast",
      label: "پاس گل",
      homeVal: String(h.ast),
      awayVal: String(a.ast),
    },
    {
      key: "stl",
      label: "توپ‌ربایی",
      homeVal: String(h.stl),
      awayVal: String(a.stl),
    },
    {
      key: "blk",
      label: "بلاک",
      homeVal: String(h.blk),
      awayVal: String(a.blk),
    },
    {
      key: "tov",
      label: "ترن‌اور",
      homeVal: String(h.tov),
      awayVal: String(a.tov),
    },
    {
      key: "pf",
      label: "خطای فردی کل",
      homeVal: String(h.pf),
      awayVal: String(a.pf),
    },
  );

  return rows;
});

const foulDotClass = (pf: number, dotIndex: number): string => {
  if (dotIndex > pf) {
    return "bg-gray-200 dark:bg-gray-700";
  }
  if (pf >= 5) {
    return "bg-red-500";
  }
  if (pf >= 4) {
    return "bg-amber-500";
  }
  return "bg-emerald-500";
};
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5 items-start">
    <div class="lg:col-span-6 flex flex-col gap-3 lg:gap-5 min-w-0">
      <!-- Quarter Scores -->
      <Card class="w-full shadow-xs! rounded-4xl py-5 gap-3">
      <CardContent class="px-4 flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <IconDocument class="w-4 h-4" />
            <h2 class="text-[13px] font-semibold">امتیاز کوارترها</h2>
          </div>
          <span
            v-if="game?.currentPeriod && isLive"
            class="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
          >
            {{
              game.currentPeriod <= 4
                ? `Q${game.currentPeriod}`
                : `OT${game.currentPeriod - 4}`
            }}
          </span>
        </div>

        <div
          v-if="!quarterScores || quarterScores.length === 0"
          class="text-center text-[11px] text-gray-500 dark:text-gray-400 py-4"
        >
          هنوز امتیازی برای کوارترهای این بازی ثبت نشده است
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr
                class="text-[10px] text-gray-500 dark:text-gray-400 font-normal"
              >
                <th class="text-right font-normal py-2 pl-2">تیم</th>
                <th
                  v-for="q in quarterScores"
                  :key="q.period"
                  class="text-center font-normal py-2 px-1.5 tabular-nums"
                >
                  {{ q.label }}
                </th>
                <th class="text-center font-semibold py-2 px-1.5">کل</th>
              </tr>
            </thead>
            <tbody>
              <tr
                class="text-[11px] border-t border-gray-100 dark:border-gray-800"
              >
                <td class="py-2.5 pl-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <div
                      class="shrink-0 w-5 h-5 rounded-full border border-gray-300 bg-primary overflow-hidden"
                    >
                      <img
                        v-if="game?.homeTeam?.team?.logoUrl"
                        :src="game.homeTeam.team.logoUrl"
                        :alt="homeName"
                        class="object-cover w-full h-full"
                      />
                      <img
                        v-else
                        :src="teamLogo"
                        alt="لوگوی تیم"
                        class="object-cover w-full h-full p-0.5"
                      />
                    </div>
                    <span class="truncate max-w-28 font-medium">{{
                      homeName
                    }}</span>
                  </div>
                </td>
                <td
                  v-for="q in quarterScores"
                  :key="q.period"
                  class="text-center py-2.5 px-1.5 tabular-nums"
                >
                  {{ q.homeScore }}
                </td>
                <td class="text-center py-2.5 px-1.5 font-bold tabular-nums">
                  {{ game?.homeScore ?? teamStats?.home?.points ?? 0 }}
                </td>
              </tr>

              <tr
                class="text-[11px] border-t border-gray-100 dark:border-gray-800"
              >
                <td class="py-2.5 pl-2">
                  <div class="flex items-center gap-1.5 min-w-0">
                    <div
                      class="shrink-0 w-5 h-5 rounded-full border border-gray-300 bg-primary overflow-hidden"
                    >
                      <img
                        v-if="game?.awayTeam?.team?.logoUrl"
                        :src="game.awayTeam.team.logoUrl"
                        :alt="awayName"
                        class="object-cover w-full h-full"
                      />
                      <img
                        v-else
                        :src="teamLogo"
                        alt="لوگوی تیم"
                        class="object-cover w-full h-full p-0.5"
                      />
                    </div>
                    <span class="truncate max-w-28 font-medium">{{
                      awayName
                    }}</span>
                  </div>
                </td>
                <td
                  v-for="q in quarterScores"
                  :key="q.period"
                  class="text-center py-2.5 px-1.5 tabular-nums"
                >
                  {{ q.awayScore }}
                </td>
                <td class="text-center py-2.5 px-1.5 font-bold tabular-nums">
                  {{ game?.awayScore ?? teamStats?.away?.points ?? 0 }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <!-- Cumulative Score Trend -->
    <QuarterTrendAreaChart
      v-if="quarterScores && quarterScores.length >= 2"
      :quarter-scores="quarterScores"
      :home-name="homeName"
      :away-name="awayName"
    />

    <!-- Live On-Court 5v5 -->
    <Card
      v-if="showOnCourtSection"
      class="w-full shadow-xs! rounded-4xl py-5 gap-3"
    >
      <CardContent class="px-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <IconUsers class="w-4 h-4" />
            <h2 class="text-[13px] font-semibold">بازیکنان داخل زمین</h2>
          </div>
          <span
            class="inline-flex items-center gap-1 text-[9px] text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/15 px-2 py-0.5 rounded-full font-semibold"
          >
            <span
              class="size-1.5 rounded-full bg-emerald-500 animate-pulse"
              aria-hidden="true"
            />
            ۵ نفر فعال
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Home 5 -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center gap-1.5 px-1">
              <div
                class="shrink-0 w-4 h-4 rounded-full border border-gray-300 bg-primary overflow-hidden"
              >
                <img
                  v-if="game?.homeTeam?.team?.logoUrl"
                  :src="game.homeTeam.team.logoUrl"
                  :alt="homeName"
                  class="object-cover w-full h-full"
                />
                <img
                  v-else
                  :src="teamLogo"
                  alt="لوگوی تیم"
                  class="object-cover w-full h-full p-0.5"
                />
              </div>
              <span class="text-[11px] font-semibold truncate">{{
                homeName
              }}</span>
            </div>

            <div class="divide-y divide-gray-100 dark:divide-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800 px-2.5">
              <button
                v-for="player in onCourt.home"
                :key="player.leagueTeamMemberId"
                type="button"
                class="w-full flex items-center justify-between gap-2 py-2 text-right hover:opacity-80 transition-opacity"
                :aria-label="`مشاهده آمار ${player.fullName}`"
                @click="
                  emit('select-player', { player, teamName: homeName })
                "
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span
                    class="shrink-0 min-w-5 h-5 px-1 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[10px] font-bold tabular-nums"
                  >
                    {{ player.jerseyNumber ?? "—" }}
                  </span>
                  <span class="text-[11px] font-medium truncate">{{
                    player.fullName
                  }}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <div
                    class="flex items-center gap-0.5"
                    :title="`خطا: ${player.pf}`"
                  >
                    <span
                      v-for="dot in 5"
                      :key="dot"
                      :class="
                        cn('w-1.5 h-1.5 rounded-full', foulDotClass(player.pf, dot))
                      "
                    />
                  </div>
                  <span class="text-[11px] font-bold tabular-nums min-w-5 text-left">
                    {{ player.points }}
                  </span>
                </div>
              </button>
            </div>
          </div>

          <!-- Away 5 -->
          <div class="flex flex-col gap-1.5">
            <div class="flex items-center gap-1.5 px-1">
              <div
                class="shrink-0 w-4 h-4 rounded-full border border-gray-300 bg-primary overflow-hidden"
              >
                <img
                  v-if="game?.awayTeam?.team?.logoUrl"
                  :src="game.awayTeam.team.logoUrl"
                  :alt="awayName"
                  class="object-cover w-full h-full"
                />
                <img
                  v-else
                  :src="teamLogo"
                  alt="لوگوی تیم"
                  class="object-cover w-full h-full p-0.5"
                />
              </div>
              <span class="text-[11px] font-semibold truncate">{{
                awayName
              }}</span>
            </div>

            <div class="divide-y divide-gray-100 dark:divide-gray-800 rounded-2xl border border-gray-100 dark:border-gray-800 px-2.5">
              <button
                v-for="player in onCourt.away"
                :key="player.leagueTeamMemberId"
                type="button"
                class="w-full flex items-center justify-between gap-2 py-2 text-right hover:opacity-80 transition-opacity"
                :aria-label="`مشاهده آمار ${player.fullName}`"
                @click="
                  emit('select-player', { player, teamName: awayName })
                "
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span
                    class="shrink-0 min-w-5 h-5 px-1 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-[10px] font-bold tabular-nums"
                  >
                    {{ player.jerseyNumber ?? "—" }}
                  </span>
                  <span class="text-[11px] font-medium truncate">{{
                    player.fullName
                  }}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <div
                    class="flex items-center gap-0.5"
                    :title="`خطا: ${player.pf}`"
                  >
                    <span
                      v-for="dot in 5"
                      :key="dot"
                      :class="
                        cn('w-1.5 h-1.5 rounded-full', foulDotClass(player.pf, dot))
                      "
                    />
                  </div>
                  <span class="text-[11px] font-bold tabular-nums min-w-5 text-left">
                    {{ player.points }}
                  </span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

      <!-- Team Stats Comparison -->
    </div>
    <Card class="lg:col-span-6 w-full shadow-xs! rounded-4xl py-5 gap-3">
      <CardContent class="px-4 flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-1.5">
            <IconCup class="w-4 h-4" />
            <h2 class="text-[13px] font-semibold">آمار تیمی بازی</h2>
          </div>
          <span
            v-if="!hasAnyStats"
            class="text-[9px] text-gray-500 dark:text-gray-400"
          >
            در انتظار ثبت آمار
          </span>
        </div>

        <!-- Team Header Row -->
        <div
          class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 pb-2 border-b border-gray-100 dark:border-gray-800"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <div
              class="shrink-0 w-5 h-5 rounded-full border border-gray-300 bg-primary overflow-hidden"
            >
              <img
                v-if="game?.homeTeam?.team?.logoUrl"
                :src="game.homeTeam.team.logoUrl"
                :alt="homeName"
                class="object-cover w-full h-full"
              />
              <img
                v-else
                :src="teamLogo"
                alt="لوگوی تیم"
                class="object-cover w-full h-full p-0.5"
              />
            </div>
            <span class="text-[11px] font-semibold truncate">{{
              homeName
            }}</span>
          </div>
          <span class="text-[10px] text-gray-400 dark:text-gray-500 px-1">
            مقایسه
          </span>
          <div class="flex items-center justify-end gap-1.5 min-w-0">
            <span class="text-[11px] font-semibold truncate">{{
              awayName
            }}</span>
            <div
              class="shrink-0 w-5 h-5 rounded-full border border-gray-300 bg-primary overflow-hidden"
            >
              <img
                v-if="game?.awayTeam?.team?.logoUrl"
                :src="game.awayTeam.team.logoUrl"
                :alt="awayName"
                class="object-cover w-full h-full"
              />
              <img
                v-else
                :src="teamLogo"
                alt="لوگوی تیم"
                class="object-cover w-full h-full p-0.5"
              />
            </div>
          </div>
        </div>

        <!-- Stat Rows -->
        <div class="divide-y divide-gray-100 dark:divide-gray-800">
          <div
            v-for="row in comparisonRows"
            :key="row.key"
            class="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2.5 text-[11px]"
          >
            <span
              :class="
                cn(
                  'font-semibold tabular-nums text-right',
                  row.homeHighlight &&
                    'text-red-600 dark:text-red-400',
                )
              "
            >
              {{ row.homeVal }}
            </span>
            <span
              class="text-[10px] text-gray-500 dark:text-gray-400 text-center px-2"
            >
              {{ row.label }}
            </span>
            <span
              :class="
                cn(
                  'font-semibold tabular-nums text-left',
                  row.awayHighlight &&
                    'text-red-600 dark:text-red-400',
                )
              "
            >
              {{ row.awayVal }}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
