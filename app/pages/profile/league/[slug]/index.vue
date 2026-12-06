<template>
  <div class="mt-2 px-3!">
    <!-- Season chips for user's editions in this series -->
    <div
      v-if="myEditionsLoading"
      class="flex items-center gap-2 mb-3 overflow-x-auto pb-1"
      aria-hidden="true"
    >
      <Skeleton
        v-for="n in 3"
        :key="`my-season-chip-skeleton-${n}`"
        class="h-8 w-20 rounded-full shrink-0"
      />
    </div>

    <ScrollAdaptive
      v-else-if="myEditions.length > 0"
      v-slot="{ scrolled }"
      class="flex items-center gap-2 mb-3 overflow-x-auto pb-1"
    >
      <button
        v-for="item in myEditions"
        :key="item.edition.id"
        type="button"
        :aria-pressed="isEditionSelected(item.edition.id)"
        :aria-label="`فصل ${item.edition.season?.name ?? ''}`"
        :class="
          cn(
            'shrink-0 rounded-full px-3.5 py-1.5 text-[12px] transition-colors whitespace-nowrap',
            isEditionSelected(item.edition.id)
              ? scrolled
                ? 'bg-primary text-white font-semibold'
                : 'bg-white text-gray-900 font-semibold shadow-xs'
              : scrolled
                ? 'bg-card border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                : 'bg-white/20 text-white hover:bg-white/30',
          )
        "
        @click="selectEdition(item.edition.id)"
      >
        {{ item.edition.season?.name ?? "—" }}
      </button>
    </ScrollAdaptive>

    <Card
      v-if="!myEditionsLoading && selectedEditionId === null"
      class="w-full shadow-xs! rounded-4xl"
    >
      <CardContent class="flex flex-col justify-center items-center gap-3 p-6">
        <icon-cup class="size-9 text-gray-500 dark:text-gray-300" />
        <div class="text-gray-500 dark:text-gray-300 text-[15px]">
          در این لیگ دوره‌ای برای شما ثبت نشده است
        </div>
      </CardContent>
    </Card>

    <template v-else-if="selectedEditionId !== null">
      <ViewProfileLeagueDetail
        :edition-id="selectedEditionId"
        :series-id="seriesId"
        @registered="reloadSelectedEdition"
      />
      <ViewProfileLeagueMyTeamList
        :edition-id="selectedEditionId"
        class="mt-4"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { cn } from "~/lib/utils";
import { Skeleton } from "~/components/ui/skeleton";
import { useLeagueStore } from "~/store/league";

definePageMeta({
  middleware: ["auth"],
});

const route = useRoute();
const router = useRouter();
const leagueStore = useLeagueStore();
const { myEditions, myEditionsLoading, leagueDetail, myTeams } =
  storeToRefs(leagueStore);

const seriesId = computed(() => String(route.params.slug));
const selectedEditionId = ref<number | null>(null);

const isEditionSelected = (editionId: number | string): boolean => {
  if (selectedEditionId.value == null) return false;
  return Number(editionId) === Number(selectedEditionId.value);
};

const resolveInitialEditionId = (items: any[]): number | null => {
  const queryEditionRaw = route.query.editionId;
  const queryEditionId =
    typeof queryEditionRaw === "string" ? Number(queryEditionRaw) : NaN;

  if (!Number.isNaN(queryEditionId)) {
    const match = items.find(
      (item) => Number(item.edition?.id) === queryEditionId,
    );
    if (match?.edition?.id != null) return Number(match.edition.id);
    // Allow direct navigation to an edition even if not yet participated
    if (items.length === 0) return queryEditionId;
  }

  if (items[0]?.edition?.id != null) {
    return Number(items[0].edition.id);
  }

  return null;
};

const loadEdition = (editionId: number) => {
  leagueDetail.value = null;
  myTeams.value = [];
  return Promise.all([
    leagueStore.getLeagueById(editionId),
    leagueStore.getMyLeagueTeams(editionId),
  ]);
};

const reloadSelectedEdition = () => {
  if (selectedEditionId.value == null) return;
  loadEdition(selectedEditionId.value);
};

const selectEdition = (editionId: number | string) => {
  const nextId = Number(editionId);
  if (nextId === selectedEditionId.value) return;
  selectedEditionId.value = nextId;
  router.replace({
    query: { ...route.query, editionId: String(nextId) },
  });
};

const loadSeriesEditions = async (id: string) => {
  selectedEditionId.value = null;
  leagueDetail.value = null;
  myTeams.value = [];
  const data = await leagueStore.getMyEditions({
    seriesId: id,
    page: 1,
    pageSize: 100,
  });
  const items = data?.items ?? [];
  selectedEditionId.value = resolveInitialEditionId(items);
};

watch(selectedEditionId, (nextId) => {
  if (nextId == null) return;
  loadEdition(nextId);
});

watch(seriesId, (nextSeriesId) => {
  loadSeriesEditions(nextSeriesId);
});

onMounted(() => {
  loadSeriesEditions(seriesId.value);
});

defineExpose({ reloadSelectedEdition });
</script>
