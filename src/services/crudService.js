import api from "../api/axios";

export const createCrudService = (resource) => ({
  async getAll(params = {}, config = {}) {
    const response = await api.get(resource, {
      ...config,
      params,
    });

    return response.data;
  },

  async getById(id, config = {}) {
    const response = await api.get(`${resource}/${id}`, config);

    return response.data;
  },

  async create(data) {
    const response = await api.post(resource, data);

    return response.data;
  },

  async update(id, data) {
    const response = await api.put(`${resource}/${id}`, data);

    return response.data;
  },

  async patch(id, data) {
    const response = await api.patch(`${resource}/${id}`, data);

    return response.data;
  },

  async remove(id) {
    await api.delete(`${resource}/${id}`);
  },
});
