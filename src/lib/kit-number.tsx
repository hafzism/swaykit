import * as React from "react";
import { bound } from "./kit-panel";
export const tidy = (n: number) =>
  Number(Number.isFinite(n) ? n.toFixed(6) : 0);
export function DecimalField({
  title,
  value,
  max = 999999,
  min = 0,
  set,
  step = "any",
}: {
  title: string;
  value: number;
  min?: number;
  max?: number;
  set: (n: number) => void;
  step?: "any" | number;
}) {
  const [draft, edit] = React.useState<string | null>(null);
  const read = bound(value, min, max);
  return (
    <input
      aria-label={title}
      type="number"
      inputMode={step === 1 ? "numeric" : "decimal"}
      value={draft ?? tidy(read)}
      min={min}
      max={max}
      step={step}
      onChange={(e) => {
        edit(e.target.value);
        const n = e.target.valueAsNumber;
        if (Number.isFinite(n))
          set(step === 1 ? Math.round(bound(n, min, max)) : bound(n, min, max));
      }}
      onBlur={() => edit(null)}
    />
  );
}
