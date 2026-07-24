import { Alert } from "react-native";
import {
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from "@/lib/auth";
import { useAuthStore } from "@/store/auth.store";
import axios, { create } from "axios";
// import Constants from "expo-constants";

// Helper to determine the local machine IP dynamically.
// This allows physical devices and simulators to hit the local NestJS server in development.
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  throw new Error("EXPO_PUBLIC_API_URL is not added in environment variable");

  // expoConfig?.hostUri is e.g. "192.168.1.5:8081"
  // const debuggerHost = Constants.expoConfig?.hostUri;
  // const ip = debuggerHost ? debuggerHost.split(":")[0] : "localhost";
  // return `http://${ip}:3000`;
};

const BASE_URL = getBaseUrl();

export const api = create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request interceptor to append authorization bearer token
api.interceptors.request.use(async (config) => {
  // Do not append Authorization header for refresh or public endpoints
  if (
    config.url?.includes("/auth/refresh") ||
    config.url?.includes("/auth/login") ||
    config.url?.includes("/auth/signup") ||
    config.url?.includes("/auth/google")
  ) {
    return config;
  }

  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


// Response interceptor to handle token refresh automatically
let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

let lastAlertTimestamp = 0;
const ALERT_COOLDOWN_MS = 3000;

function showRateLimitAlert(title: string, message: string) {
  const now = Date.now();
  if (now - lastAlertTimestamp < ALERT_COOLDOWN_MS) {
    return;
  }
  lastAlertTimestamp = now;
  Alert.alert(title, message);
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Handle 429 Rate Limit responses globally with debouncing for parallel calls
    if (error.response && error.response.status === 429) {
      const msg = error.response.data?.message || "Rate limit exceeded. Please wait before trying again.";
      // Avoid duplicate alert if already handled by chat or auth forms
      if (!originalRequest.url?.includes("/ai/chat") && !originalRequest.url?.includes("/auth/")) {
        showRateLimitAlert("Too Many Requests", msg);
      }
      return Promise.reject(error);
    }

    // Skip retry logic for login/register/oauth endpoints or if request was already retried
    if (
      !error.response ||
      error.response.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/signup") ||
      originalRequest.url?.includes("/auth/google")
    ) {
      return Promise.reject(error);
    }

    // If refresh itself fails with 401, clean up locally and log out
    if (originalRequest.url?.includes("/auth/refresh")) {
      useAuthStore.getState().logout();
      return Promise.reject(error);
    }

    // Wait in queue until refresh finishes
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    // starting refresh
    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        throw new Error("No refresh token stored");
      }

      // Execute refresh endpoint using the api instance to maintain identical config/headers
      const refreshResponse = await api.post(
        "/auth/refresh",
        {
          refreshToken,
        }
      );

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = refreshResponse.data;

      // Update SecureStore tokens
      await saveTokens(newAccessToken, newRefreshToken);

      processQueue(null, newAccessToken);

      // Re-run original request with new token
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError: any) {
      processQueue(refreshError, null);

      // Only log out if it is an authentication failure (401/403) or if there was no token stored.
      // Do NOT log out on network errors or temporary server errors (5xx).
      const isAuthError = refreshError.response &&
        (refreshError.response.status === 401 || refreshError.response.status === 403);

      if (isAuthError || refreshError.message === "No refresh token stored") {
        useAuthStore.getState().logout();
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
