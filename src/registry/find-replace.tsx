"use client";
import * as React from "react";
import {
  type DeskInput,
  useDesk,
  DeskFrame,
  gridDesk,
} from "../lib/desk-frame";

export type FindReplaceProps = DeskInput<string> & {
  sample?: string;
  find?: string;
  replacement?: string;
};
export default function FindReplace(props: FindReplaceProps) {
  const {
    label = "Find & replace",
    finish = "violet",
    disabled = false,
    sample = "Blue sky. Blue water.",
    find = "Blue",
    replacement = "Clear",
  } = props;

  const [value, change, field] = useDesk<string>(props, sample);

  const [needle, setNeedle] = React.useState(find),
    [withText, setWithText] = React.useState(replacement);
  const count = needle ? value.split(needle).length - 1 : 0;

  return (
    <DeskFrame
      variant="find-replace"
      label={label}
      finish={finish}
      disabled={disabled}
      style={{
        background: "var(--coat)",
        color: "white",
        padding: 11,
        borderRadius: 10,
      }}
    >
      {field}

      <div className="dk-line">
        <span className="dk-id dk-cut">{label}</span>
        <output className="dk-lit">{count} found</output>
      </div>
      <textarea
        aria-label="Document"
        value={value}
        onChange={(e) => change(e.target.value)}
        rows={2}
        style={{
          display: "block",
          marginBlock: 8,
          font: "16px/1.4 var(--serif)",
          height: 60,
        }}
      />
      <div style={gridDesk(2, 5)}>
        <input
          aria-label="Find"
          value={needle}
          onChange={(e) => setNeedle(e.target.value)}
          placeholder="Find"
        />
        <input
          aria-label="Replacement"
          value={withText}
          onChange={(e) => setWithText(e.target.value)}
          placeholder="With"
        />
        <button
          type="button"
          style={{ marginTop: 3 }}
          onClick={() => change(value.replace(needle, () => withText))}
          disabled={!count}
        >
          Replace
        </button>
        <button
          type="button"
          className="dk-on"
          style={{ marginTop: 3 }}
          onClick={() => change(value.split(needle).join(withText))}
          disabled={!count}
        >
          Replace all
        </button>
      </div>
    </DeskFrame>
  );
}
