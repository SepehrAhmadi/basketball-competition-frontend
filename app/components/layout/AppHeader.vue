<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useHandlerStore } from "~/store/handler";
import { useNotificationStore } from "~/store/notification";
import type { UserNotificationItem } from "~/store/notification/state";
import { useRequestStore } from "~/store/request";
import { getNotificationRoute } from "~/utils/notificationRoute";
import logoLight from "~/assets/img/logo.png";
import logoDark from "~/assets/img/logo-dark.png";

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

watch(
  tokenCookie,
  (val) => {
    if (import.meta.client) {
      syncRealtimeSession(Boolean(val));
    }
  },
);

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
    class="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b px-4 transition-all duration-300 sm:px-6"
    :class="
      props.scrolled
        ? 'border-border/60 bg-background/80 text-foreground backdrop-blur-md shadow-[0_1px_12px_-4px_rgba(0,0,0,0.08)] dark:shadow-[0_1px_14px_-4px_rgba(0,0,0,0.4)]'
        : 'border-transparent bg-transparent text-foreground'
    "
  >
    <img
      :src="theme === 'dark' ? logoDark : logoLight"
      alt="Logo"
      class="h-8.5 w-auto object-contain sm:h-9"
    />

    <div class="flex items-center gap-1.5 sm:gap-2">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="cursor-pointer rounded-full bg-transparent! hover:bg-transparent! dark:hover:bg-transparent! active:bg-transparent! text-foreground/85 hover:text-foreground active:scale-95"
        aria-label="Toggle theme"
        :aria-pressed="theme === 'dark'"
        @click="toggleTheme"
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
        @click="openNotifications"
      >
        <icon-bell class="size-5" aria-hidden="true" />
        <span
          v-if="notificationStore.unreadCount > 0"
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
        @click="goToProfile"
      >
        <icon-user class="size-5" aria-hidden="true" />
        <span
          v-if="requestStore.incomingPendingCount > 0"
          class="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center leading-none"
        >
          {{ requestBadgeText }}
        </span>
      </Button>
    </div>

    <layout-notification-drawer v-model:open="drawerOpen" />
  </header>
</template>
