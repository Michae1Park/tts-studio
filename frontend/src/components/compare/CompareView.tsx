import { useState } from "react";
import { submitVote } from "../../api/client";
import type { CompareEntry, VoteWinner } from "../../api/types";
import { useGenerationSlot, type GenerationSlot } from "../../hooks/useGenerationSlot";
import { useModels } from "../../hooks/useModels";
import ErrorBanner from "../common/ErrorBanner";
import GenerateButton from "../controls/GenerateButton";
import TextInput from "../controls/TextInput";
import CompareColumn from "./CompareColumn";
import Leaderboard from "./Leaderboard";
import VotePanel from "./VotePanel";

function toEntry(slot: GenerationSlot): CompareEntry | null {
  if (!slot.result || !slot.selectedModel) return null;
  return {
    model_id: slot.selectedModel.id,
    display_name: slot.selectedModel.display_name,
    params: slot.paramValues,
    generation_id: slot.result.generation_id,
    metrics: slot.result.metrics,
  };
}

export default function CompareView() {
  const { models, isLoading, error: modelsError } = useModels();
  const slotA = useGenerationSlot(models);
  const slotB = useGenerationSlot(models);
  const [text, setText] = useState("");
  const [vote, setVote] = useState<VoteWinner | null>(null);
  const [tally, setTally] = useState<Record<VoteWinner, number>>({ a: 0, b: 0, tie: 0 });
  const [voteError, setVoteError] = useState<string | null>(null);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);

  const canGenerateBoth =
    Boolean(text.trim()) && slotA.canGenerate && slotB.canGenerate && !slotA.isGenerating && !slotB.isGenerating;
  const bothReady = Boolean(slotA.result && slotB.result && !slotA.isGenerating && !slotB.isGenerating);

  const handleGenerateBoth = () => {
    setVote(null);
    slotA.generate(text);
    slotB.generate(text);
  };

  const handleVote = async (winner: VoteWinner) => {
    const entryA = toEntry(slotA);
    const entryB = toEntry(slotB);
    if (!entryA || !entryB) return;
    setVote(winner);
    setTally((t) => ({ ...t, [winner]: t[winner] + 1 }));
    try {
      await submitVote(text, entryA, entryB, winner);
      setLeaderboardRefreshKey((k) => k + 1);
    } catch (e) {
      setVoteError((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      {(modelsError || voteError) && (
        <ErrorBanner message={modelsError ?? voteError ?? ""} onDismiss={() => setVoteError(null)} />
      )}

      <TextInput value={text} onChange={setText} />

      <GenerateButton
        disabled={!canGenerateBoth}
        isGenerating={slotA.isGenerating || slotB.isGenerating}
        onClick={handleGenerateBoth}
        label="Generate Both"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CompareColumn label="A" models={models} isLoadingModels={isLoading} slot={slotA} text={text} />
        <CompareColumn label="B" models={models} isLoadingModels={isLoading} slot={slotB} text={text} />
      </div>

      {bothReady && <VotePanel vote={vote} tally={tally} onVote={handleVote} />}

      <Leaderboard refreshKey={leaderboardRefreshKey} />
    </div>
  );
}
