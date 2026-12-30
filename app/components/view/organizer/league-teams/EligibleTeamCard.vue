<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  LeagueTeamAdvisory,
  OrganizerEligibleTeamItem,
} from "~/store/organizer/league-teams/state";

const props = withDefaults(
  defineProps<{
    item: OrganizerEligibleTeamItem;
    registerLock: LeagueTeamAdvisory | null;
    isSuspended: boolean;
    editionId?: number;
    canViewRegistrations?: boolean;
    adding?: boolean;
    busy?: boolean;
  }>(),
  {
    editionId: undefined,
    canViewRegistrations: false,
    adding: false,
    busy: false,
  },
);

const emit = defineEmits<{
  (e: "add", item: OrganizerEligibleTeamItem): void;
}>();

const issues = computed(() => props.item.issues ?? []);
const hasIssues = computed(() => issues.value.length > 0);
const actionDisabled = computed(
  () => props.isSuspended || Boolean(props.registerLock) || props.busy,
);

const dotClass = (severity: LeagueTeamAdvisory["severity"]) => {
  if (severity === "BLOCKER") return "bg-red-500";
  if (severity === "WARNING") return "bg-amber-500";
  return "bg-sky-500";
};
</script>

<template>
  <Card
    class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs! transition-shadow hover:shadow-sm!"
  >
    <CardContent class="flex h-full flex-col gap-3 p-4">
      <!-- Top Row -->
      <div class="flex items-start justify-between gap-2.5">
        <div class="flex min-w-0 flex-1 items-center gap-3">
          <div
            class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
          >
            <img
              v-if="item.team?.logoUrl"
              :src="item.team.logoUrl"
              :alt="`لوگوی ${item.team.name}`"
              class="h-full w-full object-cover"
            />
            <icon-users
              v-else
              class="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 class="truncate text-sm font-bold text-foreground">
              {{ item.team?.name ?? "—" }}
            </h3>
            <p class="truncate text-[11.5px] text-muted-foreground">
              {{ item.organization?.name ?? "—" }}
            </p>
          </div>
        </div>

        <!-- Warning Menu -->
        <DropdownMenu v-if="hasIssues" dir="rtl">
          <DropdownMenuTrigger as-child>
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              class="size-8 shrink-0 cursor-pointer rounded-full"
              aria-label="هشدارهای تیم"
            >
              <svg
                class="size-4 text-amber-600 dark:text-amber-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path
                  d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
                />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            dir="rtl"
            class="flex min-w-64 max-w-80 flex-col gap-1.5 rounded-2xl p-2.5 text-[11px]"
          >
            <div class="px-1 text-[10px] font-bold text-muted-foreground">
              هشدارها
            </div>
            <DropdownMenuItem
              v-for="(issue, i) in issues"
              :key="`${issue.code}-${i}`"
              class="pointer-events-none flex items-start gap-2 rounded-lg px-1 py-1 text-[11px] leading-5 focus:bg-transparent"
            >
              <span
                class="mt-1.5 size-2 shrink-0 rounded-full"
                :class="dotClass(issue.severity)"
                aria-hidden="true"
              />
              <span class="text-foreground">{{ issue.message }}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <!-- Info Strip -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-3 py-2 text-[11.5px]"
      >
        <span class="font-medium text-foreground">
          {{ item.activeRosterCount ?? 0 }} عضو فعال
        </span>

        <Badge
          v-if="item.team?.ageCategory?.name"
          :variant="item.matchesAgeCategory ? 'secondary' : 'outline'"
          :class="
            item.matchesAgeCategory
              ? 'rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground'
          "
        >
          {{ item.team.ageCategory.name }}
          {{ item.matchesAgeCategory ? "(هم‌رده)" : "" }}
        </Badge>
      </div>

      <!-- Action Footer -->
      <div class="mt-auto flex flex-wrap items-center justify-between gap-2">
        <div
          v-if="item.alreadyRegistered"
          class="flex h-8.5 w-full items-center justify-center rounded-full bg-emerald-100 px-3 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
        >
          ثبت‌شده در لیگ
        </div>

        <div
          v-else-if="
            item.registrationStatus === 'PENDING' &&
            item.pendingDirection === 'ORGANIZER_INVITE'
          "
          class="flex h-8.5 w-full items-center justify-center rounded-full bg-amber-100 px-3 text-xs font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
        >
          دعوت ارسال‌شده
        </div>

        <NuxtLink
          v-else-if="
            item.registrationStatus === 'PENDING' &&
            item.pendingDirection === 'CLUB_REQUEST' &&
            canViewRegistrations &&
            editionId
          "
          :to="`/panel/organizer/registration-requests?editionId=${editionId}&status=PENDING&direction=CLUB_REQUEST`"
          class="flex h-8.5 w-full items-center justify-center rounded-full bg-sky-100 px-3 text-xs font-semibold text-sky-800 underline-offset-2 transition-opacity hover:underline hover:opacity-90 dark:bg-sky-950/60 dark:text-sky-300"
        >
          درخواست باشگاه در انتظار تایید
        </NuxtLink>

        <div
          v-else-if="
            item.registrationStatus === 'PENDING' &&
            item.pendingDirection === 'CLUB_REQUEST'
          "
          class="flex h-8.5 w-full items-center justify-center rounded-full bg-sky-100 px-3 text-xs font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300"
        >
          درخواست باشگاه در انتظار تایید
        </div>

        <template v-else>
          <Tooltip v-if="registerLock">
            <TooltipTrigger as-child>
              <span class="inline-flex w-full">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled
                  class="h-8.5 w-full rounded-full text-xs opacity-60"
                >
                  <icon-plus class="size-3.5" aria-hidden="true" />
                  <span>
                    {{
                      item.isManagedByCaller
                        ? "افزودن مستقیم"
                        : "ارسال دعوت‌نامه"
                    }}
                  </span>
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent side="top">
              {{ registerLock.message }}
            </TooltipContent>
          </Tooltip>

          <Button
            v-else
            type="button"
            :variant="item.isManagedByCaller ? 'default' : 'outline'"
            size="sm"
            :disabled="actionDisabled"
            :class="
              item.isManagedByCaller
                ? 'h-8.5 w-full cursor-pointer gap-1.5 rounded-full bg-primary text-xs font-semibold text-white hover:bg-primary/90'
                : 'h-8.5 w-full cursor-pointer gap-1.5 rounded-full text-xs font-medium'
            "
            @click="emit('add', item)"
          >
            <Spinner v-if="adding" class="size-3.5" />
            <icon-plus v-else class="size-3.5" aria-hidden="true" />
            <span>
              {{ item.isManagedByCaller ? "افزودن مستقیم" : "ارسال دعوت‌نامه" }}
            </span>
          </Button>
        </template>
      </div>
    </CardContent>
  </Card>
</template>
