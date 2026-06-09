import {
  getAccessToken,
  getRefreshToken,
  saveAccessToken,
  saveRefreshToken,
  deleteAccessToken,
  deleteRefreshToken,
} from "@/utils/secure-store";
import { useAuthStore } from "@/store/auth.store";
import axios, { create } from "axios";
import Constants from "expo-constants";

// Helper to determine the local machine IP dynamically.
// This allows physical devices and simulators to hit the local NestJS server in development.
const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // expoConfig?.hostUri is e.g. "192.168.1.5:8081"
  const debuggerHost = Constants.expoConfig?.hostUri;
  const ip = debuggerHost ? debuggerHost.split(":")[0] : "localhost";
  return `http://${ip}:3000`;
};

export const api = create({
  baseURL: getBaseUrl(),
});

// Request interceptor to append authorization bearer token
api.interceptors.request.use(async (config) => {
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

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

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
      await deleteAccessToken();
      await deleteRefreshToken();
      return Promise.reject(error);
    }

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

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) {
        throw new Error("No refresh token stored");
      }

      // Execute refresh endpoint using raw axios to avoid interceptor recursion
      const refreshResponse = await axios.post(
        `${getBaseUrl()}/auth/refresh`,
        {},
        {
          headers: {
            Authorization: `Bearer ${refreshToken}`,
          },
        }
      );

      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = refreshResponse.data;

      // Update SecureStore tokens
      await saveAccessToken(newAccessToken);
      await saveRefreshToken(newRefreshToken);

      // Update Zustand store
      const user = useAuthStore.getState().user;
      if (user) {
        useAuthStore.getState().setAuth(user, newAccessToken);
      }

      processQueue(null, newAccessToken);

      // Re-run original request with new token
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      processQueue(refreshError, null);
      useAuthStore.getState().logout();
      await deleteAccessToken();
      await deleteRefreshToken();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);
