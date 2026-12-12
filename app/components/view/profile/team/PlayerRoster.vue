<template>
  <div class="mt-4">
    <!-- Section Header -->
    <div class="flex justify-between items-center gap-2 mb-4">
      <div class="flex items-center gap-2">
        <icon-users class="size-3.75 text-gray-500 dark:text-gray-300" />
        <div class="text-[11px] text-gray-500 dark:text-gray-300">بازیکنان</div>
      </div>
      <div>
        <Button
          v-if="playerRoster?.can?.managePlayers"
          class="w-full text-[11px] dark:text-gray-300"
          size="sm"
          @click="openAddDrawer"
          aria-label="افزودن بازیکن"
        >
          افزودن بازیکن
        </Button>
      </div>
    </div>

    <!-- Age category & cutoff info bar -->
    <div
      v-if="rosterAgeCategory"
      class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gray-200 dark:border-gray-700 bg-card px-3 py-2 mb-3 text-[10px]"
    >
      <span class="font-medium text-gray-700 dark:text-gray-200">
        رده سنی: {{ rosterAgeCategory.name }}
      </span>
      <span
        v-if="rosterAgeCategory.minBirthDate"
        class="text-gray-600 dark:text-gray-400"
      >
        حداقل تاریخ تولد فصل: {{ rosterAgeCategory.minBirthDate }}
      </span>
      <span v-else class="text-gray-500 dark:text-gray-400">
        حدنصاب سنی این فصل هنوز ثبت نشده است
      </span>
    </div>

    <!-- Player Cards -->
    <template v-if="loading">
      <!-- Skeleton content: shown while player roster is loading -->
      <Card
        v-for="n in pageSize"
        :key="`player-skeleton-${n}`"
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
                  <Skeleton class="h-4.5 w-24 rounded-md" />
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
      v-else-if="!(playerRoster?.items?.length)"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-2 py-8 px-4">
        <icon-users class="size-8 text-gray-500 dark:text-gray-300" />
        <p class="text-gray-500 dark:text-gray-300 text-[12px]">
          هیچ بازیکنی در این فصل ثبت نشده است
        </p>
      </CardContent>
    </Card>
    <InfiniteScroll
      v-else
      :has-more="hasMore"
      :loading="loadingMore"
      @load-more="loadMore"
    >
      <!-- Real content: shown after player roster is loaded -->
      <div
        v-for="member in playerRoster?.items"
        :key="member.id"
        class="mb-2"
      >
        <Card class="relative z-10 w-full shadow-xs! rounded-4xl gap-4 py-3 px-1">
          <CardContent class="px-3">
            <div class="flex justify-start items-center gap-1">
              <div class="w-full flex justify-start items-center gap-2">
                <div class="relative mb-2 shrink-0">
                  <div
                    class="w-15 h-15 rounded-full border border-gray-300"
                    :class="member.user?.avatarUrl ? '' : 'bg-primary'"
                  >
                    <img
                      v-if="member.user?.avatarUrl"
                      :src="member.user.avatarUrl"
                      class="w-full h-full object-cover rounded-full"
                      alt="آواتار بازیکن"
                    />
                    <img
                      v-else
                      :src="defaultAvatar"
                      class="w-full h-full object-cover rounded-full p-1.5"
                      alt="آواتار بازیکن"
                    />
                  </div>
                  <span
                    v-if="member.jerseyNumber != null"
                    class="absolute -bottom-1 -right-1 flex items-center justify-center min-w-6 h-6 px-1 rounded-full bg-primary text-white text-[9px] font-bold border-2 border-white dark:border-gray-900 shadow-sm"
                    dir="ltr"
                  >
                    {{ member.jerseyNumber }}
                  </span>
                </div>
                <div
                  class="shrink w-full flex-1 flex justify-between items-center gap-4"
                >
                  <div>
                    <div class="text-[12px] font-semibold">
                      {{ member.user?.fullName ?? "—" }}
                    </div>
                    <div
                      class="text-[10px] text-gray-600 dark:text-gray-400 font-semibold"
                    >
                      پیراهن: {{ member.jerseyNumber ?? "—" }}
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  <Button
                    v-if="member?.can?.edit"
                    class="text-[10px]"
                    size="sm"
                    variant="ghost"
                    aria-label="ویرایش بازیکن"
                    @click="openEditDrawer(member)"
                  >
                    <icon-edit class="size-4" />
                  </Button>
                  <AlertDialog v-if="member?.can?.delete">
                    <AlertDialogTrigger as-child>
                      <Button
                        class="text-[10px]"
                        size="sm"
                        variant="ghost"
                        aria-label="حذف بازیکن"
                      >
                        <icon-trash class="size-4.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>حذف بازیکن</AlertDialogTitle>
                        <AlertDialogDescription>
                          آیا از حذف «{{ member.user?.fullName }}» مطمئن هستید؟
                          این عمل قابل بازگشت نیست.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>انصراف</AlertDialogCancel>
                        <AlertDialogAction
                          class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
                          :disabled="handlerStore.loadingBtn"
                          @click="confirmDelete(member)"
                        >
                          <Spinner v-if="handlerStore.loadingBtn" />
                          <span v-else>حذف</span>
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <div
          v-if="member.ageAdvisory"
          class="mx-4 -mt-3.5 pt-4.5 pb-1 px-3.5 rounded-b-2xl border border-t-0 border-amber-200/80 bg-amber-50/95 dark:border-amber-800/60 dark:bg-amber-950/45 flex items-center gap-1.5"
        >
          <span class="size-1.5 rounded-full bg-amber-500 shrink-0" />
          <span class="text-[8.5px] leading-tight text-amber-800 dark:text-amber-200 truncate">
            {{ member.ageAdvisory.message }}
          </span>
        </div>
      </div>
    </InfiniteScroll>

    <!-- Add Player Drawer -->
    <Drawer v-model:open="addDrawerOpen">
      <DrawerContent class="h-screen max-h-screen mt-0 rounded-none flex flex-col">
        <DrawerHeader class="shrink-0">
          <DrawerTitle>افزودن بازیکن</DrawerTitle>
          <DrawerDescription>
            {{
              selectedUser
                ? "شماره پیراهن بازیکن را وارد و ثبت کنید"
                : "نام یا شماره موبایل بازیکن را جستجو و انتخاب کنید"
            }}
          </DrawerDescription>
        </DrawerHeader>

        <!-- Search & filter bar (hidden once user is selected) -->
        <div
          v-if="!selectedUser"
          class="px-4 pb-3 flex flex-col gap-2.5 shrink-0"
        >
          <div
            v-if="hasSeasonCutoff"
            class="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2"
          >
            <span class="text-[11px] font-medium">
              فقط بازیکنان واجد شرایط سنی
            </span>
            <Switch
              v-model="onlyEligible"
              aria-label="فقط بازیکنان واجد شرایط سنی"
            />
          </div>

          <div class="relative flex items-center">
            <icon-search
              class="size-4 text-gray-400 absolute right-3 pointer-events-none"
            />
            <Input
              ref="searchInputRef"
              v-model="searchQuery"
              dir="rtl"
              placeholder="نام یا شماره موبایل بازیکن را تایپ کنید..."
              aria-label="جستجوی بازیکن"
              class="custom-input-focus text-[11px] pr-9 pl-9"
            />
            <div class="absolute left-2.5 flex items-center gap-1">
              <Spinner
                v-if="userSearchLoading"
                class="size-4 text-primary"
              />
              <button
                v-else-if="searchQuery"
                type="button"
                aria-label="پاک کردن جستجو"
                class="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                @click="searchQuery = ''"
              >
                <icon-close class="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        <!-- Scrollable body -->
        <div class="flex-1 overflow-y-auto min-h-0 px-4 pb-4">
          <Transition name="fade-slide" mode="out-in">
            <!-- Step 1: Search results -->
            <div v-if="!selectedUser" key="player-search-step">
              <div
                v-if="!searchQuery.trim()"
                class="flex flex-col items-center justify-center gap-2 py-12 text-center"
              >
                <icon-search class="size-8 text-gray-400 dark:text-gray-500" />
                <p class="text-[11.5px] text-gray-500 dark:text-gray-400">
                  برای پیدا کردن بازیکن، نام یا شماره موبایل را بنویسید
                </p>
              </div>

              <div
                v-else-if="userSearchLoading && userSearchResults.length === 0"
                class="flex flex-col gap-2"
                aria-hidden="true"
              >
                <div
                  v-for="n in 4"
                  :key="`player-search-skel-${n}`"
                  class="rounded-2xl border p-3 flex items-center gap-3"
                >
                  <Skeleton class="w-11 h-11 rounded-full shrink-0" />
                  <div class="flex-1 flex flex-col gap-1.5">
                    <Skeleton class="h-4 w-32 rounded-md" />
                    <Skeleton class="h-3.5 w-24 rounded-md" />
                  </div>
                </div>
              </div>

              <div
                v-else-if="userSearchResults.length === 0"
                class="flex flex-col items-center justify-center gap-2 py-12 text-center"
              >
                <icon-users class="size-8 text-gray-400 dark:text-gray-500" />
                <p class="text-[12px] text-gray-500 dark:text-gray-400">
                  بازیکنی یافت نشد
                </p>
              </div>

              <TransitionGroup
                v-else
                name="card-list"
                tag="div"
                class="flex flex-col gap-2"
              >
                <button
                  v-for="user in userSearchResults"
                  :key="user.id"
                  type="button"
                  :disabled="isAlreadyInRoster(user.id)"
                  class="w-full text-right rounded-2xl border p-3 flex items-center justify-between gap-3 transition-all duration-200"
                  :class="
                    isAlreadyInRoster(user.id)
                      ? 'opacity-55 cursor-not-allowed bg-muted/40 border-gray-200 dark:border-gray-800'
                      : 'border-gray-200 dark:border-gray-700/80 bg-card hover:border-primary/40 hover:bg-accent/40 active:scale-[0.99]'
                  "
                  @click="selectUser(user)"
                >
                  <div class="flex items-center gap-2.5 min-w-0 flex-1">
                    <div
                      class="w-11 h-11 rounded-full border border-gray-300 bg-primary shrink-0 overflow-hidden"
                    >
                      <img
                        v-if="user.avatarUrl"
                        :src="user.avatarUrl"
                        class="w-full h-full object-cover"
                        alt=""
                      />
                      <img
                        v-else
                        :src="defaultAvatar"
                        class="w-full h-full object-cover p-0.5"
                        alt=""
                      />
                    </div>
                    <div class="flex flex-col gap-0.5 min-w-0 flex-1">
                      <span class="font-semibold text-[11.5px] truncate">
                        {{ user.fullName }}
                      </span>
                      <span
                        v-if="user.phone"
                        class="text-[10px] text-gray-500 dark:text-gray-400"
                        dir="ltr"
                      >
                        {{ user.phone }}
                      </span>
                      <span
                        v-if="user.ageAdvisory"
                        class="text-[9px] text-amber-700 dark:text-amber-300 truncate"
                      >
                        {{ user.ageAdvisory.message }}
                      </span>
                    </div>
                  </div>

                  <span
                    v-if="isAlreadyInRoster(user.id)"
                    class="rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-0.5 text-[8.5px] font-medium shrink-0"
                  >
                    در ترکیب فعلی
                  </span>
                  <span
                    v-else
                    class="text-[10px] font-medium text-primary shrink-0"
                  >
                    انتخاب
                  </span>
                </button>
              </TransitionGroup>
            </div>

            <!-- Step 2: Selected player card + jersey input -->
            <div v-else key="player-selected-step" class="flex flex-col gap-4">
              <div
                class="rounded-2xl border-2 border-primary/50 bg-primary/8 dark:bg-primary/15 p-3 flex items-center justify-between gap-3"
              >
                <div class="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    class="w-12 h-12 rounded-full border border-primary/30 bg-primary shrink-0 overflow-hidden"
                  >
                    <img
                      v-if="selectedUser.avatarUrl"
                      :src="selectedUser.avatarUrl"
                      class="w-full h-full object-cover"
                      alt=""
                    />
                    <img
                      v-else
                      :src="defaultAvatar"
                      class="w-full h-full object-cover p-1"
                      alt=""
                    />
                  </div>
                  <div class="flex flex-col gap-0.5 min-w-0">
                    <div class="flex items-center gap-1.5">
                      <span class="text-[12px] font-semibold truncate">
                        {{ selectedUser.fullName }}
                      </span>
                      <span
                        class="inline-flex items-center gap-0.5 rounded-full bg-primary text-white px-2 py-0.5 text-[8px] font-medium shrink-0"
                      >
                        <icon-check class="size-3" />
                        انتخاب شد
                      </span>
                    </div>
                    <span
                      v-if="selectedUser.phone"
                      class="text-[10px] text-gray-600 dark:text-gray-300"
                    >
                      {{ selectedUser.phone }}
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  class="text-[10px] shrink-0"
                  @click="clearSelectedUser"
                >
                  تغییر
                </Button>
              </div>

              <!-- Soft age advisory for selected user -->
              <div
                v-if="selectedUser.ageAdvisory"
                class="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-[10px] text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200"
              >
                {{ selectedUser.ageAdvisory.message }}
              </div>

              <!-- Jersey Number -->
              <div class="flex flex-col gap-1">
                <CustomLabel :is-required="true" label="شماره پیراهن" />
                <Input
                  ref="jerseyInputRef"
                  v-model="addJerseyNumber"
                  type="number"
                  inputmode="numeric"
                  aria-label="شماره پیراهن"
                  class="custom-input-focus text-[11px] text-gray-700 dark:text-gray-300"
                  placeholder="شماره پیراهن را وارد کنید"
                />
              </div>
            </div>
          </Transition>
        </div>

        <DrawerFooter class="shrink-0 border-t border-gray-200/70 dark:border-gray-800 pt-3">
          <Button
            :disabled="!selectedUser || !addJerseyNumber || handlerStore.loadingBtn"
            @click="handleAddSubmit"
            class="w-full dark:text-gray-100"
          >
            <Spinner v-if="handlerStore.loadingBtn" />
            <template v-else>
              {{
                selectedUser
                  ? `ثبت «${selectedUser.fullName}»`
                  : "ابتدا یک بازیکن انتخاب کنید"
              }}
            </template>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>

    <!-- Edit Player Drawer -->
    <Drawer v-model:open="editDrawerOpen">
      <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
        <DrawerHeader>
          <DrawerTitle>ویرایش بازیکن</DrawerTitle>
          <DrawerDescription
            >شماره پیراهن بازیکن را ویرایش کنید</DrawerDescription
          >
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
              <div class="text-[12px] font-semibold">
                {{ editingMember.user?.fullName }}
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <CustomLabel :is-required="true" label="شماره پیراهن" />
            <Input
              v-model="editJerseyNumber"
              type="number"
              inputmode="numeric"
              aria-label="شماره پیراهن"
              class="custom-input-focus text-[12px]"
            />
          </div>
        </div>

        <DrawerFooter>
          <Button
            :disabled="!editJerseyNumber || handlerStore.loadingBtn"
            @click="handleEditSubmit"
            class="dark:text-gray-300"
          >
            <Spinner v-if="handlerStore.loadingBtn" />
            <span v-else>ذخیره</span>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import defaultAvatar from "../../../../assets/img/avatar.png";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import { Switch } from "~/components/ui/switch";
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

import { useTeamStore } from "~/store/team";
import { useUserStore } from "~/store/user";
import { useHandlerStore } from "~/store/handler";

const props = defineProps<{
  seasonId?: number | string | null;
}>();

const teamStore = useTeamStore();
const userStore = useUserStore();
const handlerStore = useHandlerStore();
const {
  playerRoster,
  playerRosterMeta,
  playerRosterLoading: loading,
  playerRosterLoadingMore: loadingMore,
} = storeToRefs(teamStore);
const { usersSearchResult, loading: userSearchLoading } = storeToRefs(userStore);

const route = useRoute();
const teamId = computed(() => Number(route.params.slug));

// ─── Pagination / Infinite Scroll ──────────────────────────────────────

const page = ref(1);
const pageSize = 10;
const hasMore = computed(
  () =>
    (playerRoster.value?.items?.length ?? 0) <
    (playerRosterMeta.value?.total ?? 0),
);

// ─── Add Drawer state ──────────────────────────────────────────────────

const addDrawerOpen = ref(false);
const searchQuery = ref("");
const selectedUser = ref<any>(null);
const addJerseyNumber = ref<string>("");
const onlyEligible = ref(true);
const searchInputRef = ref<any>(null);
const jerseyInputRef = ref<any>(null);
const rosterAgeCategory = computed(() => playerRoster.value?.ageCategory ?? null);
const hasSeasonCutoff = computed(() =>
  Boolean(rosterAgeCategory.value?.id && rosterAgeCategory.value?.minBirthDate),
);
const userSearchResults = computed(
  () => usersSearchResult.value?.items ?? usersSearchResult.value ?? [],
);
const existingRosterUserIds = computed(
  () =>
    new Set(
      (playerRoster.value?.items ?? []).map((m: any) =>
        Number(m.userId ?? m.user?.id),
      ),
    ),
);
const isAlreadyInRoster = (userId: number) =>
  existingRosterUserIds.value.has(Number(userId));

const triggerUserSearch = (queryText: string) => {
  const params: {
    query: string;
    role: string;
    pageSize: number;
    ageCategoryId?: number;
    seasonId?: number | string;
    onlyEligible?: "true" | "false";
  } = {
    query: queryText,
    role: "PLAYER",
    pageSize: 20,
  };
  if (hasSeasonCutoff.value && rosterAgeCategory.value?.id && props.seasonId) {
    params.ageCategoryId = rosterAgeCategory.value.id;
    params.seasonId = props.seasonId;
    params.onlyEligible = onlyEligible.value ? "true" : "false";
  }
  userStore.getUserSearch(params);
};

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
    triggerUserSearch(newVal.trim());
  }, 300);
});

watch(onlyEligible, () => {
  if (onlyEligible.value && selectedUser.value?.ageAdvisory) {
    selectedUser.value = null;
  }
  if (addDrawerOpen.value && searchQuery.value.trim().length > 0) {
    triggerUserSearch(searchQuery.value.trim());
  }
});

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
});

const selectUser = async (user: any) => {
  if (isAlreadyInRoster(user.id)) return;
  selectedUser.value = user;
  await nextTick();
  const el = jerseyInputRef.value?.$el ?? jerseyInputRef.value;
  el?.focus?.();
};

const clearSelectedUser = async () => {
  selectedUser.value = null;
  await nextTick();
  const el = searchInputRef.value?.$el ?? searchInputRef.value;
  el?.focus?.();
};

const openAddDrawer = () => {
  resetAddForm();
  addDrawerOpen.value = true;
};

const resetAddForm = () => {
  searchQuery.value = "";
  selectedUser.value = null;
  addJerseyNumber.value = "";
  onlyEligible.value = true;
  usersSearchResult.value = null;
};

const handleAddSubmit = () => {
  if (!selectedUser.value || !addJerseyNumber.value || handlerStore.loadingBtn) {
    return;
  }

  const payload = {
    userId: selectedUser.value.id,
    seasonId: props.seasonId,
    role: "PLAYER",
    jerseyNumber: Number(addJerseyNumber.value),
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
const editJerseyNumber = ref<string>("");

const openEditDrawer = (member: any) => {
  editingMember.value = member;
  editJerseyNumber.value = member.jerseyNumber?.toString() ?? "";
  editDrawerOpen.value = true;
};

const handleEditSubmit = () => {
  if (!editingMember.value || !editJerseyNumber.value || handlerStore.loadingBtn) {
    return;
  }

  teamStore
    .updateRosterMember(teamId.value, editingMember.value.id, {
      seasonId: props.seasonId,
      jerseyNumber: Number(editJerseyNumber.value),
      role: "PLAYER",
    })
    .then(() => {
      editDrawerOpen.value = false;
      editingMember.value = null;
      editJerseyNumber.value = "";
      page.value = 1;
      loadRoster(false);
    });
};

// ─── Delete ────────────────────────────────────────────────────────────

const confirmDelete = (member: any) => {
  if (handlerStore.loadingBtn) return;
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
      role: "PLAYER",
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

<style scoped>
.card-list-enter-active,
.card-list-leave-active {
  transition: all 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.card-list-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
.card-list-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}
.card-list-move {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
