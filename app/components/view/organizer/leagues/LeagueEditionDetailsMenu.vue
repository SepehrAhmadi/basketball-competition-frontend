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
import type {
  LeagueEditionAdvisory,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    edition: OrganizerLeagueEditionItem;
    mode?: "card" | "table";
    formatLabel?: string;
    groupRoundTypeLabel?: string;
  }>(),
  {
    mode: "card",
    formatLabel: "",
    groupRoundTypeLabel: "",
  },
);

const advisories = computed<LeagueEditionAdvisory[]>(() => {
  const list: LeagueEditionAdvisory[] = [];
  const seen = new Set<string>();

  const pushUnique = (adv?: LeagueEditionAdvisory | null) => {
    if (!adv) return;
    const key = `${adv.code}:${adv.message}`;
    if (seen.has(key)) return;
    seen.add(key);
    list.push(adv);
  };

  pushUnique(props.edition.deleteLock);
  pushUnique(props.edition.registrationModeLock);
  return list;
});

const hasAdvisories = computed(() => advisories.value.length > 0);

const hasQualifiers = computed(
  () =>
    props.edition.defaultQualifiersPerGroup !== null &&
    props.edition.defaultQualifiersPerGroup !== undefined,
);

const showFormatSection = computed(() => {
  if (props.mode === "card") return true;
  return Boolean(
    props.edition.winPoints !== undefined ||
      props.edition.lossPoints !== undefined ||
      props.edition.groupRoundType ||
      hasQualifiers.value,
  );
});

const qualifiersLabel = computed(() =>
  props.edition.format === "SINGLE_GROUP_KNOCKOUT"
    ? "تعداد کل صعودکننده‌ها:"
    : "صعودکننده هر گروه:",
);

const playerLimitText = computed(() => {
  const min = props.edition.minPlayersPerTeam;
  const max = props.edition.maxPlayersPerTeam;
  if (min && max) return `${min} تا ${max} بازیکن`;
  if (min) return `حداقل ${min} بازیکن`;
  if (max) return `حداکثر ${max} بازیکن`;
  return "حداقل ۱ (بدون سقف)";
});

const capacityText = computed(() =>
  props.edition.isFull
    ? "تکمیل شده"
    : `${props.edition.remainingSlots ?? 0} جای خالی`,
);

const hasDescription = computed(() => Boolean(props.edition.description));

const dotClass = (severity: LeagueEditionAdvisory["severity"]) => {
  if (severity === "BLOCKER") return "bg-red-500";
  if (severity === "WARNING") return "bg-amber-500";
  return "bg-sky-500";
};
</script>

<template>
  <DropdownMenu dir="rtl">
    <DropdownMenuTrigger as-child>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        class="size-8 cursor-pointer rounded-full"
        aria-label="جزئیات بیشتر و هشدارها"
      >
        <svg
          v-if="hasAdvisories"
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

    <DropdownMenuContent
      align="end"
      dir="rtl"
      class="flex min-w-72 max-w-84 flex-col gap-3 rounded-2xl p-3 text-[11px]"
    >
      <!-- Section 1: Warnings & Locks -->
      <template v-if="hasAdvisories">
        <div class="flex flex-col gap-2.5">
          <div class="px-1 text-[10px] font-bold text-muted-foreground">
            هشدارها و محدودیت‌ها
          </div>
          <div class="flex flex-col gap-2">
            <DropdownMenuItem
              v-for="(adv, i) in advisories"
              :key="`${adv.code}-${i}`"
              class="pointer-events-none flex items-start gap-2 rounded-lg px-1 py-1 text-[11px] leading-5 focus:bg-transparent"
            >
              <span
                class="mt-1.5 size-2 shrink-0 rounded-full"
                :class="dotClass(adv.severity)"
                aria-hidden="true"
              />
              <span class="text-foreground">{{ adv.message }}</span>
            </DropdownMenuItem>
          </div>
        </div>

        <DropdownMenuSeparator class="my-0" />
      </template>

      <!-- Section 2: Competition Format -->
      <template v-if="showFormatSection">
        <div class="flex flex-col gap-2.5 px-1">
          <div class="text-[10px] font-bold text-muted-foreground">
            ساختار مسابقات
          </div>

          <div
            v-if="mode === 'card'"
            class="flex items-center justify-between gap-4"
          >
            <span class="text-muted-foreground">ساختار:</span>
            <span class="font-medium text-foreground">
              {{ formatLabel || "تعیین نشده" }}
            </span>
          </div>

          <div class="flex items-center justify-between gap-4">
            <span class="text-muted-foreground">امتیاز برد:</span>
            <span class="font-medium text-foreground">
              {{ edition.winPoints }}
            </span>
          </div>

          <div class="flex items-center justify-between gap-4">
            <span class="text-muted-foreground">امتیاز باخت:</span>
            <span class="font-medium text-foreground">
              {{ edition.lossPoints }}
            </span>
          </div>

          <div
            v-if="edition.groupRoundType"
            class="flex items-center justify-between gap-4"
          >
            <span class="text-muted-foreground">نوع دور گروهی:</span>
            <span class="font-medium text-foreground">
              {{ groupRoundTypeLabel || edition.groupRoundType }}
            </span>
          </div>

          <div
            v-if="hasQualifiers"
            class="flex items-center justify-between gap-4"
          >
            <span class="text-muted-foreground">{{ qualifiersLabel }}</span>
            <span class="font-medium text-foreground">
              {{ edition.defaultQualifiersPerGroup }} تیم
            </span>
          </div>
        </div>

        <DropdownMenuSeparator class="my-0" />
      </template>

      <!-- Section 3: Registration & Rules -->
      <div class="flex flex-col gap-2.5 px-1">
        <div class="text-[10px] font-bold text-muted-foreground">
          ثبت‌نام و قوانین
        </div>

        <div class="flex items-center justify-between gap-4">
          <span class="text-muted-foreground">نحوه ثبت‌نام:</span>
          <span
            :class="
              edition.registrationMode === 'APPROVAL_REQUIRED'
                ? 'font-medium text-amber-700 dark:text-amber-300'
                : 'font-medium text-foreground'
            "
          >
            {{
              edition.registrationMode === "APPROVAL_REQUIRED"
                ? "نیازمند تایید"
                : "ثبت‌نام آزاد"
            }}
          </span>
        </div>

        <div class="flex items-center justify-between gap-4">
          <span class="text-muted-foreground">
            {{ edition.minBirthDate ? "حداقل تاریخ تولد:" : "محدودیت سنی:" }}
          </span>
          <span class="font-medium text-foreground">
            {{ edition.minBirthDate ?? "بدون محدودیت سنی" }}
          </span>
        </div>

        <div class="flex items-center justify-between gap-4">
          <span class="text-muted-foreground">تعداد بازیکن مجاز:</span>
          <span class="font-medium text-foreground">
            {{ playerLimitText }}
          </span>
        </div>

        <div
          v-if="edition.maxTeams !== null"
          class="flex items-center justify-between gap-4"
        >
          <span class="text-muted-foreground">وضعیت ظرفیت:</span>
          <span
            :class="
              edition.isFull
                ? 'font-medium text-amber-700 dark:text-amber-300'
                : 'font-medium text-foreground'
            "
          >
            {{ capacityText }}
          </span>
        </div>

        <div
          v-if="mode === 'table' && (edition.pendingInvitesCount ?? 0) > 0"
          class="flex items-center justify-between gap-4"
        >
          <span class="text-muted-foreground">دعوت‌های معلق:</span>
          <span class="font-medium text-foreground">
            {{ edition.pendingInvitesCount }} دعوت
          </span>
        </div>
      </div>

      <!-- Section 4: Description -->
      <template v-if="hasDescription">
        <DropdownMenuSeparator class="my-0" />

        <div class="flex flex-col gap-2 px-1">
          <div class="text-[10px] font-bold text-muted-foreground">
            توضیحات
          </div>
          <p class="text-[11px] leading-5 text-foreground/90">
            {{ edition.description }}
          </p>
        </div>
      </template>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
