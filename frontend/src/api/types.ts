export type ParamType = "number" | "select" | "text" | "boolean";

export interface ParamOption {
  value: string;
  label: string;
}

export interface ParamSpec {
  key: string;
  label: string;
  type: ParamType;
  default: unknown;
  min?: number | null;
  max?: number | null;
  step?: number | null;
  options?: ParamOption[] | null;
  help_text?: string | null;
  multiline: boolean;
}

export interface ModelInfo {
  id: string;
  display_name: string;
  description: string;
  status: "ready" | "unavailable";
  error?: string | null;
  supports_reference_audio: boolean;
  default_sample_rate: number;
  params: ParamSpec[];
}

export interface ReferenceAudioInfo {
  reference_id: string;
  filename: string;
  duration_s: number;
  sample_rate: number;
}

export interface GenerateMetrics {
  time_to_first_audio_s: number;
  generation_time_s: number;
  audio_duration_s: number;
  rtf: number;
}

export interface GenerateResponse {
  generation_id: string;
  model_id: string;
  audio_url: string;
  sample_rate: number;
  metrics: GenerateMetrics;
}

export type ParamValues = Record<string, string | number | boolean>;

export type VoteWinner = "a" | "b" | "tie";

export interface CompareEntry {
  model_id: string;
  display_name: string;
  params: ParamValues;
  generation_id: string;
  metrics: GenerateMetrics;
}

export interface LeaderboardEntry {
  model_id: string;
  display_name: string;
  wins: number;
  losses: number;
  ties: number;
  comparisons: number;
  win_rate: number;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  total_votes: number;
}
