import type {
  CompareEntry,
  GenerateResponse,
  LeaderboardResponse,
  ModelInfo,
  ParamValues,
  ReferenceAudioInfo,
  VoteWinner,
} from "./types";

async function unwrap<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      // ignore - fall back to statusText
    }
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export async function getModels(): Promise<ModelInfo[]> {
  const res = await fetch("/api/models");
  return unwrap<ModelInfo[]>(res);
}

export async function uploadReferenceAudio(file: File): Promise<ReferenceAudioInfo> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/reference-audio", { method: "POST", body: formData });
  return unwrap<ReferenceAudioInfo>(res);
}

export async function generate(
  modelId: string,
  text: string,
  params: ParamValues,
  referenceAudioId: string | null,
): Promise<GenerateResponse> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model_id: modelId,
      text,
      params,
      reference_audio_id: referenceAudioId,
    }),
  });
  return unwrap<GenerateResponse>(res);
}

export async function submitVote(
  text: string,
  a: CompareEntry,
  b: CompareEntry,
  winner: VoteWinner,
): Promise<{ status: string }> {
  const res = await fetch("/api/compare/vote", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, a, b, winner }),
  });
  return unwrap<{ status: string }>(res);
}

export async function getLeaderboard(): Promise<LeaderboardResponse> {
  const res = await fetch("/api/compare/leaderboard");
  return unwrap<LeaderboardResponse>(res);
}
