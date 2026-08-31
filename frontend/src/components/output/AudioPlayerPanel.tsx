import type { GenerateResponse } from "../../api/types";
import EmptyState from "./EmptyState";
import SpectrogramView from "./SpectrogramView";
import StatsPanel from "./StatsPanel";
import WaveformView from "./WaveformView";

export default function AudioPlayerPanel({ result }: { result: GenerateResponse | null }) {
  if (!result) return <EmptyState />;

  return (
    <div className="space-y-6">
      <WaveformView audioUrl={result.audio_url} />
      <SpectrogramView audioUrl={result.audio_url} />
      <StatsPanel metrics={result.metrics} sampleRate={result.sample_rate} />
    </div>
  );
}
