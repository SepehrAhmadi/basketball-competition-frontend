<script setup lang="ts">
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import AdvisoryChip from "~/components/AdvisoryChip.vue";
import type { DropdownOption, GameStatusValue } from "~/store/dropdown/state";
import type { OrganizerGamesSummary } from "~/store/organizer/games/state";

defineProps<{
  summary: OrganizerGamesSummary;
  statuses: DropdownOption<GameStatusValue>[];
}>();

const summaryBoxClass = (status: GameStatusValue) =>
  (
    ({
      SCHEDULED:
        "border-sky-200/80 bg-sky-50/70 text-sky-700 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-300",
      LIVE: "border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-300",
      FINISHED:
        "border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/30 dark:text-emerald-300",
      CANCELED:
        "border-border/70 bg-muted/50 text-muted-foreground",
    }) as Record<GameStatusValue, string>
  )[status] ?? "border-border/70 bg-muted/50 text-muted-foreground";
</script>

<template>
  <Card
    class="gap-0 rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
  >
    <CardContent class="flex flex-col gap-2.5 p-3.5">
      <div class="grid grid-cols-2 gap-2 lg:grid-cols-4">
        <div
          v-for="s in statuses"
          :key="s.value"
          class="flex items-center justify-between gap-2 rounded-2xl border px-3 py-2"
          :class="summaryBoxClass(s.value)"
        >
          <div class="flex min-w-0 items-center gap-1.5">
            <icon-date
              v-if="s.value === 'SCHEDULED'"
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            <icon-hourglass
              v-else-if="s.value === 'LIVE'"
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            <icon-check-circle
              v-else-if="s.value === 'FINISHED'"
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            <icon-close-circle
              v-else
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            <span class="truncate text-[11.5px] font-medium">
              {{ s.label }}
            </span>
          </div>
          <span class="shrink-0 text-sm font-bold">
            {{ summary.byStatus?.[s.value] ?? 0 }}
          </span>
        </div>
      </div>

      <div
        v-if="
          (summary.resultPending ?? 0) > 0 ||
          (summary.unfinished ?? 0) > 0 ||
          (summary.issues?.length ?? 0) > 0
        "
        class="flex flex-wrap items-center gap-1.5 pt-0.5"
      >
        <Badge
          v-if="(summary.resultPending ?? 0) > 0"
          variant="outline"
          class="rounded-full border-amber-300/80 bg-amber-50/80 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200"
        >
          نتیجه ثبت‌نشده: {{ summary.resultPending }}
        </Badge>

        <Badge
          v-if="(summary.unfinished ?? 0) > 0"
          variant="outline"
          class="rounded-full border-sky-300/80 bg-sky-50/80 px-2.5 py-0.5 text-[11px] font-medium text-sky-800 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200"
        >
          ناتمام: {{ summary.unfinished }}
        </Badge>

        <AdvisoryChip
          v-for="(issue, i) in summary.issues ?? []"
          :key="`${issue.code}-${i}`"
          :advisory="issue"
        />
      </div>
    </CardContent>
  </Card>
</template>
