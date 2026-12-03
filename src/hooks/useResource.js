import { useState, useEffect, useCallback } from "react";
import { getApiError } from "../utils/apiError";

export default function useResource(service, params = {}) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const paramsKey = JSON.stringify(params);

  useEffect(() => {
    const controller = new AbortController();

    const fetchRecords = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await service.getAll(JSON.parse(paramsKey), {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setRecords(data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(getApiError(err));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchRecords();

    return () => controller.abort();
  }, [service, paramsKey, revision]);

  const refresh = useCallback(() => {
    setRevision((previous) => previous + 1);
  }, []);

  const remove = async (id) => {
    setError("");

    try {
      await service.remove(id);

      setRecords((previous) => previous.filter((item) => item.id !== id));

      refresh();

      return true;
    } catch (err) {
      setError(getApiError(err));

      return false;
    }
  };

  // Important: return from the custom hook
  return {
    records,
    loading,
    error,
    refresh,
    remove,
  };
}
