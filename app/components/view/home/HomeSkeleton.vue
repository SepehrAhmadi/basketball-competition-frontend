<template>
  <div class="flex flex-col gap-5" aria-hidden="true">
    <!-- 1. Live Games Slider Section -->
    <section class="px-3!">
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-2 rounded-full shrink-0" />
          <Skeleton class="h-3.5 w-24 rounded-md" />
        </div>
        <Skeleton class="h-3 w-14 rounded-md" />
      </div>
      <ViewScheduleGameCardSkeleton />
    </section>

    <!-- 2. Upcoming Minimal Games Section -->
    <section class="px-3!">
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-28 rounded-md" />
        </div>
        <Skeleton class="h-3 w-14 rounded-md" />
      </div>
      <div class="flex flex-col gap-2">
        <Card
          v-for="n in 3"
          :key="`home-up-skel-${n}`"
          class="w-full shadow-xs! rounded-3xl py-3 gap-0"
        >
          <CardContent class="px-3.5 flex flex-col gap-2.5">
            <div class="flex justify-between items-center gap-2">
              <div class="flex items-center gap-1.5">
                <Skeleton class="h-3.5 w-24 rounded-md" />
                <Skeleton class="h-3.5 w-10 rounded-full" />
              </div>
              <Skeleton class="h-3 w-20 rounded-md" />
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1">
                <Skeleton class="w-7 h-7 rounded-full shrink-0" />
                <Skeleton class="h-3.5 w-16 rounded-md" />
              </div>
              <Skeleton class="h-5 w-10 rounded-md shrink-0" />
              <div class="flex items-center justify-end gap-2 flex-1">
                <Skeleton class="h-3.5 w-16 rounded-md" />
                <Skeleton class="w-7 h-7 rounded-full shrink-0" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>

    <!-- 3. Recent Results Minimal Games Section -->
    <section class="px-3!">
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-24 rounded-md" />
        </div>
        <Skeleton class="h-3 w-14 rounded-md" />
      </div>
      <div class="flex flex-col gap-2">
        <Card
          v-for="n in 3"
          :key="`home-res-skel-${n}`"
          class="w-full shadow-xs! rounded-3xl py-3 gap-0"
        >
          <CardContent class="px-3.5 flex flex-col gap-2.5">
            <div class="flex justify-between items-center gap-2">
              <div class="flex items-center gap-1.5">
                <Skeleton class="h-3.5 w-24 rounded-md" />
                <Skeleton class="h-3.5 w-10 rounded-full" />
              </div>
              <Skeleton class="h-3 w-20 rounded-md" />
            </div>
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-1">
                <Skeleton class="w-7 h-7 rounded-full shrink-0" />
                <Skeleton class="h-3.5 w-16 rounded-md" />
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <Skeleton class="w-7.5 h-6 rounded-md" />
                <Skeleton class="w-7.5 h-6 rounded-md" />
              </div>
              <div class="flex items-center justify-end gap-2 flex-1">
                <Skeleton class="h-3.5 w-16 rounded-md" />
                <Skeleton class="w-7 h-7 rounded-full shrink-0" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>

    <!-- 4. Season Top Leaders Section -->
    <section class="px-3!">
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-24 rounded-md" />
          <Skeleton class="h-4 w-14 rounded-full" />
        </div>
        <Skeleton class="h-3 w-14 rounded-md" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <Card
          v-for="n in 4"
          :key="`home-leader-skel-${n}`"
          class="w-full shadow-xs! rounded-3xl py-3 gap-0"
        >
          <CardContent class="px-3 flex flex-col gap-2">
            <div class="flex justify-between items-center">
              <Skeleton class="h-3 w-16 rounded-md" />
              <Skeleton class="h-5 w-9 rounded-full" />
            </div>
            <div class="flex items-center gap-2">
              <Skeleton class="w-9 h-9 rounded-full shrink-0" />
              <div class="flex flex-col gap-1 flex-1">
                <Skeleton class="h-3.5 w-20 rounded-md" />
                <Skeleton class="h-2.5 w-14 rounded-md" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>

    <!-- 5. Featured Organizations Section -->
    <section class="px-3!">
      <div class="flex justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2">
          <Skeleton class="size-3.75 rounded-md" />
          <Skeleton class="h-3.5 w-28 rounded-md" />
        </div>
        <Skeleton class="h-3 w-16 rounded-md" />
      </div>
      <div class="grid grid-cols-2 gap-2">
        <Card
          v-for="n in 2"
          :key="`home-org-skel-${n}`"
          class="w-full shadow-xs! rounded-3xl py-3 gap-0"
        >
          <CardContent class="px-3 flex flex-col items-center gap-2">
            <Skeleton class="w-12 h-12 rounded-full" />
            <Skeleton class="h-3.5 w-24 rounded-md" />
            <Skeleton class="h-3 w-16 rounded-md" />
          </CardContent>
        </Card>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
</script>
