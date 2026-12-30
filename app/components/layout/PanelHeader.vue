<script setup lang="ts">
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";

const route = useRoute();
const { theme, toggleTheme } = useTheme();
const {
  drawerOpen,
  badgeText,
  unreadCount,
  openNotifications,
} = useUserRealtime();
const { toggleSidebar } = useSidebar();

const pageTitle = computed(() => {
  const path = route.path;
  if (path === "/panel" || path === "/panel/") return "داشبورد";
  if (path.startsWith("/profile/games")) return "بازی‌های من";
  if (path.startsWith("/profile/leagues") || path.startsWith("/profile/league/"))
    return "لیگ‌های من";
  if (
    path.startsWith("/profile/organizations") ||
    path.startsWith("/profile/organization/")
  )
    return "سازمان‌ها و تیم‌ها";
  if (path.startsWith("/profile/requests")) return "درخواست‌ها و دعوت‌نامه‌ها";
  if (path.startsWith("/profile/info")) return "اطلاعات شخصی";
  if (path.startsWith("/panel/organizer/onboarding"))
    return "ساخت برگزارکننده جدید";
  if (path.startsWith("/panel/organizer/settings"))
    return "تنظیمات برگزارکننده";
  if (path.startsWith("/panel/organizer/roles")) return "مدیریت نقش‌ها";
  if (path.startsWith("/panel/organizer/members")) return "مدیریت همکاران";
  if (path.startsWith("/panel/organizer/seasons")) return "مدیریت فصل‌ها";
  if (path.startsWith("/panel/organizer/age-category-cutoffs"))
    return "حدنصاب‌های سنی";
  if (path.startsWith("/panel/organizer/league-series"))
    return "مدیریت سری لیگ‌ها";
  if (/^\/panel\/organizer\/leagues\/[^/]+\/teams\/?$/.test(path))
    return "مدیریت تیم‌های لیگ";
  if (path.startsWith("/panel/organizer/leagues"))
    return "مدیریت دوره‌های لیگ";
  if (path.startsWith("/panel/organizer/registration-requests"))
    return "درخواست‌های ثبت‌نام لیگ";
  if (/^\/panel\/organizer\/competition\/games\/[^/]+\/?$/.test(path))
    return "اسکورشیت بازی";
  if (path.startsWith("/panel/organizer/competition"))
    return "مدیریت مسابقات";
  return "پنل کاربری";
});
</script>

<template>
  <header
    class="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-white px-4 dark:border-sidebar-border dark:bg-sidebar lg:h-16 lg:px-6"
  >
    <div class="flex min-w-0 items-center gap-2.5">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="cursor-pointer rounded-full md:hidden"
        aria-label="باز کردن منوی پنل"
        @click="toggleSidebar"
      >
        <icon-menu class="size-5" aria-hidden="true" />
      </Button>

      <SidebarTrigger
        class="hidden cursor-pointer rounded-full md:inline-flex"
        aria-label="باز و بسته کردن سایدبار"
      />

      <h1 class="truncate text-sm font-bold text-foreground lg:text-base">
        {{ pageTitle }}
      </h1>
    </div>

    <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
      <Button
        as-child
        variant="outline"
        size="sm"
        class="h-8.5 gap-1.5 rounded-full border-border bg-muted/60 px-3.5 text-xs font-medium text-foreground shadow-none hover:bg-muted"
      >
        <NuxtLink to="/competitions" aria-label="بازگشت به سایت مسابقات">
          <icon-globe class="size-4" aria-hidden="true" />
          <span class="hidden sm:inline">سایت مسابقات</span>
        </NuxtLink>
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="cursor-pointer rounded-full text-foreground/85 hover:text-foreground"
        aria-label="تغییر تم"
        :aria-pressed="theme === 'dark'"
        @click="toggleTheme"
      >
        <icon-moon v-if="theme === 'dark'" class="size-5" aria-hidden="true" />
        <icon-sun v-else class="size-5" aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="relative cursor-pointer rounded-full text-foreground/85 hover:text-foreground"
        aria-label="اعلان‌ها"
        @click="openNotifications"
      >
        <icon-bell class="size-5" aria-hidden="true" />
        <span
          v-if="unreadCount > 0"
          class="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold leading-none text-white"
        >
          {{ badgeText }}
        </span>
      </Button>
    </div>

    <layout-notification-drawer v-model:open="drawerOpen" />
  </header>
</template>
