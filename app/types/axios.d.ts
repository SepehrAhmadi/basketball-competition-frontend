import "axios";

declare module "axios" {
  export interface AxiosRequestConfig {
    skipGlobalForbidden?: boolean;
  }
}
