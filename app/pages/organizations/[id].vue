<template>
  <div class="mt-2 px-3! lg:px-0!">
    <!-- Top bar -->
    <div class="flex items-center justify-between gap-2 mb-3">
      <Button
        variant="outline"
        size="sm"
        class="rounded-full gap-1.5 text-[11px] h-8 px-3 bg-card"
        aria-label="بازگشت به صفحه قبلی"
        @click="handleBack"
      >
        <icon-arrow-right class="w-3.5 h-3.5" />
        <span>بازگشت</span>
      </Button>
      <div class="flex items-center gap-1.5 text-gray-600 dark:text-gray-200">
        <icon-building class="size-3.75" />
        <div class="text-[11px] font-medium">پروفایل باشگاه</div>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div
      v-if="organizationLoading && !organization"
      class="flex flex-col gap-3"
      aria-hidden="true"
    >
      <Card class="w-full shadow-xs! rounded-4xl py-5 gap-4">
        <CardContent class="px-5 flex flex-col gap-4">
          <div class="flex items-center gap-3">
            <Skeleton class="w-16 h-16 rounded-full shrink-0" />
            <div class="flex flex-col gap-1.5 flex-1">
              <div class="flex items-center gap-2">
                <Skeleton class="h-4.5 w-36 rounded-md" />
                <Skeleton class="h-4 w-11 rounded-full" />
              </div>
              <Skeleton class="h-3.5 w-20 rounded-md" />
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <Skeleton class="h-3.5 w-full rounded-md" />
            <Skeleton class="h-3.5 w-3/4 rounded-md" />
          </div>

          <div class="grid grid-cols-3 gap-2">
            <div
              v-for="n in 3"
              :key="`org-stat-skel-${n}`"
              class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-muted/40 py-2.5 px-2 flex flex-col items-center gap-1.5"
            >
              <Skeleton class="h-4 w-8 rounded-md" />
              <Skeleton class="h-3 w-14 rounded-md" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 grid grid-cols-2 gap-1 shadow-xs"
      >
        <Skeleton class="h-full w-full rounded-full" />
        <div class="flex items-center justify-center">
          <Skeleton class="h-3.5 w-20 rounded-md" />
        </div>
      </div>

      <div class="flex flex-col gap-2">
        <Card
          v-for="n in 3"
          :key="`org-item-skel-${n}`"
          class="w-full shadow-xs! rounded-4xl py-3 px-1"
        >
          <CardContent class="px-3 flex items-center gap-3">
            <Skeleton class="w-14 h-14 rounded-full shrink-0" />
            <div class="flex-1 flex flex-col gap-1.5">
              <div class="flex items-center gap-2">
                <Skeleton class="h-4 w-28 rounded-md" />
                <Skeleton class="h-4 w-12 rounded-full" />
              </div>
              <Skeleton class="h-3 w-24 rounded-md" />
            </div>
            <Skeleton class="size-4 rounded-md shrink-0" />
          </CardContent>
        </Card>
      </div>
    </div>

    <!-- Not found -->
    <Card
      v-else-if="organizationNotFound || (!organizationLoading && !organization)"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-building class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[13px] text-center">
          باشگاه یا سازمان مورد نظر یافت نشد
        </div>
        <Button size="sm" variant="outline" as-child>
          <NuxtLink to="/directory">بازگشت به باشگاه‌ها و تیم‌ها</NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <!-- Main content -->
    <div
      v-else-if="organization"
      class="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start"
    >
      <div class="lg:col-span-4 lg:sticky lg:top-24 min-w-0">
        <ViewPublicOrganizationHeaderCard :organization="organization" />
      </div>

      <div class="lg:col-span-8 min-w-0">
        <Tabs v-model="activeTab" dir="rtl" class="mt-4 lg:mt-0 w-full">
          <TabsList
            class="w-full lg:max-w-sm h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
          >
            <TabsTrigger
              value="teams"
              class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
            >
              <icon-users class="size-4" />
              تیم‌ها
            </TabsTrigger>
            <TabsTrigger
              value="editions"
              class="rounded-full text-[11px] lg:text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
            >
              <icon-cup class="size-4" />
              حضور در لیگ‌ها
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teams" class="mt-3">
            <ViewPublicOrganizationTeamsTab :teams="organization.teams" />
          </TabsContent>

          <TabsContent value="editions" class="mt-3">
            <ViewPublicOrganizationEditionsTab :editions="organization.editions" />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { usePublicProfileStore } from "~/store/publicProfile";

const route = useRoute();
const router = useRouter();
const publicProfileStore = usePublicProfileStore();
const { organization, organizationLoading, organizationNotFound } =
  storeToRefs(publicProfileStore);

type OrgTab = "teams" | "editions";

const resolveInitialTab = (): OrgTab => {
  return route.query.tab === "editions" ? "editions" : "teams";
};

const activeTab = ref<OrgTab>(resolveInitialTab());

watch(activeTab, (tab) => {
  if (route.query.tab === tab) return;
  router.replace({ query: { ...route.query, tab } });
});

const organizationId = computed(() => String(route.params.id ?? ""));

const loadOrganization = () => {
  publicProfileStore.resetOrganization();
  if (!organizationId.value) return;
  publicProfileStore.getOrganization(organizationId.value);
};

watch(organizationId, (nextId, prevId) => {
  if (nextId && nextId !== prevId) {
    loadOrganization();
  }
});

onMounted(() => {
  loadOrganization();
});

onBeforeUnmount(() => {
  publicProfileStore.resetOrganization();
});

const handleBack = () => {
  if (window.history.length > 1) {
    router.back();
  } else {
    navigateTo("/directory");
  }
};
</script>
