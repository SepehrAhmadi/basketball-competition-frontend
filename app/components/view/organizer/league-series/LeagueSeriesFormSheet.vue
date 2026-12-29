<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import type { DropdownOption } from "~/store/dropdown/state";
import { useHandlerStore } from "~/store/handler";
import type {
  CreateOrganizerLeagueSeriesPayload,
  LeagueSeriesAdvisory,
  OrganizerLeagueSeriesItem,
  UpdateOrganizerLeagueSeriesPayload,
} from "~/store/organizer/league-series/state";

const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg"]);
const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: "create" | "edit";
    series?: OrganizerLeagueSeriesItem | null;
    ageCategoryOptions: DropdownOption<number>[];
    defaultAgeCategoryId?: number | null;
    detailLoading?: boolean;
    submitting?: boolean;
  }>(),
  {
    series: null,
    defaultAgeCategoryId: null,
    detailLoading: false,
    submitting: false,
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "submitCreate", payload: CreateOrganizerLeagueSeriesPayload): void;
  (e: "submitUpdate", payload: UpdateOrganizerLeagueSeriesPayload): void;
}>();

const handlerStore = useHandlerStore();

const fileInputRef = ref<HTMLInputElement | null>(null);
const name = ref("");
const selectedAgeCategoryId = ref("");
const logoFile = ref<File | null>(null);
const logoObjectUrl = ref<string | null>(null);
const logoPreview = ref<string | null>(null);
const removeLogo = ref(false);

const nameError = ref("");
const ageCategoryError = ref("");

const revokeLogoUrl = () => {
  if (logoObjectUrl.value) {
    URL.revokeObjectURL(logoObjectUrl.value);
    logoObjectUrl.value = null;
  }
};

const clearErrors = () => {
  nameError.value = "";
  ageCategoryError.value = "";
};

const syncForm = () => {
  clearErrors();
  revokeLogoUrl();
  logoFile.value = null;
  removeLogo.value = false;
  if (fileInputRef.value) fileInputRef.value.value = "";

  if (props.mode === "create" || !props.series) {
    name.value = "";
    selectedAgeCategoryId.value = props.defaultAgeCategoryId
      ? String(props.defaultAgeCategoryId)
      : "";
    logoPreview.value = null;
    return;
  }

  name.value = props.series.name ?? "";
  selectedAgeCategoryId.value = props.series.ageCategory?.id
    ? String(props.series.ageCategory.id)
    : "";
  logoPreview.value = props.series.logoUrl ?? null;
};

watch(
  () => [props.open, props.mode, props.series] as const,
  ([isOpen]) => {
    if (isOpen) {
      syncForm();
    } else {
      revokeLogoUrl();
    }
  },
  { immediate: true },
);

watch(name, () => {
  if (nameError.value) nameError.value = "";
});

watch(selectedAgeCategoryId, () => {
  if (ageCategoryError.value) ageCategoryError.value = "";
});

const editAdvisories = computed<LeagueSeriesAdvisory[]>(() => {
  if (props.mode !== "edit" || !props.series) return [];
  const list: LeagueSeriesAdvisory[] = [];
  if (props.series.deleteLock) list.push(props.series.deleteLock);
  if (props.series.statusLock) list.push(props.series.statusLock);
  return list;
});

const sheetTitle = computed(() =>
  props.mode === "create"
    ? "افزودن سری لیگ"
    : `ویرایش سری لیگ «${props.series?.name ?? ""}»`,
);

const sheetDescription = computed(() =>
  props.mode === "create"
    ? "نام، رده سنی و لوگوی سری لیگ جدید را وارد کنید."
    : "نام یا لوگوی این سری لیگ را ویرایش کنید. رده سنی قابل تغییر نیست.",
);

const triggerFileInput = () => {
  if (props.submitting) return;
  fileInputRef.value?.click();
};

const onLogoSelected = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    handlerStore.setError("فرمت تصویر باید PNG یا JPG باشد.");
    input.value = "";
    return;
  }

  if (file.size > MAX_LOGO_BYTES) {
    handlerStore.setError("حجم تصویر نباید بیشتر از ۲ مگابایت باشد.");
    input.value = "";
    return;
  }

  revokeLogoUrl();
  const nextUrl = URL.createObjectURL(file);
  logoObjectUrl.value = nextUrl;
  logoFile.value = file;
  logoPreview.value = nextUrl;
  removeLogo.value = false;
};

const clearLogo = () => {
  if (props.submitting) return;
  revokeLogoUrl();
  logoFile.value = null;
  logoPreview.value = null;
  removeLogo.value = Boolean(props.series?.logoUrl);
  if (fileInputRef.value) fileInputRef.value.value = "";
};

const handleSubmit = () => {
  if (props.submitting || props.detailLoading) return;

  clearErrors();
  let valid = true;

  const trimmedName = name.value.trim();
  if (!trimmedName) {
    nameError.value = "نام سری لیگ الزامی است.";
    valid = false;
  } else if (trimmedName.length < 2 || trimmedName.length > 100) {
    nameError.value = "نام سری لیگ باید بین ۲ تا ۱۰۰ کاراکتر باشد.";
    valid = false;
  }

  if (props.mode === "create" && !selectedAgeCategoryId.value) {
    ageCategoryError.value = "انتخاب رده سنی الزامی است.";
    valid = false;
  }

  if (!valid) return;

  if (props.mode === "create") {
    emit("submitCreate", {
      name: trimmedName,
      ageCategoryId: Number(selectedAgeCategoryId.value),
      logo: logoFile.value,
    });
    return;
  }

  emit("submitUpdate", {
    name: trimmedName,
    logo: logoFile.value,
    removeLogo: removeLogo.value,
  });
};

onBeforeUnmount(() => {
  revokeLogoUrl();
});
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
      v-if="mode === 'edit' && detailLoading && !series"
      class="flex flex-col gap-4 px-5 py-5"
      aria-hidden="true"
    >
      <div class="flex items-center gap-3.5">
        <Skeleton class="size-20 rounded-2xl" />
        <div class="flex flex-col gap-2">
          <Skeleton class="h-8 w-28 rounded-full" />
          <Skeleton class="h-3 w-44 rounded-md" />
        </div>
      </div>
      <Skeleton class="h-10 w-full rounded-xl" />
      <Skeleton class="h-10 w-full rounded-xl" />
    </div>

    <form
      v-else
      id="organizer-league-series-form"
      class="flex flex-col gap-5 overflow-y-auto px-5 py-4"
      @submit.prevent="handleSubmit"
    >
      <!-- Advisory Info (non-blocking — name & logo remain editable) -->
      <div
        v-if="editAdvisories.length > 0"
        class="flex flex-col gap-2 rounded-2xl border border-border/70 bg-muted/40 p-3.5"
      >
        <div class="text-xs font-bold text-foreground">
          محدودیت‌های فعلی این سری لیگ
        </div>
        <div class="flex flex-col gap-1.5">
          <AdvisoryChip
            v-for="(adv, i) in editAdvisories"
            :key="`${adv.code}-${i}`"
            :advisory="adv"
            shape="plain"
          />
        </div>
      </div>

      <!-- Logo Upload -->
      <div class="flex flex-col gap-2.5">
        <Label class="text-xs font-semibold">لوگوی سری لیگ</Label>
        <div class="flex items-center gap-3.5">
          <div
            class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
          >
            <img
              v-if="logoPreview"
              :src="logoPreview"
              alt="پیش‌نمایش لوگوی سری لیگ"
              class="h-full w-full object-cover"
            />
            <icon-cup
              v-else
              class="size-7 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div class="flex min-w-0 flex-col gap-2">
            <input
              ref="fileInputRef"
              type="file"
              accept="image/png,image/jpeg"
              class="hidden"
              :disabled="submitting"
              aria-label="انتخاب لوگوی سری لیگ"
              @change="onLogoSelected"
            />
            <div class="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                :disabled="submitting"
                class="cursor-pointer rounded-full text-[11px]"
                @click="triggerFileInput"
              >
                انتخاب تصویر
              </Button>
              <Button
                v-if="logoPreview"
                type="button"
                variant="outline"
                size="sm"
                :disabled="submitting"
                class="cursor-pointer gap-1 rounded-full text-[11px]"
                aria-label="حذف لوگوی سری لیگ"
                @click="clearLogo"
              >
                <icon-trash class="size-3.5" aria-hidden="true" />
                <span>حذف</span>
              </Button>
            </div>
            <p class="text-[10.5px] leading-4 text-muted-foreground">
              تصویر مربعی با فرمت PNG یا JPG — حداکثر ۲ مگابایت
            </p>
          </div>
        </div>
      </div>

      <!-- Series Name -->
      <div class="flex flex-col gap-1.5">
        <Label for="organizer-league-series-name" class="text-xs font-semibold">
          نام سری لیگ
          <span class="text-destructive">*</span>
        </Label>
        <Input
          id="organizer-league-series-name"
          v-model="name"
          type="text"
          :disabled="submitting"
          :aria-invalid="Boolean(nameError)"
          placeholder="مثال: لیگ برتر ستارگان"
          class="h-10 rounded-xl text-xs"
          maxlength="100"
        />
        <p v-if="nameError" class="text-[11px] text-destructive">
          {{ nameError }}
        </p>
      </div>

      <!-- Age Category -->
      <div class="flex flex-col gap-1.5">
        <Label
          for="organizer-league-series-ageCategory"
          class="text-xs font-semibold"
        >
          رده سنی
          <span v-if="mode === 'create'" class="text-destructive">*</span>
        </Label>
        <Select
          v-model="selectedAgeCategoryId"
          :disabled="mode === 'edit' || submitting"
        >
          <SelectTrigger
            id="organizer-league-series-ageCategory"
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
          رده سنی پس از ساخت قابل تغییر نیست.
        </p>
        <p v-if="ageCategoryError" class="text-[11px] text-destructive">
          {{ ageCategoryError }}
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
          form="organizer-league-series-form"
          :disabled="submitting || detailLoading"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>{{
            mode === "create" ? "افزودن سری لیگ" : "ذخیره تغییرات"
          }}</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
