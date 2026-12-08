<template>
  <div class="mt-4">
    <!-- Section Header -->
    <div class="flex justify-between items-center gap-2 mb-2">
      <div class="flex items-center gap-2">
        <icon-users class="size-3.75 text-gray-500 dark:text-gray-300" />
        <div class="text-[13px] text-gray-500 dark:text-gray-300">مربیان</div>
      </div>
      <div>
        <Button
          v-if="coachRoster?.can?.manageCoaches"
          class="w-full text-[13px] dark:text-gray-300"
          size="sm"
          @click="openAddDrawer"
          aria-label="افزودن مربی"
        >
          افزودن مربی
        </Button>
      </div>
    </div>

    <!-- Coach Cards -->
    <template v-if="loading">
      <!-- Skeleton content: shown while coach roster is loading -->
      <Card
        v-for="n in pageSize"
        :key="`coach-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
        aria-hidden="true"
      >
        <CardContent class="px-3">
          <div class="flex justify-start items-center gap-1">
            <div class="w-full flex justify-start items-center gap-2">
              <Skeleton class="w-15 h-15 rounded-full mb-2 shrink-0" />
              <div
                class="shrink w-full flex-1 flex justify-between items-center gap-4"
              >
                <div class="flex flex-col gap-1">
                  <Skeleton class="h-5.25 w-28 rounded-md" />
                  <Skeleton class="h-4.5 w-16 rounded-md" />
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <Skeleton class="h-8 w-8 rounded-md" />
                <Skeleton class="h-8 w-8 rounded-md" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </template>
    <Card
      v-else-if="!(coachRoster?.items?.length)"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-2 py-8 px-4">
        <icon-users class="size-8 text-gray-500 dark:text-gray-300" />
        <p class="text-gray-500 dark:text-gray-300 text-[14px]">
          هیچ مربی‌ای در این فصل ثبت نشده است
        </p>
      </CardContent>
    </Card>
    <InfiniteScroll
      v-else
      :has-more="hasMore"
      :loading="loadingMore"
      @load-more="loadMore"
    >
      <!-- Real content: shown after coach roster is loaded -->
      <Card
        v-for="member in coachRoster?.items"
        :key="member.id"
        class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
      >
        <CardContent class="px-3">
          <div class="flex justify-start items-center gap-1">
            <div class="w-full flex justify-start items-center gap-2">
              <div
                class="w-15 h-15 rounded-full border border-gray-300"
                :class="member.user?.avatarUrl ? '' : 'bg-primary'"
              >
                <img
                  v-if="member.user?.avatarUrl"
                  :src="member.user.avatarUrl"
                  class="w-full h-full object-cover rounded-full"
                  alt="آواتار مربی"
                />
                <img
                  v-else
                  :src="defaultAvatar"
                  class="w-full h-full object-cover rounded-full p-1.5"
                  alt="آواتار مربی"
                />
              </div>
              <div
                class="shrink w-full flex-1 flex justify-between items-center gap-4"
              >
                <div>
                  <div class="text-[14px] font-semibold">
                    {{ member.user?.fullName ?? "—" }}
                  </div>
                  <div
                    class="text-[12px] font-semibold"
                    :class="
                      member.isHeadCoach
                        ? 'text-primary dark:text-primary'
                        : 'text-gray-600 dark:text-gray-400'
                    "
                  >
                    {{ member.isHeadCoach ? "سرمربی" : "مربی" }}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <Button
                  v-if="member?.can?.edit"
                  class="text-[12px]"
                  size="sm"
                  variant="ghost"
                  aria-label="ویرایش مربی"
                  @click="openEditDrawer(member)"
                >
                  <icon-edit class="size-4" />
                </Button>
                <AlertDialog v-if="member?.can?.delete">
                  <AlertDialogTrigger as-child>
                    <Button
                      class="text-[12px]"
                      size="sm"
                      variant="ghost"
                      aria-label="حذف مربی"
                    >
                      <icon-trash class="size-4.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف مربی</AlertDialogTitle>
                      <AlertDialogDescription>
                        آیا از حذف «{{ member.user?.fullName }}» مطمئن هستید؟
                        این عمل قابل بازگشت نیست.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>انصراف</AlertDialogCancel>
                      <AlertDialogAction
                        class="bg-destructive text-white hover:bg-destructive/90"
                        @click="confirmDelete(member)"
                      >
                        حذف
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </InfiniteScroll>

    <!-- Add Coach Drawer -->
    <Drawer v-model:open="addDrawerOpen">
      <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
        <DrawerHeader>
          <DrawerTitle>افزودن مربی</DrawerTitle>
          <DrawerDescription>
            مربی مورد نظر را جستجو و انتخاب کنید
          </DrawerDescription>
        </DrawerHeader>

        <div class="flex flex-col gap-4 px-4">
          <!-- Combobox: user search -->
          <div class="flex flex-col gap-1">
            <Combobox
              v-model="selectedUserValue"
              @update:model-value="handleUserSelect"
              dir="rtl"
            >
              <ComboboxAnchor class="w-full border rounded-md" dir="rtl">
                <ComboboxInput
                  dir="rtl"
                  v-model="searchQuery"
                  placeholder="نام مربی را تایپ کنید..."
                  class="custom-input-focus text-[13px]"
                  :display-value="() => selectedUser?.fullName ?? ''"
                />
              </ComboboxAnchor>
              <ComboboxList dir="rtl">
                <ComboboxEmpty dir="rtl">
                  <div
                    class="text-gray-600 dark:text-gray-300 text-[13px] translate-y-1"
                  >
                    مربی‌ای یافت نشد.
                  </div>
                </ComboboxEmpty>
                <ComboboxGroup dir="rtl">
                  <ComboboxItem
                    v-for="user in userSearchResults"
                    :key="user.id"
                    :value="user.id"
                    dir="rtl"
                  >
                    <div class="flex items-center gap-2">
                      <div
                        class="w-10 h-10 rounded-full border border-gray-300 bg-primary shrink-0"
                      >
                        <img
                          v-if="user.avatarUrl"
                          :src="user.avatarUrl"
                          class="w-full h-full object-cover rounded-full"
                          alt=""
                        />
                        <img
                          v-else
                          :src="defaultAvatar"
                          class="w-full h-full object-cover rounded-full p-0.5"
                          alt=""
                        />
                      </div>
                      <span class="font-medium text-[13px]">
                        {{ user.fullName }}
                      </span>
                    </div>
                    <ComboboxItemIndicator />
                  </ComboboxItem>
                </ComboboxGroup>
              </ComboboxList>
            </Combobox>
          </div>

          <!-- isHeadCoach Switch (shown after user is selected) -->
          <div
            v-if="selectedUser && coachRoster?.can?.assignHeadCoach"
            class="flex items-center justify-between p-3 rounded-xl border"
          >
            <CustomLabel label="سرمربی" />
            <Switch v-model="addIsHeadCoach" />
          </div>
        </div>

        <DrawerFooter>
          <Button :disabled="!selectedUser" @click="handleAddSubmit" class="dark:text-gray-300">
            ثبت
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>

    <!-- Edit Coach Drawer -->
    <Drawer v-model:open="editDrawerOpen">
      <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
        <DrawerHeader>
          <DrawerTitle>ویرایش مربی</DrawerTitle>
          <DrawerDescription>سمت مربی را ویرایش کنید</DrawerDescription>
        </DrawerHeader>

        <div class="flex flex-col gap-4 px-4">
          <!-- Selected user info (read-only) -->
          <div
            v-if="editingMember"
            class="flex items-center gap-3 p-3 rounded-xl border"
          >
            <div
              class="w-12 h-12 rounded-full border border-gray-300 bg-primary shrink-0"
            >
              <img
                v-if="editingMember.user?.avatarUrl"
                :src="editingMember.user.avatarUrl"
                class="w-full h-full object-cover rounded-full"
                alt=""
              />
              <img
                v-else
                :src="defaultAvatar"
                class="w-full h-full object-cover rounded-full p-1"
                alt=""
              />
            </div>
            <div>
              <div class="text-[14px] font-semibold">
                {{ editingMember.user?.fullName }}
              </div>
            </div>
          </div>

          <!-- isHeadCoach Switch -->
          <div
            v-if="coachRoster?.can?.assignHeadCoach"
            class="flex items-center justify-between p-3 rounded-xl border"
          >
            <CustomLabel label="سرمربی" />
            <Switch v-model="editIsHeadCoach" />
          </div>
        </div>

        <DrawerFooter>
          <Button @click="handleEditSubmit" class="dark:text-gray-300">
            ذخیره
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import defaultAvatar from "../../../../assets/img/avatar.png";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "~/components/ui/pagination";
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
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
} from "~/components/ui/combobox";
import { Switch } from "~/components/ui/switch";

import { useTeamStore } from "~/store/team";
import { useUserStore } from "~/store/user";

const props = defineProps<{
  seasonId?: number | string | null;
}>();

const teamStore = useTeamStore();
const userStore = useUserStore();
const {
  coachRoster,
  coachRosterMeta,
  coachRosterLoading: loading,
  coachRosterLoadingMore: loadingMore,
} = storeToRefs(teamStore);
const { usersSearchResult } = storeToRefs(userStore);

const route = useRoute();
const teamId = computed(() => Number(route.params.slug));

// ─── Pagination / Infinite Scroll ──────────────────────────────────────

const page = ref(1);
const pageSize = 10;
const hasMore = computed(
  () =>
    (coachRoster.value?.items?.length ?? 0) <
    (coachRosterMeta.value?.total ?? 0),
);

// ─── Add Drawer state ──────────────────────────────────────────────────

const addDrawerOpen = ref(false);
const searchQuery = ref("");
const selectedUser = ref<any>(null);
const selectedUserValue = ref<string | null>(null);
const addIsHeadCoach = ref(false);
const userSearchResults = computed(
  () => usersSearchResult.value?.items ?? usersSearchResult.value ?? [],
);

// Debounce timer
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

watch(searchQuery, (newVal) => {
  if (searchDebounceTimer) {
    clearTimeout(searchDebounceTimer);
  }

  if (!newVal || newVal.trim().length === 0) {
    usersSearchResult.value = null;
    return;
  }

  searchDebounceTimer = setTimeout(() => {
    userStore.getUserSearch({
      query: newVal.trim(),
      role: ["COACH"] as any,
      pageSize: 20,
    });
  }, 300);
});

const handleUserSelect = (value: any) => {
  if (value == null) {
    selectedUser.value = null;
    selectedUserValue.value = null;
    return;
  }

  const found = userSearchResults.value.find(
    (u: any) => String(u.id) === String(value),
  );
  if (found) {
    selectedUser.value = found;
    selectedUserValue.value = String(found.id);
  }
};

const openAddDrawer = () => {
  resetAddForm();
  addDrawerOpen.value = true;
};

const resetAddForm = () => {
  searchQuery.value = "";
  selectedUser.value = null;
  selectedUserValue.value = null;
  addIsHeadCoach.value = false;
  usersSearchResult.value = null;
};

const handleAddSubmit = () => {
  if (!selectedUser.value) return;

  const payload = {
    userId: selectedUser.value.id,
    seasonId: props.seasonId,
    role: "COACH",
    isHeadCoach: addIsHeadCoach.value,
  };

  teamStore.addRosterMember(teamId.value, payload).then(() => {
    addDrawerOpen.value = false;
    resetAddForm();
    page.value = 1;
    loadRoster(false);
  });
};

// ─── Edit Drawer state ─────────────────────────────────────────────────

const editDrawerOpen = ref(false);
const editingMember = ref<any>(null);
const editIsHeadCoach = ref(false);

const openEditDrawer = (member: any) => {
  editingMember.value = member;
  editIsHeadCoach.value = member.isHeadCoach ?? false;
  editDrawerOpen.value = true;
};

const handleEditSubmit = () => {
  if (!editingMember.value) return;

  teamStore
    .updateRosterMember(teamId.value, editingMember.value.id, {
      seasonId: props.seasonId,
      isHeadCoach: editIsHeadCoach.value,
      role: "COACH",
    })
    .then(() => {
      editDrawerOpen.value = false;
      editingMember.value = null;
      editIsHeadCoach.value = false;
      page.value = 1;
      loadRoster(false);
    });
};

// ─── Delete ────────────────────────────────────────────────────────────

const confirmDelete = (member: any) => {
  teamStore
    .removeRosterMember(teamId.value, member.id, props.seasonId)
    .then(() => {
      page.value = 1;
      loadRoster(false);
    });
};

// ─── Data loading ──────────────────────────────────────────────────────

const loadRoster = (append = false) => {
  if (!props.seasonId) return;
  return teamStore.getRoster(
    teamId.value,
    {
      role: "COACH",
      seasonId: props.seasonId ?? undefined,
      page: page.value,
      pageSize,
    },
    append,
  );
};

const loadMore = () => {
  if (loading.value || loadingMore.value || !hasMore.value) return;
  page.value += 1;
  loadRoster(true);
};

watch(
  () => props.seasonId,
  () => {
    page.value = 1;
    loadRoster(false);
  },
);

onMounted(() => {
  page.value = 1;
  loadRoster(false);
});
</script>
