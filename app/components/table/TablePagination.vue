<script setup lang="ts">
import { Separator } from "@/components/ui/separator";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import type { DataTableOptions } from "./types";

interface Props {
  itemsLength: number;
  showMeta?: boolean;
  siblingCount?: number;
}

withDefaults(defineProps<Props>(), {
  showMeta: true,
  siblingCount: 1,
});

const page = defineModel<number>("page", {
  default: 1,
});

const itemsPerPage = defineModel<number>("itemsPerPage", {
  default: 10,
});

const emit = defineEmits<{
  updateOptions: [options: DataTableOptions];
}>();

const paginationMeta = (p: number, pageSize: number, totalItems: number) => {
  if (!totalItems) return "نمایش 0 مورد";

  const start = (p - 1) * pageSize + 1;
  const end = Math.min(p * pageSize, totalItems);

  return `نمایش ${start} تا ${end} از ${totalItems} مورد`;
};

watch([page, itemsPerPage], ([newPage, newItemsPerPage]) => {
  emit("updateOptions", {
    page: newPage,
    itemsPerPage: newItemsPerPage,
  });
});
</script>

<template>
  <div dir="rtl">
    <Separator />

    <div
      class="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center"
      :class="showMeta ? 'sm:justify-between' : 'sm:justify-center'"
    >
      <div v-if="showMeta" class="text-xs text-muted-foreground">
        <slot
          name="pagination-info"
          :page="page"
          :items-per-page="itemsPerPage"
          :items-length="itemsLength"
        >
          {{ paginationMeta(page, itemsPerPage, itemsLength) }}
        </slot>
      </div>

      <div v-if="itemsLength > 0" class="flex items-center justify-center sm:justify-end">
        <Pagination
          v-slot="{ page: currentPage }"
          :page="page"
          :items-per-page="itemsPerPage"
          :total="itemsLength"
          :sibling-count="siblingCount"
          show-edges
          class="mx-0 w-auto"
          @update:page="page = $event"
        >
          <PaginationContent v-slot="{ items }" class="flex-wrap justify-center gap-1">
            <PaginationPrevious size="sm" class="h-8 gap-1 px-2.5 text-xs">
              <icon-arrow-right class="size-3.5" />
              <span>قبلی</span>
            </PaginationPrevious>

            <template v-for="(item, index) in items" :key="index">
              <PaginationItem
                v-if="item.type === 'page'"
                :value="item.value"
                :is-active="item.value === currentPage"
                size="icon-sm"
                class="h-8 min-w-8 text-xs"
              >
                {{ item.value }}
              </PaginationItem>
              <PaginationEllipsis
                v-else
                :key="`ellipsis-${index}`"
                :index="index"
                class="size-8"
              />
            </template>

            <PaginationNext size="sm" class="h-8 gap-1 px-2.5 text-xs">
              <span>بعدی</span>
              <icon-arrow-left class="size-3.5" />
            </PaginationNext>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  </div>
</template>
