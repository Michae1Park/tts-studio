import type { ParamSpec } from "../../api/types";

interface Props {
  spec: ParamSpec;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
}

function Field({ spec, children }: { spec: ParamSpec; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <label className="text-xs font-medium text-neutral-300">{spec.label}</label>
      </div>
      {children}
      {spec.help_text && <p className="text-[11px] text-neutral-500">{spec.help_text}</p>}
    </div>
  );
}

export default function ParamControl({ spec, value, onChange }: Props) {
  switch (spec.type) {
    case "number":
      return (
        <Field spec={spec}>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={spec.min ?? 0}
              max={spec.max ?? 1}
              step={spec.step ?? 0.01}
              value={Number(value)}
              onChange={(e) => onChange(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
            <span className="w-14 shrink-0 text-right text-xs tabular-nums text-neutral-400">
              {Number(value)}
            </span>
          </div>
        </Field>
      );
    case "select":
      return (
        <Field spec={spec}>
          <select
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm text-neutral-100 outline-none focus:border-emerald-500/60"
          >
            {(spec.options ?? []).map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>
      );
    case "boolean":
      return (
        <Field spec={spec}>
          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => onChange(e.target.checked)}
              className="h-4 w-4 accent-emerald-500"
            />
            {Boolean(value) ? "On" : "Off"}
          </label>
        </Field>
      );
    case "text":
      return (
        <Field spec={spec}>
          {spec.multiline ? (
            <textarea
              value={String(value)}
              onChange={(e) => onChange(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm text-neutral-100 outline-none focus:border-emerald-500/60"
            />
          ) : (
            <input
              type="text"
              value={String(value)}
              onChange={(e) => onChange(e.target.value)}
              className="w-full rounded-md border border-neutral-800 bg-neutral-900 px-2 py-1.5 text-sm text-neutral-100 outline-none focus:border-emerald-500/60"
            />
          )}
        </Field>
      );
    default:
      return null;
  }
}
