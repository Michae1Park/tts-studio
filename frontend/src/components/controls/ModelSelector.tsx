import type { ModelInfo } from "../../api/types";

interface Props {
  models: ModelInfo[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function ModelSelector({ models, selectedId, onSelect }: Props) {
  return (
    <div className="space-y-2">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-400">Model</label>
      <div className="grid gap-2">
        {models.map((model) => {
          const isSelected = model.id === selectedId;
          const isDisabled = model.status !== "ready";
          return (
            <button
              key={model.id}
              disabled={isDisabled}
              onClick={() => onSelect(model.id)}
              title={isDisabled ? model.error ?? "Unavailable" : undefined}
              className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                isSelected
                  ? "border-emerald-500/60 bg-emerald-500/10"
                  : "border-neutral-800 bg-neutral-900 hover:border-neutral-700"
              } ${isDisabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-neutral-100">{model.display_name}</span>
                {isDisabled && (
                  <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] uppercase text-neutral-400">
                    unavailable
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-neutral-400">{model.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
