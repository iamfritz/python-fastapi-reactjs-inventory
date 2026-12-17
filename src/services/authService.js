import api, { authApi, refreshAccessToken } from "../api/axios";

export const authService = {
  async register(payload) {
    const { data } = await authApi.post("/auth/register", payload);

    return data;
  },

  async login(payload) {
    const { data } = await authApi.post("/auth/login", payload);

    return data;
  },

  async refresh() {
    return refreshAccessToken();
  },

  async getMe() {
    const { data } = await api.get("/auth/me");

    return data;
  },

  async logout() {
    const { data } = await authApi.post("/auth/logout");

    return data;
  },

  async updateProfile(payload) {
    const response = await api.patch("/auth/me", payload);

    return response.data;
  },
  async changePassword(payload) {
    const response = await api.patch("/auth/change-password", payload);

    return response.data;
  },
};
