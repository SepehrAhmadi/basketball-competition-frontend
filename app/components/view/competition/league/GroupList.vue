<template>
  <div class="flex flex-col gap-3">
    <div
      v-if="groupsLoading && groups.length === 0"
      class="grid grid-cols-1 lg:grid-cols-2 gap-3"
      aria-hidden="true"
    >
      <Card
        v-for="n in 2"
        :key="`group-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl py-5 gap-4"
      >
        <CardContent class="flex flex-col gap-3">
          <div class="flex justify-between items-center gap-2">
            <Skeleton class="h-5 w-28 rounded-md" />
            <Skeleton class="h-4 w-14 rounded-full" />
          </div>
          <div class="flex flex-col gap-2">
            <Skeleton
              v-for="r in 4"
              :key="`group-skeleton-row-${n}-${r}`"
              class="w-full h-8 rounded-md"
            />
          </div>
        </CardContent>
      </Card>
    </div>

    <Card
      v-else-if="visibleGroups.length === 0"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-document class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[12px] text-center">
          هنوز گروهی برای این لیگ ثبت نشده است.
        </div>
      </CardContent>
    </Card>

    <InfiniteScroll
      v-else
      :has-more="hasMore"
      :loading="groupsLoading"
      @load-more="loadMore"
    >
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
        <Card
          v-for="group in renderedGroups"
          :key="group.id"
          class="w-full shadow-xs! rounded-4xl py-5 gap-4"
        >
          <CardContent class="flex flex-col gap-3">
            <div class="flex justify-between items-center gap-2">
              <div class="text-[11px] font-semibold">
                {{ group.name }}
              </div>
              <span
                class="w-fit text-[7px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-400"
              >
                {{ group.teams.length }} تیم
              </span>
            </div>

            <div class="w-full overflow-x-auto">
              <table class="w-full table-fixed text-right">
                <caption class="sr-only">
                  جدول گروه
                  {{ group.name }}
                </caption>
                <thead>
                  <tr
                    class="text-[10px] text-gray-500 dark:text-gray-400 font-normal"
                  >
                    <th class="py-2 font-normal">تیم</th>
                    <th class="py-2 font-normal text-center w-10">بازی</th>
                    <th class="py-2 font-normal text-center w-10">امتیاز</th>
                    <th class="py-2 font-normal text-center w-10">برد</th>
                    <th class="py-2 font-normal text-center w-10">باخت</th>
                    <th class="py-2 font-normal text-center w-10">تفاضل</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(row, index) in groupRows(group)"
                    :key="row.leagueTeamId"
                    class="text-[11px] border-t border-gray-100 dark:border-gray-800"
                  >
                    <TooltipProvider :delay-duration="0">
                      <td class="py-2 ps-1">
                        <div class="flex justify-start items-center gap-2">
                          <span
                            v-if="isQualified(group, row, Number(index))"
                            class="w-0.5 self-stretch rounded-full bg-primary my-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <NuxtLink
                            v-if="row.team?.id"
                            :to="`/teams/${row.team.id}`"
                            :aria-label="`مشاهده تیم ${row.team.name}`"
                            class="shrink-0"
                          >
                            <div
                              class="w-6 h-6 rounded-full border border-gray-300 bg-primary"
                            >
                              <img
                                v-if="row.team?.logoUrl"
                                :src="row.team.logoUrl"
                                :alt="row.team?.name ?? 'لوگوی تیم'"
                                class="object-cover w-full h-full rounded-full"
                              />
                              <img
                                v-else
                                :src="teamLogo"
                                alt="لوگوی تیم"
                                class="object-cover w-full h-full rounded-full p-0.5"
                              />
                            </div>
                          </NuxtLink>
                          <div
                            v-else
                            class="shrink-0 w-6 h-6 rounded-full border border-gray-300 bg-primary"
                          >
                            <img
                              v-if="row.team?.logoUrl"
                              :src="row.team.logoUrl"
                              :alt="row.team?.name ?? 'لوگوی تیم'"
                              class="object-cover w-full h-full rounded-full"
                            />
                            <img
                              v-else
                              :src="teamLogo"
                              alt="لوگوی تیم"
                              class="object-cover w-full h-full rounded-full p-0.5"
                            />
                          </div>
                          <Tooltip
                            :open="openTooltipId === row.leagueTeamId"
                            @update:open="
                              (value) => {
                                if (!value) openTooltipId = null;
                              }
                            "
                          >
                            <TooltipTrigger as-child>
                              <button
                                type="button"
                                class="min-w-0 truncate max-w-30 text-right focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 rounded-sm"
                                :aria-label="`نمایش اطلاعات ${row.team?.name ?? 'تیم'}`"
                                @click="toggleTooltip(row.leagueTeamId)"
                              >
                                {{ row.team?.name ?? "—" }}
                              </button>
                            </TooltipTrigger>
                            <TooltipContent class="p-2">
                              <NuxtLink
                                v-if="row.team?.id"
                                :to="`/teams/${row.team.id}`"
                                class="flex items-center gap-2 hover:opacity-80 transition-opacity"
                                @click="openTooltipId = null"
                              >
                                <span
                                  class="text-[11px] font-semibold whitespace-normal"
                                >
                                  {{ row.team?.name ?? "—" }}
                                </span>
                                <div
                                  class="shrink-0 w-8 h-8 rounded-full border border-gray-300 bg-primary"
                                >
                                  <img
                                    v-if="row.team?.logoUrl"
                                    :src="row.team.logoUrl"
                                    :alt="row.team?.name ?? 'لوگوی تیم'"
                                    class="object-cover w-full h-full rounded-full"
                                  />
                                  <img
                                    v-else
                                    :src="teamLogo"
                                    alt="لوگوی تیم"
                                    class="object-cover w-full h-full rounded-full p-0.5"
                                  />
                                </div>
                              </NuxtLink>
                              <div v-else class="flex items-center gap-2">
                                <span
                                  class="text-[11px] font-semibold whitespace-normal"
                                >
                                  {{ row.team?.name ?? "—" }}
                                </span>
                                <div
                                  class="shrink-0 w-8 h-8 rounded-full border border-gray-300 bg-primary"
                                >
                                  <img
                                    v-if="row.team?.logoUrl"
                                    :src="row.team.logoUrl"
                                    :alt="row.team?.name ?? 'لوگوی تیم'"
                                    class="object-cover w-full h-full rounded-full"
                                  />
                                  <img
                                    v-else
                                    :src="teamLogo"
                                    alt="لوگوی تیم"
                                    class="object-cover w-full h-full rounded-full p-0.5"
                                  />
                                </div>
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </td>
                    </TooltipProvider>
                    <td class="py-2 text-center w-11">{{ row.played ?? "—" }}</td>
                    <td class="py-2 text-center w-11">{{ row.points ?? "—" }}</td>
                    <td class="py-2 text-center w-11">{{ row.won ?? "—" }}</td>
                    <td class="py-2 text-center w-11">{{ row.lost ?? "—" }}</td>
                    <td class="py-2 text-center w-11">
                      <span dir="ltr" class="inline-block">
                        {{
                          row.difference == null
                            ? "—"
                            : formatDiff(row.difference)
                        }}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div
              v-if="
                group.qualifiers !== null && group.qualifiers !== undefined
              "
              class="text-[9px] text-gray-500 dark:text-gray-400"
            >
              {{ group.qualifiers }} تیم اول صعود می‌کنند
            </div>
          </CardContent>
        </Card>
      </div>
    </InfiniteScroll>
  </div>
</template>

<script setup lang="ts">
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCompetitionStore } from "~/store/competition";
import teamLogo from "~/assets/img/icon/team.png";

const props = defineProps<{
  leagueId: number | string;
}>();

const BATCH_SIZE = 10;

const competitionStore = useCompetitionStore();
const { groups, groupsLoading } = storeToRefs(competitionStore);

const visibleCount = ref(BATCH_SIZE);

const visibleGroups = computed(() =>
  groups.value.filter((group: any) => (group.teams?.length ?? 0) > 0),
);

const renderedGroups = computed(() =>
  visibleGroups.value.slice(0, visibleCount.value),
);

const hasMore = computed(
  () => visibleCount.value < visibleGroups.value.length,
);

const loadMore = () => {
  if (!hasMore.value) return;
  visibleCount.value += BATCH_SIZE;
};

watch(
  () => props.leagueId,
  () => {
    visibleCount.value = BATCH_SIZE;
  },
);

const groupRows = (group: any) => {
  const standings = new Map<number, any>(
    (group.standings ?? []).map((row: any) => [row.leagueTeamId, row]),
  );
  return [...group.teams]
    .map((team: any) => ({
      ...team,
      ...(standings.get(team.leagueTeamId) ?? {}),
    }))
    .sort((a: any, b: any) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
};

const isQualified = (group: any, row: any, index: number): boolean => {
  if (typeof row.qualified === "boolean") return row.qualified;
  const qualifiers = group.qualifiers;
  if (typeof qualifiers !== "number") return false;
  return index < qualifiers;
};

const formatDiff = (value: number) =>
  value > 0 ? `+ ${value}` : value < 0 ? `− ${Math.abs(value)}` : "0";

const openTooltipId = ref<number | null>(null);

const toggleTooltip = (leagueTeamId: number) => {
  openTooltipId.value =
    openTooltipId.value === leagueTeamId ? null : leagueTeamId;
};

const closeTooltipOnOutsideClick = (event: MouseEvent) => {
  if (openTooltipId.value === null) return;
  const target = event.target as HTMLElement | null;
  if (
    target?.closest(
      "[data-slot='tooltip-trigger'], [data-slot='tooltip-content']",
    )
  ) {
    return;
  }
  openTooltipId.value = null;
};

onMounted(() => {
  document.addEventListener("click", closeTooltipOnOutsideClick);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", closeTooltipOnOutsideClick);
});
</script>
