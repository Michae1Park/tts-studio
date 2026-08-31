import { useState } from "react";
import CompareView from "./components/compare/CompareView";
import SingleGenerateView from "./components/single/SingleGenerateView";

type Mode = "single" | "compare";

export default function App() {
  const [mode, setMode] = useState<Mode>("single");

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-6">
        <div>
          <h1 className="text-lg font-semibold text-neutral-100">TTS Lab</h1>
          <p className="text-xs text-neutral-500">Experiment with open-source TTS models and their parameters.</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-neutral-800 bg-neutral-900 p-1">
          {(["single", "compare"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-md px-3 py-1.5 text-sm capitalize transition-colors ${
                mode === m ? "bg-emerald-600 text-white" : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </header>

      {mode === "single" ? <SingleGenerateView /> : <CompareView />}
    </div>
  );
}
