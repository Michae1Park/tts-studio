import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";

export function useWavesurfer(containerRef: React.RefObject<HTMLDivElement | null>, audioUrl: string | null) {
  const wsRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#525252",
      progressColor: "#10b981",
      cursorColor: "#10b981",
      height: 80,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
    });
    wsRef.current = ws;

    ws.on("play", () => setIsPlaying(true));
    ws.on("pause", () => setIsPlaying(false));
    ws.on("finish", () => setIsPlaying(false));
    ws.on("ready", () => setIsReady(true));

    return () => {
      ws.destroy();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!wsRef.current || !audioUrl) return;
    setIsReady(false);
    wsRef.current.load(audioUrl);
  }, [audioUrl]);

  const togglePlay = () => wsRef.current?.playPause();

  return { isPlaying, isReady, togglePlay };
}
