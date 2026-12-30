<script setup lang="ts">
import { computed } from "vue";
import IconCheckCircle from "~/components/icon/checkCircle.vue";
import IconCloseCircle from "~/components/icon/closeCircle.vue";
import IconUsers from "~/components/icon/users.vue";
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
import type {
  OrganizerRegistrationRequestItem,
  RegistrationRequestStatus,
} from "~/store/organizer/registration-requests/state";
import RegistrationRequestDetailsMenu from "./RegistrationRequestDetailsMenu.vue";

const props = withDefaults(
  defineProps<{
    items: OrganizerRegistrationRequestItem[];
    itemsLength: number;
    loading: boolean;
    canReview: boolean;
    canCancelInvite: boolean;
    canViewTeams: boolean;
    isSuspended: boolean;
    actionLoadingId?: number | null;
    emptyText?: string;
  }>(),
  {
    actionLoadingId: null,
    emptyText: "درخواستی یافت نشد",
  },
);

const page = defineModel<number>("page", { default: 1 });
const itemsPerPage = defineModel<number>("itemsPerPage", { default: 10 });

const emit = defineEmits<{
  (e: "updateOptions", options: DataTableOptions): void;
  (e: "approve", item: OrganizerRegistrationRequestItem): void;
  (e: "reject", item: OrganizerRegistrationRequestItem): void;
  (e: "cancel", item: OrganizerRegistrationRequestItem): void;
}>();

const headers = computed<DataTableHeader[]>(() => [
  { title: "ردیف", key: "row", align: "center", width: 56 },
  { title: "تیم و باشگاه", key: "team", align: "start", minWidth: 200 },
  { title: "جهت", key: "direction", align: "center", width: 115 },
  { title: "دوره لیگ و فصل", key: "edition", align: "start", minWidth: 175 },
  { title: "ظرفیت دوره", key: "capacity", align: "center", width: 105 },
  { title: "درخواست‌کننده", key: "requester", align: "start", minWidth: 145 },
  {
    title: "بازیکنان واجد شرایط",
    key: "players",
    align: "center",
    width: 125,
  },
  { title: "تاریخ ثبت", key: "createdAt", align: "center", width: 125 },
  { title: "وضعیت", key: "status", align: "center", width: 120 },
  { title: "عملیات", key: "actions", align: "center", width: 185 },
]);

const rowNumber = (index: number) =>
  (page.value - 1) * itemsPerPage.value + index + 1;

const statusLabel = (status: RegistrationRequestStatus) => {
  switch (status) {
    case "PENDING":
      return "در انتظار بررسی";
    case "APPROVED":
      return "تایید شده";
    case "REJECTED":
      return "رد شده";
    case "CANCELED":
      return "لغو شده";
    case "EXPIRED":
      return "منقضی شده";
    default:
      return status;
  }
};

const statusBadgeVariant = (status: RegistrationRequestStatus) => {
  if (status === "PENDING" || status === "APPROVED") {
    return "secondary" as const;
  }
  return "outline" as const;
};

const statusBadgeClass = (status: RegistrationRequestStatus) => {
  switch (status) {
    case "PENDING":
      return "rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
    case "APPROVED":
      return "rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "REJECTED":
      return "rounded-full border-border px-2.5 py-0.5 text-[10.5px] font-medium text-foreground/80";
    default:
      return "rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground";
  }
};

const formatDateTime = (iso: string) => {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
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

    <template #cell-team="{ item }">
      <div class="flex items-center gap-2.5">
        <div
          class="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-muted/40"
        >
          <img
            v-if="item.team?.logoUrl"
            :src="item.team.logoUrl"
            :alt="`لوگوی ${item.team.name}`"
            class="h-full w-full object-cover"
          />
          <IconUsers
            v-else
            class="size-4 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
        <div class="flex min-w-0 flex-col gap-0.5">
          <span class="truncate text-xs font-bold text-foreground">
            {{ item.team?.name ?? "—" }}
          </span>
          <div class="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span class="truncate">{{ item.organization?.name ?? "—" }}</span>
            <template v-if="item.team?.ageCategory?.name">
              <span class="opacity-40" aria-hidden="true">•</span>
              <span class="shrink-0">{{ item.team.ageCategory.name }}</span>
            </template>
          </div>
        </div>
      </div>
    </template>

    <template #cell-direction="{ item }">
      <Badge
        v-if="item.direction === 'CLUB_REQUEST'"
        variant="secondary"
        class="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
      >
        درخواست باشگاه
      </Badge>
      <Badge
        v-else
        variant="secondary"
        class="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-violet-800 dark:bg-violet-950/60 dark:text-violet-300"
      >
        دعوت ما
      </Badge>
    </template>

    <template #cell-edition="{ item }">
      <div class="flex flex-col gap-0.5">
        <span class="truncate text-xs font-medium text-foreground">
          {{ item.edition?.series?.name ?? "—" }}
        </span>
        <span class="truncate text-[11px] text-muted-foreground">
          {{ item.edition?.season?.name ?? "—" }}
          <template v-if="item.edition?.ageCategory?.name">
            • {{ item.edition.ageCategory.name }}
          </template>
        </span>
      </div>
    </template>

    <template #cell-capacity="{ item }">
      <span class="text-xs font-medium text-foreground">
        {{
          item.edition?.maxTeams
            ? `${item.edition.teamsCount ?? 0} از ${item.edition.maxTeams}`
            : `${item.edition?.teamsCount ?? 0} تیم`
        }}
      </span>
    </template>

    <template #cell-requester="{ item }">
      <div class="flex flex-col gap-0.5">
        <span class="truncate text-xs font-medium text-foreground">
          {{ item.requestedBy?.fullName ?? "—" }}
        </span>
        <span
          v-if="item.requestedBy?.phone"
          dir="ltr"
          class="text-right text-[11px] text-muted-foreground"
        >
          {{ item.requestedBy.phone }}
        </span>
      </div>
    </template>

    <template #cell-players="{ item }">
      <span class="text-xs font-medium text-foreground">
        {{ item.eligiblePlayersCount ?? 0 }} از
        {{ item.activeMembersCount ?? 0 }} عضو
      </span>
    </template>

    <template #cell-createdAt="{ item }">
      <span class="whitespace-nowrap text-[11.5px] text-muted-foreground">
        {{ formatDateTime(item.createdAt) }}
      </span>
    </template>

    <template #cell-status="{ item }">
      <Badge
        :variant="statusBadgeVariant(item.status)"
        :class="statusBadgeClass(item.status)"
      >
        {{ statusLabel(item.status) }}
      </Badge>
    </template>

    <template #cell-actions="{ item }">
      <div class="flex items-center justify-center gap-1.5">
        <RegistrationRequestDetailsMenu :item="item" />

        <!-- Approve (CLUB_REQUEST only, neutral circular button) -->
        <template
          v-if="
            item.direction === 'CLUB_REQUEST' &&
            item.status === 'PENDING' &&
            canReview
          "
        >
          <Tooltip v-if="item.approveLock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="تایید درخواست غیرفعال"
                >
                  <IconCheckCircle class="size-4" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ item.approveLock.message }}
            </TooltipContent>
          </Tooltip>

          <Tooltip v-else>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || actionLoadingId !== null"
                class="size-8 cursor-pointer rounded-full"
                aria-label="تایید درخواست"
                @click="emit('approve', item)"
              >
                <Spinner v-if="actionLoadingId === item.id" class="size-3.5" />
                <IconCheckCircle v-else class="size-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">تایید و ثبت در لیگ</TooltipContent>
          </Tooltip>
        </template>

        <!-- Reject (CLUB_REQUEST only, neutral circular button) -->
        <template
          v-if="
            item.direction === 'CLUB_REQUEST' &&
            item.status === 'PENDING' &&
            canReview
          "
        >
          <Tooltip v-if="item.rejectLock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="رد درخواست غیرفعال"
                >
                  <IconCloseCircle class="size-4" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ item.rejectLock.message }}
            </TooltipContent>
          </Tooltip>

          <Tooltip v-else>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || actionLoadingId !== null"
                class="size-8 cursor-pointer rounded-full"
                aria-label="رد درخواست"
                @click="emit('reject', item)"
              >
                <Spinner v-if="actionLoadingId === item.id" class="size-3.5" />
                <IconCloseCircle v-else class="size-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">رد درخواست</TooltipContent>
          </Tooltip>
        </template>

        <!-- Cancel Invite (ORGANIZER_INVITE only, neutral circular button) -->
        <template
          v-if="
            item.direction === 'ORGANIZER_INVITE' &&
            item.status === 'PENDING' &&
            canCancelInvite
          "
        >
          <Tooltip v-if="item.cancelLock">
            <TooltipTrigger as-child>
              <span class="inline-flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  disabled
                  class="size-8 rounded-full opacity-60"
                  aria-label="لغو دعوت‌نامه غیرفعال"
                >
                  <IconCloseCircle class="size-4" aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ item.cancelLock.message }}
            </TooltipContent>
          </Tooltip>

          <Tooltip v-else>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || actionLoadingId !== null"
                class="size-8 cursor-pointer rounded-full"
                aria-label="لغو دعوت‌نامه"
                @click="emit('cancel', item)"
              >
                <Spinner v-if="actionLoadingId === item.id" class="size-3.5" />
                <IconCloseCircle v-else class="size-4" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">لغو دعوت‌نامه</TooltipContent>
          </Tooltip>
        </template>

        <!-- Edition Teams Link -->
        <Tooltip v-if="canViewTeams && item.edition?.id">
          <TooltipTrigger as-child>
            <Button
              as-child
              variant="outline"
              size="icon-sm"
              class="size-8 cursor-pointer rounded-full"
            >
              <NuxtLink
                :to="`/panel/organizer/leagues/${item.edition.id}/teams`"
                aria-label="تیم‌های دوره"
              >
                <IconUsers class="size-3.5" aria-hidden="true" />
              </NuxtLink>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">تیم‌های دوره</TooltipContent>
        </Tooltip>
      </div>
    </template>

    <template #no-data>
      <slot name="no-data" />
    </template>
  </GeneralDataTable>
</template>
