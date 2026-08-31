import { useElapsedTimer } from "../../hooks/useElapsedTimer";
import Spinner from "../common/Spinner";

interface Props {
  disabled: boolean;
  isGenerating: boolean;
  onClick: () => void;
  label?: string;
}

export default function GenerateButton({ disabled, isGenerating, onClick, label = "Generate" }: Props) {
  const elapsedMs = useElapsedTimer(isGenerating);

  return (
    <button
      onClick={onClick}
      disabled={disabled || isGenerating}
      className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-neutral-800 disabled:text-neutral-500"
    >
      {isGenerating && <Spinner />}
      {isGenerating ? `Generating... ${(elapsedMs / 1000).toFixed(1)}s` : label}
    </button>
  );
}
