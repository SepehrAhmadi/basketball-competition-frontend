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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import RoleCard from "~/components/view/organizer/roles/RoleCard.vue";
import RoleFormSheet from "~/components/view/organizer/roles/RoleFormSheet.vue";
import {
  useOrganizerPermission,
  type OrganizerPermission,
} from "~/composables/organizer/useOrganizerPermission";
import { useOrganizerRolesStore } from "~/store/organizer/roles";
import {
  MAX_ROLES_PER_ORGANIZER,
  type OrganizerRoleItem,
} from "~/store/organizer/roles/state";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const workspaceStore = useOrganizerWorkspaceStore();
const rolesStore = useOrganizerRolesStore();
const {
  isOwner,
  isSuspended,
  permissions: actorPermissions,
  hasPermission,
  canManageRole,
} = useOrganizerPermission();

const canViewRoles = computed(() => hasPermission("organizer.roles.view"));
const hasManagePermission = computed(() =>
  hasPermission("organizer.roles.manage"),
);

const search = ref("");
let searchTimer: ReturnType<typeof setTimeout> | null = null;

const clearSearchTimer = () => {
  if (searchTimer) {
    clearTimeout(searchTimer);
    searchTimer = null;
  }
};

const sheetOpen = ref(false);
const sheetMode = ref<"create" | "edit" | "view">("create");
const selectedRole = ref<OrganizerRoleItem | null>(null);

const deleteDialogOpen = ref(false);
const deleteTarget = ref<OrganizerRoleItem | null>(null);

const permissionLabelMap = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {};
  for (const group of rolesStore.permissionCatalog) {
    for (const perm of group.permissions) {
      map[perm.code] = perm.label;
    }
  }
  return map;
});

const loadData = async () => {
  if (!workspaceStore.activeOrganizerId || !canViewRoles.value) return;
  await Promise.all([
    rolesStore.fetchRoles({
      search: search.value,
      organizerId: workspaceStore.activeOrganizerId,
    }),
    rolesStore.fetchPermissionCatalog(false, workspaceStore.activeOrganizerId),
  ]);
};

watch(search, (val) => {
  clearSearchTimer();
  searchTimer = setTimeout(() => {
    if (!canViewRoles.value || !workspaceStore.activeOrganizerId) return;
    void rolesStore.fetchRoles({
      search: val,
      organizerId: workspaceStore.activeOrganizerId,
    });
  }, 300);
});

watch(
  () => workspaceStore.activeOrganizerId,
  (id, prev) => {
    if (id === prev) return;
    clearSearchTimer();
    search.value = "";
    sheetOpen.value = false;
    selectedRole.value = null;
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
    rolesStore.reset();
    if (id && canViewRoles.value) {
      void loadData();
    }
  },
);

const openCreate = () => {
  sheetMode.value = "create";
  selectedRole.value = null;
  sheetOpen.value = true;
};

const openEdit = (role: OrganizerRoleItem) => {
  sheetMode.value = "edit";
  selectedRole.value = role;
  sheetOpen.value = true;
};

const openView = (role: OrganizerRoleItem) => {
  sheetMode.value = "view";
  selectedRole.value = role;
  sheetOpen.value = true;
};

const handleSheetSubmit = async (payload: {
  name: string;
  description: string | null;
  permissions: OrganizerPermission[];
}) => {
  if (sheetMode.value === "create") {
    const created = await rolesStore.createRole(payload);
    if (created) {
      sheetOpen.value = false;
    }
    return;
  }

  if (sheetMode.value === "edit" && selectedRole.value) {
    const updated = await rolesStore.updateRole(selectedRole.value.id, payload);
    if (updated) {
      sheetOpen.value = false;
      selectedRole.value = updated;
    }
  }
};

const openDeleteDialog = (role: OrganizerRoleItem) => {
  deleteTarget.value = role;
  deleteDialogOpen.value = true;
};

const confirmDelete = async () => {
  if (!deleteTarget.value) return;
  const ok = await rolesStore.deleteRole(deleteTarget.value.id);
  if (ok) {
    deleteDialogOpen.value = false;
    deleteTarget.value = null;
  }
};

const clearSearch = () => {
  search.value = "";
};

onMounted(() => {
  void loadData();
});

onBeforeUnmount(() => {
  clearSearchTimer();
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- No Permission State -->
    <Card v-if="!canViewRoles" class="gap-0 rounded-4xl py-0 shadow-xs!">
      <CardContent
        class="flex flex-col items-center justify-center gap-3 p-10 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        >
          <icon-lock class="size-6" aria-hidden="true" />
        </div>
        <h2 class="text-sm font-bold text-foreground">
          دسترسی به مدیریت نقش‌ها ندارید
        </h2>
        <p class="max-w-md text-xs leading-6 text-muted-foreground">
          برای مشاهده یا مدیریت نقش‌های این برگزارکننده، با مالک فضای کاری تماس
          بگیرید.
        </p>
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
          در حالت تعلیق امکان ایجاد، ویرایش یا حذف نقش‌ها غیرفعال است.
        </AlertDescription>
      </Alert>

      <!-- Toolbar Card -->
      <Card class="gap-0 rounded-4xl py-0 shadow-xs!">
        <CardContent
          class="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between"
        >
          <div class="flex items-start gap-3">
            <div
              class="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-sky-300"
            >
              <icon-shield-check class="size-5" aria-hidden="true" />
            </div>
            <div class="flex flex-col gap-1">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base font-bold text-foreground">
                  نقش‌های دسترسی برگزارکننده
                </h2>
                <Badge
                  variant="secondary"
                  class="rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                >
                  {{ rolesStore.roles.length }} / {{ MAX_ROLES_PER_ORGANIZER }} نقش
                </Badge>
              </div>
              <p class="text-xs text-muted-foreground">
                نقش‌های پیش‌فرض و سفارشی را تعریف کنید و سطوح دسترسی هر گروه را
                مدیریت نمایید.
              </p>
            </div>
          </div>

          <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div class="relative w-full sm:w-64">
              <icon-search
                class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                v-model="search"
                type="text"
                placeholder="جستجوی نقش..."
                class="h-9 rounded-full pr-9 pl-8 text-xs"
              />
              <button
                v-if="search"
                type="button"
                class="absolute top-1/2 left-2.5 -translate-y-1/2 cursor-pointer rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                aria-label="پاک کردن جستجو"
                @click="clearSearch"
              >
                <icon-close class="size-3.5" aria-hidden="true" />
              </button>
            </div>

            <Button
              v-if="hasManagePermission"
              type="button"
              size="sm"
              :disabled="isSuspended || !rolesStore.canCreateMoreRoles"
              class="h-9 cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="openCreate"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>ایجاد نقش جدید</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <!-- Loading Skeletons -->
      <div
        v-if="rolesStore.loading && !rolesStore.loaded"
        class="grid grid-cols-1 gap-4 lg:grid-cols-2"
        aria-hidden="true"
      >
        <Card
          v-for="n in 6"
          :key="`role-skel-${n}`"
          class="gap-0 rounded-4xl border border-border/70 py-0 shadow-xs!"
        >
          <CardContent class="flex flex-col gap-3.5 p-5">
            <div class="flex items-center gap-3">
              <Skeleton class="size-10 rounded-2xl" />
              <div class="flex-1">
                <Skeleton class="h-4 w-28 rounded-md" />
                <Skeleton class="mt-1.5 h-3 w-20 rounded-md" />
              </div>
            </div>
            <Skeleton class="h-10 w-full rounded-xl" />
            <div class="flex gap-1.5">
              <Skeleton class="h-5 w-16 rounded-full" />
              <Skeleton class="h-5 w-20 rounded-full" />
            </div>
            <div class="flex gap-2 border-t border-border/60 pt-3">
              <Skeleton class="h-8 flex-1 rounded-full" />
              <Skeleton class="h-8 w-16 rounded-full" />
            </div>
          </CardContent>
        </Card>
      </div>

      <!-- Empty State -->
      <Card v-else-if="rolesStore.roles.length === 0" class="gap-0 rounded-4xl py-0 shadow-xs!">
        <CardContent
          class="flex flex-col items-center justify-center gap-3 p-10 text-center"
        >
          <div
            class="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
          >
            <icon-shield-check class="size-6" aria-hidden="true" />
          </div>
          <template v-if="search.trim()">
            <h3 class="text-sm font-bold text-foreground">نقشی یافت نشد</h3>
            <p class="max-w-md text-xs text-muted-foreground">
              هیچ نقشی مطابق با «{{ search.trim() }}» پیدا نشد.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              class="cursor-pointer rounded-full px-5 text-xs"
              @click="clearSearch"
            >
              پاک کردن جستجو
            </Button>
          </template>
          <template v-else>
            <h3 class="text-sm font-bold text-foreground">
              هنوز نقشی تعریف نشده است
            </h3>
            <p class="max-w-md text-xs text-muted-foreground">
              برای تخصیص دسترسی به همکاران، اولین نقش را ایجاد کنید.
            </p>
            <Button
              v-if="hasManagePermission && !isSuspended"
              type="button"
              size="sm"
              class="cursor-pointer gap-1.5 rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
              @click="openCreate"
            >
              <icon-plus class="size-4" aria-hidden="true" />
              <span>ایجاد نقش جدید</span>
            </Button>
          </template>
        </CardContent>
      </Card>

      <!-- Roles 2-Column Grid -->
      <div
        v-else
        class="grid grid-cols-1 items-start gap-4 lg:grid-cols-2"
      >
        <RoleCard
          v-for="role in rolesStore.roles"
          :key="role.id"
          :role="role"
          :permission-label-map="permissionLabelMap"
          :can-manage="canManageRole(role.permissions)"
          :has-manage-permission="hasManagePermission"
          :is-suspended="isSuspended"
          :deleting="rolesStore.deletingId === role.id"
          @view="openView"
          @edit="openEdit"
          @delete="openDeleteDialog"
        />
      </div>

      <!-- Create / Edit / View Role Sheet -->
      <RoleFormSheet
        v-model:open="sheetOpen"
        :mode="sheetMode"
        :role="selectedRole"
        :catalog="rolesStore.permissionCatalog"
        :catalog-loading="rolesStore.catalogLoading"
        :submitting="rolesStore.submitting"
        :is-owner="isOwner"
        :actor-permissions="actorPermissions"
        @submit="handleSheetSubmit"
      />

      <!-- Delete Confirmation Dialog -->
      <AlertDialog v-model:open="deleteDialogOpen">
        <AlertDialogContent dir="rtl">
          <AlertDialogHeader>
            <AlertDialogTitle>حذف نقش</AlertDialogTitle>
            <AlertDialogDescription>
              آیا از حذف نقش «{{ deleteTarget?.name }}» مطمئن هستید؟ این عملیات
              قابل بازگشت نیست.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel :disabled="Boolean(rolesStore.deletingId)">
              انصراف
            </AlertDialogCancel>
            <AlertDialogAction
              class="bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
              :disabled="Boolean(rolesStore.deletingId)"
              @click.prevent="confirmDelete"
            >
              <Spinner v-if="rolesStore.deletingId" class="size-3.5" />
              <span v-else>بله، حذف شود</span>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </template>
  </div>
</template>
