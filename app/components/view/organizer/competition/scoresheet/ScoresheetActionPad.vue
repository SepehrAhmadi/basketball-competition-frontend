<script setup lang="ts">
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { GameEventTypeOption } from "~/store/dropdown/state";
import type { ScoresheetRecentEvent } from "~/store/organizer/scoresheet/state";

const props = withDefaults(
  defineProps<{
    selectedPlayer: {
      leagueTeamMemberId: number;
      jerseyNumber: number | null;
      fullName: string;
      teamName: string;
    } | null;
    eventTypes?: GameEventTypeOption[];
    recentEvents: ScoresheetRecentEvent[];
    editable: boolean;
    mutating: boolean;
    reloadingEvents?: boolean;
  }>(),
  {
    eventTypes: () => [],
    reloadingEvents: false,
  },
);

const emit = defineEmits<{
  (e: "record", eventType: string): void;
  (e: "delete-event", eventId: number): void;
  (e: "reload-events"): void;
}>();

const btnDisabled = computed(
  () => !props.editable || !props.selectedPlayer || props.mutating,
);

const GROUP_LAYOUT: { key: string; title: string; colsClass: string }[] = [
  { key: "SCORING", title: "امتیاز و شوت‌ها", colsClass: "grid-cols-3" },
  { key: "REBOUND", title: "ریباند", colsClass: "grid-cols-2" },
  { key: "PLAYMAKING", title: "پاس و دفاع", colsClass: "grid-cols-3" },
  { key: "NEGATIVE", title: "خطا و از دست دادن توپ", colsClass: "grid-cols-2" },
];

const safeEventTypes = computed(() =>
  Array.isArray(props.eventTypes) ? props.eventTypes : [],
);

const groupedActions = computed(() => {
  const actionItems = safeEventTypes.value.filter((e) => e.isAction);
  return GROUP_LAYOUT.map((g) => ({
    ...g,
    items: actionItems.filter((item) => item.group === g.key),
  })).filter((g) => g.items.length > 0);
});

const labelMap = computed(() => {
  const map: Record<string, string> = {};
  for (const item of safeEventTypes.value) {
    map[item.value] = item.label;
  }
  return map;
});

const eventLabel = (t: string) => labelMap.value[t] ?? t;
</script>

<template>
  <div class="flex h-full min-h-0 flex-col gap-3">
    <!-- Action Pad Card -->
    <div
      class="shrink-0 rounded-3xl border border-border/70 bg-card p-2.5 shadow-xs!"
    >
      <!-- Active Player Bar -->
      <div
        class="mb-2 flex items-center justify-between gap-2 rounded-2xl border border-border/60 bg-muted/40 px-2.5 py-1.5"
      >
        <span
          class="inline-flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground"
        >
          <icon-user class="size-3.5" aria-hidden="true" />
          <span>بازیکن فعال:</span>
        </span>
        <span
          v-if="selectedPlayer"
          class="truncate text-xs font-bold text-foreground"
        >
          {{ selectedPlayer.jerseyNumber ?? "—" }} ·
          {{ selectedPlayer.fullName }}
          <span class="font-normal text-muted-foreground">
            ({{ selectedPlayer.teamName }})
          </span>
        </span>
        <span v-else class="text-xs text-muted-foreground">
          یک بازیکن را انتخاب کنید
        </span>
      </div>

      <!-- Empty / Retry Event Types -->
      <div
        v-if="groupedActions.length === 0"
        class="flex flex-col items-center gap-2 py-5 text-center"
      >
        <p class="text-[11.5px] text-muted-foreground">
          لیست رویدادها دریافت نشد.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="reloadingEvents"
          class="h-8 cursor-pointer gap-1.5 rounded-full px-3.5 text-xs"
          @click="emit('reload-events')"
        >
          <Spinner v-if="reloadingEvents" class="size-3.5" />
          <icon-refresh v-else class="size-3.5" aria-hidden="true" />
          <span>دریافت مجدد</span>
        </Button>
      </div>

      <!-- Grouped Touch-Friendly Event Buttons -->
      <div v-else class="flex flex-col gap-1.5">
        <div v-for="section in groupedActions" :key="section.key">
          <div class="mb-1 text-[10px] font-medium text-muted-foreground">
            {{ section.title }}
          </div>
          <div class="grid gap-1.5" :class="section.colsClass">
            <Button
              v-for="item in section.items"
              :key="item.value"
              type="button"
              variant="outline"
              :disabled="btnDisabled"
              class="h-7 cursor-pointer rounded-lg border-border/70 bg-muted/40 px-1.5 text-[11px] font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              @click="emit('record', item.value)"
            >
              <span class="truncate">{{ item.label }}</span>
            </Button>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Events Mini-Log -->
    <div
      class="flex min-h-0 flex-1 flex-col rounded-3xl border border-border/70 bg-card p-3 shadow-xs!"
    >
      <div
        class="mb-2 flex shrink-0 items-center justify-between border-b border-border/60 pb-2"
      >
        <div class="flex items-center gap-1.5">
          <icon-list class="size-4 text-foreground" aria-hidden="true" />
          <span class="text-xs font-bold text-foreground">آخرین رویدادها</span>
        </div>
        <span class="text-[10.5px] text-muted-foreground">
          {{ recentEvents.length }} مورد اخیر
        </span>
      </div>

      <div
        v-if="recentEvents.length === 0"
        class="flex flex-1 items-center justify-center py-4 text-center text-[11.5px] text-muted-foreground"
      >
        هنوز رویدادی ثبت نشده است.
      </div>

      <div
        v-else
        class="tiny-scroll flex min-h-0 max-h-56 flex-1 flex-col gap-1.5 overflow-y-auto pl-1 lg:max-h-none"
      >
        <div
          v-for="ev in recentEvents"
          :key="ev.id"
          class="flex items-center justify-between gap-2 rounded-xl border border-border/50 bg-muted/25 px-2.5 py-1.5 text-[11px]"
        >
          <div class="min-w-0 truncate">
            <span class="ml-1.5 font-bold text-muted-foreground tabular-nums">
              {{ ev.periodLabel }}
            </span>
            <span class="font-semibold text-foreground">
              {{ ev.jerseyNumber ?? "—" }} · {{ ev.playerName }}
            </span>
            <span class="mx-1 text-muted-foreground">—</span>
            <span class="text-foreground/90">
              {{ eventLabel(ev.eventType) }}
            </span>
          </div>

          <Button
            v-if="
              editable &&
              ev.eventType !== 'SUB_IN' &&
              ev.eventType !== 'SUB_OUT'
            "
            type="button"
            variant="ghost"
            size="icon-sm"
            :disabled="mutating"
            class="size-6 shrink-0 cursor-pointer rounded-full text-muted-foreground hover:text-foreground disabled:cursor-not-allowed"
            aria-label="حذف رویداد"
            @click="emit('delete-event', ev.id)"
          >
            <icon-close class="size-3" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tiny-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.45) transparent;
}
.tiny-scroll::-webkit-scrollbar {
  width: 3px;
}
.tiny-scroll::-webkit-scrollbar-track {
  background: transparent;
}
.tiny-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 9999px;
}
</style>
