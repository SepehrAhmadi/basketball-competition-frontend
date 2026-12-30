<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  bestOfShort,
  organizerRoundLabel,
  organizerSeriesStatusBadgeClass,
  organizerSeriesStatusLabel,
} from "~/composables/organizer/competition/bracketPreview";
import type { GameActionKey } from "~/composables/organizer/competition/types";
import type { DropdownOption, GameStatusValue } from "~/store/dropdown/state";
import type { BracketSeriesItem } from "~/store/organizer/brackets/state";
import type { OrganizerGameItem } from "~/store/organizer/games/state";
import GameCard from "../../games/GameCard.vue";

const props = withDefaults(
  defineProps<{
    open: boolean;
    series: BracketSeriesItem | null;
    totalRounds: number;
    games: OrganizerGameItem[];
    gamesLoading: boolean;
    statuses: DropdownOption<GameStatusValue>[];
    can: {
      create: boolean;
      update: boolean;
      result: boolean;
      delete: boolean;
    };
    submitting?: boolean;
    isSuspended?: boolean;
    resetTick?: number;
  }>(),
  {
    submitting: false,
    isSuspended: false,
    resetTick: 0,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (
    e: "create-game",
    payload: {
      homeLeagueTeamId: number;
      awayLeagueTeamId: number;
      scheduledDate: string | null;
      scheduledTime: string | null;
      rescheduledFromGameId?: number | null;
    },
  ): void;
  (
    e: "update-schedule",
    payload: {
      gameId: number;
      scheduledDate: string | null;
      scheduledTime: string | null;
    },
  ): void;
  (e: "game-action", payload: { key: GameActionKey; game: OrganizerGameItem }): void;
  (e: "invalid", message: string): void;
}>();

const formMode = ref<"create" | "edit" | "reschedule" | null>(null);
const editingGame = ref<OrganizerGameItem | null>(null);
const rescheduleSource = ref<OrganizerGameItem | null>(null);
const swapped = ref(false);
const formDate = ref("");
const formTime = ref("");

const roundTitle = computed(() =>
  props.series
    ? organizerRoundLabel(props.series.roundNumber, props.totalRounds)
    : "",
);

const sheetTitle = computed(() =>
  props.series
    ? `مدیریت بازی‌های سری — ${roundTitle.value} (بازی ${props.series.slot})`
    : "مدیریت بازی‌های سری",
);

const homeTeam = computed(() => {
  if (!props.series) return null;
  return swapped.value ? props.series.teamB : props.series.teamA;
});

const awayTeam = computed(() => {
  if (!props.series) return null;
  return swapped.value ? props.series.teamA : props.series.teamB;
});

const homeTeamName = computed(() => homeTeam.value?.team?.name ?? "—");
const awayTeamName = computed(() => awayTeam.value?.team?.name ?? "—");

const addGameLockMessage = computed<string | null>(() => {
  if (props.isSuspended) return "این برگزارکننده در حالت تعلیق قرار دارد.";
  return props.series?.addGameLock?.message ?? null;
});

const dateTimeMismatch = computed(
  () => Boolean(formDate.value) !== Boolean(formTime.value),
);

const closeForm = () => {
  formMode.value = null;
  editingGame.value = null;
  rescheduleSource.value = null;
  formDate.value = "";
  formTime.value = "";
  swapped.value = false;
};

const openCreateForm = () => {
  if (addGameLockMessage.value) return;
  closeForm();
  formMode.value = "create";
};

const swapHomeAway = () => {
  swapped.value = !swapped.value;
};

const onGameCardAction = (key: GameActionKey, game: OrganizerGameItem) => {
  if (key === "schedule") {
    closeForm();
    formMode.value = "edit";
    editingGame.value = game;
    formDate.value = game.scheduledDate ?? "";
    formTime.value = game.scheduledTime ?? "";
    return;
  }
  if (key === "reschedule") {
    closeForm();
    formMode.value = "reschedule";
    rescheduleSource.value = game;
    swapped.value =
      game.homeTeam.leagueTeamId === props.series?.teamB.leagueTeamId;
    return;
  }
  emit("game-action", { key, game });
};

const submitInlineForm = () => {
  if (props.submitting) return;
  const date = formDate.value || null;
  const time = formTime.value || null;
  if ((date === null) !== (time === null)) {
    emit("invalid", "تاریخ و ساعت بازی باید همزمان وارد شوند.");
    return;
  }

  if (formMode.value === "edit" && editingGame.value) {
    emit("update-schedule", {
      gameId: editingGame.value.id,
      scheduledDate: date,
      scheduledTime: time,
    });
    return;
  }

  if (!homeTeam.value?.leagueTeamId || !awayTeam.value?.leagueTeamId) return;
  emit("create-game", {
    homeLeagueTeamId: homeTeam.value.leagueTeamId,
    awayLeagueTeamId: awayTeam.value.leagueTeamId,
    scheduledDate: date,
    scheduledTime: time,
    ...(formMode.value === "reschedule" && rescheduleSource.value
      ? { rescheduledFromGameId: rescheduleSource.value.id }
      : {}),
  });
};

watch(
  () => props.resetTick,
  () => {
    closeForm();
  },
);

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) closeForm();
  },
);

watch(
  () => props.series?.id,
  () => {
    closeForm();
  },
);
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    description="بازی‌های این سری حذفی را ثبت، زمان‌بندی یا مدیریت کنید."
    sheet-content-class="w-full sm:max-w-2xl p-0 gap-0"
    drawer-content-class="h-[88vh] max-h-[88vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <div
      v-if="series"
      class="flex flex-col gap-4 overflow-y-auto px-5 py-4"
      dir="rtl"
    >
      <!-- Series Scoreboard Summary -->
      <div
        class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/40 p-3.5"
      >
        <div
          class="flex min-w-0 flex-wrap items-center gap-2 text-xs font-bold text-foreground"
        >
          <span class="truncate">{{ series.teamA.team?.name ?? "نامشخص" }}</span>
          <span
            class="shrink-0 rounded-lg border border-border/60 bg-background px-2 py-0.5 text-xs font-bold"
          >
            {{ series.winsA }} - {{ series.winsB }}
          </span>
          <span class="truncate">{{ series.teamB.team?.name ?? "نامشخص" }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            variant="secondary"
            class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
          >
            {{ bestOfShort(series.bestOf) }}
          </Badge>
          <Badge
            variant="outline"
            class="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            :class="organizerSeriesStatusBadgeClass(series.status)"
          >
            {{ organizerSeriesStatusLabel(series.status) }}
          </Badge>

          <Tooltip v-if="can.create" :disabled="!addGameLockMessage">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  size="sm"
                  :disabled="Boolean(addGameLockMessage) || submitting"
                  class="h-7 gap-1 rounded-full bg-primary px-3 text-[11px] font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
                  :class="
                    Boolean(addGameLockMessage) || submitting
                      ? 'opacity-55'
                      : 'cursor-pointer'
                  "
                  @click="openCreateForm()"
                >
                  <icon-plus class="size-3" aria-hidden="true" />
                  <span>افزودن بازی</span>
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent v-if="addGameLockMessage" side="top">
              {{ addGameLockMessage }}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      <!-- Inline Create / Edit Schedule / Reschedule Form -->
      <div
        v-if="formMode !== null"
        class="flex flex-col gap-3 rounded-2xl border border-border/70 bg-card p-3.5 shadow-xs!"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold text-foreground">
            {{
              formMode === "edit"
                ? "ویرایش زمان‌بندی بازی"
                : formMode === "reschedule"
                  ? `برگزاری مجدد بازی شماره ${rescheduleSource?.id}`
                  : "ثبت بازی جدید در سری"
            }}
          </span>

          <Button
            v-if="formMode !== 'edit'"
            type="button"
            variant="outline"
            size="sm"
            :disabled="submitting"
            class="h-7 cursor-pointer gap-1 rounded-full px-3 text-[11px]"
            @click="swapHomeAway()"
          >
            <icon-exchange class="size-3" aria-hidden="true" />
            <span>جابه‌جایی میزبان/میهمان</span>
          </Button>
        </div>

        <div
          v-if="formMode !== 'edit'"
          class="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-muted/40 px-3 py-2 text-xs"
        >
          <Badge variant="secondary" class="rounded-full px-2.5 py-0.5 text-[11px]">
            میزبان: {{ homeTeamName }}
          </Badge>
          <span class="text-[11px] font-bold text-muted-foreground">VS</span>
          <Badge variant="secondary" class="rounded-full px-2.5 py-0.5 text-[11px]">
            میهمان: {{ awayTeamName }}
          </Badge>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <Label for="series-game-date" class="text-xs font-semibold">
              تاریخ بازی
              <span class="text-[10.5px] font-normal text-muted-foreground">
                (اختیاری)
              </span>
            </Label>
            <ClientOnly>
              <date-picker
                id="series-game-date"
                v-model="formDate"
                simple
                clearable
                :disabled="submitting"
                placeholder="انتخاب تاریخ بازی"
                format="jYYYY/jMM/jDD"
                display-format="jYYYY/jMM/jDD"
                class="default-scroll w-full text-center text-xs"
                color="#005F78"
              />
            </ClientOnly>
          </div>

          <div class="flex flex-col gap-1.5">
            <Label for="series-game-time" class="text-xs font-semibold">
              ساعت بازی
              <span class="text-[10.5px] font-normal text-muted-foreground">
                (اختیاری)
              </span>
            </Label>
            <ClientOnly>
              <date-picker
                id="series-game-time"
                v-model="formTime"
                type="time"
                clearable
                :disabled="submitting"
                placeholder="انتخاب ساعت بازی"
                format="HH:mm"
                display-format="HH:mm"
                class="default-scroll w-full text-center text-xs"
                color="#005F78"
              />
            </ClientOnly>
          </div>
        </div>

        <p
          class="text-[11px] leading-5"
          :class="
            dateTimeMismatch
              ? 'font-medium text-destructive'
              : 'text-muted-foreground'
          "
        >
          {{
            dateTimeMismatch
              ? "تاریخ و ساعت بازی باید همزمان وارد شوند یا هر دو خالی بمانند."
              : "در صورت مشخص‌نبودن زمان برگزاری، می‌توانید هر دو فیلد را خالی بگذارید."
          }}
        </p>

        <div class="flex items-center justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="submitting"
            class="cursor-pointer rounded-full px-4 text-xs"
            @click="closeForm()"
          >
            انصراف
          </Button>
          <Button
            type="button"
            size="sm"
            :disabled="submitting || dateTimeMismatch"
            class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90 disabled:cursor-not-allowed"
            @click="submitInlineForm()"
          >
            <Spinner v-if="submitting" class="size-3.5" />
            <icon-check v-else class="size-3.5" aria-hidden="true" />
            <span>{{ formMode === "edit" ? "ذخیره زمان‌بندی" : "ثبت بازی" }}</span>
          </Button>
        </div>
      </div>

      <!-- Series Games List -->
      <div
        v-if="gamesLoading && games.length === 0"
        class="flex flex-col gap-3"
        aria-hidden="true"
      >
        <Skeleton v-for="i in 2" :key="i" class="h-44 rounded-3xl" />
      </div>

      <div
        v-else-if="games.length === 0"
        class="flex flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-border/70 py-12 text-center text-muted-foreground"
      >
        <icon-row-chart class="size-7 opacity-70" aria-hidden="true" />
        <span class="text-xs">هنوز بازی‌ای برای این سری ثبت نشده است.</span>
      </div>

      <div v-else class="flex flex-col gap-3">
        <GameCard
          v-for="game in games"
          :key="game.id"
          :game="game"
          :statuses="statuses"
          :can="can"
          :create-lock="series.addGameLock"
          :is-suspended="isSuspended"
          @action="onGameCardAction($event.key, $event.game)"
        />
      </div>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-end px-1">
        <Button
          type="button"
          variant="outline"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          بستن
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
