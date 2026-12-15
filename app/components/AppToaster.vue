<script setup lang="ts">
import { toast } from "vue-sonner";
import { Toaster } from "@/components/ui/sonner";
import { useHandlerStore } from "~/store/handler";

const router = useRouter();
const handlerStore = useHandlerStore();

// 1 = success, 2 = error, 3 = warning, 4 = info (store/handler/actions.ts)
watch(
    () => handlerStore.checkAlert,
    (value) => {
        if (!value) return;
        if (value === 1 && handlerStore.successMessage) {
            toast.success(handlerStore.successMessage);
        } else if (value === 2 && handlerStore.errorMessage) {
            toast.error(handlerStore.errorMessage);
        } else if (value === 3 && handlerStore.warningMessage) {
            toast.warning(handlerStore.warningMessage);
        } else if (value === 4 && handlerStore.infoMessage) {
            toast.info(handlerStore.infoMessage);
        }
        handlerStore.clearMessages();
    },
);

watch(
    () => handlerStore.actionToastQueue.length,
    (length) => {
        if (!length) return;
        const items = handlerStore.drainActionToasts();
        for (const item of items) {
            const variant = item.variant ?? "info";
            toast[variant](item.title, {
                id: item.id,
                class: "app-action-toast",
                description: item.description,
                duration: item.duration ?? 6000,
                action: {
                    label: item.actionLabel,
                    onClick: () => {
                        if (item.onAction) {
                            void item.onAction();
                        }
                        if (item.to) {
                            void router.push(item.to);
                        }
                    },
                },
            });
        }
    },
);
</script>

<template>
    <Toaster rich-colors position="top-center" dir="rtl" />
</template>
