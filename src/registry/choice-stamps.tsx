"use client";

import { KitPanel, useEntry, type KitProps } from "../lib/kit-panel";
import { choiceLabels } from "../lib/choice-labels";

export type ChoiceStampsProps = KitProps<string[]> & { options?: string };
export default function ChoiceStamps(props: ChoiceStampsProps) {
  const {
    label = "Interests",
    finish = "cherry",
    options = "Art, Type, Film, Food, Travel, Music",
  } = props;
  const [entry, update, field] = useEntry(props, []);

  const list = choiceLabels(options).slice(0, 6);

  return (
    <KitPanel
      title={label}
      finish={finish}
      disabled={props.disabled}
      variant="choice-stamps"
      accent="#ffea9c"
    >
      {field}

      <style>{`fieldset[data-sk-kit=choice-stamps] button{font:italic 700 16px Georgia;background:repeating-radial-gradient(circle at 50% 180%,#1d140908 0 1px,transparent 1px 6px),#fff9da;box-shadow:0 2px 2px #13101060;min-height:61px;border:3px dotted #afab96;border-radius:0;position:relative}
fieldset[data-sk-kit=choice-stamps] button:nth-child(even){rotate:-1.5deg}
fieldset[data-sk-kit=choice-stamps] button[aria-pressed=true]::after{content:"✓";border:2px solid;border-radius:50%;line-height:21px;width:21px;position:absolute;top:-6px;right:-5px;color:#523100;background:#f8c352;rotate:10deg;box-shadow:1px 1px 4px #0006}`}</style>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 9,
        }}
      >
        {list.map((opt) => (
          <button
            type="button"
            key={opt}
            aria-pressed={entry.includes(opt)}
            onClick={() =>
              update(
                entry.includes(opt)
                  ? entry.filter((v) => v !== opt)
                  : [...entry, opt],
              )
            }
          >
            {opt}
          </button>
        ))}
      </div>
    </KitPanel>
  );
}
