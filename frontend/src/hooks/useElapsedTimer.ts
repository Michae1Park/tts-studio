import { useEffect, useRef, useState } from "react";

export function useElapsedTimer(active: boolean): number {
  const [elapsedMs, setElapsedMs] = useState(0);
  const startRef = useRef<number>(0);

  useEffect(() => {
    if (!active) {
      setElapsedMs(0);
      return;
    }
    startRef.current = performance.now();
    const id = setInterval(() => {
      setElapsedMs(performance.now() - startRef.current);
    }, 50);
    return () => clearInterval(id);
  }, [active]);

  return elapsedMs;
}
