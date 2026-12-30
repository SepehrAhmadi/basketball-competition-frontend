<script setup lang="ts" generic="T = any">
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import TablePagination from "./TablePagination.vue";
import type { DataTableHeader, DataTableOptions } from "./types";

interface Props {
  headers: DataTableHeader[];
  items: T[];
  itemsLength: number;
  loading?: boolean;
  height?: string | number;
  showMeta?: boolean;
  showPagination?: boolean;
  emptyText?: string;
  skeletonRows?: number;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  height: undefined,
  showMeta: true,
  showPagination: true,
  emptyText: "اطلاعاتی یافت نشد",
  skeletonRows: 5,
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

const hasExplicitHeight = computed(() => props.height !== undefined);

const resolvedHeight = computed<string | undefined>(() => {
  if (props.height === undefined) return undefined;
  return typeof props.height === "number" ? `${props.height}px` : props.height;
});

const alignClass = (align?: DataTableHeader["align"]) => {
  if (align === "center") return "text-center";
  if (align === "end") return "text-end";
  return "text-start";
};

const sizeStyle = (header: DataTableHeader) => {
  const style: Record<string, string> = {};
  if (header.width !== undefined) {
    style.width =
      typeof header.width === "number" ? `${header.width}px` : header.width;
  }
  if (header.minWidth !== undefined) {
    style.minWidth =
      typeof header.minWidth === "number"
        ? `${header.minWidth}px`
        : header.minWidth;
  }
  return style;
};

const onOptionsChange = (options: DataTableOptions) => {
  emit("updateOptions", options);
};
</script>

<template>
  <Card
    dir="rtl"
    class="gap-0 overflow-hidden rounded-xl border bg-card py-0"
    :class="{ 'general-data-table-card--viewport': !hasExplicitHeight }"
  >
    <div
      class="general-data-table-scroll relative w-full overflow-auto"
      :class="{ 'min-h-0 flex-1': !hasExplicitHeight }"
      :style="hasExplicitHeight ? { height: resolvedHeight } : undefined"
    >
      <table data-slot="table" class="general-data-table w-full caption-bottom text-sm">
        <TableHeader>
          <TableRow class="hover:bg-transparent">
            <TableHead
              v-for="header in headers"
              :key="header.key"
              :style="sizeStyle(header)"
              class="bg-card px-3 text-xs font-semibold text-muted-foreground"
              :class="[alignClass(header.align), header.headerClass]"
            >
              {{ header.title }}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody
          :class="
            loading && items.length > 0
              ? 'pointer-events-none opacity-60 transition-opacity'
              : 'transition-opacity'
          "
        >
          <template v-if="loading && items.length === 0">
            <TableRow v-for="rowIdx in skeletonRows" :key="`skeleton-${rowIdx}`" class="hover:bg-transparent">
              <TableCell
                v-for="header in headers"
                :key="`skeleton-${rowIdx}-${header.key}`"
                class="px-3 py-3"
              >
                <Skeleton class="h-4 w-full" />
              </TableCell>
            </TableRow>
          </template>

          <TableRow v-else-if="!loading && items.length === 0" class="hover:bg-transparent">
            <TableCell :colspan="Math.max(headers.length, 1)" class="py-16">
              <slot name="no-data">
                <div class="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <icon-inbox class="size-8 text-muted-foreground/60" />
                  <div class="text-sm">
                    {{ emptyText }}
                  </div>
                </div>
              </slot>
            </TableCell>
          </TableRow>

          <template v-else>
            <template v-for="(item, index) in items" :key="index">
              <slot
                v-if="$slots.item"
                name="item"
                :item="item"
                :index="index"
                :headers="headers"
              />
              <TableRow v-else>
                <TableCell
                  v-for="header in headers"
                  :key="header.key"
                  class="px-3 py-2.5"
                  :class="[alignClass(header.align), header.cellClass]"
                >
                  <slot
                    :name="`cell-${header.key}`"
                    :item="item"
                    :value="(item as any)?.[header.key]"
                    :index="index"
                  >
                    {{ (item as any)?.[header.key] ?? "—" }}
                  </slot>
                </TableCell>
              </TableRow>
            </template>
          </template>
        </TableBody>
      </table>
    </div>

    <TablePagination
      v-if="showPagination"
      v-model:page="page"
      v-model:items-per-page="itemsPerPage"
      :items-length="itemsLength"
      :show-meta="showMeta"
      class="shrink-0"
      @update-options="onOptionsChange"
    >
      <template #pagination-info="slotProps">
        <slot name="pagination-info" v-bind="slotProps" />
      </template>
    </TablePagination>
  </Card>
</template>

<style>
/* Match card height (header + rows + pagination footer) to visible viewport below panel header */
.general-data-table-card--viewport {
  display: flex;
  flex-direction: column;
  height: calc(100svh - 88px);
  min-height: 320px;
}

@media (min-width: 1024px) {
  .general-data-table-card--viewport {
    height: calc(100svh - 112px);
  }
}

/* Fix Chromium RTL bug: sticky on <thead> freezes horizontal scroll; apply sticky to <th> instead */
.general-data-table > thead {
  position: static;
}

.general-data-table > thead > tr > th {
  position: sticky;
  top: 0;
  z-index: 2;
  background-color: var(--card);
  box-shadow: inset 0 -1px 0 var(--border);
}

/* Thin scrollbar for data table */
.general-data-table-scroll::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}

.general-data-table-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.general-data-table-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.5);
  border-radius: 9999px;
}

.general-data-table-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.8);
}

.general-data-table-scroll::-webkit-scrollbar-corner {
  background: transparent;
}

.general-data-table-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.5) transparent;
}
</style>
