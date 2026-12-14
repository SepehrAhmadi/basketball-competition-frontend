<template>
  <div class="mt-2">
    <!-- Skeleton content: shown while player profile is loading -->
    <Card
      v-if="isPlayerLoading"
      class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1"
      aria-hidden="true"
    >
      <CardContent class="px-3">
        <div class="flex justify-start items-center gap-1">
          <div class="w-full flex justify-start items-center gap-2">
            <Skeleton class="w-15 h-15 rounded-full mb-2 shrink-0" />
            <div
              class="shrink w-full flex-1 flex justify-between items-center gap-4"
            >
              <Skeleton class="h-5.25 w-24 rounded-md" />
              <Skeleton class="h-5.25 w-18 rounded-md" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
    <!-- Real content: shown after player profile is loaded -->
    <Card v-else class="w-full shadow-xs! rounded-4xl gap-4 py-3 px-1">
      <CardContent class="px-3">
        <div class="flex justify-start items-center gap-1">
          <div class="w-full flex justify-start items-center gap-2">
            <div
              class="w-15 h-15 bg-primary rounded-full border border-gray-300"
            >
              <img
                :src="ball"
                alt="avatar"
                class="object-cover w-full h-full rounded-full p-1.5"
              />
            </div>
            <div
              class="shrink w-full flex-1 flex justify-between items-center gap-4"
            >
              <div class="text-[12px] font-semibold">اطلاعات بازیکن</div>
              <button
                type="button"
                class="flex items-center gap-1 text-[12px] font-semibold text-primary dark:text-gray-300"
                @click="openDrawer"
              >
                <div>مشاهده</div>
                <icon-arrow-left class="text-[17px]" />
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Drawer v-model:open="open">
      <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
        <DrawerHeader>
          <DrawerTitle>اطلاعات بازیکن</DrawerTitle>
          <DrawerDescription>قد و پست بازی خود را انتخاب کنید</DrawerDescription>
        </DrawerHeader>

        <div class="flex flex-col gap-4 px-4">
          <div class="flex flex-col gap-1">
            <CustomLabel label="قد" />
            <Input
              id="player-height"
              v-model.number="height"
              type="number"
              inputmode="numeric"
              placeholder="قد بازیکن"
              aria-label="قد بازیکن"
            />
          </div>

          <div class="flex flex-col gap-1">
            <CustomLabel label="پست بازی" />
            <Combobox
              v-model="selectedPositions"
              multiple
              by="label"
              for="player-positions"
              class="rtl"
              dir="rtl"
            >
              <ComboboxAnchor as-child class="rtl">
                <ComboboxTrigger as-child>
                  <Button
                    type="button"
                    variant="outline"
                    class="w-full! justify-between"
                    aria-label="پست بازی"
                  >
                    <span
                      v-if="selectedPositions.length > 0"
                      class="truncate text-gray-700 dark:text-gray-200 text-[12px]"
                      dir="ltr"
                    >
                      {{
                        selectedPositions
                          .map((pos) => pos.label)
                          .join(", ")
                      }}
                    </span>
                    <span
                      v-else
                      class="truncate text-gray-500 dark:text-gray-400 text-[10px]"
                    >
                      انتخاب پست بازی (اختیاری)
                    </span>
                    <icon-arrow-down class="opacity-50" />
                  </Button>
                </ComboboxTrigger>
              </ComboboxAnchor>
              <ComboboxList class="w-full z-60" align="start">
                <ComboboxInput dir="ltr" placeholder="جستجو پست" />
                <ComboboxEmpty dir="rtl">پستی یافت نشد.</ComboboxEmpty>
                <ComboboxGroup dir="ltr">
                  <ComboboxItem
                    v-for="pos in playerPositionList"
                    :key="pos.value"
                    :value="pos"
                  >
                    <div
                      class="border-input data-[selected=true]:border-primary data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground pointer-events-none size-4 shrink-0 rounded-lg border transition-all select-none *:[svg]:opacity-0 data-[selected=true]:*:[svg]:opacity-100"
                      :data-selected="
                        selectedPositions.some(
                          (item) => item.value === pos.value,
                        )
                      "
                    >
                      <icon-check class="size-3.5 text-white" />
                    </div>
                    {{ pos.label }}
                  </ComboboxItem>
                </ComboboxGroup>
              </ComboboxList>
            </Combobox>
          </div>
        </div>

        <DrawerFooter>
          <Button
            class="dark:text-gray-300"
            :disabled="isHeightInvalid || handlerStore.loadingBtn"
            @click="save"
          >
            <Spinner v-if="handlerStore.loadingBtn" />
            <span v-else>ثبت</span>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  </div>
</template>

<script setup lang="ts">
import ball from "../../../assets/img/icon/ball.png";
import { Skeleton } from "~/components/ui/skeleton";
import { usePeopleStore } from "~/store/people";
import { useHandlerStore } from "~/store/handler";
import { useBaseStore } from "~/store/base";

type PositionOption = { value: string; label: string };

const peopleStore = usePeopleStore();
const handlerStore = useHandlerStore();
const baseStore = useBaseStore();
const { playerPositions: playerPositionList } = storeToRefs(baseStore);
const { playerProfile, loading: peopleLoading } = storeToRefs(peopleStore);
const isPlayerLoading = computed(
  () => peopleLoading.value && !playerProfile.value,
);

const open = ref(false);
const height = ref<number | undefined>(undefined);
const selectedPositions = ref<PositionOption[]>([]);

const isHeightInvalid = computed(
  () =>
    height.value === undefined ||
    height.value === null ||
    (height.value as unknown) === "" ||
    Number.isNaN(Number(height.value)) ||
    Number(height.value) <= 0,
);

const syncPositionsFromProfile = (profile: any) => {
  const profilePositions: string[] = profile?.positions ?? [];
  const available: PositionOption[] = playerPositionList.value ?? [];
  selectedPositions.value = profilePositions.map(
    (posValue: string) =>
      available.find((item) => item.value === posValue) ?? {
        value: posValue,
        label: posValue,
      },
  );
};

const openDrawer = () => {
  open.value = true;
  if (!playerPositionList.value.length) {
    baseStore.getPlayerPositions();
  }
  peopleStore.getPlayerMe();
};

watch(playerProfile, (newValue) => {
  if (newValue) {
    height.value = newValue.height ?? undefined;
    syncPositionsFromProfile(newValue);
  }
});

watch(playerPositionList, () => {
  if (playerProfile.value) {
    syncPositionsFromProfile(playerProfile.value);
  }
});

onMounted(() => {
  baseStore.getPlayerPositions();
  if (!playerProfile.value) return;
  peopleStore.getPlayerMe();
});

const save = () => {
  if (isHeightInvalid.value) return;

  peopleStore
    .updatePlayerMe({
      height: Number(height.value),
      positions: selectedPositions.value.map((pos) => pos.value),
    })
    .then(() => {
      open.value = false;
    });
};
</script>
