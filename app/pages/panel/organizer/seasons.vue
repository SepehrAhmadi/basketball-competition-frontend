<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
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
import SeasonCard from "~/components/view/organizer/seasons/SeasonCard.vue";
import SeasonFormSheet from "~/components/view/organizer/seasons/SeasonFormSheet.vue";
import SeasonTable from "~/components/view/organizer/seasons/SeasonTable.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerSeasonsStore } from "~/store/organizer/seasons";
import type {
  CreateOrganizerSeasonPayload,
  OrganizerSeasonItem,
  SeasonStatusFilter,
} from "~/store/organizer/seasons/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const workspaceStore = useOrganizerWorkspaceStore();
const seasonsStore = useOrganizerSeasonsStore();
const { isSuspended, hasPermission } = useOrganizerPermission();

const canView = computed(() => hasPermission("seasons.view"));
const canCreate = computed(() => hasPermission("seasons.create"));
const canUpdate = computed(() => hasPermission("seasons.update"));
const canDelete = computed(() => hasPermission("seasons.delete"));

const DEFAULT_CARD_PAGE_SIZE = 10;

const viewMode = ref<"card" | "table">("card");
const page = ref(1);
const pageSize = ref(DEFAULT_CARD_PAGE_SIZE);
const selectedStatus = ref<"ALL" | SeasonStatusFilter>("ALL");

const sheetOpen = ref(false);
const sheetMode = ref<"create" | "edit">("create");
const selectedSeason = ref<OrganizerSeasonItem | null>(null);
const loadingEditId = ref<number | null>(null);

const deleteDialogOpen = ref(false);
const deleteTarget = ref<OrganizerSeasonItem | null>(null);

const totalItems = computed(() => seasonsStore.meta.total);
const isFiltered = computed(() => selectedStatus.value !== "ALL");
const hasMoreCards = computed(
  () =>
    seasonsStore.seasons.length > 0 &&
    seasonsStore.seasons.length < totalItems.value,
);

let suppressQueryWatch = false;

const loadSeasons = async (options?: { append?: boolean }) => {
  if (!workspaceStore.activeOrganizerId || !canView.value) return;
  const effectivePageSize =
    viewMode.value === "card" ? DEFAULT_CARD_PAGE_SIZE : pageSize.value;
  await seasonsStore.fetchSeasons({
    page: page.value,
    pageSize: effectivePageSize,
    status: selectedStatus.value === "ALL" ? null : selectedStatus.value,
    organizerId: workspaceStore.activeOrganizerId,
    append: options?.append,
  });
};

const loadMoreCards = () => {
  if (
    viewMode.value !== "card" ||
    seasonsStore.loading ||
    !hasMoreCards.value
  ) {
    return;
  }
  suppressQueryWatch = true;
  page.value += 1;
  void loadSeasons({ append: true }).finally(() => {
    suppressQueryWatch = false;
  });
};

watch([page, pageSize, selectedStatus], () => {
  if (suppressQueryWatch) return;
  void loadSeasons();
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
    void loadSeasons();
  });
});

const handleStatusChange = (value: unknown) => {
  const next: "ALL" | SeasonStatusFilter =
    value === "ACTIVE" || value === "INACTIVE" ? value : "ALL";
  selectedStatus.value = next;
  page.value = 1;
};

const handlePageSizeChange = (value: number) => {
  pageSize.value = value;
  page.value = 1;
};

const clearFilter = () => {
  selectedStatus.value = "ALL";
  page.value = 1;
};

watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    suppressQueryWatch = true;
    page.value = 1;
    selectedStatus.value = "ALL";
    sheetOpen.value = false;
    selectedSeason.value = null;
    loadingEditId.value = null;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    seasonsStore.reset();
    nextTick(() => {
      suppressQueryWatch = false;
      if (id && canView.value) {
        void loadSeasons();
      }
    });
  },
);

const openCreate = () => {
  if (!canCreate.value || isSuspended.value) return;
  sheetMode.value = "create";
  selectedSeason.value = null;
  seasonsStore.seasonDetail = null;
  sheetOpen.value = true;
};

const openEdit = async (season: OrganizerSeasonItem) => {
  if (!canUpdate.value || isSuspended.value || loadingEditId.value !== null) {
    return;
  }
  sheetMode.value = "edit";
  selectedSeason.value = season;
  loadingEditId.value = season.id;
  sheetOpen.value = true;

  try {
    const detail = await seasonsStore.fetchSeasonById(season.id);
    if (detail && selectedSeason.value?.id === season.id) {
      selectedSeason.value = detail;
    }
  } finally {
    if (loadingEditId.value === season.id) {
      loadingEditId.value = null;
    }
  }
};

const handleSheetSubmit = async (payload: CreateOrganizerSeasonPayload) => {
  if (sheetMode.value === "create") {
    const created = await seasonsStore.createSeason(payload);
    if (created) {
      sheetOpen.value = false;
      if (page.value !== 1) {
        page.value = 1;
      } else {
        await loadSeasons();
      }
    }
    return;
  }

  if (sheetMode.value === "edit" && selectedSeason.value) {
    const updated = await seasonsStore.updateSeason(
      selectedSeason.value.id,
      payload,
    );
    if (updated) {
      sheetOpen.value = false;
      selectedSeason.value = null;
      if (viewMode.value === "card" && page.value !== 1) {
        page.value = 1;
      } else {
        await loadSeasons();
      }
    }
  }
};

const openDeleteDialog = (season: OrganizerSeasonItem) => {
  if (!canDelete.value || isSuspended.value || season.deleteLock) return;
  deleteTarget.value = season;
  deleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const ok = await seasonsStore.deleteSeason(deleteTarget.value.id);
  if (!ok) return;

  deleteDialogOpen.value = false;
  deleteTarget.value = null;

  if (viewMode.value === "card") {
    if (page.value !== 1) {
      page.value = 1;
    } else {
      await loadSeasons();
    }
    return;
  }

  if (seasonsStore.seasons.length <= 1 && page.value > 1) {
    page.value -= 1;
  } else {
    await loadSeasons();
  }
};

onMounted(() => {
  if (!canView.value) return;
  void seasonsStore.fetchStatusOptions();
  void loadSeasons();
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
          دسترسی به مدیریت فصل‌ها ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت فصل‌های این برگزارکننده، با مالک فضای کاری تماس
          بگیرید.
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
          در حالت تعلیق امکان ایجاد، ویرایش یا حذف فصل‌ها غیرفعال است.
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
              <icon-date class="size-5" aria-hidden="true" />
            </div>
            <div class="flex flex-col gap-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-bold text-foreground">
                  فصل‌های مسابقاتی
                </h2>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ totalItems }} فصل
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                فصل‌های اختصاصی برگزارکننده را تعریف و بازه زمانی آن‌ها را
                مدیریت کنید.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <!-- Status Filter -->
            <Select
              :model-value="selectedStatus"
              @update:model-value="handleStatusChange"
            >
              <SelectTrigger
                size="sm"
                class="h-9 min-w-[136px] rounded-full px-3.5 text-xs"
                aria-label="فیلتر وضعیت فصل"
              >
                <SelectValue placeholder="همه وضعیت‌ها" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL" class="text-xs">همه وضعیت‌ها</SelectItem>
                <SelectItem
                  v-for="opt in seasonsStore.statusOptions"
                  :key="opt.value"
                  :value="opt.value"
                  class="text-xs"
                >
                  {{ opt.label }}
                </SelectItem>
              </SelectContent>
            </Select>

            <!-- Page Size (Table mode only; Card mode uses InfiniteScroll with default count) -->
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

            <!-- Add Season Button -->
            <Button
              v-if="canCreate"
              type="button"
              size="sm"
              :disabled="isSuspended"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="openCreate"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>افزودن فصل</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- CARD VIEW (Default) -->
      <template v-if="viewMode === 'card'">
        <!-- Loading Skeletons -->
        <div
          v-if="seasonsStore.loading && seasonsStore.seasons.length === 0"
          class="grid grid-cols-1 gap-3.5 lg:grid-cols-2"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`season-skel-${n}`"
            class="gap-0 rounded-3xl border border-border/70 py-0 shadow-xs!"
          >
            <CardContent class="flex flex-col gap-3 p-4">
              <div class="flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-9 rounded-2xl" />
                  <div>
                    <Skeleton class="h-4 w-32 rounded-md" />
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
          v-else-if="seasonsStore.seasons.length === 0"
          class="gap-0 rounded-4xl py-0 shadow-xs!"
        >
          <CardContent
            class="flex flex-col items-center justify-center gap-3 p-10 text-center"
          >
            <div
              class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-date class="size-6" aria-hidden="true" />
            </div>

            <template v-if="isFiltered">
              <h3 class="text-sm font-bold text-foreground">فصلی یافت نشد</h3>
              <p class="max-w-md text-xs text-muted-foreground">
                با فیلتر وضعیت انتخاب‌شده هیچ فصلی ثبت نشده است.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilter"
              >
                نمایش همه فصل‌ها
              </Button>
            </template>

            <template v-else>
              <h3 class="text-sm font-bold text-foreground">
                هنوز فصلی تعریف نشده است
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                برای تعریف حدنصاب‌های سنی و برگزاری دوره‌های لیگ، ابتدا اولین
                فصل خود را ایجاد کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن فصل جدید</span>
              </Button>
            </template>
          </CardContent>
        </Card>

        <!-- Seasons Card Grid + InfiniteScroll -->
        <InfiniteScroll
          v-else
          :has-more="hasMoreCards"
          :loading="seasonsStore.loading"
          :show-end-message="seasonsStore.seasons.length > DEFAULT_CARD_PAGE_SIZE"
          end-text="همه فصل‌ها نمایش داده شد."
          @load-more="loadMoreCards"
        >
          <div class="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
            <SeasonCard
              v-for="season in seasonsStore.seasons"
              :key="season.id"
              :season="season"
              :can-update="canUpdate"
              :can-delete="canDelete"
              :is-suspended="isSuspended"
              :loading-edit="loadingEditId === season.id"
              :deleting="seasonsStore.deletingId === season.id"
              @edit="openEdit"
              @delete="openDeleteDialog"
            />
          </div>
        </InfiniteScroll>
      </template>

      <!-- TABLE VIEW -->
      <SeasonTable
        v-else
        v-model:page="page"
        v-model:items-per-page="pageSize"
        :items="seasonsStore.seasons"
        :items-length="totalItems"
        :loading="seasonsStore.loading"
        :can-update="canUpdate"
        :can-delete="canDelete"
        :is-suspended="isSuspended"
        :loading-edit-id="loadingEditId"
        :deleting-id="seasonsStore.deletingId"
        @edit="openEdit"
        @delete="openDeleteDialog"
      >
        <template #no-data>
          <div class="flex flex-col items-center justify-center gap-3 text-center">
            <div
              class="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
            >
              <icon-date class="size-5" aria-hidden="true" />
            </div>

            <template v-if="isFiltered">
              <div class="text-sm font-bold text-foreground">فصلی یافت نشد</div>
              <p class="text-xs text-muted-foreground">
                با فیلتر وضعیت انتخاب‌شده هیچ فصلی ثبت نشده است.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="cursor-pointer rounded-full px-5 text-xs"
                @click="clearFilter"
              >
                نمایش همه فصل‌ها
              </Button>
            </template>

            <template v-else>
              <div class="text-sm font-bold text-foreground">
                هنوز فصلی تعریف نشده است
              </div>
              <p class="text-xs text-muted-foreground">
                برای شروع، اولین فصل مسابقاتی خود را ایجاد کنید.
              </p>
              <Button
                v-if="canCreate && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="openCreate"
              >
                <icon-plus class="size-4" aria-hidden="true" />
                <span>افزودن فصل جدید</span>
              </Button>
            </template>
          </div>
        </template>
      </SeasonTable>

      <!-- Create / Edit Sheet -->
      <SeasonFormSheet
        v-model:open="sheetOpen"
        :mode="sheetMode"
        :season="selectedSeason"
        :detail-loading="seasonsStore.detailLoading"
        :submitting="seasonsStore.submitting"
        @submit="handleSheetSubmit"
      />

      <!-- Delete Confirmation Dialog -->
      <AlertDialog v-model:open="deleteDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف فصل</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از حذف فصل «{{ deleteTarget?.name }}» مطمئن هستید؟ این عملیات
              قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(seasonsStore.deletingId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
              :disabled="Boolean(seasonsStore.deletingId)"
              @click.prevent="confirmDelete"
            >
              <Spinner v-if="seasonsStore.deletingId" class="size-3.5" />
              <span v-else>بله، حذف شود</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </template>
  </div>
</template>
