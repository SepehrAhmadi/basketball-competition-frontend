<template>
  <div>
    <div class="flex justify-start items-center gap-2 mb-2">
      <div class="flex items-center gap-2">
        <icon-users class="size-3.75 text-gray-500 dark:text-gray-300" />
        <div class="text-[11px] text-gray-500 dark:text-gray-300">
          تیم‌های من در این دوره
        </div>
      </div>
    </div>

    <template v-if="myTeamsLoading">
      <Card
        v-for="n in 3"
        :key="`my-team-skeleton-${n}`"
        class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
        aria-hidden="true"
      >
        <CardContent class="px-3">
          <div class="flex justify-start items-center gap-1">
            <div class="w-full flex justify-start items-center gap-2">
              <Skeleton class="w-15 h-15 rounded-full shrink-0" />
              <div
                class="shrink w-full flex-1 flex justify-between items-center gap-4"
              >
                <div class="flex flex-col gap-1">
                  <Skeleton class="h-5.25 w-28 rounded-md" />
                  <Skeleton class="h-4.5 w-40 rounded-md" />
                </div>
              </div>
              <Skeleton class="h-5.25 w-14 rounded-md shrink-0" />
            </div>
          </div>
        </CardContent>
      </Card>
    </template>

    <template v-else>
      <div v-if="myPendingRequests.length > 0" class="mb-3 flex flex-col gap-2">
        <Card
          v-for="req in myPendingRequests"
          :key="`pending-req-${req.id}`"
          class="w-full shadow-xs! rounded-4xl gap-3 py-3 px-1 border-amber-300/60 dark:border-amber-500/30"
        >
          <CardContent class="px-3 flex flex-col gap-2">
            <div class="w-full flex justify-start items-center gap-2">
              <div
                class="w-14 h-14 bg-primary rounded-full border border-gray-200 dark:border-gray-700 shrink-0 overflow-hidden"
              >
                <img
                  v-if="req.team?.logoUrl"
                  :src="req.team.logoUrl"
                  class="w-full h-full object-cover rounded-full"
                  alt="لوگوی تیم"
                />
                <img
                  v-else
                  :src="teamLogo"
                  class="w-full h-full object-cover rounded-full p-1.5"
                  alt="لوگوی تیم"
                />
              </div>

              <div class="flex-1 min-w-0 flex flex-col gap-1">
                <div class="flex flex-wrap items-center gap-1.5">
                  <div class="text-[12px] font-semibold truncate">
                    {{ req.team?.name ?? "—" }}
                  </div>
                  <span
                    class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                  >
                    در انتظار تایید ثبت‌نام
                  </span>
                </div>

                <div
                  class="text-[10px] text-gray-600 dark:text-gray-400 font-semibold line-clamp-1"
                >
                  {{ req.organization?.name ?? "—" }}
                </div>
              </div>

              <Button
                v-if="req.can?.cancel"
                type="button"
                variant="outline"
                size="sm"
                class="h-7 px-2.5 text-[10px] rounded-xl border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 shrink-0"
                :disabled="cancelingId !== null"
                @click="cancelPending(req.id)"
              >
                <Spinner v-if="cancelingId === req.id" class="size-3" />
                <span v-else>لغو درخواست</span>
              </Button>
            </div>

            <div
              v-if="req.note"
              class="text-[10px] text-gray-600 dark:text-gray-300 bg-muted/40 rounded-xl px-2.5 py-1.5"
            >
              یادداشت: {{ req.note }}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card
        v-if="myTeams.length <= 0 && myPendingRequests.length <= 0"
        class="w-full shadow-xs! rounded-4xl"
      >
        <CardContent
          class="flex flex-col justify-center items-center gap-3 p-4"
        >
          <icon-users class="size-9 text-gray-500 dark:text-gray-300" />
          <div class="text-gray-500 dark:text-gray-300 text-[13px]">
            در این دوره تیمی ندارید
          </div>
        </CardContent>
      </Card>

      <Card
        v-for="item in myTeams"
        :key="item.leagueTeamId"
        class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1 mb-2"
      >
        <CardContent class="px-3">
          <div class="w-full flex justify-start items-center gap-2">
            <div
              class="w-15 h-15 bg-primary rounded-full border border-gray-200 dark:border-gray-700 shrink-0 overflow-hidden"
            >
              <img
                v-if="item.team?.logoUrl"
                :src="item.team.logoUrl"
                class="w-full h-full object-cover rounded-full"
                alt="لوگوی تیم"
              />
              <img
                v-else
                :src="teamLogo"
                class="w-full h-full object-cover rounded-full p-1.5"
                alt="لوگوی تیم"
              />
            </div>

            <div class="flex-1 min-w-0 flex flex-col gap-1.5">
              <div class="flex flex-wrap items-center gap-1.5">
                <div class="text-[12px] font-semibold truncate">
                  {{ item.team?.name ?? "—" }}
                </div>
                <span
                  v-for="role in item.myRoles ?? []"
                  :key="role"
                  class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5 bg-gray-200 text-gray-600 dark:bg-gray-500/15 dark:text-gray-300"
                >
                  {{ getLeagueRoleLabel(role) }}
                </span>
              </div>

              <div
                class="text-[10px] text-gray-600 dark:text-gray-400 font-semibold line-clamp-1"
              >
                {{ item.organization?.name ?? "—" }}
              </div>
            </div>

            <NuxtLink
              :to="`/profile/league/${editionId}/team/${item.leagueTeamId}`"
              class="flex items-center gap-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 shrink-0"
              aria-label="مشاهده تیم"
            >
              <div>مشاهده</div>
              <icon-arrow-left class="size-4" />
            </NuxtLink>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import { Skeleton } from "~/components/ui/skeleton";
import { Spinner } from "~/components/ui/spinner";
import { useLeagueStore } from "~/store/league";

const props = defineProps<{
  editionId: number | string;
}>();

const leagueStore = useLeagueStore();
const { myTeams, myPendingRequests, myTeamsLoading } = storeToRefs(leagueStore);
const { getLeagueRoleLabel } = useLeagueFormatters();

const cancelingId = ref<number | null>(null);

const cancelPending = async (requestId: number) => {
  cancelingId.value = requestId;
  try {
    const updated = await leagueStore.cancelEditionRegistrationRequest(
      props.editionId,
      requestId,
    );
    if (updated) {
      await leagueStore.getMyLeagueTeams(props.editionId);
    }
  } finally {
    cancelingId.value = null;
  }
};
</script>
