"use client";
import * as React from "react";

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

export type InboxDropProps = {
  label?: string;
  name?: string;
  multiple?: boolean;
  required?: boolean;
  disabled?: boolean;
  finish?: "manila" | "spruce" | "iris";
  onFilesChange?: (files: File[]) => void;
};

export default function InboxDrop(props: InboxDropProps) {
  return <Folder key={String(props.multiple)} {...props} />;
}
function Folder({
  label = "Add files",
  name,
  multiple = true,
  required = false,
  disabled = false,
  finish = "manila",
  onFilesChange,
}: InboxDropProps) {
  const field = React.useRef<HTMLInputElement>(null);
  const [files, setFiles] = React.useState<File[]>([]);
  const [drag, setDrag] = React.useState(false);
  const [issue, setIssue] = React.useState("");
  const status = React.useId();
  const caption = label.trim() || "Choose files";
  useFieldReset(field, () => {
    setFiles([]);
    setIssue("");
    setDrag(false);
  });
  function sync(file: HTMLInputElement) {
    const selection = Array.from(file.files || []);
    setFiles(selection);
    setIssue("");
    onFilesChange?.(selection);
  }
  // Reflect dropped files in the native control, so form submissions match
  // the displayed selection. No file contents are read or transmitted here.
  function drop(e: React.DragEvent) {
    e.preventDefault();
    setDrag(false);
    const input = field.current;
    if (!input || disabled || input.matches(":disabled")) return;
    const list = e.dataTransfer.files;
    if (!list.length || (!multiple && list.length > 1)) {
      setIssue(!list.length ? "Choose a file" : "Choose one file");
      return;
    }
    try {
      input.files = list;
    } catch {
      setIssue("Tap the folder to choose files");
      return;
    }
    sync(input);
  }
  function clear() {
    const input = field.current;
    if (!input || disabled) return;
    input.value = "";
    sync(input);
    input.focus({ preventScroll: true });
  }
  return (
    <>
      <style>{`
 [data-sk-inbox]{--face:#ffce67;--gold:#dd9223;--back:#ebac45;--ink:#4c2c09;
 width:265px;max-width:100%;min-width:0;display:block;box-sizing:border-box;position:relative;container-type:inline-size;
 user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;
 color:var(--ink);font:650 15px/1.3 system-ui,sans-serif;letter-spacing:-.04em}
 [data-sk-inbox=spruce]{--face:#81c8a9;--gold:#2c845d;--back:#5aa37f;--ink:#072c22}
 [data-sk-inbox=iris]{--face:#c1adff;--gold:#705cc5;--back:#8e7ce3;--ink:#240f57}
 [data-sk-inbox][aria-disabled=true]{opacity:.6}
 [data-sk-inbox] *{box-sizing:border-box}
 [data-sk-inbox] label{
 display:block;position:relative;width:100%;height:clamp(138px,63cqw,166px);perspective:460px;isolation:isolate;
 background:linear-gradient(130deg,#fff3,#0001),var(--back);
 border:1px solid #321a0033;box-shadow:inset 0 1px 1px #fff7,0 5px 0 var(--gold),1px 8px 4px -1px #22170052,2px 21px 29px -11px #1d150b6e;
 border-radius:4px 14px 13px 13px;cursor:pointer;margin-top:16px
 }
 [data-sk-inbox] label::before{
 content:"";position:absolute;left:-1px;top:-16px;width:46%;height:17px;
 background:linear-gradient(140deg,#fff3,#fff1),var(--back);
 border-top:1px solid #22100038;border-radius:9px 9px 0 0;
 transform:skewX(23deg);transform-origin:bottom left;
 box-shadow:inset 1px 1px 1px #fff7
 }
 [data-sk-inbox] label::after{
 content:"";position:absolute;top:9%;right:7%;left:7%;height:26%;border-radius:7px;
 background:repeating-linear-gradient(#0001 0 2px,#fff1 2px 4px);opacity:.5;z-index:-1
 }
 [data-sk-inbox] .sk-inbox-page{
 position:absolute;inset:6% 7% 0;border-radius:6px 6px 11px 11px;font-style:normal;
 color:#4e515a;background:repeating-linear-gradient(transparent 0 13px,#13202d1f 13px 14px) center 24px/85% 100px no-repeat,
 linear-gradient(120deg,#fff 32%,#dddcd8);
 padding:12px clamp(8px,5cqw,15px);box-shadow:0 -2px 5px #39250830,inset 0 1px 1px #fff8;
 transition:transform .27s cubic-bezier(.25,.75,.3,1.2);transform:rotate(1.5deg);
 }
 [data-sk-inbox] i.sk-inbox-page{transform:rotate(-3deg) translateY(-5px);filter:brightness(.94)}
 [data-sk-inbox] .sk-inbox-page strong{
 display:block;width:100%;white-space:nowrap;text-overflow:ellipsis;overflow:hidden;
 font:600 12px/1.25 ui-monospace,monospace;letter-spacing:0
 }
 [data-sk-inbox] .sk-inbox-page strong:empty{
 height:9px;width:48%;border-radius:2px;background:linear-gradient(90deg,var(--gold) 0 12%,transparent 12% 16%,#bdc0c6 16%);
 }
 [data-sk-inbox] .sk-inbox-front{
 position:absolute;inset:31% -2px -2px;border:1px solid #25180130;
 background:linear-gradient(130deg,#fff3 8%,#fff0 50%,#3816000f 77%,#fff2),linear-gradient(var(--face) 0 85%,var(--gold) 120%);
 transform-origin:bottom center;transform:rotateX(-5deg);border-radius:11px 11px 13px 13px;
 display:flex;align-items:center;padding:0 14px;gap:10px;box-shadow:inset 0 2px 2px #fff7,0 -6px 9px #3017041a;
 transition:transform .23s ease
 }
 [data-sk-inbox] .sk-inbox-front:after{
 content:"";position:absolute;inset:auto 4px 6px;height:2px;box-shadow:0 1px #fff5;background:#4c27001c
 }
 [data-sk-inbox] .sk-inbox-front svg{
 display:block;flex:none;width:37px;height:37px;padding:8px;border:1px solid #0001;border-radius:50%;background:linear-gradient(#0001,#fff2);
 box-shadow:inset 0 2px 3px #25160d29,0 1px 0 #fff8
 }
 [data-sk-inbox] .sk-inbox-front span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-inline-end:12px}
 [data-sk-inbox] [data-picked] .sk-inbox-front span{padding-inline-end:32px}
 [data-sk-inbox] input{display:block;opacity:0;position:absolute;inset:0;width:100%;height:100%;z-index:2;cursor:pointer}
 [data-sk-inbox] input:disabled,[data-sk-inbox][aria-disabled=true] label{cursor:default}
 [data-sk-inbox] [data-picked] .sk-inbox-page:not(i){transform:rotate(0)}
 [data-sk-inbox] label:is([data-over],:focus-within,:active) .sk-inbox-page:not(i){transform:translateY(-12px) rotate(-2deg)}
 [data-sk-inbox] label:is([data-over],:focus-within,:active) .sk-inbox-front{transform:rotateX(-28deg)}
 @media(hover:hover){
 [data-sk-inbox][aria-disabled=false] label:hover .sk-inbox-page:not(i){transform:translateY(-14px) rotate(-2deg)}
 [data-sk-inbox][aria-disabled=false] label:hover .sk-inbox-front{transform:rotateX(-24deg)}
 }
 [data-sk-inbox] button{
 padding:0;appearance:none;border:none;background:none;
 position:absolute;right:3%;bottom:calc(34% - 22px);height:44px;width:44px;display:grid;place-items:center;
 color:inherit;cursor:pointer;z-index:3;border-radius:50%;touch-action:manipulation
 }
 [data-sk-inbox] button svg{padding:5px;border-radius:50%;background:#fff6;box-shadow:inset 0 1px 1px #fff,0 2px 3px #0003}
 [data-sk-inbox] label:has(input:focus-visible),[data-sk-inbox] button:focus-visible{outline:3px solid #1463e5;outline-offset:4px}
 @media(prefers-reduced-motion:reduce){[data-sk-inbox] .sk-inbox-page,[data-sk-inbox] .sk-inbox-front{transition:none}}
 `}</style>
      <div
        data-sk-inbox={finish}
        aria-disabled={disabled}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDrag(true);
        }}
        onDragLeave={(e) => {
          if (!(
            e.relatedTarget instanceof Node &&
            e.currentTarget.contains(e.relatedTarget)
          ))
            setDrag(false);
        }}
        onDrop={drop}
      >
        <label
          data-picked={files.length || undefined}
          data-over={drag || undefined}
        >
          <i className="sk-inbox-page" aria-hidden="true" />
          <span className="sk-inbox-page" aria-hidden="true">
            <strong>{files[0]?.name}</strong>
          </span>
          <span className="sk-inbox-front">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path
                d={
                  files.length
                    ? "m4 12 5 5L20 6"
                    : "M12 3v13M5 10l7-7 7 7M4 17v3h16v-3"
                }
              />
            </svg>
            <span id={status} role="status">
              {issue ||
                (files.length
                  ? files.length + " file" + (files.length > 1 ? "s" : "")
                  : caption)}
            </span>
          </span>
          <input
            type="file"
            name={name}
            aria-label={caption}
            aria-describedby={status}
            ref={field}
            multiple={multiple}
            disabled={disabled}
            required={required}
            onChange={(e) => sync(e.currentTarget)}
          />
        </label>
        {files.length > 0 && !disabled && (
          <button type="button" aria-label="Clear files" onClick={clear}>
            <svg
              aria-hidden="true"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M5 5l14 14M5 19 19 5" />
            </svg>
          </button>
        )}
      </div>
    </>
  );
}
