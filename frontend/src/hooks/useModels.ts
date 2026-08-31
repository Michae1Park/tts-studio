import { useEffect, useState } from "react";
import { getModels } from "../api/client";
import type { ModelInfo } from "../api/types";

export function useModels() {
  const [models, setModels] = useState<ModelInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getModels()
      .then(setModels)
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false));
  }, []);

  return { models, isLoading, error };
}
