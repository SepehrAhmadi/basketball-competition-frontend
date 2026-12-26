<template>
    <div class="mt-2">
        <!-- Skeleton content: shown while user profile is loading -->
        <Card
            v-if="isProfileLoading"
            class="w-full shadow-xs! rounded-4xl py-5 gap-4"
            aria-hidden="true"
        >
            <CardContent class="tw-py-2">
                <div class="flex flex-col justify-center items-center gap-1">
                    <div class="flex justify-start items-ceneter">
                        <Skeleton
                            class="w-20 h-20 rounded-full mb-2"
                        />
                    </div>
                    <Skeleton class="h-6 w-32 rounded-md" />
                    <Skeleton class="h-5.25 w-24 rounded-md" />
                    <div class="flex justify-center items-center gap-2 mt-2">
                        <Skeleton class="h-8 w-33 rounded-md" />
                        <Skeleton class="h-8 w-33 rounded-md" />
                    </div>
                </div>
            </CardContent>
        </Card>
        <!-- Real content: shown after user profile is loaded -->
        <Card v-else class="card-decor w-full shadow-xs! rounded-4xl py-5 gap-4">
            <CardContent class="tw-py-2">
                <div class="flex flex-col justify-center items-center gap-1">
                    <div class="flex justify-start items-ceneter">
                        <div
                            class="w-20 h-20 rounded-full border border-gray-300"
                        >
                            <img
                                :src="avatarPreview"
                                alt="avatar"
                                class="object-cover w-full h-full rounded-full p-1.25"
                            />
                        </div>
                    </div>
                    <div class="text-[14px]">
                        {{ userProfile?.fullName || "نام کاربر" }}
                    </div>
                    <div class="text-[12px] text-gray-600 dark:text-gray-300">
                        {{ userProfile?.phone || "-" }}
                    </div>
                    <div class="flex justify-center items-center gap-2 mt-2">
                        <Button
                            class="px-4 text-[11px] dark:text-gray-300"
                            size="sm"
                            aria-label="ویرایش پروفایل"
                            @click="openEditDrawer"
                        >
                            <icon-edit class="size-3.75" />
                            ویرایش پروفایل
                        </Button>
                        <Button
                            class="px-4 text-[11px]"
                            size="sm"
                            variant="outline"
                            aria-label="تغییر رمز عبور"
                            @click="openPasswordDrawer"
                        >
                            <icon-lock class="size-3.75" />
                            تغییر رمز عبور
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>

        <Drawer v-model:open="open">
            <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
                <DrawerHeader>
                    <div class="flex justify-between items-center">
                        <div>
                            <DrawerTitle>ویرایش پروفایل</DrawerTitle>
                            <DrawerDescription
                                >اطلاعات پروفایل خود را ویرایش
                                کنید</DrawerDescription
                            >
                        </div>
                        <div></div>
                    </div>
                </DrawerHeader>

                <div class="flex flex-col gap-4 px-4 flex-1 min-h-0 overflow-y-auto pb-4">
                    <div class="flex justify-start items-center gap-5">
                        <div
                            class="w-20 h-20 rounded-full border border-gray-300"
                        >
                            <img
                                :src="avatarPreview"
                                alt="avatar"
                                class="object-cover w-full h-full rounded-full p-1.25"
                            />
                        </div>
                        <div>
                            <div class="flex flex-col gap-2 mb-2">
                                <div
                                    class="text-gray-600 dark:text-gray-400 text-xs"
                                >
                                    تصویر را در ابعاد مربعی انتخاب کنید
                                </div>
                                <div
                                    class="text-gray-600 dark:text-gray-400 text-xs"
                                >
                                    فرمت عکس باید PNG یا JPG باشد
                                </div>
                            </div>
                            <input
                                ref="fileInputRef"
                                type="file"
                                accept="image/png,image/jpeg,image/jpg"
                                class="hidden"
                                aria-label="انتخاب تصویر پروفایل"
                                @change="handleAvatarChange"
                            />
                            <div class="flex items-center gap-2">
                                <Button
                                    class="text-[10px] dark:text-gray-300"
                                    size="sm"
                                    aria-label="انتخاب تصویر پروفایل"
                                    :disabled="handlerStore.loadingBtn"
                                    @click="triggerFileInput"
                                >
                                    انتخاب تصویر
                                </Button>
                                <Button
                                    v-if="hasAvatar"
                                    class="text-[10px] bg-red-500 hover:bg-red-500/90 dark:bg-red-600 dark:hover:bg-red-600/90"
                                    size="sm"
                                    aria-label="حذف تصویر پروفایل"
                                    :disabled="handlerStore.loadingBtn"
                                    @click="removeAvatar"
                                >
                                    <icon-trash class="text-white size-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    <div class="flex flex-col gap-1">
                        <CustomLabel
                            label="نام و نام خانوادگی"
                            :is-required="true"
                        />
                        <Input
                            v-model="fullName"
                            id="profile-fullName"
                            type="text"
                            aria-label="نام و نام خانوادگی"
                            class="custom-input-focus text-[12px]"
                        />
                    </div>

                    <div class="flex flex-col gap-1">
                        <CustomLabel label="تلفن همراه" :is-required="true" />
                        <Input
                            v-model="phone"
                            id="profile-phone"
                            type="tel"
                            inputmode="tel"
                            aria-label="تلفن همراه"
                            class="custom-input-focus text-[12px]"
                            dir="rtl"
                        />
                    </div>

                    <div class="flex flex-col gap-1">
                        <CustomLabel label="ایمیل" :is-required="true" />
                        <Input
                            v-model="email"
                            id="profile-email"
                            type="email"
                            inputmode="email"
                            aria-label="ایمیل"
                            class="custom-input-focus text-[12px]"
                        />
                    </div>

                    <div class="flex flex-col gap-1">
                        <CustomLabel label="تاریخ تولد" />
                        <date-picker
                            v-model="birthDate"
                            simple
                            id="profile-birthDate"
                            format="jYYYY/jMM/jDD"
                            display-format="jYYYY/jMM/jDD"
                            class="default-scroll tw:text-gray-300! tw:text-[12px]! tw:text-center!"
                            color="#1d202e"
                        />
                    </div>

                    <div class="flex flex-col gap-1">
                        <CustomLabel label="کد ملی" :is-required="true" />
                        <Input
                            v-model="nationalId"
                            id="profile-nationalId"
                            type="text"
                            inputmode="numeric"
                            aria-label="کد ملی"
                            maxlength="10"
                            class="custom-input-focus text-[12px]"
                            dir="rtl"
                        />
                    </div>

                    <div class="flex flex-col gap-1">
                        <CustomLabel label="نقش ها" />
                        <Combobox
                            v-model="selectedRoles"
                            multiple
                            by="label"
                            for="profile-roles"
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
                                            v-if="selectedRoles.length > 0"
                                            class="truncate text-gray-700 text-[12px]"
                                        >
                                            {{
                                                selectedRoles
                                                    .map(
                                                        (role: any) =>
                                                            role.label,
                                                    )
                                                    .join(", ")
                                            }}
                                        </span>
                                        <span
                                            v-if="selectedRoles.length <= 0"
                                            class="truncate text-gray-700 text-[10px]"
                                        >
                                            انتخاب نقش
                                        </span>
                                        <icon-arrow-down class="opacity-50" />
                                    </Button>
                                </ComboboxTrigger>
                            </ComboboxAnchor>
                            <ComboboxList class="w-full" align="start">
                                <ComboboxInput
                                    dir="rtl"
                                    placeholder="جستجو نقش"
                                />
                                <ComboboxEmpty dir="rtl"
                                    >نقشی یافت نشد.</ComboboxEmpty
                                >
                                <ComboboxGroup dir="rtl">
                                    <ComboboxItem
                                        v-for="role in rolesList ?? []"
                                        :key="role.value"
                                        :value="role"
                                    >
                                        <div
                                            class="border-input data-[selected=true]:border-primary data-[selected=true]:bg-primary data-[selected=true]:text-primary-foreground pointer-events-none size-4 shrink-0 rounded-lg border transition-all select-none *:[svg]:opacity-0 data-[selected=true]:*:[svg]:opacity-100"
                                            :data-selected="
                                                selectedRoles.some(
                                                    (f: any) =>
                                                        f.value === role.value,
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

                    <div class="pt-4 mt-2 border-t border-gray-200 dark:border-gray-800">
                        <AlertDialog>
                            <AlertDialogTrigger as-child>
                                <Button
                                    class="w-full text-[11px] text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/40"
                                    size="sm"
                                    variant="outline"
                                    aria-label="حذف حساب کاربری"
                                >
                                    <icon-trash class="size-3.75" />
                                    حذف حساب کاربری
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent dir="rtl">
                                <AlertDialogHeader>
                                    <AlertDialogTitle>حذف حساب کاربری</AlertDialogTitle>
                                    <AlertDialogDescription as-child>
                                        <div class="flex flex-col gap-3 text-right text-xs sm:text-sm leading-6 text-gray-600 dark:text-gray-300 mt-2">
                                            <p>
                                                پیش از حذف حساب کاربری، لطفاً به موارد زیر توجه کنید:
                                            </p>
                                            <ul class="list-disc pr-5 flex flex-col gap-1.5">
                                                <li>
                                                    با حذف حساب کاربری، دسترسی شما به این حساب به‌طور کامل قطع می‌شود و دیگر امکان ورود به آن را نخواهید داشت.
                                                </li>
                                                <li>
                                                    سابقه مسابقات، تیم‌ها و فعالیت‌های قبلی شما برای حفظ تاریخچه لیگ‌ها در سیستم باقی می‌ماند.
                                                </li>
                                                <li>
                                                    شماره موبایل، ایمیل و کد ملی شما آزاد می‌شوند؛ در صورت ثبت‌نام مجدد با همین اطلاعات، یک حساب کاربری کاملاً جدید و مستقل (بدون سوابق و نقش‌های قبلی) ایجاد خواهد شد.
                                                </li>
                                                <li>
                                                    اگر در حال حاضر عضو تیمی در یک لیگ باز (در حال ثبت‌نام یا در حال برگزاری) باشید، تا پایان لیگ یا خروج از تیم امکان حذف حساب وجود ندارد.
                                                </li>
                                            </ul>
                                            <div
                                                v-if="userProfile?.lock"
                                                class="rounded-lg border border-red-300 bg-red-50 dark:bg-red-950/40 dark:border-red-800 p-3 text-red-700 dark:text-red-300 text-xs font-medium"
                                            >
                                                {{ userProfile.lock.message }}
                                            </div>
                                        </div>
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>انصراف</AlertDialogCancel>
                                    <AlertDialogAction
                                        class="bg-destructive text-white hover:bg-destructive/90 disabled:opacity-50 disabled:pointer-events-none"
                                        :disabled="!!userProfile?.lock || handlerStore.loadingBtn"
                                        @click="handleDeleteAccount"
                                    >
                                        <Spinner v-if="handlerStore.loadingBtn" />
                                        <span v-else>تأیید و حذف حساب</span>
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                </div>

                <DrawerFooter class="shrink-0 border-t border-gray-100 dark:border-gray-800">
                    <Button
                        aria-label="ذخیره تغییرات پروفایل"
                        :disabled="handlerStore.loadingBtn"
                        @click="handleSubmit"
                        class="dark:text-gray-300"
                    >
                        <Spinner v-if="handlerStore.loadingBtn" />
                        <span v-else>ثبت</span>
                    </Button>
                </DrawerFooter>
            </DrawerContent>
        </Drawer>

        <Drawer v-model:open="passwordDrawerOpen">
            <DrawerContent class="h-screen max-h-screen mt-0 rounded-none">
                <DrawerHeader>
                    <DrawerTitle>تغییر رمز عبور</DrawerTitle>
                    <DrawerDescription
                        >رمز عبور حساب کاربری خود را تغییر
                        دهید</DrawerDescription
                    >
                </DrawerHeader>

                <div class="flex flex-col gap-4 px-4 flex-1 min-h-0 overflow-y-auto pb-4">
                    <div class="flex flex-col gap-1">
                        <Label
                            class="text-gray-600 text-xs"
                            for="current-password"
                            >رمز عبور فعلی</Label
                        >
                        <div class="relative">
                            <Input
                                v-model="currentPassword"
                                class="custom-input-focus pe-9"
                                id="current-password"
                                :type="
                                    showCurrentPassword ? 'text' : 'password'
                                "
                                aria-label="رمز عبور فعلی"
                            />
                            <button
                                type="button"
                                class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
                                :aria-label="
                                    showCurrentPassword
                                        ? 'مخفی کردن رمز عبور فعلی'
                                        : 'نمایش رمز عبور فعلی'
                                "
                                @click="
                                    showCurrentPassword = !showCurrentPassword
                                "
                            >
                                <icon-view-off
                                    v-if="showCurrentPassword"
                                    class="size-4"
                                />
                                <icon-view v-else class="size-4" />
                            </button>
                        </div>
                    </div>

                    <div class="flex flex-col gap-1">
                        <Label class="text-gray-600 text-xs" for="new-password"
                            >رمز عبور جدید</Label
                        >
                        <div class="relative">
                            <Input
                                v-model="newPassword"
                                class="custom-input-focus pe-9"
                                id="new-password"
                                :type="showNewPassword ? 'text' : 'password'"
                                aria-label="رمز عبور جدید"
                            />
                            <button
                                type="button"
                                class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
                                :aria-label="
                                    showNewPassword
                                        ? 'مخفی کردن رمز عبور جدید'
                                        : 'نمایش رمز عبور جدید'
                                "
                                @click="showNewPassword = !showNewPassword"
                            >
                                <icon-view-off
                                    v-if="showNewPassword"
                                    class="size-4"
                                />
                                <icon-view v-else class="size-4" />
                            </button>
                        </div>
                    </div>

                    <div class="flex flex-col gap-1">
                        <Label
                            class="text-gray-600 text-xs"
                            for="confirm-password"
                            >تکرار رمز عبور جدید</Label
                        >
                        <div class="relative">
                            <Input
                                v-model="confirmPassword"
                                class="custom-input-focus pe-9"
                                id="confirm-password"
                                :type="
                                    showConfirmPassword ? 'text' : 'password'
                                "
                                aria-label="تکرار رمز عبور جدید"
                            />
                            <button
                                type="button"
                                class="absolute inset-y-0 inset-e-0 flex items-center px-3 text-gray-500 hover:text-cyan-700"
                                :aria-label="
                                    showConfirmPassword
                                        ? 'مخفی کردن تکرار رمز عبور جدید'
                                        : 'نمایش تکرار رمز عبور جدید'
                                "
                                @click="
                                    showConfirmPassword = !showConfirmPassword
                                "
                            >
                                <icon-view-off
                                    v-if="showConfirmPassword"
                                    class="size-4"
                                />
                                <icon-view v-else class="size-4" />
                            </button>
                        </div>
                    </div>
                </div>

                <DrawerFooter class="shrink-0 border-t border-gray-100 dark:border-gray-800">
                    <Button
                        aria-label="ذخیره رمز عبور جدید"
                        :disabled="
                            handlerStore.loadingBtn ||
                            !currentPassword ||
                            !newPassword ||
                            !confirmPassword
                        "
                        @click="handlePasswordSubmit"
                        class="dark:text-gray-300"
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
import defaultAvatar from "../../../assets/img/avatar.png";
import { Skeleton } from "~/components/ui/skeleton";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "~/components/ui/alert-dialog";
import { useHandlerStore } from "~/store/handler";
import { useUserStore } from "~/store/user";
import { useBaseStore } from "~/store/base";

const handlerStore = useHandlerStore();
const userStore = useUserStore();
const baseStore = useBaseStore();
const { userProfile, loading: userLoading } = storeToRefs(userStore);
const { roles: rolesList } = storeToRefs(baseStore);
const isProfileLoading = computed(
    () => userLoading.value && !userProfile.value,
);

const open = ref(false);
const passwordDrawerOpen = ref(false);
const fileInputRef = ref<HTMLInputElement | null>(null);
const avatarPreview = ref<string>(defaultAvatar);
const hasAvatar = ref(false);

const avatar = ref<File | null>(null);
const fullName = ref("");
const phone = ref("");
const email = ref("");
const birthDate = ref("");
const nationalId = ref("");
const selectedRoles = ref<any[]>([]);
const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

const updateAvatarPreview = (profile: any) => {
    if (profile?.avatarUrl) {
        avatarPreview.value = profile.avatarUrl;
        hasAvatar.value = true;
    } else {
        avatarPreview.value = defaultAvatar;
        hasAvatar.value = false;
    }
};

const openEditDrawer = () => {
    userStore.getUserMe();
    open.value = true;
};

const openPasswordDrawer = () => {
    passwordDrawerOpen.value = true;
};

const syncRolesFromProfile = (profile: any) => {
    const profileRoles: string[] = profile?.roles ?? [];
    const availableRoles: any[] = rolesList.value ?? [];
    selectedRoles.value = profileRoles.map(
        (roleValue: string) =>
            availableRoles.find((r: any) => r.value === roleValue) ?? {
                label: roleValue,
                value: roleValue,
            },
    );
};

const resetForm = () => {
    fullName.value = "";
    phone.value = "";
    email.value = "";
    birthDate.value = "";
    nationalId.value = "";
    selectedRoles.value = [];
};

const handleSubmit = () => {
    const trimmedFullName = fullName.value.trim();
    const trimmedPhone = String(phone.value).trim();
    const trimmedEmail = email.value.trim();
    const trimmedNationalId = String(nationalId.value).trim();

    if (!trimmedFullName || !trimmedPhone || !trimmedEmail || !trimmedNationalId) {
        handlerStore.setError("لطفاً تمام فیلدهای الزامی را پر کنید");
        return;
    }

    if (!/^\d{10}$/.test(trimmedNationalId)) {
        handlerStore.setError("کد ملی باید دقیقاً ۱۰ رقم عددی باشد");
        return;
    }

    userStore
        .updateUserMe({
            fullName: trimmedFullName,
            phone: trimmedPhone,
            email: trimmedEmail,
            birthDate: birthDate.value,
            nationalId: trimmedNationalId,
            roles: selectedRoles.value.map((role: any) => role.value),
        })
        .then((ok) => {
            if (!ok) return;
            open.value = false;
            userStore.getUserMe();
            resetForm();
        });
};

const handleDeleteAccount = () => {
    if (userProfile.value?.lock) return;
    userStore.deleteUserMe();
};

const resetPasswordForm = () => {
    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
    showCurrentPassword.value = false;
    showNewPassword.value = false;
    showConfirmPassword.value = false;
};

const handlePasswordSubmit = () => {
    if (
        !currentPassword.value ||
        !newPassword.value ||
        !confirmPassword.value
    ) {
        handlerStore.setError("لطفاً همه فیلدها را پر کنید");
        return;
    }

    if (newPassword.value !== confirmPassword.value) {
        handlerStore.setError("رمز عبور جدید و تکرار آن یکسان نیستند");
        return;
    }

    userStore
        .changeUserPassword({
            currentPassword: currentPassword.value,
            newPassword: newPassword.value,
        })
        .then((ok) => {
            if (!ok) return;
            passwordDrawerOpen.value = false;
            resetPasswordForm();
        });
};

watch(userProfile, (newProfile) => {
    fullName.value = newProfile?.fullName ?? "";
    phone.value = String(newProfile?.phone ?? "");
    email.value = newProfile?.email ?? "";
    birthDate.value = newProfile?.birthDate ?? "";
    nationalId.value = String(newProfile?.nationalId ?? "");
    syncRolesFromProfile(newProfile);
    updateAvatarPreview(newProfile);
});

watch(rolesList, () => {
    if (userProfile.value) {
        syncRolesFromProfile(userProfile.value);
    }
});

function triggerFileInput() {
    fileInputRef.value?.click();
}

async function handleAvatarChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) return;

    avatar.value = file;

    const formData = new FormData();
    formData.append("file", file);

    await userStore.uploadUserAvatar(formData).then(() => {
        userStore.getUserMe();
    });
}

async function removeAvatar() {
    await userStore.removeUserAvatar().then(() => {
        avatarPreview.value = defaultAvatar;
        hasAvatar.value = false;
    });
}

onMounted(() => {
    userStore.getUserMe();
    baseStore.getRoles();
});
</script>
