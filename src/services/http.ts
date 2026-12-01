import axios from "axios";
import { toApiError } from "@/lib/errors";

const DEFAULT_API_BASE_URL = "https://api-v3.mbta.com";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const apiKey = import.meta.env.VITE_MBTA_API_KEY;
  if (apiKey) {
    config.headers.set("x-api-key", apiKey);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  (error) => Promise.reject(axios.isCancel(error) ? error : toApiError(error)),
);
