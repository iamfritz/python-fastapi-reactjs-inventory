import api from "../api/axios";
import { createCrudService } from "./crudService";

export const categoryService = {
  ...createCrudService("/categories"),

  async getBySlug(slug) {
    const response = await api.get(
      `/categories/slug/${encodeURIComponent(slug)}`,
    );

    return response.data;
  },

  async getProductsBySlug(slug) {
    const response = await api.get(
      `/categories/slug/${encodeURIComponent(slug)}/products`,
    );

    return response.data;
  },
};
