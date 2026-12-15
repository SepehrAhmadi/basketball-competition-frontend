import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { UserNotificationItem, useNotificationState } from "./state";

type StateType = ReturnType<typeof useNotificationState>;

export function useNotificationActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const fetchList = async (options: { page?: number; append?: boolean } = {}) => {
    const axios = useApi();
    const targetPage =
      options.page ??
      (options.append
        ? Math.max(
            1,
            Math.floor(state.items.value.length / state.pageSize.value) + 1,
          )
        : 1);
    state.loading.value = true;

    try {
      const res = await axios.get("/notifications", {
        params: {
          page: targetPage,
          pageSize: state.pageSize.value,
          unreadOnly: true,
        },
      });
      const data = res.data.data;
      const incoming: UserNotificationItem[] = (data.items ?? []).filter(
        (i: UserNotificationItem) => !i.isRead,
      );

      if (options.append) {
        const existingIds = new Set(state.items.value.map((i) => i.id));
        state.items.value = [
          ...state.items.value,
          ...incoming.filter((i) => !existingIds.has(i.id)),
        ];
      } else {
        state.items.value = incoming;
      }

      state.total.value = data.total ?? 0;
      state.unreadCount.value = data.unreadCount ?? 0;
      state.page.value = data.page ?? targetPage;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در دریافت اعلان‌ها";
      handlerStore.setError(message);
    } finally {
      state.loading.value = false;
    }
  };

  const fetchUnreadCount = async () => {
    const axios = useApi();
    try {
      const res = await axios.get("/notifications/unread-count");
      state.unreadCount.value = res.data.data?.unreadCount ?? 0;
    } catch {
      // silent
    }
  };

  const markRead = async (id: number): Promise<boolean> => {
    if (state.markingAll.value || state.markingIds.value.includes(id)) {
      return false;
    }

    const removedIndex = state.items.value.findIndex((i) => i.id === id);
    const removedItem =
      removedIndex !== -1 ? state.items.value[removedIndex] : null;
    const prevTotal = state.total.value;
    const prevUnreadCount = state.unreadCount.value;

    // Optimistic removal so swipe/dismiss feels instant
    if (removedItem) {
      state.items.value = state.items.value.filter((i) => i.id !== id);
      state.total.value = Math.max(0, state.total.value - 1);
    }
    if (state.unreadCount.value > 0) {
      state.unreadCount.value -= 1;
    }

    const axios = useApi();
    state.markingIds.value = [...state.markingIds.value, id];
    try {
      await axios.patch(`/notifications/${id}/read`);
      return true;
    } catch (err: any) {
      // Roll back on failure
      if (removedItem && !state.items.value.some((i) => i.id === id)) {
        const restored = [...state.items.value];
        restored.splice(
          Math.min(removedIndex, restored.length),
          0,
          removedItem,
        );
        state.items.value = restored;
      }
      state.total.value = prevTotal;
      state.unreadCount.value = prevUnreadCount;
      const message =
        err.response?.data?.message || "خطا در ثبت خوانده شدن اعلان";
      handlerStore.setError(message);
      return false;
    } finally {
      state.markingIds.value = state.markingIds.value.filter((x) => x !== id);
    }
  };

  const markAllRead = async (): Promise<boolean> => {
    if (state.markingAll.value) return false;
    const axios = useApi();
    state.markingAll.value = true;
    try {
      await axios.patch("/notifications/read-all");
      state.items.value = [];
      state.total.value = 0;
      state.unreadCount.value = 0;
      state.page.value = 1;
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در خواندن اعلان‌ها";
      handlerStore.setError(message);
      return false;
    } finally {
      state.markingAll.value = false;
    }
  };

  const pushIncoming = (notification: UserNotificationItem): boolean => {
    if (notification.scope !== "USER" || notification.isRead) return false;
    if (state.items.value.some((i) => i.id === notification.id)) return false;

    state.items.value = [notification, ...state.items.value];
    state.total.value += 1;
    state.unreadCount.value += 1;
    return true;
  };

  const reset = () => {
    state.items.value = [];
    state.total.value = 0;
    state.unreadCount.value = 0;
    state.page.value = 1;
  };

  return {
    fetchList,
    fetchUnreadCount,
    markRead,
    markAllRead,
    pushIncoming,
    reset,
  };
}
