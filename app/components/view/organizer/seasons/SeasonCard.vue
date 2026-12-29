<script setup lang="ts">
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
  OrganizerSeasonItem,
  SeasonAdvisory,
} from "~/store/organizer/seasons/state";

const props = withDefaults(
  defineProps<{
    season: OrganizerSeasonItem;
    canUpdate: boolean;
    canDelete: boolean;
    isSuspended: boolean;
    loadingEdit?: boolean;
    deleting?: boolean;
  }>(),
  {
    loadingEdit: false,
    deleting: false,
  },
);

const emit = defineEmits<{
  (e: "edit", season: OrganizerSeasonItem): void;
  (e: "delete", season: OrganizerSeasonItem): void;
}>();

const advisories = computed<SeasonAdvisory[]>(() => {
  const list: SeasonAdvisory[] = [];
  const seen = new Set<string>();

  const pushUnique = (adv?: SeasonAdvisory | null) => {
    if (!adv) return;
    const key = `${adv.code}:${adv.message}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push(adv);
  };

  pushUnique(props.season.deleteLock);
  pushUnique(props.season.statusLock);

  if (list.length === 0 && props.season.inUse) {
    list.push({
      code: "IN_USE",
      severity: "WARNING",
      message: "این فصل در دوره‌ها یا حدنصاب‌های سنی در حال استفاده است.",
      params: {},
    });
  }

  return list;
});

const hasWarnings = computed(() => advisories.value.length > 0);
const showActions = computed(
  () => hasWarnings.value || props.canUpdate || props.canDelete,
);

const dotClass = (severity: SeasonAdvisory["severity"]) => {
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
      <!-- Top Row: Info (start) + Warning Menu & Circular Icon Actions (end) -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <div
            class="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
          >
            <icon-date class="size-4.5" aria-hidden="true" />
          </div>

          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <h3 class="truncate text-sm font-bold text-foreground">
              {{ season.name }}
            </h3>
            <Badge
              :variant="season.isActive ? 'secondary' : 'outline'"
              :class="
                season.isActive
                  ? 'shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium text-muted-foreground'
              "
            >
              {{ season.isActive ? "فعال" : "غیرفعال" }}
            </Badge>
          </div>
        </div>

        <!-- Warning Menu + Circular Action Buttons -->
        <div v-if="showActions" class="flex shrink-0 items-center gap-1.5">
          <!-- Warning / Dependency Menu (matching admin panel v-menu) -->
          <DropdownMenu v-if="hasWarnings">
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                class="size-8 cursor-pointer rounded-full border-amber-300/80 text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:border-amber-800/70 dark:text-amber-400 dark:hover:bg-amber-950/40"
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

          <Tooltip v-if="canUpdate">
            <TooltipTrigger as-child>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                :disabled="isSuspended || loadingEdit || deleting"
                class="size-8 cursor-pointer rounded-full"
                aria-label="ویرایش فصل"
                @click="emit('edit', season)"
              >
                <Spinner v-if="loadingEdit" class="size-3.5" />
                <icon-edit v-else class="size-3.5" aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">ویرایش</TooltipContent>
          </Tooltip>

          <template v-if="canDelete">
            <Tooltip v-if="season.deleteLock">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled
                    class="size-8 rounded-full border-destructive/30 text-destructive/60"
                    aria-label="حذف فصل غیرفعال"
                  >
                    <icon-trash class="size-3.5" aria-hidden="true" />
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ season.deleteLock.message }}
              </TooltipContent>
            </Tooltip>

            <Tooltip v-else>
              <TooltipTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="isSuspended || deleting || loadingEdit"
                  class="size-8 cursor-pointer rounded-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  aria-label="حذف فصل"
                  @click="emit('delete', season)"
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

      <!-- Dates Bar: Start Date at card start, End Date at card end -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-3.5 py-2.5 text-xs"
      >
        <div class="flex items-center gap-1.5">
          <icon-date
            class="size-3.5 shrink-0 text-primary dark:text-sky-300"
            aria-hidden="true"
          />
          <span class="text-[11px] text-muted-foreground">تاریخ شروع:</span>
          <span class="font-semibold text-foreground" dir="ltr">
            {{ season.startDate }}
          </span>
        </div>

        <div class="flex items-center gap-1.5">
          <icon-date
            class="size-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span class="text-[11px] text-muted-foreground">تاریخ پایان:</span>
          <span class="font-semibold text-foreground" dir="ltr">
            {{ season.endDate }}
          </span>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
