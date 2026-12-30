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
import LeagueEditionDetailsMenu from "./LeagueEditionDetailsMenu.vue";
import type {
  DataTableHeader,
  DataTableOptions,
} from "~/components/table/types";
import type {
  LeagueEditionStatus,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    items: OrganizerLeagueEditionItem[];
    itemsLength: number;
    loading: boolean;
    canUpdate: boolean;
    canDelete: boolean;
    canViewTeams?: boolean;
    canViewRegistrations?: boolean;
    canViewCompetition?: boolean;
    isSuspended: boolean;
    statusLabels?: Record<string, string>;
    formatLabels?: Record<string, string>;
    groupRoundTypeLabels?: Record<string, string>;
    updatingStatusId?: number | null;
    loadingEditId?: number | null;
    deletingId?: number | null;
    emptyText?: string;
  }>(),
  {
    canViewTeams: false,
    canViewRegistrations: false,
    canViewCompetition: false,
    statusLabels: () => ({}),
    formatLabels: () => ({}),
    groupRoundTypeLabels: () => ({}),
    updatingStatusId: null,
    loadingEditId: null,
    deletingId: null,
    emptyText: "دوره لیگی یافت نشد",
  },
);

const page = defineModel<number>("page", { default: 1 });
const itemsPerPage = defineModel<number>("itemsPerPage", { default: 10 });

const emit = defineEmits<{
  (e: "updateOptions", options: DataTableOptions): void;
  (e: "openStatus", edition: OrganizerLeagueEditionItem): void;
  (e: "edit", edition: OrganizerLeagueEditionItem): void;
  (e: "delete", edition: OrganizerLeagueEditionItem): void;
}>();

const isViewOnly = computed(() => !props.canUpdate || props.isSuspended);

const headers = computed<DataTableHeader[]>(() => [
  { title: "ردیف", key: "row", align: "center", width: 64 },
  { title: "دوره لیگ", key: "series", align: "start", minWidth: 210 },
  { title: "رده سنی", key: "ageCategory", align: "start", minWidth: 120 },
  { title: "تیم‌ها", key: "teams", align: "center", width: 120 },
  { title: "بازه برگزاری", key: "dates", align: "start", minWidth: 165 },
  { title: "ساختار", key: "format", align: "center", width: 130 },
  { title: "وضعیت", key: "status", align: "center", width: 125 },
  { title: "عملیات", key: "actions", align: "center", width: 256 },
]);

const rowNumber = (index: number) =>
  (page.value - 1) * itemsPerPage.value + index + 1;

const isRowBusy = (itemId: number) =>
  props.updatingStatusId === itemId ||
  props.loadingEditId === itemId ||
  props.deletingId === itemId;

const resolvedStatusLabel = (status: LeagueEditionStatus) => {
  if (props.statusLabels[status]) return props.statusLabels[status];
  switch (status) {
    case "ACTIVE":
      return "در جریان";
    case "REGISTRATION":
      return "در حال ثبت‌نام";
    case "FINISHED":
      return "تمام‌شده";
    default:
      return "غیرفعال";
  }
};

const statusBadgeVariant = (status: LeagueEditionStatus) => {
  if (status === "ACTIVE" || status === "REGISTRATION" || status === "FINISHED") {
    return "secondary" as const;
  }
  return "outline" as const;
};

const statusBadgeClass = (status: LeagueEditionStatus) => {
  switch (status) {
    case "ACTIVE":
      return "rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "REGISTRATION":
      return "rounded-full bg-sky-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300";
    case "FINISHED":
      return "rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-semibold text-foreground/80";
    default:
      return "rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground";
  }
};

const dateRangeText = (item: OrganizerLeagueEditionItem) => {
  if (item.startDate && item.endDate) return `${item.startDate} تا ${item.endDate}`;
  return item.startDate || item.endDate || "—";
};

const teamsCountText = (item: OrganizerLeagueEditionItem) => {
  const count = item.teamsCount ?? 0;
  return item.maxTeams ? `${count} از ${item.maxTeams}` : `${count} تیم`;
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

    <template #cell-series="{ item }">
      <div class="flex items-center gap-2.5">
        <div
          class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
        >
          <img
            v-if="item.series?.logoUrl"
            :src="item.series.logoUrl"
            :alt="`لوگوی ${item.series.name}`"
            class="h-full w-full object-cover"
          />
          <icon-cup
            v-else
            class="size-4 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <div class="flex min-w-0 flex-col">
          <span class="truncate text-xs font-bold text-foreground">
            {{ item.series?.name ?? "—" }}
          </span>
          <span class="truncate text-[11px] text-muted-foreground">
            {{ item.season?.name ?? "—" }}
          </span>
        </div>
      </div>
    </template>

    <template #cell-ageCategory="{ item }">
      <span class="text-xs font-medium text-foreground">
        {{ item.ageCategory?.name ?? "—" }}
      </span>
    </template>

    <template #cell-teams="{ item }">
      <div class="flex flex-col items-center gap-0.5">
        <NuxtLink
          v-if="canViewTeams"
          :to="`/panel/organizer/leagues/${item.id}/teams`"
          class="flex flex-col items-center gap-0.5 underline-offset-2 hover:underline"
        >
          <Tooltip v-if="item.isFull">
            <TooltipTrigger as-child>
              <span class="text-xs font-semibold text-amber-700 dark:text-amber-300">
                {{ teamsCountText(item) }}
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">تکمیل ظرفیت</TooltipContent>
          </Tooltip>
          <span
            v-else
            class="text-xs font-semibold text-foreground hover:text-primary"
          >
            {{ teamsCountText(item) }}
          </span>
        </NuxtLink>
        <template v-else>
          <Tooltip v-if="item.isFull">
            <TooltipTrigger as-child>
              <span class="text-xs font-semibold text-amber-700 dark:text-amber-300">
                {{ teamsCountText(item) }}
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">تکمیل ظرفیت</TooltipContent>
          </Tooltip>
          <span v-else class="text-xs font-semibold text-foreground">
            {{ teamsCountText(item) }}
          </span>
        </template>
        <NuxtLink
          v-if="(item.pendingRequestsCount ?? 0) > 0 && canViewRegistrations"
          :to="`/panel/organizer/registration-requests?editionId=${item.id}&status=PENDING&direction=CLUB_REQUEST`"
          class="text-[10px] font-medium text-amber-700 underline-offset-2 hover:underline dark:text-amber-300"
        >
          {{ item.pendingRequestsCount }} معلق
        </NuxtLink>
        <span
          v-else-if="(item.pendingRequestsCount ?? 0) > 0"
          class="text-[10px] font-medium text-amber-700 dark:text-amber-300"
        >
          {{ item.pendingRequestsCount }} معلق
        </span>
      </div>
    </template>

    <template #cell-dates="{ item }">
      <div class="flex flex-col gap-0.5">
        <span class="text-xs font-medium text-foreground">
          {{ dateRangeText(item) }}
        </span>
        <span
          v-if="item.rosterDeadline"
          class="text-[10.5px] text-muted-foreground"
        >
          مهلت ترکیب: {{ item.rosterDeadline }}
        </span>
      </div>
    </template>

    <template #cell-format="{ item }">
      <span class="text-xs text-foreground">
        {{ item.format ? (formatLabels[item.format] ?? item.format) : "—" }}
      </span>
    </template>

    <template #cell-status="{ item }">
      <Badge
        :variant="statusBadgeVariant(item.status)"
        :class="statusBadgeClass(item.status)"
      >
        {{ resolvedStatusLabel(item.status) }}
      </Badge>
    </template>

    <template #cell-actions="{ item }">
      <div class="flex items-center justify-center gap-1.5">
        <LeagueEditionDetailsMenu
          :edition="item"
          mode="table"
          :format-label="
            item.format ? (formatLabels[item.format] ?? item.format) : ''
          "
          :group-round-type-label="
            item.groupRoundType
              ? (groupRoundTypeLabels[item.groupRoundType] ??
                item.groupRoundType)
              : ''
          "
        />

        <Tooltip v-if="canViewTeams">
          <TooltipTrigger as-child>
            <Button
              as-child
              variant="outline"
              size="icon-sm"
              class="size-8 cursor-pointer rounded-full"
            >
              <NuxtLink
                :to="`/panel/organizer/leagues/${item.id}/teams`"
                aria-label="مدیریت تیم‌های لیگ"
              >
                <icon-users class="size-3.5" aria-hidden="true" />
              </NuxtLink>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">مدیریت تیم‌ها</TooltipContent>
        </Tooltip>

        <Tooltip v-if="canViewCompetition">
          <TooltipTrigger as-child>
            <Button
              as-child
              variant="outline"
              size="icon-sm"
              class="size-8 cursor-pointer rounded-full"
            >
              <NuxtLink
                :to="`/panel/organizer/competition?leagueId=${item.id}`"
                aria-label="مدیریت مسابقات"
              >
                <icon-row-chart class="size-3.5" aria-hidden="true" />
              </NuxtLink>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">مدیریت مسابقات</TooltipContent>
        </Tooltip>

        <Tooltip v-if="canUpdate">
          <TooltipTrigger as-child>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              :disabled="isSuspended || isRowBusy(item.id)"
              class="size-8 cursor-pointer rounded-full"
              aria-label="تغییر وضعیت دوره"
              @click="emit('openStatus', item)"
            >
              <Spinner v-if="updatingStatusId === item.id" class="size-3.5" />
              <icon-refresh v-else class="size-3.5" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">تغییر وضعیت</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger as-child>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              :disabled="isRowBusy(item.id)"
              class="size-8 cursor-pointer rounded-full"
              :aria-label="isViewOnly ? 'مشاهده دوره لیگ' : 'ویرایش دوره لیگ'"
              @click="emit('edit', item)"
            >
              <Spinner v-if="loadingEditId === item.id" class="size-3.5" />
              <icon-view
                v-else-if="isViewOnly"
                class="size-3.5"
                aria-hidden="true"
              />
              <icon-edit v-else class="size-3.5" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">
            {{ isViewOnly ? "مشاهده" : "ویرایش" }}
          </TooltipContent>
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
                  aria-label="حذف دوره لیگ غیرفعال"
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
                aria-label="حذف دوره لیگ"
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
