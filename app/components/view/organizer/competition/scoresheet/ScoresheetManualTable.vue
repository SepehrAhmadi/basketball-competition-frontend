<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  ManualStatRowPayload,
  OrganizerScoresheetData,
  ScoresheetPlayerRow,
} from "~/store/organizer/scoresheet/state";

const props = defineProps<{
  scoresheet: OrganizerScoresheetData;
  canEdit: boolean;
  mutating: boolean;
}>();

const emit = defineEmits<{
  (e: "save", stats: ManualStatRowPayload[]): void;
  (e: "invalid", message: string): void;
  (e: "back-to-live"): void;
}>();

const statFields = [
  "fg2m",
  "fg2a",
  "fg3m",
  "fg3a",
  "ftm",
  "fta",
  "orb",
  "drb",
  "ast",
  "stl",
  "blk",
  "tov",
  "pf",
] as const;

type StatField = (typeof statFields)[number];

interface DraftRow {
  leagueTeamMemberId: number;
  jerseyNumber: number | null;
  fullName: string;
  isStarter: boolean;
  isOnCourt: boolean;
  points: number;
  trb: number;
  fgPct: number | null;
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
}

const homeDraft = ref<DraftRow[]>([]);
const awayDraft = ref<DraftRow[]>([]);

const toDraftRow = (r: ScoresheetPlayerRow): DraftRow => ({
  leagueTeamMemberId: r.leagueTeamMemberId,
  jerseyNumber: r.jerseyNumber,
  fullName: r.fullName,
  isStarter: Boolean(r.isStarter),
  isOnCourt: Boolean(r.isOnCourt),
  points: r.points ?? 0,
  trb: r.trb ?? 0,
  fgPct: r.fgPct ?? null,
  fg2m: r.fg2m ?? 0,
  fg2a: r.fg2a ?? 0,
  fg3m: r.fg3m ?? 0,
  fg3a: r.fg3a ?? 0,
  ftm: r.ftm ?? 0,
  fta: r.fta ?? 0,
  orb: r.orb ?? 0,
  drb: r.drb ?? 0,
  ast: r.ast ?? 0,
  stl: r.stl ?? 0,
  blk: r.blk ?? 0,
  tov: r.tov ?? 0,
  pf: r.pf ?? 0,
});

watch(
  () => props.scoresheet,
  (s) => {
    if (!s) return;
    homeDraft.value = (s.rosters?.home ?? []).map(toDraftRow);
    awayDraft.value = (s.rosters?.away ?? []).map(toDraftRow);
  },
  { immediate: true },
);

const isLiveReadOnly = computed(
  () => props.scoresheet?.game?.status === "LIVE",
);

const editable = computed(
  () =>
    !isLiveReadOnly.value &&
    props.canEdit &&
    !props.scoresheet?.statsLock,
);

const rowPoints = (r: DraftRow) =>
  2 * (Number(r.fg2m) || 0) + 3 * (Number(r.fg3m) || 0) + (Number(r.ftm) || 0);

const rowRebounds = (r: DraftRow) =>
  (Number(r.orb) || 0) + (Number(r.drb) || 0);

const sumTeamPoints = (rows: DraftRow[]) =>
  rows.reduce((sum, r) => sum + rowPoints(r), 0);

const sumTeamRebounds = (rows: DraftRow[]) =>
  rows.reduce((sum, r) => sum + rowRebounds(r), 0);

const sumField = (rows: DraftRow[], field: StatField) =>
  rows.reduce((sum, r) => sum + (Number(r[field]) || 0), 0);

const countStarters = (rows: DraftRow[]) =>
  rows.filter((r) => Boolean(r.isStarter)).length;

const onStarterToggle = (rows: DraftRow[], row: DraftRow, next: boolean) => {
  if (!editable.value) return;
  if (next && !row.isStarter && countStarters(rows) >= 5) {
    emit("invalid", "حداکثر ۵ بازیکن شروع‌کننده برای هر تیم قابل انتخاب است.");
    return;
  }
  row.isStarter = next;
};

const sides = computed(() => {
  const g = props.scoresheet.game;
  return [
    {
      key: "home",
      teamName: g.homeTeam.team.name,
      logoUrl: g.homeTeam.team.logoUrl,
      officialScore: g.homeScore,
      sumPoints: sumTeamPoints(homeDraft.value),
      sumRebounds: sumTeamRebounds(homeDraft.value),
      startersCount: countStarters(homeDraft.value),
      totals: props.scoresheet.teamStats?.home ?? null,
      rows: homeDraft.value,
    },
    {
      key: "away",
      teamName: g.awayTeam.team.name,
      logoUrl: g.awayTeam.team.logoUrl,
      officialScore: g.awayScore,
      sumPoints: sumTeamPoints(awayDraft.value),
      sumRebounds: sumTeamRebounds(awayDraft.value),
      startersCount: countStarters(awayDraft.value),
      totals: props.scoresheet.teamStats?.away ?? null,
      rows: awayDraft.value,
    },
  ];
});

const hasAnyMismatch = computed(() =>
  sides.value.some(
    (s) => s.officialScore !== null && s.sumPoints !== s.officialScore,
  ),
);

const submit = () => {
  const all = [...homeDraft.value, ...awayDraft.value];
  for (const r of all) {
    for (const f of statFields) {
      const val = Number(r[f]);
      if (!Number.isInteger(val) || val < 0 || val > 200) {
        emit("invalid", `مقدار واردشده برای ${r.fullName} نامعتبر است.`);
        return;
      }
    }
    if (r.fg2m > r.fg2a || r.fg3m > r.fg3a || r.ftm > r.fta) {
      emit(
        "invalid",
        `تعداد شوت موفق برای ${r.fullName} نمی‌تواند از تعداد اقدام بیشتر باشد.`,
      );
      return;
    }
  }

  const payload: ManualStatRowPayload[] = all.map((r) => ({
    leagueTeamMemberId: r.leagueTeamMemberId,
    isStarter: r.isStarter,
    fg2m: Number(r.fg2m),
    fg2a: Number(r.fg2a),
    fg3m: Number(r.fg3m),
    fg3a: Number(r.fg3a),
    ftm: Number(r.ftm),
    fta: Number(r.fta),
    orb: Number(r.orb),
    drb: Number(r.drb),
    ast: Number(r.ast),
    stl: Number(r.stl),
    blk: Number(r.blk),
    tov: Number(r.tov),
    pf: Number(r.pf),
  }));

  emit("save", payload);
};

defineExpose({ submit });
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Score Mismatch Warning -->
    <Alert
      v-if="!isLiveReadOnly && hasAnyMismatch"
      class="rounded-2xl border-amber-300/70 bg-amber-50/70 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
    >
      <AlertDescription class="text-xs leading-5">
        مجموع امتیاز بازیکنان با نتیجه‌ی ثبت‌شده‌ی بازی تفاوت دارد (ذخیره مجاز
        است).
      </AlertDescription>
    </Alert>

    <!-- Team Box-Score Cards -->
    <div
      v-for="side in sides"
      :key="side.key"
      class="rounded-3xl border border-border/70 bg-card p-4 shadow-xs!"
    >
      <!-- Header -->
      <div
        class="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-3"
      >
        <div class="flex min-w-0 items-center gap-2">
          <div
            class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
          >
            <img
              v-if="side.logoUrl"
              :src="side.logoUrl"
              :alt="`لوگوی ${side.teamName}`"
              class="h-full w-full object-cover"
            />
            <icon-users
              v-else
              class="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
          <span class="truncate text-sm font-bold text-foreground">
            {{ side.teamName }}
          </span>
        </div>

        <Badge
          variant="outline"
          class="rounded-full px-3 py-1 text-[11px] font-semibold tabular-nums"
          :class="
            !isLiveReadOnly &&
            side.officialScore !== null &&
            side.sumPoints !== side.officialScore
              ? 'border-amber-300/80 bg-amber-50/80 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300'
              : 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
          "
        >
          جمع امتیاز آمار: {{ side.sumPoints }}
          <template v-if="side.officialScore !== null">
            / نتیجه‌ی بازی: {{ side.officialScore }}
          </template>
        </Badge>
      </div>

      <!-- Empty Roster -->
      <div
        v-if="side.rows.length === 0"
        class="py-8 text-center text-xs text-muted-foreground"
      >
        بازیکنی در راستر این تیم برای این بازی ثبت نشده است.
      </div>

      <!-- Mode A: Read-Only Live Box Score -->
      <div v-else-if="isLiveReadOnly" class="overflow-x-auto">
        <Table class="scoresheet-table text-xs">
          <TableHeader>
            <TableRow class="hover:bg-transparent">
              <TableHead
                class="sticky right-0 z-10 min-w-44 bg-card text-right font-semibold"
              >
                بازیکن
              </TableHead>
              <TableHead class="text-center font-semibold">وضعیت</TableHead>
              <TableHead class="text-center font-semibold">PTS</TableHead>
              <TableHead class="text-center font-semibold">2P</TableHead>
              <TableHead class="text-center font-semibold">3P</TableHead>
              <TableHead class="text-center font-semibold">FT</TableHead>
              <TableHead class="text-center font-semibold">FG%</TableHead>
              <TableHead class="text-center font-semibold">REB</TableHead>
              <TableHead class="text-center font-semibold">ORB</TableHead>
              <TableHead class="text-center font-semibold">DRB</TableHead>
              <TableHead class="text-center font-semibold">AST</TableHead>
              <TableHead class="text-center font-semibold">STL</TableHead>
              <TableHead class="text-center font-semibold">BLK</TableHead>
              <TableHead class="text-center font-semibold">TOV</TableHead>
              <TableHead class="text-center font-semibold">PF</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow
              v-for="row in side.rows"
              :key="row.leagueTeamMemberId"
              class="group"
            >
              <TableCell
                class="sticky right-0 z-10 whitespace-nowrap bg-card text-right font-semibold text-foreground"
              >
                {{ row.jerseyNumber ?? "—" }} · {{ row.fullName }}
              </TableCell>
              <TableCell class="text-center whitespace-nowrap">
                <Badge
                  v-if="row.isOnCourt"
                  variant="outline"
                  class="rounded-full border-emerald-200/80 bg-emerald-50/80 px-2 py-0 text-[10px] font-medium text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                >
                  داخل زمین
                </Badge>
                <span v-else class="text-[11px] text-muted-foreground">
                  نیمکت
                </span>
              </TableCell>
              <TableCell class="text-center font-bold tabular-nums">
                {{ row.points }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.fg2m }}/{{ row.fg2a }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.fg3m }}/{{ row.fg3a }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.ftm }}/{{ row.fta }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.fgPct !== null ? `${row.fgPct}%` : "—" }}
              </TableCell>
              <TableCell class="text-center font-semibold tabular-nums">
                {{ row.trb }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.orb }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.drb }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.ast }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.stl }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.blk }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.tov }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ row.pf }}
              </TableCell>
            </TableRow>

            <!-- Team Totals -->
            <TableRow
              v-if="side.totals"
              class="bg-muted/60 font-bold hover:bg-muted/60"
            >
              <TableCell
                colspan="2"
                class="sticky right-0 z-10 bg-muted/60 text-right"
              >
                جمع کل تیم
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.points }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.fg2m }}/{{ side.totals.fg2a }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.fg3m }}/{{ side.totals.fg3a }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.ftm }}/{{ side.totals.fta }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{
                  side.totals.fgPct !== null ? `${side.totals.fgPct}%` : "—"
                }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.trb }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.orb }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.drb }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.ast }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.stl }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.blk }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.tov }}
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.totals.pf }}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      <!-- Mode B: Editable Post-Game Manual Box Score -->
      <div v-else class="overflow-x-auto">
        <Table class="scoresheet-table text-xs">
          <TableHeader>
            <TableRow class="hover:bg-transparent">
              <TableHead
                class="sticky right-0 z-10 min-w-44 bg-card text-right font-semibold"
              >
                بازیکن
              </TableHead>
              <TableHead class="text-center font-semibold">شروع</TableHead>
              <TableHead class="text-center font-semibold">PTS</TableHead>
              <TableHead class="text-center font-semibold">2PM</TableHead>
              <TableHead class="text-center font-semibold">2PA</TableHead>
              <TableHead class="text-center font-semibold">3PM</TableHead>
              <TableHead class="text-center font-semibold">3PA</TableHead>
              <TableHead class="text-center font-semibold">FTM</TableHead>
              <TableHead class="text-center font-semibold">FTA</TableHead>
              <TableHead class="text-center font-semibold">REB</TableHead>
              <TableHead class="text-center font-semibold">ORB</TableHead>
              <TableHead class="text-center font-semibold">DRB</TableHead>
              <TableHead class="text-center font-semibold">AST</TableHead>
              <TableHead class="text-center font-semibold">STL</TableHead>
              <TableHead class="text-center font-semibold">BLK</TableHead>
              <TableHead class="text-center font-semibold">TOV</TableHead>
              <TableHead class="text-center font-semibold">PF</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in side.rows" :key="row.leagueTeamMemberId">
              <TableCell
                class="sticky right-0 z-10 whitespace-nowrap bg-card text-right font-semibold text-foreground"
              >
                {{ row.jerseyNumber ?? "—" }} · {{ row.fullName }}
              </TableCell>

              <TableCell class="text-center whitespace-nowrap">
                <template v-if="!editable">
                  <Badge
                    variant="outline"
                    class="rounded-full px-2 py-0 text-[10px] font-medium"
                    :class="
                      row.isStarter
                        ? 'border-emerald-200/80 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border-border/70 bg-muted/50 text-muted-foreground'
                    "
                  >
                    {{ row.isStarter ? "شروع‌کننده" : "نیمکت" }}
                  </Badge>
                </template>
                <div v-else class="flex items-center justify-center">
                  <Checkbox
                    :model-value="row.isStarter"
                    :disabled="
                      !editable || (!row.isStarter && side.startersCount >= 5)
                    "
                    :aria-label="`شروع‌کننده: ${row.fullName}`"
                    @update:model-value="
                      (val) => onStarterToggle(side.rows, row, val === true)
                    "
                  />
                </div>
              </TableCell>

              <TableCell class="text-center font-bold tabular-nums">
                {{ rowPoints(row) }}
              </TableCell>

              <template v-for="field in statFields" :key="field">
                <TableCell
                  v-if="field === 'orb'"
                  class="text-center font-semibold tabular-nums"
                >
                  {{ rowRebounds(row) }}
                </TableCell>
                <TableCell class="px-1 text-center">
                  <input
                    v-model.number="row[field]"
                    type="number"
                    min="0"
                    max="200"
                    :disabled="!editable || mutating"
                    class="no-spinner h-7.5 w-12 rounded-lg border border-input bg-card px-1 text-center text-xs font-medium text-foreground tabular-nums transition outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-55"
                  />
                </TableCell>
              </template>
            </TableRow>

            <!-- Team Totals -->
            <TableRow class="bg-muted/60 font-bold hover:bg-muted/60">
              <TableCell
                colspan="2"
                class="sticky right-0 z-10 bg-muted/60 text-right"
              >
                جمع کل تیم
              </TableCell>
              <TableCell class="text-center tabular-nums">
                {{ side.sumPoints }}
              </TableCell>
              <template v-for="field in statFields" :key="field">
                <TableCell
                  v-if="field === 'orb'"
                  class="text-center tabular-nums"
                >
                  {{ side.sumRebounds }}
                </TableCell>
                <TableCell class="px-1 text-center tabular-nums">
                  {{ sumField(side.rows, field) }}
                </TableCell>
              </template>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  </div>
</template>

<style scoped>
.no-spinner::-webkit-inner-spin-button,
.no-spinner::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
.no-spinner {
  -moz-appearance: textfield;
  appearance: textfield;
}
</style>
