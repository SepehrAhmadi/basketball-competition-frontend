<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  LeagueInviteStatus,
  LeagueTeamAdvisory,
  OrganizerLeagueInviteItem,
} from "~/store/organizer/league-teams/state";

const props = withDefaults(
  defineProps<{
    item: OrganizerLeagueInviteItem;
    canCancel: boolean;
    isSuspended: boolean;
    canceling?: boolean;
  }>(),
  {
    canceling: false,
  },
);

const emit = defineEmits<{
  (e: "cancel", item: OrganizerLeagueInviteItem): void;
}>();

const issues = computed(() => props.item.issues ?? []);

const hasDetailsMenu = computed(() =>
  Boolean(
    issues.value.length > 0 ||
      props.item.note ||
      props.item.responseNote ||
      (props.item.status === "PENDING" && props.item.cancelLock),
  ),
);

const statusLabel = (status: LeagueInviteStatus) => {
  switch (status) {
    case "PENDING":
      return "در انتظار پاسخ";
    case "APPROVED":
      return "پذیرفته‌شده";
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

const statusBadgeVariant = (status: LeagueInviteStatus) => {
  if (status === "PENDING" || status === "APPROVED") {
    return "secondary" as const;
  }
  return "outline" as const;
};

const statusBadgeClass = (status: LeagueInviteStatus) => {
  switch (status) {
    case "PENDING":
      return "shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300";
    case "APPROVED":
      return "shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "REJECTED":
      return "shrink-0 rounded-full border-border px-2 py-0.5 text-[10px] font-medium text-foreground/80";
    default:
      return "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground";
  }
};

const formatDate = (iso: string) => {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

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
      <div class="flex items-start justify-between gap-3">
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

          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex min-w-0 flex-wrap items-center gap-2">
              <h3 class="truncate text-sm font-bold text-foreground">
                {{ item.team?.name ?? "—" }}
              </h3>
              <Badge
                :variant="statusBadgeVariant(item.status)"
                :class="statusBadgeClass(item.status)"
              >
                {{ statusLabel(item.status) }}
              </Badge>
            </div>
            <div
              class="flex items-center gap-1.5 truncate text-[11.5px] text-muted-foreground"
            >
              <span class="truncate">{{ item.organization?.name ?? "—" }}</span>
              <span class="opacity-40" aria-hidden="true">•</span>
              <span class="shrink-0">{{ formatDate(item.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1.5">
          <!-- Warnings / Notes Menu -->
          <DropdownMenu v-if="hasDetailsMenu" dir="rtl">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full"
                aria-label="جزئیات و هشدارهای دعوت‌نامه"
              >
                <svg
                  v-if="issues.length > 0"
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
                <svg
                  v-else
                  class="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <line x1="12" y1="10" x2="12" y2="16" />
                  <line x1="12" y1="7" x2="12.01" y2="7" />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              dir="rtl"
              class="flex min-w-68 max-w-80 flex-col gap-2 rounded-2xl p-3 text-[11px]"
            >
              <template v-if="issues.length > 0">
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
              </template>

              <DropdownMenuSeparator
                v-if="
                  issues.length > 0 &&
                  (item.note ||
                    item.responseNote ||
                    (item.status === 'PENDING' && item.cancelLock))
                "
                class="my-0"
              />

              <div v-if="item.note" class="flex flex-col gap-1 px-1">
                <span class="text-[10px] font-bold text-muted-foreground">
                  یادداشت برگزارکننده
                </span>
                <p class="leading-5 text-foreground/90">{{ item.note }}</p>
              </div>

              <div v-if="item.responseNote" class="flex flex-col gap-1 px-1">
                <span class="text-[10px] font-bold text-muted-foreground">
                  پاسخ باشگاه
                </span>
                <p class="leading-5 text-foreground/90">
                  {{ item.responseNote }}
                </p>
              </div>

              <div
                v-if="item.status === 'PENDING' && item.cancelLock"
                class="flex items-start gap-2 px-1 pt-1"
              >
                <span
                  class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500"
                  aria-hidden="true"
                />
                <span class="leading-5 text-foreground">
                  {{ item.cancelLock.message }}
                </span>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <!-- Cancel Invite Action -->
          <template v-if="item.status === 'PENDING' && canCancel">
            <Tooltip v-if="item.cancelLock">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled
                    class="h-8 rounded-full px-3 text-[11px] opacity-60"
                  >
                    لغو دعوت‌نامه
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ item.cancelLock.message }}
              </TooltipContent>
            </Tooltip>

            <Button
              v-else
              type="button"
              variant="outline"
              size="sm"
              :disabled="isSuspended || canceling"
              class="h-8 cursor-pointer gap-1.5 rounded-full px-3 text-[11px] font-medium"
              @click="emit('cancel', item)"
            >
              <Spinner v-if="canceling" class="size-3.5" />
              <icon-close v-else class="size-3.5" aria-hidden="true" />
              <span>لغو دعوت‌نامه</span>
            </Button>
          </template>
        </div>
      </div>

      <!-- Bottom Strip -->
      <div
        v-if="item.note || item.responseNote || item.reviewedBy"
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground"
      >
        <p v-if="item.responseNote" class="min-w-0 flex-1 truncate">
          <span class="font-medium text-foreground/85">پاسخ باشگاه:</span>
          {{ item.responseNote }}
        </p>
        <p v-else-if="item.note" class="min-w-0 flex-1 truncate">
          <span class="font-medium text-foreground/85">یادداشت:</span>
          {{ item.note }}
        </p>
        <span v-else class="min-w-0 flex-1 truncate">—</span>

        <span v-if="item.reviewedBy" class="shrink-0">
          پاسخ‌دهنده: {{ item.reviewedBy.fullName }}
        </span>
      </div>
    </CardContent>
  </Card>
</template>
