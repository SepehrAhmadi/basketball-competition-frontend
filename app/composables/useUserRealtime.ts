import { computed, onBeforeUnmount, onMounted, watch } from "vue";
import { useHandlerStore } from "~/store/handler";
import { useNotificationStore } from "~/store/notification";
import type { UserNotificationItem } from "~/store/notification/state";
import { useRequestStore } from "~/store/request";
import { getNotificationRoute } from "~/utils/notificationRoute";

let activeConsumers = 0;
let lastSyncedToken: string | null = null;
let boundSocketHandler: ((payload: UserNotificationItem) => void) | null = null;

export function useUserRealtime() {
  const route = useRoute();
  const router = useRouter();
  const handlerStore = useHandlerStore();
  const notificationStore = useNotificationStore();
  const requestStore = useRequestStore();
  const { $socket } = useNuxtApp();

  const tokenCookie = useCookie<string | null>("token");
  const isLoggedIn = computed(() => Boolean(tokenCookie.value));
  const drawerOpen = useState<boolean>("notification-drawer-open", () => false);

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

  const openNotifications = () => {
    if (!isLoggedIn.value) {
      router.push({ path: "/auth", query: { redirect: route.fullPath } });
      return;
    }
    drawerOpen.value = true;
  };

  const onIncomingNotification = (payload: UserNotificationItem) => {
    const isNew = notificationStore.pushIncoming(payload);
    requestStore.handleRealtimeNotification(payload);

    if (!isNew) return;
    if (
      payload.entityType !== "MEMBERSHIP_REQUEST" &&
      payload.entityType !== "ORGANIZER_MEMBER_INVITE"
    ) {
      return;
    }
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

  const syncRealtimeSession = (token: string | null, forceReconnect = false) => {
    if (!import.meta.client) return;

    if (!token) {
      lastSyncedToken = null;
      notificationStore.reset();
      requestStore.reset();
      if ($socket) {
        if (boundSocketHandler) {
          $socket.off("notification:new", boundSocketHandler);
          boundSocketHandler = null;
        }
        if ($socket.connected) {
          $socket.disconnect();
        }
      }
      return;
    }

    const tokenChanged = lastSyncedToken !== token;
    lastSyncedToken = token;

    if (tokenChanged || forceReconnect || !boundSocketHandler) {
      notificationStore.fetchUnreadCount();
      requestStore.fetchSummary();
    }

    if ($socket) {
      if (boundSocketHandler) {
        $socket.off("notification:new", boundSocketHandler);
      }
      boundSocketHandler = onIncomingNotification;
      $socket.on("notification:new", boundSocketHandler);

      if (forceReconnect || tokenChanged) {
        if ($socket.connected) {
          $socket.disconnect();
        }
        $socket.connect();
      } else if (!$socket.connected) {
        $socket.connect();
      }
    }
  };

  watch(tokenCookie, (val) => {
    if (import.meta.client) {
      syncRealtimeSession(val ?? null, Boolean(val));
    }
  });

  onMounted(() => {
    activeConsumers += 1;
    syncRealtimeSession(tokenCookie.value ?? null, false);
  });

  onBeforeUnmount(() => {
    activeConsumers = Math.max(0, activeConsumers - 1);
    if (activeConsumers === 0 && $socket && boundSocketHandler) {
      $socket.off("notification:new", boundSocketHandler);
      boundSocketHandler = null;
    }
  });

  return {
    isLoggedIn,
    drawerOpen,
    badgeText,
    requestBadgeText,
    openNotifications,
    unreadCount: computed(() => notificationStore.unreadCount),
    incomingPendingCount: computed(() => requestStore.incomingPendingCount),
  };
}
