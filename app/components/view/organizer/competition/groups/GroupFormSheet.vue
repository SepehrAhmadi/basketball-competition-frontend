<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import type { GroupFormPayload } from "~/composables/organizer/competition/types";
import type { OrganizerGroupItem } from "~/store/organizer/groups/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: "create" | "edit";
    group?: OrganizerGroupItem | null;
    qualifiersLabel: string;
    qualifiersPlaceholder: string;
    submitting?: boolean;
  }>(),
  {
    group: null,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submit", payload: GroupFormPayload): void;
}>();

const name = ref("");
const qualifiersOverride = ref<string | number>("");
const nameError = ref("");
const qualifiersError = ref("");

const sheetTitle = computed(() =>
  props.mode === "create"
    ? "افزودن گروه جدید"
    : `ویرایش گروه «${props.group?.name ?? ""}»`,
);

const sheetDescription = computed(() =>
  props.mode === "create"
    ? "نام گروه و در صورت نیاز تعداد صعودکننده‌های سفارشی این گروه را مشخص کنید."
    : "اطلاعات گروه را ویرایش کنید. خالی‌گذاشتن صعودکننده باعث استفاده از پیش‌فرض لیگ می‌شود.",
);

const qualifiersLock = computed(() =>
  props.mode === "edit" ? (props.group?.qualifiersLock ?? null) : null,
);

const clearErrors = () => {
  nameError.value = "";
  qualifiersError.value = "";
};

const syncForm = () => {
  clearErrors();
  if (props.mode === "create" || !props.group) {
    name.value = "";
    qualifiersOverride.value = "";
    return;
  }
  name.value = props.group.name ?? "";
  qualifiersOverride.value = props.group.qualifiersOverride ?? "";
};

watch(
  () => [props.open, props.mode, props.group?.id] as const,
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

watch(qualifiersOverride, () => {
  if (qualifiersError.value) qualifiersError.value = "";
});

const handleSubmit = () => {
  if (props.submitting) return;
  clearErrors();

  const trimmedName = String(name.value ?? "").trim();
  let valid = true;

  if (!trimmedName) {
    nameError.value = "نام گروه الزامی است.";
    valid = false;
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    nameError.value = "نام گروه باید بین ۲ تا ۱۰۰ کاراکتر باشد.";
    valid = false;
  }

  const raw = qualifiersOverride.value;
  const isEmpty = raw === "" || raw === null || raw === undefined;
  const parsed = Number(raw);
  if (!isEmpty && (!Number.isInteger(parsed) || parsed < 1 || parsed > 64)) {
    qualifiersError.value = "تعداد صعودکننده باید عددی صحیح بین ۱ تا ۶۴ باشد.";
    valid = false;
  }

  if (!valid) return;

  emit("submit", {
    name: trimmedName,
    qualifiersOverride: isEmpty ? null : parsed,
  });
};
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    :description="sheetDescription"
    sheet-content-class="w-full sm:max-w-md p-0 gap-0"
    drawer-content-class="h-[72vh] max-h-[72vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <form
      id="organizer-group-form"
      class="flex flex-col gap-5 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <!-- Group Name -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-group-name" class="text-xs font-semibold">
          نام گروه
          <span class="text-destructive">*</span>
        </Label>
        <Input
          id="organizer-group-name"
          v-model="name"
          type="text"
          :disabled="submitting"
          placeholder="مثلاً: گروه الف"
          class="h-10 rounded-xl text-xs"
          :aria-invalid="Boolean(nameError)"
        />
        <p v-if="nameError" class="text-[11px] text-destructive">
          {{ nameError }}
        </p>
      </div>

      <!-- Qualifiers Override -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-group-qualifiers" class="text-xs font-semibold">
          {{ qualifiersLabel }}
          <span class="text-[10.5px] font-normal text-muted-foreground">
            (اختیاری)
          </span>
        </Label>
        <Input
          id="organizer-group-qualifiers"
          v-model="qualifiersOverride"
          type="number"
          min="1"
          max="64"
          step="1"
          :disabled="submitting || Boolean(qualifiersLock)"
          :placeholder="qualifiersPlaceholder"
          class="h-10 rounded-xl text-xs"
          :aria-invalid="Boolean(qualifiersError)"
        />
        <p v-if="qualifiersError" class="text-[11px] text-destructive">
          {{ qualifiersError }}
        </p>
        <AdvisoryChip v-if="qualifiersLock" :advisory="qualifiersLock" />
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
          form="organizer-group-form"
          :disabled="submitting"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>{{ mode === "create" ? "افزودن گروه" : "ذخیره تغییرات" }}</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
