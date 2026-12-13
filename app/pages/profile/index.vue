<template>
  <div class="px-3!">
    <Tabs v-model="activeTab" dir="rtl" class="mt-2 w-full">
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="games"
          class="rounded-full text-[10px] px-1.5 gap-1 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-date class="size-3.5 shrink-0" />
          بازی‌های من
        </TabsTrigger>
        <TabsTrigger
          value="leagues"
          class="rounded-full text-[10px] px-1.5 gap-1 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-cup class="size-3.5 shrink-0" />
          لیگ‌های من
        </TabsTrigger>
        <TabsTrigger
          value="organizations"
          class="rounded-full text-[10px] px-1.5 gap-1 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-building class="size-3.5 shrink-0" />
          سازمان‌ها
        </TabsTrigger>
        <TabsTrigger
          value="info"
          class="rounded-full text-[10px] px-1.5 gap-1 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-user class="size-3.5 shrink-0" />
          اطلاعات شخصی
        </TabsTrigger>
      </TabsList>

      <TabsContent value="games" class="mt-3">
        <view-profile-games />
      </TabsContent>

      <TabsContent value="leagues" class="mt-3">
        <view-profile-league />
      </TabsContent>

      <TabsContent value="organizations" class="mt-3">
        <view-profile-organization />
      </TabsContent>

      <TabsContent
        value="info"
        class="mt-3 flex flex-col min-h-[calc(100dvh-14.5rem)]"
      >
        <div>
          <view-profile-edit-profile />
          <div class="mt-6">
            <div class="flex items-center gap-2">
              <icon-document class="size-3.75 text-gray-500 dark:text-gray-300" />
              <div class="text-[11px] text-gray-500 dark:text-gray-300">
                اطلاعات تکمیلی
              </div>
            </div>
            <view-profile-coach v-if="canSetCoachInfo" />
            <view-profile-referee v-if="canSetRefereeInfo" />
            <view-profile-player v-if="canSetPlayerInfo" />
          </div>
        </div>

        <div class="mt-auto pt-6">
          <div class="pt-4 border-t border-border/60">
            <Button
              type="button"
              variant="outline"
              :disabled="authStore.loading"
              class="w-full h-11 rounded-xl border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-700 cursor-pointer"
              @click="handleLogout"
            >
              <Spinner v-if="authStore.loading" />
              <template v-else>
                <icon-logout class="size-4 ml-2" />
                <span>خروج از حساب کاربری</span>
              </template>
            </Button>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuthStore } from "~/store/auth";

const route = useRoute();
const authStore = useAuthStore();
const { canSetCoachInfo, canSetRefereeInfo, canSetPlayerInfo } =
  usePermissions();

type ProfileTab = "games" | "leagues" | "organizations" | "info";

const resolveTab = (raw: unknown): ProfileTab => {
  if (
    raw === "games" ||
    raw === "info" ||
    raw === "organizations" ||
    raw === "leagues"
  ) {
    return raw;
  }
  return "leagues";
};

const activeTab = ref<ProfileTab>(resolveTab(route.query.tab));

watch(
  () => route.query.tab,
  (nextTab) => {
    if (nextTab) {
      activeTab.value = resolveTab(nextTab);
    }
  },
);

const handleLogout = () => {
  if (authStore.loading) return;
  authStore.logout();
};

definePageMeta({
  middleware: ["auth"],
});
</script>
