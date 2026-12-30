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
import type { GameActionKey } from "~/composables/organizer/competition/types";
import type { DropdownOption, GameStatusValue } from "~/store/dropdown/state";
import type {
  GameTeamItem,
  OrganizerGameItem,
} from "~/store/organizer/games/state";
import type { CompetitionAdvisory } from "~/store/organizer/groups/state";

const props = defineProps<{
  game: OrganizerGameItem;
  statuses: DropdownOption<GameStatusValue>[];
  can: {
    create: boolean;
    update: boolean;
    result: boolean;
    delete: boolean;
  };
  createLock: CompetitionAdvisory | null;
  isSuspended: boolean;
}>();

const emit = defineEmits<{
  (e: "action", payload: { key: GameActionKey; game: OrganizerGameItem }): void;
}>();

const statusLabel = (v: GameStatusValue) =>
  props.statuses.find((s) => s.value === v)?.label ?? v;

const periodLabel = (p: number) => (p <= 4 ? `Q${p}` : `OT${p - 4}`);

const statusBadgeClass = (v: GameStatusValue) => {
  if (v === "SCHEDULED") {
    return "border-sky-200/80 bg-sky-50/80 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/40 dark:text-sky-300";
  }
  if (v === "LIVE") {
    return "border-amber-300/80 bg-amber-50/80 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300";
  }
  if (v === "FINISHED") {
    return "border-emerald-200/80 bg-emerald-50/80 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300";
  }
  return "border-border/70 bg-muted/60 text-muted-foreground";
};

const isWinner = (team: GameTeamItem) =>
  props.game.winnerLeagueTeamId !== null &&
  props.game.winnerLeagueTeamId === team.leagueTeamId;

const forfeitTeamName = computed(
  () =>
    [props.game.homeTeam, props.game.awayTeam].find(
      (t) => t.leagueTeamId === props.game.forfeitLeagueTeamId,
    )?.team.name ?? "—",
);

const hasResultPending = computed(() =>
  (props.game.issues ?? []).some((i) => i.code === "RESULT_PENDING"),
);

const hasIssues = computed(() => (props.game.issues?.length ?? 0) > 0);

const issueDotClass = (severity: CompetitionAdvisory["severity"]) => {
  if (severity === "BLOCKER") return "bg-red-500";
  if (severity === "WARNING") return "bg-amber-500";
  return "bg-sky-500";
};

interface ActionItem {
  key: GameActionKey;
  title: string;
  lockMessage: string | null;
  disabled: boolean;
}

const actionList = computed<ActionItem[]>(() => {
  const game = props.game;
  const can = props.can;
  const suspendedMsg = props.isSuspended
    ? "این برگزارکننده در حالت تعلیق قرار دارد."
    : null;
  const list: ActionItem[] = [];

  if (
    game.status === "LIVE" ||
    (game.status === "FINISHED" && game.resultType !== "FORFEIT")
  ) {
    list.push({
      key: "scoresheet",
      title: game.status === "LIVE" ? "اسکورشیت زنده" : "آمار بازی",
      lockMessage: "بخش اسکورشیت زنده در گام بعدی اضافه می‌شود.",
      disabled: true,
    });
  }

  if (game.status === "CANCELED" && !game.rescheduledTo && can.create) {
    const lockMsg = suspendedMsg ?? props.createLock?.message ?? null;
    list.push({
      key: "reschedule",
      title: "برگزاری مجدد",
      lockMessage: lockMsg,
      disabled: Boolean(lockMsg),
    });
  }

  if (game.status !== "CANCELED" && can.result) {
    const lockMsg = suspendedMsg ?? game.resultLock?.message ?? null;
    list.push({
      key: "result",
      title: game.status === "FINISHED" ? "ویرایش نتیجه" : "ثبت نتیجه",
      lockMessage: lockMsg,
      disabled: Boolean(lockMsg),
    });
  }

  if (can.update) {
    const scheduleLockMsg = suspendedMsg ?? game.scheduleLock?.message ?? null;
    list.push({
      key: "schedule",
      title: "ویرایش زمان‌بندی",
      lockMessage: scheduleLockMsg,
      disabled: Boolean(scheduleLockMsg),
    });

    if (game.status === "SCHEDULED") {
      const startLockMsg = suspendedMsg ?? game.startLock?.message ?? null;
      list.push({
        key: "start",
        title: "شروع بازی",
        lockMessage: startLockMsg,
        disabled: Boolean(startLockMsg),
      });
    }

    if (game.status === "SCHEDULED" || game.status === "LIVE") {
      const cancelLockMsg = suspendedMsg ?? game.cancelLock?.message ?? null;
      list.push({
        key: "cancel",
        title: "لغو بازی",
        lockMessage: cancelLockMsg,
        disabled: Boolean(cancelLockMsg),
      });
    }
  }

  if (can.result && game.status === "FINISHED") {
    const clearLockMsg = suspendedMsg ?? game.resultLock?.message ?? null;
    list.push({
      key: "clear",
      title: "پاک کردن نتیجه",
      lockMessage: clearLockMsg,
      disabled: Boolean(clearLockMsg),
    });
  }

  if (can.delete) {
    const deleteLockMsg = suspendedMsg ?? game.deleteLock?.message ?? null;
    list.push({
      key: "delete",
      title: "حذف بازی",
      lockMessage: deleteLockMsg,
      disabled: Boolean(deleteLockMsg),
    });
  }

  return list;
});
</script>

<template>
  <div
    class="flex h-full flex-col gap-3 rounded-3xl border bg-card p-4 shadow-xs! transition-shadow hover:shadow-sm!"
    :class="[
      hasResultPending
        ? 'border-amber-400/90 dark:border-amber-500/70'
        : 'border-border/70',
      game.status === 'CANCELED' ? 'opacity-75' : '',
    ]"
  >
    <!-- Top Meta Row -->
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div
        class="flex min-w-0 items-center gap-1.5 text-[11px] text-muted-foreground"
      >
        <icon-date class="size-3.5 shrink-0" aria-hidden="true" />
        <span class="truncate">
          {{ game.scheduledDate ?? "تاریخ نامشخص" }}
          <template v-if="game.scheduledTime">
            — {{ game.scheduledTime }}
          </template>
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-1">
        <Badge
          variant="secondary"
          class="rounded-full px-2 py-0.5 text-[10px] font-medium"
        >
          #{{ game.id }}
        </Badge>

        <Badge
          v-if="game.group"
          variant="outline"
          class="rounded-full px-2 py-0.5 text-[10px] font-medium"
        >
          {{ game.group.name }}
        </Badge>
        <Badge
          v-else-if="game.bracketSeries"
          variant="outline"
          class="rounded-full border-primary/30 bg-primary/5 px-2 py-0.5 text-[10px] font-medium text-primary"
        >
          حذفی · دور {{ game.bracketSeries.roundNumber }}
          <template v-if="game.bracketSeries.gameNumberInSeries">
            (بازی {{ game.bracketSeries.gameNumberInSeries }})
          </template>
        </Badge>

        <Badge
          v-if="game.resultType === 'FORFEIT'"
          variant="outline"
          class="rounded-full border-amber-300/80 bg-amber-50/70 px-2 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300"
        >
          فورفیت
        </Badge>

        <Tooltip :disabled="!game.cancelReason">
          <TooltipTrigger as-child>
            <Badge
              variant="outline"
              class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
              :class="statusBadgeClass(game.status)"
            >
              {{ statusLabel(game.status) }}
              <template v-if="game.status === 'LIVE' && game.currentPeriod">
                · {{ periodLabel(game.currentPeriod) }}
              </template>
            </Badge>
          </TooltipTrigger>
          <TooltipContent v-if="game.cancelReason" side="top">
            {{ game.cancelReason }}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>

    <!-- Teams & Score Row -->
    <div class="flex items-center justify-between gap-2 pt-1">
      <!-- Home Team (Right in RTL) -->
      <Tooltip>
        <TooltipTrigger as-child>
          <div
            class="flex min-w-0 flex-1 cursor-default flex-col items-center gap-1 text-center"
          >
            <div
              class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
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
            <span
              class="w-full truncate text-xs"
              :class="[
                isWinner(game.homeTeam)
                  ? 'font-bold text-foreground'
                  : 'font-medium text-foreground/90',
                game.status === 'CANCELED' ? 'line-through' : '',
                game.homeTeam.teamStatus === 'DELETED' ? 'opacity-60' : '',
              ]"
            >
              {{ game.homeTeam.team.name }}
            </span>
            <span class="w-full truncate text-[10.5px] text-muted-foreground">
              {{ game.homeTeam.organization?.name ?? "—" }}
            </span>
            <Badge
              v-if="game.homeTeam.teamStatus === 'DELETED'"
              variant="outline"
              class="rounded-full border-destructive/40 bg-destructive/10 px-1.5 py-0 text-[9.5px] text-destructive"
            >
              حذف‌شده
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          class="max-w-60 rounded-2xl border border-border/60 bg-card p-3 text-card-foreground shadow-lg"
        >
          <div class="flex flex-col items-center gap-2 text-center" dir="rtl">
            <div
              class="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
            >
              <img
                v-if="game.homeTeam.team.logoUrl"
                :src="game.homeTeam.team.logoUrl"
                :alt="`لوگوی ${game.homeTeam.team.name}`"
                class="h-full w-full object-cover"
              />
              <icon-users
                v-else
                class="size-7 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
            <div class="flex flex-col gap-0.5">
              <span class="text-xs font-bold leading-5 text-foreground">
                {{ game.homeTeam.team.name }}
              </span>
              <span class="text-[11px] leading-4 text-muted-foreground">
                {{ game.homeTeam.organization?.name ?? "—" }}
              </span>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>

      <!-- Center Score or VS -->
      <div class="flex shrink-0 flex-col items-center gap-1">
        <div
          v-if="game.homeScore !== null && game.awayScore !== null"
          class="flex items-center gap-1.5"
        >
          <div
            class="flex min-w-10 items-center justify-center rounded-xl border px-2.5 py-1.5 text-sm font-bold"
            :class="
              isWinner(game.homeTeam)
                ? 'border-emerald-300/80 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-border/60 bg-muted/50 text-foreground/80'
            "
          >
            {{ game.homeScore }}
          </div>
          <span class="text-xs font-bold text-muted-foreground">:</span>
          <div
            class="flex min-w-10 items-center justify-center rounded-xl border px-2.5 py-1.5 text-sm font-bold"
            :class="
              isWinner(game.awayTeam)
                ? 'border-emerald-300/80 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-border/60 bg-muted/50 text-foreground/80'
            "
          >
            {{ game.awayScore }}
          </div>
        </div>
        <span v-else class="text-xs font-bold text-muted-foreground">VS</span>

        <span
          v-if="game.scheduledTime"
          class="text-[10.5px] text-muted-foreground"
        >
          {{ game.scheduledTime }}
        </span>
      </div>

      <!-- Away Team (Left in RTL) -->
      <Tooltip>
        <TooltipTrigger as-child>
          <div
            class="flex min-w-0 flex-1 cursor-default flex-col items-center gap-1 text-center"
          >
            <div
              class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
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
            <span
              class="w-full truncate text-xs"
              :class="[
                isWinner(game.awayTeam)
                  ? 'font-bold text-foreground'
                  : 'font-medium text-foreground/90',
                game.status === 'CANCELED' ? 'line-through' : '',
                game.awayTeam.teamStatus === 'DELETED' ? 'opacity-60' : '',
              ]"
            >
              {{ game.awayTeam.team.name }}
            </span>
            <span class="w-full truncate text-[10.5px] text-muted-foreground">
              {{ game.awayTeam.organization?.name ?? "—" }}
            </span>
            <Badge
              v-if="game.awayTeam.teamStatus === 'DELETED'"
              variant="outline"
              class="rounded-full border-destructive/40 bg-destructive/10 px-1.5 py-0 text-[9.5px] text-destructive"
            >
              حذف‌شده
            </Badge>
          </div>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          class="max-w-60 rounded-2xl border border-border/60 bg-card p-3 text-card-foreground shadow-lg"
        >
          <div class="flex flex-col items-center gap-2 text-center" dir="rtl">
            <div
              class="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
            >
              <img
                v-if="game.awayTeam.team.logoUrl"
                :src="game.awayTeam.team.logoUrl"
                :alt="`لوگوی ${game.awayTeam.team.name}`"
                class="h-full w-full object-cover"
              />
              <icon-users
                v-else
                class="size-7 text-muted-foreground"
                aria-hidden="true"
              />
            </div>
            <div class="flex flex-col gap-0.5">
              <span class="text-xs font-bold leading-5 text-foreground">
                {{ game.awayTeam.team.name }}
              </span>
              <span class="text-[11px] leading-4 text-muted-foreground">
                {{ game.awayTeam.organization?.name ?? "—" }}
              </span>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </div>

    <!-- Result Note -->
    <p
      v-if="game.resultNote"
      class="rounded-2xl bg-muted/45 px-3 py-1.5 text-[11px] leading-5 text-muted-foreground"
    >
      یادداشت نتیجه: {{ game.resultNote }}
    </p>

    <!-- Bottom Action Bar -->
    <div
      class="mt-auto flex flex-wrap items-center justify-end gap-1.5 border-t border-border/60 pt-3"
    >
      <!-- Info / Warnings Menu -->
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            class="relative size-8 cursor-pointer rounded-full"
            aria-label="اطلاعات بازی"
          >
            <icon-info-circle
              class="size-3.5"
              :class="hasIssues ? 'text-amber-600 dark:text-amber-400' : ''"
              aria-hidden="true"
            />
            <span
              v-if="hasIssues"
              class="absolute top-1 right-1 size-1.5 rounded-full bg-amber-500"
              aria-hidden="true"
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          dir="rtl"
          class="flex max-w-80 min-w-60 flex-col gap-1 rounded-2xl p-2 text-[11.5px]"
        >
          <DropdownMenuLabel
            class="px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground"
          >
            جزئیات و هشدارهای بازی
          </DropdownMenuLabel>

          <DropdownMenuItem
            class="pointer-events-none gap-2 rounded-lg px-1.5 py-1 text-[11px] focus:bg-transparent"
          >
            <span class="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
            <span>
              {{ game.homeTeam.team.name }} — {{ game.awayTeam.team.name }}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            class="pointer-events-none gap-2 rounded-lg px-1.5 py-1 text-[11px] focus:bg-transparent"
          >
            <span class="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
            <span>
              {{ game.scheduledDate ?? "تاریخ نامشخص" }}
              <template v-if="game.scheduledTime">
                — {{ game.scheduledTime }}
              </template>
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="game.group"
            class="pointer-events-none gap-2 rounded-lg px-1.5 py-1 text-[11px] focus:bg-transparent"
          >
            <span class="size-2 shrink-0 rounded-full bg-muted-foreground/50" />
            <span>گروه: {{ game.group.name }}</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground/50"
            />
            <span>
              وضعیت: {{ statusLabel(game.status) }}
              <template v-if="game.cancelReason">
                — {{ game.cancelReason }}
              </template>
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="game.resultType === 'FORFEIT'"
            class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span class="mt-1.5 size-2 shrink-0 rounded-full bg-amber-500" />
            <span>
              فورفیت: تیم {{ forfeitTeamName }} حاضر نشد؛ نتیجه
              {{ Math.max(game.homeScore ?? 0, game.awayScore ?? 0) }} بر
              {{ Math.min(game.homeScore ?? 0, game.awayScore ?? 0) }} ثبت شده
              است.
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="game.rescheduledTo"
            class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span class="mt-1.5 size-2 shrink-0 rounded-full bg-sky-500" />
            <span>
              این بازی کنسل شده است؛ بازی جایگزین: شماره
              {{ game.rescheduledTo.id }}.
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="game.rescheduledFrom"
            class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span class="mt-1.5 size-2 shrink-0 rounded-full bg-sky-500" />
            <span>
              این بازی جایگزین بازی کنسل‌شده‌ی شماره
              {{ game.rescheduledFrom.id }} است.
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="game.resultNote"
            class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground/50"
            />
            <span>یادداشت نتیجه: {{ game.resultNote }}</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-for="(issue, i) in game.issues ?? []"
            :key="`${issue.code}-${i}`"
            class="pointer-events-none items-start gap-2 rounded-lg px-1.5 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full"
              :class="issueDotClass(issue.severity)"
            />
            <span>{{ issue.message }}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <!-- Action Buttons -->
      <Tooltip v-for="a in actionList" :key="a.key">
        <TooltipTrigger as-child>
          <span class="inline-flex">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              class="size-8 rounded-full"
              :class="
                a.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              "
              :disabled="a.disabled"
              :aria-label="a.title"
              @click="!a.disabled && emit('action', { key: a.key, game })"
            >
              <icon-clipboard
                v-if="a.key === 'scoresheet'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-refresh
                v-else-if="a.key === 'reschedule'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-document-edit
                v-else-if="a.key === 'result'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-date
                v-else-if="a.key === 'schedule'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-check-circle
                v-else-if="a.key === 'start'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-close-circle
                v-else-if="a.key === 'cancel'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-close
                v-else-if="a.key === 'clear'"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-trash
                v-else-if="a.key === 'delete'"
                class="size-3.5"
                aria-hidden="true"
              />
            </Button>
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">
          {{ a.lockMessage ?? a.title }}
        </TooltipContent>
      </Tooltip>
    </div>
  </div>
</template>
