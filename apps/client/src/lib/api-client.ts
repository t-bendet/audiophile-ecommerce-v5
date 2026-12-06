import { getEnv } from "@/config/env";
import Axios, { type AxiosInstance } from "axios";

let apiInstance: AxiosInstance | undefined;

export function getApi(): AxiosInstance {
  return (apiInstance ??= Axios.create({
    baseURL: getEnv().API_URL,
    headers: { Accept: "application/json" },
    withCredentials: true,
  }));
}
