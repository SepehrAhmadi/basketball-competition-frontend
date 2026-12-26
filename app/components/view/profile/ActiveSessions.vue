<template>
  <div class="mt-3">
    <Card class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1">
      <CardContent class="px-3">
        <div class="flex justify-start items-center gap-1">
          <div class="w-full flex justify-start items-center gap-2">
            <div
              class="w-15 h-15 bg-primary/10 dark:bg-blue-500/20 text-primary dark:text-blue-200 rounded-full border border-border/70 flex items-center justify-center shrink-0"
            >
              <icon-lock class="size-6" />
            </div>
            <div
              class="shrink w-full flex-1 flex justify-between items-center gap-4 min-w-0"
            >
              <div class="flex flex-col gap-0.5 min-w-0">
                <div class="text-[12px] font-semibold truncate">
                  نشست‌های فعال و دستگاه‌ها
                </div>
                <div class="text-[10px] text-muted-foreground truncate">
                  مدیریت دستگاه‌های متصل به حساب
                </div>
              </div>
              <button
                type="button"
                class="flex items-center gap-1 text-[12px] font-semibold text-primary dark:text-gray-300 shrink-0"
                @click="openDrawer"
              >
                <div>مشاهده</div>
                <icon-arrow-left class="text-[17px]" />
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Drawer v-model:open="open">
      <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
        <DrawerHeader class="flex flex-row items-start justify-between gap-2">
          <div class="text-right">
            <DrawerTitle>نشست‌های فعال</DrawerTitle>
            <DrawerDescription>
              دستگاه‌هایی که هم‌اکنون به حساب شما متصل هستند
            </DrawerDescription>
          </div>
          <Button
            variant="outline"
            size="icon"
            class="rounded-full size-8 shrink-0"
            aria-label="بروزرسانی نشست‌ها"
            :disabled="authStore.sessionsLoading || handlerStore.loadingBtn"
            @click="authStore.getSessions()"
          >
            <icon-refresh
              class="size-4"
              :class="authStore.sessionsLoading ? 'animate-spin' : ''"
            />
          </Button>
        </DrawerHeader>

        <div class="flex flex-col gap-2.5 px-4 flex-1 min-h-0 overflow-y-auto pb-4">
          <template v-if="authStore.sessionsLoading">
            <Skeleton
              v-for="n in 3"
              :key="`session-skeleton-${n}`"
              class="h-18 w-full rounded-2xl"
            />
          </template>

          <div
            v-else-if="authStore.sessions.length === 0"
            class="flex flex-col items-center justify-center gap-2 py-10 text-center text-muted-foreground"
          >
            <icon-lock class="size-8 opacity-60" />
            <div class="text-[12px]">نشست فعالی یافت نشد</div>
          </div>

          <template v-else>
            <div
              v-for="session in authStore.sessions"
              :key="session.id"
              class="rounded-2xl border border-border/70 bg-card p-3.5 flex items-center justify-between gap-3"
            >
              <div class="min-w-0 flex-1 flex flex-col gap-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-[12px] font-semibold text-foreground truncate">
                    {{ session.deviceLabel }}
                  </span>
                  <span
                    v-if="session.isCurrent"
                    class="inline-flex items-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[9.5px] font-semibold shrink-0"
                  >
                    این دستگاه
                  </span>
                </div>
                <div class="flex items-center gap-2 flex-wrap text-[10.5px] text-muted-foreground">
                  <span>آخرین فعالیت: {{ formatSessionDate(session.lastUsedAt) }}</span>
                  <span v-if="session.ipAddress" dir="ltr">
                    {{ session.ipAddress }}
                  </span>
                </div>
              </div>

              <Button
                v-if="!session.isCurrent"
                size="sm"
                variant="outline"
                class="text-[10.5px] text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40 shrink-0"
                :disabled="handlerStore.loadingBtn || revokingId !== null"
                @click="revoke(session.id)"
              >
                <Spinner v-if="revokingId === session.id" class="size-3.5" />
                <template v-else>
                  <icon-trash class="size-3.5" />
                  <span>لغو</span>
                </template>
              </Button>

              <AlertDialog
                v-else
                :open="currentRevokeDialogOpen"
                @update:open="(v) => (currentRevokeDialogOpen = v)"
              >
                <AlertDialogTrigger as-child>
                  <Button
                    size="sm"
                    variant="outline"
                    class="text-[10.5px] text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40 shrink-0"
                    :disabled="handlerStore.loadingBtn || revokingId !== null"
                  >
                    <icon-logout class="size-3.5" />
                    <span>خروج</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent dir="rtl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>خروج از نشست فعلی</AlertDialogTitle>
                    <AlertDialogDescription>
                      آیا مطمئن هستید که می‌خواهید از نشست فعلی خود خارج شوید؟
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>انصراف</AlertDialogCancel>
                    <AlertDialogAction
                      class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
                      :disabled="handlerStore.loadingBtn"
                      @click="confirmRevokeCurrent(session.id)"
                    >
                      <Spinner v-if="handlerStore.loadingBtn" />
                      <span v-else>بله، خارج شو</span>
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </template>
        </div>

        <DrawerFooter class="shrink-0 border-t border-gray-100 dark:border-gray-800">
          <AlertDialog
            :open="logoutAllDialogOpen"
            @update:open="(v) => (logoutAllDialogOpen = v)"
          >
            <AlertDialogTrigger as-child>
              <Button
                variant="outline"
                class="w-full text-[11.5px] text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                :disabled="
                  handlerStore.loadingBtn ||
                  authStore.loading ||
                  authStore.sessions.length === 0
                "
              >
                <icon-logout class="size-4" />
                <span>خروج از همه دستگاه‌ها</span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent dir="rtl">
              <AlertDialogHeader>
                <AlertDialogTitle>خروج از همه دستگاه‌ها</AlertDialogTitle>
                <AlertDialogDescription>
                  تمام نشست‌های فعال حساب شما در موبایل، مرورگرها و سایر دستگاه‌ها لغو می‌شوند و باید دوباره وارد شوید.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>انصراف</AlertDialogCancel>
                <AlertDialogAction
                  class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
                  :disabled="handlerStore.loadingBtn || authStore.loading"
                  @click="handleLogoutAll"
                >
                  <Spinner v-if="handlerStore.loadingBtn || authStore.loading" />
                  <span v-else>بله، خروج از همه</span>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";

const authStore = useAuthStore();
const handlerStore = useHandlerStore();

const open = ref(false);
const revokingId = ref<number | null>(null);
const currentRevokeDialogOpen = ref(false);
const logoutAllDialogOpen = ref(false);

const formatSessionDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const openDrawer = () => {
  open.value = true;
  authStore.getSessions();
};

const revoke = async (sessionId: number) => {
  if (handlerStore.loadingBtn || revokingId.value !== null) return;
  revokingId.value = sessionId;
  try {
    const result = await authStore.revokeSession(sessionId);
    if (result.revokedCurrent) {
      open.value = false;
    }
  } finally {
    revokingId.value = null;
  }
};

const confirmRevokeCurrent = async (sessionId: number) => {
  currentRevokeDialogOpen.value = false;
  await revoke(sessionId);
};

const handleLogoutAll = async () => {
  const ok = await authStore.logoutAll();
  if (ok) {
    logoutAllDialogOpen.value = false;
    open.value = false;
  }
};
</script>
