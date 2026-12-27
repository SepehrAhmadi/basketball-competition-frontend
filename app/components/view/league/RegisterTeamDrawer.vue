<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none flex flex-col">
      <DrawerHeader class="shrink-0">
        <DrawerTitle>
          {{ isApprovalRequired ? "ارسال درخواست ثبت‌نام" : "ثبت تیم در لیگ" }}
        </DrawerTitle>
        <DrawerDescription>
          {{
            isApprovalRequired
              ? "تیم مورد نظر را انتخاب کنید تا درخواست ثبت‌نام برای ادمین ارسال شود"
              : "تیم مورد نظر را انتخاب کنید"
          }}
        </DrawerDescription>
      </DrawerHeader>

      <!-- Sticky filter & search controls -->
      <div class="px-4 pb-3 flex flex-col gap-2.5 shrink-0">
        <div
          class="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-700 px-3 py-2"
        >
          <span class="text-[11px] font-medium">فقط تیم‌های هم‌رده</span>
          <Switch
            v-model="sameAgeCategoryOnly"
            aria-label="فقط تیم‌های هم‌رده"
          />
        </div>

        <div class="relative flex items-center">
          <icon-search
            class="size-4 text-gray-400 absolute right-3 pointer-events-none"
          />
          <Input
            v-model="searchQuery"
            dir="rtl"
            placeholder="جستجوی نام تیم..."
            aria-label="جستجوی نام تیم"
            class="custom-input-focus text-[11px] pr-9 pl-9"
          />
          <div class="absolute left-2.5 flex items-center gap-1">
            <Spinner
              v-if="eligibleTeamsLoading && eligibleTeamOptions.length > 0"
              class="size-4 text-primary dark:text-blue-200"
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

      <!-- Scrollable team list -->
      <div class="flex-1 overflow-y-auto min-h-0 px-4 pb-4">
        <div
          v-if="eligibleTeamsLoading && eligibleTeamOptions.length === 0"
          class="flex flex-col gap-2"
          aria-hidden="true"
        >
          <div
            v-for="n in 5"
            :key="`eligible-skeleton-${n}`"
            class="rounded-2xl border p-3 flex items-center gap-3"
          >
            <Skeleton class="w-11 h-11 rounded-full shrink-0" />
            <div class="flex-1 flex flex-col gap-1.5">
              <Skeleton class="h-4 w-32 rounded-md" />
              <Skeleton class="h-3.5 w-44 rounded-md" />
            </div>
          </div>
        </div>

        <div
          v-else-if="eligibleTeamOptions.length === 0"
          class="flex flex-col items-center justify-center gap-2 py-12 text-center"
        >
          <icon-users class="size-9 text-gray-400 dark:text-gray-500" />
          <p class="text-[12px] text-gray-500 dark:text-gray-400">
            تیم واجد شرایطی یافت نشد
          </p>
          <p
            v-if="sameAgeCategoryOnly"
            class="text-[10px] text-gray-400 dark:text-gray-500"
          >
            می‌توانید فیلتر «فقط تیم‌های هم‌رده» را خاموش کنید
          </p>
        </div>

        <InfiniteScroll
          v-else
          :has-more="hasMore"
          :loading="eligibleTeamsLoadingMore"
          @load-more="loadMore"
        >
          <TransitionGroup
            name="card-list"
            tag="div"
            class="flex flex-col gap-2"
          >
            <button
              v-for="item in eligibleTeamOptions"
              :key="item.team.id"
              type="button"
              :disabled="isUnavailable(item)"
              class="w-full text-right rounded-2xl border p-3 flex items-center justify-between gap-3 transition-all duration-200"
              :class="[
                isUnavailable(item)
                  ? 'opacity-55 cursor-not-allowed bg-muted/40 border-gray-200 dark:border-gray-800'
                  : isSelected(item)
                    ? 'border-primary bg-primary/8 dark:bg-primary/15 ring-2 ring-primary/25 shadow-xs'
                    : 'border-gray-200 dark:border-gray-700/80 bg-card hover:border-primary/40 hover:bg-accent/40 active:scale-[0.99]',
              ]"
              @click="handleTeamSelect(item)"
            >
              <div class="flex items-center gap-2.5 min-w-0 flex-1">
                <div
                  class="w-11 h-11 rounded-full border border-gray-300 bg-primary shrink-0 overflow-hidden"
                >
                  <img
                    v-if="item.team?.logoUrl"
                    :src="item.team.logoUrl"
                    class="w-full h-full object-cover"
                    alt="لوگوی تیم"
                  />
                  <img
                    v-else
                    :src="teamLogo"
                    class="w-full h-full object-cover p-1"
                    alt="لوگوی تیم"
                  />
                </div>
                <div class="flex flex-col gap-0.5 min-w-0 flex-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="font-semibold text-[11.5px] truncate">
                      {{ item.team?.name }}
                    </span>
                    <span
                      v-if="item.team?.ageCategory?.name"
                      class="rounded-full px-2 py-0.5 text-[8px] font-medium shrink-0"
                      :class="
                        item.matchesAgeCategory
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                      "
                    >
                      {{ item.team.ageCategory.name }}
                      {{ item.matchesAgeCategory ? "(هم‌رده)" : "" }}
                    </span>
                  </div>
                  <span class="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                    {{ item.organization?.name }}
                    <template
                      v-if="
                        item.activeRosterCount !== undefined &&
                        item.activeRosterCount !== null
                      "
                    >
                      — {{ item.activeRosterCount }} نفر
                    </template>
                  </span>
                  <div
                    v-if="(item.issues?.length ?? 0) > 0"
                    class="flex flex-wrap items-center gap-1 mt-0.5"
                    @click.stop
                  >
                    <DropdownMenu>
                      <DropdownMenuTrigger as-child>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2 py-0.5 text-[9px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200 cursor-pointer"
                          aria-label="مشاهده هشدارها"
                          @click.stop
                        >
                          <span class="size-1.5 rounded-full bg-amber-500 shrink-0" />
                          <span>هشدار ({{ item.issues.length }})</span>
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="start"
                        class="w-64 max-w-[80vw] p-2"
                        dir="rtl"
                      >
                        <div
                          v-for="(issue, idx) in item.issues"
                          :key="`${issue.code}-${idx}`"
                          class="flex items-start gap-2 rounded-lg px-2 py-1 text-[10.5px] leading-5"
                        >
                          <span class="mt-1.5 size-1.5 rounded-full bg-amber-500 shrink-0" />
                          <span>{{ issue.message }}</span>
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>

              <div class="shrink-0 flex items-center">
                <span
                  v-if="item.registrationStatus === 'REGISTERED' || item.alreadyRegistered"
                  class="rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-0.5 text-[8.5px] font-medium"
                >
                  ثبت شده
                </span>
                <span
                  v-else-if="item.registrationStatus === 'PENDING'"
                  class="rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200 px-2 py-0.5 text-[8.5px] font-medium"
                >
                  {{
                    item.pendingDirection === "ORGANIZER_INVITE"
                      ? "دعوت‌شده (در انتظار تایید شما)"
                      : "در انتظار تایید"
                  }}
                </span>
                <span
                  v-else-if="isSelected(item)"
                  class="size-6 rounded-full bg-primary text-white flex items-center justify-center shadow-xs"
                >
                  <icon-check class="size-4" />
                </span>
                <span
                  v-else
                  class="size-6 rounded-full border-2 border-gray-300 dark:border-gray-600"
                />
              </div>
            </button>
          </TransitionGroup>
        </InfiniteScroll>
      </div>

      <DrawerFooter class="shrink-0 border-t border-gray-200/70 dark:border-gray-800 pt-3 flex flex-col gap-2">
        <div v-if="isApprovalRequired" class="flex flex-col gap-1">
          <CustomLabel label="یادداشت برای ادمین (اختیاری)" />
          <Textarea
            v-model="requestNote"
            rows="2"
            :maxlength="500"
            placeholder="توضیحی درباره تیم یا وضعیت بازیکنان..."
            class="custom-input-focus text-[11px]"
          />
        </div>

        <Button
          :disabled="!selectedTeam || handlerStore.loadingBtn"
          aria-label="ثبت تیم"
          class="w-full dark:text-gray-100"
          @click="handleRegisterSubmit"
        >
          <Spinner v-if="handlerStore.loadingBtn" />
          <template v-else>
            {{
              selectedTeam
                ? isApprovalRequired
                  ? `ارسال درخواست «${selectedTeam.team.name}»`
                  : `ثبت «${selectedTeam.team.name}»`
                : "ابتدا یک تیم انتخاب کنید"
            }}
          </template>
        </Button>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import { Switch } from "~/components/ui/switch";
import { Textarea } from "~/components/ui/textarea";
import { useLeagueStore } from "~/store/league";
import { useHandlerStore } from "~/store/handler";

const props = defineProps<{
  open: boolean;
  editionId: number | string | null;
  registrationMode?: "OPEN" | "APPROVAL_REQUIRED";
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "registered"): void;
}>();

const leagueStore = useLeagueStore();
const handlerStore = useHandlerStore();
const {
  eligibleTeams,
  eligibleTeamsMeta,
  eligibleTeamsLoading,
  eligibleTeamsLoadingMore,
  leagueDetail,
} = storeToRefs(leagueStore);

const isApprovalRequired = computed(() => {
  const detailMode =
    Number(leagueDetail.value?.id) === Number(props.editionId)
      ? leagueDetail.value?.registrationMode
      : undefined;
  return (props.registrationMode ?? detailMode) === "APPROVAL_REQUIRED";
});

const page = ref(1);
const pageSize = 15;
const searchQuery = ref("");
const sameAgeCategoryOnly = ref(false);
const selectedTeam = ref<any>(null);
const requestNote = ref("");

const eligibleTeamOptions = computed(() => eligibleTeams.value ?? []);
const hasMore = computed(
  () =>
    eligibleTeamOptions.value.length < (eligibleTeamsMeta.value?.total ?? 0),
);

let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

const isSelected = (item: any) =>
  Number(selectedTeam.value?.team?.id) === Number(item?.team?.id);

const fetchEligibleTeams = (append = false) => {
  if (props.editionId == null) return;
  const search = searchQuery.value.trim();
  return leagueStore.getEligibleTeams(
    props.editionId,
    {
      page: page.value,
      pageSize,
      ...(search ? { search } : {}),
      ...(sameAgeCategoryOnly.value ? { sameAgeCategoryOnly: "true" } : {}),
    },
    append,
  );
};

const loadMore = () => {
  if (
    eligibleTeamsLoading.value ||
    eligibleTeamsLoadingMore.value ||
    !hasMore.value
  ) {
    return;
  }
  page.value += 1;
  fetchEligibleTeams(true);
};

const resetForm = () => {
  searchQuery.value = "";
  sameAgeCategoryOnly.value = false;
  selectedTeam.value = null;
  requestNote.value = "";
  page.value = 1;
};

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen || props.editionId == null) return;
    resetForm();
    fetchEligibleTeams(false);
  },
);

watch(sameAgeCategoryOnly, () => {
  if (!props.open || props.editionId == null) return;
  page.value = 1;
  fetchEligibleTeams(false);
});

watch(searchQuery, () => {
  if (!props.open || props.editionId == null) return;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    page.value = 1;
    fetchEligibleTeams(false);
  }, 250);
});

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
});

const isUnavailable = (item: any) =>
  Boolean(
    item.alreadyRegistered ||
    item.registrationStatus === "REGISTERED" ||
    item.registrationStatus === "PENDING",
  );

const handleTeamSelect = (item: any) => {
  if (isUnavailable(item)) return;
  if (isSelected(item)) {
    selectedTeam.value = null;
  } else {
    selectedTeam.value = item;
  }
};

const handleRegisterSubmit = async () => {
  if (props.editionId == null) return;
  if (!selectedTeam.value) {
    handlerStore.setError("لطفا یک تیم انتخاب کنید");
    return;
  }

  try {
    if (isApprovalRequired.value) {
      await leagueStore.submitRegistrationRequest(props.editionId, {
        teamId: selectedTeam.value.team.id,
        note: requestNote.value,
      });
    } else {
      await leagueStore.registerTeam(props.editionId, {
        teamId: selectedTeam.value.team.id,
      });
    }
    emit("update:open", false);
    resetForm();
    emit("registered");
  } catch {
    // Error toast is already handled by leagueStore
  }
};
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
</style>
