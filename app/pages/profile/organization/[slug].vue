<template>
    <div class="px-3! pb-4">
        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div class="lg:col-span-4 lg:sticky lg:top-20">
                <ViewProfileOrganizationDetail class="mt-2" />
            </div>

            <div class="min-w-0 lg:col-span-8">
                <Tabs
                    v-if="isOrgManager"
                    v-model="activeOrgTab"
                    dir="rtl"
                    class="mt-2 w-full"
                >
                    <TabsList
                        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
                    >
                        <TabsTrigger
                            value="teams"
                            class="rounded-full text-[11px] gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
                        >
                            <icon-users class="size-4" />
                            تیم‌ها
                        </TabsTrigger>
                        <TabsTrigger
                            value="requests"
                            class="rounded-full text-[11px] gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
                        >
                            <icon-user-add class="size-4" />
                            درخواست‌ها
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="teams" class="mt-2">
                        <ViewProfileOrganizationMembershipList class="mt-2" />
                        <ViewProfileOrganizationTeamList :teams="teamList" class="mt-2" />

                        <Pagination
                            v-if="!teamLoading && pageCount > 1"
                            v-model:page="page"
                            :items-per-page="pageSize"
                            :total="teamListMeta?.total ?? 0"
                            :sibling-count="1"
                            show-edges
                            class="mt-4"
                            aria-label="صفحه‌بندی تیم‌ها"
                        >
                            <PaginationContent>
                                <PaginationPrevious aria-label="صفحه قبلی" />
                                <PaginationItem
                                    v-for="pageNumber in pageCount"
                                    :key="pageNumber"
                                    :value="pageNumber"
                                    :is-active="pageNumber === page"
                                    :aria-label="`صفحه ${pageNumber}`"
                                    class="w-7! h-7! p-1! text-[12px]!"
                                >
                                    {{ pageNumber }}
                                </PaginationItem>
                                <PaginationNext aria-label="صفحه بعدی" />
                            </PaginationContent>
                        </Pagination>
                    </TabsContent>

                    <TabsContent value="requests" class="mt-2">
                        <ViewProfileOrganizationRequests :organization-id="Number(organizationId)" />
                    </TabsContent>
                </Tabs>

                <template v-else>
                    <ViewProfileOrganizationMembershipList class="mt-2" />
                    <ViewProfileOrganizationTeamList :teams="teamList" class="mt-2" />

                    <Pagination
                        v-if="!teamLoading && pageCount > 1"
                        v-model:page="page"
                        :items-per-page="pageSize"
                        :total="teamListMeta?.total ?? 0"
                        :sibling-count="1"
                        show-edges
                        class="mt-4"
                        aria-label="صفحه‌بندی تیم‌ها"
                    >
                        <PaginationContent>
                            <PaginationPrevious aria-label="صفحه قبلی" />
                            <PaginationItem
                                v-for="pageNumber in pageCount"
                                :key="pageNumber"
                                :value="pageNumber"
                                :is-active="pageNumber === page"
                                :aria-label="`صفحه ${pageNumber}`"
                                class="w-7! h-7! p-1! text-[12px]!"
                            >
                                {{ pageNumber }}
                            </PaginationItem>
                            <PaginationNext aria-label="صفحه بعدی" />
                        </PaginationContent>
                    </Pagination>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from "~/components/ui/pagination";

definePageMeta({
  middleware: ["auth", "profile-layout"],
});

import { useOrganizationStore } from "~/store/organization";
const organizationStore = useOrganizationStore();
const { organizationDetail } = storeToRefs(organizationStore);

import { useTeamStore } from "~/store/team";
const teamStore = useTeamStore();
const { teamList, teamListMeta, loading: teamLoading } =
  storeToRefs(teamStore);

const route = useRoute();
const organizationId = computed(() => String(route.params.slug));
const activeOrgTab = ref<"teams" | "requests">("teams");
const isOrgManager = computed(() =>
    Boolean(organizationDetail.value?.isManager || organizationDetail.value?.can?.edit),
);

const page = ref(1);
const pageSize = 10;
const pageCount = computed(() =>
    Math.ceil((teamListMeta.value?.total ?? 0) / pageSize),
);

const loadTeams = () => {
    return teamStore.getTeams({
        organizationId: organizationId.value,
        page: page.value,
        pageSize,
    });
};

watch(page, () => {
    loadTeams();
});

watch(pageCount, (newPageCount) => {
    if (newPageCount > 0 && page.value > newPageCount) {
        page.value = newPageCount;
    }
});

onMounted(() => {
    loadTeams();
});

defineExpose({ loadTeams });
</script>
