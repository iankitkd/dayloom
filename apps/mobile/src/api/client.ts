import { getAuthToken } from "@/utils/secure-store";
import { create } from "axios";

export const api = create({
  baseURL: "http://YOUR_LOCAL_IP:3000",
});

api.interceptors.request.use(async (config) => {
  const token = await getAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
