<template>
  <div class="px-3! pb-4">
    <div class="flex items-center mt-2 mb-3">
      <NuxtLink
        to="/profile"
        class="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-1 text-[11px] text-foreground hover:bg-accent/50 transition-colors"
      >
        <icon-arrow-right class="size-3.5" />
        <span>بازگشت</span>
      </NuxtLink>
    </div>

    <div>
      <view-profile-edit-profile />
      <view-profile-active-sessions />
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
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ["auth"],
});

const { canSetCoachInfo, canSetRefereeInfo, canSetPlayerInfo } =
  usePermissions();
</script>
