<template>
  <div class="flex flex-col gap-5 px-3!" aria-hidden="true">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-2">
        <Skeleton class="size-4 rounded-md" />
        <Skeleton class="h-4 w-24 rounded-md" />
      </div>
      <Card
        v-for="n in 3"
        :key="`home-game-skel-${n}`"
        class="w-full shadow-xs! rounded-3xl py-3 gap-0"
      >
        <CardContent class="px-3.5 flex flex-col gap-2.5">
          <div class="flex justify-between">
            <Skeleton class="h-3.5 w-28 rounded-md" />
            <Skeleton class="h-3.5 w-20 rounded-md" />
          </div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Skeleton class="w-7 h-7 rounded-full" />
              <Skeleton class="h-4 w-16 rounded-md" />
            </div>
            <Skeleton class="h-5 w-12 rounded-md" />
            <div class="flex items-center gap-2">
              <Skeleton class="h-4 w-16 rounded-md" />
              <Skeleton class="w-7 h-7 rounded-full" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>

    <div class="grid grid-cols-2 gap-2">
      <Card
        v-for="n in 4"
        :key="`home-leader-skel-${n}`"
        class="w-full shadow-xs! rounded-3xl py-3 gap-0"
      >
        <CardContent class="px-3 flex flex-col gap-2">
          <div class="flex justify-between">
            <Skeleton class="h-3.5 w-16 rounded-md" />
            <Skeleton class="h-4 w-8 rounded-full" />
          </div>
          <div class="flex items-center gap-2">
            <Skeleton class="w-9 h-9 rounded-full shrink-0" />
            <div class="flex flex-col gap-1 flex-1">
              <Skeleton class="h-3.5 w-20 rounded-md" />
              <Skeleton class="h-3 w-14 rounded-md" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
</script>
