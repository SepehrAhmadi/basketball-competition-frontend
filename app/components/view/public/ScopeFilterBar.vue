<template>
  <div v-if="hasAnyOption">
    <div class="flex justify-end mb-1">
      <Button
        size="sm"
        variant="outline"
        class="relative bg-card shrink-0 lg:rounded-full lg:px-4"
        aria-label="فیلتر بازه مسابقات"
        @click="drawerOpen = true"
      >
        <icon-filter class="size-4" />
        فیلتر بازه
        <span
          v-if="hasActiveScope"
          class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
        />
      </Button>
    </div>

    <ViewPublicScopeFilterDrawer
      v-model:open="drawerOpen"
      :available-scopes="availableScopes"
      :model-value="modelValue"
      @apply="onApply"
    />
  </div>
</template>

<script setup lang="ts">
import type { AvailableScopes, ScopeFilterValue } from "~/store/publicProfile/state";

const props = defineProps<{
  availableScopes: AvailableScopes | null;
  modelValue: ScopeFilterValue;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: ScopeFilterValue): void;
}>();

const drawerOpen = ref(false);

const hasActiveScope = computed(
  () =>
    props.modelValue.seasonId !== null ||
    props.modelValue.ageCategoryId !== null ||
    props.modelValue.seriesId !== null ||
    props.modelValue.editionId !== null,
);

const hasAnyOption = computed(() => {
  const scopes = props.availableScopes;
  if (!scopes) return false;
  return (
    scopes.seasons.length > 0 ||
    scopes.ageCategories.length > 0 ||
    scopes.series.length > 0 ||
    scopes.editions.length > 0
  );
});

const onApply = (next: ScopeFilterValue) => {
  drawerOpen.value = false;
  emit("update:modelValue", next);
};
</script>
