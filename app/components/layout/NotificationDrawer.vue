<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useNotificationStore } from "~/store/notification";
import type { UserNotificationItem } from "~/store/notification/state";

const open = defineModel<boolean>("open", { default: false });

const router = useRouter();
const notificationStore = useNotificationStore();
const expandedId = ref<number | null>(null);

const hasMore = computed(
  () => notificationStore.items.length < notificationStore.total,
);

const ACTION_LABELS: Record<string, string> = {
  create: "ثبت جدید",
  update: "ویرایش",
  delete: "حذف",
  restore: "بازیابی",
  status_change: "تغییر وضعیت",
  result: "نتیجه بازی",
  password_reset: "تغییر رمز",
  invite: "دعوت به تیم",
  accept: "تأیید درخواست",
  reject: "رد درخواست",
  cancel: "لغو درخواست",
};

const getActionLabel = (action: string) => ACTION_LABELS[action] ?? action;

const getNotificationRoute = (item: UserNotificationItem): string | null => {
  const routeMeta = item.metadata?.route;
  if (routeMeta === "/profile?tab=requests" || item.entityType === "MEMBERSHIP_REQUEST") {
    return "/profile/requests";
  }
  if (typeof routeMeta === "string" && routeMeta.startsWith("/")) {
    return routeMeta;
  }
  return null;
};

const openNotificationTarget = async (item: UserNotificationItem) => {
  const route = getNotificationRoute(item);
  if (!route) return;
  if (
    !item.isRead &&
    !notificationStore.markingAll &&
    !notificationStore.markingIds.includes(item.id)
  ) {
    await notificationStore.markRead(item.id);
  }
  open.value = false;
  await router.push(route);
};

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const formatFullDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const onSelectItem = async (item: UserNotificationItem) => {
  expandedId.value = expandedId.value === item.id ? null : item.id;
  if (
    !item.isRead &&
    !notificationStore.markingAll &&
    !notificationStore.markingIds.includes(item.id)
  ) {
    await notificationStore.markRead(item.id);
  }
};

const loadMore = () => {
  if (notificationStore.loading) return;
  notificationStore.fetchList({
    page: notificationStore.page + 1,
    append: true,
  });
};

watch(open, (isOpen) => {
  if (isOpen) {
    notificationStore.fetchList({ page: 1 });
  } else {
    expandedId.value = null;
  }
});
</script>

<template>
  <Drawer v-model:open="open">
    <DrawerContent class="h-dvh! max-h-dvh! top-0! mt-0! rounded-none!">
      <div dir="rtl" class="flex flex-col h-full overflow-hidden">
        <DrawerHeader>
          <div class="flex items-center justify-between gap-2">
            <div class="text-right">
              <DrawerTitle>اعلان‌ها</DrawerTitle>
              <DrawerDescription>
                <span v-if="notificationStore.unreadCount > 0">
                  {{ notificationStore.unreadCount }} اعلان خوانده‌نشده دارید
                </span>
                <span v-else>همه اعلان‌های شما خوانده شده‌اند</span>
              </DrawerDescription>
            </div>
            <div class="flex items-center gap-1.5">
              <Button
                v-if="notificationStore.unreadCount > 0"
                type="button"
                variant="outline"
                size="sm"
                class="h-8 px-2.5 text-[11px]"
                :disabled="notificationStore.markingAll || notificationStore.loading"
                @click="notificationStore.markAllRead()"
              >
                <icon-spinner
                  v-if="notificationStore.markingAll"
                  class="size-3.5 ml-1"
                />
                <icon-check-double v-else class="size-3.5 ml-1" />
                خواندن همه
              </Button>

              <DrawerClose as-child>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  class="rounded-full cursor-pointer"
                  aria-label="بستن"
                >
                  <icon-close class="size-5" />
                </Button>
              </DrawerClose>
            </div>
          </div>
        </DrawerHeader>

        <div class="flex-1 overflow-y-auto px-4 pb-2 space-y-2.5">
          <div
            v-if="notificationStore.loading && notificationStore.items.length === 0"
            class="flex items-center justify-center py-12 text-muted-foreground"
          >
            <icon-spinner class="size-6" />
          </div>

          <div
            v-else-if="notificationStore.items.length === 0"
            class="flex flex-col items-center justify-center gap-2 py-16 text-muted-foreground"
          >
            <icon-bell class="size-9 opacity-40" />
            <span class="text-xs">هنوز اعلانی برای شما ثبت نشده است</span>
          </div>

          <template v-else>
            <button
              v-for="item in notificationStore.items"
              :key="item.id"
              type="button"
              :disabled="
                notificationStore.markingAll ||
                notificationStore.markingIds.includes(item.id)
              "
              class="w-full text-right rounded-xl border p-3 transition-colors cursor-pointer disabled:opacity-60"
              :class="
                !item.isRead
                  ? 'border-primary/30 bg-primary/5 hover:bg-primary/10'
                  : 'border-border/70 bg-card hover:bg-accent/50'
              "
              @click="onSelectItem(item)"
            >
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span
                    v-if="!item.isRead"
                    class="size-2 rounded-full bg-primary shrink-0"
                  />
                  <span class="text-xs font-bold text-foreground truncate">
                    {{ item.title }}
                  </span>
                </div>
                <span class="text-[10px] text-muted-foreground shrink-0">
                  {{ formatDate(item.createdAt) }}
                </span>
              </div>

              <p
                class="mt-1.5 text-[11px] leading-relaxed text-muted-foreground"
                :class="expandedId === item.id ? '' : 'line-clamp-2'"
              >
                {{ item.message }}
              </p>

              <div
                v-if="expandedId === item.id"
                class="mt-2.5 pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted-foreground"
              >
                <div class="flex items-center gap-2">
                  <span class="rounded-md bg-muted px-2 py-0.5 text-foreground/80">
                    {{ getActionLabel(item.action) }}
                  </span>
                  <span
                    v-if="getNotificationRoute(item)"
                    role="button"
                    tabindex="0"
                    class="rounded-md bg-primary/10 dark:bg-blue-500/20 px-2 py-0.5 text-primary dark:text-blue-200 font-semibold hover:bg-primary/20 dark:hover:bg-blue-500/30 transition-colors cursor-pointer"
                    @click.stop="openNotificationTarget(item)"
                    @keydown.enter.stop="openNotificationTarget(item)"
                  >
                    مشاهده درخواست‌ها
                  </span>
                </div>
                <span>{{ formatFullDate(item.createdAt) }}</span>
              </div>
            </button>

            <div v-if="hasMore" class="pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                class="w-full text-xs flex items-center justify-center gap-1.5"
                :disabled="notificationStore.loading"
                @click="loadMore"
              >
                <icon-spinner
                  v-if="notificationStore.loading"
                  class="size-3.5"
                />
                <span>مشاهده بیشتر</span>
              </Button>
            </div>
          </template>
        </div>

        <DrawerFooter>
          <DrawerClose as-child>
            <Button variant="outline" class="w-full">بستن</Button>
          </DrawerClose>
        </DrawerFooter>
      </div>
    </DrawerContent>
  </Drawer>
</template>
