<template>
  <section class="mb-5">
    <div
      class="flex justify-between items-center gap-2 mb-2 px-3! text-gray-600 dark:text-gray-200"
    >
      <div class="flex items-center gap-2">
        <span
          class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
          aria-hidden="true"
        />
        <div class="text-[11px] font-medium">در حال برگزاری</div>
      </div>

      <NuxtLink
        to="/schedule"
        class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
        aria-label="مشاهده همه بازی‌های زنده"
      >
        <span>مشاهده همه</span>
        <icon-arrow-left class="size-3.5" />
      </NuxtLink>
    </div>

    <Swiper
      dir="rtl"
      :slides-per-view="games.length > 1 ? 1.12 : 1"
      :space-between="10"
      :centered-slides="games.length > 1"
      :grab-cursor="true"
      :class="games.length > 1 ? 'items-stretch' : 'items-stretch px-3!'"
    >
      <SwiperSlide
        v-for="game in games"
        :key="`home-live-${game.id}`"
        class="h-auto!"
      >
        <ViewHomeMinimalGameCard :game="game" />
      </SwiperSlide>
    </Swiper>
  </section>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import type { MinimalGameItem } from "~/store/home/state";

defineProps<{
  games: MinimalGameItem[];
}>();
</script>
