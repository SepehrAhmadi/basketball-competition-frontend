<script setup lang="ts">
import { computed, type Component } from "vue";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import IconCheckCircle from "~/components/icon/checkCircle.vue";
import IconCheckShield from "~/components/icon/check-shield.vue";
import IconCloseCircle from "~/components/icon/closeCircle.vue";
import IconDate from "~/components/icon/date.vue";
import IconHourglass from "~/components/icon/hourglass.vue";
import IconLayer from "~/components/icon/layer.vue";
import IconPieChart from "~/components/icon/pie-chart.vue";
import IconSync from "~/components/icon/sync.vue";
import type {
  LeagueEditionStatus,
  OrganizerLeagueEditionItem,
} from "~/store/organizer/leagues/state";

const props = withDefaults(
  defineProps<{
    league: OrganizerLeagueEditionItem;
    format: string | null;
    isGroupedFormat: boolean;
    formatLabel: string;
    roundTypeLabel: string;
    qualifiersLabel: string;
    defaultQualifiers: number | null;
    minBirthDate: string | null;
    statusLabel?: string;
  }>(),
  {
    statusLabel: "",
  },
);

const resolvedStatusLabel = computed(() => {
  if (props.statusLabel) return props.statusLabel;
  switch (props.league.status) {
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

interface InfoItem {
  key: string;
  icon: Component;
  text: string;
}

const items = computed<InfoItem[]>(() => {
  const l = props.league;
  const list: InfoItem[] = [
    {
      key: "season",
      icon: IconLayer,
      text: `${l.season?.name ?? "—"} · ${l.ageCategory?.name ?? "—"}`,
    },
    {
      key: "start",
      icon: IconDate,
      text: `شروع: ${l.startDate ?? "—"}`,
    },
    {
      key: "end",
      icon: IconDate,
      text: `پایان: ${l.endDate ?? "—"}`,
    },
    {
      key: "roster",
      icon: IconHourglass,
      text: `مهلت ترکیب: ${l.rosterDeadline ?? "—"}`,
    },
    {
      key: "birth",
      icon: IconDate,
      text: props.minBirthDate
        ? `حداقل تولد: ${props.minBirthDate}`
        : "بدون محدودیت سنی",
    },
  ];

  if (props.format) {
    list.push(
      {
        key: "format",
        icon: IconPieChart,
        text: `ساختار: ${props.formatLabel}`,
      },
      {
        key: "win",
        icon: IconCheckCircle,
        text: `امتیاز برد: ${l.winPoints ?? "—"}`,
      },
      {
        key: "loss",
        icon: IconCloseCircle,
        text: `امتیاز باخت: ${l.lossPoints ?? "—"}`,
      },
    );
    if (props.isGroupedFormat) {
      list.push(
        {
          key: "round",
          icon: IconSync,
          text: `دور: ${props.roundTypeLabel}`,
        },
        {
          key: "qualifiers",
          icon: IconCheckShield,
          text: `${props.qualifiersLabel}: ${props.defaultQualifiers ?? "—"}`,
        },
      );
    }
  }
  return list;
});
</script>

<template>
  <Card
    class="h-full gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
  >
    <CardContent class="flex h-full flex-col gap-2.5 p-3.5">
      <!-- Header -->
      <div class="flex items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-1.5 text-foreground">
          <icon-cup
            class="size-4.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <h2 class="truncate text-sm font-bold">
            {{ league.series?.name ?? "—" }}
          </h2>
        </div>

        <div class="flex shrink-0 items-center gap-1.5">
          <Badge
            v-if="!format"
            variant="secondary"
            class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
          >
            ساختار تعیین نشده
          </Badge>
          <Badge
            variant="secondary"
            :class="statusBadgeClass(league.status)"
          >
            {{ resolvedStatusLabel }}
          </Badge>
        </div>
      </div>

      <!-- Compact Info Tiles -->
      <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        <div
          v-for="item in items"
          :key="item.key"
          class="flex min-w-0 items-center gap-1.5 rounded-xl border border-border/60 bg-muted/40 px-2.5 py-1.5 text-[11px] text-foreground/85"
          :title="item.text"
        >
          <component
            :is="item.icon"
            class="size-3.5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <span class="truncate">{{ item.text }}</span>
        </div>
      </div>
    </CardContent>
  </Card>
</template>
