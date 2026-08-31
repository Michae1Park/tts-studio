import { useState } from "react";
import ErrorBanner from "../common/ErrorBanner";
import GenerateButton from "../controls/GenerateButton";
import ModelSelector from "../controls/ModelSelector";
import ParamPanel from "../controls/ParamPanel";
import ReferenceAudioUpload from "../controls/ReferenceAudioUpload";
import TextInput from "../controls/TextInput";
import { useGenerationSlot } from "../../hooks/useGenerationSlot";
import { useModels } from "../../hooks/useModels";
import TwoPaneLayout from "../layout/TwoPaneLayout";
import AudioPlayerPanel from "../output/AudioPlayerPanel";

export default function SingleGenerateView() {
  const { models, isLoading, error: modelsError } = useModels();
  const slot = useGenerationSlot(models);
  const [text, setText] = useState("");

  const canGenerate = slot.canGenerate && Boolean(text.trim());

  return (
    <TwoPaneLayout
      left={
        <>
          {(slot.error || modelsError) && (
            <ErrorBanner message={slot.error ?? modelsError ?? ""} onDismiss={slot.dismissError} />
          )}

          {isLoading ? (
            <p className="text-sm text-neutral-500">Loading models...</p>
          ) : (
            <ModelSelector models={models} selectedId={slot.selectedModelId} onSelect={slot.selectModel} />
          )}

          <TextInput value={text} onChange={setText} />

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

          <GenerateButton
            disabled={!canGenerate}
            isGenerating={slot.isGenerating}
            onClick={() => slot.generate(text)}
          />
        </>
      }
      right={<AudioPlayerPanel result={slot.result} />}
    />
  );
}
