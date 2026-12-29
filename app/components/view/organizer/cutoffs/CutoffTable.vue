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
import type { OrganizerCutoffItem } from "~/store/organizer/cutoffs/state";

const props = withDefaults(
  defineProps<{
    items: OrganizerCutoffItem[];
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
    emptyText: "حدنصاب سنی یافت نشد",
  },
);

const page = defineModel<number>("page", { default: 1 });
const itemsPerPage = defineModel<number>("itemsPerPage", { default: 10 });

const emit = defineEmits<{
  (e: "updateOptions", options: DataTableOptions): void;
  (e: "edit", cutoff: OrganizerCutoffItem): void;
  (e: "delete", cutoff: OrganizerCutoffItem): void;
}>();

const showActions = computed(() => props.canUpdate || props.canDelete);

const headers = computed<DataTableHeader[]>(() => {
  const cols: DataTableHeader[] = [
    { title: "ردیف", key: "row", align: "center", width: 64 },
    { title: "رده سنی", key: "ageCategory", align: "start", minWidth: 160 },
    { title: "فصل", key: "season", align: "start", minWidth: 160 },
    {
      title: "حداقل تاریخ تولد",
      key: "minBirthDate",
      align: "center",
      width: 160,
    },
    { title: "وضعیت", key: "status", align: "center", width: 130 },
  ];
  if (showActions.value) {
    cols.push({ title: "عملیات", key: "actions", align: "center", width: 140 });
  }
  return cols;
});

const rowNumber = (index: number) =>
  (page.value - 1) * itemsPerPage.value + index + 1;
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

    <template #cell-ageCategory="{ item }">
      <div class="flex items-center gap-2.5">
        <div
          class="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
        >
          <icon-date-number class="size-4" aria-hidden="true" />
        </div>
        <span class="truncate text-xs font-bold text-foreground">
          {{ item.ageCategory.name }}
        </span>
      </div>
    </template>

    <template #cell-season="{ item }">
      <span class="text-xs font-medium text-foreground">
        {{ item.season.name }}
      </span>
    </template>

    <template #cell-minBirthDate="{ item }">
      <Badge
        v-if="item.minBirthDate === null"
        variant="secondary"
        class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
      >
        بدون محدودیت سنی
      </Badge>
      <span v-else class="text-xs font-medium text-foreground" dir="ltr">
        {{ item.minBirthDate }}
      </span>
    </template>

    <template #cell-status="{ item }">
      <Tooltip v-if="item.lock">
        <TooltipTrigger as-child>
          <Badge
            variant="secondary"
            class="cursor-help rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          >
            در حال استفاده
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top">
          {{ item.lock.message }}
        </TooltipContent>
      </Tooltip>
      <Badge
        v-else
        variant="outline"
        class="rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground"
      >
        قابل ویرایش
      </Badge>
    </template>

    <template #cell-actions="{ item }">
      <div class="flex items-center justify-center gap-1.5">
        <template v-if="canUpdate">
          <Tooltip v-if="item.lock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="ویرایش حدنصاب سنی غیرفعال"
                >
                  <icon-edit class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ item.lock.message }}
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
                  loadingEditId === item.id ||
                  deletingId === item.id
                "
                class="size-8 cursor-pointer rounded-full"
                aria-label="ویرایش حدنصاب سنی"
                @click="emit('edit', item)"
              >
                <Spinner v-if="loadingEditId === item.id" class="size-3.5" />
                <icon-edit v-else class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">ویرایش</TooltipContent>
          </Tooltip>
        </template>

        <template v-if="canDelete">
          <Tooltip v-if="item.lock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="حذف حدنصاب سنی غیرفعال"
                >
                  <icon-trash class="size-3.5" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ item.lock.message }}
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
                class="size-8 cursor-pointer rounded-full"
                aria-label="حذف حدنصاب سنی"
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
