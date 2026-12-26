"use client";

import {
  KitPanel,
  useEntry,
  type KitProps,
  bound,
  sequence,
} from "../lib/kit-panel";
import { clockTime } from "../lib/kit-date";
import { choiceLabels } from "../lib/choice-labels";

export type SlotPickerProps = KitProps<string> & {
  hour?: number;
  interval?: number;
  blocked?: string;
};
export default function SlotPicker(props: SlotPickerProps) {
  const {
    label = "Available times",
    finish = "ocean",
    hour = 9,
    interval = 30,
    blocked = "09:30, 11:00",
  } = props;
  const [entry, update, field] = useEntry(props, "");

  const slots = sequence(9).map((i) =>
    clockTime(
      Math.floor(bound(hour, 0, 19)) * 60 +
        i * Math.round(bound(interval, 1, 30)),
    ),
  );

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="slot-picker"
      accent="#c0ecff"
    >
      {field}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,minmax(0,1fr))",
          gap: 7,
        }}
      >
        {slots.map((time) => (
          <button
            style={{
              font: "bold clamp(11px,5cqw,16px) monospace",
              padding: 2,
              borderRadius: 23,
            }}
            key={time}
            type="button"
            disabled={choiceLabels(blocked).includes(time)}
            aria-pressed={time === entry}
            onClick={() => update(entry === time ? "" : time)}
          >
            {time}
          </button>
        ))}
      </div>
    </KitPanel>
  );
}
