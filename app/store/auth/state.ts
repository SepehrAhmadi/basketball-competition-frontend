import { ref } from "vue";

export interface UserSessionItem {
  id: number;
  deviceLabel: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export function useAuthState() {
  const loginResult = ref<any>(null);
  const loading = ref<boolean>(false);
  const sessions = ref<UserSessionItem[]>([]);
  const sessionsLoading = ref<boolean>(false);

  const isAuthResolved = ref<boolean>(false);

  return {
    loginResult,
    loading,
    sessions,
    sessionsLoading,
    isAuthResolved,
  };
}
