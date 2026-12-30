<script setup lang="ts">
import { REGEXP_ONLY_DIGITS } from "vue-input-otp";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "~/components/ui/input-otp";
import { useAuthStore } from "~/store/auth";
import { useHandlerStore } from "~/store/handler";
import { safeRedirect } from "~/utils/redirect";

const authStore = useAuthStore();
const handlerStore = useHandlerStore();
const route = useRoute();

defineEmits<{
  (e: "switch"): void;
  (e: "forgot-password"): void;
}>();

const loginMethod = ref<"otp" | "password">("otp");
const otpStep = ref<1 | 2>(1);

// OTP state
const OTP_LENGTH = 6;
const phone = ref("");
const otpCode = ref("");
const otpContainerRef = ref<HTMLElement | null>(null);
const isSubmittingOtp = ref(false);
const lastAutoSubmittedCode = ref<string | null>(null);
const countdown = ref(0);
let countdownTimer: ReturnType<typeof setInterval> | null = null;

const focusOtpInput = async () => {
  await nextTick();
  const input =
    otpContainerRef.value?.querySelector<HTMLInputElement>("input") ??
    (document.getElementById("login-otp-code") as HTMLInputElement | null);
  input?.focus();
};

// Password state
const showPassword = ref(false);
const identifier = ref("");
const password = ref("");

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

const switchMethod = (method: "otp" | "password") => {
  loginMethod.value = method;
  if (method === "otp" && otpStep.value === 1) {
    otpCode.value = "";
  }
};

const requestLoginOtp = async () => {
  if (authStore.loading) return;
  const trimmedPhone = phone.value.trim();
  if (!trimmedPhone) {
    handlerStore.setError("لطفاً شماره موبایل خود را وارد کنید");
    return;
  }

  const res = await authStore.requestOtp({
    phone: trimmedPhone,
    purpose: "LOGIN",
  });
  if (res.ok) {
    otpStep.value = 2;
    otpCode.value = "";
    lastAutoSubmittedCode.value = null;
    startCountdown(res.resendAvailableInSeconds);
    await focusOtpInput();
  }
};

const editOtpPhone = () => {
  stopCountdown();
  countdown.value = 0;
  otpCode.value = "";
  lastAutoSubmittedCode.value = null;
  otpStep.value = 1;
};

const submitOtpLogin = async (completedCode?: string) => {
  if (isSubmittingOtp.value || authStore.loading) return;
  const code = (
    typeof completedCode === "string" ? completedCode : otpCode.value
  ).trim();
  if (!phone.value.trim() || !code) {
    handlerStore.setError("لطفاً کد تایید ۶ رقمی را وارد کنید");
    return;
  }

  isSubmittingOtp.value = true;
  try {
    await authStore.loginWithOtp(
      {
        phone: phone.value.trim(),
        code,
      },
      safeRedirect(route.query.redirect),
    );
  } finally {
    isSubmittingOtp.value = false;
  }
};

watch(otpCode, (newCode, oldCode = "") => {
  const trimmed = newCode.trim();
  if (trimmed.length < OTP_LENGTH) {
    lastAutoSubmittedCode.value = null;
    return;
  }
  if (
    otpStep.value === 2 &&
    loginMethod.value === "otp" &&
    trimmed.length === OTP_LENGTH &&
    oldCode.trim().length < OTP_LENGTH &&
    trimmed !== lastAutoSubmittedCode.value
  ) {
    lastAutoSubmittedCode.value = trimmed;
    submitOtpLogin(trimmed);
  }
});

const submitPasswordLogin = () => {
  if (authStore.loading) return;
  if (identifier.value && password.value) {
    authStore.login(
      {
        identifier: identifier.value,
        password: password.value,
      },
      safeRedirect(route.query.redirect),
    );
  } else {
    handlerStore.setError(
      "لطفاً شماره موبایل یا ایمیل و رمز عبور را وارد کنید",
    );
  }
};
</script>

<template>
  <Card class="w-full shadow-xs! rounded-4xl">
    <CardHeader class="flex flex-col gap-2 justify-center items-center">
      <CardTitle class="text-lg font-bold">خوش آمدید</CardTitle>
      <CardDescription>
        {{
          loginMethod === "otp"
            ? otpStep === 1
              ? "برای ورود، شماره موبایل خود را وارد کنید"
              : "کد تایید ارسال‌شده را وارد کنید"
            : "با رمز عبور وارد حساب کاربری خود شوید"
        }}
      </CardDescription>
    </CardHeader>

    <CardContent class="flex flex-col gap-4">
      <!-- OTP Login (Default) -->
      <template v-if="loginMethod === 'otp'">
        <div v-if="otpStep === 1" class="flex flex-col gap-1">
          <CustomLabel label="شماره موبایل" :is-required="true" />
          <Input
            v-model="phone"
            class="custom-input-focus text-left placeholder:text-muted-foreground/45 dark:placeholder:text-muted-foreground/40"
            id="login-otp-phone"
            type="tel"
            inputmode="tel"
            dir="ltr"
            placeholder="09121234567"
            @keyup.enter="requestLoginOtp"
          />
        </div>

        <template v-else>
          <div class="flex items-center justify-between rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-xs">
            <span dir="ltr" class="font-medium text-foreground">{{ phone }}</span>
            <button
              type="button"
              class="text-primary font-medium hover:underline dark:text-slate-300"
              @click="editOtpPhone"
            >
              تغییر شماره
            </button>
          </div>

          <div class="flex flex-col gap-2">
            <CustomLabel label="کد تایید ۶ رقمی" :is-required="true" />
            <div ref="otpContainerRef" class="w-full" dir="ltr">
              <InputOTP
                id="login-otp-code"
                v-model="otpCode"
                :maxlength="OTP_LENGTH"
                :pattern="REGEXP_ONLY_DIGITS"
                inputmode="numeric"
                autocomplete="one-time-code"
                autofocus
                class="w-full"
                :disabled="authStore.loading"
                @keyup.enter="submitOtpLogin()"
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
              @click="requestLoginOtp"
            >
              ارسال مجدد کد
            </button>
          </div>
        </template>
      </template>

      <!-- Password Login -->
      <template v-else>
        <div class="flex flex-col gap-1">
          <CustomLabel label="شماره موبایل یا ایمیل" />
          <Input
            v-model="identifier"
            class="custom-input-focus"
            id="login-identifier"
            type="text"
          />
        </div>

        <div class="flex flex-col gap-1">
          <div class="flex items-center justify-between">
            <CustomLabel label="رمز عبور" />
            <button
              type="button"
              class="text-[11px] font-medium text-primary hover:underline dark:text-slate-300"
              @click="$emit('forgot-password')"
            >
              رمز عبور را فراموش کرده‌اید؟
            </button>
          </div>
          <div class="relative">
            <Input
              v-model="password"
              class="custom-input-focus pe-9"
              id="login-password"
              :type="showPassword ? 'text' : 'password'"
              @keyup.enter="submitPasswordLogin"
            />
            <button
              type="button"
              class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
              :aria-label="showPassword ? 'مخفی کردن رمز عبور' : 'نمایش رمز عبور'"
              @click="showPassword = !showPassword"
            >
              <icon-view-off v-if="showPassword" class="size-4" />
              <icon-view v-else class="size-4" />
            </button>
          </div>
        </div>
      </template>
    </CardContent>

    <CardFooter class="flex flex-col gap-3">
      <!-- Primary submit button -->
      <Button
        v-if="loginMethod === 'otp' && otpStep === 1"
        :disabled="authStore.loading"
        class="w-full flex justify-center items-center gap-2"
        @click="requestLoginOtp"
      >
        <Spinner v-if="authStore.loading" />
        <template v-else>
          <div class="dark:text-gray-200">دریافت کد تایید</div>
          <icon-login class="size-5 dark:text-gray-200" />
        </template>
      </Button>

      <Button
        v-else-if="loginMethod === 'otp' && otpStep === 2"
        :disabled="authStore.loading"
        class="w-full flex justify-center items-center gap-2"
        @click="submitOtpLogin()"
      >
        <Spinner v-if="authStore.loading" />
        <template v-else>
          <div class="dark:text-gray-200">ورود</div>
          <icon-login class="size-5 dark:text-gray-200" />
        </template>
      </Button>

      <Button
        v-else
        :disabled="authStore.loading"
        class="w-full flex justify-center items-center gap-2"
        @click="submitPasswordLogin"
      >
        <Spinner v-if="authStore.loading" />
        <template v-else>
          <div class="dark:text-gray-200">ورود</div>
          <icon-login class="size-5 dark:text-gray-200" />
        </template>
      </Button>

      <!-- Switch login method -->
      <Button
        v-if="loginMethod === 'otp'"
        variant="outline"
        class="w-full text-xs"
        :disabled="authStore.loading"
        @click="switchMethod('password')"
      >
        ورود با رمز عبور
      </Button>

      <Button
        v-else
        variant="outline"
        class="w-full text-xs"
        :disabled="authStore.loading"
        @click="switchMethod('otp')"
      >
        ورود با کد یکبارمصرف
      </Button>

      <div class="w-full text-xs flex gap-2 justify-center items-center">
        <span> حساب کاربری ندارید؟ </span>
        <Button
          variant="link"
          @click="$emit('switch')"
          class="text-primary font-bold px-0 dark:text-slate-400"
        >
          ثبت نام
        </Button>
      </div>
    </CardFooter>
  </Card>
</template>
