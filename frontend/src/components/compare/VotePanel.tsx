import type { VoteWinner } from "../../api/types";

interface Props {
  vote: VoteWinner | null;
  tally: Record<VoteWinner, number>;
  onVote: (winner: VoteWinner) => void;
}

const OPTIONS: { key: VoteWinner; label: string }[] = [
  { key: "a", label: "A is better" },
  { key: "b", label: "B is better" },
  { key: "tie", label: "Tie" },
];

export default function VotePanel({ vote, tally, onVote }: Props) {
  return (
    <div className="space-y-3 rounded-xl border border-neutral-800 bg-neutral-900/30 p-4">
      <p className="text-sm font-medium text-neutral-200">Which sounds better?</p>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onVote(opt.key)}
            className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${
              vote === opt.key
                ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-300"
                : "border-neutral-800 bg-neutral-900 text-neutral-300 hover:border-neutral-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {vote && (
        <p className="text-xs text-neutral-500">
          Recorded. This session: A {tally.a} · B {tally.b} · Tie {tally.tie}
        </p>
      )}
    </div>
  );
}
