<script setup lang="ts">
import { computed } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { GameFormMode } from "~/composables/organizer/competition/types";
import type { OrganizerGameItem } from "~/store/organizer/games/state";

interface SelectOption {
  value: number;
  label: string;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: GameFormMode;
    title: string;
    groupId: number | null;
    homeId: number | null;
    awayId: number | null;
    date: string;
    time: string;
    editingGame?: OrganizerGameItem | null;
    rescheduleSource?: OrganizerGameItem | null;
    groupOptions: SelectOption[];
    homeOptions: SelectOption[];
    awayOptions: SelectOption[];
    pairCount: number | null;
    pairMax: number;
    pairBlocked: boolean;
    submitting?: boolean;
  }>(),
  {
    editingGame: null,
    rescheduleSource: null,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "update:groupId", value: number | null): void;
  (e: "update:homeId", value: number | null): void;
  (e: "update:awayId", value: number | null): void;
  (e: "update:date", value: string): void;
  (e: "update:time", value: string): void;
  (e: "group-change"): void;
  (e: "swap-teams"): void;
  (e: "submit"): void;
}>();

const sheetDescription = computed(() => {
  if (props.mode === "edit") {
    return "تاریخ و ساعت برگزاری بازی را به‌روزرسانی کنید. هر دو فیلد باید همزمان پر یا خالی باشند.";
  }
  if (props.mode === "reschedule") {
    return "بازی جایگزین برای بازی لغوشده ثبت کنید. در صورت نیاز می‌توانید میزبان و میهمان را جابه‌جا کنید.";
  }
  return "گروه، تیم میزبان و میهمان را انتخاب کنید و در صورت مشخص‌بودن، تاریخ و ساعت بازی را وارد کنید.";
});

const dateTimeMismatch = computed(() => {
  const hasDate = Boolean(props.date);
  const hasTime = Boolean(props.time);
  return hasDate !== hasTime;
});

const canSubmit = computed(() => {
  if (props.submitting || dateTimeMismatch.value) return false;
  if (props.mode === "edit") return true;
  if (props.pairBlocked) return false;
  return Boolean(props.groupId && props.homeId && props.awayId);
});

const parseSelectId = (val: unknown): number | null => {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isInteger(n) && n > 0 ? n : null;
};

const groupModel = computed<string>({
  get: () => (props.groupId ? String(props.groupId) : ""),
  set: (val) => {
    emit("update:groupId", parseSelectId(val));
    emit("group-change");
  },
});

const homeModel = computed<string>({
  get: () => (props.homeId ? String(props.homeId) : ""),
  set: (val) => emit("update:homeId", parseSelectId(val)),
});

const awayModel = computed<string>({
  get: () => (props.awayId ? String(props.awayId) : ""),
  set: (val) => emit("update:awayId", parseSelectId(val)),
});

const dateModel = computed<string>({
  get: () => props.date ?? "",
  set: (val) => emit("update:date", val ?? ""),
});

const timeModel = computed<string>({
  get: () => props.time ?? "",
  set: (val) => emit("update:time", val ?? ""),
});

const handleSubmit = () => {
  if (!canSubmit.value) return;
  emit("submit");
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="title"
    :description="sheetDescription"
    sheet-content-class="w-full sm:max-w-lg p-0 gap-0"
    drawer-content-class="h-[85vh] max-h-[85vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <form
      id="organizer-game-form"
      class="flex flex-col gap-4 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <!-- Edit Mode Read-Only Matchup Card -->
      <div
        v-if="mode === 'edit' && editingGame"
        class="flex flex-col gap-2 rounded-2xl border border-border/70 bg-muted/40 p-3.5"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="text-xs font-bold text-foreground">
            {{ editingGame.homeTeam.team.name }} —
            {{ editingGame.awayTeam.team.name }}
          </span>
          <Badge
            v-if="editingGame.group"
            variant="secondary"
            class="rounded-full text-[10.5px]"
          >
            {{ editingGame.group.name }}
          </Badge>
          <Badge
            v-else-if="editingGame.bracketSeries"
            variant="secondary"
            class="rounded-full text-[10.5px]"
          >
            حذفی · دور {{ editingGame.bracketSeries.roundNumber }}
          </Badge>
        </div>
        <span class="text-[11px] text-muted-foreground">
          شماره بازی {{ editingGame.id }}
        </span>
      </div>

      <!-- Reschedule Source Banner -->
      <Alert
        v-if="mode === 'reschedule' && rescheduleSource"
        class="rounded-2xl border-sky-300/70 bg-sky-50/70 px-3.5 py-2.5 text-sky-900 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200"
      >
        <AlertDescription
          class="flex flex-wrap items-center justify-between gap-2 text-[11.5px] leading-5"
        >
          <span>
            برگزاری مجدد بازی کنسل‌شده‌ی شماره {{ rescheduleSource.id }}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="submitting"
            class="h-7 cursor-pointer gap-1.5 rounded-full px-3 text-[11px]"
            @click="emit('swap-teams')"
          >
            <icon-exchange class="size-3.5" aria-hidden="true" />
            <span>جابه‌جایی میزبان/میهمان</span>
          </Button>
        </AlertDescription>
      </Alert>

      <!-- Group / Home / Away Fields (create & reschedule) -->
      <template v-if="mode !== 'edit'">
        <div class="flex flex-col gap-1.5">
          <Label for="organizer-game-group" class="text-xs font-semibold">
            گروه
            <span class="text-destructive">*</span>
          </Label>
          <Select
            v-model="groupModel"
            :disabled="submitting || mode === 'reschedule'"
          >
            <SelectTrigger
              id="organizer-game-group"
              class="h-9 w-full rounded-xl text-xs"
            >
              <SelectValue placeholder="انتخاب گروه" />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectItem
                v-for="opt in groupOptions"
                :key="opt.value"
                :value="String(opt.value)"
                :disabled="opt.disabled"
                class="text-xs"
              >
                {{ opt.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <Label for="organizer-game-home" class="text-xs font-semibold">
              تیم میزبان
              <span class="text-destructive">*</span>
            </Label>
            <Select
              v-model="homeModel"
              :disabled="submitting || !groupId || mode === 'reschedule'"
            >
              <SelectTrigger
                id="organizer-game-home"
                class="h-9 w-full rounded-xl text-xs"
              >
                <SelectValue placeholder="انتخاب میزبان" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem
                  v-for="opt in homeOptions"
                  :key="opt.value"
                  :value="String(opt.value)"
                  class="text-xs"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="flex flex-col gap-1.5">
            <Label for="organizer-game-away" class="text-xs font-semibold">
              تیم میهمان
              <span class="text-destructive">*</span>
            </Label>
            <Select
              v-model="awayModel"
              :disabled="submitting || !groupId || mode === 'reschedule'"
            >
              <SelectTrigger
                id="organizer-game-away"
                class="h-9 w-full rounded-xl text-xs"
              >
                <SelectValue placeholder="انتخاب میهمان" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem
                  v-for="opt in awayOptions"
                  :key="opt.value"
                  :value="String(opt.value)"
                  class="text-xs"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <!-- Live Pair Quota Indicator -->
        <div v-if="pairCount !== null" class="flex items-center">
          <Badge
            variant="outline"
            class="gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
            :class="
              pairBlocked
                ? 'border-destructive/40 bg-destructive/10 text-destructive'
                : 'border-emerald-300/70 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-200'
            "
          >
            <span
              class="size-2 shrink-0 rounded-full"
              :class="pairBlocked ? 'bg-destructive' : 'bg-emerald-500'"
              aria-hidden="true"
            />
            <span>
              {{ pairCount }} از {{ pairMax }} بازی بین این دو تیم ثبت شده است
            </span>
          </Badge>
        </div>
      </template>

      <!-- Schedule Date & Time (All 3 modes) -->
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <Label for="organizer-game-date" class="text-xs font-semibold">
            تاریخ بازی
            <span class="text-[10.5px] font-normal text-muted-foreground">
              (اختیاری)
            </span>
          </Label>
          <ClientOnly>
            <date-picker
              id="organizer-game-date"
              v-model="dateModel"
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
          <Label for="organizer-game-time" class="text-xs font-semibold">
            ساعت بازی
            <span class="text-[10.5px] font-normal text-muted-foreground">
              (اختیاری)
            </span>
          </Label>
          <ClientOnly>
            <date-picker
              id="organizer-game-time"
              v-model="timeModel"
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
          dateTimeMismatch ? 'text-destructive font-medium' : 'text-muted-foreground'
        "
      >
        {{
          dateTimeMismatch
            ? "تاریخ و ساعت بازی باید همزمان وارد شوند یا هر دو خالی بمانند."
            : "در صورت مشخص‌نبودن زمان برگزاری، می‌توانید هر دو فیلد را خالی بگذارید."
        }}
      </p>
    </form>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2 px-1">
        <Button
          type="button"
          variant="outline"
          :disabled="submitting"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          انصراف
        </Button>
        <Button
          type="submit"
          form="organizer-game-form"
          :disabled="!canSubmit"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <icon-check v-else class="size-3.5" aria-hidden="true" />
          <span>{{ mode === "edit" ? "ذخیره زمان‌بندی" : "ثبت بازی" }}</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
