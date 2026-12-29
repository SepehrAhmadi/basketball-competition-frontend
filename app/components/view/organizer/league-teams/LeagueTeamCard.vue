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
  OrganizerLeagueTeamItem,
} from "~/store/organizer/league-teams/state";

const props = withDefaults(
  defineProps<{
    item: OrganizerLeagueTeamItem;
    canViewRoster: boolean;
    canDelete: boolean;
    isSuspended: boolean;
    removing?: boolean;
  }>(),
  {
    removing: false,
  },
);

const emit = defineEmits<{
  (e: "openRoster", item: OrganizerLeagueTeamItem): void;
  (e: "remove", item: OrganizerLeagueTeamItem): void;
}>();

const issues = computed(() => props.item.issues ?? []);
const hasIssues = computed(() => issues.value.length > 0);
const isDeleteLocked = computed(() => Boolean(props.item.unregisterLock));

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
      <!-- Top Row: Team Logo + Info & Action Buttons -->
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

          <div class="flex min-w-0 flex-1 flex-col gap-0.5">
            <h3 class="truncate text-sm font-bold text-foreground">
              {{ item.team?.name ?? "—" }}
            </h3>
            <p class="truncate text-[11.5px] text-muted-foreground">
              {{ item.organization?.name ?? "—" }}
            </p>
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1.5">
          <!-- Advisory / Issues Menu -->
          <DropdownMenu v-if="hasIssues" dir="rtl">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full"
                aria-label="هشدارهای ترکیب تیم"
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
              class="flex min-w-64 max-w-80 flex-col gap-1.5 rounded-2xl p-2.5 text-[11.5px]"
            >
              <div class="px-1 text-[10px] font-bold text-muted-foreground">
                هشدارهای ترکیب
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

          <!-- Manage Roster Button -->
          <Button
            v-if="canViewRoster"
            type="button"
            variant="outline"
            size="sm"
            class="h-8 cursor-pointer gap-1.5 rounded-full px-3 text-[11.5px] font-medium"
            @click="emit('openRoster', item)"
          >
            <icon-users class="size-3.5" aria-hidden="true" />
            <span>مدیریت ترکیب</span>
          </Button>

          <!-- Remove Team Button -->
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
                    aria-label="حذف از لیگ غیرفعال"
                  >
                    <icon-trash class="size-3.5" aria-hidden="true" />
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ item.unregisterLock?.message }}
              </TooltipContent>
            </Tooltip>

            <Tooltip v-else>
              <TooltipTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="isSuspended || removing"
                  class="size-8 cursor-pointer rounded-full"
                  aria-label="حذف تیم از لیگ"
                  @click="emit('remove', item)"
                >
                  <Spinner v-if="removing" class="size-3.5" />
                  <icon-trash v-else class="size-3.5" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">حذف از لیگ</TooltipContent>
            </Tooltip>
          </template>
        </div>
      </div>

      <!-- Bottom Meta Strip -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-3.5 py-2 text-xs"
      >
        <div class="flex items-center gap-2 text-muted-foreground">
          <span class="font-semibold text-foreground">
            {{ item.membersCount ?? 0 }} عضو
          </span>
          <span class="opacity-40" aria-hidden="true">•</span>
          <span>{{ item.playersCount ?? 0 }} بازیکن</span>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <Badge
            v-if="item.teamStatus === 'DELETED'"
            variant="outline"
            class="rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
          >
            حذف‌شده
          </Badge>
          <Badge
            v-else-if="item.teamStatus === 'INACTIVE'"
            variant="secondary"
            class="rounded-full bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          >
            غیرفعال
          </Badge>
          <Badge
            v-if="hasIssues"
            variant="secondary"
            class="rounded-full bg-amber-100/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          >
            {{ issues.length }} هشدار
          </Badge>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
