<script setup lang="ts">
import { onMounted } from "vue";
import AppHeaderMobile from "./AppHeaderMobile.vue";
import AppHeaderDesktop from "./AppHeaderDesktop.vue";

const props = defineProps<{ scrolled?: boolean }>();

const router = useRouter();
const { isPwaStandalone } = useViewport();
const { theme, initTheme, toggleTheme } = useTheme();
const {
  isLoggedIn,
  drawerOpen,
  badgeText,
  requestBadgeText,
  openNotifications,
  unreadCount,
  incomingPendingCount,
} = useUserRealtime();

const goToProfile = () => {
  const target = isPwaStandalone.value ? "/profile" : "/panel";
  if (!isLoggedIn.value) {
    router.push({ path: "/auth", query: { redirect: target } });
    return;
  }
  router.push(target);
};

onMounted(() => {
  initTheme();
});
</script>

<template>
  <header
    class="sticky top-0 z-30 border-b px-4 transition-all duration-300 sm:px-6 lg:px-8"
    :class="
      props.scrolled
        ? 'border-border/60 bg-background/80 text-foreground backdrop-blur-md shadow-[0_1px_12px_-4px_rgba(0,0,0,0.08)] dark:shadow-[0_1px_14px_-4px_rgba(0,0,0,0.4)]'
        : 'border-transparent bg-transparent text-foreground'
    "
  >
    <AppHeaderMobile
      :theme="theme"
      :unread-count="unreadCount"
      :badge-text="badgeText"
      :incoming-pending-count="incomingPendingCount"
      :request-badge-text="requestBadgeText"
      @toggle-theme="toggleTheme"
      @open-notifications="openNotifications"
      @go-to-profile="goToProfile"
    />

    <AppHeaderDesktop
      :theme="theme"
      :is-logged-in="isLoggedIn"
      :unread-count="unreadCount"
      :badge-text="badgeText"
      :incoming-pending-count="incomingPendingCount"
      :request-badge-text="requestBadgeText"
      @toggle-theme="toggleTheme"
      @open-notifications="openNotifications"
      @go-to-profile="goToProfile"
    />

    <layout-notification-drawer v-model:open="drawerOpen" />
  </header>
</template>
