<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import GeneralDataTable from "~/components/table/GeneralDataTable.vue";
import type {
  DataTableHeader,
  DataTableOptions,
} from "~/components/table/types";
import type { OrganizerLeagueSeriesItem } from "~/store/organizer/league-series/state";

const props = withDefaults(
  defineProps<{
    items: OrganizerLeagueSeriesItem[];
    itemsLength: number;
    loading: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canViewLeagues?: boolean;
    isSuspended: boolean;
    statusLabels?: Record<string, string>;
    togglingStatusId?: number | null;
    loadingEditId?: number | null;
    deletingId?: number | null;
    emptyText?: string;
  }>(),
  {
    canViewLeagues: false,
    statusLabels: () => ({}),
    togglingStatusId: null,
    loadingEditId: null,
    deletingId: null,
    emptyText: "سری لیگی یافت نشد",
  },
);

const page = defineModel<number>("page", { default: 1 });
const itemsPerPage = defineModel<number>("itemsPerPage", { default: 10 });

const emit = defineEmits<{
  (e: "updateOptions", options: DataTableOptions): void;
  (e: "toggleStatus", series: OrganizerLeagueSeriesItem): void;
  (e: "edit", series: OrganizerLeagueSeriesItem): void;
  (e: "delete", series: OrganizerLeagueSeriesItem): void;
}>();

const showActions = computed(() => props.canUpdate || props.canDelete);

const headers = computed<DataTableHeader[]>(() => {
  const cols: DataTableHeader[] = [
    { title: "ردیف", key: "row", align: "center", width: 64 },
    { title: "نام سری لیگ", key: "name", align: "start", minWidth: 200 },
    { title: "رده سنی", key: "ageCategory", align: "start", minWidth: 140 },
    { title: "دوره‌ها", key: "editionsCount", align: "center", width: 110 },
    { title: "وضعیت", key: "status", align: "center", width: 120 },
  ];
  if (showActions.value) {
    cols.push({ title: "عملیات", key: "actions", align: "center", width: 160 });
  }
  return cols;
});

const rowNumber = (index: number) =>
  (page.value - 1) * itemsPerPage.value + index + 1;

const statusLabel = (status: OrganizerLeagueSeriesItem["status"]) =>
  props.statusLabels[status] || (status === "ACTIVE" ? "فعال" : "غیرفعال");

const isStatusLocked = (item: OrganizerLeagueSeriesItem) =>
  item.status === "ACTIVE" && Boolean(item.statusLock);

const isRowBusy = (itemId: number) =>
  props.togglingStatusId === itemId ||
  props.loadingEditId === itemId ||
  props.deletingId === itemId;

const statusToggleTooltip = (item: OrganizerLeagueSeriesItem) => {
  if (isStatusLocked(item) && item.statusLock) {
    return item.statusLock.message;
  }
  return item.status === "ACTIVE"
    ? "غیرفعال‌سازی سری لیگ"
    : "فعال‌سازی سری لیگ";
};
</script>

<template>
  <GeneralDataTable
    v-model:page="page"
    v-model:items-per-page="itemsPerPage"
    :headers="headers"
    :items="items"
    :items-length="itemsLength"
    :loading="loading"
    :empty-text="emptyText"
    @update-options="emit('updateOptions', $event)"
  >
    <template #cell-row="{ index }">
      <span class="text-xs text-muted-foreground">
        {{ rowNumber(index) }}
      </span>
    </template>

    <template #cell-name="{ item }">
      <div class="flex items-center gap-2.5">
        <div
          class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
        >
          <img
            v-if="item.logoUrl"
            :src="item.logoUrl"
            :alt="`لوگوی ${item.name}`"
            class="h-full w-full object-cover"
          />
          <icon-cup
            v-else
            class="size-4 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <span class="truncate text-xs font-bold text-foreground">
          {{ item.name }}
        </span>
      </div>
    </template>

    <template #cell-ageCategory="{ item }">
      <span class="text-xs font-medium text-foreground">
        {{ item.ageCategory?.name ?? "—" }}
      </span>
    </template>

    <template #cell-editionsCount="{ item }">
      <Tooltip v-if="canViewLeagues">
        <TooltipTrigger as-child>
          <NuxtLink
            :to="{
              path: '/panel/organizer/leagues',
              query: { seriesId: item.id },
            }"
            class="inline-flex"
          >
            <Badge
              variant="secondary"
              class="cursor-pointer rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors hover:bg-primary/15 hover:text-primary dark:hover:bg-primary/25 dark:hover:text-sky-300"
            >
              {{ item.editionsCount ?? 0 }} دوره
            </Badge>
          </NuxtLink>
        </TooltipTrigger>
        <TooltipContent side="top">مشاهده دوره‌های این سری</TooltipContent>
      </Tooltip>
      <Badge
        v-else
        variant="secondary"
        class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
      >
        {{ item.editionsCount ?? 0 }} دوره
      </Badge>
    </template>

    <template #cell-status="{ item }">
      <Tooltip v-if="isStatusLocked(item) && item.statusLock">
        <TooltipTrigger as-child>
          <Badge
            variant="secondary"
            class="cursor-help rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            {{ statusLabel(item.status) }}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top">
          {{ item.statusLock.message }}
        </TooltipContent>
      </Tooltip>
      <Badge
        v-else
        :variant="item.status === 'ACTIVE' ? 'secondary' : 'outline'"
        :class="
          item.status === 'ACTIVE'
            ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
            : 'rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground'
        "
      >
        {{ statusLabel(item.status) }}
      </Badge>
    </template>

    <template #cell-actions="{ item }">
      <div class="flex items-center justify-center gap-1.5">
        <template v-if="canUpdate">
          <Tooltip v-if="isStatusLocked(item)">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="تغییر وضعیت سری لیگ غیرفعال"
                >
                  <icon-refresh class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ statusToggleTooltip(item) }}
            </TooltipContent>
          </Tooltip>

          <Tooltip v-else>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || isRowBusy(item.id)"
                class="size-8 cursor-pointer rounded-full"
                :aria-label="statusToggleTooltip(item)"
                @click="emit('toggleStatus', item)"
              >
                <Spinner v-if="togglingStatusId === item.id" class="size-3.5" />
                <icon-refresh v-else class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ statusToggleTooltip(item) }}
            </TooltipContent>
          </Tooltip>
        </template>

        <Tooltip v-if="canUpdate">
          <TooltipTrigger as-child>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              :disabled="isSuspended || isRowBusy(item.id)"
              class="size-8 cursor-pointer rounded-full"
              aria-label="ویرایش سری لیگ"
              @click="emit('edit', item)"
            >
              <Spinner v-if="loadingEditId === item.id" class="size-3.5" />
              <icon-edit v-else class="size-3.5" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">ویرایش</TooltipContent>
        </Tooltip>

        <template v-if="canDelete">
          <Tooltip v-if="item.deleteLock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="حذف سری لیگ غیرفعال"
                >
                  <icon-trash class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ item.deleteLock.message }}
            </TooltipContent>
          </Tooltip>

          <Tooltip v-else>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || isRowBusy(item.id)"
                class="size-8 cursor-pointer rounded-full"
                aria-label="حذف سری لیگ"
                @click="emit('delete', item)"
              >
                <Spinner v-if="deletingId === item.id" class="size-3.5" />
                <icon-trash v-else class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">حذف</TooltipContent>
          </Tooltip>
        </template>
      </div>
    </template>

    <template #no-data>
      <slot name="no-data" />
    </template>
  </GeneralDataTable>
</template>
