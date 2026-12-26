import { useApi } from "~/composables/useApi";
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

  const login = (value: any, redirectTo = "/") => {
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
    refreshToken,
    logout,
    getSessions,
    revokeSession,
    logoutAll,
    deleteAccount,
  };
}
