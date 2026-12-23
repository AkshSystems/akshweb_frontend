import { useCallback, useEffect, useState } from "react";
import { api } from "../../services/api.js";

export function usePublicData(path, filter = "") {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState({ items: [], loading: true, error: false });
  useEffect(() => {
    const controller = new AbortController();
    setResult({ items: [], loading: true, error: false });
    api.get(path + filter, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResult({ items: Array.isArray(data) ? data : [], loading: false, error: false });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResult({ items: [], loading: false, error: true });
      });
    return () => controller.abort();
  }, [path, filter, revision]);
  const retry = useCallback(() => setRevision(n => n + 1), []);
  return { ...result, retry };
}
export const isPublished = post => post.published === true;
export const isOpen = job => (job.is_open ?? job.isOpen) === true;
export const isActive = service => (service.is_active ?? service.isActive) !== false;
