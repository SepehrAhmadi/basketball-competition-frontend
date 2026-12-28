<template>
  <div class="flex flex-col gap-8 py-4">
    <!-- Top Commercial Hero -->
    <section class="grid grid-cols-12 gap-8 items-center">
      <!-- Right 7 cols: Intro + Tabs + Filter + Search -->
      <div class="col-span-7 flex flex-col gap-5 min-w-0">
        <div class="flex flex-col gap-2.5">
          <div
            class="inline-flex items-center gap-2 w-fit rounded-full px-3.5 py-1 bg-card border border-border/70 shadow-xs text-[11px] font-medium text-gray-700 dark:text-gray-200"
          >
            <icon-chart class="size-3.5 text-primary" />
            <span>آمار و رده‌بندی رسمی</span>
          </div>

          <h1
            class="text-2xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            گزارشات، برترین‌ها و رکوردها
          </h1>
          <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xl">
            مقایسه آمار فردی بازیکنان، رتبه‌بندی تیم‌ها در معیارهای مختلف و رکوردهای ثبت‌شده در تاریخ مسابقات
          </p>
        </div>

        <!-- Tabs + Filter Button -->
        <div class="flex items-center gap-3 flex-wrap">
          <Tabs
            :model-value="activeTab"
            dir="rtl"
            class="w-full max-w-md"
            @update:model-value="emit('update:activeTab', $event as ReportTab)"
          >
            <TabsList
              class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs"
            >
              <TabsTrigger
                value="players"
                class="rounded-full text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-user class="size-4" />
                برترین بازیکنان
              </TabsTrigger>
              <TabsTrigger
                value="teams"
                class="rounded-full text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-users class="size-4" />
                رتبه‌بندی تیم‌ها
              </TabsTrigger>
              <TabsTrigger
                value="records"
                class="rounded-full text-xs data-[state=active]:bg-primary data-[state=active]:text-white dark:data-[state=active]:bg-primary dark:data-[state=active]:text-white"
              >
                <icon-cup class="size-4" />
                رکوردها
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Button
            size="sm"
            variant="outline"
            class="relative bg-card rounded-full h-11 px-5 shrink-0"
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

        <!-- Integrated Search Accordion (Players / Teams) -->
        <ViewReportsSearchAccordion
          v-if="activeTab !== 'records'"
          :mode="activeTab"
          :scope="appliedScope"
          :player-metric="playerMetric"
          :team-metric="teamMetric"
          class="max-w-xl"
        />
      </div>

      <!-- Left 5 cols: 3D Analytics Visual -->
      <div class="col-span-5 flex items-center justify-center">
        <LayoutInteractive3DVisual
          :src="reportsAnalyticsImg"
          alt="گزارشات و آمار بسکتبال"
          :max-tilt="7"
          class="w-full max-w-[340px]"
          img-class="max-h-[300px]"
        />
      </div>
    </section>

    <!-- Main Tab Content -->
    <section class="pt-6 border-t border-border/60">
      <!-- PLAYERS TAB -->
      <div v-if="activeTab === 'players'" class="flex flex-col gap-8">
        <!-- Full-Width Metric Bar (matches pill TabsList style) -->
        <div
          class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs flex items-center gap-1 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="معیار رتبه‌بندی بازیکنان"
        >
          <button
            v-for="chip in playerMetricChips"
            :key="`desk-pm-${chip.value}`"
            type="button"
            role="tab"
            :aria-selected="playerMetric === chip.value"
            :class="
              cn(
                'flex-1 min-w-fit h-full rounded-full px-3 text-xs font-medium transition-all duration-200 whitespace-nowrap cursor-pointer',
                playerMetric === chip.value
                  ? 'bg-primary text-white font-semibold shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-muted/70 hover:text-foreground',
              )
            "
            @click="emit('update:playerMetric', chip.value)"
          >
            {{ chip.label }}
          </button>
        </div>

        <!-- Players Loading Skeleton -->
        <div
          v-if="showPlayersSkeleton"
          class="flex flex-col gap-8"
          aria-hidden="true"
        >
          <div class="grid grid-cols-12 gap-8 items-center">
            <div class="col-span-8 grid grid-cols-3 gap-4 items-end">
              <div
                v-for="n in 3"
                :key="`desk-pod-skel-${n}`"
                class="rounded-3xl border border-gray-100 dark:border-gray-800 bg-muted/40 px-4 py-5 flex flex-col items-center gap-2"
              >
                <Skeleton class="w-8 h-5 rounded-full" />
                <Skeleton
                  :class="n === 2 ? 'w-18 h-18 rounded-full' : 'w-14 h-14 rounded-full'"
                />
                <Skeleton class="h-4 w-24 rounded-md" />
                <Skeleton class="h-3 w-16 rounded-md" />
                <Skeleton class="h-6 w-14 rounded-full" />
              </div>
            </div>

            <div class="col-span-4 flex flex-col items-center gap-3">
              <Skeleton class="w-56 h-52 rounded-4xl" />
              <Skeleton class="h-5 w-40 rounded-md" />
              <Skeleton class="h-3.5 w-52 rounded-md" />
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <Card
              v-for="n in 6"
              :key="`desk-pl-skel-${n}`"
              class="w-full shadow-xs! rounded-4xl py-3 px-1"
            >
              <CardContent class="px-3 flex items-center gap-2.5">
                <Skeleton class="w-6 h-6 rounded-full shrink-0" />
                <Skeleton class="w-10 h-10 rounded-full shrink-0" />
                <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                  <Skeleton class="h-4 w-24 rounded-md" />
                  <Skeleton class="h-3 w-20 rounded-md" />
                </div>
                <Skeleton class="h-6 w-10 rounded-full shrink-0" />
              </CardContent>
            </Card>
          </div>
        </div>

        <!-- Players Empty -->
        <Card
          v-else-if="playerLeaders.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-3 p-10"
          >
            <icon-chart class="size-10 text-gray-400 dark:text-gray-300" />
            <div class="text-gray-500 dark:text-gray-300 text-sm text-center">
              آماری برای این فیلتر یافت نشد
            </div>
            <Button
              v-if="hasActiveFilter"
              size="sm"
              variant="outline"
              aria-label="حذف فیلترها"
              @click="emit('clearFilters')"
            >
              حذف فیلترها
            </Button>
          </CardContent>
        </Card>

        <template v-else>
          <!-- Section 1: Top 3 Leaderboard (Right 8 cols unwrapped) + 3D visual & caption (Left 4 cols, matching Competitions bottom section) -->
          <div class="grid grid-cols-12 gap-8 items-center">
            <!-- Right 8 cols: Top 3 Podium (no outer Card) -->
            <div
              :class="
                cn(
                  'col-span-8 grid gap-4 items-end',
                  podiumSlots.length === 3
                    ? 'grid-cols-3'
                    : podiumSlots.length === 2
                      ? 'grid-cols-2'
                      : 'grid-cols-1',
                )
              "
            >
              <NuxtLink
                v-for="player in podiumSlots"
                :key="`desk-podium-${player.userId}`"
                :to="`/users/${player.userId}`"
                :class="
                  cn(
                    'rounded-3xl border border-gray-200/70 dark:border-gray-800 bg-card/70 px-4 py-4 flex flex-col items-center text-center gap-2 transition hover:shadow-glow-primary',
                    player.rank === 1 && 'bg-card py-6 border-primary/30 shadow-xs',
                  )
                "
                :aria-label="`رتبه ${player.rank}: ${player.fullName}`"
              >
                <span
                  :class="
                    cn(
                      'min-w-7 h-5 px-2.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums',
                      rankBadgeClass(player.rank),
                    )
                  "
                >
                  {{ player.rank }}
                </span>

                <div
                  :class="
                    cn(
                      'rounded-full border border-gray-200 dark:border-gray-700 bg-muted overflow-hidden shrink-0',
                      player.rank === 1 ? 'w-18 h-18' : 'w-14 h-14',
                    )
                  "
                >
                  <img
                    :src="player.photoUrl || defaultAvatar"
                    :alt="player.fullName"
                    class="w-full h-full object-cover"
                  />
                </div>

                <div class="w-full min-w-0 flex flex-col gap-0.5">
                  <div class="text-xs font-semibold truncate">
                    {{ player.fullName }}
                  </div>
                  <div
                    class="text-[10px] text-gray-500 dark:text-gray-400 truncate"
                  >
                    {{ player.team?.name ?? "—" }}
                  </div>
                </div>

                <span
                  class="text-xs font-bold tabular-nums rounded-full px-3 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                >
                  {{ formatPlayerMetric(player.metricValue) }}
                </span>

                <span
                  class="text-[10px] text-gray-500 dark:text-gray-400 tabular-nums"
                >
                  {{ player.gamesPlayed }} بازی
                  <template v-if="playerMetric === 'rpg'">
                    · مجموع {{ player.totals.trb }}
                  </template>
                </span>
              </NuxtLink>
            </div>

            <!-- Left 4 cols: Temporary 3D visual + Title & Subtitle below it -->
            <div class="col-span-4 flex flex-col items-center text-center gap-2.5">
              <LayoutInteractive3DVisual
                :src="playersVisualPlaceholderImg"
                alt="برترین بازیکنان مسابقات"
                :max-tilt="7"
                class="w-full max-w-[260px]"
                img-class="max-h-[230px]"
              />

              <div class="flex flex-col items-center gap-1.5 px-2">
                <h2 class="text-xl font-bold text-gray-900 dark:text-white">
                  سه بازیکن برتر
                </h2>
                <p class="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs">
                  برترین عملکردهای فردی بر اساس معیار انتخاب‌شده در مسابقات رسمی فصل
                </p>
              </div>
            </div>
          </div>

          <!-- Section 2: Full-Width Rest of Players (3 per row) -->
          <div
            v-if="restPlayerItems.length > 0"
            class="pt-6 border-t border-border/60"
          >
            <InfiniteScroll
              :has-more="hasMorePlayers"
              :loading="playerLeadersLoading && !(playersPage === 1 && playerLeadersLoading)"
              @load-more="emit('loadMorePlayers')"
            >
              <div class="grid grid-cols-3 gap-3">
                <NuxtLink
                  v-for="player in restPlayerItems"
                  :key="`desk-leader-${player.userId}`"
                  :to="`/users/${player.userId}`"
                  class="block"
                  :aria-label="`رتبه ${player.rank}: ${player.fullName}`"
                >
                  <Card
                    class="w-full h-full shadow-xs! rounded-4xl py-3 px-0 transition hover:shadow-glow-primary"
                  >
                    <CardContent class="px-3 flex items-center gap-2.5">
                      <span
                        class="shrink-0 min-w-6 h-6 px-1 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200 text-[10px] font-bold flex items-center justify-center tabular-nums"
                      >
                        {{ player.rank }}
                      </span>

                      <div
                        class="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
                      >
                        <img
                          :src="player.photoUrl || defaultAvatar"
                          :alt="player.fullName"
                          class="w-full h-full object-cover"
                        />
                      </div>

                      <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                        <span class="text-xs font-semibold truncate">
                          {{ player.fullName }}
                        </span>
                        <div
                          class="text-[10px] text-gray-500 dark:text-gray-400 truncate"
                        >
                          {{ player.team?.name ?? `${player.gamesPlayed} بازی` }}
                        </div>
                      </div>

                      <span
                        class="shrink-0 text-xs font-bold tabular-nums rounded-full px-2.5 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                      >
                        {{ formatPlayerMetric(player.metricValue) }}
                      </span>
                    </CardContent>
                  </Card>
                </NuxtLink>
              </div>
            </InfiniteScroll>
          </div>
        </template>
      </div>

      <!-- TEAMS TAB -->
      <div v-else-if="activeTab === 'teams'" class="flex flex-col gap-5">
        <!-- Full-Width Metric Bar (matches pill TabsList style) -->
        <div
          class="w-full h-11 rounded-full bg-card border border-gray-200 dark:border-gray-700 p-1 shadow-xs flex items-center gap-1 overflow-x-auto no-scrollbar"
          role="tablist"
          aria-label="معیار رتبه‌بندی تیم‌ها"
        >
          <button
            v-for="chip in teamMetricChips"
            :key="`desk-tm-${chip.value}`"
            type="button"
            role="tab"
            :aria-selected="teamMetric === chip.value"
            :class="
              cn(
                'flex-1 min-w-fit h-full rounded-full px-3 text-xs font-medium transition-all duration-200 whitespace-nowrap cursor-pointer',
                teamMetric === chip.value
                  ? 'bg-primary text-white font-semibold shadow-xs'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-muted/70 hover:text-foreground',
              )
            "
            @click="emit('update:teamMetric', chip.value)"
          >
            {{ chip.label }}
          </button>
        </div>

        <!-- Teams Loading -->
        <div
          v-if="showTeamsSkeleton"
          class="grid grid-cols-2 gap-3"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`desk-tm-skel-${n}`"
            class="w-full shadow-xs! rounded-4xl py-3.5 px-1"
          >
            <CardContent class="px-3 flex items-center gap-2.5">
              <Skeleton class="w-7 h-7 rounded-full shrink-0" />
              <Skeleton class="w-12 h-12 rounded-full shrink-0" />
              <div class="flex-1 min-w-0 flex flex-col gap-1.5">
                <Skeleton class="h-4 w-32 rounded-md" />
                <Skeleton class="h-3 w-40 rounded-md" />
              </div>
              <Skeleton class="h-6 w-12 rounded-full shrink-0" />
            </CardContent>
          </Card>
        </div>

        <!-- Teams Empty -->
        <Card
          v-else-if="teamLeaders.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-3 p-10"
          >
            <icon-users class="size-10 text-gray-400 dark:text-gray-300" />
            <div class="text-gray-500 dark:text-gray-300 text-sm text-center">
              آماری برای تیم‌ها در این فیلتر یافت نشد
            </div>
            <Button
              v-if="hasActiveFilter"
              size="sm"
              variant="outline"
              aria-label="حذف فیلترها"
              @click="emit('clearFilters')"
            >
              حذف فیلترها
            </Button>
          </CardContent>
        </Card>

        <!-- Teams 2-Col Grid -->
        <InfiniteScroll
          v-else
          :has-more="hasMoreTeams"
          :loading="teamLeadersLoading && !(teamsPage === 1 && teamLeadersLoading)"
          @load-more="emit('loadMoreTeams')"
        >
          <div class="grid grid-cols-2 gap-3">
            <NuxtLink
              v-for="team in teamLeaders"
              :key="`desk-team-${team.teamId}`"
              :to="`/teams/${team.teamId}`"
              class="block"
              :aria-label="`رتبه ${team.rank}: ${team.name}`"
            >
              <Card
                class="w-full shadow-xs! rounded-4xl py-3.5 px-1 transition hover:shadow-glow-primary"
              >
                <CardContent class="px-3 flex items-center gap-3">
                  <span
                    :class="
                      cn(
                        'shrink-0 min-w-7 h-7 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center tabular-nums',
                        teamRankBadgeClass(team.rank),
                      )
                    "
                  >
                    {{ team.rank }}
                  </span>

                  <div
                    class="w-12 h-12 bg-primary rounded-full border border-gray-200 dark:border-gray-700 flex justify-center items-center shrink-0 overflow-hidden"
                  >
                    <img
                      v-if="team.logoUrl"
                      :src="team.logoUrl"
                      :alt="team.name"
                      class="w-full h-full object-cover"
                    />
                    <img
                      v-else
                      :src="teamLogo"
                      alt="لوگوی تیم"
                      class="w-full h-full object-cover p-1.5"
                    />
                  </div>

                  <div class="flex-1 min-w-0 flex flex-col gap-0.5">
                    <span class="text-xs font-semibold truncate">
                      {{ team.name }}
                    </span>

                    <div
                      class="flex flex-wrap items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400"
                    >
                      <span class="truncate max-w-36">
                        {{ team.organization.name }}
                      </span>
                      <template v-if="team.ageCategory">
                        <span>·</span>
                        <span class="shrink-0">{{ team.ageCategory.name }}</span>
                      </template>
                    </div>

                    <div
                      class="text-[9px] text-gray-500 dark:text-gray-400 tabular-nums"
                    >
                      {{ team.summary.wins }} برد · {{ team.summary.losses }} باخت ·
                      {{ team.summary.gamesPlayed }} بازی
                    </div>
                  </div>

                  <div class="shrink-0 flex flex-col items-end gap-0.5">
                    <span
                      :dir="teamMetric === 'pointDiff' ? 'ltr' : undefined"
                      class="text-xs font-bold tabular-nums rounded-full px-3 py-1 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                    >
                      {{ formatTeamMetric(team.metricValue) }}
                    </span>
                    <span
                      v-if="teamMetric === 'trb'"
                      class="text-[9px] text-gray-500 dark:text-gray-400 tabular-nums px-1"
                    >
                      مجموع {{ team.summary.totals.trb }}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </NuxtLink>
          </div>
        </InfiniteScroll>
      </div>

      <!-- RECORDS TAB -->
      <div v-else class="flex flex-col gap-8">
        <!-- Loading -->
        <div
          v-if="recordsLoading || !recordsInitialized"
          class="grid grid-cols-2 xl:grid-cols-3 gap-3"
          aria-hidden="true"
        >
          <Card
            v-for="n in 6"
            :key="`desk-rec-skel-${n}`"
            class="w-full shadow-xs! rounded-4xl py-4 gap-0"
          >
            <CardContent class="px-4 flex flex-col gap-2.5">
              <div class="flex justify-between items-center gap-2">
                <Skeleton class="h-3.5 w-32 rounded-md" />
                <Skeleton class="h-5 w-10 rounded-full" />
              </div>
              <div class="flex items-center gap-2.5">
                <Skeleton class="w-10 h-10 rounded-full shrink-0" />
                <div class="flex-1 flex flex-col gap-1">
                  <Skeleton class="h-4 w-28 rounded-md" />
                  <Skeleton class="h-3 w-40 rounded-md" />
                </div>
              </div>
              <Skeleton class="h-3 w-36 rounded-md" />
            </CardContent>
          </Card>
        </div>

        <!-- Empty -->
        <Card
          v-else-if="playerRecordCards.length === 0 && gameRecordCards.length === 0"
          class="w-full shadow-xs! rounded-4xl"
        >
          <CardContent
            class="flex flex-col justify-center items-center gap-3 p-10"
          >
            <icon-cup class="size-10 text-gray-400 dark:text-gray-300" />
            <div class="text-gray-500 dark:text-gray-300 text-sm text-center">
              رکوردی برای این فیلتر یافت نشد
            </div>
            <Button
              v-if="hasActiveFilter"
              size="sm"
              variant="outline"
              aria-label="حذف فیلترها"
              @click="emit('clearFilters')"
            >
              حذف فیلترها
            </Button>
          </CardContent>
        </Card>

        <template v-else>
          <!-- Player Single-Game Records -->
          <div v-if="playerRecordCards.length > 0" class="flex flex-col gap-3">
            <div
              class="flex items-center gap-2 px-1 text-gray-700 dark:text-gray-200"
            >
              <icon-user class="size-4 text-primary" />
              <span class="text-sm font-semibold">رکوردهای فردی تک‌بازی</span>
            </div>

            <div class="grid grid-cols-2 xl:grid-cols-3 gap-3">
              <Card
                v-for="entry in playerRecordCards"
                :key="`desk-prec-${entry.key}`"
                class="w-full shadow-xs! rounded-4xl py-4 gap-0"
              >
                <CardContent class="px-4 flex flex-col gap-2.5 h-full">
                  <div class="flex items-center justify-between gap-2">
                    <span
                      class="text-xs font-semibold text-gray-700 dark:text-gray-200"
                    >
                      {{ entry.title }}
                    </span>
                    <span
                      class="text-xs font-bold tabular-nums rounded-full px-2.5 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                    >
                      {{ entry.item.value }}
                    </span>
                  </div>

                  <NuxtLink
                    :to="`/users/${entry.item.userId}`"
                    class="flex items-center gap-2.5 min-w-0 hover:opacity-80 transition-opacity"
                    :aria-label="`مشاهده پروفایل ${entry.item.fullName}`"
                  >
                    <div
                      class="w-10 h-10 rounded-full border border-gray-200 dark:border-gray-700 bg-muted shrink-0 overflow-hidden"
                    >
                      <img
                        :src="entry.item.photoUrl || defaultAvatar"
                        :alt="entry.item.fullName"
                        class="w-full h-full object-cover"
                      />
                    </div>

                    <div class="min-w-0 flex flex-col gap-0.5">
                      <span class="text-xs font-semibold truncate">
                        {{ entry.item.fullName }}
                      </span>
                      <span
                        class="text-[10px] text-gray-500 dark:text-gray-400 truncate"
                      >
                        {{ entry.item.team.name }} مقابل
                        {{ entry.item.opponent.name }}
                      </span>
                    </div>
                  </NuxtLink>

                  <NuxtLink
                    :to="`/competitions/${entry.item.league.seriesId}/games/${entry.item.gameId}?editionId=${entry.item.leagueEditionId}`"
                    class="mt-auto pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2 text-[10px] text-gray-500 dark:text-gray-400 hover:opacity-80 transition-opacity"
                  >
                    <span class="truncate">
                      {{ entry.item.league.seriesName }} ·
                      {{ entry.item.league.season.name }}
                    </span>
                    <span class="inline-flex items-center gap-0.5 shrink-0 font-medium">
                      مشاهده بازی
                      <icon-arrow-left class="size-3" />
                    </span>
                  </NuxtLink>
                </CardContent>
              </Card>
            </div>
          </div>

          <!-- Game & Team Records -->
          <div v-if="gameRecordCards.length > 0" class="flex flex-col gap-3">
            <div
              class="flex items-center gap-2 px-1 text-gray-700 dark:text-gray-200"
            >
              <icon-cup class="size-4 text-primary" />
              <span class="text-sm font-semibold">رکوردهای تیمی و مسابقاتی</span>
            </div>

            <div class="grid grid-cols-2 xl:grid-cols-3 gap-3">
              <NuxtLink
                v-for="entry in gameRecordCards"
                :key="`desk-grec-${entry.key}`"
                :to="`/competitions/${entry.league.seriesId}/games/${entry.gameId}?editionId=${entry.leagueEditionId}`"
                class="block"
                :aria-label="`${entry.title}: ${entry.teamsLabel}`"
              >
                <Card
                  class="w-full h-full shadow-xs! rounded-4xl py-4 gap-0 transition hover:shadow-glow-primary"
                >
                  <CardContent class="px-4 flex flex-col gap-2.5 h-full">
                    <div class="flex items-center justify-between gap-2">
                      <span
                        class="text-xs font-semibold text-gray-700 dark:text-gray-200"
                      >
                        {{ entry.title }}
                      </span>
                      <span
                        class="text-[11px] font-bold tabular-nums rounded-full px-2.5 py-0.5 bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-100"
                      >
                        {{ entry.badge }}
                      </span>
                    </div>

                    <div class="flex items-center justify-between gap-2">
                      <span class="text-xs font-semibold truncate flex-1">
                        {{ entry.teamsLabel }}
                      </span>
                      <span
                        dir="ltr"
                        class="shrink-0 text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800"
                      >
                        {{ entry.scoreLabel }}
                      </span>
                    </div>

                    <div
                      class="mt-auto flex items-center justify-between gap-2 text-[10px] text-gray-500 dark:text-gray-400"
                    >
                      <span class="truncate">
                        {{ entry.league.seriesName }} ·
                        {{ entry.league.season.name }}
                      </span>
                      <span v-if="entry.scheduledDate" class="shrink-0">
                        {{ entry.scheduledDate }}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </NuxtLink>
            </div>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "~/components/ui/skeleton";
import { cn } from "~/lib/utils";
import defaultAvatar from "~/assets/img/avatar.png";
import teamLogo from "~/assets/img/icon/team.png";
import reportsAnalyticsImg from "~/assets/img/desktop/reports-analytics.png";
import playersVisualPlaceholderImg from "~/assets/img/desktop/competitions.png";
import type {
  PaginationMeta,
  ScopeFilterValue,
} from "~/store/publicProfile/state";
import type {
  PlayerLeaderItem,
  PublicPlayerLeaderMetric,
  PublicTeamLeaderMetric,
  RecordsReportResult,
  SingleGamePlayerRecord,
  TeamLeaderItem,
} from "~/store/reports/state";

type ReportTab = "players" | "teams" | "records";

const props = defineProps<{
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

// ─── Players ────────────────────────────────────────────────────────────
const playerMetricChips: Array<{
  value: PublicPlayerLeaderMetric;
  label: string;
}> = [
  { value: "eff", label: "کارایی" },
  { value: "ppg", label: "امتیاز" },
  { value: "rpg", label: "ریباند" },
  { value: "apg", label: "پاس گل" },
  { value: "spg", label: "توپ‌ربایی" },
  { value: "bpg", label: "بلاک" },
  { value: "fg3Pct", label: "۳ امتیازی %" },
  { value: "fgPct", label: "شوت کل %" },
  { value: "ftPct", label: "پرتاب آزاد %" },
];

const showPlayersSkeleton = computed(
  () =>
    props.playerLeadersLoading &&
    (!props.playerLeadersInitialized || props.playersPage === 1),
);

const isPlayerPercentMetric = computed(
  () =>
    props.playerMetric === "fgPct" ||
    props.playerMetric === "fg3Pct" ||
    props.playerMetric === "ftPct",
);

const formatPlayerMetric = (val: number): string =>
  isPlayerPercentMetric.value ? `${val}%` : String(val);

const podiumSlots = computed(() => {
  const top = props.playerLeaders.slice(0, 3);
  if (top.length === 3) return [top[1]!, top[0]!, top[2]!];
  return top;
});

const restPlayerItems = computed(() => props.playerLeaders.slice(3));

const hasMorePlayers = computed(
  () => props.playerLeaders.length < (props.playerLeadersMeta?.total ?? 0),
);

const rankBadgeClass = (rank: number) => {
  if (rank === 1) {
    return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300";
  }
  if (rank === 2) {
    return "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200";
  }
  return "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300";
};

// ─── Teams ──────────────────────────────────────────────────────────────
const teamMetricChips: Array<{
  value: PublicTeamLeaderMetric;
  label: string;
}> = [
  { value: "winPct", label: "درصد برد" },
  { value: "ppgFor", label: "بهترین حمله" },
  { value: "ppgAgainst", label: "بهترین دفاع" },
  { value: "pointDiff", label: "تفاضل امتیاز" },
  { value: "trb", label: "ریباند" },
  { value: "ast", label: "پاس گل" },
  { value: "fgPct", label: "شوت کل %" },
  { value: "fg3Pct", label: "۳ امتیازی %" },
];

const showTeamsSkeleton = computed(
  () =>
    props.teamLeadersLoading &&
    (!props.teamLeadersInitialized || props.teamsPage === 1),
);

const formatTeamMetric = (val: number): string => {
  if (
    props.teamMetric === "winPct" ||
    props.teamMetric === "fgPct" ||
    props.teamMetric === "fg3Pct"
  ) {
    return `${val}%`;
  }
  if (props.teamMetric === "pointDiff" && val > 0) {
    return `+${val}`;
  }
  return String(val);
};

const hasMoreTeams = computed(
  () => props.teamLeaders.length < (props.teamLeadersMeta?.total ?? 0),
);

const teamRankBadgeClass = (rank: number) => {
  if (rank === 1) {
    return "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300";
  }
  if (rank === 2) {
    return "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200";
  }
  if (rank === 3) {
    return "bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300";
  }
  return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
};

// ─── Records ────────────────────────────────────────────────────────────
const playerRecordCards = computed(() => {
  const highs = props.records?.playerHighs;
  if (!highs) return [];
  const list: Array<{
    key: string;
    title: string;
    item: SingleGamePlayerRecord | null;
  }> = [
    { key: "mostPoints", title: "بیشترین امتیاز در یک بازی", item: highs.mostPoints },
    {
      key: "highestEfficiency",
      title: "بیشترین کارایی در یک بازی",
      item: highs.highestEfficiency,
    },
    {
      key: "mostRebounds",
      title: "بیشترین ریباند در یک بازی",
      item: highs.mostRebounds,
    },
    {
      key: "mostAssists",
      title: "بیشترین پاس گل در یک بازی",
      item: highs.mostAssists,
    },
    {
      key: "mostSteals",
      title: "بیشترین توپ‌ربایی در یک بازی",
      item: highs.mostSteals,
    },
    { key: "mostBlocks", title: "بیشترین بلاک در یک بازی", item: highs.mostBlocks },
    {
      key: "mostThreePointers",
      title: "بیشترین پرتاب ۳ امتیازی موفق",
      item: highs.mostThreePointers,
    },
  ];
  return list.filter(
    (
      entry,
    ): entry is { key: string; title: string; item: SingleGamePlayerRecord } =>
      entry.item !== null,
  );
});

const gameRecordCards = computed(() => {
  const highs = props.records?.gameHighs;
  if (!highs) return [];
  const entries: Array<{
    key: string;
    title: string;
    badge: string;
    teamsLabel: string;
    scoreLabel: string;
    gameId: number;
    leagueEditionId: number;
    scheduledDate: string | null;
    league: {
      seriesId: number;
      seriesName: string;
      ageCategory: { id: number; name: string };
      season: { id: number; name: string };
    };
  }> = [];

  if (highs.highestScoringGame) {
    const g = highs.highestScoringGame;
    entries.push({
      key: "highestScoringGame",
      title: "پرگل‌ترین بازی",
      badge: `مجموع ${g.totalPoints} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (highs.closestGame) {
    const g = highs.closestGame;
    entries.push({
      key: "closestGame",
      title: "نزدیک‌ترین بازی",
      badge: `اختلاف ${g.margin} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (highs.largestMarginGame) {
    const g = highs.largestMarginGame;
    entries.push({
      key: "largestMarginGame",
      title: "بیشترین اختلاف امتیاز",
      badge: `اختلاف ${g.margin} امتیاز`,
      teamsLabel: `${g.homeTeam.name} - ${g.awayTeam.name}`,
      scoreLabel: `${g.homeScore} - ${g.awayScore}`,
      gameId: g.gameId,
      leagueEditionId: g.leagueEditionId,
      scheduledDate: g.scheduledDate,
      league: g.league,
    });
  }
  if (highs.mostTeamRebounds) {
    const t = highs.mostTeamRebounds;
    entries.push({
      key: "mostTeamRebounds",
      title: "بیشترین ریباند تیمی در یک بازی",
      badge: `مجموع ${t.value} ریباند`,
      teamsLabel: `${t.team.name} مقابل ${t.opponent.name}`,
      scoreLabel: `${t.teamScore ?? "—"} - ${t.opponentScore ?? "—"}`,
      gameId: t.gameId,
      leagueEditionId: t.leagueEditionId,
      scheduledDate: t.scheduledDate,
      league: t.league,
    });
  }

  return entries;
});
</script>
