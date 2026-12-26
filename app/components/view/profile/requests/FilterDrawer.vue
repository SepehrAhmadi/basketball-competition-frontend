<template>
  <Drawer :open="open" @update:open="emit('update:open', $event)">
    <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
      <div dir="rtl" class="flex flex-col h-full w-full min-w-0">
        <DrawerHeader>
          <DrawerTitle>فیلتر درخواست‌ها</DrawerTitle>
          <DrawerDescription>
            درخواست‌ها را بر اساس معیارهای دلخواه فیلتر کنید
          </DrawerDescription>
        </DrawerHeader>

        <div class="flex-1 overflow-y-auto overflow-x-hidden min-w-0 flex flex-col gap-4 px-4 pb-4">
          <div class="flex flex-col gap-1">
            <CustomLabel label="نوع درخواست" />
            <Select v-model="draft.type" dir="rtl">
              <SelectTrigger class="w-full" aria-label="انتخاب نوع درخواست">
                <SelectValue placeholder="همه درخواست‌ها" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectGroup>
                  <SelectItem value="ALL" class="px-3">همه درخواست‌ها</SelectItem>
                  <SelectItem value="TEAM_INVITE" class="px-3">
                    دعوت عضویت تیم
                  </SelectItem>
                  <SelectItem value="LEAGUE_REGISTRATION" class="px-3">
                    ثبت‌نام لیگ
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <template v-if="mode === 'profile' && hasManagedOrgs">
            <div class="flex flex-col gap-1">
              <CustomLabel label="محدوده درخواست‌ها" />
              <Select v-model="draft.scope" dir="rtl">
                <SelectTrigger class="w-full" aria-label="انتخاب محدوده">
                  <SelectValue placeholder="همه" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem value="ALL" class="px-3">
                      همه (خودم و سازمان‌ها)
                    </SelectItem>
                    <SelectItem value="MINE" class="px-3">
                      فقط درخواست‌های خودم
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div v-if="draft.scope === 'ALL'" class="flex flex-col gap-1">
              <CustomLabel label="سازمان" />
              <Select v-model="draft.organizationId" dir="rtl">
                <SelectTrigger class="w-full" aria-label="انتخاب سازمان">
                  <SelectValue placeholder="همه سازمان‌ها" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectGroup>
                    <SelectItem value="all" class="px-3">
                      همه سازمان‌ها
                    </SelectItem>
                    <SelectItem
                      v-for="org in managedOrganizations"
                      :key="org.id"
                      :value="String(org.id)"
                      class="px-3"
                    >
                      {{ org.name }}
                    </SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </template>

          <div v-if="showTeamSelect" class="flex flex-col gap-1">
            <CustomLabel label="تیم" />
            <Select v-model="draft.teamId" dir="rtl">
              <SelectTrigger class="w-full" aria-label="انتخاب تیم">
                <SelectValue placeholder="همه تیم‌ها" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectGroup>
                  <SelectItem value="all" class="px-3">همه تیم‌ها</SelectItem>
                  <SelectItem
                    v-for="team in visibleTeams"
                    :key="team.id"
                    :value="String(team.id)"
                    class="px-3"
                  >
                    {{ team.name }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div v-if="draft.type === 'LEAGUE_REGISTRATION'" class="flex flex-col gap-1">
            <CustomLabel label="فصل" />
            <Select v-model="draft.seasonId" dir="rtl">
              <SelectTrigger class="w-full" aria-label="انتخاب فصل">
                <SelectValue placeholder="همه فصل‌ها" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectGroup>
                  <SelectItem value="all" class="px-3">همه فصل‌ها</SelectItem>
                  <SelectItem
                    v-for="season in seasons"
                    :key="season.id"
                    :value="String(season.id)"
                    class="px-3"
                  >
                    {{ season.name }}
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div v-if="draft.type !== 'LEAGUE_REGISTRATION'" class="flex flex-col gap-1">
            <CustomLabel label="نقش" />
            <Select v-model="draft.role" dir="rtl">
              <SelectTrigger class="w-full" aria-label="انتخاب نقش">
                <SelectValue placeholder="همه نقش‌ها" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectGroup>
                  <SelectItem value="all" class="px-3">همه نقش‌ها</SelectItem>
                  <SelectItem value="PLAYER" class="px-3">بازیکن</SelectItem>
                  <SelectItem value="COACH" class="px-3">مربی</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div class="flex flex-col gap-1">
            <CustomLabel label="وضعیت" />
            <Select v-model="draft.status" dir="rtl">
              <SelectTrigger class="w-full" aria-label="انتخاب وضعیت">
                <SelectValue placeholder="همه وضعیت‌ها" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectGroup>
                  <SelectItem value="all" class="px-3">همه وضعیت‌ها</SelectItem>
                  <SelectItem value="PENDING" class="px-3">
                    در انتظار بررسی
                  </SelectItem>
                  <SelectItem value="ACCEPTED" class="px-3">
                    پذیرفته‌شده / تاییدشده
                  </SelectItem>
                  <SelectItem value="REJECTED" class="px-3">ردشده</SelectItem>
                  <SelectItem value="CANCELED" class="px-3">لغوشده</SelectItem>
                  <SelectItem value="EXPIRED" class="px-3">
                    منقضی‌شده
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div class="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 min-w-0">
            <div class="flex flex-col gap-1 min-w-0">
              <CustomLabel label="از تاریخ" />
              <date-picker
                v-model="draft.fromDate"
                simple
                clearable
                id="req-filter-fromDate"
                format="jYYYY/jMM/jDD"
                display-format="jYYYY/jMM/jDD"
                placeholder="انتخاب تاریخ"
                class="default-scroll w-full min-w-0 tw:text-gray-300! tw:text-[11px]! tw:text-center!"
                color="#1d202e"
              />
            </div>
            <div class="flex flex-col gap-1 min-w-0">
              <CustomLabel label="تا تاریخ" />
              <date-picker
                v-model="draft.toDate"
                simple
                clearable
                id="req-filter-toDate"
                format="jYYYY/jMM/jDD"
                display-format="jYYYY/jMM/jDD"
                placeholder="انتخاب تاریخ"
                class="default-scroll w-full min-w-0 tw:text-gray-300! tw:text-[11px]! tw:text-center!"
                color="#1d202e"
              />
            </div>
          </div>
        </div>

        <DrawerFooter>
          <Button class="dark:text-gray-300" @click="applyFilters">
            اعمال فیلتر
          </Button>
          <Button variant="outline" @click="clearFilters">حذف فیلترها</Button>
        </DrawerFooter>
      </div>
    </DrawerContent>
  </Drawer>
</template>

<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "~/components/ui/select";
import type {
  MembershipRequestStatus,
  SentRequestType,
} from "~/store/request/state";

export interface RequestFilterValue {
  type: SentRequestType;
  scope: "ALL" | "MINE";
  organizationId: number | null;
  teamId: number | null;
  seasonId: number | null;
  role: "COACH" | "PLAYER" | null;
  status: MembershipRequestStatus | null;
  fromDate: string;
  toDate: string;
}

const props = defineProps<{
  open: boolean;
  mode: "profile" | "organization";
  modelValue: RequestFilterValue;
  managedOrganizations?: { id: number; name: string }[];
  teams?: { id: number; name: string; organizationId?: number }[];
  seasons?: { id: number; name: string }[];
}>();

const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "update:modelValue", value: RequestFilterValue): void;
  (e: "organization-change", orgId: number | null): void;
}>();

const draft = reactive({
  type: "ALL" as SentRequestType,
  scope: "ALL" as "ALL" | "MINE",
  organizationId: "all",
  teamId: "all",
  seasonId: "all",
  role: "all",
  status: "all",
  fromDate: "",
  toDate: "",
});

const hasManagedOrgs = computed(
  () => (props.managedOrganizations?.length ?? 0) > 0,
);

const visibleTeams = computed(() => {
  const list = props.teams ?? [];
  if (props.mode === "organization") return list;
  if (draft.organizationId === "all") return list;
  const orgId = Number(draft.organizationId);
  return list.filter(
    (t) => t.organizationId === undefined || Number(t.organizationId) === orgId,
  );
});

const showTeamSelect = computed(() => {
  if (props.mode === "organization") return true;
  return (
    draft.scope === "ALL" &&
    draft.organizationId !== "all" &&
    visibleTeams.value.length > 0
  );
});

const syncFromModel = (val: RequestFilterValue) => {
  draft.type = val.type ?? "ALL";
  draft.scope = val.scope;
  draft.organizationId =
    val.organizationId !== null ? String(val.organizationId) : "all";
  draft.teamId = val.teamId !== null ? String(val.teamId) : "all";
  draft.seasonId = val.seasonId !== null ? String(val.seasonId) : "all";
  draft.role = val.role ?? "all";
  draft.status = val.status ?? "all";
  draft.fromDate = val.fromDate ?? "";
  draft.toDate = val.toDate ?? "";
};

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      syncFromModel(props.modelValue);
    }
  },
);

watch(
  () => draft.type,
  (nextType) => {
    if (nextType === "LEAGUE_REGISTRATION") {
      draft.role = "all";
    } else {
      draft.seasonId = "all";
    }
  },
);

watch(
  () => draft.scope,
  (nextScope) => {
    if (nextScope === "MINE") {
      draft.organizationId = "all";
      draft.teamId = "all";
    }
  },
);

watch(
  () => draft.organizationId,
  (nextOrg) => {
    draft.teamId = "all";
    if (props.mode === "profile") {
      emit("organization-change", nextOrg === "all" ? null : Number(nextOrg));
    }
  },
);

const applyFilters = () => {
  emit("update:modelValue", {
    type: draft.type,
    scope: draft.scope,
    organizationId:
      draft.organizationId !== "all" ? Number(draft.organizationId) : null,
    teamId: draft.teamId !== "all" ? Number(draft.teamId) : null,
    seasonId:
      draft.type === "LEAGUE_REGISTRATION" && draft.seasonId !== "all"
        ? Number(draft.seasonId)
        : null,
    role:
      draft.type !== "LEAGUE_REGISTRATION" && draft.role !== "all"
        ? (draft.role as "COACH" | "PLAYER")
        : null,
    status:
      draft.status !== "all"
        ? (draft.status as MembershipRequestStatus)
        : null,
    fromDate: draft.fromDate || "",
    toDate: draft.toDate || "",
  });
  emit("update:open", false);
};

const clearFilters = () => {
  const empty: RequestFilterValue = {
    type: "ALL",
    scope: "ALL",
    organizationId: null,
    teamId: null,
    seasonId: null,
    role: null,
    status: null,
    fromDate: "",
    toDate: "",
  };
  syncFromModel(empty);
  emit("update:modelValue", empty);
  emit("update:open", false);
};
</script>
