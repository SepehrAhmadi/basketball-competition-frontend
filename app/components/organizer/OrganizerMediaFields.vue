<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { useHandlerStore } from "~/store/handler";

export interface OrganizerMediaPayload {
  logoFile: File | null;
  removeLogo: boolean;
  bannerFile: File | null;
  removeBanner: boolean;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const MAX_BANNER_BYTES = 5 * 1024 * 1024;

const props = withDefaults(
  defineProps<{
    initialLogoUrl?: string | null;
    initialBannerUrl?: string | null;
    disabled?: boolean;
  }>(),
  {
    initialLogoUrl: null,
    initialBannerUrl: null,
    disabled: false,
  },
);

const emit = defineEmits<{
  (e: "change", payload: OrganizerMediaPayload): void;
}>();

const handlerStore = useHandlerStore();

const logoInputRef = ref<HTMLInputElement | null>(null);
const bannerInputRef = ref<HTMLInputElement | null>(null);

const logoFile = ref<File | null>(null);
const bannerFile = ref<File | null>(null);
const removeLogo = ref(false);
const removeBanner = ref(false);

const logoObjectUrl = ref<string | null>(null);
const bannerObjectUrl = ref<string | null>(null);

const logoPreview = ref<string | null>(props.initialLogoUrl);
const bannerPreview = ref<string | null>(props.initialBannerUrl);

const revokeLogoUrl = () => {
  if (logoObjectUrl.value) {
    URL.revokeObjectURL(logoObjectUrl.value);
    logoObjectUrl.value = null;
  }
};

const revokeBannerUrl = () => {
  if (bannerObjectUrl.value) {
    URL.revokeObjectURL(bannerObjectUrl.value);
    bannerObjectUrl.value = null;
  }
};

const emitChange = () => {
  emit("change", {
    logoFile: logoFile.value,
    removeLogo: removeLogo.value,
    bannerFile: bannerFile.value,
    removeBanner: removeBanner.value,
  });
};

const reset = (
  nextLogoUrl: string | null = props.initialLogoUrl,
  nextBannerUrl: string | null = props.initialBannerUrl,
) => {
  revokeLogoUrl();
  revokeBannerUrl();
  logoFile.value = null;
  bannerFile.value = null;
  removeLogo.value = false;
  removeBanner.value = false;
  logoPreview.value = nextLogoUrl;
  bannerPreview.value = nextBannerUrl;
  if (logoInputRef.value) logoInputRef.value.value = "";
  if (bannerInputRef.value) bannerInputRef.value.value = "";
  emitChange();
};

watch(
  () => props.initialLogoUrl,
  (val) => {
    if (!logoFile.value && !removeLogo.value) {
      logoPreview.value = val ?? null;
    }
  },
);

watch(
  () => props.initialBannerUrl,
  (val) => {
    if (!bannerFile.value && !removeBanner.value) {
      bannerPreview.value = val ?? null;
    }
  },
);

const validateImage = (file: File, maxBytes: number, label: string): boolean => {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    handlerStore.setError(
      `فرمت ${label} مجاز نیست. فقط PNG، JPG یا WEBP مجاز است.`,
    );
    return false;
  }
  if (file.size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    handlerStore.setError(
      `حجم ${label} نباید بیشتر از ${maxMb} مگابایت باشد.`,
    );
    return false;
  }
  return true;
};

const onLogoSelected = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!validateImage(file, MAX_LOGO_BYTES, "لوگو")) {
    input.value = "";
    return;
  }

  revokeLogoUrl();
  const nextUrl = URL.createObjectURL(file);
  logoObjectUrl.value = nextUrl;
  logoFile.value = file;
  logoPreview.value = nextUrl;
  removeLogo.value = false;
  emitChange();
};

const onBannerSelected = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (!validateImage(file, MAX_BANNER_BYTES, "بنر")) {
    input.value = "";
    return;
  }

  revokeBannerUrl();
  const nextUrl = URL.createObjectURL(file);
  bannerObjectUrl.value = nextUrl;
  bannerFile.value = file;
  bannerPreview.value = nextUrl;
  removeBanner.value = false;
  emitChange();
};

const clearLogo = () => {
  if (props.disabled) return;
  revokeLogoUrl();
  logoFile.value = null;
  logoPreview.value = null;
  removeLogo.value = Boolean(props.initialLogoUrl);
  if (logoInputRef.value) logoInputRef.value.value = "";
  emitChange();
};

const clearBanner = () => {
  if (props.disabled) return;
  revokeBannerUrl();
  bannerFile.value = null;
  bannerPreview.value = null;
  removeBanner.value = Boolean(props.initialBannerUrl);
  if (bannerInputRef.value) bannerInputRef.value.value = "";
  emitChange();
};

onBeforeUnmount(() => {
  revokeLogoUrl();
  revokeBannerUrl();
});

defineExpose({ reset });
</script>

<template>
  <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
    <!-- Logo -->
    <div class="flex flex-col gap-2.5 lg:col-span-4">
      <CustomLabel label="لوگوی برگزارکننده" />
      <div class="flex items-center gap-3.5">
        <div
          class="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
        >
          <img
            v-if="logoPreview"
            :src="logoPreview"
            alt="پیش‌نمایش لوگوی برگزارکننده"
            class="h-full w-full object-cover"
          />
          <icon-building
            v-else
            class="size-7 text-muted-foreground"
            aria-hidden="true"
          />
        </div>

        <div class="flex min-w-0 flex-col gap-2">
          <input
            ref="logoInputRef"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            class="hidden"
            :disabled="props.disabled"
            @change="onLogoSelected"
          />
          <div v-if="!props.disabled" class="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full text-[11px]"
              aria-label="انتخاب لوگوی برگزارکننده"
              @click="logoInputRef?.click()"
            >
              انتخاب لوگو
            </Button>
            <Button
              v-if="logoPreview"
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full border-red-200 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
              aria-label="حذف لوگوی برگزارکننده"
              @click="clearLogo"
            >
              <icon-trash class="size-3.5" aria-hidden="true" />
              <span>حذف</span>
            </Button>
          </div>
          <p class="text-[10.5px] leading-4 text-muted-foreground">
            PNG / JPG / WEBP — حداکثر ۲ مگابایت
          </p>
        </div>
      </div>
    </div>

    <!-- Banner -->
    <div class="flex flex-col gap-2.5 lg:col-span-8">
      <CustomLabel label="بنر کاور" />
      <div
        class="relative flex aspect-16/5 min-h-28 w-full items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border/80 bg-muted/30"
      >
        <img
          v-if="bannerPreview"
          :src="bannerPreview"
          alt="پیش‌نمایش بنر برگزارکننده"
          class="h-full w-full object-cover"
        />
        <div
          v-else
          class="flex flex-col items-center gap-1 px-4 text-center text-muted-foreground"
        >
          <icon-globe class="size-6 opacity-60" aria-hidden="true" />
          <span class="text-[11px]">نسبت عریض پیشنهادی (۱۶ به ۵)</span>
        </div>
      </div>

      <input
        ref="bannerInputRef"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        class="hidden"
        :disabled="props.disabled"
        @change="onBannerSelected"
      />
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p class="text-[10.5px] text-muted-foreground">
          PNG / JPG / WEBP — حداکثر ۵ مگابایت
        </p>
        <div v-if="!props.disabled" class="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            class="cursor-pointer rounded-full text-[11px]"
            aria-label="انتخاب بنر کاور"
            @click="bannerInputRef?.click()"
          >
            انتخاب بنر کاور
          </Button>
          <Button
            v-if="bannerPreview"
            type="button"
            variant="outline"
            size="sm"
            class="cursor-pointer rounded-full border-red-200 text-[11px] text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
            aria-label="حذف بنر کاور"
            @click="clearBanner"
          >
            <icon-trash class="size-3.5" aria-hidden="true" />
            <span>حذف</span>
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
