export default function EmptyState() {
  return (
    <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-2 text-center text-neutral-600">
      <p className="text-sm">No audio yet</p>
      <p className="text-xs">Pick a model, enter some text, and hit Generate.</p>
    </div>
  );
}
