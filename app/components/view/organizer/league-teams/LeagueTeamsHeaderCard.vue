<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  LeagueEditionStatus,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";
import type { LeagueTeamAdvisory } from "~/store/organizer/league-teams/state";

export type LeagueTeamsMode = "list" | "invites" | "add";

const props = withDefaults(
  defineProps<{
    edition: OrganizerLeagueEditionItem | null;
    loading: boolean;
    teamsTotal: number;
    mode: LeagueTeamsMode;
    statusLabel?: string;
    pendingInvitesCount: number;
    canCreate: boolean;
    isSuspended: boolean;
    registerLock: LeagueTeamAdvisory | null;
    busy?: boolean;
  }>(),
  {
    statusLabel: "",
    busy: false,
  },
);

const emit = defineEmits<{
  (e: "switchMode", mode: LeagueTeamsMode): void;
}>();

const headerTitle = computed(() => {
  const suffix =
    props.mode === "add"
      ? "دعوت / افزودن تیم"
      : props.mode === "invites"
        ? "دعوت‌های ارسالی"
        : "تیم‌های لیگ";
  if (props.edition?.series?.name) {
    return `${props.edition.series.name} — ${suffix}`;
  }
  return props.mode === "add"
    ? "دعوت تیم به لیگ"
    : props.mode === "invites"
      ? "دعوت‌های ارسالی لیگ"
      : "مدیریت تیم‌های لیگ";
});

const statusBadgeVariant = (status: LeagueEditionStatus) => {
  if (status === "ACTIVE" || status === "REGISTRATION" || status === "FINISHED") {
    return "secondary" as const;
  }
  return "outline" as const;
};

const statusBadgeClass = (status: LeagueEditionStatus) => {
  switch (status) {
    case "ACTIVE":
      return "shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";
    case "REGISTRATION":
      return "shrink-0 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-300";
    case "FINISHED":
      return "shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-[10.5px] font-semibold text-foreground/80";
    default:
      return "shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-muted-foreground";
  }
};

const resolvedStatusLabel = computed(() => {
  if (props.statusLabel) return props.statusLabel;
  switch (props.edition?.status) {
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

const teamsCountLabel = computed(() => {
  if (props.edition?.maxTeams) {
    return `${props.teamsTotal} از ${props.edition.maxTeams} تیم ثبت‌شده`;
  }
  return `${props.teamsTotal} تیم ثبت‌شده`;
});

const playersLimitLabel = computed(() => {
  const min = props.edition?.minPlayersPerTeam;
  const max = props.edition?.maxPlayersPerTeam;
  if (min && max) return `${min} تا ${max} بازیکن`;
  if (min) return `حداقل ${min} بازیکن`;
  if (max) return `حداکثر ${max} بازیکن`;
  return null;
});

const isAddDisabled = computed(
  () => props.isSuspended || Boolean(props.registerLock) || props.busy,
);
</script>

<template>
  <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
    <CardContent class="flex flex-col gap-4 p-5">
      <!-- Top Context Row -->
      <div class="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div class="flex min-w-0 flex-1 items-start gap-3">
          <div
            class="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
          >
            <img
              v-if="edition?.series?.logoUrl"
              :src="edition.series.logoUrl"
              :alt="`لوگوی ${edition.series.name}`"
              class="h-full w-full object-cover"
            />
            <icon-users
              v-else
              class="size-5 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          <div v-if="loading && !edition" class="flex min-w-0 flex-1 flex-col gap-2">
            <Skeleton class="h-5 w-52 rounded-md" />
            <Skeleton class="h-3.5 w-72 max-w-full rounded-md" />
          </div>

          <div v-else class="flex min-w-0 flex-1 flex-col gap-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-base font-bold text-foreground">
                {{ headerTitle }}
              </h2>
              <Badge
                v-if="edition?.status"
                :variant="statusBadgeVariant(edition.status)"
                :class="statusBadgeClass(edition.status)"
              >
                {{ resolvedStatusLabel }}
              </Badge>
              <Badge
                v-if="edition?.isFull"
                variant="secondary"
                class="shrink-0 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              >
                تکمیل ظرفیت
              </Badge>
            </div>

            <div
              class="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11.5px] text-muted-foreground"
            >
              <span class="font-medium text-foreground/85">
                {{ teamsCountLabel }}
              </span>

              <template v-if="playersLimitLabel">
                <span class="opacity-40" aria-hidden="true">|</span>
                <span>بازیکن مجاز: {{ playersLimitLabel }}</span>
              </template>

              <template v-if="edition?.season?.name">
                <span class="opacity-40" aria-hidden="true">|</span>
                <span>فصل: {{ edition.season.name }}</span>
              </template>

              <template v-if="edition?.ageCategory?.name">
                <span class="opacity-40" aria-hidden="true">|</span>
                <span>رده سنی: {{ edition.ageCategory.name }}</span>
              </template>

              <template v-if="edition?.rosterDeadline">
                <span class="opacity-40" aria-hidden="true">|</span>
                <span>مهلت ثبت ترکیب: {{ edition.rosterDeadline }}</span>
              </template>

              <template v-if="edition">
                <span class="opacity-40" aria-hidden="true">|</span>
                <span>
                  محدودیت سنی: {{ edition.minBirthDate ?? "بدون محدودیت سنی" }}
                </span>
              </template>
            </div>
          </div>
        </div>

        <Button
          as-child
          variant="outline"
          size="sm"
          class="h-9 shrink-0 self-start rounded-full px-4 text-xs"
        >
          <NuxtLink to="/panel/organizer/leagues">
            <icon-arrow-right class="size-3.5" aria-hidden="true" />
            <span>بازگشت به دوره‌های لیگ</span>
          </NuxtLink>
        </Button>
      </div>

      <!-- Mode Switcher & Primary CTA Toolbar -->
      <div
        class="flex flex-wrap items-center justify-between gap-2.5 border-t border-border/60 pt-3.5"
      >
        <template v-if="mode !== 'add'">
          <div
            class="inline-flex flex-wrap items-center gap-1 rounded-full border border-border/80 bg-muted p-1"
            role="tablist"
            aria-label="بخش‌های مدیریت تیم"
          >
            <button
              type="button"
              role="tab"
              :aria-selected="mode === 'list'"
              class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs transition-all"
              :class="
                mode === 'list'
                  ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
                  : 'font-medium text-foreground/70 hover:bg-background/70 hover:text-foreground'
              "
              @click="emit('switchMode', 'list')"
            >
              <icon-users class="size-3.5" aria-hidden="true" />
              <span>تیم‌های لیگ</span>
              <span
                v-if="teamsTotal > 0"
                class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none transition-colors"
                :class="
                  mode === 'list'
                    ? 'bg-white/20 text-primary-foreground'
                    : 'bg-background text-foreground/80'
                "
              >
                {{ teamsTotal }}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              :aria-selected="mode === 'invites'"
              class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs transition-all"
              :class="
                mode === 'invites'
                  ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
                  : 'font-medium text-foreground/70 hover:bg-background/70 hover:text-foreground'
              "
              @click="emit('switchMode', 'invites')"
            >
              <icon-inbox class="size-3.5" aria-hidden="true" />
              <span>دعوت‌های ارسالی</span>
              <span
                v-if="pendingInvitesCount > 0"
                class="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white"
              >
                {{ pendingInvitesCount }}
              </span>
            </button>
          </div>

          <template v-if="canCreate">
            <Tooltip v-if="registerLock">
              <TooltipTrigger as-child>
                <span class="inline-flex">
                  <Button
                    type="button"
                    size="sm"
                    disabled
                    class="h-9 gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white opacity-60"
                  >
                    <icon-plus class="size-4" aria-hidden="true" />
                    <span>دعوت / افزودن تیم</span>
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
              size="sm"
              :disabled="isAddDisabled"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="emit('switchMode', 'add')"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>دعوت / افزودن تیم</span>
            </Button>
          </template>
        </template>

        <template v-else>
          <p class="text-xs text-muted-foreground">
            تیم‌های واجد شرایط را جستجو کرده و دعوت‌نامه ارسال کنید یا تیم‌های تحت مدیریت خود را مستقیم اضافه کنید.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="busy"
            class="h-9 cursor-pointer gap-1.5 rounded-full px-4 text-xs"
            @click="emit('switchMode', 'list')"
          >
            <icon-arrow-right class="size-3.5" aria-hidden="true" />
            <span>بازگشت به لیست تیم‌ها</span>
          </Button>
        </template>
      </div>
    </CardContent>
  </Card>
</template>
