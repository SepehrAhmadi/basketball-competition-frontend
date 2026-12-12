import { useApi } from "~/composables/useApi";
import { useHandlerStore } from "../handler";
import type { UserNotificationItem, useNotificationState } from "./state";

type StateType = ReturnType<typeof useNotificationState>;

export function useNotificationActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const fetchList = async (options: { page?: number; append?: boolean } = {}) => {
    const axios = useApi();
    const targetPage = options.page ?? 1;
    state.loading.value = true;

    try {
      const res = await axios.get("/notifications", {
        params: { page: targetPage, pageSize: state.pageSize.value },
      });
      const data = res.data.data;
      const incoming: UserNotificationItem[] = data.items ?? [];

      if (options.append && targetPage > 1) {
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
    const target = state.items.value.find((i) => i.id === id);
    if (target?.isRead) return true;
    if (state.markingAll.value || state.markingIds.value.includes(id)) {
      return false;
    }

    const axios = useApi();
    state.markingIds.value = [...state.markingIds.value, id];
    try {
      await axios.patch(`/notifications/${id}/read`);
      if (target) {
        target.isRead = true;
      }
      if (state.unreadCount.value > 0) {
        state.unreadCount.value -= 1;
      }
      return true;
    } catch {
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
      state.items.value.forEach((i) => {
        i.isRead = true;
      });
      state.unreadCount.value = 0;
      return true;
    } catch (err: any) {
      const message = err.response?.data?.message || "خطا در خواندن اعلان‌ها";
      handlerStore.setError(message);
      return false;
    } finally {
      state.markingAll.value = false;
    }
  };

  const pushIncoming = (notification: UserNotificationItem) => {
    if (notification.scope !== "USER") return;
    if (state.items.value.some((i) => i.id === notification.id)) return;

    state.items.value = [notification, ...state.items.value];
    state.total.value += 1;
    if (!notification.isRead) {
      state.unreadCount.value += 1;
    }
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
