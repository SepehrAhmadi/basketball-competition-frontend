<script setup lang="ts">
import logoLight from "~/assets/img/logo.png";
import logoDark from "~/assets/img/logo-dark.png";

defineProps<{
  theme: "light" | "dark";
  unreadCount: number;
  badgeText: string;
  incomingPendingCount: number;
  requestBadgeText: string;
}>();

const emit = defineEmits<{
  (e: "toggleTheme"): void;
  (e: "openNotifications"): void;
  (e: "goToProfile"): void;
}>();
</script>

<template>
  <div class="mx-auto flex h-14 w-full items-center justify-between gap-4 lg:hidden">
    <NuxtLink
      to="/hub"
      class="flex shrink-0 items-center"
      aria-label="صفحه اصلی"
    >
      <img
        :src="theme === 'dark' ? logoDark : logoLight"
        alt="Logo"
        class="h-8.5 w-auto object-contain sm:h-9"
      />
    </NuxtLink>

    <div class="flex items-center gap-1.5 sm:gap-2">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="cursor-pointer rounded-full bg-transparent! hover:bg-transparent! dark:hover:bg-transparent! active:bg-transparent! text-foreground/85 hover:text-foreground active:scale-95"
        aria-label="Toggle theme"
        :aria-pressed="theme === 'dark'"
        @click="emit('toggleTheme')"
      >
        <icon-moon v-if="theme === 'dark'" class="size-5" aria-hidden="true" />
        <icon-sun v-else class="size-5" aria-hidden="true" />
        <span class="sr-only">Toggle theme</span>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="relative cursor-pointer rounded-full bg-transparent! hover:bg-transparent! dark:hover:bg-transparent! active:bg-transparent! text-foreground/85 hover:text-foreground active:scale-95"
        aria-label="اعلان‌ها"
        @click="emit('openNotifications')"
      >
        <icon-bell class="size-5" aria-hidden="true" />
        <span
          v-if="unreadCount > 0"
          class="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-red-600 text-white text-[9px] font-bold flex items-center justify-center leading-none"
        >
          {{ badgeText }}
        </span>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="relative cursor-pointer rounded-full bg-transparent! hover:bg-transparent! dark:hover:bg-transparent! active:bg-transparent! text-foreground/85 hover:text-foreground active:scale-95"
        aria-label="پروفایل"
        @click="emit('goToProfile')"
      >
        <icon-user class="size-5" aria-hidden="true" />
        <span
          v-if="incomingPendingCount > 0"
          class="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center leading-none"
        >
          {{ requestBadgeText }}
        </span>
      </Button>
    </div>
  </div>
</template>
