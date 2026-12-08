<template>
    <div class="relative min-h-screen">
        <!-- mellow ambient top glow that fades smoothly into page background -->
        <div
            aria-hidden="true"
            class="app-ambient-backdrop pointer-events-none absolute inset-x-0 top-0 z-0 h-56"
        />

        <AppHeader :scrolled="scrolled" />

        <div class="relative z-10 pb-28!">
            <slot />
        </div>
        <BottomNav />
    </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppHeader from "@/components/layout/AppHeader.vue";
import BottomNav from "@/components/layout/BottomNav.vue";

const scrollY = ref(0);
let ticking = false;

const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
        scrollY.value = window.scrollY;
        ticking = false;
    });
};

const scrolled = computed(() => scrollY.value > 12);

onMounted(() => {
    scrollY.value = window.scrollY;
    window.addEventListener("scroll", onScroll, { passive: true });
});

onBeforeUnmount(() => {
    window.removeEventListener("scroll", onScroll);
});
</script>
