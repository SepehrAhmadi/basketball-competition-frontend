<template>
  <section v-if="organizations.length > 0" class="mb-5">
    <div
      class="flex justify-between items-center gap-2 mb-2 px-3! text-gray-600 dark:text-gray-200"
    >
      <div class="flex items-center gap-2">
        <icon-building class="size-3.75" />
        <div class="text-[11px] font-medium">باشگاه‌ها و تیم‌ها</div>
      </div>

      <NuxtLink
        to="/directory"
        class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
        aria-label="مشاهده بیشتر باشگاه‌ها و تیم‌ها"
      >
        <span>مشاهده بیشتر</span>
        <icon-arrow-left class="size-3.5" />
      </NuxtLink>
    </div>

    <Swiper
      dir="rtl"
      :slides-per-view="organizations.length > 2 ? 2.3 : 1.6"
      :space-between="10"
      :grab-cursor="true"
      class="px-3!"
    >
      <SwiperSlide
        v-for="org in organizations"
        :key="`home-org-${org.id}`"
        class="h-auto!"
      >
        <NuxtLink
          :to="`/organizations/${org.id}`"
          class="block h-full"
          :aria-label="`مشاهده ${org.name}`"
        >
          <Card
            class="w-full shadow-xs! rounded-3xl py-3 gap-0 h-full transition hover:shadow-glow-primary"
          >
            <CardContent class="px-3 flex flex-col items-center text-center gap-2">
              <div
                class="w-12 h-12 rounded-full bg-primary border border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden shrink-0"
              >
                <img
                  v-if="org.logoUrl"
                  :src="org.logoUrl"
                  :alt="org.name"
                  class="w-full h-full object-cover"
                />
                <icon-building v-else class="size-6 text-white" />
              </div>

              <div class="w-full min-w-0 flex flex-col gap-0.5">
                <div class="text-[11px] font-semibold truncate">
                  {{ org.name }}
                </div>
                <div class="text-[9px] text-gray-500 dark:text-gray-400 truncate">
                  <template v-if="org.city">{{ org.city }} · </template>
                  {{ org.activeTeamsCount }} تیم
                </div>
              </div>
            </CardContent>
          </Card>
        </NuxtLink>
      </SwiperSlide>
    </Swiper>
  </section>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import type { HomeOrganizationCard } from "~/store/home/state";

defineProps<{
  organizations: HomeOrganizationCard[];
}>();
</script>
