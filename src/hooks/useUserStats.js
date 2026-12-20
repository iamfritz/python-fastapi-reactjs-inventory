import { useState, useEffect, useCallback } from "react";

import { userService } from "../services/userService";
import { getApiError } from "../utils/apiError";

const initialStats = {
  total_users: 0,
  active_users: 0,
  inactive_users: 0,
};

export default function useUserStats() {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async (signal) => {
    setLoading(true);
    setError("");

    try {
      const data = await userService.getStats({
        signal,
      });

      if (!signal?.aborted) {
        setStats(data);
      }
    } catch (err) {
      if (!signal?.aborted) {
        setError(getApiError(err));
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    refresh(controller.signal);

    return () => controller.abort();
  }, [refresh]);

  return {
    stats,
    loading,
    error,
    refresh,
  };
}
