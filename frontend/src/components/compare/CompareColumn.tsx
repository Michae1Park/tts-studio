import type { ModelInfo } from "../../api/types";
import type { GenerationSlot } from "../../hooks/useGenerationSlot";
import GenerateButton from "../controls/GenerateButton";
import ModelSelector from "../controls/ModelSelector";
import ParamPanel from "../controls/ParamPanel";
import ReferenceAudioUpload from "../controls/ReferenceAudioUpload";
import AudioPlayerPanel from "../output/AudioPlayerPanel";

interface Props {
  label: string;
  models: ModelInfo[];
  isLoadingModels: boolean;
  slot: GenerationSlot;
  text: string;
}

export default function CompareColumn({ label, models, isLoadingModels, slot, text }: Props) {
  const canRegenerate = slot.canGenerate && Boolean(text.trim());

  return (
    <div className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900/30 p-4">
      <span className="text-xs font-semibold uppercase tracking-wide text-emerald-400">Version {label}</span>

      {isLoadingModels ? (
        <p className="text-sm text-neutral-500">Loading models...</p>
      ) : (
        <ModelSelector models={models} selectedId={slot.selectedModelId} onSelect={slot.selectModel} />
      )}

      {slot.selectedModel && (
        <ParamPanel schema={slot.selectedModel.params} values={slot.paramValues} onChange={slot.setParam} />
      )}

      {slot.selectedModel?.supports_reference_audio && (
        <ReferenceAudioUpload
          reference={slot.referenceAudio}
          isUploading={slot.isUploadingReference}
          onUpload={slot.uploadReference}
          onClear={slot.clearReference}
        />
      )}

      {slot.error && <p className="text-xs text-red-400">{slot.error}</p>}

      {slot.result && (
        <GenerateButton
          disabled={!canRegenerate}
          isGenerating={slot.isGenerating}
          onClick={() => slot.generate(text)}
          label={`Regenerate ${label}`}
        />
      )}

      <AudioPlayerPanel result={slot.result} />
    </div>
  );
}
