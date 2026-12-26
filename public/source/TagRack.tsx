"use client";
import * as React from "react";

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

// React manages the displayed value. Follow a native form reset only after it
// has passed through any form-level preventDefault handler.
export function useFieldReset(
  ref: React.RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  reset: () => void,
) {
  React.useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    function restore(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && ref.current?.form === form) reset();
      });
    }
    form.addEventListener("reset", restore);
    return () => form.removeEventListener("reset", restore);
  });
}

export type TagRackProps = {
  label?: string;
  placeholder?: string;
  finish?: "chalk" | "carbon" | "rose";
  name?: string;
  initialTags?: string | readonly string[];
  tags?: readonly string[];
  disabled?: boolean;
  onTagsChange?: (tags: string[]) => void;
};

export default function TagRack({
  label = "Tags",
  name,
  finish = "chalk",
  initialTags = "Studio, Motion",
  placeholder = "Add a tag",
  tags,
  disabled = false,
  onTagsChange,
}: TagRackProps) {
  const [local, setLocal] = React.useState(() => choiceLabels(initialTags));
  const [draft, setDraft] = React.useState("");
  const input = React.useRef<HTMLInputElement>(null);
  const tray = React.useRef<HTMLDivElement>(null);
  const list = tags ? choiceLabels(tags) : local;
  const caption = label.trim() || "Tags";
  const hint = React.useId();
  useFieldReset(input, () => {
    setLocal(choiceLabels(initialTags));
    setDraft("");
  });
  React.useEffect(() => {
    const el = tray.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [list.length]);
  function change(next: string[]) {
    if (disabled) return;
    if (tags === undefined) setLocal(next);
    onTagsChange?.(next);
  }
  function add(text: string) {
    const extra = choiceLabels(text);
    if (!extra.length) return;
    const next = choiceLabels([...list, ...extra]);
    if (next.length !== list.length) change(next);
    setDraft("");
  }
  function remove(index: number) {
    if (index < 0 || disabled) return;
    change(list.filter((_, i) => i !== index));
    input.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <style>{`
 [data-sk-tag]{
 --case:#eeeade;--edge:#a6a498;--tray:#c3c0b7;--ink:#332f2b;--stroke:#e0ded6;
 background:linear-gradient(110deg,#fff3,#0001),var(--case);border-radius:16px;
 border:1px solid var(--edge);box-shadow:inset 0 1px #fffc,inset 1px 0 #fff7,0 4px var(--edge),0 6px 4px #21170b59,0 17px 23px -6px #29201655;
 width:326px;max-width:100%;min-width:0;box-sizing:border-box;container-type:inline-size;
 padding:11px;display:block;position:relative;color:var(--ink);font:650 14px/1.3 system-ui,sans-serif;
 -webkit-tap-highlight-color:transparent
 }
 [data-sk-tag=carbon]{--case:#384149;--edge:#1d1c1f;--tray:#1c2025;--ink:#fbfbfb;--stroke:#56585d}
 [data-sk-tag=rose]{--case:#f4c2b2;--edge:#a0675c;--tray:#d8927e;--ink:#502820;--stroke:#dfa692}
 [data-sk-tag][aria-disabled=true]{opacity:.65}
 [data-sk-tag] *{box-sizing:border-box}
 [data-sk-tag] .sk-tag-head{
 display:flex;align-items:center;justify-content:space-between;gap:12px;
 text-transform:uppercase;font:700 11px/1 ui-monospace,monospace;letter-spacing:.12em;padding:0 4px 10px
 }
 [data-sk-tag] .sk-tag-head b{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 [data-sk-tag] .sk-tag-head:before,[data-sk-tag] .sk-tag-head:after{
 content:"";display:block;flex:none;width:10px;height:10px;box-sizing:border-box;border:1px solid #534e4677;
 background:linear-gradient(45deg,transparent 38%,#4d4a44 42% 53%,#fff 57%,transparent 62%),linear-gradient(#fbf9f7,#8c877d 70%,#b4b2ae);
 border-radius:50%;box-shadow:0 1px #fff5,0 -1px #0006
 }
 [data-sk-tag] .sk-tag-head:after{transform:rotate(70deg)}
 [data-sk-tag] .sk-tag-tray{
 display:block;position:relative;background:linear-gradient(#0001,#fff0),var(--tray);padding:0 8px 8px;border-radius:10px;
 box-shadow:inset 0 2px 4px #0006,0 1px #fff7
 }
 [data-sk-tag] .sk-tag-list{
 display:flex;align-content:flex-start;align-items:center;flex-wrap:wrap;gap:6px;padding:10px 0;
 min-height:54px;max-height:120px;overflow:auto;scrollbar-width:thin
 }
 [data-sk-tag] .sk-tag-list:empty{display:none}
 [data-sk-tag] .sk-tag-list:empty+.sk-tag-entry{margin-top:8px}
 [data-sk-tag] .sk-tag-tray:has(.sk-tag-list:empty){padding-top:1px}
 [data-sk-tag] button{
 position:relative;margin:0;padding:0;border:0;appearance:none;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;
 width:44px;height:44px;flex:none;background:none;border-radius:6px
 }
 [data-sk-tag] button:disabled{cursor:default}
 [data-sk-tag] .sk-tag-list button{
 width:auto;min-width:72px;max-width:100%;font:700 13px/1 ui-monospace,monospace;letter-spacing:-.03em;
 filter:drop-shadow(1px 2px 0 #20170c67) drop-shadow(1px 4px 2px #0002);transition:transform .22s;
 color:#28231d;isolation:isolate;padding:0 9px 0 13px;gap:8px;transform:rotate(-2deg);
 --tag:#ffbf4c
 }
 [data-sk-tag] .sk-tag-list button:before{
 position:absolute;content:"";inset:3px 0;z-index:-1;clip-path:polygon(0 50%,11px 0,100% 0,100% 100%,11px 100%);
 border-radius:4px;background:linear-gradient(120deg,#fff2,#fff0 66%,#0001),var(--tag);box-shadow:inset 0 2px 0 #fff5,inset 0 -2px 0 #0002
 }
 [data-sk-tag] .sk-tag-list button:nth-child(4n+2){--tag:#7dc8b7;transform:rotate(1.5deg)}
 [data-sk-tag] .sk-tag-list button:nth-child(4n+3){--tag:#ff9c7e}
 [data-sk-tag] .sk-tag-list button:nth-child(4n+4){--tag:#b0bffc;transform:rotate(2deg)}
 [data-sk-tag] .sk-tag-list button:enabled:is(:hover,:focus-visible){transform:translateY(-3px) rotate(0)}
 [data-sk-tag] .sk-tag-list button:enabled:active{transform:translateY(1px)}
 [data-sk-tag] .sk-tag-list span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 [data-sk-tag] .sk-tag-list i{flex:none;width:10px;height:10px;border-radius:50%;
 border:2px solid #e6dcbf;box-shadow:0 0 0 1px #776443,inset 0 2px #251d19;background:#403734}
 [data-sk-tag] svg{flex:none}
 [data-sk-tag] .sk-tag-entry{
 background:linear-gradient(#eae8e3,#fff);border-radius:6px;display:flex;align-items:center;gap:5px;
 box-shadow:inset 0 1px 2px #0005,0 1px 0 #0003,0 2px 2px #0003
 }
 [data-sk-tag] .sk-tag-entry button{color:#fff;padding:7px}
 [data-sk-tag] .sk-tag-entry button:disabled{opacity:.65}
 [data-sk-tag] .sk-tag-entry button:enabled:active{transform:translateY(1px)}
 [data-sk-tag] .sk-tag-entry svg{
 width:100%;height:100%;padding:5px;background:linear-gradient(#5a5551,#262524);border-radius:4px;
 box-shadow:0 2px 1px #000,inset 0 1px #777
 }
 [data-sk-tag] input{
 outline:none;padding:0 0 0 12px;display:block;width:100%;height:44px;min-width:0;background:transparent;
 font:500 16px/1.2 system-ui,sans-serif;letter-spacing:-.03em;color:#191817;
 border:none;border-radius:0;appearance:none
 }
 [data-sk-tag] input[type=hidden]{display:none}
 [data-sk-tag] input::placeholder{color:#5b5855}
 [data-sk-tag] .sk-tag-entry:focus-within,[data-sk-tag] .sk-tag-list button:focus-visible{outline:3px solid #1961ea;outline-offset:2px}
 @media(prefers-reduced-motion:reduce){[data-sk-tag] .sk-tag-list button{transition:none}}
 `}</style>
      <div
        data-sk-tag={finish}
        role="group"
        aria-label={caption}
        aria-disabled={disabled}
      >
        <div className="sk-tag-head" aria-hidden="true">
          <b>
            {caption} · {list.length}
          </b>
        </div>
        <div className="sk-tag-tray">
          <div className="sk-tag-list" ref={tray}>
            {list.map((tag, i) => (
              <button
                key={tag}
                type="button"
                aria-label={"Remove " + tag}
                disabled={disabled}
                onClick={() => remove(i)}
              >
                <i aria-hidden="true" />
                <span>{tag}</span>
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M2 2l8 8M2 10l8-8" />
                </svg>
              </button>
            ))}
          </div>
          <div className="sk-tag-entry">
            <input
              type="text"
              ref={input}
              placeholder={placeholder}
              value={draft}
              aria-label={caption}
              aria-describedby={hint}
              disabled={disabled}
              autoComplete="off"
              enterKeyHint="done"
              onChange={(e) => {
                const raw = e.currentTarget.value;
                if (
                  (e.nativeEvent as InputEvent).isComposing ||
                  !raw.includes(",")
                ) {
                  setDraft(raw);
                  return;
                }
                const index = raw.lastIndexOf(",");
                add(raw.slice(0, index));
                setDraft(raw.slice(index + 1));
              }}
              onKeyDown={(e) => {
                if (disabled || e.nativeEvent.isComposing) return;
                if (e.key === "Enter" && draft.trim()) {
                  e.preventDefault();
                  add(draft);
                }
                if (e.key === "Backspace" && !draft && !e.repeat)
                  remove(list.length - 1);
              }}
            />
            <button
              type="button"
              aria-label="Add tag"
              disabled={disabled || !draft.trim()}
              onClick={() => {
                add(draft);
                input.current?.focus({ preventScroll: true });
              }}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
              >
                <path d="M12 3v18M3 12h18" />
              </svg>
            </button>
          </div>
          <span hidden id={hint}>
            Enter or comma adds a tag. Backspace removes the last tag when this
            field is empty.
          </span>
          {name &&
            list.map((tag) => (
              <input
                type="hidden"
                key={tag}
                name={name}
                disabled={disabled}
                value={tag}
              />
            ))}
        </div>
      </div>
    </>
  );
}
