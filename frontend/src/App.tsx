import { useEffect, useReducer } from "react";
import { generate, uploadReferenceAudio } from "./api/client";
import type { GenerateResponse, ParamValues, ReferenceAudioInfo } from "./api/types";
import ErrorBanner from "./components/common/ErrorBanner";
import GenerateButton from "./components/controls/GenerateButton";
import ModelSelector from "./components/controls/ModelSelector";
import ParamPanel from "./components/controls/ParamPanel";
import ReferenceAudioUpload from "./components/controls/ReferenceAudioUpload";
import TextInput from "./components/controls/TextInput";
import TwoPaneLayout from "./components/layout/TwoPaneLayout";
import AudioPlayerPanel from "./components/output/AudioPlayerPanel";
import { useModels } from "./hooks/useModels";

interface State {
  selectedModelId: string | null;
  text: string;
  paramValuesByModel: Record<string, ParamValues>;
  referenceAudio: ReferenceAudioInfo | null;
  isUploadingReference: boolean;
  isGenerating: boolean;
  result: GenerateResponse | null;
  error: string | null;
}

type Action =
  | { type: "SELECT_MODEL"; modelId: string }
  | { type: "SET_TEXT"; text: string }
  | { type: "SET_PARAM"; modelId: string; key: string; value: string | number | boolean }
  | { type: "UPLOAD_START" }
  | { type: "UPLOAD_SUCCESS"; reference: ReferenceAudioInfo }
  | { type: "UPLOAD_ERROR"; error: string }
  | { type: "CLEAR_REFERENCE" }
  | { type: "GENERATE_START" }
  | { type: "GENERATE_SUCCESS"; result: GenerateResponse }
  | { type: "GENERATE_ERROR"; error: string }
  | { type: "DISMISS_ERROR" };

const initialState: State = {
  selectedModelId: null,
  text: "",
  paramValuesByModel: {},
  referenceAudio: null,
  isUploadingReference: false,
  isGenerating: false,
  result: null,
  error: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SELECT_MODEL":
      return { ...state, selectedModelId: action.modelId };
    case "SET_TEXT":
      return { ...state, text: action.text };
    case "SET_PARAM":
      return {
        ...state,
        paramValuesByModel: {
          ...state.paramValuesByModel,
          [action.modelId]: { ...state.paramValuesByModel[action.modelId], [action.key]: action.value },
        },
      };
    case "UPLOAD_START":
      return { ...state, isUploadingReference: true, error: null };
    case "UPLOAD_SUCCESS":
      return { ...state, isUploadingReference: false, referenceAudio: action.reference };
    case "UPLOAD_ERROR":
      return { ...state, isUploadingReference: false, error: action.error };
    case "CLEAR_REFERENCE":
      return { ...state, referenceAudio: null };
    case "GENERATE_START":
      return { ...state, isGenerating: true, error: null };
    case "GENERATE_SUCCESS":
      return { ...state, isGenerating: false, result: action.result };
    case "GENERATE_ERROR":
      return { ...state, isGenerating: false, error: action.error };
    case "DISMISS_ERROR":
      return { ...state, error: null };
    default:
      return state;
  }
}

export default function App() {
  const { models, isLoading, error: modelsError } = useModels();
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (!state.selectedModelId && models.length > 0) {
      const firstReady = models.find((m) => m.status === "ready") ?? models[0];
      dispatch({ type: "SELECT_MODEL", modelId: firstReady.id });
    }
  }, [models, state.selectedModelId]);

  const selectedModel = models.find((m) => m.id === state.selectedModelId) ?? null;
  const paramValues = selectedModel ? state.paramValuesByModel[selectedModel.id] ?? {} : {};

  const handleUpload = async (file: File) => {
    dispatch({ type: "UPLOAD_START" });
    try {
      const reference = await uploadReferenceAudio(file);
      dispatch({ type: "UPLOAD_SUCCESS", reference });
    } catch (e) {
      dispatch({ type: "UPLOAD_ERROR", error: (e as Error).message });
    }
  };

  const handleGenerate = async () => {
    if (!selectedModel) return;
    dispatch({ type: "GENERATE_START" });
    try {
      const result = await generate(
        selectedModel.id,
        state.text,
        paramValues,
        selectedModel.supports_reference_audio ? state.referenceAudio?.reference_id ?? null : null,
      );
      dispatch({ type: "GENERATE_SUCCESS", result });
    } catch (e) {
      dispatch({ type: "GENERATE_ERROR", error: (e as Error).message });
    }
  };

  const canGenerate = Boolean(selectedModel && selectedModel.status === "ready" && state.text.trim());

  return (
    <TwoPaneLayout
      left={
        <>
          <div>
            <h1 className="text-lg font-semibold text-neutral-100">TTS Lab</h1>
            <p className="text-xs text-neutral-500">Experiment with open-source TTS models and their parameters.</p>
          </div>

          {(state.error || modelsError) && (
            <ErrorBanner
              message={state.error ?? modelsError ?? ""}
              onDismiss={() => dispatch({ type: "DISMISS_ERROR" })}
            />
          )}

          {isLoading ? (
            <p className="text-sm text-neutral-500">Loading models...</p>
          ) : (
            <ModelSelector
              models={models}
              selectedId={state.selectedModelId}
              onSelect={(id) => dispatch({ type: "SELECT_MODEL", modelId: id })}
            />
          )}

          <TextInput value={state.text} onChange={(text) => dispatch({ type: "SET_TEXT", text })} />

          {selectedModel && (
            <ParamPanel
              schema={selectedModel.params}
              values={paramValues}
              onChange={(key, value) =>
                dispatch({ type: "SET_PARAM", modelId: selectedModel.id, key, value })
              }
            />
          )}

          {selectedModel?.supports_reference_audio && (
            <ReferenceAudioUpload
              reference={state.referenceAudio}
              isUploading={state.isUploadingReference}
              onUpload={handleUpload}
              onClear={() => dispatch({ type: "CLEAR_REFERENCE" })}
            />
          )}

          <GenerateButton disabled={!canGenerate} isGenerating={state.isGenerating} onClick={handleGenerate} />
        </>
      }
      right={<AudioPlayerPanel result={state.result} />}
    />
  );
}
