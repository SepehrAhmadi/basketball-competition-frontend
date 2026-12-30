import { useApi } from "~/composables/useApi";
import { clearStoredOrganizerId } from "~/utils/organizerStorage";
import type { useAuthState } from "./state";
import { useHandlerStore } from "../handler";
import { useUserStore } from "../user";

type StateType = ReturnType<typeof useAuthState>;

export function useAuthActions(state: StateType) {
  const handlerStore = useHandlerStore();
  const userStore = useUserStore();

  const register = (value: any) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/register", value)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return res;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        throw err;
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const login = (value: any, redirectTo = "/panel") => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/login", value, { withCredentials: true })
      .then((res) => {
        state.loginResult.value = res.data;
        if (res.data.data?.accessToken) {
          const token = res.data.data.accessToken;
          useCookie("token").value = token;
          return userStore.getUserMe().then(() => {
            navigateTo(redirectTo);
            handlerStore.setSuccess(res.data.message);
          });
        }
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const requestOtp = (payload: {
    phone: string;
    purpose: "REGISTER" | "LOGIN" | "RESET_PASSWORD";
  }): Promise<
    | { ok: true; expiresInSeconds: number; resendAvailableInSeconds: number }
    | { ok: false; status?: number }
  > => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/otp/request", payload)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return {
          ok: true as const,
          expiresInSeconds: Number(res.data?.data?.expiresInSeconds ?? 60),
          resendAvailableInSeconds: Number(
            res.data?.data?.resendAvailableInSeconds ?? 60,
          ),
        };
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return { ok: false as const, status: err.response?.status };
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const verifyOtp = (payload: {
    phone: string;
    purpose: "REGISTER" | "RESET_PASSWORD";
    code: string;
  }): Promise<
    | { ok: true; otpVerificationToken: string; expiresInSeconds: number }
    | { ok: false; status?: number }
  > => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/otp/verify", payload)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return {
          ok: true as const,
          otpVerificationToken: String(
            res.data?.data?.otpVerificationToken ?? "",
          ),
          expiresInSeconds: Number(res.data?.data?.expiresInSeconds ?? 600),
        };
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return { ok: false as const, status: err.response?.status };
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const loginWithOtp = (
    payload: { phone: string; code: string },
    redirectTo = "/panel",
  ) => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/login/otp", payload, { withCredentials: true })
      .then((res) => {
        state.loginResult.value = res.data;
        if (res.data.data?.accessToken) {
          const token = res.data.data.accessToken;
          useCookie("token").value = token;
          return userStore.getUserMe().then(() => {
            navigateTo(redirectTo);
            handlerStore.setSuccess(res.data.message);
          });
        }
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const resetPassword = (payload: {
    otpVerificationToken: string;
    newPassword: string;
  }): Promise<boolean> => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/reset-password", payload, { withCredentials: true })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        return true;
      })
      .catch((err) => {
        console.log(err);
        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return false;
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const refreshToken = () => {
    const axios = useApi();

    return axios
      .post("/auth/refresh-token", {}, { withCredentials: true })
      .then((res) => {
        if (res.data.data?.accessToken) {
          useCookie("token").value = res.data.data.accessToken;
        }
      })
      .catch((err) => {
        console.log(err);
        useCookie("token").value = null;
        handlerStore.setUnauthorized();
      });
  };

  const logout = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .post("/auth/logout", {}, { withCredentials: true })
      .then(() => {
        if (useCookie("token").value) {
          useCookie("token").value = null;
        }
        userStore.userProfile = null;
        state.sessions.value = [];
        clearStoredOrganizerId();
        navigateTo("/auth");
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        state.loading.value = false;
      });
  };

  const getSessions = () => {
    const axios = useApi();
    state.sessionsLoading.value = true;

    return axios
      .get("/auth/sessions", { withCredentials: true })
      .then((res) => {
        const items = res.data?.data?.items ?? [];
        state.sessions.value = Array.isArray(items) ? items : [];
        return state.sessions.value;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return [];
      })
      .finally(() => {
        state.sessionsLoading.value = false;
      });
  };

  const revokeSession = (sessionId: number) => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete(`/auth/sessions/${sessionId}`, { withCredentials: true })
      .then((res) => {
        const revokedCurrent = Boolean(res.data?.data?.revokedCurrent);
        state.sessions.value = state.sessions.value.filter(
          (item) => item.id !== sessionId,
        );
        handlerStore.setSuccess(res.data.message);
        if (revokedCurrent) {
          useCookie("token").value = null;
          userStore.userProfile = null;
          state.sessions.value = [];
          clearStoredOrganizerId();
          navigateTo("/auth");
        }
        return { ok: true, revokedCurrent };
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return { ok: false, revokedCurrent: false };
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const logoutAll = () => {
    const axios = useApi();
    state.loading.value = true;
    handlerStore.loadingBtn = true;

    return axios
      .post("/auth/logout-all", {}, { withCredentials: true })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        useCookie("token").value = null;
        userStore.userProfile = null;
        state.sessions.value = [];
        clearStoredOrganizerId();
        navigateTo("/auth");
        return true;
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
        return false;
      })
      .finally(() => {
        state.loading.value = false;
        handlerStore.loadingBtn = false;
      });
  };

  const deleteAccount = () => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    handlerStore.postCheck = true;

    return axios
      .delete("/auth/account", { withCredentials: true })
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        if (useCookie("token").value) {
          useCookie("token").value = null;
        }
        userStore.userProfile = null;
        state.sessions.value = [];
        clearStoredOrganizerId();
        navigateTo("/auth");
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        setTimeout(() => {
          handlerStore.postCheck = false;
          handlerStore.loadingBtn = false;
        }, 500);
      });
  };

  return {
    register,
    login,
    requestOtp,
    verifyOtp,
    loginWithOtp,
    resetPassword,
    refreshToken,
    logout,
    getSessions,
    revokeSession,
    logoutAll,
    deleteAccount,
  };
}
