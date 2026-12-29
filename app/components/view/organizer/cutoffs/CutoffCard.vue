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
  CutoffAdvisory,
  OrganizerCutoffItem,
} from "~/store/organizer/cutoffs/state";

const props = withDefaults(
  defineProps<{
    cutoff: OrganizerCutoffItem;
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
  (e: "edit", cutoff: OrganizerCutoffItem): void;
  (e: "delete", cutoff: OrganizerCutoffItem): void;
}>();

const isLocked = computed(() => Boolean(props.cutoff.lock));
const showActions = computed(
  () => isLocked.value || props.canUpdate || props.canDelete,
);

const dotClass = (severity: CutoffAdvisory["severity"]) => {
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
      <!-- Top Row: Age Category + Season (start) & Lock Menu + Circular Actions (end) -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex min-w-0 items-center gap-3">
          <div
            class="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
          >
            <icon-date-number class="size-4.5" aria-hidden="true" />
          </div>

          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <h3 class="truncate text-sm font-bold text-foreground">
              {{ cutoff.ageCategory.name }}
            </h3>
            <Badge
              variant="secondary"
              class="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
            >
              {{ cutoff.season.name }}
            </Badge>
          </div>
        </div>

        <!-- Lock Warning Menu + Circular Action Buttons -->
        <div v-if="showActions" class="flex shrink-0 items-center gap-1.5">
          <DropdownMenu v-if="cutoff.lock" dir="rtl">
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
                class="pointer-events-none flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs leading-5 focus:bg-transparent"
              >
                <span
                  class="mt-1.5 size-2 shrink-0 rounded-full"
                  :class="dotClass(cutoff.lock.severity)"
                  aria-hidden="true"
                />
                <span class="text-foreground">{{ cutoff.lock.message }}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <!-- Edit Button (disabled when locked or suspended) -->
          <template v-if="canUpdate">
            <Tooltip v-if="cutoff.lock">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled
                    class="size-8 rounded-full opacity-60"
                    aria-label="ویرایش حدنصاب سنی غیرفعال"
                  >
                    <icon-edit class="size-3.5" aria-hidden="true" />
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ cutoff.lock.message }}
              </TooltipContent>
            </Tooltip>

            <Tooltip v-else>
              <TooltipTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="isSuspended || loadingEdit || deleting"
                  class="size-8 cursor-pointer rounded-full"
                  aria-label="ویرایش حدنصاب سنی"
                  @click="emit('edit', cutoff)"
                >
                  <Spinner v-if="loadingEdit" class="size-3.5" />
                  <icon-edit v-else class="size-3.5" aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="top">ویرایش</TooltipContent>
            </Tooltip>
          </template>

          <!-- Delete Button (disabled when locked or suspended) -->
          <template v-if="canDelete">
            <Tooltip v-if="cutoff.lock">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled
                    class="size-8 rounded-full opacity-60"
                    aria-label="حذف حدنصاب سنی غیرفعال"
                  >
                    <icon-trash class="size-3.5" aria-hidden="true" />
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent side="top">
                {{ cutoff.lock.message }}
              </TooltipContent>
            </Tooltip>

            <Tooltip v-else>
              <TooltipTrigger as-child>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  :disabled="isSuspended || deleting || loadingEdit"
                  class="size-8 cursor-pointer rounded-full"
                  aria-label="حذف حدنصاب سنی"
                  @click="emit('delete', cutoff)"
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

      <!-- Cutoff Birth Date & Status Bar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-muted/40 px-3.5 py-2.5 text-xs"
      >
        <div class="flex items-center gap-1.5">
          <Badge
            v-if="cutoff.minBirthDate === null"
            variant="secondary"
            class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
          >
            بدون محدودیت سنی
          </Badge>
          <template v-else>
            <icon-date
              class="size-3.5 shrink-0 text-primary dark:text-sky-300"
              aria-hidden="true"
            />
            <span class="text-[11px] text-muted-foreground">
              حداقل تاریخ تولد:
            </span>
            <span class="font-semibold text-foreground" dir="ltr">
              {{ cutoff.minBirthDate }}
            </span>
          </template>
        </div>

        <span
          v-if="cutoff.lock"
          class="text-[11px] font-medium text-amber-700 dark:text-amber-400"
        >
          در حال استفاده در لیگ
        </span>
        <span v-else class="text-[11px] text-muted-foreground">
          قابل ویرایش
        </span>
      </div>
    </CardContent>
  </Card>
</template>
