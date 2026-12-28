<script setup lang="ts">
import logoLight from "~/assets/img/logo.png";
import logoDark from "~/assets/img/logo-dark.png";

defineProps<{
  theme: "light" | "dark";
  isLoggedIn: boolean;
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

const route = useRoute();

const navItems = [
  { label: "مسابقات", to: "/competitions" },
  { label: "زمان‌بندی", to: "/schedule" },
  { label: "گزارشات", to: "/reports" },
  { label: "باشگاه‌ها", to: "/directory" },
];

const isNavActive = (to: string) =>
  route.path === to || route.path.startsWith(`${to}/`);
</script>

<template>
  <div class="mx-auto hidden h-16 w-full max-w-[1440px] items-center justify-between gap-4 lg:flex">
    <!-- Right side (RTL): Logo + Desktop Nav right next to Logo -->
    <div class="flex items-center gap-6">
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center"
        aria-label="صفحه اصلی"
      >
        <img
          :src="theme === 'dark' ? logoDark : logoLight"
          alt="Logo"
          class="h-9 w-auto object-contain"
        />
      </NuxtLink>

      <nav
        aria-label="ناوبری اصلی"
        class="flex items-center gap-1"
      >
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200"
          :class="
            isNavActive(item.to)
              ? 'bg-primary text-white font-semibold shadow-xs'
              : 'text-foreground/75 hover:bg-muted/70 hover:text-foreground'
          "
        >
          {{ item.label }}
        </NuxtLink>
      </nav>
    </div>

    <!-- Left side (RTL): Theme, Notifications (logged-in only), User Panel / Login -->
    <div class="flex items-center gap-2">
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
        v-if="isLoggedIn"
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
        :variant="isLoggedIn ? 'outline' : 'default'"
        size="sm"
        class="relative inline-flex cursor-pointer items-center gap-2 rounded-full px-4 h-9 text-xs font-semibold"
        :class="
          isLoggedIn
            ? 'bg-card border-border/70 hover:bg-muted/70'
            : 'bg-primary text-white hover:bg-primary/90 dark:text-white'
        "
        @click="emit('goToProfile')"
      >
        <icon-user class="size-4" aria-hidden="true" />
        <span>{{ isLoggedIn ? "پنل کاربری" : "ورود / ثبت‌نام" }}</span>
        <span
          v-if="isLoggedIn && incomingPendingCount > 0"
          class="inline-flex min-w-4.5 h-4.5 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold items-center justify-center leading-none"
        >
          {{ requestBadgeText }}
        </span>
      </Button>
    </div>
  </div>
</template>
