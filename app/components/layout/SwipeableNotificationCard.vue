<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

const props = withDefaults(
  defineProps<{
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  },
);

const emit = defineEmits<{
  dismiss: [];
}>();

const containerRef = ref<HTMLElement | null>(null);
const offsetX = ref(0);
const isAnimating = ref(false);
const isDismissing = ref(false);

let activePointerId: number | null = null;
let startX = 0;
let startY = 0;
let startTime = 0;
let cardWidth = 320;
let axisLock: "x" | "y" | null = null;
let suppressNextClick = false;
let dismissTimer: ReturnType<typeof setTimeout> | null = null;

const threshold = computed(() => Math.min(110, cardWidth * 0.32));

const swipeProgress = computed(() =>
  Math.min(1, Math.abs(offsetX.value) / Math.max(1, threshold.value)),
);

const passedThreshold = computed(
  () => Math.abs(offsetX.value) >= threshold.value,
);

const cardOpacity = computed(() => {
  if (isDismissing.value) return 0;
  return Math.max(0.35, 1 - swipeProgress.value * 0.45);
});

const onPointerDown = (e: PointerEvent) => {
  if (props.disabled || isDismissing.value) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;

  const target = e.target as HTMLElement | null;
  if (target?.closest("[data-no-swipe]")) return;

  activePointerId = e.pointerId;
  startX = e.clientX;
  startY = e.clientY;
  startTime = Date.now();
  cardWidth = containerRef.value?.offsetWidth || 320;
  axisLock = null;
  isAnimating.value = false;
  suppressNextClick = false;
};

const onPointerMove = (e: PointerEvent) => {
  if (activePointerId !== e.pointerId || isDismissing.value) return;

  const dx = e.clientX - startX;
  const dy = e.clientY - startY;

  if (axisLock === null) {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      axisLock = "y";
      activePointerId = null;
      return;
    }
    axisLock = "x";
    suppressNextClick = true;
    try {
      (e.currentTarget as HTMLElement)?.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture is unavailable
    }
  }

  if (axisLock === "x") {
    offsetX.value = dx;
  }
};

const finishGesture = (e: PointerEvent, canceled: boolean) => {
  if (activePointerId !== e.pointerId) return;

  const currentAxis = axisLock;
  activePointerId = null;
  axisLock = null;

  try {
    const el = e.currentTarget as HTMLElement;
    if (el?.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }
  } catch {
    // ignore
  }

  if (currentAxis !== "x") return;

  const elapsed = Math.max(1, Date.now() - startTime);
  const velocity = Math.abs(offsetX.value) / elapsed;
  const shouldDismiss =
    !canceled &&
    (Math.abs(offsetX.value) >= threshold.value ||
      (Math.abs(offsetX.value) > 45 && velocity > 0.45));

  isAnimating.value = true;

  if (shouldDismiss) {
    isDismissing.value = true;
    offsetX.value = offsetX.value > 0 ? cardWidth + 48 : -(cardWidth + 48);
    dismissTimer = setTimeout(() => {
      emit("dismiss");
    }, 180);
  } else {
    offsetX.value = 0;
  }
};

const onPointerUp = (e: PointerEvent) => finishGesture(e, false);
const onPointerCancel = (e: PointerEvent) => finishGesture(e, true);

const onClickCapture = (e: MouseEvent) => {
  if (suppressNextClick) {
    e.preventDefault();
    e.stopPropagation();
    suppressNextClick = false;
  }
};

onBeforeUnmount(() => {
  if (dismissTimer) {
    clearTimeout(dismissTimer);
    dismissTimer = null;
  }
});
</script>

<template>
  <div ref="containerRef" class="relative overflow-hidden rounded-xl select-none">
    <!-- Swipe reveal backdrop -->
    <div
      v-if="offsetX !== 0"
      dir="ltr"
      aria-hidden="true"
      class="absolute inset-0 flex items-center px-4 rounded-xl border transition-colors"
      :class="[
        offsetX > 0 ? 'justify-start' : 'justify-end',
        passedThreshold
          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
          : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600/80 dark:text-emerald-400/80',
      ]"
      :style="{ opacity: Math.max(0.25, swipeProgress) }"
    >
      <div
        dir="rtl"
        class="flex items-center gap-1.5 text-[11px] font-semibold transition-transform duration-150"
        :class="passedThreshold ? 'scale-105' : 'scale-95'"
      >
        <icon-check-circle class="size-4 shrink-0" />
        <span>خوانده شد</span>
      </div>
    </div>

    <!-- Foreground card -->
    <div
      class="relative z-10 touch-pan-y"
      :class="isAnimating ? 'transition-all duration-200 ease-out' : ''"
      :style="{
        transform: `translate3d(${offsetX}px, 0, 0)`,
        opacity: cardOpacity,
      }"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @click.capture="onClickCapture"
    >
      <slot />
    </div>
  </div>
</template>
