import { useEffect, useState } from "react";
import { getLeaderboard } from "../api/client";
import type { LeaderboardResponse } from "../api/types";

/** Pass a `refreshKey` that changes (e.g. increments) to trigger a refetch - used to
 * pull the latest tallies right after a vote is cast. */
export function useLeaderboard(refreshKey: number) {
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    getLeaderboard()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false));
  }, [refreshKey]);

  return { data, isLoading, error };
}
