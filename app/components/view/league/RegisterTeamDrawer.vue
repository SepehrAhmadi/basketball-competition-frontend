<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
      <DrawerHeader>
        <DrawerTitle>ثبت تیم در لیگ</DrawerTitle>
        <DrawerDescription>
          تیم مورد نظر را جستجو و انتخاب کنید
        </DrawerDescription>
      </DrawerHeader>

      <div class="flex flex-col gap-4 px-4">
        <div class="flex flex-col gap-1">
          <CustomLabel :is-required="true" label="تیم" />
          <Combobox
            v-model="selectedTeamValue"
            dir="rtl"
            @update:model-value="handleTeamSelect"
          >
            <ComboboxAnchor class="w-full border rounded-md" dir="rtl">
              <ComboboxInput
                v-model="searchQuery"
                dir="rtl"
                placeholder="نام تیم را تایپ کنید..."
                class="custom-input-focus text-[13px]"
                :display-value="() => selectedTeam?.team?.name ?? ''"
              />
            </ComboboxAnchor>
            <ComboboxList dir="rtl">
              <ComboboxEmpty dir="rtl">
                <div
                  class="text-gray-600 dark:text-gray-300 text-[13px] translate-y-1"
                >
                  تیمی یافت نشد.
                </div>
              </ComboboxEmpty>
              <ComboboxGroup dir="rtl">
                <ComboboxItem
                  v-for="item in eligibleTeamOptions"
                  :key="item.team.id"
                  :value="item.team.id"
                  :disabled="item.alreadyRegistered"
                  dir="rtl"
                >
                  <div class="flex items-center gap-2">
                    <div
                      class="w-10 h-10 rounded-full border border-gray-300 bg-primary shrink-0"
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
                        class="w-full h-full object-cover rounded-full p-0.5"
                        alt="لوگوی تیم"
                      />
                    </div>
                    <div class="flex flex-col">
                      <span class="font-medium text-[13px]">
                        {{ item.team?.name }}
                      </span>
                      <span
                        class="text-[12px] text-gray-600 dark:text-gray-400"
                      >
                        {{ item.organization?.name }}
                        <template
                          v-if="
                            item.activeRosterCount !== undefined &&
                            item.activeRosterCount !== null
                          "
                        >
                          — {{ item.activeRosterCount }} نفر
                        </template>
                        <template v-if="item.alreadyRegistered">
                          — ثبت شده
                        </template>
                      </span>
                    </div>
                  </div>
                  <ComboboxItemIndicator />
                </ComboboxItem>
              </ComboboxGroup>
            </ComboboxList>
          </Combobox>
        </div>
      </div>

      <DrawerFooter>
        <Button
          :disabled="!selectedTeam || handlerStore.loadingBtn"
          aria-label="ثبت تیم"
          @click="handleRegisterSubmit"
        >
          ثبت
        </Button>
      </DrawerFooter>
    </DrawerContent>
  </Drawer>
</template>

<script setup lang="ts">
import teamLogo from "~/assets/img/icon/team.png";
import {
  Combobox,
  ComboboxAnchor,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
} from "~/components/ui/combobox";
import { useLeagueStore } from "~/store/league";
import { useHandlerStore } from "~/store/handler";

const props = defineProps<{
  open: boolean;
  editionId: number | string | null;
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "registered"): void;
}>();

const leagueStore = useLeagueStore();
const handlerStore = useHandlerStore();
const { eligibleTeams } = storeToRefs(leagueStore);

const searchQuery = ref("");
const selectedTeam = ref<any>(null);
const selectedTeamValue = ref<string | null>(null);
const eligibleTeamOptions = computed(() => eligibleTeams.value ?? []);

let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null;

const resetForm = () => {
  searchQuery.value = "";
  selectedTeam.value = null;
  selectedTeamValue.value = null;
};

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen || props.editionId == null) return;
    resetForm();
    leagueStore.getEligibleTeams(props.editionId, { page: 1, pageSize: 100 });
  },
);

watch(searchQuery, (newVal) => {
  if (!props.open || props.editionId == null) return;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    if (props.editionId == null) return;
    leagueStore.getEligibleTeams(props.editionId, {
      page: 1,
      pageSize: 100,
      search: newVal?.trim() ? newVal.trim() : undefined,
    });
  }, 300);
});

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
});

const handleTeamSelect = (value: any) => {
  if (value == null) {
    selectedTeam.value = null;
    selectedTeamValue.value = null;
    return;
  }

  const found = eligibleTeamOptions.value.find(
    (item: any) => String(item.team?.id) === String(value),
  );
  if (found && !found.alreadyRegistered) {
    selectedTeam.value = found;
    selectedTeamValue.value = String(found.team.id);
  }
};

const handleRegisterSubmit = async () => {
  if (props.editionId == null) return;
  if (!selectedTeam.value) {
    handlerStore.setError("لطفا یک تیم انتخاب کنید");
    return;
  }

  try {
    await leagueStore.registerTeam(props.editionId, {
      teamId: selectedTeam.value.team.id,
    });
    emit("update:open", false);
    resetForm();
    emit("registered");
  } catch {
    // Error toast is already handled by leagueStore.registerTeam
  }
};
</script>
