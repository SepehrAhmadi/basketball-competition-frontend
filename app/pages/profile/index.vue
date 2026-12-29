<template>
  <div class="px-3! pb-6">
    <!-- User Header Card -->
    <Card class="card-decor w-full shadow-xs! rounded-4xl py-4 mt-2 mb-4">
      <CardContent class="px-4 flex items-center gap-3">
        <div
          class="shrink-0 w-14 h-14 rounded-full border border-gray-300 dark:border-gray-700 overflow-hidden bg-primary"
        >
          <img
            v-if="userProfile?.avatarUrl"
            :src="userProfile.avatarUrl"
            alt="آواتار کاربر"
            class="w-full h-full object-cover"
          />
          <img
            v-else
            :src="defaultAvatar"
            alt="آواتار کاربر"
            class="w-full h-full object-cover p-1"
          />
        </div>
        <div class="min-w-0 flex-1 flex flex-col items-start gap-1">
          <div class="w-full flex items-center justify-between gap-2">
            <div class="text-[14px] font-bold truncate">
              {{ userProfile?.fullName || "حساب کاربری" }}
            </div>
            <div
              v-if="roleLabels.length > 0"
              class="flex flex-wrap items-center justify-end gap-1 shrink-0"
            >
              <span
                v-for="role in roleLabels"
                :key="role"
                class="inline-flex items-center rounded-full bg-primary/10 text-primary dark:bg-blue-500/20 dark:text-blue-200 px-2 py-0.5 text-[9.5px] font-semibold"
              >
                {{ role }}
              </span>
            </div>
          </div>
          <div
            v-if="userProfile?.phone"
            class="text-[11.5px] text-muted-foreground"
            dir="ltr"
          >
            {{ userProfile.phone }}
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- 5 Vertical Menu Items -->
    <div class="flex flex-col gap-2.5">
      <NuxtLink
        v-for="item in menuItems"
        :key="item.to"
        :to="item.to"
        class="w-full rounded-3xl border border-border/70 bg-card p-3.5 shadow-xs flex items-center justify-between gap-3 hover:border-primary/40 hover:bg-accent/40 active:scale-[0.99] transition-all"
      >
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="w-10 h-10 rounded-2xl bg-primary/10 text-primary dark:bg-blue-500/20 dark:text-blue-200 flex items-center justify-center shrink-0"
          >
            <component :is="item.icon" class="size-5" />
          </div>
          <div class="min-w-0 flex flex-col gap-0.5">
            <div class="text-[13px] font-bold text-foreground truncate">
              {{ item.label }}
            </div>
            <div class="text-[10.5px] text-muted-foreground truncate">
              {{ item.description }}
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <span
            v-if="item.key === 'requests' && requestStore.incomingPendingCount > 0"
            class="min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-white text-[10px] font-bold inline-flex items-center justify-center leading-none"
          >
            {{ requestStore.incomingPendingCount }}
          </span>
          <icon-arrow-left class="size-4 text-muted-foreground" />
        </div>
      </NuxtLink>

      <!-- Logout Menu Item -->
      <button
        type="button"
        :disabled="authStore.loading"
        class="w-full rounded-3xl border border-red-200/80 dark:border-red-900/50 bg-card p-3.5 shadow-xs flex items-center justify-between gap-3 text-right hover:bg-red-50/70 dark:hover:bg-red-950/30 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
        @click="logoutDialogOpen = true"
      >
        <div class="flex items-center gap-3 min-w-0">
          <div
            class="w-10 h-10 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0"
          >
            <Spinner v-if="authStore.loading" class="size-4.5" />
            <icon-logout v-else class="size-5" />
          </div>
          <div class="min-w-0 flex flex-col gap-0.5">
            <div class="text-[13px] font-bold text-red-600 dark:text-red-400">
              خروج از حساب کاربری
            </div>
            <div class="text-[10.5px] text-muted-foreground truncate">
              خروج امن از نشست فعلی حساب کاربری
            </div>
          </div>
        </div>
        <icon-arrow-left class="size-4 text-red-400 shrink-0" />
      </button>
    </div>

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
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch, type Component } from "vue";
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
} from "~/components/ui/alert-dialog";
import defaultAvatar from "~/assets/img/avatar.png";
import IconDate from "~/components/icon/date.vue";
import IconCup from "~/components/icon/cup.vue";
import IconBuilding from "~/components/icon/building.vue";
import IconInbox from "~/components/icon/inbox.vue";
import IconUser from "~/components/icon/user.vue";
import { useAuthStore } from "~/store/auth";
import { useUserStore } from "~/store/user";
import { useRequestStore } from "~/store/request";

definePageMeta({
  middleware: ["auth", "profile-layout"],
});

const route = useRoute();
const authStore = useAuthStore();
const userStore = useUserStore();
const requestStore = useRequestStore();
const { userProfile } = storeToRefs(userStore);

const ROLE_LABELS_FA: Record<string, string> = {
  PLAYER: "بازیکن",
  COACH: "مربی",
  REFEREE: "داور",
};

const roleLabels = computed(() =>
  ((userProfile.value?.roles as string[] | undefined) ?? [])
    .map((r) => ROLE_LABELS_FA[r] ?? r)
    .filter(Boolean),
);

const logoutDialogOpen = ref(false);

const handleLogout = () => {
  if (authStore.loading) return;
  logoutDialogOpen.value = false;
  authStore.logout();
};

type ProfileSection = "games" | "leagues" | "organizations" | "requests" | "info";

interface ProfileMenuItem {
  key: ProfileSection;
  to: string;
  label: string;
  description: string;
  icon: Component;
}

const menuItems: ProfileMenuItem[] = [
  {
    key: "games",
    to: "/profile/games",
    label: "بازی‌های من",
    description: "برنامه و نتایج مسابقات تیم‌های شما",
    icon: IconDate,
  },
  {
    key: "leagues",
    to: "/profile/leagues",
    label: "لیگ‌های من",
    description: "لیگ‌ها و راسترهای ثبت‌شده شما",
    icon: IconCup,
  },
  {
    key: "organizations",
    to: "/profile/organizations",
    label: "سازمان‌ها",
    description: "مدیریت سازمان‌ها و تیم‌های زیرمجموعه",
    icon: IconBuilding,
  },
  {
    key: "requests",
    to: "/profile/requests",
    label: "درخواست‌ها",
    description: "دعوت‌های دریافتی و درخواست‌های ارسالی",
    icon: IconInbox,
  },
  {
    key: "info",
    to: "/profile/info",
    label: "اطلاعات شخصی",
    description: "ویرایش پروفایل، اطلاعات ورزشی و خروج",
    icon: IconUser,
  },
];

const validSections = new Set<string>(menuItems.map((m) => m.key));

const redirectIfLegacyTab = () => {
  const raw = route.query.tab;
  if (typeof raw === "string" && validSections.has(raw)) {
    return navigateTo(`/profile/${raw}`, { replace: true });
  }
};

redirectIfLegacyTab();

watch(
  () => route.query.tab,
  () => {
    redirectIfLegacyTab();
  },
);

onMounted(() => {
  if (!userProfile.value) {
    userStore.getUserMe();
  }
  requestStore.fetchSummary();
});
</script>
