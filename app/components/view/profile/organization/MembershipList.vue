<template>
  <div v-if="isLoading || memberships.length > 0" class="mt-2">
    <div class="flex justify-start items-center gap-2 mb-2">
      <div class="flex items-center gap-2">
        <icon-users class="size-3.75 text-gray-500 dark:text-gray-300" />
        <div class="text-[11px] text-gray-500 dark:text-gray-300">
          عضویت‌های من در این سازمان
        </div>
      </div>
    </div>

    <template v-if="isLoading">
      <!-- Skeleton slim cards -->
      <Card
        v-for="n in 3"
        :key="`membership-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl py-2.5 gap-0 mb-2"
        aria-hidden="true"
      >
        <CardContent class="px-3.5 py-0 flex items-center gap-2">
          <Skeleton class="size-1.5 rounded-full shrink-0" />
          <Skeleton class="h-4 flex-1 rounded-md" />
        </CardContent>
      </Card>
    </template>

    <template v-else>
      <!-- Minimal slim card per membership -->
      <!-- ex: فصل ۱۴۰۵ - تیم اول - بازیکن / سرمربی -->
      <div
        v-for="(membership, index) in memberships"
        :key="`${membership.teamId}-${membership.seasonId}-${membership.role}-${index}`"
        class="mb-2"
      >
        <Card class="relative z-10 w-full shadow-xs! rounded-4xl py-2.5 gap-0">
          <CardContent
            class="px-3.5 py-0 flex items-center justify-between gap-2 text-[11px]"
          >
            <div class="flex items-center gap-2 min-w-0">
              <span class="size-1.5 rounded-full bg-primary shrink-0" />
              <span class="truncate text-gray-700 dark:text-gray-200">
                {{ membership.seasonName }} -
                {{ membership.teamName?.trim() || "—" }} -
                {{ getRoleLabel(membership) }}
              </span>
            </div>

            <Button
              v-if="membership.id && membership.can?.leave"
              type="button"
              size="sm"
              variant="ghost"
              class="h-7 px-2 rounded-full text-[10px] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 shrink-0 cursor-pointer"
              @click="openLeaveConfirm(membership)"
            >
              <icon-logout class="size-3.5 ml-1" />
              <span>خروج</span>
            </Button>
          </CardContent>
        </Card>

        <div
          v-if="!membership.can?.leave && membership.leaveLock"
          class="mx-4 -mt-3.5 pt-4.5 pb-1 px-3.5 rounded-b-2xl border border-t-0 border-amber-200/80 bg-amber-50/95 dark:border-amber-800/60 dark:bg-amber-950/45 flex items-center gap-1.5"
        >
          <icon-lock class="size-3 text-amber-600 dark:text-amber-300 shrink-0" />
          <span
            class="text-[8.5px] leading-tight text-amber-800 dark:text-amber-200 truncate"
            :title="membership.leaveLock.message"
          >
            {{ membership.leaveLock.message }}
          </span>
        </div>
      </div>
    </template>

    <AlertDialog v-model:open="leaveDialogOpen">
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>خروج از تیم</AlertDialogTitle>
          <AlertDialogDescription>
            آیا از خروج از تیم «{{ leaveTarget?.teamName }}» به‌عنوان
            {{ leaveTarget ? getRoleLabel(leaveTarget) : "" }} در
            {{ leaveTarget?.seasonName }} مطمئن هستید؟
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>انصراف</AlertDialogCancel>
          <AlertDialogAction
            class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
            :disabled="handlerStore.loadingBtn"
            @click="confirmLeave"
          >
            <Spinner v-if="handlerStore.loadingBtn" />
            <span v-else>بله، خارج می‌شوم</span>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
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
import { useOrganizationStore } from "~/store/organization";
import { useTeamStore } from "~/store/team";
import { useHandlerStore } from "~/store/handler";

interface Membership {
  id?: number;
  seasonId: number | string;
  seasonName: string;
  teamId: number | string;
  teamName: string;
  role: string;
  isHeadCoach: boolean;
  can?: { leave: boolean };
  leaveLock?: { code: string; severity: string; message: string } | null;
}

const organizationStore = useOrganizationStore();
const teamStore = useTeamStore();
const handlerStore = useHandlerStore();
const { organizationDetail, loading } = storeToRefs(organizationStore);

const isLoading = computed(
  () => loading.value && !organizationDetail.value,
);

const memberships = computed<Membership[]>(
  () => organizationDetail.value?.memberships ?? [],
);

const leaveDialogOpen = ref(false);
const leaveTarget = ref<Membership | null>(null);

const openLeaveConfirm = (membership: Membership) => {
  leaveTarget.value = membership;
  leaveDialogOpen.value = true;
};

const confirmLeave = async () => {
  if (
    handlerStore.loadingBtn ||
    !leaveTarget.value?.id ||
    !organizationDetail.value?.id
  ) {
    return;
  }

  const ok = await teamStore.leaveRosterMember(
    leaveTarget.value.teamId,
    leaveTarget.value.id,
    leaveTarget.value.seasonId,
  );
  if (!ok) return;

  leaveDialogOpen.value = false;
  leaveTarget.value = null;

  const isManager = Boolean(
    organizationDetail.value?.isManager || organizationDetail.value?.can?.edit,
  );
  if (!isManager && memberships.value.length <= 1) {
    await navigateTo("/profile/organizations");
    return;
  }

  const orgId = organizationDetail.value.id;
  await Promise.all([
    organizationStore.getOrganizationById(orgId),
    teamStore.getTeams({ organizationId: orgId, page: 1, pageSize: 10 }),
  ]);
};

const getRoleLabel = (membership: Membership) => {
  if (!membership) return "—";
  if (membership.role === "COACH") {
    return membership.isHeadCoach ? "سرمربی" : "مربی";
  }
  if (membership.role === "PLAYER") return "بازیکن";
  if (membership.role === "REFEREE") return "داور";
  if (membership.role === "ADMIN") return "مدیر";
  return membership.role ?? "—";
};
</script>
