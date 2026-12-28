<template>
  <div class="flex flex-col gap-12 py-4">
    <!-- Section 1 (Zig-Zag Top): Right 8 cols centered heading + 2-card slider | Left 4 cols 3D court visual -->
    <section
      v-show="showRegistrationSection"
      class="grid grid-cols-12 gap-8 items-center"
    >
      <!-- Right 8 cols: Centered heading + 2-card slider -->
      <div class="col-span-8 flex flex-col gap-6 min-w-0">
        <div class="flex flex-col items-center text-center gap-2.5">
          <div
            class="inline-flex items-center gap-2 rounded-full px-3.5 py-1 bg-card border border-border/70 shadow-xs text-[11px] font-medium text-gray-700 dark:text-gray-200"
          >
            <span
              class="size-2 rounded-full bg-sport-accent animate-pulse shrink-0"
              aria-hidden="true"
            />
            <span>ثبت‌نام فعال</span>
          </div>

          <h1
            class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            لیگ‌های در حال ثبت‌نام
          </h1>
          <p class="text-xs text-gray-500 dark:text-gray-400 max-w-lg">
            تیم خود را در مسابقات رسمی فصل جدید ثبت کنید و جدول رقابت‌ها را به‌صورت زنده دنبال نمایید
          </p>
        </div>

        <!-- Loading Skeleton (2 cards) -->
        <div
          v-if="registrationLoading"
          class="grid grid-cols-2 gap-4"
          aria-hidden="true"
        >
          <Card
            v-for="n in 2"
            :key="`desk-reg-skel-${n}`"
            class="w-full shadow-xs! rounded-4xl py-5 gap-4"
          >
            <CardContent class="tw-py-2 flex flex-col gap-3">
              <div class="flex items-center gap-2.5">
                <Skeleton class="shrink-0 w-14 h-14 rounded-full" />
                <div class="flex flex-col gap-1.5 flex-1">
                  <Skeleton class="h-4 w-28 rounded-md" />
                  <Skeleton class="h-3.5 w-20 rounded-md" />
                </div>
              </div>
              <div class="grid grid-cols-3 gap-2">
                <Skeleton
                  v-for="m in 3"
                  :key="`desk-reg-skel-box-${n}-${m}`"
                  class="h-18 w-full rounded-lg"
                />
              </div>
              <Skeleton class="w-full h-8 rounded-md" />
            </CardContent>
          </Card>
        </div>

        <!-- 2-Card Commercial Slider -->
        <div v-else class="relative">
          <Swiper
            dir="rtl"
            :slides-per-view="2"
            :space-between="16"
            :grab-cursor="true"
            class="items-stretch pb-1"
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
                <CardContent class="tw-py-2 flex flex-col gap-3">
                  <div class="flex items-center gap-2.5">
                    <Skeleton class="shrink-0 w-14 h-14 rounded-full" />
                    <div class="flex flex-col gap-1.5 flex-1">
                      <Skeleton class="h-4 w-28 rounded-md" />
                      <Skeleton class="h-3.5 w-20 rounded-md" />
                    </div>
                  </div>
                  <div class="grid grid-cols-3 gap-2">
                    <Skeleton
                      v-for="m in 3"
                      :key="`desk-reg-more-box-${m}`"
                      class="h-18 w-full rounded-lg"
                    />
                  </div>
                  <Skeleton class="w-full h-8 rounded-md" />
                </CardContent>
              </Card>
            </SwiperSlide>
          </Swiper>

          <!-- Slider Nav Controls (only when > 2 cards) -->
          <div
            v-if="registrationList.length > 2"
            class="flex items-center justify-center gap-2 mt-4"
          >
            <Button
              variant="outline"
              size="icon-sm"
              class="rounded-full bg-card"
              aria-label="اسلاید قبلی"
              @click="slidePrev"
            >
              <icon-arrow-right class="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              class="rounded-full bg-card"
              aria-label="اسلاید بعدی"
              @click="slideNext"
            >
              <icon-arrow-left class="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <!-- Left 4 cols: Interactive 3D Basketball Court + Bracket + Trophy -->
      <div class="col-span-4 flex items-center justify-center">
        <LayoutInteractive3DVisual
          :src="competitionsRegisterImg"
          alt="مسابقات بسکتبال در حال ثبت‌نام"
          :max-tilt="8"
          class="w-full max-w-[360px]"
          img-class="max-h-[340px]"
        />
      </div>
    </section>

    <!-- Section 2 (Zig-Zag Bottom — Reversed): Right 4 cols 3D seasons visual | Left 8 cols series list -->
    <section
      :class="
        showRegistrationSection
          ? 'grid grid-cols-12 gap-8 items-center pt-10 border-t border-border/60'
          : 'grid grid-cols-12 gap-8 items-center'
      "
    >
      <!-- Right 4 cols: Seasons Visual + Intro -->
      <div class="col-span-4 flex flex-col items-center text-center gap-2.5">
        <span
          v-if="seriesLatestSeason?.name"
          class="inline-flex items-center gap-1.5 text-[10px] font-medium rounded-full px-3 py-1 bg-card border border-border/70 text-gray-600 dark:text-gray-300 shadow-xs"
        >
          <icon-cup class="size-3.5 text-primary" />
          {{ seriesLatestSeason.name }}
        </span>

        <LayoutInteractive3DVisual
          :src="competitionsSeasonsImg"
          alt="فصل‌ها و سری مسابقات بسکتبال"
          :max-tilt="7"
          class="w-full max-w-[260px]"
          img-class="max-h-[230px]"
        />

        <div class="flex flex-col items-center gap-1.5 px-2">
          <h2 class="text-xl font-bold text-gray-900 dark:text-white">
            لیگ‌ها و فصل‌های مسابقات
          </h2>
          <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs">
            آرشیو کامل لیگ‌ها، گروه‌بندی‌ها و جداول رده‌بندی در تمامی رده‌های سنی و فصل‌های برگزارشده
          </p>
        </div>
      </div>

      <!-- Left 8 cols: Header + Filter button + 2-col Series Grid + Pagination -->
      <div class="col-span-8 flex flex-col gap-4 min-w-0">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2 text-gray-700 dark:text-gray-200">
            <icon-cup class="size-4 text-primary shrink-0" />
            <span class="text-sm font-semibold">فهرست لیگ‌ها</span>
            <span
              v-if="seriesListMeta?.total != null && !seriesLoading"
              class="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums"
            >
              ({{ seriesListMeta.total }} لیگ)
            </span>
          </div>

          <Button
            size="sm"
            variant="outline"
            class="relative bg-card rounded-full px-4"
            aria-label="فیلتر لیگ‌ها"
            @click="emit('openFilter')"
          >
            <icon-filter class="size-4" />
            فیلتر
            <span
              v-if="hasActiveFilter"
              class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
            />
          </Button>
        </div>

        <!-- Skeletons -->
        <div
          v-if="seriesLoading"
          class="grid grid-cols-2 gap-x-4 gap-y-5"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`desk-series-skel-${n}`"
            class="w-full shadow-xs! rounded-4xl py-3 px-1"
          >
            <CardContent class="px-3">
              <div class="w-full flex items-center gap-3">
                <Skeleton class="w-15 h-15 rounded-full shrink-0" />
                <div class="flex-1 flex flex-col gap-1.5">
                  <Skeleton class="h-5 w-32 rounded-md" />
                  <Skeleton class="h-4 w-40 rounded-md" />
                </div>
                <Skeleton class="h-5 w-14 rounded-md shrink-0" />
              </div>
            </CardContent>
          </Card>
        </div>

        <!-- Empty state -->
        <Card
          v-else-if="seriesList.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent class="flex flex-col justify-center items-center gap-3 p-10">
            <icon-cup class="size-10 text-gray-400 dark:text-gray-300" />
            <div class="text-gray-500 dark:text-gray-300 text-sm">
              لیگی با این مشخصات یافت نشد
            </div>
            <Button
              v-if="hasActiveFilter"
              size="sm"
              variant="outline"
              aria-label="حذف فیلترها"
              @click="emit('clear')"
            >
              حذف فیلترها
            </Button>
          </CardContent>
        </Card>

        <!-- 2-Column Series Grid -->
        <div v-else class="grid grid-cols-2 gap-x-4 gap-y-5">
          <ViewCompetitionSeriesCard
            v-for="item in seriesList"
            :key="item.id"
            :series="item"
          />
        </div>

        <Pagination
          v-if="!seriesLoading && pageCount > 1"
          v-model:page="page"
          :items-per-page="pageSize"
          :total="seriesListMeta?.total ?? 0"
          :sibling-count="1"
          show-edges
          class="mt-2"
          aria-label="صفحه‌بندی لیگ‌ها"
        >
          <PaginationContent>
            <PaginationPrevious aria-label="صفحه قبلی" />
            <PaginationItem
              v-for="pageNumber in pageCount"
              :key="pageNumber"
              :value="pageNumber"
              :is-active="pageNumber === page"
              :aria-label="`صفحه ${pageNumber}`"
              class="w-8! h-8! p-1! text-[12px]!"
            >
              {{ pageNumber }}
            </PaginationItem>
            <PaginationNext aria-label="صفحه بعدی" />
          </PaginationContent>
        </Pagination>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
import { useLeagueStore } from "~/store/league";
import type { SeriesFilterValue } from "~/components/view/competition/FilterDrawer.vue";
import type { RegisterTriggerPayload } from "~/components/view/competition/LeagueCard.vue";
import competitionsRegisterImg from "~/assets/img/desktop/competitions-register.png";
import competitionsSeasonsImg from "~/assets/img/desktop/competitions.png";

const props = defineProps<{
  filters: SeriesFilterValue;
  hasActiveFilter: boolean;
}>();

const emit = defineEmits<{
  (e: "register", payload: RegisterTriggerPayload): void;
  (e: "openFilter"): void;
  (e: "clear"): void;
}>();

const leagueStore = useLeagueStore();
const {
  registrationList,
  registrationListMeta,
  registrationLoading,
  registrationLoadingMore,
  registrationInitialized,
  seriesList,
  seriesListMeta,
  seriesLoading,
  seriesLatestSeason,
} = storeToRefs(leagueStore);

const showRegistrationSection = computed(
  () =>
    registrationLoading.value ||
    !registrationInitialized.value ||
    registrationList.value.length > 0,
);

// ─── Registration Slider ────────────────────────────────────────────────
const regPageSize = 10;
const hasMoreReg = computed(
  () =>
    registrationListMeta.value &&
    registrationList.value.length < registrationListMeta.value.total,
);

let swiperInstance: any = null;

const onSwiper = (swiper: any) => {
  swiperInstance = swiper;
};

const slidePrev = () => swiperInstance?.slidePrev();
const slideNext = () => swiperInstance?.slideNext();

const loadRegistrations = async (reset: boolean) => {
  if (reset) {
    await leagueStore.getRegistrationEditions({ page: 1, pageSize: regPageSize }, false);
    swiperInstance?.slideTo(0, 0);
  } else {
    const nextPage = (registrationListMeta.value?.page ?? 1) + 1;
    await leagueStore.getRegistrationEditions(
      { page: nextPage, pageSize: regPageSize },
      true,
    );
    await nextTick();
    swiperInstance?.update();
  }
};

const onSlideChange = (swiper: any) => {
  const activeIndex = swiper?.activeIndex ?? 0;
  if (
    activeIndex >= registrationList.value.length - 3 &&
    hasMoreReg.value &&
    !registrationLoadingMore.value &&
    !registrationLoading.value
  ) {
    loadRegistrations(false);
  }
};

const onReachEnd = () => {
  if (
    hasMoreReg.value &&
    !registrationLoadingMore.value &&
    !registrationLoading.value
  ) {
    loadRegistrations(false);
  }
};

// ─── Series List ────────────────────────────────────────────────────────
const page = ref(1);
const pageSize = 10;

const pageCount = computed(() =>
  Math.ceil((seriesListMeta.value?.total ?? 0) / pageSize),
);

const loadSeries = (targetPage = page.value) =>
  leagueStore.getPublicSeriesList({
    page: targetPage,
    pageSize,
    ...props.filters,
  });

watch(page, (nextPage) => {
  loadSeries(nextPage);
});

watch(pageCount, (totalPages) => {
  if (totalPages > 0 && page.value > totalPages) {
    page.value = totalPages;
  }
});

watch(
  () => props.filters,
  () => {
    if (page.value === 1) {
      loadSeries(1);
    } else {
      page.value = 1;
    }
  },
  { deep: true },
);

onMounted(() => {
  loadRegistrations(true);
  loadSeries(1);
});

defineExpose({
  reload: () => {
    loadRegistrations(true);
    loadSeries(page.value);
  },
});
</script>
