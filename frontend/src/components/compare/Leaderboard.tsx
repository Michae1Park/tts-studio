import { useLeaderboard } from "../../hooks/useLeaderboard";

export default function Leaderboard({ refreshKey }: { refreshKey: number }) {
  const { data, isLoading, error } = useLeaderboard(refreshKey);

  return (
    <div className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/30 p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">Leaderboard</span>
        {data && <span className="text-[11px] text-neutral-500">{data.total_votes} vote(s) recorded</span>}
      </div>

      {isLoading && <p className="text-sm text-neutral-500">Loading...</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}

      {data && data.entries.length === 0 && (
        <p className="text-sm text-neutral-500">No comparisons voted on yet.</p>
      )}

      {data && data.entries.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-[11px] uppercase tracking-wide text-neutral-500">
                <th className="pb-2 pr-4 font-medium">Model</th>
                <th className="pb-2 pr-4 font-medium">Win rate</th>
                <th className="pb-2 pr-4 font-medium">W</th>
                <th className="pb-2 pr-4 font-medium">L</th>
                <th className="pb-2 pr-4 font-medium">T</th>
                <th className="pb-2 font-medium">Comparisons</th>
              </tr>
            </thead>
            <tbody>
              {data.entries.map((entry) => (
                <tr key={entry.model_id} className="border-t border-neutral-800">
                  <td className="py-2 pr-4 text-neutral-200">{entry.display_name}</td>
                  <td className="py-2 pr-4 tabular-nums text-emerald-400">
                    {(entry.win_rate * 100).toFixed(0)}%
                  </td>
                  <td className="py-2 pr-4 tabular-nums text-neutral-400">{entry.wins}</td>
                  <td className="py-2 pr-4 tabular-nums text-neutral-400">{entry.losses}</td>
                  <td className="py-2 pr-4 tabular-nums text-neutral-400">{entry.ties}</td>
                  <td className="py-2 tabular-nums text-neutral-400">{entry.comparisons}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
