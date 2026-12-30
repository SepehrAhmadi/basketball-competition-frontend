<script setup lang="ts">
import { computed, type Component } from "vue";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import IconBox from "~/components/icon/box.vue";
import IconCheckCircle from "~/components/icon/checkCircle.vue";
import IconCup from "~/components/icon/cup.vue";
import IconLayer from "~/components/icon/layer.vue";
import IconUsers from "~/components/icon/users.vue";
import type { CompetitionAdvisory } from "~/store/organizer/groups/state";

const props = defineProps<{
  canGroups: boolean;
  isGroupedFormat: boolean;
  teamsCount: number;
  groupCount: number;
  assignedCount: number;
  unassignedCount: number;
  totalQualifiers: number | string;
  groupLock: CompetitionAdvisory | null;
  groupIssues: CompetitionAdvisory[];
}>();

interface StatItem {
  key: string;
  icon: Component;
  label: string;
  value: number | string;
}

const stats = computed<StatItem[]>(() => {
  const list: StatItem[] = [
    {
      key: "teams",
      icon: IconUsers,
      label: "تیم‌های ثبت‌نام‌شده",
      value: props.teamsCount ?? 0,
    },
  ];
  if (props.isGroupedFormat && props.canGroups) {
    list.push(
      {
        key: "groups",
        icon: IconLayer,
        label: "تعداد گروه‌ها",
        value: props.groupCount,
      },
      {
        key: "assigned",
        icon: IconCheckCircle,
        label: "دارای گروه",
        value: props.assignedCount,
      },
      {
        key: "unassigned",
        icon: IconBox,
        label: "بدون گروه",
        value: props.unassignedCount,
      },
      {
        key: "qualifiers",
        icon: IconCup,
        label: "مجموع صعودکننده‌ها",
        value: props.totalQualifiers,
      },
    );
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
      <div class="flex items-center gap-1.5 text-foreground">
        <icon-chart
          class="size-4.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <h2 class="truncate text-sm font-bold">وضعیت لیگ</h2>
      </div>

      <!-- Group Lock Alert -->
      <Alert
        v-if="canGroups && groupLock"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 px-3 py-2 text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
      >
        <AlertDescription class="text-[11px] leading-5">
          {{ groupLock.message }}
        </AlertDescription>
      </Alert>

      <!-- Compact Stats Tiles (2 per row, odd last item spans full width) -->
      <div class="grid grid-cols-2 gap-1.5">
        <div
          v-for="stat in stats"
          :key="stat.key"
          class="flex min-w-0 items-center justify-between gap-1.5 rounded-xl border border-border/60 bg-muted/40 px-2.5 py-1.5 last:odd:col-span-2"
        >
          <div class="flex min-w-0 items-center gap-1.5">
            <component
              :is="stat.icon"
              class="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span class="truncate text-[10.5px] text-muted-foreground">
              {{ stat.label }}
            </span>
          </div>
          <span class="shrink-0 text-xs font-bold text-foreground">
            {{ stat.value }}
          </span>
        </div>
      </div>

      <!-- Issues Chips -->
      <div
        v-if="canGroups && groupIssues.length"
        class="flex flex-wrap gap-1.5 pt-0.5"
      >
        <AdvisoryChip
          v-for="(issue, i) in groupIssues"
          :key="`${issue.code}-${i}`"
          :advisory="issue"
        />
      </div>

      <!-- Footer Action -->
      <div
        v-if="$slots['footer-action']"
        class="mt-auto flex items-center justify-end border-t border-border/60 pt-2.5"
      >
        <slot name="footer-action" />
      </div>
    </CardContent>
  </Card>
</template>
