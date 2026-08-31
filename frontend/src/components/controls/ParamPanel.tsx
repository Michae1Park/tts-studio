import type { ParamSpec, ParamValues } from "../../api/types";
import ParamControl from "./ParamControl";

interface Props {
  schema: ParamSpec[];
  values: ParamValues;
  onChange: (key: string, value: string | number | boolean) => void;
}

export default function ParamPanel({ schema, values, onChange }: Props) {
  if (schema.length === 0) return null;

  return (
    <div className="space-y-4 rounded-lg border border-neutral-800 bg-neutral-900/50 p-3">
      <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">Parameters</span>
      <div className="space-y-4">
        {schema.map((spec) => (
          <ParamControl
            key={spec.key}
            spec={spec}
            value={values[spec.key] ?? spec.default}
            onChange={(value) => onChange(spec.key, value)}
          />
        ))}
      </div>
    </div>
  );
}
