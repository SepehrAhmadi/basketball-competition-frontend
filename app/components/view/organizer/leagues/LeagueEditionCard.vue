<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import LeagueEditionDetailsMenu from "./LeagueEditionDetailsMenu.vue";
import type {
  LeagueEditionStatus,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    edition: OrganizerLeagueEditionItem;
    canUpdate: boolean;
    canDelete: boolean;
    canViewTeams?: boolean;
    canViewRegistrations?: boolean;
    canViewCompetition?: boolean;
    isSuspended: boolean;
    statusLabel?: string;
    formatLabel?: string;
    groupRoundTypeLabel?: string;
    updatingStatus?: boolean;
    loadingEdit?: boolean;
    deleting?: boolean;
  }>(),
  {
    canViewTeams: false,
    canViewRegistrations: false,
    canViewCompetition: false,
    statusLabel: "",
    formatLabel: "",
    groupRoundTypeLabel: "",
    updatingStatus: false,
    loadingEdit: false,
    deleting: false,
  },
);

const emit = defineEmits<{
  (e: "openStatus", edition: OrganizerLeagueEditionItem): void;
  (e: "edit", edition: OrganizerLeagueEditionItem): void;
  (e: "delete", edition: OrganizerLeagueEditionItem): void;
}>();

const isBusy = computed(
  () => props.updatingStatus || props.loadingEdit || props.deleting,
);

const isViewOnly = computed(() => !props.canUpdate || props.isSuspended);
const isDeleteLocked = computed(() => Boolean(props.edition.deleteLock));

const statusBadgeVariant = (status: LeagueEditionStatus) => {
  if (status === "ACTIVE" || status === "REGISTRATION" || status === "FINISHED") {
    return "secondary" as const;
  }
  return "outline" as const;
};

const statusBadgeClass = (status: LeagueEditionStatus) => {
  switch (status) {
    case "ACTIVE":
      return "shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "REGISTRATION":
      return "shrink-0 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300";
    case "FINISHED":
      return "shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-foreground/80";
    default:
      return "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground";
  }
};

const resolvedStatusLabel = computed(() => {
  if (props.statusLabel) return props.statusLabel;
  switch (props.edition.status) {
    case "ACTIVE":
      return "در جریان";
    case "REGISTRATION":
      return "در حال ثبت‌نام";
    case "FINISHED":
      return "تمام‌شده";
    default:
      return "غیرفعال";
  }
});

const dateRangeText = computed(() => {
  if (props.edition.startDate && props.edition.endDate) {
    return `${props.edition.startDate} تا ${props.edition.endDate}`;
  }
  return props.edition.startDate || props.edition.endDate || "—";
});

const teamsCountText = computed(() => {
  const count = props.edition.teamsCount ?? 0;
  return props.edition.maxTeams ? `${count} از ${props.edition.maxTeams}` : `${count} تیم`;
});

const hasFooterBadges = computed(() =>
  Boolean(
    (props.edition.pendingRequestsCount ?? 0) > 0 ||
      (props.edition.pendingInvitesCount ?? 0) > 0,
  ),
);
</script>

<template>
  <Card
    class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs! transition-shadow hover:shadow-sm!"
  >
    <CardContent class="flex h-full flex-col gap-3 p-4">
      <!-- Top Row: Logo + Series Name + Status + Subtitle & Action Buttons -->
      <div class="flex items-start justify-between gap-3">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <div
            class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
          >
            <img
              v-if="edition.series?.logoUrl"
              :src="edition.series.logoUrl"
              :alt="`لوگوی ${edition.series.name}`"
              class="h-full w-full object-cover"
            />
            <icon-cup
              v-else
              class="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex min-w-0 flex-wrap items-center gap-2">
              <h3 class="truncate text-sm font-bold text-foreground">
                {{ edition.series?.name ?? "—" }}
              </h3>
              <Badge
                :variant="statusBadgeVariant(edition.status)"
                :class="statusBadgeClass(edition.status)"
              >
                {{ resolvedStatusLabel }}
              </Badge>
            </div>
            <div
              class="flex items-center gap-1.5 truncate text-[11.5px] text-muted-foreground"
            >
              <span class="truncate">{{ edition.season?.name ?? "—" }}</span>
              <span class="opacity-50" aria-hidden="true">•</span>
              <span class="truncate">{{ edition.ageCategory?.name ?? "—" }}</span>
            </div>
          </div>
        </div>

        <!-- Circular Neutral Action Buttons -->
        <div class="flex shrink-0 items-center gap-1.5">
          <!-- Info / Warnings Menu -->
          <LeagueEditionDetailsMenu
            :edition="edition"
            mode="card"
            :format-label="formatLabel"
            :group-round-type-label="groupRoundTypeLabel"
          />

          <!-- Manage Teams Link -->
          <Tooltip v-if="canViewTeams">
            <TooltipTrigger as-child>
              <Button
                as-child
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full"
              >
                <NuxtLink
                  :to="`/panel/organizer/leagues/${edition.id}/teams`"
                  aria-label="مدیریت تیم‌های لیگ"
                >
                  <icon-users class="size-3.5" aria-hidden="true" />
                </NuxtLink>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">مدیریت تیم‌ها</TooltipContent>
          </Tooltip>

          <!-- Manage Competition Link -->
          <Tooltip v-if="canViewCompetition">
            <TooltipTrigger as-child>
              <Button
                as-child
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full"
              >
                <NuxtLink
                  :to="`/panel/organizer/competition?leagueId=${edition.id}`"
                  aria-label="مدیریت مسابقات"
                >
                  <icon-row-chart class="size-3.5" aria-hidden="true" />
                </NuxtLink>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">مدیریت مسابقات</TooltipContent>
          </Tooltip>

          <!-- Status Change Button -->
          <Tooltip v-if="canUpdate">
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || isBusy"
                class="size-8 cursor-pointer rounded-full"
                aria-label="تغییر وضعیت دوره"
                @click="emit('openStatus', edition)"
              >
                <Spinner v-if="updatingStatus" class="size-3.5" />
                <icon-refresh v-else class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">تغییر وضعیت</TooltipContent>
          </Tooltip>

          <!-- Edit / View Button -->
          <Tooltip>
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isBusy"
                class="size-8 cursor-pointer rounded-full"
                :aria-label="isViewOnly ? 'مشاهده دوره لیگ' : 'ویرایش دوره لیگ'"
                @click="emit('edit', edition)"
              >
                <Spinner v-if="loadingEdit" class="size-3.5" />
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

          <!-- Delete Button -->
          <template v-if="canDelete">
            <Tooltip v-if="isDeleteLocked">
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
                {{ edition.deleteLock?.message }}
              </TooltipContent>
            </Tooltip>

            <Tooltip v-else>
              <TooltipTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="isSuspended || isBusy"
                  class="size-8 cursor-pointer rounded-full"
                  aria-label="حذف دوره لیگ"
                  @click="emit('delete', edition)"
                >
                  <Spinner v-if="deleting" class="size-3.5" />
                  <icon-trash v-else class="size-3.5" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">حذف</TooltipContent>
            </Tooltip>
          </template>
        </div>
      </div>

      <!-- Key Info Strip -->
      <div
        class="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-2xl bg-muted/40 px-3.5 py-2.5 text-xs sm:flex sm:items-center sm:justify-between"
      >
        <NuxtLink
          v-if="canViewTeams"
          :to="`/panel/organizer/leagues/${edition.id}/teams`"
          class="group min-w-0 rounded-lg transition-colors hover:text-primary"
        >
          <div class="text-[10.5px] text-muted-foreground group-hover:text-primary">
            تیم‌ها
          </div>
          <Tooltip v-if="edition.isFull">
            <TooltipTrigger as-child>
              <div
                class="mt-0.5 truncate font-semibold text-amber-700 underline-offset-2 group-hover:underline dark:text-amber-300"
              >
                {{ teamsCountText }}
              </div>
            </TooltipTrigger>
            <TooltipContent side="top">تکمیل ظرفیت</TooltipContent>
          </Tooltip>
          <div
            v-else
            class="mt-0.5 truncate font-semibold text-foreground underline-offset-2 group-hover:text-primary group-hover:underline"
          >
            {{ teamsCountText }}
          </div>
        </NuxtLink>
        <div v-else class="min-w-0">
          <div class="text-[10.5px] text-muted-foreground">تیم‌ها</div>
          <Tooltip v-if="edition.isFull">
            <TooltipTrigger as-child>
              <div
                class="mt-0.5 truncate font-semibold text-amber-700 dark:text-amber-300"
              >
                {{ teamsCountText }}
              </div>
            </TooltipTrigger>
            <TooltipContent side="top">تکمیل ظرفیت</TooltipContent>
          </Tooltip>
          <div v-else class="mt-0.5 truncate font-semibold text-foreground">
            {{ teamsCountText }}
          </div>
        </div>

        <div class="min-w-0">
          <div class="text-[10.5px] text-muted-foreground">بازه برگزاری</div>
          <div class="mt-0.5 truncate font-semibold text-foreground">
            {{ dateRangeText }}
          </div>
        </div>

        <div class="min-w-0 sm:text-end">
          <div class="text-[10.5px] text-muted-foreground">مهلت ترکیب</div>
          <div class="mt-0.5 truncate font-semibold text-foreground">
            {{ edition.rosterDeadline || "—" }}
          </div>
        </div>
      </div>

      <!-- Footer Badges (linked to registration-requests when permitted) -->
      <div
        v-if="hasFooterBadges"
        class="flex flex-wrap items-center gap-1.5 pt-0.5"
      >
        <NuxtLink
          v-if="(edition.pendingRequestsCount ?? 0) > 0 && canViewRegistrations"
          :to="`/panel/organizer/registration-requests?editionId=${edition.id}&status=PENDING&direction=CLUB_REQUEST`"
          class="inline-flex rounded-full transition-opacity hover:opacity-80"
        >
          <Badge
            variant="secondary"
            class="cursor-pointer rounded-full bg-amber-100/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 underline-offset-2 hover:underline dark:bg-amber-950/60 dark:text-amber-300"
          >
            {{ edition.pendingRequestsCount }} درخواست معلق
          </Badge>
        </NuxtLink>
        <Badge
          v-else-if="(edition.pendingRequestsCount ?? 0) > 0"
          variant="secondary"
          class="rounded-full bg-amber-100/80 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
        >
          {{ edition.pendingRequestsCount }} درخواست معلق
        </Badge>

        <NuxtLink
          v-if="(edition.pendingInvitesCount ?? 0) > 0 && canViewRegistrations"
          :to="`/panel/organizer/registration-requests?editionId=${edition.id}&status=PENDING&direction=ORGANIZER_INVITE`"
          class="inline-flex rounded-full transition-opacity hover:opacity-80"
        >
          <Badge
            variant="secondary"
            class="cursor-pointer rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold underline-offset-2 hover:underline"
          >
            {{ edition.pendingInvitesCount }} دعوت معلق
          </Badge>
        </NuxtLink>
        <Badge
          v-else-if="(edition.pendingInvitesCount ?? 0) > 0"
          variant="secondary"
          class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
        >
          {{ edition.pendingInvitesCount }} دعوت معلق
        </Badge>
      </div>
    </CardContent>
  </Card>
</template>
