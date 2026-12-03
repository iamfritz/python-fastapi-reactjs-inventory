import api from "../api/axios";

export const dashboardService = {
  getStats: async (params = {}, config = {}) => {
    const cleanedParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, value]) => value !== "" && value !== null && value !== undefined,
      ),
    );
    const response = await api.get("/api/v1/dashboard/stats", {
      ...config,
      params: cleanedParams,
    });
    return response.data;
  },
};

export default dashboardService;
