<template>
  <div class="px-3!">
    <Tabs v-model="activeTab" dir="rtl" class="mt-2 w-full">
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="leagues"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-cup class="size-4" />
          لیگ‌های من
        </TabsTrigger>
        <TabsTrigger
          value="organizations"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-building class="size-4" />
          سازمان‌ها
        </TabsTrigger>
        <TabsTrigger
          value="info"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-user class="size-4" />
          اطلاعات شخصی
        </TabsTrigger>
      </TabsList>

      <TabsContent value="leagues" class="mt-3">
        <view-profile-league />
      </TabsContent>

      <TabsContent value="organizations" class="mt-3">
        <view-profile-organization />
      </TabsContent>

      <TabsContent value="info" class="mt-3">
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
      </TabsContent>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const { canSetCoachInfo, canSetRefereeInfo, canSetPlayerInfo } =
  usePermissions();

const activeTab = ref<"leagues" | "organizations" | "info">("leagues");

definePageMeta({
  middleware: ["auth"],
});
</script>
