<template>
  <div v-if="registrationLoading || registrationList.length > 0">
    <div v-if="registrationLoading" class="px-3" aria-hidden="true">
      <Card class="w-full shadow-xs! rounded-4xl py-5 gap-4" aria-hidden="true">
        <CardContent class="tw-py-2">
          <div class="flex justify-start items-center gap-3">
            <Skeleton class="shrink-0 w-20 h-20 rounded-full" />
            <div class="flex flex-col gap-1">
              <Skeleton class="h-5.75 w-36 rounded-md" />
              <Skeleton class="h-5 w-24 rounded-md" />
            </div>
          </div>
          <div class="grid grid-cols-3 gap-3 mt-3">
            <Skeleton
              v-for="n in 3"
              :key="`registration-skeleton-box-${n}`"
              class="h-22.5 w-full rounded-lg"
            />
          </div>
          <div class="w-full mt-3">
            <Skeleton class="w-full h-8 rounded-md" />
          </div>
        </CardContent>
      </Card>
    </div>

    <Swiper
      v-else
      dir="rtl"
      :slides-per-view="registrationList.length > 1 ? 1.15 : 1"
      :space-between="12"
      :centered-slides="registrationList.length > 1"
      :grab-cursor="true"
      :class="
        registrationList.length > 1 ? 'items-stretch' : 'items-stretch px-3!'
      "
      @swiper="onSwiper"
      @slide-change="onSlideChange"
      @reach-end="onReachEnd"
    >
      <SwiperSlide
        v-for="edition in registrationList"
        :key="edition.id"
        class="h-auto!"
      >
        <ViewCompetitionLeagueCard
          :league="edition"
          @register="emit('register', $event)"
        />
      </SwiperSlide>
      <SwiperSlide
        v-if="registrationLoadingMore"
        key="loading-more"
        class="h-auto!"
      >
        <Card
          class="w-full shadow-xs! rounded-4xl py-5 gap-4 h-full"
          aria-hidden="true"
        >
          <CardContent class="tw-py-2">
            <div class="flex justify-start items-center gap-3">
              <Skeleton class="shrink-0 w-20 h-20 rounded-full" />
              <div class="flex flex-col gap-1">
                <Skeleton class="h-5.75 w-36 rounded-md" />
                <Skeleton class="h-5 w-24 rounded-md" />
              </div>
            </div>
            <div class="grid grid-cols-3 gap-3 mt-3">
              <Skeleton
                v-for="n in 3"
                :key="`registration-more-skeleton-${n}`"
                class="h-22.5 w-full rounded-lg"
              />
            </div>
            <Skeleton class="w-full h-8 rounded-md mt-3" />
          </CardContent>
        </Card>
      </SwiperSlide>
    </Swiper>
  </div>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import { Skeleton } from "~/components/ui/skeleton";
import { useLeagueStore } from "~/store/league";

import type { RegisterTriggerPayload } from "../LeagueCard.vue";

const emit = defineEmits<{
  (e: "register", payload: RegisterTriggerPayload): void;
}>();

const pageSize = 10;

const leagueStore = useLeagueStore();
const {
  registrationList,
  registrationListMeta,
  registrationLoading,
  registrationLoadingMore,
} = storeToRefs(leagueStore);

const hasMore = computed(
  () =>
    registrationListMeta.value &&
    registrationList.value.length < registrationListMeta.value.total,
);

let swiperInstance: any = null;

const onSwiper = (swiper: any) => {
  swiperInstance = swiper;
};

const load = async (reset: boolean) => {
  if (reset) {
    await leagueStore.getRegistrationEditions({ page: 1, pageSize }, false);
    swiperInstance?.slideTo(0, 0);
  } else {
    const nextPage = (registrationListMeta.value?.page ?? 1) + 1;
    await leagueStore.getRegistrationEditions(
      { page: nextPage, pageSize },
      true,
    );
    await nextTick();
    swiperInstance?.update();
  }
};

const maybeLoadMore = (activeIndex: number) => {
  if (
    activeIndex >= registrationList.value.length - 2 &&
    hasMore.value &&
    !registrationLoadingMore.value &&
    !registrationLoading.value
  ) {
    load(false);
  }
};

const onSlideChange = (swiper: any) => {
  maybeLoadMore(swiper?.activeIndex ?? 0);
};

const onReachEnd = () => {
  if (
    hasMore.value &&
    !registrationLoadingMore.value &&
    !registrationLoading.value
  ) {
    load(false);
  }
};

onMounted(() => {
  load(true);
});

defineExpose({ reload: () => load(true) });
</script>
