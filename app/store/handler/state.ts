import { ref } from "vue";

export type ToastVariant = "success" | "error" | "warning" | "info";

export interface ActionToastPayload {
  id?: string | number;
  variant?: ToastVariant;
  title: string;
  description?: string;
  actionLabel: string;
  to?: string;
  duration?: number;
  onAction?: () => void | Promise<void>;
}

export function useHandlerState() {
  const loading = ref<boolean>(false);
  const loadingBtn = ref<boolean>(false);
  const postCheck = ref<boolean>(false);

  const checkAlert = ref<0 | 1 | 2 | 3 | 4>(0);
  const successMessage = ref<string | null>(null);
  const errorMessage = ref<string | null>(null);
  const warningMessage = ref<string | null>(null);
  const infoMessage = ref<string | null>(null);
  const actionToastQueue = ref<ActionToastPayload[]>([]);

  const unauthorized = ref<boolean>(false);
  const forbidden = ref<boolean>(false);
  const redirectTo = ref<string | null>(null);

  return {
    loading,
    loadingBtn,
    postCheck,
    checkAlert,
    successMessage,
    errorMessage,
    warningMessage,
    infoMessage,
    actionToastQueue,
    unauthorized,
    forbidden,
    redirectTo,
  };
}
