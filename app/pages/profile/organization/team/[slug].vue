<template>
  <div class="mt-2 px-3! pb-4">
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      <div class="lg:col-span-4 lg:sticky lg:top-20">
        <!-- Team Detail -->
        <!-- Skeleton content: shown while team detail is loading -->
    <Card
      v-if="isTeamDetailLoading"
      class="w-full shadow-xs! rounded-4xl py-5 gap-4"
      aria-hidden="true"
    >
      <CardContent class="tw-py-2">
        <div class="flex justify-start items-center gap-1">
          <div class="w-full flex justify-start items-ceneter gap-3">
            <Skeleton class="shrink-0 w-20 h-20 rounded-full mb-2" />
            <div class="w-full tw-flex-1 flex justify-between items-start">
              <div class="flex flex-col gap-1">
                <Skeleton class="h-6 w-36 rounded-md" />
                <Skeleton class="h-5.25 w-28 rounded-md" />
                <Skeleton class="h-5.25 w-32 rounded-md" />
                <Skeleton class="h-5.25 w-40 rounded-md" />
              </div>
              <div class="flex gap-2">
                <Skeleton class="h-8 w-8 rounded-md" />
                <Skeleton class="h-8 w-8 rounded-md" />
              </div>
            </div>
          </div>
        </div>
        <div class="w-full mt-5 flex flex-col gap-1">
          <Skeleton class="w-full h-9 rounded-md" />
          <Skeleton class="h-4.25 w-56 rounded-md ms-1" />
        </div>
      </CardContent>
    </Card>
    <!-- Real content: shown after team detail is loaded -->
    <Card v-else class="card-decor w-full shadow-xs! rounded-4xl py-5 gap-4">
      <CardContent class="tw-py-2">
        <div class="flex justify-start items-center gap-1">
          <div class="w-full flex justify-start items-ceneter gap-3">
            <div
              class="shrink-0 w-20 h-20 rounded-full border border-gray-300 bg-primary"
            >
              <img
                v-if="teamDetail?.logoUrl"
                :src="teamDetail.logoUrl"
                alt="لوگوی تیم"
                class="object-cover w-full h-full rounded-full"
              />
              <img
                v-else
                :src="teamAvatar"
                alt="لوگوی تیم"
                class="object-cover w-full h-full rounded-full p-2"
              />
            </div>
            <div class="w-full tw-flex-1 flex justify-between items-start">
              <div class="flex flex-col gap-1">
                <div class="text-[14px]">
                  {{ teamDetail?.name ?? "—" }}
                </div>
                <div
                  v-if="teamDetail?.foundedDate || teamDetail?.founded_date"
                  class="text-[12px] text-gray-600 dark:text-gray-300"
                >
                  تأسیس:
                  {{ teamDetail?.foundedDate ?? teamDetail?.founded_date }}
                </div>
                <div
                  v-if="teamOrganizationName"
                  class="text-[12px] text-gray-600 dark:text-gray-300"
                >
                  سازمان : {{ teamOrganizationName }}
                </div>
                <div
                  v-if="teamDetail?.ageCategory?.name"
                  class="text-[12px] text-gray-600 dark:text-gray-300"
                >
                  رده سنی : {{ teamDetail.ageCategory.name }}
                </div>
                <div
                  v-if="teamDetail?.description"
                  class="text-[12px] text-gray-600 dark:text-gray-300 line-clamp-1"
                >
                  {{ teamDetail.description }}
                </div>
              </div>
              <div class="flex gap-2">
                <AlertDialog v-if="teamDetail?.can?.delete">
                  <AlertDialogTrigger as-child>
                    <Button
                      class="text-[10px]"
                      size="sm"
                      variant="outline"
                      aria-label="حذف تیم"
                    >
                      <icon-trash class="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>حذف تیم</AlertDialogTitle>
                      <AlertDialogDescription>
                        آیا از حذف «{{ teamDetail?.name }}» مطمئن هستید؟ این عمل
                        قابل بازگشت نیست.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>انصراف</AlertDialogCancel>
                      <AlertDialogAction
                        class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
                        :disabled="handlerStore.loadingBtn"
                        @click="confirmDelete"
                      >
                        <Spinner v-if="handlerStore.loadingBtn" />
                        <span v-else>حذف</span>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Button
                  v-if="teamDetail?.can?.edit"
                  class="text-[10px]"
                  size="sm"
                  variant="outline"
                  aria-label="ویرایش تیم"
                  @click="openDrawer"
                >
                  <icon-edit class="size-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
        <!-- Self-Leave Action or Lock Notice (scoped to active roster tab) -->
        <div
          v-if="activeMyMembership"
          class="mt-3 pt-3 border-t border-border/60"
        >
          <Button
            v-if="activeMyMembership.can?.leave"
            type="button"
            variant="outline"
            size="sm"
            class="w-full h-9 rounded-xl text-[11px] border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
            @click="leaveDialogOpen = true"
          >
            <icon-logout class="size-3.75 ml-1.5" />
            <span>{{ leaveActionLabel }}</span>
          </Button>
          <div
            v-else-if="activeMyMembership.leaveLock"
            class="flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 dark:border-amber-800/60 dark:bg-amber-950/30 px-3 py-2 text-[10.5px] text-amber-800 dark:text-amber-200"
          >
            <icon-lock class="size-3.5 shrink-0" />
            <span>{{ activeMyMembership.leaveLock.message }}</span>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Confirm Self-Leave Dialog -->
    <AlertDialog v-model:open="leaveDialogOpen">
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle>{{ leaveActionLabel }}</AlertDialogTitle>
          <AlertDialogDescription>
            آیا از {{ leaveActionLabel }} در تیم «{{ teamDetail?.name }}» مطمئن
            هستید؟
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

      <div class="min-w-0 lg:col-span-8">
        <!-- No access to roster -->
        <Card
          v-if="!hasRosterAccess"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent class="flex flex-col justify-center items-center gap-2 p-6">
            <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
            <p class="text-gray-500 dark:text-gray-300 text-[13px] text-center">
              شما دسترسی لازم برای مشاهده اعضای این تیم را ندارید
            </p>
          </CardContent>
        </Card>

        <!-- Roster Tabs -->
        <div v-show="hasRosterAccess">
          <div class="flex items-center gap-2 px-1 mb-2">
            <span class="text-[11px] font-medium text-muted-foreground">
              ترکیب فعلی تیم
            </span>
          </div>
          <Tabs v-model="activeRosterTab" dir="rtl" class="w-full">
            <TabsList
              class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
            >
              <TabsTrigger
                value="coaches"
                class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-users class="size-4" />
                مربیان
              </TabsTrigger>
              <TabsTrigger
                value="players"
                class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-user class="size-4" />
                بازیکنان
              </TabsTrigger>
            </TabsList>

            <TabsContent value="coaches" class="mt-3">
              <view-profile-team-coach-roster />
            </TabsContent>

            <TabsContent value="players" class="mt-3">
              <view-profile-team-player-roster />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>

    <LayoutResponsiveSheet
      v-model:open="open"
      title="ویرایش تیم"
      description="اطلاعات تیم را ویرایش کنید"
    >
      <div class="flex flex-col gap-4 px-4 py-3">
          <div class="flex justify-start items-center gap-5">
            <div
              class="w-20 h-20 rounded-full border border-gray-300"
              :class="hasLogo ? '' : 'bg-primary'"
            >
              <img
                v-if="!hasLogo"
                :src="logoPreview"
                alt="لوگوی تیم"
                class="object-cover w-full h-full rounded-full p-1.25"
              />
              <img
                v-else
                :src="logoPreview"
                alt="لوگوی تیم"
                class="object-cover w-full h-full rounded-full"
              />
            </div>
            <div>
              <div class="flex flex-col gap-2 mb-2">
                <div class="text-gray-600 dark:text-gray-400 text-xs">
                  تصویر را در ابعاد مربعی انتخاب کنید
                </div>
                <div class="text-gray-600 dark:text-gray-400 text-xs">
                  فرمت عکس باید PNG یا JPG باشد
                </div>
              </div>
              <input
                ref="fileInputRef"
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                class="hidden"
                aria-label="انتخاب لوگوی تیم"
                @change="handleLogoChange"
              />
              <div class="flex items-center gap-2">
                <Button
                  class="text-[10px] dark:text-gray-300"
                  size="sm"
                  aria-label="انتخاب لوگوی تیم"
                  :disabled="handlerStore.loadingBtn"
                  @click="triggerFileInput"
                >
                  انتخاب تصویر
                </Button>
                <Button
                  v-if="hasLogo"
                  class="text-[10px] bg-red-500 hover:bg-red-500/90 dark:bg-red-600 dark:hover:bg-red-600/90"
                  size="sm"
                  aria-label="حذف لوگوی تیم"
                  :disabled="handlerStore.loadingBtn"
                  @click="removeLogo"
                >
                  <icon-trash class="text-white size-4" />
                </Button>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-1">
            <CustomLabel :is-required="true" label="نام تیم" />
            <Input
              v-model="teamName"
              id="team-name"
              type="text"
              aria-label="نام تیم"
              class="custom-input-focus text-[12px]"
            />
          </div>

          <div class="flex flex-col gap-1">
            <CustomLabel label="رده سنی" />
            <Select v-model="ageCategoryId" dir="rtl">
              <SelectTrigger
                id="edit-team-age-category"
                class="w-full custom-input-focus px-2 shadow-xs"
                aria-label="انتخاب رده سنی"
              >
                <SelectValue placeholder="بدون رده سنی" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectGroup>
                  <SelectItem :value="NO_AGE_CATEGORY" class="px-3">
                    بدون رده سنی
                  </SelectItem>
                  <SelectItem
                    v-for="cat in ageCategories"
                    :key="cat.value"
                    :value="String(cat.value)"
                    class="px-3"
                  >
                    {{ cat.label }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div class="flex flex-col gap-1">
            <CustomLabel label="سال تأسیس" />
            <date-picker
              v-model="foundedDate"
              simple
              type="date"
              id="team-foundedDate"
              format="jYYYY/jMM/jDD"
              display-format="jYYYY/jMM/jDD"
              class="default-scroll tw:text-gray-300! tw:text-[12px]! tw:text-center!"
              color="#1d202e"
            />
          </div>
        </div>

      <template #footer>
        <Button
          :disabled="handlerStore.loadingBtn"
          @click="handleSubmit"
          class="dark:text-gray-300"
        >
          <Spinner v-if="handlerStore.loadingBtn" />
          <span v-else>ثبت</span>
        </Button>
      </template>
    </LayoutResponsiveSheet>
  </div>
</template>

<script setup lang="ts">
import defaultAvatar from "../../../../assets/img/icon/team.png";
import teamAvatar from "../../../../assets/img/icon/team.png";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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

definePageMeta({
  middleware: ["auth", "profile-layout"],
});

import { useTeamStore } from "~/store/team";
const teamStore = useTeamStore();
const {
  teamDetail,
  loading: teamLoading,
  playerRoster,
  coachRoster,
} = storeToRefs(teamStore);
const isTeamDetailLoading = computed(
  () => teamLoading.value && !teamDetail.value,
);

import { useHandlerStore } from "~/store/handler";
const handlerStore = useHandlerStore();

import { useBaseStore } from "~/store/base";
const baseStore = useBaseStore();
const { ageCategories } = storeToRefs(baseStore);

const route = useRoute();
const teamId = computed(() => Number(route.params.slug));

const activeRosterTab = ref<"coaches" | "players">("coaches");

const loadedRosters = computed(() =>
  [playerRoster.value, coachRoster.value].filter(
    (r: any) => r && !Array.isArray(r),
  ),
);

const hasRosterAccess = computed(
  () => !loadedRosters.value.some((r: any) => r.hasAccess === false),
);

const activeMyMembership = computed(() => {
  if (!hasRosterAccess.value) return null;
  const roster: any =
    activeRosterTab.value === "players"
      ? playerRoster.value
      : coachRoster.value;
  return roster?.myMembership ?? null;
});

const leaveActionLabel = computed(() =>
  activeRosterTab.value === "players"
    ? "خروج از لیست بازیکنان"
    : "خروج از کادر مربیان",
);

const leaveDialogOpen = ref(false);

const confirmLeave = async () => {
  if (handlerStore.loadingBtn || !activeMyMembership.value) {
    return;
  }

  const ok = await teamStore.leaveRosterMember(
    teamId.value,
    activeMyMembership.value.id,
  );
  if (!ok) return;

  leaveDialogOpen.value = false;
  if (teamDetail.value?.can?.edit) {
    await teamStore.getRoster(teamId.value, {
      role: activeRosterTab.value === "players" ? "PLAYER" : "COACH",
      page: 1,
      pageSize: 10,
    });
  } else {
    await navigateTo("/profile/organizations");
  }
};

const teamOrganizationName = computed(() => {
  const detail: any = teamDetail.value;
  return detail?.organization?.name ?? "";
});

// ─── Team roster ────────────────────────────────────────────────

// ─── Edit drawer state ────────────────────────────────────────────────

const NO_AGE_CATEGORY = "NONE";
const open = ref(false);
const teamName = ref("");
const ageCategoryId = ref<string>(NO_AGE_CATEGORY);
const foundedDate = ref("");
const fileInputRef = ref<HTMLInputElement | null>(null);
const logo = ref<File | null>(null);
const logoPreview = ref<string>(defaultAvatar);
const removeLogoFlag = ref(false);
const hasLogo = computed(() => logoPreview.value !== defaultAvatar);
const organizationId = ref(null);

const fillForm = (team: {
  name?: string;
  ageCategoryId?: number | null;
  ageCategory?: { id: number; name: string } | null;
  foundedDate?: string;
  founded_date?: string;
  logoUrl?: string;
  logo?: string;
}) => {
  teamName.value = team.name ?? "";
  ageCategoryId.value = team.ageCategory?.id
    ? String(team.ageCategory.id)
    : team.ageCategoryId
      ? String(team.ageCategoryId)
      : NO_AGE_CATEGORY;
  foundedDate.value = team.foundedDate ?? team.founded_date ?? "";
  logo.value = null;
  logoPreview.value = team.logoUrl ?? team.logo ?? defaultAvatar;
  removeLogoFlag.value = false;
  if (fileInputRef.value) {
    fileInputRef.value.value = "";
  }
};

const resetForm = () => {
  teamName.value = "";
  ageCategoryId.value = NO_AGE_CATEGORY;
  foundedDate.value = "";
  logo.value = null;
  logoPreview.value = defaultAvatar;
  removeLogoFlag.value = false;
  if (fileInputRef.value) {
    fileInputRef.value.value = "";
  }
};

const openDrawer = () => {
  if (teamDetail.value) {
    fillForm(teamDetail.value);
  } else {
    resetForm();
  }
  open.value = true;
};

const triggerFileInput = () => {
  fileInputRef.value?.click();
};

const handleLogoChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  logo.value = file;
  logoPreview.value = URL.createObjectURL(file);
  removeLogoFlag.value = false;
};

const removeLogo = () => {
  logo.value = null;
  logoPreview.value = defaultAvatar;
  removeLogoFlag.value = true;
  if (fileInputRef.value) {
    fileInputRef.value.value = "";
  }
};

const buildFormData = () => {
  const formData = new FormData();
  formData.append("name", teamName.value);
  formData.append(
    "ageCategoryId",
    ageCategoryId.value === NO_AGE_CATEGORY ? "" : ageCategoryId.value,
  );
  if (foundedDate.value) {
    formData.append("foundedDate", foundedDate.value);
  }
  if (logo.value) {
    formData.append("logo", logo.value);
  }
  formData.append("removeLogo", String(removeLogoFlag.value));
  return formData;
};

const handleSubmit = () => {
  if (handlerStore.loadingBtn) return;
  if (!teamName.value) {
    handlerStore.setError("لطفا نام تیم را وارد کنید");
    return;
  }
  teamStore.updateTeam(teamId.value, buildFormData()).then(() => {
    open.value = false;
    teamStore.getTeamById(teamId.value);
  });
};

const confirmDelete = () => {
  if (handlerStore.loadingBtn) return;
  organizationId.value = teamDetail.value.organizationId;
  teamStore.deleteTeam(teamId.value).then(() => {
    navigateTo(`/profile/organization/${organizationId.value}`);
  });
};

// ─── Load team ────────────────────────────────────────────────────────

watch(teamDetail, (newValue) => {
  if (newValue && open.value) {
    fillForm(newValue);
  }
});

onMounted(() => {
  playerRoster.value = null;
  coachRoster.value = null;
  if (!ageCategories.value?.length) {
    baseStore.getAgeCategories();
  }
  teamStore.getTeamById(teamId.value);
});
</script>
