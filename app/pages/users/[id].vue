<template>
  <div class="mt-2 px-3!">
    <!-- Top bar -->
    <div class="flex items-center justify-between gap-2 mb-3">
      <Button
        variant="outline"
        size="sm"
        class="rounded-full gap-1.5 text-[11px] h-8 px-3 bg-card"
        aria-label="بازگشت به صفحه قبلی"
        @click="handleBack"
      >
        <icon-arrow-right class="w-3.5 h-3.5" />
        <span>بازگشت</span>
      </Button>
      <div class="flex items-center gap-1.5 text-gray-600 dark:text-gray-200">
        <icon-user class="size-3.75" />
        <div class="text-[11px] font-medium">پروفایل عمومی</div>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div
      v-if="userLoading && !user"
      class="flex flex-col gap-3"
      aria-hidden="true"
    >
      <Card class="w-full shadow-xs! rounded-4xl py-5 gap-3">
        <CardContent class="px-5 flex flex-col gap-3.5">
          <div class="flex items-center gap-3">
            <Skeleton class="w-16 h-16 rounded-full shrink-0" />
            <div class="flex-1 flex flex-col gap-2">
              <div class="flex items-center gap-2">
                <Skeleton class="h-4.5 w-36 rounded-md" />
                <Skeleton class="h-3.5 w-12 rounded-md" />
              </div>
              <div class="flex gap-1.5">
                <Skeleton class="h-4 w-12 rounded-full" />
                <Skeleton class="h-4 w-12 rounded-full" />
              </div>
            </div>
          </div>
          <div class="flex gap-2 pt-1 border-t border-gray-100 dark:border-gray-800">
            <Skeleton class="h-7 w-24 rounded-2xl" />
            <Skeleton class="h-7 w-28 rounded-2xl" />
          </div>
        </CardContent>
      </Card>

      <div
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 grid grid-cols-2 gap-1 shadow-xs"
      >
        <Skeleton class="h-full w-full rounded-full" />
        <div class="flex items-center justify-center">
          <Skeleton class="h-3.5 w-20 rounded-md" />
        </div>
      </div>

      <div class="flex justify-end">
        <Skeleton class="h-8 w-24 rounded-md" />
      </div>

      <div class="flex gap-2">
        <Skeleton class="h-7 w-24 rounded-full" />
        <Skeleton class="h-7 w-20 rounded-full" />
      </div>

      <Card class="w-full shadow-xs! rounded-4xl py-4 gap-0">
        <CardContent class="px-4 flex flex-col gap-3">
          <div class="flex justify-between">
            <Skeleton class="h-3.5 w-20 rounded-md" />
            <Skeleton class="h-3.5 w-20 rounded-md" />
          </div>
          <div class="grid grid-cols-4 gap-2">
            <Skeleton
              v-for="n in 4"
              :key="`user-init-skel-${n}`"
              class="h-14 rounded-2xl"
            />
          </div>
          <Skeleton class="h-44 w-full rounded-3xl" />
        </CardContent>
      </Card>
    </div>

    <!-- Not found -->
    <Card
      v-else-if="userNotFound || (!userLoading && !user)"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-user class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[13px] text-center">
          پروفایل کاربر یافت نشد
        </div>
        <Button size="sm" variant="outline" as-child>
          <NuxtLink to="/">بازگشت به خانه</NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <!-- Main content -->
    <template v-else-if="user">
      <ViewPublicUserHeaderCard :user="user" />

      <Tabs
        v-if="showStatsTab"
        v-model="activeTab"
        dir="rtl"
        class="mt-4 w-full"
      >
        <TabsList
          class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
        >
          <TabsTrigger
            value="stats"
            class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
          >
            <icon-chart class="size-4" />
            آمار بازی
          </TabsTrigger>
          <TabsTrigger
            value="career"
            class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
          >
            <icon-users class="size-4" />
            سوابق و تیم‌ها
          </TabsTrigger>
        </TabsList>

        <TabsContent value="stats" class="mt-3">
          <ViewPublicUserStatsTab
            :available-scopes="user.availableScopes"
            :scope="scope"
            :stats="userStats"
            :stats-loading="userStatsLoading"
            :game-log="userGameLog"
            :game-log-meta="userGameLogMeta"
            :game-log-loading="userGameLogLoading"
            :game-log-reloading="gameLogPage === 1 && userGameLogLoading"
            :game-log-initialized="userGameLogInitialized"
            @update:scope="onScopeChange"
            @load-more="loadMoreGameLog"
          />
        </TabsContent>

        <TabsContent value="career" class="mt-3">
          <ViewPublicUserCareerTab :career-history="user.careerHistory" />
        </TabsContent>
      </Tabs>

      <div v-else class="mt-4 flex flex-col gap-2">
        <div
          class="flex items-center gap-2 px-1 text-gray-600 dark:text-gray-200"
        >
          <icon-users class="size-3.75" />
          <span class="text-[11px] font-medium">سوابق و تیم‌ها</span>
        </div>
        <ViewPublicUserCareerTab :career-history="user.careerHistory" />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { usePublicProfileStore } from "~/store/publicProfile";
import type { ScopeFilterValue } from "~/store/publicProfile/state";

const route = useRoute();
const router = useRouter();
const publicProfileStore = usePublicProfileStore();
const {
  user,
  userLoading,
  userNotFound,
  userStats,
  userStatsLoading,
  userGameLog,
  userGameLogMeta,
  userGameLogLoading,
  userGameLogInitialized,
} = storeToRefs(publicProfileStore);

type UserTab = "stats" | "career";

const resolveInitialTab = (): UserTab => {
  return route.query.tab === "career" ? "career" : "stats";
};

const activeTab = ref<UserTab>(resolveInitialTab());
const gameLogPage = ref(1);
const gameLogPageSize = 15;

const scope = ref<ScopeFilterValue>({
  seasonId: null,
  ageCategoryId: null,
  seriesId: null,
  editionId: null,
});

const userId = computed(() => String(route.params.id ?? ""));

const showStatsTab = computed(() =>
  Boolean(user.value?.hasPlayerStats || user.value?.roles.includes("PLAYER")),
);

watch(activeTab, (tab) => {
  if (!showStatsTab.value) return;
  if (route.query.tab !== tab) {
    router.replace({ query: { ...route.query, tab } });
  }
});

const fetchGameLog = (append = false) => {
  if (!userId.value) return;
  if (!append) gameLogPage.value = 1;
  return publicProfileStore.getUserGameLog(
    userId.value,
    {
      ...scope.value,
      page: gameLogPage.value,
      pageSize: gameLogPageSize,
    },
    append,
  );
};

const loadMoreGameLog = () => {
  if (
    userGameLogLoading.value ||
    userGameLog.value.length >= (userGameLogMeta.value?.total ?? 0)
  ) {
    return;
  }
  gameLogPage.value += 1;
  fetchGameLog(true);
};

const onScopeChange = (next: ScopeFilterValue) => {
  scope.value = next;
  if (!userId.value || !showStatsTab.value) return;
  publicProfileStore.getUserStats(userId.value, next);
  fetchGameLog(false);
};

const loadAllUserData = async () => {
  publicProfileStore.resetUser();
  scope.value = {
    seasonId: null,
    ageCategoryId: null,
    seriesId: null,
    editionId: null,
  };
  gameLogPage.value = 1;

  if (!userId.value) return;
  const loaded = await publicProfileStore.getUser(userId.value);
  if (!loaded) return;

  if (loaded.hasPlayerStats || loaded.roles.includes("PLAYER")) {
    publicProfileStore.getUserStats(userId.value, scope.value);
    fetchGameLog(false);
  }
};

watch(userId, (nextId, prevId) => {
  if (nextId && nextId !== prevId) {
    loadAllUserData();
  }
});

onMounted(() => {
  loadAllUserData();
});

onBeforeUnmount(() => {
  publicProfileStore.resetUser();
});

const handleBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    navigateTo("/");
  }
};
</script>
