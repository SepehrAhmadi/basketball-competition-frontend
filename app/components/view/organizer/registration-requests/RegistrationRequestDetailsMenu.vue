<script setup lang="ts">
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  OrganizerRegistrationRequestItem,
  RegistrationRequestAdvisory,
} from "~/store/organizer/registration-requests/state";

const props = defineProps<{
  item: OrganizerRegistrationRequestItem;
}>();

const issues = computed(() => props.item.issues ?? []);

const hasPendingLocks = computed(() => {
  if (props.item.status !== "PENDING") return false;
  if (props.item.direction === "CLUB_REQUEST") {
    return Boolean(props.item.approveLock || props.item.rejectLock);
  }
  return Boolean(props.item.cancelLock);
});

const hasWarningsOrLocks = computed(
  () => issues.value.length > 0 || hasPendingLocks.value,
);

const hasReviewSection = computed(
  () =>
    props.item.status !== "PENDING" &&
    Boolean(props.item.reviewedBy || props.item.responseNote),
);

const hasNoteSection = computed(() => Boolean(props.item.note));

const hasMenuEntries = computed(
  () =>
    hasWarningsOrLocks.value || hasNoteSection.value || hasReviewSection.value,
);

const dotClass = (severity: RegistrationRequestAdvisory["severity"]) => {
  if (severity === "BLOCKER") return "bg-red-500";
  if (severity === "WARNING") return "bg-amber-500";
  return "bg-sky-500";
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
  <DropdownMenu dir="rtl">
    <Tooltip>
      <TooltipTrigger as-child>
        <DropdownMenuTrigger as-child>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            class="size-8 cursor-pointer rounded-full"
            aria-label="جزئیات و هشدارها"
          >
            <svg
              v-if="hasWarningsOrLocks"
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
      </TooltipTrigger>
      <TooltipContent side="top">جزئیات و هشدارها</TooltipContent>
    </Tooltip>

    <DropdownMenuContent
      align="end"
      dir="rtl"
      class="flex min-w-72 max-w-84 flex-col gap-2.5 rounded-2xl p-3 text-[11px]"
    >
      <!-- Section 1: Warnings & Locks -->
      <template v-if="hasWarningsOrLocks">
        <div class="flex flex-col gap-1.5">
          <div class="px-1 text-[10px] font-bold text-muted-foreground">
            هشدارها و محدودیت‌ها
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

          <DropdownMenuItem
            v-if="
              item.direction === 'CLUB_REQUEST' &&
              item.status === 'PENDING' &&
              item.approveLock
            "
            class="pointer-events-none flex items-start gap-2 rounded-lg px-1 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500"
              aria-hidden="true"
            />
            <span class="text-foreground">
              مانع تایید: {{ item.approveLock.message }}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="
              item.direction === 'CLUB_REQUEST' &&
              item.status === 'PENDING' &&
              item.rejectLock
            "
            class="pointer-events-none flex items-start gap-2 rounded-lg px-1 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500"
              aria-hidden="true"
            />
            <span class="text-foreground">
              مانع رد: {{ item.rejectLock.message }}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            v-if="
              item.direction === 'ORGANIZER_INVITE' &&
              item.status === 'PENDING' &&
              item.cancelLock
            "
            class="pointer-events-none flex items-start gap-2 rounded-lg px-1 py-1 text-[11px] leading-5 focus:bg-transparent"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500"
              aria-hidden="true"
            />
            <span class="text-foreground">{{ item.cancelLock.message }}</span>
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator
          v-if="hasNoteSection || hasReviewSection"
          class="my-0"
        />
      </template>

      <!-- Section 2: Note -->
      <template v-if="hasNoteSection">
        <div class="flex flex-col gap-1 px-1">
          <div class="text-[10px] font-bold text-muted-foreground">
            {{
              item.direction === "ORGANIZER_INVITE"
                ? "یادداشت برگزارکننده"
                : "یادداشت مدیر تیم"
            }}
          </div>
          <p class="text-[11px] leading-5 text-foreground/90">
            {{ item.note }}
          </p>
        </div>

        <DropdownMenuSeparator v-if="hasReviewSection" class="my-0" />
      </template>

      <!-- Section 3: Review Outcome -->
      <template v-if="hasReviewSection">
        <div class="flex flex-col gap-1.5 px-1">
          <div class="text-[10px] font-bold text-muted-foreground">
            نتیجه بررسی
          </div>

          <div
            v-if="item.reviewedBy"
            class="flex items-start gap-2 text-[11px] leading-5 text-foreground/90"
          >
            <span
              class="mt-1.5 size-2 shrink-0 rounded-full bg-muted-foreground/50"
              aria-hidden="true"
            />
            <span>
              {{
                item.direction === "ORGANIZER_INVITE"
                  ? "پاسخ‌دهنده"
                  : "بررسی‌کننده"
              }}:
              {{ item.reviewedBy.fullName }}
              <template v-if="item.reviewedAt">
                ({{ formatDateTime(item.reviewedAt) }})
              </template>
            </span>
          </div>

          <div v-if="item.responseNote" class="flex flex-col gap-0.5 pt-0.5">
            <span class="text-[10px] font-medium text-muted-foreground">
              {{
                item.direction === "ORGANIZER_INVITE"
                  ? "پاسخ باشگاه"
                  : "پاسخ برگزارکننده"
              }}:
            </span>
            <p class="text-[11px] leading-5 text-foreground/90">
              {{ item.responseNote }}
            </p>
          </div>
        </div>
      </template>

      <!-- Empty fallback -->
      <div
        v-if="!hasMenuEntries"
        class="px-1 py-1 text-[11px] text-muted-foreground"
      >
        هشدار یا یادداشتی ثبت نشده است.
      </div>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
