<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import OrganizerForm from "~/components/view/organizer/OrganizerForm.vue";
import OrganizerProfileHeaderCard from "~/components/view/organizer/OrganizerProfileHeaderCard.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerMembersStore } from "~/store/organizer/members";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const workspaceStore = useOrganizerWorkspaceStore();
const membersStore = useOrganizerMembersStore();
const { isOwner, hasPermission, isSuspended: isWorkspaceSuspended } =
  useOrganizerPermission();

const leaveDialogOpen = ref(false);

const confirmLeave = async () => {
  const ok = await membersStore.leaveOrganizer();
  if (ok) {
    leaveDialogOpen.value = false;
    if (workspaceStore.hasWorkspaces) {
      await navigateTo("/panel/organizer/settings");
      await loadData();
    } else {
      await navigateTo("/panel/organizer/onboarding");
    }
  }
};

const profile = computed(() => workspaceStore.currentProfile);

const canUpdateSettings = computed(() =>
  Boolean(profile.value && hasPermission("organizer.settings.update")),
);

const isFormDisabled = computed(
  () =>
    !canUpdateSettings.value ||
    isWorkspaceSuspended.value ||
    profile.value?.status === "SUSPENDED",
);

const organizerTypeLabel = computed(() => {
  const code = profile.value?.organizerType;
  if (!code) return "";
  return (
    workspaceStore.organizerTypes.find((o) => o.value === code)?.label ?? ""
  );
});

const entityKindLabel = computed(() => {
  const code = profile.value?.entityKind;
  if (!code) return "";
  return workspaceStore.entityKinds.find((o) => o.value === code)?.label ?? "";
});

const loadData = async () => {
  await Promise.all([
    workspaceStore.fetchOrganizerDropdowns(),
    workspaceStore.activeOrganizerId
      ? workspaceStore.fetchCurrentProfile(workspaceStore.activeOrganizerId)
      : Promise.resolve(null),
  ]);
};

const handleUpdate = async (formData: FormData) => {
  await workspaceStore.updateCurrentProfile(formData);
};

onMounted(() => {
  void loadData();
});

watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id && id !== prev) {
      void workspaceStore.fetchCurrentProfile(id);
    }
  },
);
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- Loading State -->
    <template v-if="workspaceStore.profileLoading && !profile">
      <Card class="overflow-hidden rounded-4xl p-0! shadow-xs!" aria-hidden="true">
        <Skeleton class="h-28 w-full rounded-none sm:h-36" />
        <div class="px-5 pb-5 sm:px-6">
          <div class="-mt-10 mb-3 flex items-end justify-between">
            <Skeleton class="size-20 rounded-2xl border-4 border-card" />
            <div class="flex gap-1.5">
              <Skeleton class="h-5 w-24 rounded-full" />
              <Skeleton class="h-5 w-14 rounded-full" />
            </div>
          </div>
          <Skeleton class="h-6 w-52 rounded-md" />
          <Skeleton class="mt-2 h-4 w-40 rounded-md" />
          <div class="mt-4 flex justify-between border-t border-border/60 pt-3">
            <Skeleton class="h-7 w-44 rounded-full" />
            <Skeleton class="h-6 w-28 rounded-full" />
          </div>
        </div>
      </Card>

      <Card class="rounded-4xl shadow-xs!" aria-hidden="true">
        <CardContent class="grid grid-cols-1 gap-4 p-5 sm:p-6 md:grid-cols-2">
          <Skeleton v-for="n in 6" :key="n" class="h-12 w-full rounded-xl" />
          <Skeleton class="h-28 w-full rounded-xl md:col-span-2" />
        </CardContent>
      </Card>
    </template>

    <!-- Error / Empty State -->
    <Card v-else-if="!profile" class="rounded-4xl shadow-xs!">
      <CardContent class="flex flex-col items-center justify-center gap-3 p-8 text-center">
        <icon-close-circle class="size-8 text-muted-foreground" aria-hidden="true" />
        <div class="text-sm font-bold text-foreground">
          اطلاعات برگزارکننده در دسترس نیست
        </div>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          دریافت پروفایل فضای کاری فعال با خطا مواجه شد. لطفاً دوباره تلاش کنید.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          class="cursor-pointer gap-1.5 rounded-full px-5 text-xs"
          @click="loadData"
        >
          <icon-refresh class="size-3.5" aria-hidden="true" />
          <span>تلاش مجدد</span>
        </Button>
      </CardContent>
    </Card>

    <!-- Loaded State -->
    <template v-else>
      <OrganizerProfileHeaderCard
        :profile="profile"
        :organizer-type-label="organizerTypeLabel"
        :entity-kind-label="entityKindLabel"
      />

      <Alert
        v-if="profile.status === 'SUSPENDED'"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertTitle class="text-xs font-bold text-amber-900 dark:text-amber-200">
          برگزارکننده معلق است
        </AlertTitle>
        <AlertDescription class="text-[11px] leading-5 text-amber-800 dark:text-amber-300">
          این برگزارکننده در حالت تعلیق است و امکان ویرایش تنظیمات آن غیرفعال شده است.
        </AlertDescription>
      </Alert>

      <Alert
        v-else-if="!canUpdateSettings"
        class="rounded-2xl border-border/70 bg-card shadow-xs"
      >
        <AlertTitle class="text-xs font-bold text-foreground">
          حالت فقط‌خواندنی
        </AlertTitle>
        <AlertDescription class="text-[11px] leading-5 text-muted-foreground">
          شما دسترسی ویرایش تنظیمات این برگزارکننده را ندارید. اطلاعات زیر به‌صورت فقط‌خواندنی نمایش داده می‌شوند.
        </AlertDescription>
      </Alert>

      <OrganizerForm
        mode="edit"
        :initial-data="profile"
        :submitting="workspaceStore.submitting"
        :disabled="isFormDisabled"
        submit-label="ذخیره تغییرات"
        @submit="handleUpdate"
      />

      <!-- Voluntary Leave Card (Non-Owners Only) -->
      <Card
        v-if="!isOwner"
        class="rounded-4xl border border-destructive/25 bg-card shadow-xs!"
      >
        <CardContent
          class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div class="flex flex-col gap-1">
            <h3 class="text-sm font-bold text-destructive">
              خروج از این برگزارکننده
            </h3>
            <p class="max-w-xl text-xs leading-6 text-muted-foreground">
              با خروج داوطلبانه، دسترسی شما به این فضای کاری فوراً لغو می‌شود و
              برای بازگشت نیازمند دعوت مجدد خواهید بود.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            :disabled="membersStore.submitting"
            class="h-9 shrink-0 cursor-pointer gap-1.5 rounded-full border-destructive/40 px-5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
            @click="leaveDialogOpen = true"
          >
            <icon-logout class="size-3.5" aria-hidden="true" />
            <span>خروج از برگزارکننده</span>
          </Button>
        </CardContent>
      </Card>

      <AlertDialog v-model:open="leaveDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>خروج از برگزارکننده</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از خروج داوطلبانه از فضای کاری «{{ profile.name }}» مطمئن
              هستید؟ برای بازگشت باید دوباره دعوت شوید.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="membersStore.submitting">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
              :disabled="membersStore.submitting"
              @click.prevent="confirmLeave"
            >
              <Spinner v-if="membersStore.submitting" class="size-3.5" />
              <span v-else>بله، خارج شو</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </template>
  </div>
</template>
