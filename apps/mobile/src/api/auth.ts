import { api } from "./client";

export const authApi = {
  login: async (data: any) => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  signup: async (data: any) => {
    // Split full name into firstName and lastName to match backend expectations
    const [firstName, ...lastNameParts] = (data.name || "").split(" ");
    const lastName = lastNameParts.join(" ") || undefined;

    const response = await api.post("/auth/signup", {
      email: data.email,
      password: data.password,
      firstName,
      lastName,
    });
    return response.data;
  },

  googleLogin: async (idToken: string) => {
    const response = await api.post("/auth/google", { idToken });
    return response.data;
  },

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.warn("Logout request failed on server, proceeding with local cleanup", error);
    }
  },

  getMe: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};
