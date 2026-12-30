<script setup lang="ts">
import { computed } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import type { MoveRequest } from "~/composables/organizer/competition/types";
import type { useTeamDragDrop } from "~/composables/organizer/competition/useTeamDragDrop";
import type {
  GroupTeamItem,
  OrganizerGroupItem,
} from "~/store/organizer/groups/state";
import GroupTeamRowMenu from "./GroupTeamRowMenu.vue";

const props = defineProps<{
  teams: GroupTeamItem[];
  unassignedCount: number;
  query: string;
  loading: boolean;
  failed: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  groups: OrganizerGroupItem[];
  canEdit: boolean;
  canManage: boolean;
  busyTeamId: number | null;
  noRegisteredTeams: boolean;
  canViewLeagueTeams: boolean;
  leagueId: number;
  dragDrop: ReturnType<typeof useTeamDragDrop>;
}>();

const emit = defineEmits<{
  (e: "update:query", text: string): void;
  (e: "search"): void;
  (e: "retry"): void;
  (e: "load-more"): void;
  (e: "move", payload: MoveRequest): void;
}>();

const isRowDraggable = (team: GroupTeamItem) =>
  props.canEdit &&
  team.teamStatus !== "DELETED" &&
  props.busyTeamId !== team.leagueTeamId;

const isDropValid = computed(() =>
  props.dragDrop.isDropTargetValid("unassigned", false),
);

const isDropActive = computed(
  () => props.dragDrop.dragOverTarget.value === "unassigned",
);

const dropZoneClass = computed(() => {
  if (isDropActive.value) {
    return "rounded-2xl border border-dashed border-primary/70 bg-primary/5 p-1.5 ring-2 ring-primary/40 transition-all";
  }
  if (isDropValid.value) {
    return "rounded-2xl border border-dashed border-primary/40 bg-primary/[0.02] p-1.5 transition-all";
  }
  return "rounded-2xl border border-transparent p-0 transition-all";
});

const onQueryInput = (value: string | number) => {
  emit("update:query", String(value ?? ""));
  emit("search");
};
</script>

<template>
  <Card
    class="gap-0 overflow-hidden rounded-3xl border border-border/70 bg-card py-0 shadow-xs!"
  >
    <CardContent class="flex flex-col gap-3 p-0">
      <!-- Header -->
      <div class="flex items-center justify-between gap-2 px-4 pt-4">
        <h3 class="truncate text-sm font-bold text-foreground">
          تیم‌های بدون گروه
        </h3>
        <Badge
          variant="secondary"
          class="shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
        >
          {{ unassignedCount }} تیم
        </Badge>
      </div>

      <!-- Search -->
      <div class="px-4">
        <div class="relative">
          <icon-search
            class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            :model-value="query"
            type="text"
            dir="rtl"
            placeholder="جستجوی نام تیم..."
            class="h-9 rounded-xl pr-9 text-xs"
            aria-label="جستجوی نام تیم"
            @update:model-value="onQueryInput"
          />
        </div>
      </div>

      <!-- Searching Indicator -->
      <div
        v-if="query.trim() && loadingMore"
        class="flex items-center justify-center gap-2 px-4 py-8 text-xs text-muted-foreground"
      >
        <Spinner class="size-3.5" />
        <span>در حال جستجو...</span>
      </div>

      <!-- Initial Loading -->
      <div v-else-if="loading" class="flex flex-col gap-2 px-4 pb-4" aria-hidden="true">
        <Skeleton
          v-for="n in 4"
          :key="`unassigned-skel-${n}`"
          class="h-14 w-full rounded-2xl"
        />
      </div>

      <!-- Failed State -->
      <div
        v-else-if="failed"
        class="flex flex-col items-center gap-3 px-4 py-8 text-center"
      >
        <p class="text-xs text-muted-foreground">دریافت تیم‌ها ناموفق بود.</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          :disabled="loadingMore"
          class="cursor-pointer gap-1.5 rounded-full px-4 text-xs"
          @click="emit('retry')"
        >
          <Spinner v-if="loadingMore" class="size-3.5" />
          <icon-refresh v-else class="size-3.5" aria-hidden="true" />
          <span>تلاش دوباره</span>
        </Button>
      </div>

      <!-- List / Drop Zone (shows 5 teams, then scrolls) -->
      <div
        v-else
        class="unassigned-scroll max-h-[350px] overflow-y-auto px-4 pb-4"
      >
        <div
          :class="dropZoneClass"
          @dragover="dragDrop.onDragOver($event, 'unassigned', false)"
          @dragleave="dragDrop.onDragLeave($event, 'unassigned')"
          @drop="dragDrop.onDrop($event, null, false)"
        >
          <div
            v-if="teams.length === 0"
            class="flex flex-col items-center gap-2.5 px-3 py-8 text-center text-xs text-muted-foreground"
          >
            <template v-if="query.trim()">
              <span>موردی یافت نشد.</span>
            </template>
            <template v-else-if="noRegisteredTeams">
              <span>هنوز تیمی در این لیگ ثبت‌نام نشده است.</span>
              <Button
                v-if="canViewLeagueTeams"
                as-child
                variant="outline"
                size="sm"
                class="mt-1 cursor-pointer gap-1.5 rounded-full px-4 text-xs"
              >
                <NuxtLink :to="`/panel/organizer/leagues/${leagueId}/teams`">
                  <icon-users class="size-3.5" aria-hidden="true" />
                  <span>مدیریت تیم‌های لیگ</span>
                </NuxtLink>
              </Button>
            </template>
            <template v-else>
              <span>همه تیم‌ها در گروه قرار گرفته‌اند.</span>
            </template>
          </div>

          <div v-else class="flex flex-col gap-2">
            <div
              v-for="team in teams"
              :key="team.leagueTeamId"
              :draggable="isRowDraggable(team)"
              class="flex items-center justify-between gap-2 rounded-2xl border border-border/70 bg-background p-2.5 transition-all"
              :class="[
                isRowDraggable(team)
                  ? 'cursor-grab hover:border-border active:cursor-grabbing'
                  : 'cursor-default',
                dragDrop.draggingTeamId.value === team.leagueTeamId
                  ? 'opacity-50'
                  : '',
                team.teamStatus === 'DELETED' ? 'opacity-60' : '',
              ]"
              @dragstart="
                dragDrop.onDragStart(
                  $event,
                  team.leagueTeamId,
                  null,
                  false,
                  team.teamStatus,
                )
              "
              @dragend="dragDrop.onDragEnd()"
            >
              <div class="flex min-w-0 flex-1 items-center gap-2.5">
                <div
                  class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-muted/40"
                >
                  <img
                    v-if="team.team?.logoUrl"
                    :src="team.team.logoUrl"
                    :alt="`لوگوی ${team.team.name}`"
                    class="h-full w-full object-cover"
                    draggable="false"
                  />
                  <icon-users
                    v-else
                    class="size-4.5 text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="truncate text-xs font-semibold text-foreground">
                    {{ team.team?.name ?? "—" }}
                  </div>
                  <div class="truncate text-[10.5px] text-muted-foreground">
                    {{ team.organization?.name ?? "—" }}
                  </div>
                </div>
              </div>

              <div class="shrink-0">
                <Spinner
                  v-if="busyTeamId === team.leagueTeamId"
                  class="size-4 text-primary"
                />
                <GroupTeamRowMenu
                  v-else-if="canManage"
                  mode="assign"
                  :league-team-id="team.leagueTeamId"
                  :groups="groups"
                  :can-edit="canEdit"
                  :no-groups="groups.length === 0"
                  @move="emit('move', $event)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Load More -->
        <div v-if="hasMore" class="mt-3 flex justify-center">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            :disabled="loadingMore"
            class="cursor-pointer gap-1.5 rounded-full px-4 text-xs"
            @click="emit('load-more')"
          >
            <Spinner v-if="loadingMore" class="size-3.5" />
            <span>نمایش بیشتر</span>
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<style scoped>
.unassigned-scroll {
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 116, 139, 0.38) transparent;
}

.unassigned-scroll::-webkit-scrollbar {
  width: 4px;
}

.unassigned-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.unassigned-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.38);
  border-radius: 9999px;
}

.unassigned-scroll::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.65);
}
</style>
