<template>
  <div :class="cn('flex flex-col', props.class)">
    <slot />

    <div
      ref="sentinelRef"
      class="flex justify-center items-center py-3 min-h-8"
      aria-live="polite"
    >
      <div
        v-if="loading"
        class="flex items-center gap-2 text-[12px] text-gray-500 dark:text-gray-400"
      >
        <Spinner class="size-4" />
        <span>{{ loadingText }}</span>
      </div>

      <div
        v-else-if="!hasMore && showEndMessage && endText"
        class="text-[11px] text-gray-400 dark:text-gray-500"
      >
        {{ endText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const props = withDefaults(
  defineProps<{
    hasMore: boolean;
    loading?: boolean;
    disabled?: boolean;
    rootMargin?: string;
    loadingText?: string;
    endText?: string;
    showEndMessage?: boolean;
    class?: HTMLAttributes["class"];
  }>(),
  {
    loading: false,
    disabled: false,
    rootMargin: "160px",
    loadingText: "در حال بارگذاری...",
    endText: "",
    showEndMessage: false,
  },
);

const emit = defineEmits<{
  (e: "load-more"): void;
}>();

const sentinelRef = ref<HTMLElement | null>(null);
let observer: IntersectionObserver | null = null;

const triggerLoad = () => {
  if (props.disabled || props.loading || !props.hasMore) return;
  emit("load-more");
};

const setupObserver = () => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (typeof IntersectionObserver === "undefined" || !sentinelRef.value) return;

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        triggerLoad();
      }
    },
    { rootMargin: props.rootMargin },
  );

  observer.observe(sentinelRef.value);
};

onMounted(() => {
  setupObserver();
});

watch(
  () => [props.hasMore, props.loading, props.disabled],
  async ([hasMore, loading, disabled]) => {
    if (!hasMore || loading || disabled) return;
    await nextTick();
    const el = sentinelRef.value;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top <= window.innerHeight + 160) {
      triggerLoad();
    }
  },
);

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});
</script>
