import { useEffect, useState } from "react";
import { computeSpectrogram, type SpectrogramData } from "../lib/spectrogram";

export function useSpectrogram(audioUrl: string | null) {
  const [data, setData] = useState<SpectrogramData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!audioUrl) {
      setData(null);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    (async () => {
      try {
        const res = await fetch(audioUrl);
        const arrayBuffer = await res.arrayBuffer();
        const AudioContextCtor = window.AudioContext ?? (window as any).webkitAudioContext;
        const ctx = new AudioContextCtor();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        const samples = audioBuffer.getChannelData(0);
        const spectrogram = computeSpectrogram(samples, audioBuffer.sampleRate);
        ctx.close();
        if (!cancelled) setData(spectrogram);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [audioUrl]);

  return { data, isLoading, error };
}
