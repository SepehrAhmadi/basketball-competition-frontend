<template>
  <div class="px-3! flex flex-col min-h-[calc(100dvh-10rem)] pb-4">
    <div class="flex items-center gap-2 mt-2 mb-3">
      <NuxtLink
        to="/profile"
        class="inline-flex items-center gap-1 rounded-full border border-border/70 bg-card px-2.5 py-1 text-[11px] text-foreground hover:bg-accent/50 transition-colors"
      >
        <icon-arrow-right class="size-3.5" />
        <span>پروفایل</span>
      </NuxtLink>
      <h1 class="text-[13px] font-bold">اطلاعات شخصی</h1>
    </div>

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
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from "~/store/auth";

definePageMeta({
  middleware: ["auth"],
});

const authStore = useAuthStore();
const { canSetCoachInfo, canSetRefereeInfo, canSetPlayerInfo } =
  usePermissions();

const handleLogout = () => {
  if (authStore.loading) return;
  authStore.logout();
};
</script>
