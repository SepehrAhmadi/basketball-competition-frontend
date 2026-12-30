<script setup lang="ts">
import type { CompetitionView } from "~/composables/organizer/competition/types";

withDefaults(
  defineProps<{
    modelValue: CompetitionView;
    canGroups?: boolean;
    canGames?: boolean;
    canBrackets?: boolean;
  }>(),
  {
    canGroups: true,
    canGames: true,
    canBrackets: false,
  },
);

const emit = defineEmits<{
  (e: "update:modelValue", value: CompetitionView): void;
}>();
</script>

<template>
  <div
    class="flex w-full items-center gap-1 rounded-full border border-border/80 bg-white p-1 shadow-xs dark:bg-card"
    role="tablist"
    aria-label="نمای مدیریت مسابقات"
  >
    <button
      v-if="canGroups"
      type="button"
      role="tab"
      :aria-selected="modelValue === 'groups'"
      class="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-xs whitespace-nowrap transition-all"
      :class="
        modelValue === 'groups'
          ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
          : 'font-medium text-foreground/70 hover:bg-muted/70 hover:text-foreground'
      "
      @click="emit('update:modelValue', 'groups')"
    >
      <icon-layer class="size-3.5 shrink-0" aria-hidden="true" />
      <span>گروه‌ها</span>
    </button>

    <button
      v-if="canGames"
      type="button"
      role="tab"
      :aria-selected="modelValue === 'games'"
      class="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-xs whitespace-nowrap transition-all"
      :class="
        modelValue === 'games'
          ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
          : 'font-medium text-foreground/70 hover:bg-muted/70 hover:text-foreground'
      "
      @click="emit('update:modelValue', 'games')"
    >
      <icon-cup class="size-3.5 shrink-0" aria-hidden="true" />
      <span>بازی‌ها</span>
    </button>

    <button
      v-if="canBrackets"
      type="button"
      role="tab"
      :aria-selected="modelValue === 'bracket'"
      class="inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-xs whitespace-nowrap transition-all"
      :class="
        modelValue === 'bracket'
          ? 'bg-primary font-semibold text-primary-foreground shadow-sm'
          : 'font-medium text-foreground/70 hover:bg-muted/70 hover:text-foreground'
      "
      @click="emit('update:modelValue', 'bracket')"
    >
      <icon-row-chart class="size-3.5 shrink-0" aria-hidden="true" />
      <span>براکت</span>
    </button>
  </div>
</template>
