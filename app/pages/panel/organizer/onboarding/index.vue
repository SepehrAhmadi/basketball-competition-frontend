<script setup lang="ts">
import { onMounted } from "vue";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import OrganizerForm from "~/components/view/organizer/OrganizerForm.vue";
import { useDropdownStore } from "~/store/dropdown";
import { useOrganizerWorkspaceStore } from "~/store/organizer/workspace";
import { MAX_OWNED_ORGANIZERS } from "~/store/organizer/workspace/state";

definePageMeta({
  layout: "panel",
  middleware: ["auth", "organizer"],
});

const dropdownStore = useDropdownStore();
const workspaceStore = useOrganizerWorkspaceStore();

const handleCreate = async (formData: FormData) => {
  const created = await workspaceStore.createOrganizer(formData);
  if (created) {
    await navigateTo("/panel/organizer/settings");
  }
};

onMounted(() => {
  void Promise.all([
    dropdownStore.fetchOrganizerMetaDropdowns(),
    workspaceStore.fetchMyWorkspaces(),
  ]);
});
</script>

<template>
  <div class="flex flex-col gap-5">
    <Card class="card-decor rounded-4xl shadow-xs!">
      <CardContent class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div class="flex flex-col gap-1.5">
          <h2 class="text-base font-bold text-foreground sm:text-lg">
            راه‌اندازی برگزارکننده جدید
          </h2>
          <p class="max-w-2xl text-xs leading-6 text-muted-foreground">
            پس از ساخت برگزارکننده، ۴ نقش پایه (مدیر لیگ، مسئول ثبت‌نام،
            آمارگیر زنده و ناظر) به‌صورت خودکار ایجاد می‌شوند و می‌توانید آن‌ها
            را ویرایش یا نقش‌های جدید تعریف کنید.
          </p>
        </div>

        <Badge
          variant="secondary"
          class="w-fit shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold"
        >
          {{ workspaceStore.ownedCount }} / {{ MAX_OWNED_ORGANIZERS }} برگزارکننده
        </Badge>
      </CardContent>
    </Card>

    <Card
      v-if="!workspaceStore.canCreateMore"
      class="rounded-4xl border-amber-300/70 bg-card shadow-xs! dark:border-amber-800/60"
    >
      <CardContent class="flex flex-col items-start gap-3 p-6">
        <div class="flex items-center gap-2 text-amber-700 dark:text-amber-300">
          <icon-lock class="size-5 shrink-0" aria-hidden="true" />
          <h3 class="text-sm font-bold">
            سقف مجاز ساخت برگزارکننده تکمیل شده است
          </h3>
        </div>
        <p class="text-xs leading-6 text-muted-foreground">
          هر حساب کاربری می‌تواند مالک حداکثر {{ MAX_OWNED_ORGANIZERS }} برگزارکننده
          باشد. برای مدیریت برگزارکننده‌های فعلی به بخش تنظیمات بروید.
        </p>
        <Button
          as-child
          size="sm"
          class="rounded-full bg-primary px-5 text-xs font-semibold text-white hover:bg-primary/90"
        >
          <NuxtLink to="/panel/organizer/settings">
            رفتن به تنظیمات برگزارکننده
          </NuxtLink>
        </Button>
      </CardContent>
    </Card>

    <OrganizerForm
      v-else
      mode="create"
      :submitting="workspaceStore.submitting"
      submit-label="ایجاد برگزارکننده"
      @submit="handleCreate"
    />
  </div>
</template>
