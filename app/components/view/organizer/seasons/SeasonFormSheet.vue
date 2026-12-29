<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import type {
  CreateOrganizerSeasonPayload,
  OrganizerSeasonItem,
} from "~/store/organizer/seasons/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: "create" | "edit";
    season?: OrganizerSeasonItem | null;
    detailLoading?: boolean;
    submitting?: boolean;
  }>(),
  {
    season: null,
    detailLoading: false,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", payload: CreateOrganizerSeasonPayload): void;
}>();

const name = ref("");
const startDate = ref("");
const endDate = ref("");
const isActive = ref(true);

const nameError = ref("");
const startDateError = ref("");
const endDateError = ref("");

const statusLock = computed(() =>
  props.mode === "edit" ? (props.season?.statusLock ?? null) : null,
);

const sheetTitle = computed(() =>
  props.mode === "create"
    ? "افزودن فصل جدید"
    : `ویرایش فصل «${props.season?.name ?? ""}»`,
);

const sheetDescription = computed(() =>
  props.mode === "create"
    ? "نام، بازه زمانی و وضعیت فعال‌بودن فصل جدید برگزارکننده را مشخص کنید."
    : "اطلاعات فصل را ویرایش کنید. فصل‌های در حال استفاده امکان غیرفعال‌سازی ندارند.",
);

const clearErrors = () => {
  nameError.value = "";
  startDateError.value = "";
  endDateError.value = "";
};

const syncForm = () => {
  clearErrors();

  if (props.mode === "create" || !props.season) {
    name.value = "";
    startDate.value = "";
    endDate.value = "";
    isActive.value = true;
    return;
  }

  name.value = props.season.name ?? "";
  startDate.value = props.season.startDate ?? "";
  endDate.value = props.season.endDate ?? "";
  isActive.value = props.season.isActive ?? true;
};

watch(
  () => [props.open, props.mode, props.season] as const,
  ([isOpen]) => {
    if (isOpen) {
      syncForm();
    }
  },
  { immediate: true },
);

watch(name, () => {
  if (nameError.value) nameError.value = "";
});

watch(startDate, () => {
  if (startDateError.value) startDateError.value = "";
  if (endDateError.value && endDate.value && endDate.value >= startDate.value) {
    endDateError.value = "";
  }
});

watch(endDate, () => {
  if (endDateError.value) endDateError.value = "";
});

const handleSubmit = () => {
  if (props.submitting || props.detailLoading) return;

  clearErrors();
  const trimmedName = name.value.trim();
  let valid = true;

  if (!trimmedName) {
    nameError.value = "نام فصل الزامی است.";
    valid = false;
  } else if (trimmedName.length < 2) {
    nameError.value = "نام فصل باید حداقل ۲ کاراکتر باشد.";
    valid = false;
  }

  if (!startDate.value) {
    startDateError.value = "انتخاب تاریخ شروع الزامی است.";
    valid = false;
  }

  if (!endDate.value) {
    endDateError.value = "انتخاب تاریخ پایان الزامی است.";
    valid = false;
  } else if (startDate.value && endDate.value < startDate.value) {
    endDateError.value = "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.";
    valid = false;
  }

  if (!valid) return;

  emit("submit", {
    name: trimmedName,
    startDate: startDate.value,
    endDate: endDate.value,
    isActive: isActive.value,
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
      v-if="mode === 'edit' && detailLoading && !season"
      class="flex flex-col gap-4 px-5 py-5"
      aria-hidden="true"
    >
      <Skeleton class="h-10 w-full rounded-xl" />
      <Skeleton class="h-10 w-full rounded-xl" />
      <Skeleton class="h-10 w-full rounded-xl" />
      <Skeleton class="h-8 w-32 rounded-full" />
    </div>

    <form
      v-else
      id="organizer-season-form"
      class="flex flex-col gap-5 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <!-- Name -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-season-name" class="text-xs font-semibold">
          نام فصل
          <span class="text-destructive">*</span>
        </Label>
        <Input
          id="organizer-season-name"
          v-model="name"
          type="text"
          :disabled="submitting"
          placeholder="مثلاً: فصل ۱۴۰۵-۱۴۰۴"
          class="h-10 rounded-xl text-xs"
          :aria-invalid="Boolean(nameError)"
        />
        <p v-if="nameError" class="text-[11px] text-destructive">
          {{ nameError }}
        </p>
      </div>

      <!-- Start Date -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-season-startDate" class="text-xs font-semibold">
          تاریخ شروع
          <span class="text-destructive">*</span>
        </Label>
        <ClientOnly>
          <date-picker
            id="organizer-season-startDate"
            v-model="startDate"
            simple
            :disabled="submitting"
            placeholder="انتخاب تاریخ شروع"
            format="jYYYY/jMM/jDD"
            display-format="jYYYY/jMM/jDD"
            class="default-scroll w-full text-center text-xs"
            color="#005F78"
          />
        </ClientOnly>
        <p v-if="startDateError" class="text-[11px] text-destructive">
          {{ startDateError }}
        </p>
      </div>

      <!-- End Date -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-season-endDate" class="text-xs font-semibold">
          تاریخ پایان
          <span class="text-destructive">*</span>
        </Label>
        <ClientOnly>
          <date-picker
            id="organizer-season-endDate"
            v-model="endDate"
            simple
            :disabled="submitting"
            placeholder="انتخاب تاریخ پایان"
            format="jYYYY/jMM/jDD"
            display-format="jYYYY/jMM/jDD"
            class="default-scroll w-full text-center text-xs"
            color="#005F78"
          />
        </ClientOnly>
        <p v-if="endDateError" class="text-[11px] text-destructive">
          {{ endDateError }}
        </p>
      </div>

      <!-- Active Status -->
      <div
        class="flex flex-col gap-2 rounded-2xl border border-border/70 bg-muted/30 p-3.5"
      >
        <div class="flex items-center justify-between gap-3">
          <div class="flex flex-col gap-0.5">
            <Label for="organizer-season-active" class="text-xs font-semibold">
              وضعیت فصل (فعال)
            </Label>
            <span class="text-[11px] text-muted-foreground">
              {{
                isActive
                  ? "این فصل در لیست فصل‌های فعال نمایش داده می‌شود."
                  : "این فصل غیرفعال خواهد بود."
              }}
            </span>
          </div>

          <Tooltip v-if="statusLock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Switch
                  id="organizer-season-active"
                  v-model="isActive"
                  disabled
                />
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ statusLock.message }}
            </TooltipContent>
          </Tooltip>

          <Switch
            v-else
            id="organizer-season-active"
            v-model="isActive"
            :disabled="submitting || detailLoading"
          />
        </div>

        <AdvisoryChip v-if="statusLock" :advisory="statusLock" />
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
          form="organizer-season-form"
          :disabled="submitting || detailLoading"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>{{ mode === "create" ? "افزودن فصل" : "ذخیره تغییرات" }}</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
