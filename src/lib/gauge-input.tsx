import * as React from "react";
import { useFieldReset } from "./field-state";

export type GaugeInputProps = {
  label?: string;
  name?: string;
  value?: number;
  defaultValue?: number;
  disabled?: boolean;
  onValueChange?: (value: number) => void;
};
export function useGauge(
  props: GaugeInputProps,
  lo: number,
  hi: number,
  initial: number,
  description: string,
) {
  const {
    label,
    name,
    disabled = false,
    value,
    defaultValue = initial,
    onValueChange,
  } = props;
  const [local, setLocal] = React.useState(defaultValue);
  const field = React.useRef<HTMLInputElement>(null);
  const drag = React.useRef<number | null>(null);
  useFieldReset(field, () => setLocal(defaultValue));
  function clamp(n: number) {
    return Number.isFinite(n)
      ? Math.max(lo, Math.min(hi, Math.round(n)))
      : initial;
  }
  const current = clamp(value ?? local);
  function update(n: number) {
    const next = clamp(n);
    if (disabled || next === current) return;
    if (value === undefined) setLocal(next);
    onValueChange?.(next);
  }
  function control(unit: string) {
    return (
      <input
        type="range"
        min={lo}
        max={hi}
        step={1}
        name={name}
        ref={field}
        aria-label={label?.trim() || description}
        aria-valuetext={current + unit}
        value={current}
        disabled={disabled}
        onChange={(e) => update(+e.currentTarget.value)}
      />
    );
  }
  function handlers(seek: (x: number, y: number) => number) {
    function move(event: React.PointerEvent) {
      if (event.pointerId === drag.current)
        update(seek(event.clientX, event.clientY));
    }
    return {
      onPointerDown(event: React.PointerEvent) {
        if (!event.isPrimary || event.button !== 0 || disabled) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = event.pointerId;
        field.current?.focus({ preventScroll: true });
        move(event);
      },
      onPointerMove: move,
      onLostPointerCapture(event: React.PointerEvent) {
        if (event.pointerId === drag.current) drag.current = null;
      },
    };
  }
  return { control, current, handlers, update, disabled };
}
