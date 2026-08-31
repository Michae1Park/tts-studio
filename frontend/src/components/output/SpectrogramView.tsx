import { useEffect, useRef } from "react";
import { useSpectrogram } from "../../hooks/useSpectrogram";

const DISPLAY_ROWS = 128;
const MIN_FREQ_HZ = 40; // avoid log(0); speech has little energy below this anyway

const COLOR_STOPS: [number, number, number, number][] = [
  [0.0, 8, 8, 20],
  [0.35, 30, 60, 140],
  [0.65, 30, 150, 120],
  [0.85, 220, 200, 40],
  [1.0, 255, 255, 220],
];

function colorFor(t: number): [number, number, number] {
  for (let i = 1; i < COLOR_STOPS.length; i++) {
    const [t0, r0, g0, b0] = COLOR_STOPS[i - 1];
    const [t1, r1, g1, b1] = COLOR_STOPS[i];
    if (t <= t1) {
      const f = (t - t0) / (t1 - t0 || 1);
      return [r0 + (r1 - r0) * f, g0 + (g1 - g0) * f, b0 + (b1 - b0) * f];
    }
  }
  return [255, 255, 255];
}

export default function SpectrogramView({ audioUrl }: { audioUrl: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { data, isLoading, error } = useSpectrogram(audioUrl);

  useEffect(() => {
    if (!data || !canvasRef.current) return;
    const { framesDb, numBins, sampleRate } = data;
    const numFrames = framesDb.length;
    const canvas = canvasRef.current;
    canvas.width = numFrames;
    canvas.height = DISPLAY_ROWS;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const nyquist = sampleRate / 2;
    const binWidth = nyquist / (numBins - 1);
    const logMin = Math.log(MIN_FREQ_HZ);
    const logMax = Math.log(nyquist);

    const image = ctx.createImageData(numFrames, DISPLAY_ROWS);
    for (let frame = 0; frame < numFrames; frame++) {
      const frameDb = framesDb[frame];
      for (let row = 0; row < DISPLAY_ROWS; row++) {
        // Row 0 is the top of the canvas; put high frequencies there.
        const rowFromBottom = DISPLAY_ROWS - 1 - row;
        const logFreq = logMin + ((logMax - logMin) * rowFromBottom) / (DISPLAY_ROWS - 1);
        const freq = Math.exp(logFreq);
        const binIndex = Math.min(numBins - 1, Math.max(0, Math.round(freq / binWidth)));
        const [r, g, b] = colorFor(frameDb[binIndex]);
        const idx = (row * numFrames + frame) * 4;
        image.data[idx] = r;
        image.data[idx + 1] = g;
        image.data[idx + 2] = b;
        image.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }, [data]);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">Spectrogram</span>
        {isLoading && <span className="text-[11px] text-neutral-500">Computing...</span>}
      </div>
      {error ? (
        <p className="text-[11px] text-red-400">{error}</p>
      ) : (
        <canvas ref={canvasRef} className="h-[120px] w-full rounded-md border border-neutral-800" />
      )}
    </div>
  );
}
