<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import InfiniteScroll from "~/components/InfiniteScroll.vue";
import TablePageSize from "~/components/table/TablePageSize.vue";
import CutoffCard from "~/components/view/organizer/cutoffs/CutoffCard.vue";
import CutoffFormSheet from "~/components/view/organizer/cutoffs/CutoffFormSheet.vue";
import CutoffTable from "~/components/view/organizer/cutoffs/CutoffTable.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerCutoffsStore } from "~/store/organizer/cutoffs";
import type {
  CreateOrganizerCutoffPayload,
  OrganizerCutoffItem,
  UpdateOrganizerCutoffPayload,
} from "~/store/organizer/cutoffs/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const workspaceStore = useOrganizerWorkspaceStore();
const cutoffsStore = useOrganizerCutoffsStore();
const { isSuspended, hasPermission } = useOrganizerPermission();

const canView = computed(() => hasPermission("age-category-cutoffs.view"));
const canCreate = computed(() => hasPermission("age-category-cutoffs.create"));
const canUpdate = computed(() => hasPermission("age-category-cutoffs.update"));
const canDelete = computed(() => hasPermission("age-category-cutoffs.delete"));

const DEFAULT_CARD_PAGE_SIZE = 10;

const viewMode = ref<"card" | "table">("card");
const page = ref(1);
const pageSize = ref(DEFAULT_CARD_PAGE_SIZE);
const selectedSeasonId = ref<string>("ALL");
const selectedAgeCategoryId = ref<string>("ALL");

const sheetOpen = ref(false);
const sheetMode = ref<"create" | "edit">("create");
const selectedCutoff = ref<OrganizerCutoffItem | null>(null);
const loadingEditId = ref<number | null>(null);

const deleteDialogOpen = ref(false);
const deleteTarget = ref<OrganizerCutoffItem | null>(null);

const totalItems = computed(() => cutoffsStore.meta.total);
const activeSeasonId = computed<number | null>(() =>
  selectedSeasonId.value === "ALL" ? null : Number(selectedSeasonId.value),
);
const activeAgeCategoryId = computed<number | null>(() =>
  selectedAgeCategoryId.value === "ALL"
    ? null
    : Number(selectedAgeCategoryId.value),
);
const isFiltered = computed(
  () => activeSeasonId.value !== null || activeAgeCategoryId.value !== null,
);
const selectedAgeCategoryLabel = computed(() => {
  if (selectedAgeCategoryId.value === "ALL") return "همه رده‌های سنی";
  return (
    cutoffsStore.ageCategoryOptions.find(
      (cat) => String(cat.value) === selectedAgeCategoryId.value,
    )?.label ?? "همه رده‌های سنی"
  );
});
const hasNoSeasons = computed(
  () => cutoffsStore.seasonsLoaded && cutoffsStore.seasonOptions.length === 0,
);
const hasMoreCards = computed(
  () =>
    cutoffsStore.cutoffs.length > 0 &&
    cutoffsStore.cutoffs.length < totalItems.value,
);

let suppressQueryWatch = false;

const loadCutoffs = async (options?: { append?: boolean }) => {
  if (!workspaceStore.activeOrganizerId || !canView.value) return;
  const effectivePageSize =
    viewMode.value === "card" ? DEFAULT_CARD_PAGE_SIZE : pageSize.value;
  await cutoffsStore.fetchCutoffs({
    page: page.value,
    pageSize: effectivePageSize,
    seasonId: activeSeasonId.value,
    ageCategoryId: activeAgeCategoryId.value,
    organizerId: workspaceStore.activeOrganizerId,
    append: options?.append,
  });
};

const loadMoreCards = () => {
  if (
    viewMode.value !== "card" ||
    cutoffsStore.loading ||
    !hasMoreCards.value
  ) {
    return;
  }
  suppressQueryWatch = true;
  page.value += 1;
  void loadCutoffs({ append: true }).finally(() => {
    suppressQueryWatch = false;
  });
};

watch([page, pageSize, selectedSeasonId, selectedAgeCategoryId], () => {
  if (suppressQueryWatch) return;
  void loadCutoffs();
});

watch(viewMode, (mode, prev) => {
  if (mode === prev) return;
  suppressQueryWatch = true;
  page.value = 1;
  if (mode === "card") {
    pageSize.value = DEFAULT_CARD_PAGE_SIZE;
  }
  nextTick(() => {
    suppressQueryWatch = false;
    void loadCutoffs();
  });
});

const handleSeasonFilterChange = (value: unknown) => {
  const next =
    typeof value === "string" && value !== "ALL" && /^\d+$/.test(value)
      ? value
      : "ALL";
  selectedSeasonId.value = next;
  page.value = 1;
};

const selectAgeCategoryChip = (value: string) => {
  if (selectedAgeCategoryId.value === value) return;
  selectedAgeCategoryId.value = value;
  page.value = 1;
};

const handlePageSizeChange = (value: number) => {
  pageSize.value = value;
  page.value = 1;
};

const clearFilters = () => {
  suppressQueryWatch = true;
  selectedSeasonId.value = "ALL";
  selectedAgeCategoryId.value = "ALL";
  page.value = 1;
  nextTick(() => {
    suppressQueryWatch = false;
    void loadCutoffs();
  });
};

watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    suppressQueryWatch = true;
    page.value = 1;
    selectedSeasonId.value = "ALL";
    selectedAgeCategoryId.value = "ALL";
    sheetOpen.value = false;
    selectedCutoff.value = null;
    loadingEditId.value = null;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    cutoffsStore.reset();
    nextTick(() => {
      suppressQueryWatch = false;
      if (id && canView.value) {
        void cutoffsStore.fetchSeasonOptions(true, id);
        void loadCutoffs();
      }
    });
  },
);

const openCreate = () => {
  if (!canCreate.value || isSuspended.value) return;
  sheetMode.value = "create";
  selectedCutoff.value = null;
  cutoffsStore.cutoffDetail = null;
  sheetOpen.value = true;
};

const openEdit = async (cutoff: OrganizerCutoffItem) => {
  if (
    !canUpdate.value ||
    isSuspended.value ||
    cutoff.lock ||
    loadingEditId.value !== null
  ) {
    return;
  }
  sheetMode.value = "edit";
  selectedCutoff.value = cutoff;
  loadingEditId.value = cutoff.id;
  sheetOpen.value = true;

  try {
    const detail = await cutoffsStore.fetchCutoffById(cutoff.id);
    if (detail && selectedCutoff.value?.id === cutoff.id) {
      selectedCutoff.value = detail;
    }
  } finally {
    if (loadingEditId.value === cutoff.id) {
      loadingEditId.value = null;
    }
  }
};

const handleCreateSubmit = async (payload: CreateOrganizerCutoffPayload) => {
  const created = await cutoffsStore.createCutoff(payload);
  if (!created) return;

  sheetOpen.value = false;
  if (page.value !== 1) {
    page.value = 1;
  } else {
    await loadCutoffs();
  }
};

const handleUpdateSubmit = async (payload: UpdateOrganizerCutoffPayload) => {
  if (!selectedCutoff.value) return;
  const updated = await cutoffsStore.updateCutoff(
    selectedCutoff.value.id,
    payload,
  );
  if (!updated) return;

  sheetOpen.value = false;
  selectedCutoff.value = null;
  if (viewMode.value === "card" && page.value !== 1) {
    page.value = 1;
  } else {
    await loadCutoffs();
  }
};

const openDeleteDialog = (cutoff: OrganizerCutoffItem) => {
  if (!canDelete.value || isSuspended.value || cutoff.lock) return;
  deleteTarget.value = cutoff;
  deleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const ok = await cutoffsStore.deleteCutoff(deleteTarget.value.id);
  if (!ok) return;

  deleteDialogOpen.value = false;
  deleteTarget.value = null;

  if (viewMode.value === "card") {
    if (page.value !== 1) {
      page.value = 1;
    } else {
      await loadCutoffs();
    }
    return;
  }

  if (cutoffsStore.cutoffs.length <= 1 && page.value > 1) {
    page.value -= 1;
  } else {
    await loadCutoffs();
  }
};

onMounted(() => {
  if (!canView.value) return;
  void Promise.all([
    cutoffsStore.fetchAgeCategoryOptions(),
    cutoffsStore.fetchSeasonOptions(),
    loadCutoffs(),
  ]);
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- No Permission State -->
    <Card v-if="!canView" class="gap-0 rounded-4xl py-0 shadow-xs!">
      <CardContent
        class="flex flex-col items-center justify-center gap-3 p-10 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-lock class="size-6" aria-hidden="true" />
        </div>
        <h2 class="text-sm font-bold text-foreground">
          دسترسی به مدیریت حدنصاب‌های سنی ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت حدنصاب‌های سنی این برگزارکننده، با مالک فضای
          کاری تماس بگیرید.
        </p>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full px-5 text-xs"
        >
          <NuxtLink to="/panel/organizer/settings">
            بازگشت به تنظیمات برگزارکننده
          </NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Suspended Alert -->
      <Alert
        v-if="isSuspended"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertTitle class="text-xs font-bold text-amber-900 dark:text-amber-200">
          برگزارکننده معلق است
        </AlertTitle>
        <AlertDescription
          class="text-[11px] leading-5 text-amber-800 dark:text-amber-300"
        >
          در حالت تعلیق امکان ایجاد، ویرایش یا حذف حدنصاب‌های سنی غیرفعال است.
        </AlertDescription>
      </Alert>

      <!-- Toolbar Card -->
      <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
        <CardContent
          class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div class="flex items-start gap-3">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              <icon-date-number class="size-5" aria-hidden="true" />
            </div>
            <div class="flex flex-col gap-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-bold text-foreground">
                  حدنصاب‌های سنی
                </h2>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ totalItems }} حدنصاب
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                حداقل تاریخ تولد مجاز (یا بدون محدودیت سنی) را برای رده‌های سنی
                در هر فصل تعریف کنید.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <!-- Page Size (Table mode only) -->
            <TablePageSize
              v-if="viewMode === 'table'"
              :model-value="pageSize"
              @update:model-value="handlePageSizeChange"
            />

            <!-- View Mode Switcher (Card Default / Table) -->
            <div
              class="inline-flex items-center rounded-full border border-border bg-muted/50 p-0.5"
              role="group"
              aria-label="نحوه نمایش"
            >
              <button
                type="button"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
                :class="
                  viewMode === 'card'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                "
                :aria-pressed="viewMode === 'card'"
                @click="viewMode = 'card'"
              >
                <svg
                  class="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>کارت</span>
              </button>

              <button
                type="button"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors"
                :class="
                  viewMode === 'table'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                "
                :aria-pressed="viewMode === 'table'"
                @click="viewMode = 'table'"
              >
                <svg
                  class="size-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                  <line x1="9" y1="10" x2="9" y2="20" />
                </svg>
                <span>جدول</span>
              </button>
            </div>

            <!-- Add Cutoff Button -->
            <Button
              v-if="canCreate"
              type="button"
              size="sm"
              :disabled="isSuspended"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="openCreate"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>افزودن حدنصاب سنی</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- Filters Bar: Age Category Switcher (start/right) & Remaining Filters (end/left) -->
      <div
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <!-- Age Category Selector (WorkspaceSwitcher-style dropdown, Read-Only Platform Categories) -->
        <Skeleton
          v-if="
            cutoffsStore.ageCategoriesLoading &&
            cutoffsStore.ageCategoryOptions.length === 0
          "
          class="h-[54px] w-full rounded-2xl sm:w-64"
          aria-hidden="true"
        />

        <DropdownMenu v-else dir="rtl">
          <DropdownMenuTrigger as-child>
            <button
              type="button"
              class="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-3 py-2 text-right shadow-xs transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto sm:min-w-64"
              aria-label="انتخاب رده سنی استاندارد پلتفرم"
            >
              <div
                class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
              >
                <icon-date-number class="size-4.5" aria-hidden="true" />
              </div>

              <div class="min-w-0 flex-1">
                <div class="truncate text-xs font-bold text-foreground">
                  {{ selectedAgeCategoryLabel }}
                </div>
                <div class="mt-0.5 truncate text-[10.5px] text-muted-foreground">
                  رده‌های سنی استاندارد پلتفرم
                </div>
              </div>

              <icon-chevron-up-down
                class="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            dir="rtl"
            align="start"
            class="max-h-80 w-64 overflow-y-auto rounded-2xl p-1.5"
          >
            <DropdownMenuLabel
              class="px-2 py-1.5 text-[11px] text-muted-foreground"
            >
              رده‌های سنی استاندارد پلتفرم
            </DropdownMenuLabel>

            <DropdownMenuItem
              class="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-medium"
              @select="selectAgeCategoryChip('ALL')"
            >
              <span>همه رده‌های سنی</span>
              <icon-check
                v-if="selectedAgeCategoryId === 'ALL'"
                class="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            </DropdownMenuItem>

            <DropdownMenuSeparator
              v-if="cutoffsStore.ageCategoryOptions.length > 0"
            />

            <div
              v-if="cutoffsStore.ageCategoryOptions.length === 0"
              class="px-2.5 py-2 text-[11px] text-muted-foreground"
            >
              رده سنی استانداردی ثبت نشده است.
            </div>

            <DropdownMenuItem
              v-for="cat in cutoffsStore.ageCategoryOptions"
              :key="cat.value"
              class="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-medium"
              @select="selectAgeCategoryChip(String(cat.value))"
            >
              <span class="truncate">{{ cat.label }}</span>
              <icon-check
                v-if="selectedAgeCategoryId === String(cat.value)"
                class="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <!-- Remaining Filters (left / end in RTL) -->
        <div class="flex flex-wrap items-center gap-2 sm:justify-end">
          <Select
            :model-value="selectedSeasonId"
            @update:model-value="handleSeasonFilterChange"
          >
            <SelectTrigger
              size="sm"
              class="h-9 min-w-[156px] rounded-xl bg-card px-3.5 text-xs shadow-xs"
              aria-label="فیلتر فصل"
            >
              <SelectValue placeholder="همه فصل‌ها" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL" class="text-xs">همه فصل‌ها</SelectItem>
              <SelectItem
                v-for="opt in cutoffsStore.seasonOptions"
                :key="opt.value"
                :value="String(opt.value)"
                class="text-xs"
              >
                {{ opt.label }}{{ !opt.isActive ? " (غیرفعال)" : "" }}
              </SelectItem>
            </SelectContent>
          </Select>

          <Button
            v-if="isFiltered"
            type="button"
            variant="outline"
            size="sm"
            class="h-9 cursor-pointer rounded-full bg-card px-4 text-xs shadow-xs"
            @click="clearFilters"
          >
            حذف فیلترها
          </Button>
        </div>
      </div>

      <!-- CARD VIEW (Default) -->
      <template v-if="viewMode === 'card'">
        <!-- Loading Skeletons -->
        <div
          v-if="cutoffsStore.loading && cutoffsStore.cutoffs.length === 0"
          class="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`cutoff-skel-${n}`"
            class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
          >
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-9 rounded-2xl" />
                  <div class="flex items-center gap-2">
                    <Skeleton class="h-4 w-24 rounded-md" />
                    <Skeleton class="h-5 w-16 rounded-full" />
                  </div>
                </div>
                <div class="flex items-center gap-1.5">
                  <Skeleton class="size-8 rounded-full" />
                  <Skeleton class="size-8 rounded-full" />
                </div>
              </div>
              <Skeleton class="h-10 w-full rounded-2xl" />
            </CardContent>
          </Card>
        </div>

        <!-- Empty State -->
        <Card
          v-else-if="cutoffsStore.cutoffs.length === 0"
          class="gap-0 rounded-4xl py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-3 p-10 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-date-number class="size-6" aria-hidden="true" />
            </div>

            <template v-if="isFiltered">
              <h3 class="text-sm font-bold text-foreground">
                حدنصاب سنی یافت نشد
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                با فیلترهای انتخاب‌شده هیچ حدنصاب سنی ثبت نشده است.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilters"
              >
                حذف فیلترها
              </Button>
            </template>

            <template v-else-if="hasNoSeasons">
              <h3 class="text-sm font-bold text-foreground">
                ابتدا یک فصل ایجاد کنید
              </h3>
              <p class="max-w-md text-xs leading-6 text-muted-foreground">
                حدنصاب‌های سنی به فصل‌های اختصاصی برگزارکننده متصل می‌شوند. پیش
                از تعریف حدنصاب، اولین فصل خود را ایجاد کنید.
              </p>
              <Button
                as-child
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              >
                <NuxtLink to="/panel/organizer/seasons">
                  <icon-date class="size-4" aria-hidden="true" />
                  <span>مدیریت فصل‌ها</span>
                </NuxtLink>
              </Button>
            </template>

            <template v-else>
              <h3 class="text-sm font-bold text-foreground">
                هنوز حدنصاب سنی تعریف نشده است
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                برای تعیین حداقل تاریخ تولد مجاز یا حالت بدون محدودیت سنی در
                دوره‌های لیگ، اولین حدنصاب سنی را ثبت کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن حدنصاب سنی</span>
              </Button>
            </template>
          </CardContent>
        </Card>

        <!-- Cutoffs Card Grid + InfiniteScroll -->
        <InfiniteScroll
          v-else
          :has-more="hasMoreCards"
          :loading="cutoffsStore.loading"
          :show-end-message="
            cutoffsStore.cutoffs.length > DEFAULT_CARD_PAGE_SIZE
          "
          end-text="همه حدنصاب‌های سنی نمایش داده شد."
          @load-more="loadMoreCards"
        >
          <div class="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <CutoffCard
              v-for="cutoff in cutoffsStore.cutoffs"
              :key="cutoff.id"
              :cutoff="cutoff"
              :can-update="canUpdate"
              :can-delete="canDelete"
              :is-suspended="isSuspended"
              :loading-edit="loadingEditId === cutoff.id"
              :deleting="cutoffsStore.deletingId === cutoff.id"
              @edit="openEdit"
              @delete="openDeleteDialog"
            />
          </div>
        </InfiniteScroll>
      </template>

      <!-- TABLE VIEW -->
      <CutoffTable
        v-else
        v-model:page="page"
        v-model:items-per-page="pageSize"
        :items="cutoffsStore.cutoffs"
        :items-length="totalItems"
        :loading="cutoffsStore.loading"
        :can-update="canUpdate"
        :can-delete="canDelete"
        :is-suspended="isSuspended"
        :loading-edit-id="loadingEditId"
        :deleting-id="cutoffsStore.deletingId"
        @edit="openEdit"
        @delete="openDeleteDialog"
      >
        <template #no-data>
          <div class="flex flex-col items-center justify-center gap-3 text-center">
            <div
              class="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-date-number class="size-5" aria-hidden="true" />
            </div>

            <template v-if="isFiltered">
              <div class="text-sm font-bold text-foreground">
                حدنصاب سنی یافت نشد
              </div>
              <p class="text-xs text-muted-foreground">
                با فیلترهای انتخاب‌شده هیچ حدنصاب سنی ثبت نشده است.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilters"
              >
                حذف فیلترها
              </Button>
            </template>

            <template v-else-if="hasNoSeasons">
              <div class="text-sm font-bold text-foreground">
                ابتدا یک فصل ایجاد کنید
              </div>
              <p class="text-xs text-muted-foreground">
                پیش از تعریف حدنصاب سنی، اولین فصل خود را ایجاد کنید.
              </p>
              <Button
                as-child
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              >
                <NuxtLink to="/panel/organizer/seasons">
                  <icon-date class="size-4" aria-hidden="true" />
                  <span>مدیریت فصل‌ها</span>
                </NuxtLink>
              </Button>
            </template>

            <template v-else>
              <div class="text-sm font-bold text-foreground">
                هنوز حدنصاب سنی تعریف نشده است
              </div>
              <p class="text-xs text-muted-foreground">
                برای شروع، اولین حدنصاب سنی را ثبت کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن حدنصاب سنی</span>
              </Button>
            </template>
          </div>
        </template>
      </CutoffTable>

      <!-- Create / Edit Sheet -->
      <CutoffFormSheet
        v-model:open="sheetOpen"
        :mode="sheetMode"
        :cutoff="selectedCutoff"
        :age-category-options="cutoffsStore.ageCategoryOptions"
        :season-options="cutoffsStore.seasonOptions"
        :default-age-category-id="activeAgeCategoryId"
        :default-season-id="activeSeasonId"
        :detail-loading="cutoffsStore.detailLoading"
        :submitting="cutoffsStore.submitting"
        @submit-create="handleCreateSubmit"
        @submit-update="handleUpdateSubmit"
      />

      <!-- Delete Confirmation Dialog -->
      <AlertDialog v-model:open="deleteDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف حدنصاب سنی</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از حذف حدنصاب سنی رده «{{ deleteTarget?.ageCategory.name }}»
              در فصل «{{ deleteTarget?.season.name }}» مطمئن هستید؟ این عملیات
              قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(cutoffsStore.deletingId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
              :disabled="Boolean(cutoffsStore.deletingId)"
              @click.prevent="confirmDelete"
            >
              <Spinner v-if="cutoffsStore.deletingId" class="size-3.5" />
              <span v-else>بله، حذف شود</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </template>
  </div>
</template>
