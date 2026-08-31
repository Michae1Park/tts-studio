import { useRef } from "react";
import type { ReferenceAudioInfo } from "../../api/types";
import Spinner from "../common/Spinner";

interface Props {
  reference: ReferenceAudioInfo | null;
  isUploading: boolean;
  onUpload: (file: File) => void;
  onClear: () => void;
}

export default function ReferenceAudioUpload({ reference, isUploading, onUpload, onClear }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium uppercase tracking-wide text-neutral-400">
        Reference audio (voice cloning)
      </label>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = "";
        }}
      />
      {reference ? (
        <div className="flex items-center justify-between rounded-md border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm">
          <span className="truncate text-neutral-300">
            {reference.filename} ({reference.duration_s.toFixed(1)}s)
          </span>
          <button onClick={onClear} className="text-neutral-500 hover:text-neutral-300">
            Remove
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-neutral-700 px-3 py-2 text-sm text-neutral-400 hover:border-neutral-600 hover:text-neutral-300"
        >
          {isUploading && <Spinner className="h-3.5 w-3.5" />}
          {isUploading ? "Uploading..." : "Upload a reference clip"}
        </button>
      )}
    </div>
  );
}
