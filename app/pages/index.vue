<template>
  <div class="mt-2">
    <ViewHomeHomeSkeleton v-if="homeLoading && !homeInitialized" />

    <template v-else-if="homeData">
      <!-- 1. Personal status block (only for authenticated users with active team/game activity) -->
      <ViewHomeMyStatusSection
        v-if="homeData.myStatus"
        :status="homeData.myStatus"
      />

      <!-- 2. Live games -->
      <ViewHomeLiveGamesSection
        v-if="homeData.liveGames.length > 0"
        :games="homeData.liveGames"
      />

      <!-- 3. Next 5 upcoming games (minimal cards) -->
      <section class="mb-5 px-3!">
        <div
          class="flex justify-between items-center gap-2 mb-2 text-gray-600 dark:text-gray-200"
        >
          <div class="flex items-center gap-2">
            <icon-date class="size-3.75" />
            <div class="text-[11px] font-medium">نزدیک‌ترین بازی‌ها</div>
          </div>
          <NuxtLink
            to="/schedule"
            class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
            aria-label="مشاهده همه بازی‌های نزدیک"
          >
            <span>مشاهده همه</span>
            <icon-arrow-left class="size-3.5" />
          </NuxtLink>
        </div>

        <Card
          v-if="homeData.upcomingGames.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent class="flex flex-col justify-center items-center gap-2 p-5">
            <icon-date class="size-8 text-gray-400 dark:text-gray-300" />
            <div class="text-[12px] text-gray-500 dark:text-gray-300">
              بازی نزدیکی برنامه‌ریزی نشده است
            </div>
          </CardContent>
        </Card>

        <div v-else class="flex flex-col gap-2">
          <ViewHomeMinimalGameCard
            v-for="game in homeData.upcomingGames"
            :key="`home-up-${game.id}`"
            :game="game"
          />
        </div>
      </section>

      <!-- 4. Recent 5 results (minimal cards) -->
      <section class="mb-5 px-3!">
        <div
          class="flex justify-between items-center gap-2 mb-2 text-gray-600 dark:text-gray-200"
        >
          <div class="flex items-center gap-2">
            <icon-cup class="size-3.75" />
            <div class="text-[11px] font-medium">آخرین نتایج</div>
          </div>
          <NuxtLink
            to="/schedule?tab=results"
            class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
            aria-label="مشاهده همه نتایج"
          >
            <span>مشاهده همه</span>
            <icon-arrow-left class="size-3.5" />
          </NuxtLink>
        </div>

        <Card
          v-if="homeData.recentResults.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent class="flex flex-col justify-center items-center gap-2 p-5">
            <icon-cup class="size-8 text-gray-400 dark:text-gray-300" />
            <div class="text-[12px] text-gray-500 dark:text-gray-300">
              هنوز نتیجه‌ای ثبت نشده است
            </div>
          </CardContent>
        </Card>

        <div v-else class="flex flex-col gap-2">
          <ViewHomeMinimalGameCard
            v-for="game in homeData.recentResults"
            :key="`home-res-${game.id}`"
            :game="game"
          />
        </div>
      </section>

      <!-- 5. Season top leaders -->
      <ViewHomeTopLeadersSection :leaders="homeData.topLeaders" />

      <!-- 6. Open-for-registration leagues -->
      <section v-if="homeData.openRegistrations.length > 0" class="mb-5">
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
          <NuxtLink
            to="/competitions"
            class="flex items-center gap-0.5 text-[10px] text-gray-500 dark:text-gray-300"
            aria-label="مشاهده مسابقات"
          >
            <span>مشاهده همه</span>
            <icon-arrow-left class="size-3.5" />
          </NuxtLink>
        </div>

        <Swiper
          dir="rtl"
          :slides-per-view="homeData.openRegistrations.length > 1 ? 1.15 : 1"
          :space-between="12"
          :centered-slides="homeData.openRegistrations.length > 1"
          :grab-cursor="true"
          :class="
            homeData.openRegistrations.length > 1
              ? 'items-stretch'
              : 'items-stretch px-3!'
          "
        >
          <SwiperSlide
            v-for="edition in homeData.openRegistrations"
            :key="`home-reg-${edition.id}`"
            class="h-auto!"
          >
            <ViewCompetitionLeagueCard
              :league="edition"
              @register="openRegisterDrawer"
            />
          </SwiperSlide>
        </Swiper>
      </section>

      <!-- 7. Featured organizations & clubs -->
      <ViewHomeOrganizationsSection
        :organizations="homeData.featuredOrganizations"
      />
    </template>

    <ViewLeagueRegisterTeamDrawer
      v-model:open="registerOpen"
      :edition-id="registerEditionId"
      @registered="onTeamRegistered"
    />
  </div>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import { useHomeStore } from "~/store/home";

const homeStore = useHomeStore();
const {
  homeData,
  loading: homeLoading,
  initialized: homeInitialized,
} = storeToRefs(homeStore);

const tokenCookie = useCookie<string | null>("token");

watch(tokenCookie, () => {
  if (import.meta.client) {
    homeStore.getHomeFeed();
  }
});

onMounted(() => {
  homeStore.getHomeFeed();
});

const registerOpen = ref(false);
const registerEditionId = ref<number | string | null>(null);

const openRegisterDrawer = (editionId: number | string) => {
  registerEditionId.value = editionId;
  registerOpen.value = true;
};

const onTeamRegistered = () => {
  homeStore.getHomeFeed();
};
</script>
