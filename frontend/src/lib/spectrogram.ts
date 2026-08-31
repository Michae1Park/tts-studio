import { fft } from "./fft";

export interface SpectrogramData {
  /** One Float32Array per time frame, each of length `numBins`, values normalized to [0, 1]. */
  framesDb: Float32Array[];
  numBins: number;
  sampleRate: number;
}

export interface SpectrogramOptions {
  windowSize?: number;
  hopSize?: number;
  /** Dynamic range below the signal's peak dB to keep before clamping to 0. */
  dynamicRangeDb?: number;
}

function hannWindow(size: number): Float32Array {
  const w = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (size - 1));
  }
  return w;
}

export function computeSpectrogram(
  samples: Float32Array,
  sampleRate: number,
  opts: SpectrogramOptions = {},
): SpectrogramData {
  const windowSize = opts.windowSize ?? 1024;
  const hopSize = opts.hopSize ?? 256;
  const dynamicRangeDb = opts.dynamicRangeDb ?? 80;
  const numBins = windowSize / 2 + 1;
  const window = hannWindow(windowSize);

  const numFrames = Math.max(1, Math.floor((samples.length - windowSize) / hopSize) + 1);
  const magnitudesDb: Float32Array[] = [];
  let peakDb = -Infinity;

  const re = new Float32Array(windowSize);
  const im = new Float32Array(windowSize);

  for (let frame = 0; frame < numFrames; frame++) {
    const start = frame * hopSize;
    im.fill(0);
    for (let i = 0; i < windowSize; i++) {
      const sample = start + i < samples.length ? samples[start + i] : 0;
      re[i] = sample * window[i];
    }
    fft(re, im);

    const frameDb = new Float32Array(numBins);
    for (let bin = 0; bin < numBins; bin++) {
      const mag = Math.sqrt(re[bin] * re[bin] + im[bin] * im[bin]);
      const db = 20 * Math.log10(mag + 1e-9);
      frameDb[bin] = db;
      if (db > peakDb) peakDb = db;
    }
    magnitudesDb.push(frameDb);
  }

  const floorDb = peakDb - dynamicRangeDb;
  const framesDb = magnitudesDb.map((frameDb) => {
    const normalized = new Float32Array(frameDb.length);
    for (let i = 0; i < frameDb.length; i++) {
      normalized[i] = Math.min(1, Math.max(0, (frameDb[i] - floorDb) / dynamicRangeDb));
    }
    return normalized;
  });

  return { framesDb, numBins, sampleRate };
}
