import { useEffect, useReducer } from "react";
import { generate, uploadReferenceAudio } from "../api/client";
import type { GenerateResponse, ModelInfo, ParamValues, ReferenceAudioInfo } from "../api/types";

interface SlotState {
  selectedModelId: string | null;
  paramValuesByModel: Record<string, ParamValues>;
  referenceAudio: ReferenceAudioInfo | null;
  isUploadingReference: boolean;
  isGenerating: boolean;
  result: GenerateResponse | null;
  error: string | null;
}

type Action =
  | { type: "SELECT_MODEL"; modelId: string }
  | { type: "SET_PARAM"; modelId: string; key: string; value: string | number | boolean }
  | { type: "UPLOAD_START" }
  | { type: "UPLOAD_SUCCESS"; reference: ReferenceAudioInfo }
  | { type: "UPLOAD_ERROR"; error: string }
  | { type: "CLEAR_REFERENCE" }
  | { type: "GENERATE_START" }
  | { type: "GENERATE_SUCCESS"; result: GenerateResponse }
  | { type: "GENERATE_ERROR"; error: string }
  | { type: "DISMISS_ERROR" };

const initialState: SlotState = {
  selectedModelId: null,
  paramValuesByModel: {},
  referenceAudio: null,
  isUploadingReference: false,
  isGenerating: false,
  result: null,
  error: null,
};

function reducer(state: SlotState, action: Action): SlotState {
  switch (action.type) {
    case "SELECT_MODEL":
      return { ...state, selectedModelId: action.modelId };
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

/** One model+params+reference-audio+generate state machine. Used once for the
 * single-generation view and twice (A/B) for the compare view. Deliberately
 * does not own the text being synthesized - callers pass it into `generate`. */
export function useGenerationSlot(models: ModelInfo[]) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (!state.selectedModelId && models.length > 0) {
      const firstReady = models.find((m) => m.status === "ready") ?? models[0];
      dispatch({ type: "SELECT_MODEL", modelId: firstReady.id });
    }
  }, [models, state.selectedModelId]);

  const selectedModel = models.find((m) => m.id === state.selectedModelId) ?? null;
  const paramValues = selectedModel ? state.paramValuesByModel[selectedModel.id] ?? {} : {};

  const uploadReference = async (file: File) => {
    dispatch({ type: "UPLOAD_START" });
    try {
      const reference = await uploadReferenceAudio(file);
      dispatch({ type: "UPLOAD_SUCCESS", reference });
    } catch (e) {
      dispatch({ type: "UPLOAD_ERROR", error: (e as Error).message });
    }
  };

  const generateAudio = async (text: string) => {
    if (!selectedModel) return;
    dispatch({ type: "GENERATE_START" });
    try {
      const result = await generate(
        selectedModel.id,
        text,
        paramValues,
        selectedModel.supports_reference_audio ? state.referenceAudio?.reference_id ?? null : null,
      );
      dispatch({ type: "GENERATE_SUCCESS", result });
    } catch (e) {
      dispatch({ type: "GENERATE_ERROR", error: (e as Error).message });
    }
  };

  return {
    selectedModel,
    selectedModelId: state.selectedModelId,
    paramValues,
    referenceAudio: state.referenceAudio,
    isUploadingReference: state.isUploadingReference,
    isGenerating: state.isGenerating,
    result: state.result,
    error: state.error,
    canGenerate: Boolean(selectedModel && selectedModel.status === "ready"),
    selectModel: (modelId: string) => dispatch({ type: "SELECT_MODEL", modelId }),
    setParam: (key: string, value: string | number | boolean) => {
      if (selectedModel) dispatch({ type: "SET_PARAM", modelId: selectedModel.id, key, value });
    },
    uploadReference,
    clearReference: () => dispatch({ type: "CLEAR_REFERENCE" }),
    dismissError: () => dispatch({ type: "DISMISS_ERROR" }),
    generate: generateAudio,
  };
}

export type GenerationSlot = ReturnType<typeof useGenerationSlot>;
