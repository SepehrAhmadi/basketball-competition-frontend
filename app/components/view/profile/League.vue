<template>
  <div>
    <!-- Compact Search & Filter Bar -->
    <div class="flex items-center gap-2 mb-3">
      <div class="relative flex-1 flex items-center">
        <icon-search
          class="size-4 text-gray-400 absolute right-3 pointer-events-none"
        />
        <Input
          v-model="searchQuery"
          dir="rtl"
          placeholder="جستجوی نام لیگ..."
          aria-label="جستجوی نام لیگ"
          class="custom-input-focus bg-white dark:bg-card text-[11px] h-9 pr-9 pl-8 rounded-full"
        />
        <button
          v-if="searchQuery"
          type="button"
          aria-label="پاک کردن جستجو"
          class="absolute left-2.5 p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          @click="searchQuery = ''"
        >
          <icon-close class="size-3.5" />
        </button>
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        class="relative h-9 px-3 rounded-full text-[11px] cursor-pointer shrink-0"
        @click="openFilterDrawer"
      >
        <icon-filter class="size-3.5 ml-1" />
        <span>فیلتر</span>
        <span
          v-if="activeFilterCount > 0"
          class="mr-1 min-w-4 h-4 px-1 rounded-full bg-primary text-white text-[9px] font-bold inline-flex items-center justify-center"
        >
          {{ activeFilterCount }}
        </span>
      </Button>
    </div>

    <template v-if="mySeriesLoading">
      <!-- Skeleton header -->
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" aria-hidden="true" />
          <Skeleton class="h-5 w-16 rounded-md" aria-hidden="true" />
        </div>
      </div>
      <!-- Skeleton content -->
      <Card
        v-for="n in pageSize"
        :key="`league-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
        aria-hidden="true"
      >
        <CardContent class="px-3">
          <div class="flex justify-start items-center gap-1">
            <div class="w-full flex justify-start items-center gap-2">
              <Skeleton class="w-15 h-15 rounded-full shrink-0" />
              <div
                class="shrink w-full flex-1 flex justify-between items-center gap-4"
              >
                <div class="flex flex-col gap-1.5">
                  <Skeleton class="h-5.25 w-28 rounded-md" />
                  <Skeleton class="h-4.5 w-40 rounded-md" />
                </div>
              </div>
              <Skeleton class="h-5.25 w-14 rounded-md shrink-0" />
            </div>
          </div>
        </CardContent>
      </Card>
    </template>

    <template v-else>
      <Card
        v-if="mySeriesList.length <= 0"
        class="w-full shadow-xs! rounded-4xl"
      >
        <CardContent
          class="flex flex-col justify-center items-center gap-3 p-4"
        >
          <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
          <div class="text-gray-500 dark:text-gray-300 text-[13px]">
            {{
              hasAnyFilter
                ? "لیگی با این فیلترها یافت نشد"
                : "در حال حاضر در هیچ لیگی حضور ندارید"
            }}
          </div>
          <Button
            v-if="hasAnyFilter"
            type="button"
            variant="outline"
            size="sm"
            class="text-[11px] rounded-full"
            @click="clearAllFilters"
          >
            پاک‌کردن فیلترها
          </Button>
        </CardContent>
      </Card>

      <template v-else>
        <!-- Header -->
        <div class="flex justify-between items-center gap-2 mb-2">
          <div class="flex items-center gap-2">
            <icon-cup class="size-3.75 text-gray-500 dark:text-gray-300" />
            <div class="text-[11px] text-gray-500 dark:text-gray-300">
              لیگ‌ها
            </div>
          </div>
        </div>

        <!-- Series cards -->
        <InfiniteScroll
          :has-more="hasMore"
          :loading="mySeriesLoadingMore"
          @load-more="loadMore"
        >
          <Card
            v-for="item in mySeriesList"
            :key="item.series.id"
            class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
          >
            <CardContent class="px-3">
              <div class="w-full flex justify-start items-center gap-3">
                <div
                  class="w-15 h-15 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
                >
                  <img
                    v-if="item.series?.logoUrl"
                    :src="item.series.logoUrl"
                    :alt="item.series?.name ?? 'لوگوی لیگ'"
                    class="w-full h-full object-cover"
                  />
                  <icon-cup v-else class="size-7 text-white" />
                </div>

                <div class="flex-1 min-w-0 flex flex-col gap-1">
                  <div class="flex flex-wrap items-center gap-1.5 min-w-0">
                    <div class="text-[12px] font-semibold truncate">
                      {{ item.series?.name ?? "—" }}
                    </div>
                    <span
                      v-if="item.latestMyEdition?.status"
                      :class="
                        cn(
                          'w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5',
                          getLeagueStatusClass(item.latestMyEdition.status),
                        )
                      "
                    >
                      {{ getLeagueStatusLabel(item.latestMyEdition.status) }}
                    </span>
                  </div>

                  <div
                    class="flex flex-wrap items-center gap-1.5 text-[9px] text-gray-600 dark:text-gray-300"
                  >
                    <span v-if="item.latestMyEdition?.season?.name">
                      {{ item.latestMyEdition.season.name }}
                    </span>
                    <span
                      v-if="
                        item.latestMyEdition?.season?.name &&
                        item.series?.ageCategory?.name
                      "
                    >
                      |
                    </span>
                    <span v-if="item.series?.ageCategory?.name">
                      {{ item.series.ageCategory.name }}
                    </span>
                    <template v-if="(item.myEditionsCount ?? 0) > 1">
                      <span>|</span>
                      <span>{{ item.myEditionsCount }} دوره</span>
                    </template>
                  </div>

                  <div
                    v-if="
                      (item.hasPendingRegistration &&
                        item.latestMyEdition?.status !== 'PENDING_APPROVAL') ||
                      (item.myRoles ?? []).length > 0
                    "
                    class="flex flex-wrap items-center gap-1 mt-0.5"
                  >
                    <span
                      v-if="
                        item.hasPendingRegistration &&
                        item.latestMyEdition?.status !== 'PENDING_APPROVAL'
                      "
                      class="w-fit shrink-0 text-[8px] font-semibold rounded-full px-2 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                    >
                      درخواست ثبت‌نام در انتظار
                    </span>
                    <span
                      v-for="role in item.myRoles"
                      :key="role"
                      class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300"
                    >
                      {{ getLeagueRoleLabel(role) }}
                    </span>
                  </div>
                </div>

                <NuxtLink
                  :to="`/profile/league/${item.series.id}`"
                  class="flex items-center gap-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 shrink-0"
                  :aria-label="`مشاهده ${item.series?.name ?? 'لیگ'}`"
                >
                  <div>مشاهده</div>
                  <icon-arrow-left class="size-4" />
                </NuxtLink>
              </div>
            </CardContent>
          </Card>
        </InfiniteScroll>
      </template>
    </template>

    <!-- League Filter Drawer -->
    <Drawer v-model:open="filterDrawerOpen">
      <DrawerContent>
        <div dir="rtl" class="flex flex-col">
          <DrawerHeader>
            <DrawerTitle>فیلتر لیگ‌های من</DrawerTitle>
            <DrawerDescription>
              وضعیت، فصل یا رده سنی مورد نظر را انتخاب کنید
            </DrawerDescription>
          </DrawerHeader>

          <div class="px-4 pb-4 flex flex-col gap-4">
            <div class="flex flex-col gap-1">
              <CustomLabel label="وضعیت" />
              <Select v-model="draftFilters.status" dir="rtl">
                <SelectTrigger class="w-full" aria-label="انتخاب وضعیت">
                  <SelectValue placeholder="همه وضعیت‌ها" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem value="all" class="px-3">همه وضعیت‌ها</SelectItem>
                    <SelectItem value="PENDING_APPROVAL" class="px-3">
                      در انتظار تایید ثبت‌نام
                    </SelectItem>
                    <SelectItem value="REGISTRATION" class="px-3">
                      در حال ثبت‌نام
                    </SelectItem>
                    <SelectItem value="ACTIVE" class="px-3">در جریان</SelectItem>
                    <SelectItem value="FINISHED" class="px-3">تمام‌شده</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div class="flex flex-col gap-1">
              <CustomLabel label="فصل" />
              <Select v-model="draftFilters.seasonId" dir="rtl">
                <SelectTrigger class="w-full" aria-label="انتخاب فصل">
                  <SelectValue placeholder="همه فصل‌ها" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem value="all" class="px-3">همه فصل‌ها</SelectItem>
                    <SelectItem
                      v-for="s in seasonOptions"
                      :key="s.value"
                      :value="String(s.value)"
                      class="px-3"
                    >
                      {{ s.label }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div class="flex flex-col gap-1">
              <CustomLabel label="رده سنی" />
              <Select v-model="draftFilters.ageCategoryId" dir="rtl">
                <SelectTrigger class="w-full" aria-label="انتخاب رده سنی">
                  <SelectValue placeholder="همه رده‌های سنی" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem value="all" class="px-3">
                      همه رده‌های سنی
                    </SelectItem>
                    <SelectItem
                      v-for="ac in ageCategoryOptions"
                      :key="ac.value"
                      :value="String(ac.value)"
                      class="px-3"
                    >
                      {{ ac.label }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DrawerFooter>
            <Button class="dark:text-gray-300" @click="applyFilters">
              اعمال فیلتر
            </Button>
            <Button variant="outline" @click="clearDrawerFilters">
              حذف فیلترها
            </Button>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import { cn } from "~/lib/utils";
import { useLeagueStore } from "~/store/league";
import { useDropdownStore } from "~/store/dropdown";

const leagueStore = useLeagueStore();
const dropdownStore = useDropdownStore();
const {
  mySeriesList,
  mySeriesListMeta,
  mySeriesLoading,
  mySeriesLoadingMore,
} = storeToRefs(leagueStore);
const { seasonOptions, ageCategoryOptions } = storeToRefs(dropdownStore);

const { getLeagueStatusLabel, getLeagueStatusClass, getLeagueRoleLabel } =
  useLeagueFormatters();

type MySeriesStatus = "PENDING_APPROVAL" | "REGISTRATION" | "ACTIVE" | "FINISHED";

const searchQuery = ref("");
const appliedFilters = reactive<{
  status: MySeriesStatus | null;
  seasonId: number | null;
  ageCategoryId: number | null;
}>({
  status: null,
  seasonId: null,
  ageCategoryId: null,
});

const draftFilters = reactive({
  status: "all",
  seasonId: "all",
  ageCategoryId: "all",
});

const filterDrawerOpen = ref(false);

const activeFilterCount = computed(() => {
  let c = 0;
  if (appliedFilters.status) c += 1;
  if (appliedFilters.seasonId) c += 1;
  if (appliedFilters.ageCategoryId) c += 1;
  return c;
});

const hasAnyFilter = computed(
  () => activeFilterCount.value > 0 || Boolean(searchQuery.value.trim()),
);

const page = ref(1);
const pageSize = 10;
const hasMore = computed(
  () => mySeriesList.value.length < (mySeriesListMeta.value?.total ?? 0),
);

const loadMySeries = (append = false) => {
  return leagueStore.getMySeries(
    {
      page: page.value,
      pageSize,
      ...(appliedFilters.status ? { status: appliedFilters.status } : {}),
      ...(appliedFilters.seasonId ? { seasonId: appliedFilters.seasonId } : {}),
      ...(appliedFilters.ageCategoryId
        ? { ageCategoryId: appliedFilters.ageCategoryId }
        : {}),
      ...(searchQuery.value.trim()
        ? { search: searchQuery.value.trim() }
        : {}),
    },
    append,
  );
};

const openFilterDrawer = () => {
  draftFilters.status = appliedFilters.status ?? "all";
  draftFilters.seasonId = appliedFilters.seasonId
    ? String(appliedFilters.seasonId)
    : "all";
  draftFilters.ageCategoryId = appliedFilters.ageCategoryId
    ? String(appliedFilters.ageCategoryId)
    : "all";
  filterDrawerOpen.value = true;
};

const applyFilters = () => {
  appliedFilters.status =
    draftFilters.status !== "all"
      ? (draftFilters.status as MySeriesStatus)
      : null;
  appliedFilters.seasonId =
    draftFilters.seasonId !== "all" ? Number(draftFilters.seasonId) : null;
  appliedFilters.ageCategoryId =
    draftFilters.ageCategoryId !== "all"
      ? Number(draftFilters.ageCategoryId)
      : null;
  filterDrawerOpen.value = false;
  page.value = 1;
  loadMySeries(false);
};

const clearDrawerFilters = () => {
  draftFilters.status = "all";
  draftFilters.seasonId = "all";
  draftFilters.ageCategoryId = "all";
  appliedFilters.status = null;
  appliedFilters.seasonId = null;
  appliedFilters.ageCategoryId = null;
  filterDrawerOpen.value = false;
  page.value = 1;
  loadMySeries(false);
};

const clearAllFilters = () => {
  searchQuery.value = "";
  clearDrawerFilters();
};

let searchTimer: ReturnType<typeof setTimeout> | null = null;
watch(searchQuery, () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    page.value = 1;
    loadMySeries(false);
  }, 300);
});

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer);
});

const loadMore = () => {
  if (mySeriesLoading.value || mySeriesLoadingMore.value || !hasMore.value)
    return;
  page.value += 1;
  loadMySeries(true);
};

onMounted(() => {
  page.value = 1;
  dropdownStore.getSeasonOptions();
  dropdownStore.getAgeCategoryOptions();
  loadMySeries(false);
});
</script>
