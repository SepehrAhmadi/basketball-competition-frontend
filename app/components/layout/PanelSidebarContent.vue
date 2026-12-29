<script setup lang="ts">
import { computed, defineAsyncComponent, ref, type Component } from "vue";
import logoLight from "~/assets/img/logo.png";
import logoDark from "~/assets/img/logo-dark.png";
import defaultAvatar from "~/assets/img/avatar.png";
import IconHome from "~/components/icon/home.vue";
import IconDate from "~/components/icon/date.vue";
import IconCup from "~/components/icon/cup.vue";
import IconBuilding from "~/components/icon/building.vue";
import IconInbox from "~/components/icon/inbox.vue";
import IconUser from "~/components/icon/user.vue";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { useAuthStore } from "~/store/auth";
import { useRequestStore } from "~/store/request";
import { useUserStore } from "~/store/user";

const LazyPanelOrganizerSection = defineAsyncComponent(
  () => import("~/components/view/organizer/PanelOrganizerSection.vue"),
);

const route = useRoute();
const { theme } = useTheme();
const { isPwaStandalone } = useViewport();
const authStore = useAuthStore();
const userStore = useUserStore();
const requestStore = useRequestStore();
const { setOpenMobile, state, isMobile } = useSidebar();

const logoutDialogOpen = ref(false);

interface PanelNavItem {
  key: "dashboard" | "games" | "leagues" | "organizations" | "requests" | "info";
  to: string;
  prefixes: string[];
  exact?: boolean;
  label: string;
  icon: Component;
}

const personalItems: PanelNavItem[] = [
  {
    key: "dashboard",
    to: "/panel",
    prefixes: ["/panel"],
    exact: true,
    label: "داشبورد",
    icon: IconHome,
  },
  {
    key: "games",
    to: "/profile/games",
    prefixes: ["/profile/games"],
    label: "بازی‌های من",
    icon: IconDate,
  },
  {
    key: "leagues",
    to: "/profile/leagues",
    prefixes: ["/profile/leagues", "/profile/league/"],
    label: "لیگ‌های من",
    icon: IconCup,
  },
  {
    key: "organizations",
    to: "/profile/organizations",
    prefixes: ["/profile/organizations", "/profile/organization/"],
    label: "سازمان‌ها",
    icon: IconBuilding,
  },
  {
    key: "requests",
    to: "/profile/requests",
    prefixes: ["/profile/requests"],
    label: "درخواست‌ها",
    icon: IconInbox,
  },
  {
    key: "info",
    to: "/profile/info",
    prefixes: ["/profile/info"],
    label: "اطلاعات شخصی",
    icon: IconUser,
  },
];

const isItemActive = (item: PanelNavItem) => {
  if (item.exact) {
    return route.path === item.to || route.path === `${item.to}/`;
  }
  return item.prefixes.some(
    (prefix) =>
      route.path === prefix ||
      (prefix.endsWith("/")
        ? route.path.startsWith(prefix)
        : route.path.startsWith(`${prefix}/`)),
  );
};

const showOrganizerSection = computed(
  () => !isPwaStandalone.value || route.path.startsWith("/panel/organizer"),
);

const homeTarget = computed(() => (isPwaStandalone.value ? "/hub" : "/"));

const closeMobile = () => {
  setOpenMobile(false);
};

const handleLogout = () => {
  if (authStore.loading) return;
  logoutDialogOpen.value = false;
  authStore.logout();
};
</script>

<template>
  <SidebarHeader
    class="flex h-14 justify-center border-b border-border bg-white px-3 group-data-[collapsible=icon]:px-1.5 dark:border-sidebar-border dark:bg-sidebar lg:h-16"
  >
    <NuxtLink
      :to="homeTarget"
      class="flex items-center justify-center rounded-xl px-1 py-0.5 transition-all group-data-[collapsible=icon]:px-0"
      aria-label="صفحه اصلی"
      @click="closeMobile"
    >
      <img
        :src="theme === 'dark' ? logoDark : logoLight"
        alt="Logo"
        class="h-8 w-auto object-contain group-data-[collapsible=icon]:h-7 group-data-[collapsible=icon]:w-7 group-data-[collapsible=icon]:object-cover group-data-[collapsible=icon]:object-right"
      />
    </NuxtLink>
  </SidebarHeader>

  <SidebarContent class="overflow-x-hidden bg-white py-2 dark:bg-sidebar">
    <SidebarGroup>
      <SidebarGroupLabel class="gap-1.5">
        <icon-user class="size-3.5 shrink-0" aria-hidden="true" />
        <span>حساب و فعالیت من</span>
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem v-for="item in personalItems" :key="item.key">
            <SidebarMenuButton
              as-child
              :tooltip="item.label"
              :is-active="isItemActive(item)"
              :class="
                cn(
                  'rounded-xl text-xs transition-colors',
                  isItemActive(item) &&
                    'bg-primary! font-semibold text-white! shadow-xs hover:bg-primary/95! hover:text-white!',
                )
              "
            >
              <NuxtLink :to="item.to" @click="closeMobile">
                <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </SidebarMenuButton>

            <SidebarMenuBadge
              v-if="item.key === 'requests' && requestStore.incomingPendingCount > 0"
              class="rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white group-data-[collapsible=icon]:hidden"
            >
              {{
                requestStore.incomingPendingCount > 99
                  ? "99+"
                  : requestStore.incomingPendingCount
              }}
            </SidebarMenuBadge>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>

    <SidebarSeparator v-if="showOrganizerSection" />

    <LazyPanelOrganizerSection v-if="showOrganizerSection" />
  </SidebarContent>

  <SidebarFooter
    class="overflow-x-hidden border-t border-sidebar-border bg-white p-3 group-data-[collapsible=icon]:p-2 dark:bg-sidebar"
  >
    <div
      class="mb-2 flex items-center gap-2.5 rounded-2xl border border-border/60 bg-border/50 px-2.5 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-transparent group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:py-1 dark:border-transparent dark:bg-muted/50"
    >
      <Avatar class="size-9 shrink-0 border border-border/60 group-data-[collapsible=icon]:size-8">
        <AvatarImage
          :src="userStore.userProfile?.avatarUrl || defaultAvatar"
          alt="آواتار کاربر"
        />
        <AvatarFallback class="bg-primary text-xs font-bold text-white">
          {{ userStore.userProfile?.fullName?.trim()?.charAt(0) || "ک" }}
        </AvatarFallback>
      </Avatar>

      <div class="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
        <div class="truncate text-xs font-bold text-foreground">
          {{ userStore.userProfile?.fullName || "حساب کاربری" }}
        </div>
        <div
          v-if="userStore.userProfile?.phone"
          class="truncate text-[10.5px] text-muted-foreground"
          dir="ltr"
        >
          {{ userStore.userProfile.phone }}
        </div>
      </div>
    </div>

    <Tooltip>
      <TooltipTrigger as-child>
        <button
          type="button"
          :disabled="authStore.loading"
          aria-label="خروج از حساب کاربری"
          class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60 group-data-[collapsible=icon]:px-0 dark:text-red-400 dark:hover:bg-red-950/40"
          @click="logoutDialogOpen = true"
        >
          <Spinner v-if="authStore.loading" class="size-4 shrink-0" />
          <icon-logout v-else class="size-4 shrink-0" aria-hidden="true" />
          <span class="group-data-[collapsible=icon]:hidden">خروج از حساب کاربری</span>
        </button>
      </TooltipTrigger>
      <TooltipContent
        side="left"
        align="center"
        :hidden="state !== 'collapsed' || isMobile"
      >
        خروج از حساب کاربری
      </TooltipContent>
    </Tooltip>

    <AlertDialog
      :open="logoutDialogOpen"
      @update:open="(v) => (logoutDialogOpen = v)"
    >
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>خروج از حساب کاربری</AlertDialogTitle>
          <AlertDialogDescription>
            آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
            :disabled="authStore.loading"
            @click="handleLogout"
          >
            <Spinner v-if="authStore.loading" />
            <span v-else>بله، خارج شو</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </SidebarFooter>
</template>
