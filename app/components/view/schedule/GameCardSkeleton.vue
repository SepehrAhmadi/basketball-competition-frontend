<template>
  <Card class="w-full shadow-xs! rounded-4xl gap-3 py-4" aria-hidden="true">
    <CardContent class="px-4 flex flex-col gap-3">
      <div class="flex justify-between items-center gap-2">
        <div class="flex items-center gap-1">
          <Skeleton class="h-4.5 w-32 rounded-full" />
          <Skeleton class="h-4 w-12 rounded-full" />
        </div>
        <Skeleton class="h-4.5 w-16 rounded-full shrink-0" />
      </div>

      <div class="flex items-center justify-between gap-2">
        <div class="flex flex-col items-center gap-1.5 min-w-0 flex-1">
          <Skeleton class="w-9 h-9 rounded-full shrink-0" />
          <Skeleton class="h-3.5 w-16 rounded-md" />
          <Skeleton class="h-2.5 w-12 rounded-md" />
        </div>

        <div class="flex flex-col items-center gap-1.5 shrink-0 min-w-[80px]">
          <div class="flex items-center gap-1">
            <Skeleton class="w-10 h-7.5 rounded-lg" />
            <Skeleton class="w-10 h-7.5 rounded-lg" />
          </div>
          <Skeleton class="h-2.5 w-14 rounded-md" />
        </div>

        <div class="flex flex-col items-center gap-1.5 min-w-0 flex-1">
          <Skeleton class="w-9 h-9 rounded-full shrink-0" />
          <Skeleton class="h-3.5 w-16 rounded-md" />
          <Skeleton class="h-2.5 w-12 rounded-md" />
        </div>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { Skeleton } from "~/components/ui/skeleton";
</script>
