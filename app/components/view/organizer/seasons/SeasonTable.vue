<script setup lang="ts">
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
import type { OrganizerSeasonItem } from "~/store/organizer/seasons/state";

const props = withDefaults(
  defineProps<{
    items: OrganizerSeasonItem[];
    itemsLength: number;
    loading: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    isSuspended: boolean;
    loadingEditId?: number | null;
    deletingId?: number | null;
    emptyText?: string;
  }>(),
  {
    loadingEditId: null,
    deletingId: null,
    emptyText: "فصلی یافت نشد",
  },
);

const page = defineModel<number>("page", { default: 1 });
const itemsPerPage = defineModel<number>("itemsPerPage", { default: 10 });

const emit = defineEmits<{
  (e: "updateOptions", options: DataTableOptions): void;
  (e: "edit", season: OrganizerSeasonItem): void;
  (e: "delete", season: OrganizerSeasonItem): void;
}>();

const showActions = computed(() => props.canUpdate || props.canDelete);

const headers = computed<DataTableHeader[]>(() => {
  const cols: DataTableHeader[] = [
    { title: "ردیف", key: "row", align: "center", width: 64 },
    { title: "نام فصل", key: "name", align: "start", minWidth: 180 },
    { title: "تاریخ شروع", key: "startDate", align: "center", width: 130 },
    { title: "تاریخ پایان", key: "endDate", align: "center", width: 130 },
    { title: "وضعیت", key: "isActive", align: "center", width: 110 },
  ];
  if (showActions.value) {
    cols.push({ title: "عملیات", key: "actions", align: "center", width: 160 });
  }
  return cols;
});

const rowNumber = (index: number) => (page.value - 1) * itemsPerPage.value + index + 1;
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
          class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
        >
          <icon-date class="size-4" aria-hidden="true" />
        </div>
        <div class="flex min-w-0 flex-col">
          <span class="truncate text-xs font-bold text-foreground">
            {{ item.name }}
          </span>
          <span v-if="item.inUse" class="text-[10px] text-muted-foreground">
            در حال استفاده
          </span>
        </div>
      </div>
    </template>

    <template #cell-startDate="{ item }">
      <span class="text-xs font-medium text-foreground" dir="ltr">
        {{ item.startDate }}
      </span>
    </template>

    <template #cell-endDate="{ item }">
      <span class="text-xs font-medium text-foreground" dir="ltr">
        {{ item.endDate }}
      </span>
    </template>

    <template #cell-isActive="{ item }">
      <Badge
        :variant="item.isActive ? 'secondary' : 'outline'"
        :class="
          item.isActive
            ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
            : 'rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground'
        "
      >
        {{ item.isActive ? "فعال" : "غیرفعال" }}
      </Badge>
    </template>

    <template #cell-actions="{ item }">
      <div class="flex items-center justify-center gap-1.5">
        <Tooltip v-if="canUpdate">
          <TooltipTrigger as-child>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              :disabled="
                isSuspended ||
                loadingEditId === item.id ||
                deletingId === item.id
              "
              class="size-8 cursor-pointer rounded-full"
              aria-label="ویرایش فصل"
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
                  class="size-8 rounded-full border-destructive/30 text-destructive/60"
                  aria-label="حذف فصل غیرفعال"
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
                :disabled="
                  isSuspended ||
                  deletingId === item.id ||
                  loadingEditId === item.id
                "
                class="size-8 cursor-pointer rounded-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label="حذف فصل"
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
