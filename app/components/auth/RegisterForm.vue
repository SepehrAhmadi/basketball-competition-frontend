<script setup lang="ts">
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";
import { useBaseStore } from "~/store/base";

const authStore = useAuthStore();
const handlerStore = useHandlerStore();
const baseStore = useBaseStore();
const { roles: rolesList } = storeToRefs(baseStore);

const emit = defineEmits<{ (e: "switch"): void }>();

const showPassword = ref(false);

const fullName = ref("");
const phone = ref("");
const email = ref("");
const nationalId = ref("");
const password = ref("");
const roles = ref([]);

const submit = async () => {
    if (authStore.loading) return;
    const selectedRoles = roles.value.map((role: any) => role.value);
    const trimmedNationalId = nationalId.value.trim();

    if (
        !fullName.value.trim() ||
        !phone.value.trim() ||
        !email.value.trim() ||
        !trimmedNationalId ||
        !password.value ||
        !selectedRoles.length
    ) {
        handlerStore.setError("لطفاً تمام فیلدها را وارد کنید");
        return;
    }

    if (!/^\d{10}$/.test(trimmedNationalId)) {
        handlerStore.setError("کد ملی باید دقیقاً ۱۰ رقم عددی باشد");
        return;
    }

    try {
        await authStore.register({
            fullName: fullName.value.trim(),
            phone: phone.value.trim(),
            email: email.value.trim(),
            nationalId: trimmedNationalId,
            password: password.value,
            roles: selectedRoles,
        });
        emit("switch");
    } catch {
        // error toast already handled in auth store
    }
};

onMounted(() => {
    baseStore.getRoles();
});
</script>

<template>
    <Card class="w-full shadow-xs! rounded-4xl">
        <CardHeader class="flex flex-col gap-2 justify-center items-center">
            <CardTitle class="text-lg font-bold">ثبت‌نام</CardTitle>
            <CardDescription>یک حساب کاربری جدید بسازید</CardDescription>
        </CardHeader>

        <CardContent class="flex flex-col gap-4">
            <!-- full name -->
            <div class="flex flex-col gap-1">
                <CustomLabel label="نام و نام خانوادگی" :is-required="true" />
                <Input
                    v-model="fullName"
                    class="custom-input-focus"
                    id="register-fullname"
                    type="text"
                />
            </div>

            <!-- phone   -->
            <div class="flex flex-col gap-1">
                <CustomLabel label="شماره موبایل" :is-required="true" />
                <Input
                    v-model="phone"
                    class="custom-input-focus"
                    id="register-phone"
                    type="tel"
                    inputmode="tel"
                />
            </div>

            <!-- email   -->
            <div class="flex flex-col gap-1">
                <CustomLabel label="ایمیل" :is-required="true" />
                <Input
                    v-model="email"
                    class="custom-input-focus"
                    id="register-email"
                    type="email"
                    inputmode="email"
                />
            </div>

            <!-- nationalId -->
            <div class="flex flex-col gap-1">
                <CustomLabel label="کد ملی" :is-required="true" />
                <Input
                    v-model="nationalId"
                    class="custom-input-focus"
                    id="register-nationalId"
                    type="text"
                    inputmode="numeric"
                    maxlength="10"
                />
            </div>

            <!-- password -->
            <div class="flex flex-col gap-1">
                <CustomLabel label="رمز عبور" :is-required="true" />
                <div class="relative">
                    <Input
                        v-model="password"
                        class="custom-input-focus pe-9"
                        id="register-password"
                        :type="showPassword ? 'text' : 'password'"
                    />
                    <button
                        type="button"
                        class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
                        :aria-label="
                            showPassword
                                ? 'مخفی کردن رمز عبور'
                                : 'نمایش رمز عبور'
                        "
                        @click="showPassword = !showPassword"
                    >
                        <icon-view-off v-if="showPassword" class="size-4" />
                        <icon-view v-else class="size-4" />
                    </button>
                </div>
            </div>

            <!-- roles -->
            <div class="flex flex-col gap-1">
                <CustomLabel label="نقش ها"/>
                <Combobox
                    v-model="roles"
                    multiple
                    by="label"
                    for="register-roles"
                    class="rtl"
                    dir="rtl"
                >
                    <ComboboxAnchor as-child class="rtl">
                        <ComboboxTrigger as-child>
                            <Button
                                variant="outline"
                                class="w-full! justify-between"
                            >
                                <span
                                    v-if="roles.length > 0"
                                    class="truncate text-gray-700 text-[12px]"
                                >
                                    {{
                                        roles
                                            .map((role: any) => role.label)
                                            .join(", ")
                                    }}
                                </span>
                                <span
                                    v-if="roles.length <= 0"
                                    class="truncate text-gray-700 text-[10px]"
                                >
                                    انتخاب نقش
                                </span>
                                <ChevronsUpDownIcon class="opacity-50" />
                            </Button>
                        </ComboboxTrigger>
                    </ComboboxAnchor>
                    <ComboboxList class="w-full" align="start">
                        <ComboboxInput dir="rtl" placeholder="جستجو نقش" />
                        <ComboboxEmpty dir="rtl">نقشی یافت نشد.</ComboboxEmpty>
                        <ComboboxGroup dir="rtl">
                            <ComboboxItem
                                v-for="role in rolesList"
                                :key="role.value"
                                :value="role"
                            >
                                <div
                                    class="border-input data-[selected=true]:border-primary data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground pointer-events-none size-4 shrink-0 rounded-lg border transition-all select-none *:[svg]:opacity-0 data-[selected=true]:*:[svg]:opacity-100"
                                    :data-selected="
                                        roles.some(
                                            (f: any) => f.value === role.value,
                                        )
                                    "
                                >
                                    <icon-check class="size-3.5 text-white" />
                                </div>
                                {{ role.label }}
                            </ComboboxItem>
                        </ComboboxGroup>
                    </ComboboxList>
                </Combobox>
            </div>
        </CardContent>

        <CardFooter class="flex flex-col gap-3 justify-center items-center">
            <Button
                @click="submit"
                :disabled="authStore.loading"
                class="w-full flex justify-center items-center gap-2"
            >
                <Spinner v-if="authStore.loading" />
                <template v-else>
                    <div class="dark:text-gray-200">ثبت‌نام</div>
                    <icon-user-add class="size-5 dark:text-gray-200" />
                </template>
            </Button>
            <div class="w-full text-xs flex gap-2 justify-center items-center">
                <span> قبلاً حساب دارید؟ </span>
                <Button
                    variant="link"
                    @click="$emit('switch')"
                    class="text-primary font-bold px-0 dark:text-slate-400"
                >
                    ورود
                </Button>
            </div>
        </CardFooter>
    </Card>
</template>
