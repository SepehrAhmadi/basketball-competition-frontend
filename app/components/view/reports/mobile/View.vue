<template>
  <div>
    <!-- Top bar -->
    <div class="flex justify-between items-center gap-2 mb-3">
      <div class="flex items-center gap-2 text-gray-600 dark:text-gray-200">
        <icon-chart class="size-3.75" />
        <div class="text-[11px] font-medium">گزارشات و آمار</div>
      </div>

      <Button
        size="sm"
        variant="outline"
        class="relative bg-card"
        aria-label="فیلتر بازه گزارشات"
        @click="emit('openFilter')"
      >
        <icon-filter class="size-4" />
        فیلتر بازه
        <span
          v-if="hasActiveFilter"
          class="absolute -top-1 -inset-s-1 size-2.5 rounded-full bg-sport-accent ring-2 ring-background"
        />
      </Button>
    </div>

    <!-- Main Tabs -->
    <Tabs
      :model-value="activeTab"
      dir="rtl"
      class="w-full"
      @update:model-value="emit('update:activeTab', $event as ReportTab)"
    >
      <TabsList
        class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
      >
        <TabsTrigger
          value="players"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-user class="size-4" />
          برترین بازیکنان
        </TabsTrigger>
        <TabsTrigger
          value="teams"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-users class="size-4" />
          رتبه‌بندی تیم‌ها
        </TabsTrigger>
        <TabsTrigger
          value="records"
          class="rounded-full text-[11px] data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
        >
          <icon-cup class="size-4" />
          رکوردها
        </TabsTrigger>
      </TabsList>

      <ViewReportsSearchAccordion
        v-if="activeTab !== 'records'"
        :mode="activeTab"
        :scope="appliedScope"
        :player-metric="playerMetric"
        :team-metric="teamMetric"
        class="mt-3"
      />

      <TabsContent value="players" class="mt-3">
        <PlayersTab
          :metric="playerMetric"
          :items="playerLeaders"
          :meta="playerLeadersMeta"
          :loading="playerLeadersLoading"
          :reloading="playersPage === 1 && playerLeadersLoading"
          :initialized="playerLeadersInitialized"
          :has-active-filter="hasActiveFilter"
          @update:metric="emit('update:playerMetric', $event)"
          @load-more="emit('loadMorePlayers')"
          @clear-filters="emit('clearFilters')"
        />
      </TabsContent>

      <TabsContent value="teams" class="mt-3">
        <TeamsTab
          :metric="teamMetric"
          :items="teamLeaders"
          :meta="teamLeadersMeta"
          :loading="teamLeadersLoading"
          :reloading="teamsPage === 1 && teamLeadersLoading"
          :initialized="teamLeadersInitialized"
          :has-active-filter="hasActiveFilter"
          @update:metric="emit('update:teamMetric', $event)"
          @load-more="emit('loadMoreTeams')"
          @clear-filters="emit('clearFilters')"
        />
      </TabsContent>

      <TabsContent value="records" class="mt-3">
        <RecordsTab
          :records="records"
          :loading="recordsLoading"
          :initialized="recordsInitialized"
          :has-active-filter="hasActiveFilter"
          @clear-filters="emit('clearFilters')"
        />
      </TabsContent>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PlayersTab from "./PlayersTab.vue";
import TeamsTab from "./TeamsTab.vue";
import RecordsTab from "./RecordsTab.vue";
import type {
  PaginationMeta,
  ScopeFilterValue,
} from "~/store/publicProfile/state";
import type {
  PlayerLeaderItem,
  PublicPlayerLeaderMetric,
  PublicTeamLeaderMetric,
  RecordsReportResult,
  TeamLeaderItem,
} from "~/store/reports/state";

type ReportTab = "players" | "teams" | "records";

defineProps<{
  activeTab: ReportTab;
  appliedScope: ScopeFilterValue;
  playerMetric: PublicPlayerLeaderMetric;
  teamMetric: PublicTeamLeaderMetric;
  playerLeaders: PlayerLeaderItem[];
  playerLeadersMeta: PaginationMeta | null;
  playerLeadersLoading: boolean;
  playersPage: number;
  playerLeadersInitialized: boolean;
  teamLeaders: TeamLeaderItem[];
  teamLeadersMeta: PaginationMeta | null;
  teamLeadersLoading: boolean;
  teamsPage: number;
  teamLeadersInitialized: boolean;
  records: RecordsReportResult | null;
  recordsLoading: boolean;
  recordsInitialized: boolean;
  hasActiveFilter: boolean;
}>();

const emit = defineEmits<{
  (e: "update:activeTab", value: ReportTab): void;
  (e: "openFilter"): void;
  (e: "update:playerMetric", value: PublicPlayerLeaderMetric): void;
  (e: "update:teamMetric", value: PublicTeamLeaderMetric): void;
  (e: "loadMorePlayers"): void;
  (e: "loadMoreTeams"): void;
  (e: "clearFilters"): void;
}>();
</script>
