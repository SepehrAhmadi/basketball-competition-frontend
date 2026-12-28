<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useHandlerStore } from "~/store/handler";
import { useNotificationStore } from "~/store/notification";
import type { UserNotificationItem } from "~/store/notification/state";
import { useRequestStore } from "~/store/request";
import { getNotificationRoute } from "~/utils/notificationRoute";
import AppHeaderMobile from "./AppHeaderMobile.vue";
import AppHeaderDesktop from "./AppHeaderDesktop.vue";

const props = defineProps<{ scrolled?: boolean }>();

const route = useRoute();
const router = useRouter();
const handlerStore = useHandlerStore();
const notificationStore = useNotificationStore();
const requestStore = useRequestStore();
const { $socket } = useNuxtApp();

type Theme = "light" | "dark";

const THEME_KEY = "theme";
const DEFAULT_THEME: Theme = "light";

const theme = ref<Theme>(DEFAULT_THEME);
const drawerOpen = ref(false);

const tokenCookie = useCookie<string | null>("token");
const isLoggedIn = computed(() => Boolean(tokenCookie.value));

const badgeText = computed(() =>
  notificationStore.unreadCount > 99
    ? "99+"
    : String(notificationStore.unreadCount),
);

const requestBadgeText = computed(() =>
  requestStore.incomingPendingCount > 99
    ? "99+"
    : String(requestStore.incomingPendingCount),
);

const applyTheme = (value: Theme) => {
  const root = document.documentElement;
  if (value === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
};

const setTheme = (value: Theme) => {
  theme.value = value;
  applyTheme(value);
  localStorage.setItem(THEME_KEY, value);
};

const toggleTheme = () => {
  setTheme(theme.value === "dark" ? "light" : "dark");
};

const goToProfile = () => {
  router.push(isLoggedIn.value ? "/profile" : "/auth");
};

const openNotifications = () => {
  if (!isLoggedIn.value) {
    router.push("/auth");
    return;
  }
  drawerOpen.value = true;
};

const onIncomingNotification = (payload: UserNotificationItem) => {
  const isNew = notificationStore.pushIncoming(payload);
  requestStore.handleRealtimeNotification(payload);

  if (!isNew) return;
  if (payload.entityType !== "MEMBERSHIP_REQUEST") return;
  if (drawerOpen.value) return;

  const targetRoute = getNotificationRoute(payload);
  if (!targetRoute || route.path === targetRoute) return;

  const variant =
    payload.action === "accept"
      ? "success"
      : payload.action === "reject" || payload.action === "cancel"
        ? "warning"
        : "info";

  handlerStore.pushActionToast({
    id: `notif-${payload.id}`,
    variant,
    title: payload.title,
    description: payload.message,
    actionLabel: "مشاهده",
    to: targetRoute,
    onAction: () => {
      void notificationStore.markRead(payload.id);
    },
  });
};

const syncRealtimeSession = (hasToken: boolean) => {
  if (!hasToken) {
    notificationStore.reset();
    requestStore.reset();
    if ($socket?.connected) {
      $socket.disconnect();
    }
    return;
  }

  notificationStore.fetchUnreadCount();
  requestStore.fetchSummary();
  if ($socket) {
    $socket.off("notification:new", onIncomingNotification);
    $socket.on("notification:new", onIncomingNotification);
    if ($socket.connected) {
      $socket.disconnect();
    }
    $socket.connect();
  }
};

watch(tokenCookie, (val) => {
  if (import.meta.client) {
    syncRealtimeSession(Boolean(val));
  }
});

onMounted(() => {
  const saved = localStorage.getItem(THEME_KEY);
  const next: Theme =
    saved === "dark" || saved === "light" ? saved : DEFAULT_THEME;

  theme.value = next;
  applyTheme(next);

  syncRealtimeSession(isLoggedIn.value);
});

onBeforeUnmount(() => {
  if ($socket) {
    $socket.off("notification:new", onIncomingNotification);
  }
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
      :unread-count="notificationStore.unreadCount"
      :badge-text="badgeText"
      :incoming-pending-count="requestStore.incomingPendingCount"
      :request-badge-text="requestBadgeText"
      @toggle-theme="toggleTheme"
      @open-notifications="openNotifications"
      @go-to-profile="goToProfile"
    />

    <AppHeaderDesktop
      :theme="theme"
      :is-logged-in="isLoggedIn"
      :unread-count="notificationStore.unreadCount"
      :badge-text="badgeText"
      :incoming-pending-count="requestStore.incomingPendingCount"
      :request-badge-text="requestBadgeText"
      @toggle-theme="toggleTheme"
      @open-notifications="openNotifications"
      @go-to-profile="goToProfile"
    />

    <layout-notification-drawer v-model:open="drawerOpen" />
  </header>
</template>
