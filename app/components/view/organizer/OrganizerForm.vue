<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useDropdownStore } from "~/store/dropdown";
import { useHandlerStore } from "~/store/handler";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import type {
  OrganizerProfile,
  OrganizerWorkspaceItem,
} from "~/store/organizer/workspace/state";
import OrganizerMediaFields, {
  type OrganizerMediaPayload,
} from "./OrganizerMediaFields.vue";

type SlugCheckStatus =
  | "idle"
  | "unchanged"
  | "checking"
  | "available"
  | "taken"
  | "reserved"
  | "invalid";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MIN = 3;
const SLUG_MAX = 60;
const DESCRIPTION_MAX = 5000;

const props = withDefaults(
  defineProps<{
    mode: "create" | "edit";
    initialData?: OrganizerProfile | OrganizerWorkspaceItem | null;
    submitting?: boolean;
    disabled?: boolean;
    submitLabel?: string;
  }>(),
  {
    initialData: null,
    submitting: false,
    disabled: false,
    submitLabel: "",
  },
);

const emit = defineEmits<{
  (e: "submit", formData: FormData): void;
}>();

const dropdownStore = useDropdownStore();
const handlerStore = useHandlerStore();
const workspaceStore = useOrganizerWorkspaceStore();

const mediaFieldsRef = ref<InstanceType<typeof OrganizerMediaFields> | null>(
  null,
);

const name = ref("");
const slug = ref("");
const organizerType = ref("");
const entityKind = ref("LEGAL_ENTITY");
const province = ref("");
const city = ref("");
const phone = ref("");
const email = ref("");
const website = ref("");
const description = ref("");

const mediaState = ref<OrganizerMediaPayload>({
  logoFile: null,
  removeLogo: false,
  bannerFile: null,
  removeBanner: false,
});

const slugStatus = ref<SlugCheckStatus>("idle");
let slugTimer: ReturnType<typeof setTimeout> | null = null;
let slugCheckSeq = 0;

const clearSlugTimer = () => {
  if (slugTimer) {
    clearTimeout(slugTimer);
    slugTimer = null;
  }
};

const normalizedSlug = computed(() => slug.value.trim().toLowerCase());

const slugLocked = computed(
  () =>
    props.mode === "edit" &&
    Boolean(props.initialData && props.initialData.verificationBadge !== "NONE"),
);

const isReadOnly = computed(() => props.disabled);

const resolvedSubmitLabel = computed(() => {
  if (props.submitLabel) return props.submitLabel;
  return props.mode === "create" ? "ایجاد برگزارکننده" : "ذخیره تغییرات";
});

const slugChecking = computed(() => slugStatus.value === "checking");

const fillForm = (data: OrganizerProfile | OrganizerWorkspaceItem | null) => {
  clearSlugTimer();
  slugCheckSeq += 1;

  if (!data) {
    name.value = "";
    slug.value = "";
    organizerType.value = "";
    entityKind.value = "LEGAL_ENTITY";
    province.value = "";
    city.value = "";
    phone.value = "";
    email.value = "";
    website.value = "";
    description.value = "";
    slugStatus.value = "idle";
    mediaFieldsRef.value?.reset(null, null);
    return;
  }

  name.value = data.name ?? "";
  slug.value = data.slug ?? "";
  organizerType.value = data.organizerType ?? "";
  entityKind.value = data.entityKind ?? "LEGAL_ENTITY";
  province.value = data.province ?? "";
  city.value = data.city ?? "";
  phone.value = data.phone ?? "";
  email.value = data.email ?? "";
  website.value = data.website ?? "";
  description.value = data.description ?? "";
  slugStatus.value = "unchanged";
  mediaFieldsRef.value?.reset(data.logoUrl ?? null, data.bannerUrl ?? null);
};

watch(
  () => props.initialData,
  (val) => {
    fillForm(val ?? null);
  },
  { immediate: true },
);

watch(slug, () => {
  clearSlugTimer();
  const value = normalizedSlug.value;

  if (slugLocked.value) {
    slugStatus.value = "unchanged";
    return;
  }

  if (
    props.mode === "edit" &&
    props.initialData &&
    value === props.initialData.slug
  ) {
    slugStatus.value = "unchanged";
    return;
  }

  if (!value) {
    slugStatus.value = "idle";
    return;
  }

  if (
    value.length < SLUG_MIN ||
    value.length > SLUG_MAX ||
    !SLUG_REGEX.test(value)
  ) {
    slugStatus.value = "invalid";
    return;
  }

  slugStatus.value = "checking";
  const seq = ++slugCheckSeq;
  slugTimer = setTimeout(async () => {
    const result = await workspaceStore.checkSlug(value);
    if (seq !== slugCheckSeq) return;
    if (!result) {
      slugStatus.value = "idle";
      return;
    }
    if (result.available) {
      slugStatus.value = "available";
    } else if (result.reason === "RESERVED") {
      slugStatus.value = "reserved";
    } else if (result.reason === "TAKEN") {
      slugStatus.value = "taken";
    } else {
      slugStatus.value = "invalid";
    }
  }, 400);
});

const onMediaChange = (payload: OrganizerMediaPayload) => {
  mediaState.value = payload;
};

const isValidWebsite = (raw: string): boolean => {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const handleSubmit = () => {
  if (props.disabled || props.submitting || slugChecking.value) return;

  const trimmedName = name.value.trim();
  if (trimmedName.length < 2) {
    handlerStore.setError("نام برگزارکننده باید حداقل ۲ کاراکتر باشد.");
    return;
  }

  const slugVal = normalizedSlug.value;
  if (!slugLocked.value) {
    if (!slugVal) {
      handlerStore.setError("لطفاً شناسه یکتا (اسلاگ) را وارد کنید.");
      return;
    }
    if (
      slugVal.length < SLUG_MIN ||
      slugVal.length > SLUG_MAX ||
      !SLUG_REGEX.test(slugVal)
    ) {
      handlerStore.setError(
        "شناسه یکتا باید بین ۳ تا ۶۰ کاراکتر و فقط شامل حروف کوچک انگلیسی، عدد و خط تیره باشد.",
      );
      return;
    }
    if (slugStatus.value === "taken") {
      handlerStore.setError("این شناسه یکتا قبلاً ثبت شده است.");
      return;
    }
    if (slugStatus.value === "reserved") {
      handlerStore.setError("این شناسه یکتا رزرو شده و قابل انتخاب نیست.");
      return;
    }
  }

  if (!organizerType.value) {
    handlerStore.setError("لطفاً نوع برگزارکننده را انتخاب کنید.");
    return;
  }

  if (!entityKind.value) {
    handlerStore.setError("لطفاً نوع شخصیت را انتخاب کنید.");
    return;
  }

  const trimmedWebsite = website.value.trim();
  if (trimmedWebsite && !isValidWebsite(trimmedWebsite)) {
    handlerStore.setError("آدرس وب‌سایت باید با http:// یا https:// شروع شود.");
    return;
  }

  const formData = new FormData();
  formData.append("name", trimmedName);
  if (!slugLocked.value) {
    formData.append("slug", slugVal);
  }
  formData.append("organizerType", organizerType.value);
  formData.append("entityKind", entityKind.value);
  formData.append("province", province.value.trim());
  formData.append("city", city.value.trim());
  formData.append("phone", phone.value.trim());
  formData.append("email", email.value.trim());
  formData.append("website", trimmedWebsite);
  formData.append("description", description.value.trim());

  if (mediaState.value.logoFile) {
    formData.append("logo", mediaState.value.logoFile);
  } else if (mediaState.value.removeLogo) {
    formData.append("removeLogo", "true");
  }

  if (mediaState.value.bannerFile) {
    formData.append("banner", mediaState.value.bannerFile);
  } else if (mediaState.value.removeBanner) {
    formData.append("removeBanner", "true");
  }

  emit("submit", formData);
};

onBeforeUnmount(() => {
  clearSlugTimer();
});
</script>

<template>
  <Card class="rounded-4xl py-0! shadow-xs!">
    <CardContent class="p-5 sm:p-6">
      <form class="flex flex-col gap-6" @submit.prevent="handleSubmit">
        <!-- Section 1: Identity -->
        <section class="flex flex-col gap-4">
          <div class="flex flex-col gap-0.5">
            <h3 class="flex items-center gap-2 text-sm font-bold text-foreground">
              <icon-shield-check class="size-4 shrink-0 text-foreground/80" aria-hidden="true" />
              <span>هویت برگزارکننده</span>
            </h3>
            <p class="text-[11px] text-muted-foreground">
              اطلاعات اصلی و آدرس اختصاصی صفحه عمومی برگزارکننده در سایت
            </p>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="flex flex-col gap-1.5">
              <CustomLabel :is-required="true" label="نام برگزارکننده" />
              <Input
                v-model="name"
                type="text"
                placeholder="مثلاً: هیئت بسکتبال استان تهران"
                class="custom-input-focus shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="نام برگزارکننده"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <CustomLabel :is-required="true" label="شناسه یکتا (اسلاگ انگلیسی)" />
              <Input
                v-model="slug"
                type="text"
                dir="ltr"
                placeholder="tehran-basketball"
                class="custom-input-focus text-left shadow-xs"
                :disabled="isReadOnly || props.submitting || slugLocked"
                aria-label="شناسه یکتای برگزارکننده"
              />

              <div class="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                <span class="text-muted-foreground" dir="ltr">
                  /o/{{ normalizedSlug || "your-slug" }}
                </span>

                <span
                  v-if="slugStatus === 'checking'"
                  class="inline-flex items-center gap-1 text-muted-foreground"
                >
                  <Spinner class="size-3" />
                  <span>در حال بررسی…</span>
                </span>
                <span
                  v-else-if="slugStatus === 'available'"
                  class="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400"
                >
                  <icon-check-circle class="size-3.5" aria-hidden="true" />
                  <span>این شناسه آزاد است</span>
                </span>
                <span
                  v-else-if="slugStatus === 'taken'"
                  class="inline-flex items-center gap-1 font-medium text-red-600 dark:text-red-400"
                >
                  <icon-close-circle class="size-3.5" aria-hidden="true" />
                  <span>این شناسه قبلاً ثبت شده است</span>
                </span>
                <span
                  v-else-if="slugStatus === 'reserved'"
                  class="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400"
                >
                  <icon-lock class="size-3.5" aria-hidden="true" />
                  <span>این شناسه رزرو شده است</span>
                </span>
                <span
                  v-else-if="slugStatus === 'invalid'"
                  class="font-medium text-red-600 dark:text-red-400"
                >
                  ۳ تا ۶۰ کاراکتر انگلیسی کوچک، عدد یا خط تیره
                </span>
              </div>

              <div
                v-if="slugLocked"
                class="flex items-center gap-2 rounded-2xl border border-border/70 bg-muted/50 px-3 py-2 text-[11px] text-muted-foreground"
              >
                <icon-lock class="size-3.5 shrink-0" aria-hidden="true" />
                <span>
                  پس از احراز هویت برگزارکننده، شناسه یکتا قابل تغییر نیست.
                </span>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <CustomLabel :is-required="true" label="نوع برگزارکننده" />
              <Select
                v-model="organizerType"
                dir="rtl"
                :disabled="isReadOnly || props.submitting"
              >
                <SelectTrigger
                  class="custom-input-focus w-full shadow-xs"
                  aria-label="انتخاب نوع برگزارکننده"
                >
                  <SelectValue placeholder="انتخاب نوع برگزارکننده" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem
                      v-for="opt in dropdownStore.organizerTypes"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div class="flex flex-col gap-1.5">
              <CustomLabel :is-required="true" label="نوع شخصیت" />
              <Select
                v-model="entityKind"
                dir="rtl"
                :disabled="isReadOnly || props.submitting"
              >
                <SelectTrigger
                  class="custom-input-focus w-full shadow-xs"
                  aria-label="انتخاب نوع شخصیت"
                >
                  <SelectValue placeholder="انتخاب نوع شخصیت" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem
                      v-for="opt in dropdownStore.entityKinds"
                      :key="opt.value"
                      :value="opt.value"
                    >
                      {{ opt.label }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>

        <Separator />

        <!-- Section 2: Location & Contact -->
        <section class="flex flex-col gap-4">
          <div class="flex flex-col gap-0.5">
            <h3 class="flex items-center gap-2 text-sm font-bold text-foreground">
              <icon-globe class="size-4 shrink-0 text-foreground/80" aria-hidden="true" />
              <span>موقعیت و راه‌های ارتباطی</span>
            </h3>
            <p class="text-[11px] text-muted-foreground">
              اختیاری — برای نمایش در صفحه عمومی برگزارکننده و اعتماد بیشتر تیم‌ها
            </p>
          </div>

          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div class="flex flex-col gap-1.5">
              <CustomLabel label="استان" />
              <Input
                v-model="province"
                type="text"
                placeholder="مثلاً: تهران"
                class="custom-input-focus shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="استان"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <CustomLabel label="شهر" />
              <Input
                v-model="city"
                type="text"
                placeholder="مثلاً: تهران"
                class="custom-input-focus shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="شهر"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <CustomLabel label="شماره تماس" />
              <Input
                v-model="phone"
                type="tel"
                dir="ltr"
                placeholder="02188001122"
                class="custom-input-focus text-left shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="شماره تماس"
              />
            </div>

            <div class="flex flex-col gap-1.5">
              <CustomLabel label="ایمیل" />
              <Input
                v-model="email"
                type="email"
                dir="ltr"
                placeholder="info@example.ir"
                class="custom-input-focus text-left shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="ایمیل"
              />
            </div>

            <div class="flex flex-col gap-1.5 md:col-span-2">
              <CustomLabel label="وب‌سایت" />
              <Input
                v-model="website"
                type="url"
                dir="ltr"
                placeholder="https://example.ir"
                class="custom-input-focus text-left shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="وب‌سایت"
              />
            </div>

            <div class="flex flex-col gap-1.5 md:col-span-2">
              <div class="flex items-center justify-between gap-2">
                <CustomLabel label="توضیحات و معرفی برگزارکننده" />
                <span class="text-[10px] text-muted-foreground">
                  {{ description.length }} / {{ DESCRIPTION_MAX }}
                </span>
              </div>
              <Textarea
                v-model="description"
                rows="4"
                :maxlength="DESCRIPTION_MAX"
                placeholder="معرفی کوتاه، حوزه فعالیت یا تاریخچه برگزارکننده…"
                class="custom-input-focus resize-y shadow-xs"
                :disabled="isReadOnly || props.submitting"
                aria-label="توضیحات برگزارکننده"
              />
            </div>
          </div>
        </section>

        <Separator />

        <!-- Section 3: Media -->
        <section class="flex flex-col gap-4">
          <div class="flex flex-col gap-0.5">
            <h3 class="flex items-center gap-2 text-sm font-bold text-foreground">
              <icon-document class="size-4 shrink-0 text-foreground/80" aria-hidden="true" />
              <span>لوگو و بنر</span>
            </h3>
            <p class="text-[11px] text-muted-foreground">
              اختیاری — در کارت لیگ‌ها، پنل و صفحه اختصاصی برگزارکننده نمایش داده می‌شود
            </p>
          </div>

          <OrganizerMediaFields
            ref="mediaFieldsRef"
            :initial-logo-url="props.initialData?.logoUrl ?? null"
            :initial-banner-url="props.initialData?.bannerUrl ?? null"
            :disabled="isReadOnly || props.submitting"
            @change="onMediaChange"
          />
        </section>

        <div
          v-if="!isReadOnly"
          class="flex flex-col-reverse items-stretch justify-end gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center"
        >
          <Button
            type="submit"
            :disabled="props.submitting || slugChecking"
            class="h-10 cursor-pointer rounded-full bg-primary px-7 text-xs font-semibold text-white hover:bg-primary/90 disabled:opacity-60"
          >
            <Spinner v-if="props.submitting" class="size-4" />
            <span>{{ resolvedSubmitLabel }}</span>
          </Button>
        </div>
      </form>
    </CardContent>
  </Card>
</template>
