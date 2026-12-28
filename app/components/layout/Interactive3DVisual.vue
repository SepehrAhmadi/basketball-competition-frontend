<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { cn } from "~/lib/utils";

const props = withDefaults(
  defineProps<{
    src: string;
    alt: string;
    maxTilt?: number;
    scale?: number;
    perspective?: number;
    class?: string;
    imgClass?: string;
  }>(),
  {
    maxTilt: 7,
    scale: 1.03,
    perspective: 1100,
    class: "",
    imgClass: "",
  },
);

const containerRef = ref<HTMLElement | null>(null);
const rotateX = ref(0);
const rotateY = ref(0);
const isHovering = ref(false);
let rafId: number | null = null;

const onMouseMove = (event: MouseEvent) => {
  const el = containerRef.value;
  if (!el) return;

  const rect = el.getBoundingClientRect();
  const relX = (event.clientX - rect.left) / rect.width;
  const relY = (event.clientY - rect.top) / rect.height;

  // Map [0, 1] -> [-1, 1]
  const normX = (relX - 0.5) * 2;
  const normY = (relY - 0.5) * 2;

  const targetRotateY = normX * props.maxTilt;
  const targetRotateX = -normY * props.maxTilt;

  if (rafId !== null) cancelAnimationFrame(rafId);
  rafId = requestAnimationFrame(() => {
    rotateX.value = targetRotateX;
    rotateY.value = targetRotateY;
    isHovering.value = true;
    rafId = null;
  });
};

const onMouseLeave = () => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  isHovering.value = false;
  rotateX.value = 0;
  rotateY.value = 0;
};

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId);
});

const transformStyle = computed(() => {
  const s = isHovering.value ? props.scale : 1;
  return {
    transform: `perspective(${props.perspective}px) rotateX(${rotateX.value.toFixed(2)}deg) rotateY(${rotateY.value.toFixed(2)}deg) scale3d(${s}, ${s}, ${s})`,
    transition: isHovering.value
      ? "transform 120ms cubic-bezier(0.22, 1, 0.36, 1)"
      : "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
  };
});

const shadowStyle = computed(() => {
  const shiftX = -rotateY.value * 1.1;
  const shiftY = rotateX.value * 1.1 + 18;
  return {
    filter: `drop-shadow(${shiftX.toFixed(1)}px ${shiftY.toFixed(1)}px 24px rgba(0, 95, 120, 0.22))`,
    transition: isHovering.value
      ? "filter 120ms ease-out"
      : "filter 480ms ease-out",
  };
});
</script>

<template>
  <div
    ref="containerRef"
    :class="
      cn(
        'relative flex items-center justify-center select-none will-change-transform',
        props.class,
      )
    "
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
  >
    <div
      class="relative flex items-center justify-center will-change-transform"
      :style="transformStyle"
    >
      <img
        :src="props.src"
        :alt="props.alt"
        loading="lazy"
        decoding="async"
        draggable="false"
        :class="cn('max-w-full h-auto object-contain pointer-events-none', props.imgClass)"
        :style="shadowStyle"
      />
    </div>
  </div>
</template>
