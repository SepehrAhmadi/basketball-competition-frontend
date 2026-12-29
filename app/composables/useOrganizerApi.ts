import type { AxiosRequestConfig, AxiosResponse } from "axios";
import { useApi } from "~/composables/useApi";
import { getStoredOrganizerId } from "~/utils/organizerStorage";

function withGlobalForbiddenSkipped(
  config?: AxiosRequestConfig,
): AxiosRequestConfig {
  return {
    ...config,
    skipGlobalForbidden: true,
  };
}

/**
 * Organizer client for non-tenant-scoped endpoints such as:
 * - GET /organizers/mine
 * - GET /organizers/check-slug
 * - POST /organizers
 */
export function useOrganizerGlobalApi() {
  const axios = useApi();

  return {
    get: <T = any>(
      url: string,
      config?: AxiosRequestConfig,
    ): Promise<AxiosResponse<T>> =>
      axios.get<T>(url, withGlobalForbiddenSkipped(config)),
    post: <T = any>(
      url: string,
      data?: any,
      config?: AxiosRequestConfig,
    ): Promise<AxiosResponse<T>> =>
      axios.post<T>(url, data, withGlobalForbiddenSkipped(config)),
    put: <T = any>(
      url: string,
      data?: any,
      config?: AxiosRequestConfig,
    ): Promise<AxiosResponse<T>> =>
      axios.put<T>(url, data, withGlobalForbiddenSkipped(config)),
    patch: <T = any>(
      url: string,
      data?: any,
      config?: AxiosRequestConfig,
    ): Promise<AxiosResponse<T>> =>
      axios.patch<T>(url, data, withGlobalForbiddenSkipped(config)),
    delete: <T = any>(
      url: string,
      config?: AxiosRequestConfig,
    ): Promise<AxiosResponse<T>> =>
      axios.delete<T>(url, withGlobalForbiddenSkipped(config)),
    request: <T = any>(
      config: AxiosRequestConfig,
    ): Promise<AxiosResponse<T>> =>
      axios.request<T>(withGlobalForbiddenSkipped(config)),
  };
}

/**
 * Tenant-scoped organizer API helper.
 * Automatically attaches `X-Organizer-Id` and sets `skipGlobalForbidden: true`
 * so permission / lock / workspace errors are handled cleanly inside the panel.
 */
export function useOrganizerApi() {
  const axios = useApi();
  const activeOrganizerId = useState<number | null>(
    "active-organizer-id",
    () => null,
  );

  const resolveOrganizerId = (explicitId?: number | null): number | null => {
    if (
      typeof explicitId === "number" &&
      Number.isSafeInteger(explicitId) &&
      explicitId > 0
    ) {
      return explicitId;
    }
    if (
      typeof activeOrganizerId.value === "number" &&
      Number.isSafeInteger(activeOrganizerId.value) &&
      activeOrganizerId.value > 0
    ) {
      return activeOrganizerId.value;
    }
    return getStoredOrganizerId();
  };

  const buildConfig = (
    config?: AxiosRequestConfig,
    explicitOrganizerId?: number | null,
  ): AxiosRequestConfig => {
    const organizerId = resolveOrganizerId(explicitOrganizerId);
    if (!organizerId) {
      throw new Error("هیچ برگزارکننده فعالی انتخاب نشده است.");
    }

    return {
      ...config,
      skipGlobalForbidden: true,
      headers: {
        ...(config?.headers ?? {}),
        "X-Organizer-Id": String(organizerId),
      },
    };
  };

  return {
    resolveOrganizerId,
    get: <T = any>(
      url: string,
      config?: AxiosRequestConfig,
      organizerId?: number | null,
    ): Promise<AxiosResponse<T>> =>
      axios.get<T>(url, buildConfig(config, organizerId)),
    post: <T = any>(
      url: string,
      data?: any,
      config?: AxiosRequestConfig,
      organizerId?: number | null,
    ): Promise<AxiosResponse<T>> =>
      axios.post<T>(url, data, buildConfig(config, organizerId)),
    put: <T = any>(
      url: string,
      data?: any,
      config?: AxiosRequestConfig,
      organizerId?: number | null,
    ): Promise<AxiosResponse<T>> =>
      axios.put<T>(url, data, buildConfig(config, organizerId)),
    patch: <T = any>(
      url: string,
      data?: any,
      config?: AxiosRequestConfig,
      organizerId?: number | null,
    ): Promise<AxiosResponse<T>> =>
      axios.patch<T>(url, data, buildConfig(config, organizerId)),
    delete: <T = any>(
      url: string,
      config?: AxiosRequestConfig,
      organizerId?: number | null,
    ): Promise<AxiosResponse<T>> =>
      axios.delete<T>(url, buildConfig(config, organizerId)),
    request: <T = any>(
      config: AxiosRequestConfig,
      organizerId?: number | null,
    ): Promise<AxiosResponse<T>> =>
      axios.request<T>(buildConfig(config, organizerId)),
  };
}
