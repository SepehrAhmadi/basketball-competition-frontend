<template>
  <div class="px-3! pb-4">
    <div v-if="isPwaStandalone" class="flex items-center mt-2 mb-3">
      <NuxtLink
        to="/profile"
        class="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-1 text-[11px] text-foreground hover:bg-accent/50 transition-colors"
      >
        <icon-arrow-right class="size-3.5" />
        <span>بازگشت</span>
      </NuxtLink>
    </div>

    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      <div class="flex flex-col gap-4 lg:col-span-5 lg:sticky lg:top-20">
        <view-profile-edit-profile />
        <view-profile-active-sessions />
      </div>

      <div class="min-w-0 lg:col-span-7">
        <div class="flex items-center gap-2">
          <icon-document class="size-3.75 text-gray-500 dark:text-gray-300" />
          <div class="text-[11px] font-medium text-gray-500 dark:text-gray-300">
            اطلاعات تکمیلی
          </div>
        </div>
        <div class="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2">
          <view-profile-coach v-if="canSetCoachInfo" />
          <view-profile-referee v-if="canSetRefereeInfo" />
          <view-profile-player v-if="canSetPlayerInfo" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ["auth", "profile-layout"],
});

const { isPwaStandalone } = useViewport();

const { canSetCoachInfo, canSetRefereeInfo, canSetPlayerInfo } =
  usePermissions();
</script>
