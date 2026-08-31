import type { ReactNode } from "react";

export default function TwoPaneLayout({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 gap-6 p-6 lg:grid-cols-[420px_1fr]">
      <div className="space-y-5">{left}</div>
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/30 p-6">{right}</div>
    </div>
  );
}
