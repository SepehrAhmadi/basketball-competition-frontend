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

    <LayoutResponsiveSheet v-model:open="open">
      <template #header>
        <div class="text-right pl-6">
          <h3 class="text-base font-semibold text-foreground">نشست‌های فعال</h3>
          <p class="mt-0.5 text-xs text-muted-foreground">
            دستگاه‌هایی که هم‌اکنون به حساب شما متصل هستند
          </p>
        </div>
      </template>

      <div class="flex flex-col gap-2.5 px-4 py-3 flex-1 min-h-0 overflow-y-auto">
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

              <ConfirmDialog
                v-else
                :open="currentRevokeDialogOpen"
                title="خروج از نشست فعلی"
                description="آیا مطمئن هستید که می‌خواهید از نشست فعلی خود خارج شوید؟"
                confirm-text="بله، خارج شو"
                variant="destructive"
                icon="logout"
                :loading="handlerStore.loadingBtn"
                @update:open="(v) => (currentRevokeDialogOpen = v)"
                @confirm="confirmRevokeCurrent(session.id)"
              >
                <template #trigger>
                  <Button
                    size="sm"
                    variant="outline"
                    class="text-[10.5px] text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40 shrink-0"
                    :disabled="handlerStore.loadingBtn || revokingId !== null"
                  >
                    <icon-logout class="size-3.5" />
                    <span>خروج</span>
                  </Button>
                </template>
              </ConfirmDialog>
            </div>
          </template>
        </div>

      <template #footer>
        <ConfirmDialog
          :open="logoutAllDialogOpen"
          title="خروج از همه دستگاه‌ها"
          description="تمام نشست‌های فعال حساب شما در موبایل، مرورگرها و سایر دستگاه‌ها لغو می‌شوند و باید دوباره وارد شوید."
          confirm-text="بله، خروج از همه"
          variant="destructive"
          icon="logout"
          :loading="handlerStore.loadingBtn || authStore.loading"
          @update:open="(v) => (logoutAllDialogOpen = v)"
          @confirm="handleLogoutAll"
        >
          <template #trigger>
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
          </template>
        </ConfirmDialog>
      </template>
    </LayoutResponsiveSheet>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import ConfirmDialog from "~/components/ConfirmDialog.vue";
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
