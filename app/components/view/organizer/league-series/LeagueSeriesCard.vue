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
  LeagueSeriesAdvisory,
  OrganizerLeagueSeriesItem,
} from "~/store/organizer/league-series/state";

const props = withDefaults(
  defineProps<{
    series: OrganizerLeagueSeriesItem;
    canUpdate: boolean;
    canDelete: boolean;
    canViewLeagues?: boolean;
    isSuspended: boolean;
    statusLabel?: string;
    togglingStatus?: boolean;
    loadingEdit?: boolean;
    deleting?: boolean;
  }>(),
  {
    canViewLeagues: false,
    statusLabel: "",
    togglingStatus: false,
    loadingEdit: false,
    deleting: false,
  },
);

const emit = defineEmits<{
  (e: "toggleStatus", series: OrganizerLeagueSeriesItem): void;
  (e: "edit", series: OrganizerLeagueSeriesItem): void;
  (e: "delete", series: OrganizerLeagueSeriesItem): void;
}>();

const advisories = computed<LeagueSeriesAdvisory[]>(() => {
  const list: LeagueSeriesAdvisory[] = [];
  const seen = new Set<string>();

  const pushUnique = (adv?: LeagueSeriesAdvisory | null) => {
    if (!adv) return;
    const key = `${adv.code}:${adv.message}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push(adv);
  };

  pushUnique(props.series.deleteLock);
  pushUnique(props.series.statusLock);

  return list;
});

const hasWarnings = computed(() => advisories.value.length > 0);
const isStatusLocked = computed(
  () =>
    props.series.status === "ACTIVE" && Boolean(props.series.statusLock),
);
const isDeleteLocked = computed(() => Boolean(props.series.deleteLock));
const isBusy = computed(
  () => props.togglingStatus || props.loadingEdit || props.deleting,
);
const showActions = computed(
  () => hasWarnings.value || props.canUpdate || props.canDelete,
);

const resolvedStatusLabel = computed(
  () =>
    props.statusLabel ||
    (props.series.status === "ACTIVE" ? "فعال" : "غیرفعال"),
);

const statusToggleTooltip = computed(() => {
  if (isStatusLocked.value && props.series.statusLock) {
    return props.series.statusLock.message;
  }
  return props.series.status === "ACTIVE"
    ? "غیرفعال‌سازی سری لیگ"
    : "فعال‌سازی سری لیگ";
});

const dotClass = (severity: LeagueSeriesAdvisory["severity"]) => {
  if (severity === "BLOCKER") return "bg-red-500";
  if (severity === "WARNING") return "bg-amber-500";
  return "bg-sky-500";
};
</script>

<template>
  <Card
    class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs! transition-shadow hover:shadow-sm!"
  >
    <CardContent class="flex flex-col gap-3 p-4">
      <!-- Top Row: Logo + Name + Status (start) & Warning Menu + Circular Actions (end) -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <div
            class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
          >
            <img
              v-if="series.logoUrl"
              :src="series.logoUrl"
              :alt="`لوگوی ${series.name}`"
              class="h-full w-full object-cover"
            />
            <icon-cup
              v-else
              class="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <h3 class="truncate text-sm font-bold text-foreground">
              {{ series.name }}
            </h3>
            <Badge
              :variant="series.status === 'ACTIVE' ? 'secondary' : 'outline'"
              :class="
                series.status === 'ACTIVE'
                  ? 'shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground'
              "
            >
              {{ resolvedStatusLabel }}
            </Badge>
          </div>
        </div>

        <!-- Warning Menu + Circular Action Buttons -->
        <div v-if="showActions" class="flex shrink-0 items-center gap-1.5">
          <DropdownMenu v-if="hasWarnings" dir="rtl">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full"
                aria-label="هشدارها و وابستگی‌ها"
              >
                <svg
                  class="size-4"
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
              class="min-w-60 max-w-80 rounded-xl p-1.5"
            >
              <DropdownMenuItem
                v-for="(adv, i) in advisories"
                :key="`${adv.code}-${i}`"
                class="pointer-events-none flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs leading-5 focus:bg-transparent"
              >
                <span
                  class="mt-1.5 size-2 shrink-0 rounded-full"
                  :class="dotClass(adv.severity)"
                  aria-hidden="true"
                />
                <span class="text-foreground">{{ adv.message }}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <!-- Toggle Status Button -->
          <template v-if="canUpdate">
            <Tooltip v-if="isStatusLocked">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled
                    class="size-8 rounded-full opacity-60"
                    aria-label="تغییر وضعیت سری لیگ غیرفعال"
                  >
                    <icon-refresh class="size-3.5" aria-hidden="true" />
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ statusToggleTooltip }}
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
                  :aria-label="statusToggleTooltip"
                  @click="emit('toggleStatus', series)"
                >
                  <Spinner v-if="togglingStatus" class="size-3.5" />
                  <icon-refresh v-else class="size-3.5" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ statusToggleTooltip }}
              </TooltipContent>
            </Tooltip>
          </template>

          <!-- Edit Button -->
          <Tooltip v-if="canUpdate">
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || isBusy"
                class="size-8 cursor-pointer rounded-full"
                aria-label="ویرایش سری لیگ"
                @click="emit('edit', series)"
              >
                <Spinner v-if="loadingEdit" class="size-3.5" />
                <icon-edit v-else class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">ویرایش</TooltipContent>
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
                    aria-label="حذف سری لیگ غیرفعال"
                  >
                    <icon-trash class="size-3.5" aria-hidden="true" />
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ series.deleteLock?.message }}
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
                  aria-label="حذف سری لیگ"
                  @click="emit('delete', series)"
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

      <!-- Bottom Info Bar: Age Category & Editions Count -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-3.5 py-2.5 text-xs"
      >
        <div class="flex items-center gap-1.5">
          <icon-date-number
            class="size-3.5 shrink-0 text-primary dark:text-sky-300"
            aria-hidden="true"
          />
          <span class="text-[11px] text-muted-foreground">رده سنی:</span>
          <span class="font-semibold text-foreground">
            {{ series.ageCategory?.name ?? "—" }}
          </span>
        </div>

        <Tooltip v-if="canViewLeagues">
          <TooltipTrigger as-child>
            <NuxtLink
              :to="{
                path: '/panel/organizer/leagues',
                query: { seriesId: series.id },
              }"
              class="inline-flex"
            >
              <Badge
                variant="secondary"
                class="cursor-pointer rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors hover:bg-primary/15 hover:text-primary dark:hover:bg-primary/25 dark:hover:text-sky-300"
              >
                {{ series.editionsCount ?? 0 }} دوره
              </Badge>
            </NuxtLink>
          </TooltipTrigger>
          <TooltipContent side="top">مشاهده دوره‌های این سری</TooltipContent>
        </Tooltip>

        <Badge
          v-else
          variant="secondary"
          class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
        >
          {{ series.editionsCount ?? 0 }} دوره
        </Badge>
      </div>
    </CardContent>
  </Card>
</template>
