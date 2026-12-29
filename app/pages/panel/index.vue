<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useUserStore } from "~/store/user";

definePageMeta({
  layout: "panel",
  middleware: ["auth"],
});

const userStore = useUserStore();
</script>

<template>
  <Card class="card-decor rounded-4xl shadow-xs!">
    <CardContent class="flex flex-col gap-4 p-6">
      <div class="flex flex-col gap-1.5">
        <h2 class="text-base font-bold text-foreground sm:text-lg">
          داشبورد پنل کاربری
        </h2>
        <p
          v-if="userStore.userProfile?.fullName"
          class="text-xs font-medium text-foreground/80"
        >
          خوش آمدید، {{ userStore.userProfile.fullName }}
        </p>
        <p class="max-w-2xl text-xs leading-6 text-muted-foreground">
          خلاصه آمار، وضعیت فعالیت‌ها و دسترسی‌های سریع در مراحل بعدی به این
          صفحه اضافه می‌شود.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full text-xs"
        >
          <NuxtLink to="/profile/games">بازی‌های من</NuxtLink>
        </Button>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full text-xs"
        >
          <NuxtLink to="/profile/requests">درخواست‌ها</NuxtLink>
        </Button>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full text-xs"
        >
          <NuxtLink to="/profile/info">اطلاعات شخصی</NuxtLink>
        </Button>
        <Button
          as-child
          variant="outline"
          size="sm"
          class="rounded-full text-xs"
        >
          <NuxtLink to="/panel/organizer/settings">
            تنظیمات برگزارکننده
          </NuxtLink>
        </Button>
      </div>
    </CardContent>
  </Card>
</template>
