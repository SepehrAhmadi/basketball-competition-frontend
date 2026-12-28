<template>
  <div>
    <div class="flex justify-between items-center gap-2 mb-3">
      <div class="flex items-center gap-2 text-gray-600 dark:text-gray-200">
        <icon-date class="size-3.75" />
        <div class="text-[11px] font-medium">زمان‌بندی و نتایج</div>
      </div>

      <Button
        size="sm"
        variant="outline"
        class="relative bg-card"
        aria-label="فیلتر زمان‌بندی"
        @click="emit('openFilter')"
      >
        <icon-filter class="size-4" />
        فیلتر
        <span
          v-if="hasActiveFilter"
          class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
        />
      </Button>
    </div>

    <Tabs
      :model-value="activeTab"
      dir="rtl"
      class="w-full"
      @update:model-value="emit('update:activeTab', $event as ScheduleTab)"
    >
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="upcoming"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-date class="size-4" />
          زنده و پیش‌رو
        </TabsTrigger>
        <TabsTrigger
          value="results"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-cup class="size-4" />
          نتایج
        </TabsTrigger>
      </TabsList>

      <TabsContent value="upcoming" class="mt-3">
        <UpcomingTab :filters="filters" @clear="emit('clear')" />
      </TabsContent>

      <TabsContent value="results" class="mt-3">
        <ResultsTab :filters="filters" @clear="emit('clear')" />
      </TabsContent>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UpcomingTab from "./UpcomingTab.vue";
import ResultsTab from "./ResultsTab.vue";
import type { ScheduleFilterValue } from "../FilterDrawer.vue";

type ScheduleTab = "upcoming" | "results";

defineProps<{
  activeTab: ScheduleTab;
  filters: ScheduleFilterValue;
  hasActiveFilter: boolean;
}>();

const emit = defineEmits<{
  (e: "update:activeTab", value: ScheduleTab): void;
  (e: "openFilter"): void;
  (e: "clear"): void;
}>();
</script>
