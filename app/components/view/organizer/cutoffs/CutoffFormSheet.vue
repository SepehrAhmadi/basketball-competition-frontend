<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import type {
  DropdownOption,
  OrganizerSeasonDropdownOption,
} from "~/store/dropdown/state";
import type {
  CreateOrganizerCutoffPayload,
  OrganizerCutoffItem,
  UpdateOrganizerCutoffPayload,
} from "~/store/organizer/cutoffs/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: "create" | "edit";
    cutoff?: OrganizerCutoffItem | null;
    ageCategoryOptions: DropdownOption<number>[];
    seasonOptions: OrganizerSeasonDropdownOption[];
    defaultAgeCategoryId?: number | null;
    defaultSeasonId?: number | null;
    detailLoading?: boolean;
    submitting?: boolean;
  }>(),
  {
    cutoff: null,
    defaultAgeCategoryId: null,
    defaultSeasonId: null,
    detailLoading: false,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submitCreate", payload: CreateOrganizerCutoffPayload): void;
  (e: "submitUpdate", payload: UpdateOrganizerCutoffPayload): void;
}>();

const selectedAgeCategoryId = ref<string>("");
const selectedSeasonId = ref<string>("");
const minBirthDate = ref("");
const noAgeLimit = ref(false);

const ageCategoryError = ref("");
const seasonError = ref("");
const minBirthDateError = ref("");

const isLocked = computed(
  () => props.mode === "edit" && Boolean(props.cutoff?.lock),
);

const sheetTitle = computed(() =>
  props.mode === "create"
    ? "افزودن حدنصاب سنی"
    : `ویرایش حدنصاب «${props.cutoff?.ageCategory.name ?? ""}»`,
);

const sheetDescription = computed(() =>
  props.mode === "create"
    ? "رده سنی، فصل برگزارکننده و حداقل تاریخ تولد مجاز (یا بدون محدودیت سنی) را مشخص کنید."
    : "فصل یا حداقل تاریخ تولد این حدنصاب را ویرایش کنید. رده سنی قابل تغییر نیست.",
);

const clearErrors = () => {
  ageCategoryError.value = "";
  seasonError.value = "";
  minBirthDateError.value = "";
};

const syncForm = () => {
  clearErrors();

  if (props.mode === "create" || !props.cutoff) {
    selectedAgeCategoryId.value = props.defaultAgeCategoryId
      ? String(props.defaultAgeCategoryId)
      : "";
    selectedSeasonId.value = props.defaultSeasonId
      ? String(props.defaultSeasonId)
      : "";
    minBirthDate.value = "";
    noAgeLimit.value = false;
    return;
  }

  selectedAgeCategoryId.value = String(props.cutoff.ageCategoryId);
  selectedSeasonId.value = String(props.cutoff.seasonId);
  const isUnlimited = props.cutoff.minBirthDate === null;
  noAgeLimit.value = isUnlimited;
  minBirthDate.value = props.cutoff.minBirthDate ?? "";
};

watch(
  () => [props.open, props.mode, props.cutoff] as const,
  ([isOpen]) => {
    if (isOpen) {
      syncForm();
    }
  },
  { immediate: true },
);

watch(selectedAgeCategoryId, () => {
  if (ageCategoryError.value) ageCategoryError.value = "";
});

watch(selectedSeasonId, () => {
  if (seasonError.value) seasonError.value = "";
});

watch(minBirthDate, () => {
  if (minBirthDateError.value) minBirthDateError.value = "";
});

watch(noAgeLimit, (enabled) => {
  if (enabled) {
    minBirthDate.value = "";
    minBirthDateError.value = "";
  }
});

const handleSubmit = () => {
  if (props.submitting || props.detailLoading || isLocked.value) return;

  clearErrors();
  let valid = true;

  if (props.mode === "create" && !selectedAgeCategoryId.value) {
    ageCategoryError.value = "انتخاب رده سنی الزامی است.";
    valid = false;
  }

  if (!selectedSeasonId.value) {
    seasonError.value = "انتخاب فصل الزامی است.";
    valid = false;
  }

  if (
    !noAgeLimit.value &&
    !/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(minBirthDate.value || "")
  ) {
    minBirthDateError.value =
      "لطفا تاریخ تولد معتبر انتخاب کنید یا گزینه «بدون محدودیت سنی» را فعال کنید.";
    valid = false;
  }

  if (!valid) return;

  const nextMinBirthDate = noAgeLimit.value ? null : minBirthDate.value;

  if (props.mode === "create") {
    emit("submitCreate", {
      ageCategoryId: Number(selectedAgeCategoryId.value),
      seasonId: Number(selectedSeasonId.value),
      minBirthDate: nextMinBirthDate,
    });
    return;
  }

  emit("submitUpdate", {
    seasonId: Number(selectedSeasonId.value),
    minBirthDate: nextMinBirthDate,
  });
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    :description="sheetDescription"
    sheet-content-class="w-full sm:max-w-md p-0 gap-0"
    drawer-content-class="h-[88vh] max-h-[88vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <div
      v-if="mode === 'edit' && detailLoading && !cutoff"
      class="flex flex-col gap-4 px-5 py-5"
      aria-hidden="true"
    >
      <Skeleton class="h-10 w-full rounded-xl" />
      <Skeleton class="h-10 w-full rounded-xl" />
      <Skeleton class="h-16 w-full rounded-2xl" />
      <Skeleton class="h-10 w-full rounded-xl" />
    </div>

    <form
      v-else
      id="organizer-cutoff-form"
      class="flex flex-col gap-5 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <!-- Lock Advisory Banner -->
      <div
        v-if="isLocked && cutoff?.lock"
        class="flex flex-col gap-1.5 rounded-2xl border border-red-300/70 bg-red-50/70 p-3.5 dark:border-red-900/60 dark:bg-red-950/30"
      >
        <div class="text-xs font-bold text-red-800 dark:text-red-300">
          این حدنصاب قفل شده است
        </div>
        <AdvisoryChip :advisory="cutoff.lock" shape="plain" />
      </div>

      <!-- No Seasons Notice -->
      <Alert
        v-if="seasonOptions.length === 0"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertTitle class="text-xs font-bold text-amber-900 dark:text-amber-200">
          هنوز فصلی تعریف نشده است
        </AlertTitle>
        <AlertDescription
          class="text-[11px] leading-5 text-amber-800 dark:text-amber-300"
        >
          ابتدا از بخش
          <NuxtLink
            to="/panel/organizer/seasons"
            class="font-bold underline underline-offset-4"
            @click="emit('update:open', false)"
          >
            مدیریت فصل‌ها
          </NuxtLink>
          یک فصل ایجاد کنید.
        </AlertDescription>
      </Alert>

      <!-- Age Category -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-cutoff-ageCategory" class="text-xs font-semibold">
          رده سنی
          <span v-if="mode === 'create'" class="text-destructive">*</span>
        </Label>
        <Select
          v-model="selectedAgeCategoryId"
          :disabled="mode === 'edit' || submitting || isLocked"
        >
          <SelectTrigger
            id="organizer-cutoff-ageCategory"
            class="h-10 w-full rounded-xl text-xs"
            :aria-invalid="Boolean(ageCategoryError)"
          >
            <SelectValue placeholder="انتخاب رده سنی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="opt in ageCategoryOptions"
              :key="opt.value"
              :value="String(opt.value)"
              class="text-xs"
            >
              {{ opt.label }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p v-if="mode === 'edit'" class="text-[11px] text-muted-foreground">
          رده سنی پس از ثبت قابل تغییر نیست.
        </p>
        <p v-if="ageCategoryError" class="text-[11px] text-destructive">
          {{ ageCategoryError }}
        </p>
      </div>

      <!-- Season -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-cutoff-season" class="text-xs font-semibold">
          فصل
          <span class="text-destructive">*</span>
        </Label>
        <Select
          v-model="selectedSeasonId"
          :disabled="submitting || isLocked || seasonOptions.length === 0"
        >
          <SelectTrigger
            id="organizer-cutoff-season"
            class="h-10 w-full rounded-xl text-xs"
            :aria-invalid="Boolean(seasonError)"
          >
            <SelectValue placeholder="انتخاب فصل" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem
              v-for="opt in seasonOptions"
              :key="opt.value"
              :value="String(opt.value)"
              class="text-xs"
            >
              {{ opt.label }}{{ !opt.isActive ? " (غیرفعال)" : "" }}
            </SelectItem>
          </SelectContent>
        </Select>
        <p v-if="seasonError" class="text-[11px] text-destructive">
          {{ seasonError }}
        </p>
      </div>

      <!-- No Age Limit Switch -->
      <div
        class="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/30 p-3.5"
      >
        <div class="flex flex-col gap-0.5">
          <Label for="organizer-cutoff-unlimited" class="text-xs font-semibold">
            بدون محدودیت سنی
          </Label>
          <span class="text-[11px] text-muted-foreground">
            مناسب برای رده‌های بزرگسالان و آزاد (بدون نیاز به تاریخ تولد).
          </span>
        </div>

        <Switch
          id="organizer-cutoff-unlimited"
          v-model="noAgeLimit"
          :disabled="submitting || detailLoading || isLocked"
        />
      </div>

      <!-- Min Birth Date -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-cutoff-minBirthDate" class="text-xs font-semibold">
          حداقل تاریخ تولد
          <span v-if="!noAgeLimit" class="text-destructive">*</span>
        </Label>
        <ClientOnly>
          <date-picker
            id="organizer-cutoff-minBirthDate"
            v-model="minBirthDate"
            simple
            :disabled="submitting || isLocked || noAgeLimit"
            :placeholder="
              noAgeLimit ? 'بدون محدودیت سنی' : 'انتخاب حداقل تاریخ تولد'
            "
            format="jYYYY/jMM/jDD"
            display-format="jYYYY/jMM/jDD"
            class="default-scroll w-full text-center text-xs"
            color="#005F78"
          />
        </ClientOnly>
        <p v-if="!noAgeLimit" class="text-[11px] text-muted-foreground">
          بازیکنانی که در این تاریخ یا پس از آن متولد شده‌اند مجاز به بازی در
          این رده هستند.
        </p>
        <p v-if="minBirthDateError" class="text-[11px] text-destructive">
          {{ minBirthDateError }}
        </p>
      </div>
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
          form="organizer-cutoff-form"
          :disabled="
            submitting ||
            detailLoading ||
            isLocked ||
            seasonOptions.length === 0
          "
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>{{
            mode === "create" ? "افزودن حدنصاب سنی" : "ذخیره تغییرات"
          }}</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
