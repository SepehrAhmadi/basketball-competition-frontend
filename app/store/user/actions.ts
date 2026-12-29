import { useApi } from "~/composables/useApi";
import { clearStoredOrganizerId } from "~/utils/organizerStorage";
import type { useUserState } from "./state";
import { useHandlerStore } from "../handler";
import { useAuthStore } from "../auth";

type StateType = ReturnType<typeof useUserState>;

export function useUserActions(state: StateType) {
  const handlerStore = useHandlerStore();

  const getUserMe = () => {
    const axios = useApi();
    state.loading.value = true;

    return axios
      .get("/users/me")
      .then((res) => {
        state.userProfile.value = res.data.data;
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

  const updateUserMe = (value: any): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch("/users/me", value)
      .then((res) => {
        state.userProfile.value = res.data.data;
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
        handlerStore.loadingBtn = false;
      });
  };

  const uploadUserAvatar = (formData: FormData) => {
    const axios = useApi();

    handlerStore.loadingBtn = true;

    return axios
      .post("/users/me/avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })
      .then((res) => {
        state.userProfile.value = res.data.data;
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";

        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const removeUserAvatar = () => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .delete("/users/me/avatar")
      .then((res) => {
        state.userProfile.value = res.data.data;
        handlerStore.setSuccess(res.data.message);
      })
      .catch((err) => {
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        handlerStore.loadingBtn = false;
      });
  };

  const changeUserPassword = (value: any): Promise<boolean> => {
    const axios = useApi();
    handlerStore.loadingBtn = true;

    return axios
      .patch("/users/me/password", value)
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        useCookie("token").value = null;
        state.userProfile.value = null;
        useAuthStore().sessions = [];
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
        handlerStore.loadingBtn = false;
      });
  };

  const deleteUserMe = () => {
    const axios = useApi();
    handlerStore.loadingBtn = true;
    handlerStore.postCheck = true;

    return axios
      .delete("/users/me")
      .then((res) => {
        handlerStore.setSuccess(res.data.message);
        if (useCookie("token").value) {
          useCookie("token").value = null;
        }
        state.userProfile.value = null;
        useAuthStore().sessions = [];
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

  let userSearchRequestId = 0;

  const getUserSearch = (
    query: {
      page?: number;
      pageSize?: number;
      role?: "COACH" | "PLAYER" | "REFEREE" | string | string[];
      query?: string;
      ageCategoryId?: number;
      seasonId?: number | string;
      onlyEligible?: "true" | "false";
    } = {},
  ) => {
    const axios = useApi();
    const requestId = ++userSearchRequestId;
    state.loading.value = true;

    return axios
      .get("/users/search", { params: query })
      .then((res) => {
        if (requestId !== userSearchRequestId) return;
        state.usersSearchResult.value = res.data.data;
      })
      .catch((err) => {
        if (requestId !== userSearchRequestId) return;
        console.log(err);

        const message = err.response?.data?.message || "خطای سرور";
        handlerStore.setError(message);
      })
      .finally(() => {
        if (requestId === userSearchRequestId) {
          state.loading.value = false;
        }
      });
  };

  return {
    getUserMe,
    updateUserMe,
    uploadUserAvatar,
    removeUserAvatar,
    changeUserPassword,
    deleteUserMe,
    getUserSearch,
  };
}
