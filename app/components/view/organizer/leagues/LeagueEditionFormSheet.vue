<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import type { DropdownOption } from "~/store/dropdown/state";
import type {
  CreateOrganizerLeagueEditionPayload,
  CutoffPreviewResult,
  GroupRoundTypeValue,
  LeagueFormatValue,
  LeagueRegistrationMode,
  OrganizerLeagueEditionItem,
  OrganizerLeagueFormatDetail,
  UpdateOrganizerLeagueEditionPayload,
  UpdateOrganizerLeagueFormatPayload,
} from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    open: boolean;
    mode: "create" | "edit" | "view";
    initialTab?: "league" | "format";
    edition: OrganizerLeagueEditionItem | null;
    detailLoading: boolean;
    submitting: boolean;
    formatDetail: OrganizerLeagueFormatDetail | null;
    formatLoading: boolean;
    formatSubmitting: boolean;
    ageCategoryOptions: DropdownOption<number>[];
    seasonOptions: DropdownOption<number>[];
    formSeriesOptions: DropdownOption<number>[];
    formSeriesLoading: boolean;
    formatOptions: DropdownOption<LeagueFormatValue>[];
    groupRoundTypeOptions: DropdownOption<GroupRoundTypeValue>[];
    cutoffPreview: CutoffPreviewResult;
    cutoffLoading: boolean;
    cutoffChecked: boolean;
    canManageCutoffs: boolean;
    canUpdate: boolean;
    isSuspended: boolean;
  }>(),
  {
    initialTab: "league",
  },
);

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "ageCategoryChange", ageCategoryId: number | null): void;
  (
    e: "cutoffQueryChange",
    payload: { ageCategoryId: number | null; seasonId: number | null },
  ): void;
  (e: "tabChange", tab: "league" | "format"): void;
  (e: "create", payload: CreateOrganizerLeagueEditionPayload): void;
  (e: "update", payload: UpdateOrganizerLeagueEditionPayload): void;
  (e: "saveFormat", payload: UpdateOrganizerLeagueFormatPayload): void;
}>();

const activeTab = ref<"league" | "format">("league");

// ── League form fields ───────────────────────────────────────────────────────
const ageCategoryIdStr = ref("");
const seriesIdStr = ref("");
const seasonIdStr = ref("");
const startDate = ref("");
const endDate = ref("");
const rosterDeadline = ref("");
const registrationMode = ref<LeagueRegistrationMode>("APPROVAL_REQUIRED");
const maxTeams = ref<string>("");
const minPlayersPerTeam = ref<string>("");
const maxPlayersPerTeam = ref<string>("");
const description = ref("");

const formErrors = ref<Record<string, string>>({});

// ── Format form fields ───────────────────────────────────────────────────────
const formatValue = ref<LeagueFormatValue | "">("");
const winPoints = ref<string>("2");
const lossPoints = ref<string>("1");
const groupRoundType = ref<GroupRoundTypeValue | "">("");
const defaultQualifiersPerGroup = ref<string>("");

const formatErrors = ref<Record<string, string>>({});

// ── Computed flags ───────────────────────────────────────────────────────────
const isCreate = computed(() => props.mode === "create");
const isReadOnly = computed(() => props.mode === "view" || props.isSuspended);
const registrationModeLock = computed(() =>
  !isCreate.value ? (props.edition?.registrationModeLock ?? null) : null,
);
const isGroupFormat = computed(
  () =>
    formatValue.value === "GROUPS_KNOCKOUT" ||
    formatValue.value === "SINGLE_GROUP_KNOCKOUT",
);
const isFormatReadOnly = computed(
  () =>
    Boolean(props.formatDetail?.lock) ||
    props.mode === "view" ||
    !props.canUpdate ||
    props.isSuspended,
);

const sheetTitle = computed(() => {
  if (props.mode === "create") return "افزودن دوره لیگ";
  if (props.mode === "view") return "مشاهده دوره لیگ";
  return "ویرایش دوره لیگ";
});

const sheetDescription = computed(() => {
  if (props.mode === "create") {
    return "رده سنی، سری لیگ فعال، فصل و تنظیمات اولیه دوره جدید را وارد کنید.";
  }
  if (props.edition) {
    return `${props.edition.series?.name ?? "—"} — ${props.edition.season?.name ?? "—"}`;
  }
  return "اطلاعات و ساختار مسابقات دوره لیگ را بررسی یا ویرایش کنید.";
});

const parseOptionalInt = (val: string): number | null => {
  const trimmed = String(val ?? "").trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : NaN;
};

const syncLeagueForm = () => {
  formErrors.value = {};
  if (props.mode === "create" || !props.edition) {
    ageCategoryIdStr.value = "";
    seriesIdStr.value = "";
    seasonIdStr.value = "";
    startDate.value = "";
    endDate.value = "";
    rosterDeadline.value = "";
    registrationMode.value = "APPROVAL_REQUIRED";
    maxTeams.value = "";
    minPlayersPerTeam.value = "";
    maxPlayersPerTeam.value = "";
    description.value = "";
    return;
  }

  ageCategoryIdStr.value = props.edition.ageCategory?.id
    ? String(props.edition.ageCategory.id)
    : "";
  seriesIdStr.value = props.edition.series?.id
    ? String(props.edition.series.id)
    : "";
  seasonIdStr.value = props.edition.season?.id
    ? String(props.edition.season.id)
    : "";
  startDate.value = props.edition.startDate ?? "";
  endDate.value = props.edition.endDate ?? "";
  rosterDeadline.value = props.edition.rosterDeadline ?? "";
  registrationMode.value = props.edition.registrationMode ?? "OPEN";
  maxTeams.value =
    props.edition.maxTeams !== null && props.edition.maxTeams !== undefined
      ? String(props.edition.maxTeams)
      : "";
  minPlayersPerTeam.value =
    props.edition.minPlayersPerTeam !== null &&
    props.edition.minPlayersPerTeam !== undefined
      ? String(props.edition.minPlayersPerTeam)
      : "";
  maxPlayersPerTeam.value =
    props.edition.maxPlayersPerTeam !== null &&
    props.edition.maxPlayersPerTeam !== undefined
      ? String(props.edition.maxPlayersPerTeam)
      : "";
  description.value = props.edition.description ?? "";
};

const syncFormatForm = () => {
  formatErrors.value = {};
  const ed = props.formatDetail?.edition;
  if (!ed) {
    formatValue.value = "";
    winPoints.value = "2";
    lossPoints.value = "1";
    groupRoundType.value = "";
    defaultQualifiersPerGroup.value = "";
    return;
  }
  formatValue.value = ed.format ?? "";
  winPoints.value = String(ed.winPoints ?? 2);
  lossPoints.value = String(ed.lossPoints ?? 1);
  groupRoundType.value = ed.groupRoundType ?? "";
  defaultQualifiersPerGroup.value =
    ed.defaultQualifiersPerGroup !== null &&
    ed.defaultQualifiersPerGroup !== undefined
      ? String(ed.defaultQualifiersPerGroup)
      : "";
};

watch(
  () => [props.open, props.mode, props.edition?.id] as const,
  ([isOpen]) => {
    if (!isOpen) return;
    activeTab.value = props.mode === "create" ? "league" : props.initialTab;
    syncLeagueForm();
  },
  { immediate: true },
);

watch(
  () => props.edition,
  (next) => {
    if (props.open && props.mode !== "create" && next) {
      syncLeagueForm();
    }
  },
);

watch(
  () => props.formatDetail,
  () => {
    if (props.open) {
      syncFormatForm();
    }
  },
);

const clearFieldError = (field: string) => {
  if (formErrors.value[field]) {
    const next = { ...formErrors.value };
    delete next[field];
    formErrors.value = next;
  }
};

const clearFormatError = (field: string) => {
  if (formatErrors.value[field]) {
    const next = { ...formatErrors.value };
    delete next[field];
    formatErrors.value = next;
  }
};

const handleAgeCategorySelect = (value: unknown) => {
  const next = typeof value === "string" && /^\d+$/.test(value) ? value : "";
  ageCategoryIdStr.value = next;
  seriesIdStr.value = "";
  clearFieldError("ageCategoryId");
  clearFieldError("seriesId");
  clearFieldError("cutoff");

  const ageCategoryId = next ? Number(next) : null;
  const seasonId = seasonIdStr.value ? Number(seasonIdStr.value) : null;
  emit("ageCategoryChange", ageCategoryId);
  emit("cutoffQueryChange", { ageCategoryId, seasonId });
};

const handleSeriesSelect = (value: unknown) => {
  seriesIdStr.value =
    typeof value === "string" && /^\d+$/.test(value) ? value : "";
  clearFieldError("seriesId");
};

const handleSeasonSelect = (value: unknown) => {
  const next = typeof value === "string" && /^\d+$/.test(value) ? value : "";
  seasonIdStr.value = next;
  clearFieldError("seasonId");
  clearFieldError("cutoff");

  const ageCategoryId = ageCategoryIdStr.value
    ? Number(ageCategoryIdStr.value)
    : null;
  const seasonId = next ? Number(next) : null;
  emit("cutoffQueryChange", { ageCategoryId, seasonId });
};

const handleTabChange = (value: string | number) => {
  const tab: "league" | "format" = value === "format" ? "format" : "league";
  activeTab.value = tab;
  emit("tabChange", tab);
};

const handleLeagueSubmit = () => {
  if (isReadOnly.value || props.submitting || props.detailLoading) return;

  const errors: Record<string, string> = {};

  if (isCreate.value) {
    if (!ageCategoryIdStr.value) {
      errors.ageCategoryId = "انتخاب رده سنی الزامی است.";
    }
    if (!seriesIdStr.value) {
      errors.seriesId = "انتخاب سری لیگ الزامی است.";
    }
    if (!seasonIdStr.value) {
      errors.seasonId = "انتخاب فصل الزامی است.";
    }
    if (
      ageCategoryIdStr.value &&
      seasonIdStr.value &&
      props.cutoffChecked &&
      !props.cutoffLoading &&
      !props.cutoffPreview
    ) {
      errors.cutoff =
        "برای این رده سنی و فصل، حدنصاب سنی تعریف نشده است. ابتدا حدنصاب را ثبت کنید.";
    }
  }

  if (startDate.value && endDate.value && endDate.value < startDate.value) {
    errors.endDate = "تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.";
  }

  const parsedMaxTeams = parseOptionalInt(maxTeams.value);
  if (
    parsedMaxTeams !== null &&
    (!Number.isInteger(parsedMaxTeams) || parsedMaxTeams < 2)
  ) {
    errors.maxTeams = "ظرفیت دوره (حداکثر تیم) باید عدد صحیح حداقل ۲ باشد.";
  }

  const parsedMinPlayers = parseOptionalInt(minPlayersPerTeam.value);
  if (
    parsedMinPlayers !== null &&
    (!Number.isInteger(parsedMinPlayers) || parsedMinPlayers < 1)
  ) {
    errors.minPlayersPerTeam = "حداقل بازیکن باید عدد صحیح حداقل ۱ باشد.";
  }

  const parsedMaxPlayers = parseOptionalInt(maxPlayersPerTeam.value);
  if (
    parsedMaxPlayers !== null &&
    (!Number.isInteger(parsedMaxPlayers) || parsedMaxPlayers < 1)
  ) {
    errors.maxPlayersPerTeam = "حداکثر بازیکن باید عدد صحیح حداقل ۱ باشد.";
  } else if (
    parsedMaxPlayers !== null &&
    parsedMaxPlayers < (parsedMinPlayers ?? 1)
  ) {
    errors.maxPlayersPerTeam =
      "حداکثر تعداد بازیکن نمی‌تواند کمتر از حداقل بازیکن باشد.";
  }

  if (description.value.length > 5000) {
    errors.description = "توضیحات نمی‌تواند بیشتر از ۵۰۰۰ کاراکتر باشد.";
  }

  formErrors.value = errors;
  if (Object.keys(errors).length > 0) return;

  const trimmedDescription = description.value.trim();

  if (isCreate.value) {
    emit("create", {
      seriesId: Number(seriesIdStr.value),
      seasonId: Number(seasonIdStr.value),
      startDate: startDate.value || null,
      endDate: endDate.value || null,
      rosterDeadline: rosterDeadline.value || null,
      registrationMode: registrationMode.value,
      maxTeams: parsedMaxTeams,
      minPlayersPerTeam: parsedMinPlayers,
      maxPlayersPerTeam: parsedMaxPlayers,
      description: trimmedDescription || null,
    });
    return;
  }

  const updatePayload: UpdateOrganizerLeagueEditionPayload = {
    startDate: startDate.value || null,
    endDate: endDate.value || null,
    rosterDeadline: rosterDeadline.value || null,
    maxTeams: parsedMaxTeams,
    minPlayersPerTeam: parsedMinPlayers,
    maxPlayersPerTeam: parsedMaxPlayers,
    description: trimmedDescription || null,
  };
  if (!registrationModeLock.value) {
    updatePayload.registrationMode = registrationMode.value;
  }
  emit("update", updatePayload);
};

const handleFormatSubmit = () => {
  if (isFormatReadOnly.value || props.formatSubmitting || props.formatLoading) {
    return;
  }

  const errors: Record<string, string> = {};

  if (!formatValue.value) {
    errors.format = "انتخاب ساختار مسابقات الزامی است.";
  }

  const parsedWin = parseOptionalInt(winPoints.value);
  const parsedLoss = parseOptionalInt(lossPoints.value);

  if (
    parsedWin === null ||
    !Number.isInteger(parsedWin) ||
    parsedWin < 0 ||
    parsedWin > 10
  ) {
    errors.winPoints = "امتیاز برد باید عددی صحیح بین ۰ تا ۱۰ باشد.";
  }

  if (
    parsedLoss === null ||
    !Number.isInteger(parsedLoss) ||
    parsedLoss < 0 ||
    parsedLoss > 10
  ) {
    errors.lossPoints = "امتیاز باخت باید عددی صحیح بین ۰ تا ۱۰ باشد.";
  }

  if (
    !errors.winPoints &&
    !errors.lossPoints &&
    parsedWin !== null &&
    parsedLoss !== null &&
    parsedWin <= parsedLoss
  ) {
    errors.winPoints = "امتیاز برد باید بیشتر از امتیاز باخت باشد.";
  }

  let parsedQualifiers: number | null = null;
  if (isGroupFormat.value) {
    if (!groupRoundType.value) {
      errors.groupRoundType = "انتخاب نوع دور مسابقات گروهی الزامی است.";
    }
    parsedQualifiers = parseOptionalInt(defaultQualifiersPerGroup.value);
    if (
      parsedQualifiers === null ||
      !Number.isInteger(parsedQualifiers) ||
      parsedQualifiers < 1 ||
      parsedQualifiers > 64
    ) {
      errors.defaultQualifiersPerGroup =
        "تعداد صعودکننده‌ها باید عددی صحیح بین ۱ تا ۶۴ باشد.";
    }
  }

  formatErrors.value = errors;
  if (Object.keys(errors).length > 0 || !formatValue.value) return;

  const payload: UpdateOrganizerLeagueFormatPayload = {
    format: formatValue.value,
    winPoints: parsedWin!,
    lossPoints: parsedLoss!,
  };

  if (isGroupFormat.value && groupRoundType.value && parsedQualifiers !== null) {
    payload.groupRoundType = groupRoundType.value;
    payload.defaultQualifiersPerGroup = parsedQualifiers;
  }

  emit("saveFormat", payload);
};

const showPrimarySubmit = computed(() => {
  if (activeTab.value === "league") {
    return !isReadOnly.value;
  }
  return !isFormatReadOnly.value;
});
</script>

<template>
  <LayoutResponsiveSheet
    :open="open"
    :title="sheetTitle"
    :description="sheetDescription"
    sheet-content-class="w-full sm:max-w-lg p-0 gap-0"
    drawer-content-class="h-[92vh] max-h-[92vh] mt-0"
    @update:open="emit('update:open', $event)"
  >
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- Tabs (Edit / View modes only) -->
      <div v-if="!isCreate" class="border-b border-border/70 px-5 pt-3 pb-3">
        <Tabs
          :model-value="activeTab"
          dir="rtl"
          class="w-full"
          @update:model-value="handleTabChange"
        >
          <TabsList class="grid h-9 w-full grid-cols-2 rounded-full">
            <TabsTrigger value="league" class="rounded-full text-xs">
              اطلاعات دوره
            </TabsTrigger>
            <TabsTrigger value="format" class="rounded-full text-xs">
              ساختار مسابقات
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <!-- Scrollable Body -->
      <div class="flex-1 overflow-y-auto px-5 py-4">
        <!-- TAB 1: League Info -->
        <template v-if="activeTab === 'league'">
          <div
            v-if="!isCreate && detailLoading && !edition"
            class="flex flex-col gap-4 py-1"
            aria-hidden="true"
          >
            <Skeleton class="h-24 w-full rounded-2xl" />
            <Skeleton class="h-10 w-full rounded-xl" />
            <Skeleton class="h-10 w-full rounded-xl" />
            <Skeleton class="h-10 w-full rounded-xl" />
            <Skeleton class="h-20 w-full rounded-xl" />
          </div>

          <form
            v-else
            id="organizer-league-edition-form"
            class="flex flex-col gap-4"
            @submit.prevent="handleLeagueSubmit"
          >
            <!-- Context Alert -->
            <Alert
              class="rounded-2xl border-sky-200/70 bg-sky-50/70 py-2.5 dark:border-sky-900/60 dark:bg-sky-950/30"
            >
              <AlertDescription
                class="text-[11px] leading-5 text-sky-900 dark:text-sky-200"
              >
                <template v-if="isCreate">
                  در صورت تعیین مهلت ثبت ترکیب معتبر (امروز یا آینده)، وضعیت
                  دوره خودکار «در حال ثبت‌نام» می‌شود؛ در غیر این صورت «غیرفعال»
                  ثبت خواهد شد.
                </template>
                <template v-else-if="mode === 'view'">
                  این دوره در حالت مشاهده (فقط‌خواندنی) باز شده است.
                </template>
                <template v-else>
                  اطلاعات پایه دوره (رده سنی، سری لیگ، فصل و حدنصاب سنی) پس از
                  ثبت قابل تغییر نیستند.
                </template>
              </AlertDescription>
            </Alert>

            <!-- Create Mode: Identity Selects -->
            <template v-if="isCreate">
              <div class="flex flex-col gap-1.5">
                <Label class="text-xs font-semibold">
                  رده سنی
                  <span class="text-destructive">*</span>
                </Label>
                <Select
                  :model-value="ageCategoryIdStr"
                  :disabled="submitting"
                  @update:model-value="handleAgeCategorySelect"
                >
                  <SelectTrigger
                    class="h-10 w-full rounded-xl text-xs"
                    :aria-invalid="Boolean(formErrors.ageCategoryId)"
                  >
                    <SelectValue placeholder="انتخاب رده سنی" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="cat in ageCategoryOptions"
                      :key="cat.value"
                      :value="String(cat.value)"
                      class="text-xs"
                    >
                      {{ cat.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p
                  v-if="formErrors.ageCategoryId"
                  class="text-[11px] text-destructive"
                >
                  {{ formErrors.ageCategoryId }}
                </p>
              </div>

              <div class="flex flex-col gap-1.5">
                <Label class="text-xs font-semibold">
                  سری لیگ (فقط سری‌های فعال)
                  <span class="text-destructive">*</span>
                </Label>
                <Select
                  :model-value="seriesIdStr"
                  :disabled="submitting || !ageCategoryIdStr || formSeriesLoading"
                  @update:model-value="handleSeriesSelect"
                >
                  <SelectTrigger
                    class="h-10 w-full rounded-xl text-xs"
                    :aria-invalid="Boolean(formErrors.seriesId)"
                  >
                    <SelectValue
                      :placeholder="
                        !ageCategoryIdStr
                          ? 'ابتدا رده سنی را انتخاب کنید'
                          : formSeriesLoading
                            ? 'در حال دریافت سری‌ها...'
                            : 'انتخاب سری لیگ'
                      "
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="s in formSeriesOptions"
                      :key="s.value"
                      :value="String(s.value)"
                      class="text-xs"
                    >
                      {{ s.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p
                  v-if="formErrors.seriesId"
                  class="text-[11px] text-destructive"
                >
                  {{ formErrors.seriesId }}
                </p>
                <p
                  v-else-if="
                    ageCategoryIdStr &&
                    !formSeriesLoading &&
                    formSeriesOptions.length === 0
                  "
                  class="text-[11px] text-muted-foreground"
                >
                  سری لیگ فعالی برای این رده سنی ثبت نشده است.
                  <NuxtLink
                    to="/panel/organizer/league-series"
                    class="font-semibold text-primary underline underline-offset-2"
                  >
                    مدیریت سری لیگ‌ها
                  </NuxtLink>
                </p>
              </div>

              <div class="flex flex-col gap-1.5">
                <Label class="text-xs font-semibold">
                  فصل
                  <span class="text-destructive">*</span>
                </Label>
                <Select
                  :model-value="seasonIdStr"
                  :disabled="submitting"
                  @update:model-value="handleSeasonSelect"
                >
                  <SelectTrigger
                    class="h-10 w-full rounded-xl text-xs"
                    :aria-invalid="Boolean(formErrors.seasonId)"
                  >
                    <SelectValue placeholder="انتخاب فصل" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="season in seasonOptions"
                      :key="season.value"
                      :value="String(season.value)"
                      class="text-xs"
                    >
                      {{ season.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p
                  v-if="formErrors.seasonId"
                  class="text-[11px] text-destructive"
                >
                  {{ formErrors.seasonId }}
                </p>
              </div>

              <!-- Live Cutoff Preview -->
              <div
                v-if="ageCategoryIdStr && seasonIdStr && cutoffLoading"
                class="flex items-center gap-2 rounded-2xl border border-border/70 bg-muted/30 px-3.5 py-2.5 text-[11px] text-muted-foreground"
              >
                <Spinner class="size-3.5" />
                <span>در حال بررسی حدنصاب سنی...</span>
              </div>

              <Alert
                v-else-if="ageCategoryIdStr && seasonIdStr && cutoffPreview"
                class="rounded-2xl border-emerald-200/70 bg-emerald-50/70 py-2.5 dark:border-emerald-900/60 dark:bg-emerald-950/30"
              >
                <AlertDescription
                  class="text-[11px] leading-5 text-emerald-900 dark:text-emerald-200"
                >
                  {{
                    cutoffPreview.minBirthDate
                      ? `حداقل تاریخ تولد برای این رده و فصل: ${cutoffPreview.minBirthDate}`
                      : "محدودیت سنی برای این رده و فصل: بدون محدودیت سنی"
                  }}
                </AlertDescription>
              </Alert>

              <Alert
                v-else-if="
                  ageCategoryIdStr &&
                  seasonIdStr &&
                  cutoffChecked &&
                  !cutoffPreview
                "
                class="rounded-2xl border-amber-300/70 bg-amber-50/70 py-2.5 dark:border-amber-800/60 dark:bg-amber-950/30"
              >
                <AlertDescription
                  class="flex flex-col gap-1.5 text-[11px] leading-5 text-amber-900 dark:text-amber-200"
                >
                  <span>
                    برای این رده سنی و فصل، حدنصاب سنی تعریف نشده است.
                  </span>
                  <NuxtLink
                    v-if="canManageCutoffs"
                    to="/panel/organizer/age-category-cutoffs"
                    class="w-fit font-semibold underline underline-offset-2"
                  >
                    رفتن به مدیریت حدنصاب‌های سنی
                  </NuxtLink>
                </AlertDescription>
              </Alert>

              <p
                v-if="formErrors.cutoff"
                class="text-[11px] text-destructive"
              >
                {{ formErrors.cutoff }}
              </p>
            </template>

            <!-- Edit / View Mode: Read-only Identity Summary -->
            <div
              v-else-if="edition"
              class="grid grid-cols-2 gap-3 rounded-2xl border border-border/70 bg-muted/40 p-3.5 text-xs"
            >
              <div class="min-w-0">
                <div class="text-[10.5px] text-muted-foreground">رده سنی</div>
                <div class="mt-0.5 truncate font-semibold text-foreground">
                  {{ edition.ageCategory?.name ?? "—" }}
                </div>
              </div>
              <div class="min-w-0">
                <div class="text-[10.5px] text-muted-foreground">سری لیگ</div>
                <div class="mt-0.5 truncate font-semibold text-foreground">
                  {{ edition.series?.name ?? "—" }}
                </div>
              </div>
              <div class="min-w-0">
                <div class="text-[10.5px] text-muted-foreground">فصل</div>
                <div class="mt-0.5 truncate font-semibold text-foreground">
                  {{ edition.season?.name ?? "—" }}
                </div>
              </div>
              <div class="min-w-0">
                <div class="text-[10.5px] text-muted-foreground">
                  {{
                    edition.minBirthDate ? "حداقل تاریخ تولد" : "محدودیت سنی"
                  }}
                </div>
                <div class="mt-0.5 truncate font-semibold text-foreground">
                  {{ edition.minBirthDate ?? "بدون محدودیت سنی" }}
                </div>
              </div>
            </div>

            <!-- Dates -->
            <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div class="flex flex-col gap-1.5">
                <Label for="league-startDate" class="text-xs font-semibold">
                  تاریخ شروع
                </Label>
                <ClientOnly>
                  <date-picker
                    id="league-startDate"
                    v-model="startDate"
                    simple
                    clearable
                    :disabled="submitting || isReadOnly"
                    placeholder="تاریخ شروع"
                    format="jYYYY/jMM/jDD"
                    display-format="jYYYY/jMM/jDD"
                    class="default-scroll w-full text-center text-xs"
                    color="#005F78"
                    @change="clearFieldError('endDate')"
                  />
                </ClientOnly>
              </div>

              <div class="flex flex-col gap-1.5">
                <Label for="league-endDate" class="text-xs font-semibold">
                  تاریخ پایان
                </Label>
                <ClientOnly>
                  <date-picker
                    id="league-endDate"
                    v-model="endDate"
                    simple
                    clearable
                    :disabled="submitting || isReadOnly"
                    placeholder="تاریخ پایان"
                    format="jYYYY/jMM/jDD"
                    display-format="jYYYY/jMM/jDD"
                    class="default-scroll w-full text-center text-xs"
                    color="#005F78"
                    @change="clearFieldError('endDate')"
                  />
                </ClientOnly>
                <p
                  v-if="formErrors.endDate"
                  class="text-[11px] text-destructive"
                >
                  {{ formErrors.endDate }}
                </p>
              </div>
            </div>

            <div class="flex flex-col gap-1.5">
              <Label for="league-rosterDeadline" class="text-xs font-semibold">
                مهلت ثبت ترکیب
              </Label>
              <ClientOnly>
                <date-picker
                  id="league-rosterDeadline"
                  v-model="rosterDeadline"
                  simple
                  clearable
                  :disabled="submitting || isReadOnly"
                  placeholder="مهلت ثبت ترکیب"
                  format="jYYYY/jMM/jDD"
                  display-format="jYYYY/jMM/jDD"
                  class="default-scroll w-full text-center text-xs"
                  color="#005F78"
                />
              </ClientOnly>
            </div>

            <!-- Registration Mode -->
            <div class="flex flex-col gap-1.5">
              <Label class="text-xs font-semibold">نحوه ثبت‌نام</Label>
              <Select
                v-model="registrationMode"
                :disabled="submitting || isReadOnly || Boolean(registrationModeLock)"
              >
                <SelectTrigger class="h-10 w-full rounded-xl text-xs">
                  <SelectValue placeholder="انتخاب نحوه ثبت‌نام" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="APPROVAL_REQUIRED" class="text-xs">
                    نیازمند تایید برگزارکننده
                  </SelectItem>
                  <SelectItem value="OPEN" class="text-xs">
                    ثبت‌نام آزاد
                  </SelectItem>
                </SelectContent>
              </Select>
              <AdvisoryChip
                v-if="registrationModeLock"
                :advisory="registrationModeLock"
              />
            </div>

            <!-- Capacity & Player Limits -->
            <div class="flex flex-col gap-1.5">
              <Label for="league-maxTeams" class="text-xs font-semibold">
                ظرفیت دوره (حداکثر تیم)
              </Label>
              <Input
                id="league-maxTeams"
                v-model="maxTeams"
                type="number"
                min="2"
                :disabled="submitting || isReadOnly"
                placeholder="نامحدود"
                class="h-10 rounded-xl text-xs"
                :aria-invalid="Boolean(formErrors.maxTeams)"
                @input="clearFieldError('maxTeams')"
              />
              <p
                v-if="formErrors.maxTeams"
                class="text-[11px] text-destructive"
              >
                {{ formErrors.maxTeams }}
              </p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="flex flex-col gap-1.5">
                <Label for="league-minPlayers" class="text-xs font-semibold">
                  حداقل بازیکن
                </Label>
                <Input
                  id="league-minPlayers"
                  v-model="minPlayersPerTeam"
                  type="number"
                  min="1"
                  :disabled="submitting || isReadOnly"
                  placeholder="پیش‌فرض ۱"
                  class="h-10 rounded-xl text-xs"
                  :aria-invalid="Boolean(formErrors.minPlayersPerTeam)"
                  @input="
                    clearFieldError('minPlayersPerTeam');
                    clearFieldError('maxPlayersPerTeam');
                  "
                />
                <p
                  v-if="formErrors.minPlayersPerTeam"
                  class="text-[11px] text-destructive"
                >
                  {{ formErrors.minPlayersPerTeam }}
                </p>
              </div>

              <div class="flex flex-col gap-1.5">
                <Label for="league-maxPlayers" class="text-xs font-semibold">
                  حداکثر بازیکن
                </Label>
                <Input
                  id="league-maxPlayers"
                  v-model="maxPlayersPerTeam"
                  type="number"
                  min="1"
                  :disabled="submitting || isReadOnly"
                  placeholder="نامحدود"
                  class="h-10 rounded-xl text-xs"
                  :aria-invalid="Boolean(formErrors.maxPlayersPerTeam)"
                  @input="clearFieldError('maxPlayersPerTeam')"
                />
                <p
                  v-if="formErrors.maxPlayersPerTeam"
                  class="text-[11px] text-destructive"
                >
                  {{ formErrors.maxPlayersPerTeam }}
                </p>
              </div>
            </div>

            <!-- Description -->
            <div class="flex flex-col gap-1.5">
              <Label for="league-description" class="text-xs font-semibold">
                توضیحات
              </Label>
              <Textarea
                id="league-description"
                v-model="description"
                rows="3"
                :disabled="submitting || isReadOnly"
                placeholder="توضیحات تکمیلی دوره لیگ..."
                class="rounded-xl text-xs leading-6"
                :aria-invalid="Boolean(formErrors.description)"
                @input="clearFieldError('description')"
              />
              <p
                v-if="formErrors.description"
                class="text-[11px] text-destructive"
              >
                {{ formErrors.description }}
              </p>
            </div>
          </form>
        </template>

        <!-- TAB 2: Competition Format -->
        <template v-else>
          <div
            v-if="formatLoading"
            class="flex flex-col gap-4 py-1"
            aria-hidden="true"
          >
            <Skeleton class="h-10 w-full rounded-xl" />
            <div class="grid grid-cols-2 gap-3">
              <Skeleton class="h-10 w-full rounded-xl" />
              <Skeleton class="h-10 w-full rounded-xl" />
            </div>
            <Skeleton class="h-10 w-full rounded-xl" />
            <Skeleton class="h-10 w-full rounded-xl" />
          </div>

          <form
            v-else
            id="organizer-league-format-form"
            class="flex flex-col gap-4"
            @submit.prevent="handleFormatSubmit"
          >
            <Alert
              v-if="formatDetail?.lock"
              class="rounded-2xl border-amber-300/70 bg-amber-50/70 py-2.5 dark:border-amber-800/60 dark:bg-amber-950/30"
            >
              <AlertDescription
                class="text-[11px] leading-5 text-amber-900 dark:text-amber-200"
              >
                {{ formatDetail.lock.message }}
              </AlertDescription>
            </Alert>

            <div class="flex flex-col gap-1.5">
              <Label class="text-xs font-semibold">
                ساختار مسابقات
                <span class="text-destructive">*</span>
              </Label>
              <Select
                v-model="formatValue"
                :disabled="formatSubmitting || isFormatReadOnly"
                @update:model-value="clearFormatError('format')"
              >
                <SelectTrigger
                  class="h-10 w-full rounded-xl text-xs"
                  :aria-invalid="Boolean(formatErrors.format)"
                >
                  <SelectValue placeholder="انتخاب ساختار مسابقات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="opt in formatOptions"
                    :key="opt.value"
                    :value="opt.value"
                    class="text-xs"
                  >
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p
                v-if="formatErrors.format"
                class="text-[11px] text-destructive"
              >
                {{ formatErrors.format }}
              </p>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div class="flex flex-col gap-1.5">
                <Label for="format-winPoints" class="text-xs font-semibold">
                  امتیاز برد
                  <span class="text-destructive">*</span>
                </Label>
                <Input
                  id="format-winPoints"
                  v-model="winPoints"
                  type="number"
                  min="0"
                  max="10"
                  step="1"
                  :disabled="formatSubmitting || isFormatReadOnly"
                  class="h-10 rounded-xl text-xs"
                  :aria-invalid="Boolean(formatErrors.winPoints)"
                  @input="clearFormatError('winPoints')"
                />
                <p
                  v-if="formatErrors.winPoints"
                  class="text-[11px] text-destructive"
                >
                  {{ formatErrors.winPoints }}
                </p>
              </div>

              <div class="flex flex-col gap-1.5">
                <Label for="format-lossPoints" class="text-xs font-semibold">
                  امتیاز باخت
                  <span class="text-destructive">*</span>
                </Label>
                <Input
                  id="format-lossPoints"
                  v-model="lossPoints"
                  type="number"
                  min="0"
                  max="10"
                  step="1"
                  :disabled="formatSubmitting || isFormatReadOnly"
                  class="h-10 rounded-xl text-xs"
                  :aria-invalid="Boolean(formatErrors.lossPoints)"
                  @input="clearFormatError('lossPoints')"
                />
                <p
                  v-if="formatErrors.lossPoints"
                  class="text-[11px] text-destructive"
                >
                  {{ formatErrors.lossPoints }}
                </p>
              </div>
            </div>

            <template v-if="isGroupFormat">
              <div class="flex flex-col gap-1.5">
                <Label class="text-xs font-semibold">
                  نوع دور مسابقات گروهی
                  <span class="text-destructive">*</span>
                </Label>
                <Select
                  v-model="groupRoundType"
                  :disabled="formatSubmitting || isFormatReadOnly"
                  @update:model-value="clearFormatError('groupRoundType')"
                >
                  <SelectTrigger
                    class="h-10 w-full rounded-xl text-xs"
                    :aria-invalid="Boolean(formatErrors.groupRoundType)"
                  >
                    <SelectValue placeholder="انتخاب نوع دور" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem
                      v-for="opt in groupRoundTypeOptions"
                      :key="opt.value"
                      :value="opt.value"
                      class="text-xs"
                    >
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p
                  v-if="formatErrors.groupRoundType"
                  class="text-[11px] text-destructive"
                >
                  {{ formatErrors.groupRoundType }}
                </p>
              </div>

              <div class="flex flex-col gap-1.5">
                <Label for="format-qualifiers" class="text-xs font-semibold">
                  {{
                    formatValue === "SINGLE_GROUP_KNOCKOUT"
                      ? "تعداد کل صعودکننده‌ها"
                      : "تعداد صعودکننده‌ی هر گروه"
                  }}
                  <span class="text-destructive">*</span>
                </Label>
                <Input
                  id="format-qualifiers"
                  v-model="defaultQualifiersPerGroup"
                  type="number"
                  min="1"
                  max="64"
                  step="1"
                  :disabled="formatSubmitting || isFormatReadOnly"
                  class="h-10 rounded-xl text-xs"
                  :aria-invalid="Boolean(formatErrors.defaultQualifiersPerGroup)"
                  @input="clearFormatError('defaultQualifiersPerGroup')"
                />
                <p
                  v-if="formatErrors.defaultQualifiersPerGroup"
                  class="text-[11px] text-destructive"
                >
                  {{ formatErrors.defaultQualifiersPerGroup }}
                </p>
              </div>
            </template>
          </form>
        </template>
      </div>
    </div>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2 px-1">
        <Button
          type="button"
          variant="outline"
          :disabled="submitting || formatSubmitting"
          class="cursor-pointer rounded-full px-5 text-xs"
          @click="emit('update:open', false)"
        >
          {{ showPrimarySubmit ? "انصراف" : "بستن" }}
        </Button>

        <Button
          v-if="activeTab === 'league' && showPrimarySubmit"
          type="submit"
          form="organizer-league-edition-form"
          :disabled="submitting || detailLoading || cutoffLoading"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="submitting" class="size-3.5" />
          <span>{{ isCreate ? "افزودن دوره" : "ذخیره تغییرات" }}</span>
        </Button>

        <Button
          v-else-if="activeTab === 'format' && showPrimarySubmit"
          type="submit"
          form="organizer-league-format-form"
          :disabled="formatSubmitting || formatLoading"
          class="cursor-pointer gap-1.5 rounded-full bg-primary px-6 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <Spinner v-if="formatSubmitting" class="size-3.5" />
          <span>ذخیره ساختار</span>
        </Button>
      </div>
    </template>
  </LayoutResponsiveSheet>
</template>
