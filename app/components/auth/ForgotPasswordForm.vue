<script setup lang="ts">
import { REGEXP_ONLY_DIGITS } from "vue-input-otp";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "~/components/ui/input-otp";
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";

const authStore = useAuthStore();
const handlerStore = useHandlerStore();

const emit = defineEmits<{ (e: "switch"): void }>();

const step = ref<1 | 2 | 3>(1);
const phone = ref("");
const otpCode = ref("");
const otpVerificationToken = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

const countdown = ref(0);
let countdownTimer: ReturnType<typeof setInterval> | null = null;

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

const requestResetOtp = async () => {
  if (authStore.loading) return;
  const trimmedPhone = phone.value.trim();
  if (!trimmedPhone) {
    handlerStore.setError("لطفاً شماره موبایل خود را وارد کنید");
    return;
  }

  const res = await authStore.requestOtp({
    phone: trimmedPhone,
    purpose: "RESET_PASSWORD",
  });
  if (res.ok) {
    step.value = 2;
    otpCode.value = "";
    startCountdown(res.resendAvailableInSeconds);
  }
};

const verifyResetOtp = async () => {
  if (authStore.loading) return;
  if (!otpCode.value.trim()) {
    handlerStore.setError("لطفاً کد تایید ۶ رقمی را وارد کنید");
    return;
  }

  const res = await authStore.verifyOtp({
    phone: phone.value.trim(),
    purpose: "RESET_PASSWORD",
    code: otpCode.value.trim(),
  });
  if (res.ok) {
    otpVerificationToken.value = res.otpVerificationToken;
    stopCountdown();
    countdown.value = 0;
    step.value = 3;
  }
};

const editPhone = () => {
  stopCountdown();
  countdown.value = 0;
  otpCode.value = "";
  otpVerificationToken.value = "";
  step.value = 1;
};

const submitResetPassword = async () => {
  if (authStore.loading) return;
  if (!newPassword.value || !confirmPassword.value) {
    handlerStore.setError("لطفاً رمز عبور جدید و تکرار آن را وارد کنید");
    return;
  }
  if (newPassword.value.length < 8) {
    handlerStore.setError("رمز عبور جدید باید حداقل ۸ کاراکتر باشد");
    return;
  }
  if (newPassword.value !== confirmPassword.value) {
    handlerStore.setError("رمز عبور جدید و تکرار آن یکسان نیستند");
    return;
  }

  const ok = await authStore.resetPassword({
    otpVerificationToken: otpVerificationToken.value,
    newPassword: newPassword.value,
  });
  if (ok) {
    emit("switch");
  }
};
</script>

<template>
  <Card class="w-full shadow-xs! rounded-4xl">
    <CardHeader class="flex flex-col gap-2 justify-center items-center">
      <CardTitle class="text-lg font-bold">بازیابی رمز عبور</CardTitle>
      <CardDescription>
        {{
          step === 1
            ? "شماره موبایل حساب کاربری خود را وارد کنید"
            : step === 2
              ? "کد تایید ارسال‌شده را وارد کنید"
              : "رمز عبور جدید خود را تعیین کنید"
        }}
      </CardDescription>
    </CardHeader>

    <CardContent class="flex flex-col gap-4">
      <template v-if="step === 1">
        <div class="flex flex-col gap-1">
          <CustomLabel label="شماره موبایل" :is-required="true" />
          <Input
            v-model="phone"
            class="custom-input-focus text-left placeholder:text-muted-foreground/45 dark:placeholder:text-muted-foreground/40"
            id="forgot-phone"
            type="tel"
            inputmode="tel"
            dir="ltr"
            placeholder="09121234567"
            @keyup.enter="requestResetOtp"
          />
        </div>
      </template>

      <template v-else-if="step === 2">
        <div class="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs">
          <span dir="ltr" class="font-medium text-foreground">{{ phone }}</span>
          <button
            type="button"
            class="text-primary font-medium hover:underline dark:text-slate-300"
            @click="editPhone"
          >
            تغییر شماره
          </button>
        </div>

        <div class="flex flex-col gap-2">
          <CustomLabel label="کد تایید ۶ رقمی" :is-required="true" />
          <div class="w-full" dir="ltr">
            <InputOTP
              id="forgot-otp-code"
              v-model="otpCode"
              :maxlength="6"
              :pattern="REGEXP_ONLY_DIGITS"
              inputmode="numeric"
              autocomplete="one-time-code"
              class="w-full"
              :disabled="authStore.loading"
              @keyup.enter="verifyResetOtp"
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
            @click="requestResetOtp"
          >
            ارسال مجدد کد
          </button>
        </div>
      </template>

      <template v-else>
        <div class="flex flex-col gap-1">
          <CustomLabel label="رمز عبور جدید" :is-required="true" />
          <div class="relative">
            <Input
              v-model="newPassword"
              class="custom-input-focus pe-9"
              id="forgot-new-password"
              :type="showNewPassword ? 'text' : 'password'"
            />
            <button
              type="button"
              class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
              :aria-label="
                showNewPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'
              "
              @click="showNewPassword = !showNewPassword"
            >
              <icon-view-off v-if="showNewPassword" class="size-4" />
              <icon-view v-else class="size-4" />
            </button>
          </div>
        </div>

        <div class="flex flex-col gap-1">
          <CustomLabel label="تکرار رمز عبور جدید" :is-required="true" />
          <div class="relative">
            <Input
              v-model="confirmPassword"
              class="custom-input-focus pe-9"
              id="forgot-confirm-password"
              :type="showConfirmPassword ? 'text' : 'password'"
              @keyup.enter="submitResetPassword"
            />
            <button
              type="button"
              class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
              :aria-label="
                showConfirmPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'
              "
              @click="showConfirmPassword = !showConfirmPassword"
            >
              <icon-view-off v-if="showConfirmPassword" class="size-4" />
              <icon-view v-else class="size-4" />
            </button>
          </div>
        </div>
      </template>
    </CardContent>

    <CardFooter class="flex flex-col gap-3">
      <Button
        v-if="step === 1"
        :disabled="authStore.loading"
        class="w-full flex justify-center items-center gap-2"
        @click="requestResetOtp"
      >
        <Spinner v-if="authStore.loading" />
        <div v-else class="dark:text-gray-200">ارسال کد بازیابی</div>
      </Button>

      <Button
        v-else-if="step === 2"
        :disabled="authStore.loading"
        class="w-full flex justify-center items-center gap-2"
        @click="verifyResetOtp"
      >
        <Spinner v-if="authStore.loading" />
        <div v-else class="dark:text-gray-200">تایید کد</div>
      </Button>

      <Button
        v-else
        :disabled="authStore.loading"
        class="w-full flex justify-center items-center gap-2"
        @click="submitResetPassword"
      >
        <Spinner v-if="authStore.loading" />
        <div v-else class="dark:text-gray-200">ذخیره رمز عبور جدید</div>
      </Button>

      <div class="w-full text-xs flex gap-2 justify-center items-center">
        <Button
          variant="link"
          @click="$emit('switch')"
          class="text-primary font-bold px-0 dark:text-slate-400"
        >
          بازگشت به صفحه ورود
        </Button>
      </div>
    </CardFooter>
  </Card>
</template>
