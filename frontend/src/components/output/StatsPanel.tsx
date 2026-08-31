import type { GenerateMetrics } from "../../api/types";

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-neutral-800 bg-neutral-900/50 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-neutral-500">{label}</div>
      <div className="mt-0.5 text-lg font-medium tabular-nums text-neutral-100">{value}</div>
    </div>
  );
}

export default function StatsPanel({ metrics, sampleRate }: { metrics: GenerateMetrics; sampleRate: number }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      <StatTile label="Time to first audio" value={`${metrics.time_to_first_audio_s.toFixed(2)}s`} />
      <StatTile label="Generation time" value={`${metrics.generation_time_s.toFixed(2)}s`} />
      <StatTile label="Audio duration" value={`${metrics.audio_duration_s.toFixed(2)}s`} />
      <StatTile label="RTF" value={metrics.rtf.toFixed(3)} />
      <StatTile label="Sample rate" value={`${sampleRate} Hz`} />
    </div>
  );
}
