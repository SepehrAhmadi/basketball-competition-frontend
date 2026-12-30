import axios from "axios";
import { useHandlerStore } from "~/store/handler";
import { useUserStore } from "~/store/user";

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig();
  const handlerStore = useHandlerStore();
  const tokenCookie = useCookie<string | null>("token");
  const requestHeaders = import.meta.server
    ? useRequestHeaders(["cookie"])
    : undefined;
  const event = import.meta.server ? useRequestEvent() : undefined;

  const api = axios.create({
    baseURL: config.public.API_URL,
    withCredentials: true,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });

  // attach access token to every request
  api.interceptors.request.use((config) => {
    const token = tokenCookie.value;
    if (token) {
      config.headers["Authorization"] = "Bearer " + token;
    }
    return config;
  });

  // refresh access token on 401, and handle redirects / different status codes
  interface FailedRequest {
    resolve: (token: string) => void;
    reject: (error: any) => void;
  }
  let isRefreshing = false;
  let failedQueue: FailedRequest[] = [];

  const processQueue = (error: any, token: string | null = null) => {
    failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else if (token) {
        prom.resolve(token);
      }
    });
    failedQueue = [];
  };

  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      const status = error.response?.status;

      const requestUrl: string = originalRequest?.url ?? "";

      if (
        status === 401 &&
        !originalRequest._retry &&
        !requestUrl.includes("/auth/login") &&
        !requestUrl.includes("/auth/admin/login") &&
        !/\/auth\/logout(\?|$)/.test(requestUrl) &&
        !requestUrl.includes("/auth/refresh-token")
      ) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalRequest.headers["Authorization"] = `Bearer ${token}`;
              return api(originalRequest);
            })
            .catch((err) => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        return new Promise(async (resolve, reject) => {
          try {
            const refreshHeaders: Record<string, string> = {};
            if (import.meta.server && requestHeaders?.cookie) {
              refreshHeaders.cookie = requestHeaders.cookie;
            }

            const refreshResponse = await axios.post(
              `${config.public.API_URL}/auth/refresh-token`,
              {},
              {
                withCredentials: true,
                headers: refreshHeaders,
              },
            );

            // Forward rotated HttpOnly refresh cookie from backend to browser during SSR
            if (import.meta.server && event?.node?.res) {
              const setCookie = refreshResponse.headers["set-cookie"];
              if (setCookie) {
                const existing = event.node.res.getHeader("set-cookie");
                const next = Array.isArray(setCookie) ? setCookie : [setCookie];
                if (!existing) {
                  event.node.res.setHeader("set-cookie", next);
                } else {
                  const prev = Array.isArray(existing)
                    ? existing.map(String)
                    : [String(existing)];
                  event.node.res.setHeader("set-cookie", [...prev, ...next]);
                }
              }
            }

            const { data } = refreshResponse;
            const newToken = data.data?.accessToken ?? data.accessToken;

            tokenCookie.value = newToken;
            api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

            processQueue(null, newToken);

            originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
            resolve(api(originalRequest));
          } catch (err) {
            processQueue(err, null);
            tokenCookie.value = null;
            try {
              const userStore = useUserStore();
              userStore.userProfile = null;
            } catch {
              // store unavailable — still flag unauthorized below
            }
            handlerStore.setUnauthorized();
            reject(err);
          } finally {
            isRefreshing = false;
          }
        });
      }

      if (status === 403 && !originalRequest?.skipGlobalForbidden) {
        handlerStore.setForbidden();
      }

      if (error.response?.data?.redirect) {
        handlerStore.setRedirect(error.response.data.redirect);
      }

      return Promise.reject(error);
    },
  );

  return {
    provide: {
      axios: api,
    },
  };
});
