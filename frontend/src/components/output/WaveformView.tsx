import { useRef } from "react";
import { useWavesurfer } from "../../hooks/useWavesurfer";

export default function WaveformView({ audioUrl }: { audioUrl: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { isPlaying, isReady, togglePlay } = useWavesurfer(containerRef, audioUrl);

  return (
    <div className="space-y-3">
      <div ref={containerRef} className="w-full" />
      <button
        onClick={togglePlay}
        disabled={!isReady}
        className="flex items-center gap-2 rounded-md bg-neutral-800 px-4 py-1.5 text-sm text-neutral-100 hover:bg-neutral-700 disabled:opacity-40"
      >
        {isPlaying ? "Pause" : "Play"}
      </button>
    </div>
  );
}
