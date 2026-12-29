<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InviteCard from "~/components/view/organizer/members/InviteCard.vue";
import InviteMemberSheet from "~/components/view/organizer/members/InviteMemberSheet.vue";
import MemberAccessSheet from "~/components/view/organizer/members/MemberAccessSheet.vue";
import MemberCard from "~/components/view/organizer/members/MemberCard.vue";
import TransferOwnershipSheet from "~/components/view/organizer/members/TransferOwnershipSheet.vue";
import { useOrganizerPermission } from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerMembersStore } from "~/store/organizer/members";
import type {
  OrganizerMemberInviteItem,
  OrganizerMemberInviteStatus,
  OrganizerMemberItem,
  OrganizerMemberStatus,
} from "~/store/organizer/members/state";
import { useOrganizerRolesStore } from "~/store/organizer/roles";
import type { OrganizerRoleItem } from "~/store/organizer/roles/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import { useUserStore } from "~/store/user";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const workspaceStore = useOrganizerWorkspaceStore();
const membersStore = useOrganizerMembersStore();
const rolesStore = useOrganizerRolesStore();
const userStore = useUserStore();
const {
  isOwner,
  isSuspended,
  hasPermission,
  canGrantPermissions,
  canManageMember,
} = useOrganizerPermission();

const canViewMembers = computed(() => hasPermission("organizer.members.view"));
const hasManagePermission = computed(() =>
  hasPermission("organizer.members.manage"),
);

const activeTab = ref<"members" | "invites">("members");

// Member Filters
const memberSearch = ref("");
const memberStatusFilter = ref<"ALL" | OrganizerMemberStatus>("ALL");
const memberRoleFilter = ref<string>("ALL");

// Invite Filters
const inviteSearch = ref("");
const inviteStatusFilter = ref<"ALL" | OrganizerMemberInviteStatus>("ALL");

const INVITE_STATUS_CHIPS: {
  label: string;
  value: "ALL" | OrganizerMemberInviteStatus;
}[] = [
  { label: "همه", value: "ALL" },
  { label: "در انتظار", value: "PENDING" },
  { label: "پذیرفته‌شده", value: "ACCEPTED" },
  { label: "ردشده", value: "REJECTED" },
  { label: "لغوشده", value: "CANCELED" },
  { label: "منقضی‌شده", value: "EXPIRED" },
];

// Sheets & Dialogs
const accessSheetOpen = ref(false);
const selectedMember = ref<OrganizerMemberItem | null>(null);

const inviteSheetOpen = ref(false);

const transferSheetOpen = ref(false);
const transferTarget = ref<OrganizerMemberItem | null>(null);

const statusDialogOpen = ref(false);
const statusTarget = ref<OrganizerMemberItem | null>(null);

const removeDialogOpen = ref(false);
const removeTarget = ref<OrganizerMemberItem | null>(null);

const cancelInviteDialogOpen = ref(false);
const cancelInviteTarget = ref<OrganizerMemberInviteItem | null>(null);

const leaveDialogOpen = ref(false);

let memberSearchTimer: ReturnType<typeof setTimeout> | null = null;
let inviteSearchTimer: ReturnType<typeof setTimeout> | null = null;

const clearTimers = () => {
  if (memberSearchTimer) {
    clearTimeout(memberSearchTimer);
    memberSearchTimer = null;
  }
  if (inviteSearchTimer) {
    clearTimeout(inviteSearchTimer);
    inviteSearchTimer = null;
  }
};

const canGrantRole = (role: OrganizerRoleItem): boolean =>
  canGrantPermissions(role.permissions);

const canTransferTo = (member: OrganizerMemberItem): boolean =>
  isOwner.value &&
  !isSuspended.value &&
  !member.isOwner &&
  member.status === "ACTIVE" &&
  member.user.status === "ACTIVE";

const membersTotalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(membersStore.membersTotal / membersStore.membersPageSize),
  ),
);

const invitesTotalPages = computed(() =>
  Math.max(
    1,
    Math.ceil(membersStore.invitesTotal / membersStore.invitesPageSize),
  ),
);

const loadMembers = async (page = 1) => {
  if (!workspaceStore.activeOrganizerId || !canViewMembers.value) return;
  await membersStore.fetchMembers({
    page,
    organizerId: workspaceStore.activeOrganizerId,
    ...(memberStatusFilter.value !== "ALL"
      ? { status: memberStatusFilter.value }
      : {}),
    ...(memberRoleFilter.value !== "ALL"
      ? { roleId: Number(memberRoleFilter.value) }
      : {}),
    ...(memberSearch.value.trim()
      ? { search: memberSearch.value.trim() }
      : {}),
  });
};

const loadInvites = async (page = 1) => {
  if (!workspaceStore.activeOrganizerId || !canViewMembers.value) return;
  await membersStore.fetchInvites({
    page,
    organizerId: workspaceStore.activeOrganizerId,
    ...(inviteStatusFilter.value !== "ALL"
      ? { status: inviteStatusFilter.value }
      : {}),
    ...(inviteSearch.value.trim()
      ? { search: inviteSearch.value.trim() }
      : {}),
  });
};

const loadInitialData = async () => {
  if (!workspaceStore.activeOrganizerId || !canViewMembers.value) return;
  await Promise.all([
    rolesStore.fetchRoles({ organizerId: workspaceStore.activeOrganizerId }),
    loadMembers(1),
    loadInvites(1),
  ]);
};

watch(memberSearch, () => {
  if (memberSearchTimer) clearTimeout(memberSearchTimer);
  memberSearchTimer = setTimeout(() => {
    void loadMembers(1);
  }, 300);
});

watch([memberStatusFilter, memberRoleFilter], () => {
  void loadMembers(1);
});

watch(inviteSearch, () => {
  if (inviteSearchTimer) clearTimeout(inviteSearchTimer);
  inviteSearchTimer = setTimeout(() => {
    void loadInvites(1);
  }, 300);
});

watch(inviteStatusFilter, () => {
  void loadInvites(1);
});

watch(activeTab, (tab) => {
  if (!canViewMembers.value || !workspaceStore.activeOrganizerId) return;
  if (tab === "invites") {
    void loadInvites(membersStore.invitesPage);
  } else {
    void loadMembers(membersStore.membersPage);
  }
});

watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    clearTimers();
    memberSearch.value = "";
    memberStatusFilter.value = "ALL";
    memberRoleFilter.value = "ALL";
    inviteSearch.value = "";
    inviteStatusFilter.value = "ALL";
    accessSheetOpen.value = false;
    selectedMember.value = null;
    inviteSheetOpen.value = false;
    transferSheetOpen.value = false;
    transferTarget.value = null;
    statusDialogOpen.value = false;
    statusTarget.value = null;
    removeDialogOpen.value = false;
    removeTarget.value = null;
    cancelInviteDialogOpen.value = false;
    cancelInviteTarget.value = null;
    leaveDialogOpen.value = false;
    membersStore.reset();
    rolesStore.reset();
    if (id && canViewMembers.value) {
      void loadInitialData();
    }
  },
);

// Actions
const openAccessSheet = (member: OrganizerMemberItem) => {
  selectedMember.value = member;
  accessSheetOpen.value = true;
};

const handleSaveRoles = async (payload: {
  memberId: number;
  roleIds: number[];
}) => {
  const updated = await membersStore.replaceMemberRoles(
    payload.memberId,
    payload.roleIds,
  );
  if (updated) {
    selectedMember.value = updated;
    accessSheetOpen.value = false;
    void rolesStore.fetchRoles({
      organizerId: workspaceStore.activeOrganizerId ?? undefined,
    });
  }
};

const handleCreateInvite = async (payload: {
  phone: string;
  roleIds: number[];
  note?: string;
}) => {
  const created = await membersStore.createInvite(payload);
  if (created) {
    inviteSheetOpen.value = false;
    activeTab.value = "invites";
    void rolesStore.fetchRoles({
      organizerId: workspaceStore.activeOrganizerId ?? undefined,
    });
  }
};

const openStatusDialog = (member: OrganizerMemberItem) => {
  statusTarget.value = member;
  statusDialogOpen.value = true;
};

const confirmToggleStatus = async () => {
  if (!statusTarget.value) return;
  const nextStatus: OrganizerMemberStatus =
    statusTarget.value.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
  const updated = await membersStore.updateMemberStatus(
    statusTarget.value.id,
    nextStatus,
  );
  if (updated) {
    statusDialogOpen.value = false;
    statusTarget.value = null;
  }
};

const openRemoveDialog = (member: OrganizerMemberItem) => {
  removeTarget.value = member;
  removeDialogOpen.value = true;
};

const confirmRemoveMember = async () => {
  if (!removeTarget.value) return;
  const ok = await membersStore.removeMember(removeTarget.value.id);
  if (ok) {
    removeDialogOpen.value = false;
    removeTarget.value = null;
    void rolesStore.fetchRoles({
      organizerId: workspaceStore.activeOrganizerId ?? undefined,
    });
  }
};

const openTransferSheet = (member: OrganizerMemberItem) => {
  transferTarget.value = member;
  transferSheetOpen.value = true;
};

const handleTransferOwnership = async (payload: {
  memberId: number;
  previousOwnerRoleIds?: number[];
}) => {
  const res = await membersStore.transferOwnership(
    payload.memberId,
    payload.previousOwnerRoleIds,
  );
  if (res) {
    transferSheetOpen.value = false;
    transferTarget.value = null;
    void loadInitialData();
  }
};

const openCancelInviteDialog = (invite: OrganizerMemberInviteItem) => {
  cancelInviteTarget.value = invite;
  cancelInviteDialogOpen.value = true;
};

const confirmCancelInvite = async () => {
  if (!cancelInviteTarget.value) return;
  const updated = await membersStore.cancelInvite(cancelInviteTarget.value.id);
  if (updated) {
    cancelInviteDialogOpen.value = false;
    cancelInviteTarget.value = null;
    void rolesStore.fetchRoles({
      organizerId: workspaceStore.activeOrganizerId ?? undefined,
    });
  }
};

const confirmLeave = async () => {
  const ok = await membersStore.leaveOrganizer();
  if (ok) {
    leaveDialogOpen.value = false;
    if (workspaceStore.hasWorkspaces) {
      await navigateTo("/panel/organizer/settings");
    } else {
      await navigateTo("/panel/organizer/onboarding");
    }
  }
};

onMounted(() => {
  void loadInitialData();
});

onBeforeUnmount(() => {
  clearTimers();
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- No Permission State -->
    <Card v-if="!canViewMembers" class="gap-0 rounded-4xl py-0 shadow-xs!">
      <CardContent
        class="flex flex-col items-center justify-center gap-3 p-10 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-lock class="size-6" aria-hidden="true" />
        </div>
        <h2 class="text-sm font-bold text-foreground">
          دسترسی به مدیریت همکاران ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت همکاران و دعوت‌نامه‌های این برگزارکننده، با مالک
          فضای کاری تماس بگیرید.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-2">
          <Button
            as-child
            variant="outline"
            size="sm"
            class="rounded-full px-5 text-xs"
          >
            <NuxtLink to="/panel/organizer/settings">
              بازگشت به تنظیمات برگزارکننده
            </NuxtLink>
          </Button>
          <Button
            v-if="!isOwner"
            type="button"
            variant="outline"
            size="sm"
            class="cursor-pointer rounded-full border-destructive/30 px-5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
            @click="leaveDialogOpen = true"
          >
            خروج از برگزارکننده
          </Button>
        </div>
      </CardContent>
    </Card>

    <template v-else>
      <!-- Suspended Alert -->
      <Alert
        v-if="isSuspended"
        class="rounded-2xl border-amber-300/70 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30"
      >
        <AlertTitle class="text-xs font-bold text-amber-900 dark:text-amber-200">
          برگزارکننده معلق است
        </AlertTitle>
        <AlertDescription
          class="text-[11px] leading-5 text-amber-800 dark:text-amber-300"
        >
          در حالت تعلیق امکان دعوت همکار جدید یا تغییر وضعیت و نقش‌های اعضا
          غیرفعال است.
        </AlertDescription>
      </Alert>

      <!-- Header Card -->
      <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
        <CardContent
          class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div class="flex items-start gap-3">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              <icon-users class="size-5" aria-hidden="true" />
            </div>
            <div class="flex flex-col gap-1">
              <h2 class="text-base font-bold text-foreground">
                مدیریت همکاران و دعوت‌نامه‌ها
              </h2>
              <p class="text-xs text-muted-foreground">
                اعضای تیم برگزارکننده را مدیریت کنید، دعوت‌نامه بفرستید و نقش‌های
                هر همکار را تنظیم نمایید.
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <Button
              v-if="!isOwner"
              type="button"
              variant="outline"
              size="sm"
              :disabled="membersStore.submitting"
              class="h-9 cursor-pointer gap-1.5 rounded-full border-destructive/30 px-4 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              @click="leaveDialogOpen = true"
            >
              <icon-logout class="size-3.5" aria-hidden="true" />
              <span>خروج از برگزارکننده</span>
            </Button>

            <Button
              v-if="hasManagePermission"
              type="button"
              size="sm"
              :disabled="isSuspended"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="inviteSheetOpen = true"
            >
              <icon-user-add class="size-4" aria-hidden="true" />
              <span>دعوت همکار جدید</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- Tabs -->
      <Tabs v-model="activeTab" dir="rtl" class="w-full">
        <TabsList
          class="h-10 w-full rounded-full border border-border/70 bg-card p-1 shadow-xs sm:w-auto"
        >
          <TabsTrigger
            value="members"
            class="cursor-pointer gap-1.5 rounded-full px-5 text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
          >
            <span>همکاران</span>
            <span
              class="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-muted px-1 text-[10px] font-bold text-foreground/80"
            >
              {{ membersStore.membersTotal }}
            </span>
          </TabsTrigger>
          <TabsTrigger
            value="invites"
            class="cursor-pointer gap-1.5 rounded-full px-5 text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
          >
            <span>دعوت‌نامه‌های ارسالی</span>
            <span
              class="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-muted px-1 text-[10px] font-bold text-foreground/80"
            >
              {{ membersStore.invitesTotal }}
            </span>
          </TabsTrigger>
        </TabsList>

        <!-- TAB: MEMBERS -->
        <TabsContent value="members" class="mt-4 flex flex-col gap-4">
          <!-- Filters Bar -->
          <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div class="relative flex-1 sm:max-w-xs">
              <icon-search
                class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                v-model="memberSearch"
                type="text"
                placeholder="جستجو با نام یا شماره موبایل..."
                class="h-9 rounded-full bg-white pr-9 pl-8 text-xs dark:bg-card"
              />
              <button
                v-if="memberSearch"
                type="button"
                class="absolute top-1/2 left-2.5 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                aria-label="پاک کردن جستجو"
                @click="memberSearch = ''"
              >
                <icon-close class="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <Select v-model="memberStatusFilter" dir="rtl">
              <SelectTrigger class="h-9 w-full rounded-full bg-white text-xs dark:bg-card sm:w-40">
                <SelectValue placeholder="وضعیت" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">همه وضعیت‌ها</SelectItem>
                <SelectItem value="ACTIVE">فعال</SelectItem>
                <SelectItem value="SUSPENDED">معلق</SelectItem>
              </SelectContent>
            </Select>

            <Select v-model="memberRoleFilter" dir="rtl">
              <SelectTrigger class="h-9 w-full rounded-full bg-white text-xs dark:bg-card sm:w-48">
                <SelectValue placeholder="فیلتر نقش" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">همه نقش‌ها</SelectItem>
                <SelectItem
                  v-for="role in rolesStore.roles"
                  :key="role.id"
                  :value="String(role.id)"
                >
                  {{ role.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <!-- Skeletons -->
          <div
            v-if="membersStore.membersLoading"
            class="grid grid-cols-1 gap-4 lg:grid-cols-2"
            aria-hidden="true"
          >
            <Card
              v-for="n in 6"
              :key="`mem-skel-${n}`"
              class="gap-0 rounded-4xl border border-border/70 py-0 shadow-xs!"
            >
              <CardContent class="flex flex-col gap-3 p-5">
                <div class="flex items-start justify-between gap-3">
                  <div class="flex flex-1 items-center gap-3">
                    <Skeleton class="size-12 rounded-2xl" />
                    <div class="flex-1 space-y-2">
                      <Skeleton class="h-4 w-32 rounded-md" />
                      <Skeleton class="h-3 w-24 rounded-md" />
                    </div>
                  </div>
                  <Skeleton class="h-5 w-12 rounded-full" />
                </div>
                <div class="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
                  <div class="flex flex-1 flex-wrap gap-1.5">
                    <Skeleton class="h-5 w-16 rounded-full" />
                    <Skeleton class="h-5 w-20 rounded-full" />
                  </div>
                  <Skeleton class="h-8 w-24 shrink-0 rounded-full" />
                </div>
              </CardContent>
            </Card>
          </div>

          <!-- Empty State -->
          <Card
            v-else-if="membersStore.members.length === 0"
            class="gap-0 rounded-4xl py-0 shadow-xs!"
          >
            <CardContent
              class="flex flex-col items-center justify-center gap-3 p-10 text-center"
            >
              <div
                class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <icon-users class="size-6" aria-hidden="true" />
              </div>
              <h3 class="text-sm font-bold text-foreground">همکاری یافت نشد</h3>
              <p class="max-w-md text-xs text-muted-foreground">
                همکاری با فیلترهای انتخاب‌شده پیدا نشد.
              </p>
            </CardContent>
          </Card>

          <!-- 2-Column Grid -->
          <div
            v-else
            class="grid grid-cols-1 items-start gap-4 lg:grid-cols-2"
          >
            <MemberCard
              v-for="member in membersStore.members"
              :key="member.id"
              :member="member"
              :is-self="member.user.id === userStore.userProfile?.id"
              :can-manage="canManageMember(member)"
              :can-transfer-ownership="canTransferTo(member)"
              :is-suspended="isSuspended"
              :busy="membersStore.actionMemberId === member.id"
              @open-access="openAccessSheet"
              @toggle-status="openStatusDialog"
              @remove="openRemoveDialog"
              @transfer-ownership="openTransferSheet"
              @leave="leaveDialogOpen = true"
            />
          </div>

          <!-- Pagination -->
          <div
            v-if="membersTotalPages > 1"
            class="flex items-center justify-center gap-2 pt-2"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full px-4 text-xs"
              :disabled="
                membersStore.membersPage <= 1 || membersStore.membersLoading
              "
              @click="loadMembers(membersStore.membersPage - 1)"
            >
              قبلی
            </Button>
            <span class="px-2 text-xs text-muted-foreground">
              صفحه {{ membersStore.membersPage }} از {{ membersTotalPages }}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full px-4 text-xs"
              :disabled="
                membersStore.membersPage >= membersTotalPages ||
                membersStore.membersLoading
              "
              @click="loadMembers(membersStore.membersPage + 1)"
            >
              بعدی
            </Button>
          </div>
        </TabsContent>

        <!-- TAB: INVITES -->
        <TabsContent value="invites" class="mt-4 flex flex-col gap-4">
          <div class="flex flex-col gap-3">
            <div class="relative w-full sm:max-w-xs">
              <icon-search
                class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                v-model="inviteSearch"
                type="text"
                placeholder="جستجو با نام یا شماره موبایل..."
                class="h-9 rounded-full bg-white pr-9 pl-8 text-xs dark:bg-card"
              />
              <button
                v-if="inviteSearch"
                type="button"
                class="absolute top-1/2 left-2.5 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                aria-label="پاک کردن جستجو"
                @click="inviteSearch = ''"
              >
                <icon-close class="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                v-for="chip in INVITE_STATUS_CHIPS"
                :key="chip.value"
                type="button"
                class="shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-colors"
                :class="
                  inviteStatusFilter === chip.value
                    ? 'border-primary bg-primary text-white'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                "
                @click="inviteStatusFilter = chip.value"
              >
                {{ chip.label }}
              </button>
            </div>
          </div>

          <!-- Skeletons -->
          <div
            v-if="membersStore.invitesLoading"
            class="grid grid-cols-1 gap-4 lg:grid-cols-2"
            aria-hidden="true"
          >
            <Card
              v-for="n in 6"
              :key="`inv-skel-${n}`"
              class="gap-0 rounded-4xl border border-border/70 py-0 shadow-xs!"
            >
              <CardContent class="flex flex-col gap-3.5 p-5">
                <div class="flex items-center gap-3">
                  <Skeleton class="size-11 rounded-2xl" />
                  <div class="flex-1">
                    <Skeleton class="h-4 w-28 rounded-md" />
                    <Skeleton class="mt-2 h-3 w-24 rounded-md" />
                  </div>
                </div>
                <Skeleton class="h-14 w-full rounded-2xl" />
                <Skeleton class="h-8 w-full rounded-full" />
              </CardContent>
            </Card>
          </div>

          <!-- Empty State -->
          <Card
            v-else-if="membersStore.invites.length === 0"
            class="gap-0 rounded-4xl py-0 shadow-xs!"
          >
            <CardContent
              class="flex flex-col items-center justify-center gap-3 p-10 text-center"
            >
              <div
                class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
              >
                <icon-inbox class="size-6" aria-hidden="true" />
              </div>
              <h3 class="text-sm font-bold text-foreground">
                دعوت‌نامه‌ای یافت نشد
              </h3>
              <p class="max-w-md text-xs text-muted-foreground">
                هیچ دعوت‌نامه‌ای مطابق با فیلتر فعلی ثبت نشده است.
              </p>
              <Button
                v-if="hasManagePermission && !isSuspended"
                type="button"
                size="sm"
                class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
                @click="inviteSheetOpen = true"
              >
                <icon-user-add class="size-4" aria-hidden="true" />
                <span>دعوت همکار جدید</span>
              </Button>
            </CardContent>
          </Card>

          <!-- 2-Column Grid -->
          <div
            v-else
            class="grid grid-cols-1 gap-4 lg:grid-cols-2"
          >
            <InviteCard
              v-for="invite in membersStore.invites"
              :key="invite.id"
              :invite="invite"
              :can-manage="hasManagePermission"
              :is-suspended="isSuspended"
              :canceling="membersStore.actionInviteId === invite.id"
              @cancel="openCancelInviteDialog"
            />
          </div>

          <!-- Pagination -->
          <div
            v-if="invitesTotalPages > 1"
            class="flex items-center justify-center gap-2 pt-2"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full px-4 text-xs"
              :disabled="
                membersStore.invitesPage <= 1 || membersStore.invitesLoading
              "
              @click="loadInvites(membersStore.invitesPage - 1)"
            >
              قبلی
            </Button>
            <span class="px-2 text-xs text-muted-foreground">
              صفحه {{ membersStore.invitesPage }} از {{ invitesTotalPages }}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full px-4 text-xs"
              :disabled="
                membersStore.invitesPage >= invitesTotalPages ||
                membersStore.invitesLoading
              "
              @click="loadInvites(membersStore.invitesPage + 1)"
            >
              بعدی
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      <!-- Member 2-Step Access Sheet (Assigned Roles -> Roles Catalog) -->
      <MemberAccessSheet
        v-model:open="accessSheetOpen"
        :member="selectedMember"
        :roles-catalog="rolesStore.roles"
        :roles-loading="rolesStore.loading"
        :can-manage="
          selectedMember ? canManageMember(selectedMember) : false
        "
        :can-grant-role="canGrantRole"
        :submitting="membersStore.submitting"
        @save-roles="handleSaveRoles"
      />

      <!-- Invite New Member Sheet -->
      <InviteMemberSheet
        v-model:open="inviteSheetOpen"
        :roles-catalog="rolesStore.roles"
        :roles-loading="rolesStore.loading"
        :can-grant-role="canGrantRole"
        :submitting="membersStore.submitting"
        @submit="handleCreateInvite"
      />

      <!-- Transfer Ownership Sheet -->
      <TransferOwnershipSheet
        v-model:open="transferSheetOpen"
        :member="transferTarget"
        :roles-catalog="rolesStore.roles"
        :roles-loading="rolesStore.loading"
        :submitting="membersStore.submitting"
        @confirm="handleTransferOwnership"
      />

      <!-- Toggle Status Dialog -->
      <AlertDialog v-model:open="statusDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {{
                statusTarget?.status === "ACTIVE"
                  ? "تعلیق عضویت همکار"
                  : "فعال‌سازی مجدد همکار"
              }}
            </AlertDialogTitle>
            <AlertDialogDescription>
              آیا از
              {{
                statusTarget?.status === "ACTIVE" ? "تعلیق" : "فعال‌سازی مجدد"
              }}
              همکاری «{{ statusTarget?.user.fullName }}» مطمئن هستید؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(membersStore.actionMemberId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              :disabled="Boolean(membersStore.actionMemberId)"
              @click.prevent="confirmToggleStatus"
            >
              <Spinner v-if="membersStore.actionMemberId" class="size-3.5" />
              <span v-else>تأیید</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <!-- Remove Member Dialog -->
      <AlertDialog v-model:open="removeDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف همکار از برگزارکننده</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از حذف «{{ removeTarget?.user.fullName }}» از تیم این
              برگزارکننده مطمئن هستید؟ تمام دسترسی‌های او بلافاصله لغو می‌شود.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(membersStore.actionMemberId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
              :disabled="Boolean(membersStore.actionMemberId)"
              @click.prevent="confirmRemoveMember"
            >
              <Spinner v-if="membersStore.actionMemberId" class="size-3.5" />
              <span v-else>بله، حذف شود</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <!-- Cancel Invite Dialog -->
      <AlertDialog v-model:open="cancelInviteDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>لغو دعوت‌نامه همکاری</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از لغو دعوت‌نامه ارسال‌شده برای «{{
                cancelInviteTarget?.targetUser.fullName
              }}» مطمئن هستید؟
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(membersStore.actionInviteId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50"
              :disabled="Boolean(membersStore.actionInviteId)"
              @click.prevent="confirmCancelInvite"
            >
              <Spinner v-if="membersStore.actionInviteId" class="size-3.5" />
              <span v-else>بله، لغو شود</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </template>

    <!-- Leave Organizer Dialog (also accessible in no-permission state for non-owners) -->
    <AlertDialog v-model:open="leaveDialogOpen">
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>خروج از برگزارکننده</AlertDialogTitle>
          <AlertDialogDescription>
            آیا از خروج داوطلبانه از فضای کاری «{{
              workspaceStore.activeWorkspace?.name
            }}» مطمئن هستید؟ برای بازگشت باید دوباره دعوت شوید.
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
  </div>
</template>
