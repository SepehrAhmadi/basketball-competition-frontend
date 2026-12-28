<template>
  <div>
    <!-- Section 1: Open-for-registration slider (hidden completely if empty) -->
    <section v-show="showRegistrationSection" class="mb-5">
      <div
        class="flex justify-between items-center gap-2 mb-2 px-3! text-gray-600 dark:text-gray-200"
      >
        <div class="flex items-center gap-2">
          <icon-cup class="size-3.75" />
          <div class="text-[11px] font-medium">در حال ثبت‌نام</div>
          <span
            class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
            aria-hidden="true"
          />
        </div>
      </div>

      <LeagueSlider
        ref="sliderRef"
        @register="emit('register', $event)"
      />
    </section>

    <!-- Section 2: All active league series (latest season status) -->
    <section>
      <div class="flex justify-between items-center gap-2 mb-4 px-3!">
        <div class="flex items-center gap-2 min-w-0 text-gray-600 dark:text-gray-300">
          <icon-cup class="size-3.75 shrink-0" />
          <div class="text-[11px] font-medium truncate">لیگ‌ها</div>
          <span
            v-if="seriesLatestSeason?.name"
            class="text-[9px] rounded-full px-2 py-0.5 shrink-0 bg-card border border-border/70 text-gray-600 dark:text-gray-300"
          >
            {{ seriesLatestSeason.name }}
          </span>
        </div>
        <Button
          size="sm"
          variant="outline"
          class="relative bg-card"
          aria-label="فیلتر لیگ‌ها"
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

      <SeriesList
        ref="seriesListRef"
        :filters="filters"
        @clear="emit('clear')"
      />
    </section>
  </div>
</template>

<script setup lang="ts">
import LeagueSlider from "./LeagueSlider.vue";
import SeriesList from "./SeriesList.vue";
import type { SeriesFilterValue } from "../FilterDrawer.vue";
import type { RegisterTriggerPayload } from "../LeagueCard.vue";

defineProps<{
  showRegistrationSection: boolean;
  seriesLatestSeason: { name?: string } | null | undefined;
  filters: SeriesFilterValue;
  hasActiveFilter: boolean;
}>();

const emit = defineEmits<{
  (e: "register", payload: RegisterTriggerPayload): void;
  (e: "openFilter"): void;
  (e: "clear"): void;
}>();

const sliderRef = ref<{ reload: () => void } | null>(null);
const seriesListRef = ref<{ reload: () => void } | null>(null);

defineExpose({
  reload: () => {
    sliderRef.value?.reload();
    seriesListRef.value?.reload();
  },
});
</script>
