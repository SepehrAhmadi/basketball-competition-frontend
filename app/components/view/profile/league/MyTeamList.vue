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
      <div class="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card
          v-for="n in 3"
          :key="`my-team-skeleton-${n}`"
          class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1"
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
      </div>
    </template>

    <template v-else>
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

      <div v-else class="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <Card
          v-for="req in myPendingRequests"
          :key="`pending-req-${req.id}`"
          class="h-full w-full shadow-xs! rounded-4xl gap-4 py-3 px-1"
        >
          <CardContent class="px-3">
            <div class="w-full flex justify-start items-center gap-2">
              <div
                class="w-15 h-15 bg-primary rounded-full border border-gray-200 dark:border-gray-700 shrink-0 overflow-hidden"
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

              <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                <div class="flex flex-wrap items-center gap-1.5">
                  <div class="text-[12px] font-semibold truncate">
                    {{ req.team?.name ?? "—" }}
                  </div>
                  <span
                    class="w-fit text-[8px] font-semibold rounded-full px-2 py-0.5"
                    :class="
                      req.direction === 'ORGANIZER_INVITE'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-200'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                    "
                  >
                    {{
                      req.direction === "ORGANIZER_INVITE"
                        ? "دعوت به لیگ (در انتظار تایید شما)"
                        : "در انتظار تایید ثبت‌نام"
                    }}
                  </span>
                </div>

                <div
                  class="text-[10px] text-gray-600 dark:text-gray-400 font-semibold line-clamp-1"
                >
                  {{ req.organization?.name ?? "—" }}
                </div>
              </div>

              <NuxtLink
                :to="`/profile/league/${editionId}/team/request-${req.id}`"
                class="flex items-center gap-1 text-[11px] font-semibold text-gray-700 dark:text-gray-200 shrink-0"
                aria-label="مشاهده تیم"
              >
                <div>مشاهده</div>
                <icon-arrow-left class="size-4" />
              </NuxtLink>
            </div>
          </CardContent>
        </Card>

        <Card
          v-for="item in myTeams"
          :key="item.leagueTeamId"
          class="h-full w-full shadow-xs! rounded-4xl gap-4 py-3 px-1"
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
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import { Skeleton } from "~/components/ui/skeleton";
import { useLeagueStore } from "~/store/league";

defineProps<{
  editionId: number | string;
}>();

const leagueStore = useLeagueStore();
const { myTeams, myPendingRequests, myTeamsLoading } = storeToRefs(leagueStore);
const { getLeagueRoleLabel } = useLeagueFormatters();
</script>
