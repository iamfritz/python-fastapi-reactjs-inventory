import api from "../api/axios";
import { createCrudService } from "./crudService";

const baseService = createCrudService("/users");

export const userService = {
  ...baseService,

  async updateStatus(id, isActive) {
    const response = await api.patch(`/users/${id}/status`, {
      is_active: isActive,
    });

    return response.data;
  },

  async getStats(config = {}) {
    const response = await api.get("/users/stats", config);

    return response.data;
  },
};
