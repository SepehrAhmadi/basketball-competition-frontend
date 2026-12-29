<script setup lang="ts">
import { REGEXP_ONLY_DIGITS } from "vue-input-otp";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "~/components/ui/input-otp";
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";
import { useDropdownStore } from "~/store/dropdown";

const authStore = useAuthStore();
const handlerStore = useHandlerStore();
const dropdownStore = useDropdownStore();
const { roles: rolesList } = storeToRefs(dropdownStore);

const emit = defineEmits<{ (e: "switch"): void }>();

const step = ref<1 | 2 | 3>(1);
const otpCode = ref("");
const otpVerificationToken = ref("");
const countdown = ref(0);
let countdownTimer: ReturnType<typeof setInterval> | null = null;

const showPassword = ref(false);

const fullName = ref("");
const phone = ref("");
const email = ref("");
const nationalId = ref("");
const password = ref("");
const roles = ref<any[]>([]);

const stopCountdown = () => {
    if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }
};

const startCountdown = (seconds: number) => {
    stopCountdown();
    countdown.value = Math.max(0, Math.floor(seconds));
    if (countdown.value <= 0) return;
    countdownTimer = setInterval(() => {
        if (countdown.value <= 1) {
            countdown.value = 0;
            stopCountdown();
            return;
        }
        countdown.value -= 1;
    }, 1000);
};

onBeforeUnmount(() => {
    stopCountdown();
});

const formattedCountdown = computed(() => {
    const mins = Math.floor(countdown.value / 60);
    const secs = countdown.value % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
});

const requestRegisterOtp = async () => {
    if (authStore.loading) return;
    const trimmedPhone = phone.value.trim();
    if (!trimmedPhone) {
        handlerStore.setError("لطفاً شماره موبایل خود را وارد کنید");
        return;
    }

    const res = await authStore.requestOtp({
        phone: trimmedPhone,
        purpose: "REGISTER",
    });
    if (res.ok) {
        step.value = 2;
        otpCode.value = "";
        startCountdown(res.resendAvailableInSeconds);
    }
};

const verifyRegisterOtp = async () => {
    if (authStore.loading) return;
    if (!otpCode.value.trim()) {
        handlerStore.setError("لطفاً کد تایید ۶ رقمی را وارد کنید");
        return;
    }

    const res = await authStore.verifyOtp({
        phone: phone.value.trim(),
        purpose: "REGISTER",
        code: otpCode.value.trim(),
    });
    if (res.ok) {
        otpVerificationToken.value = res.otpVerificationToken;
        stopCountdown();
        countdown.value = 0;
        step.value = 3;
    }
};

const resetPhoneStep = () => {
    stopCountdown();
    countdown.value = 0;
    otpCode.value = "";
    otpVerificationToken.value = "";
    step.value = 1;
};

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

    if (!otpVerificationToken.value) {
        handlerStore.setError("تایید شماره موبایل الزامی است");
        resetPhoneStep();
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
            otpVerificationToken: otpVerificationToken.value,
        });
        emit("switch");
    } catch (err: any) {
        const message = String(err?.response?.data?.message ?? "");
        if (message.includes("توکن تایید شماره موبایل")) {
            resetPhoneStep();
        }
    }
};

onMounted(() => {
    dropdownStore.getRoles();
});
</script>

<template>
    <Card class="w-full shadow-xs! rounded-4xl">
        <CardHeader class="flex flex-col gap-2 justify-center items-center">
            <CardTitle class="text-lg font-bold">ثبت‌نام</CardTitle>
            <CardDescription>
                {{
                    step === 1
                        ? "مرحله ۱ از ۳: تایید شماره موبایل"
                        : step === 2
                          ? "مرحله ۲ از ۳: کد تایید ارسال‌شده را وارد کنید"
                          : "مرحله ۳ از ۳: اطلاعات حساب کاربری خود را تکمیل کنید"
                }}
            </CardDescription>
        </CardHeader>

        <CardContent class="flex flex-col gap-4">
            <!-- Step 1: Phone -->
            <template v-if="step === 1">
                <div class="flex flex-col gap-1">
                    <CustomLabel label="شماره موبایل" :is-required="true" />
                    <Input
                        v-model="phone"
                        class="custom-input-focus text-left placeholder:text-muted-foreground/45 dark:placeholder:text-muted-foreground/40"
                        id="register-phone"
                        type="tel"
                        inputmode="tel"
                        dir="ltr"
                        placeholder="09121234567"
                        @keyup.enter="requestRegisterOtp"
                    />
                </div>
            </template>

            <!-- Step 2: OTP verify -->
            <template v-else-if="step === 2">
                <div class="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs">
                    <span dir="ltr" class="font-medium text-foreground">{{ phone }}</span>
                    <button
                        type="button"
                        class="text-primary font-medium hover:underline dark:text-slate-300"
                        @click="resetPhoneStep"
                    >
                        ویرایش شماره
                    </button>
                </div>

                <div class="flex flex-col gap-2">
                    <CustomLabel label="کد تایید ۶ رقمی" :is-required="true" />
                    <div class="w-full" dir="ltr">
                        <InputOTP
                            id="register-otp-code"
                            v-model="otpCode"
                            :maxlength="6"
                            :pattern="REGEXP_ONLY_DIGITS"
                            inputmode="numeric"
                            autocomplete="one-time-code"
                            class="w-full"
                            :disabled="authStore.loading"
                            @keyup.enter="verifyRegisterOtp"
                        >
                            <InputOTPGroup class="w-full">
                                <InputOTPSlot :index="0" class="h-11 flex-1 w-auto text-base" />
                                <InputOTPSlot :index="1" class="h-11 flex-1 w-auto text-base" />
                                <InputOTPSlot :index="2" class="h-11 flex-1 w-auto text-base" />
                                <InputOTPSlot :index="3" class="h-11 flex-1 w-auto text-base" />
                                <InputOTPSlot :index="4" class="h-11 flex-1 w-auto text-base" />
                                <InputOTPSlot :index="5" class="h-11 flex-1 w-auto text-base" />
                            </InputOTPGroup>
                        </InputOTP>
                    </div>
                </div>

                <div class="flex items-center justify-between text-xs text-muted-foreground">
                    <span v-if="countdown > 0">
                        ارسال مجدد کد تا
                        <span class="font-mono font-semibold text-foreground" dir="ltr">
                            {{ formattedCountdown }}
                        </span>
                    </span>
                    <button
                        v-else
                        type="button"
                        class="text-primary font-semibold hover:underline dark:text-slate-300"
                        :disabled="authStore.loading"
                        @click="requestRegisterOtp"
                    >
                        ارسال مجدد کد
                    </button>
                </div>
            </template>

            <!-- Step 3: Complete registration -->
            <template v-else>
                <div class="flex items-center justify-between rounded-lg border border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 px-3 py-2 text-xs">
                    <div class="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                        <icon-check class="size-4" />
                        <span>شماره تایید شده:</span>
                    </div>
                    <span dir="ltr" class="font-medium text-foreground">{{ phone }}</span>
                </div>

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
                    <CustomLabel label="نقش ها" :is-required="true" />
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
                                    class="w-full! justify-between bg-white"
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
            </template>
        </CardContent>

        <CardFooter class="flex flex-col gap-3 justify-center items-center">
            <Button
                v-if="step === 1"
                :disabled="authStore.loading"
                class="w-full flex justify-center items-center gap-2"
                @click="requestRegisterOtp"
            >
                <Spinner v-if="authStore.loading" />
                <div v-else class="dark:text-gray-200">ارسال کد تایید</div>
            </Button>

            <Button
                v-else-if="step === 2"
                :disabled="authStore.loading"
                class="w-full flex justify-center items-center gap-2"
                @click="verifyRegisterOtp"
            >
                <Spinner v-if="authStore.loading" />
                <div v-else class="dark:text-gray-200">تایید کد</div>
            </Button>

            <Button
                v-else
                :disabled="authStore.loading"
                class="w-full flex justify-center items-center gap-2"
                @click="submit"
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
