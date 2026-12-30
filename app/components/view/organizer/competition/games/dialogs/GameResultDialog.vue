<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { ResultFormState } from "~/composables/organizer/competition/types";
import type { OrganizerGameItem } from "~/store/organizer/games/state";

const FORFEIT_DISPLAY_SCORE = 20;
const MAX_NOTE_LENGTH = 5000;

const props = withDefaults(
  defineProps<{
    open: boolean;
    target: OrganizerGameItem | null;
    loading?: boolean;
  }>(),
  {
    loading: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", form: ResultFormState): void;
}>();

const form = reactive<ResultFormState>({
  type: "NORMAL",
  homeScore: "",
  awayScore: "",
  forfeitId: null,
  note: "",
});

watch(
  () => [props.open, props.target?.id] as const,
  ([isOpen]) => {
    const game = props.target;
    if (!isOpen || !game) return;
    const finished = game.status === "FINISHED";
    form.type =
      finished && game.resultType === "FORFEIT" ? "FORFEIT" : "NORMAL";
    form.homeScore =
      finished && game.resultType === "NORMAL" && game.homeScore !== null
        ? game.homeScore
        : "";
    form.awayScore =
      finished && game.resultType === "NORMAL" && game.awayScore !== null
        ? game.awayScore
        : "";
    form.forfeitId = game.forfeitLeagueTeamId ?? null;
    form.note = game.resultNote ?? "";
  },
  { immediate: true },
);

const resultIsTie = computed(
  () =>
    form.type === "NORMAL" &&
    form.homeScore !== "" &&
    form.awayScore !== "" &&
    Number(form.homeScore) === Number(form.awayScore),
);

const canSubmit = computed(() => {
  if (props.loading) return false;
  if (form.type === "NORMAL") {
    if (form.homeScore === "" || form.awayScore === "") return false;
    const h = Number(form.homeScore);
    const a = Number(form.awayScore);
    return (
      Number.isInteger(h) &&
      Number.isInteger(a) &&
      h >= 0 &&
      a >= 0 &&
      h !== a
    );
  }
  return form.forfeitId !== null;
});

const forfeitPreview = computed(() => {
  const g = props.target;
  if (!g || form.type !== "FORFEIT" || !form.forfeitId) return "";
  const forfeit =
    g.homeTeam.leagueTeamId === form.forfeitId ? g.homeTeam : g.awayTeam;
  const other = forfeit === g.homeTeam ? g.awayTeam : g.homeTeam;
  return `${forfeit.team.name} ۰ و ${other.team.name} ${FORFEIT_DISPLAY_SCORE.toLocaleString("fa-IR")}`;
});

const handleSubmit = () => {
  if (!canSubmit.value) return;
  emit("submit", { ...form });
};
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent dir="rtl" class="rounded-3xl sm:max-w-md">
      <DialogHeader class="text-right sm:text-right">
        <DialogTitle class="text-sm font-bold text-foreground">
          {{ target?.status === "FINISHED" ? "ویرایش نتیجه بازی" : "ثبت نتیجه بازی" }}
        </DialogTitle>
        <DialogDescription
          v-if="target"
          class="pt-1 text-xs leading-6 text-muted-foreground"
        >
          {{ target.homeTeam.team.name }} — {{ target.awayTeam.team.name }}
        </DialogDescription>
      </DialogHeader>

      <div v-if="target" class="flex flex-col gap-4 py-1">
        <!-- Segmented Toggle: NORMAL / FORFEIT -->
        <div
          class="grid grid-cols-2 gap-1.5 rounded-2xl border border-border/70 bg-card p-1"
        >
          <button
            type="button"
            class="h-8 cursor-pointer rounded-xl text-xs font-semibold transition-all"
            :class="
              form.type === 'NORMAL'
                ? 'bg-primary text-white shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            "
            :disabled="loading"
            @click="form.type = 'NORMAL'"
          >
            عادی
          </button>
          <button
            type="button"
            class="h-8 cursor-pointer rounded-xl text-xs font-semibold transition-all"
            :class="
              form.type === 'FORFEIT'
                ? 'bg-primary text-white shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            "
            :disabled="loading"
            @click="form.type = 'FORFEIT'"
          >
            فورفیت
          </button>
        </div>

        <!-- NORMAL Scores -->
        <template v-if="form.type === 'NORMAL'">
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1.5">
              <Label for="game-home-score" class="truncate text-xs font-semibold">
                {{ target.homeTeam.team.name }}
              </Label>
              <Input
                id="game-home-score"
                v-model="form.homeScore"
                type="number"
                min="0"
                step="1"
                :disabled="loading"
                :aria-invalid="resultIsTie"
                placeholder="۰"
                class="h-10 rounded-xl text-center text-sm font-bold"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <Label for="game-away-score" class="truncate text-xs font-semibold">
                {{ target.awayTeam.team.name }}
              </Label>
              <Input
                id="game-away-score"
                v-model="form.awayScore"
                type="number"
                min="0"
                step="1"
                :disabled="loading"
                :aria-invalid="resultIsTie"
                placeholder="۰"
                class="h-10 rounded-xl text-center text-sm font-bold"
              />
            </div>
          </div>

          <p v-if="resultIsTie" class="text-[11.5px] font-medium text-destructive">
            در بسکتبال نتیجه‌ی مساوی ثبت نمی‌شود.
          </p>
        </template>

        <!-- FORFEIT Radio Cards -->
        <template v-else>
          <div class="flex flex-col gap-2">
            <span class="text-xs font-semibold text-foreground">
              تیم فورفیت‌کننده را انتخاب کنید:
            </span>
            <button
              v-for="team in [target.homeTeam, target.awayTeam]"
              :key="team.leagueTeamId"
              type="button"
              :disabled="loading"
              class="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-3 text-right transition-all"
              :class="
                form.forfeitId === team.leagueTeamId
                  ? 'border-primary bg-primary/5 ring-1 ring-primary/40'
                  : 'border-border/70 bg-card hover:bg-muted/40'
              "
              @click="form.forfeitId = team.leagueTeamId"
            >
              <div class="flex min-w-0 flex-col">
                <span class="truncate text-xs font-bold text-foreground">
                  {{ team.team.name }}
                </span>
                <span class="truncate text-[10.5px] text-muted-foreground">
                  {{ team.organization?.name ?? "—" }}
                </span>
              </div>
              <span
                class="flex size-4.5 shrink-0 items-center justify-center rounded-full border"
                :class="
                  form.forfeitId === team.leagueTeamId
                    ? 'border-primary'
                    : 'border-muted-foreground/50'
                "
              >
                <span
                  v-if="form.forfeitId === team.leagueTeamId"
                  class="size-2.5 rounded-full bg-primary"
                />
              </span>
            </button>
          </div>

          <p
            v-if="forfeitPreview"
            class="rounded-xl bg-muted/50 px-3 py-2 text-[11.5px] text-muted-foreground"
          >
            نتیجه ثبت‌شده توسط سرور:
            <strong class="text-foreground">{{ forfeitPreview }}</strong>
          </p>
        </template>

        <!-- Result Note -->
        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <Label for="game-result-note" class="text-xs font-medium">
              یادداشت نتیجه (اختیاری)
            </Label>
            <span class="text-[10.5px] text-muted-foreground">
              {{ form.note.length }} / {{ MAX_NOTE_LENGTH }}
            </span>
          </div>
          <Textarea
            id="game-result-note"
            v-model="form.note"
            rows="2"
            :maxlength="MAX_NOTE_LENGTH"
            :disabled="loading"
            placeholder="توضیحات تکمیلی در مورد نتیجه بازی..."
            class="resize-none rounded-2xl text-xs leading-6"
          />
        </div>
      </div>

      <DialogFooter
        class="flex flex-row items-center justify-end gap-2 pt-2 sm:justify-end"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="loading"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>
        <Button
          type="button"
          size="sm"
          :disabled="!canSubmit"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
          @click="handleSubmit"
        >
          <Spinner v-if="loading" class="size-3.5" />
          <icon-check v-else class="size-3.5" aria-hidden="true" />
          <span>ثبت نتیجه</span>
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
