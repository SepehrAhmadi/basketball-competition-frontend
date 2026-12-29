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

    <div class="mt-2 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
      <!-- Profile Card (exact same top & height as the 3 role cards on desktop) -->
      <div class="order-1 min-w-0 lg:col-span-5 lg:flex lg:flex-col">
        <view-profile-edit-profile class="mt-0! flex-1" />
      </div>

      <!-- Active Sessions (below profile on mobile; full-width row below cards on desktop) -->
      <div class="order-2 min-w-0 lg:order-3 lg:col-span-12">
        <view-profile-active-sessions />
      </div>

      <!-- Additional Info Cards (Coach, Referee, Player) -->
      <div class="order-3 min-w-0 lg:order-2 lg:col-span-7 lg:flex lg:flex-col">
        <div class="mb-2 flex items-center gap-2 lg:hidden">
          <icon-document class="size-3.75 text-gray-500 dark:text-gray-300" />
          <div class="text-[11px] font-medium text-gray-500 dark:text-gray-300">
            اطلاعات تکمیلی
          </div>
        </div>
        <div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:h-full">
          <view-profile-coach v-if="canSetCoachInfo" class="mt-0!" />
          <view-profile-referee v-if="canSetRefereeInfo" class="mt-0!" />
          <view-profile-player v-if="canSetPlayerInfo" class="mt-0!" />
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
