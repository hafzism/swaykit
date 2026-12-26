"use client";
import * as React from "react";

export type RibbonSaveProps = {
  label?: string;
  savedLabel?: string;
  defaultSaved?: boolean;
  saved?: boolean;
  onSavedChange?: (saved: boolean) => void;
  finish?: "cherry" | "ocean" | "pine";
  disabled?: boolean;
};
export default function RibbonSave({
  label = "Bookmark",
  savedLabel = "Bookmarked",
  defaultSaved = false,
  saved,
  onSavedChange,
  finish = "cherry",
  disabled = false,
}: RibbonSaveProps) {
  const [local, set] = React.useState(defaultSaved);
  const active = saved ?? local;
  return (
    <>
      <style>{`
 [data-sk-bookmark]{--felt:#d93320;--seam:#791712;max-width:100%;display:flex;box-sizing:border-box;align-items:center;justify-content:center;gap:16px;min-height:64px;padding:0 24px;position:relative;border-radius:7px 12px 12px 7px;cursor:pointer;border:1px solid #776850;background:repeating-linear-gradient(88deg,#0000 0 2px,#7b583708 2px 3px),linear-gradient(134deg,#fffaf1,#e9dcc3);color:#352922;font:600 17px Georgia,serif;letter-spacing:-.025em;box-shadow:inset 0 2px 1px #fff,0 2px #776c5c,0 4px #f8ead2,0 5px #907f69,0 7px #ead9bb,0 8px #655443,0 10px #f8e7cd,0 12px #664430,0 18px 14px #462d1c55;touch-action:manipulation;transition:transform .18s}
 [data-sk-bookmark=ocean]{--felt:#2466ac;--seam:#1d3255}
 [data-sk-bookmark=pine]{--felt:#278568;--seam:#144636}
 [data-sk-bookmark]:active{transform:translateY(4px)}
 [data-sk-bookmark] strong{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 [data-sk-bookmark] .sk-strap{flex:0 0 35px;position:relative;height:39px;align-self:flex-start;filter:drop-shadow(2px 4px 2px #24121166)}
 [data-sk-bookmark] .sk-strap i{position:absolute;inset:-1px 0 0;clip-path:polygon(0 0,100% 0,100% 100%,50% calc(100% - 11px),0 100%);background:linear-gradient(#0005,#fff3 5px,transparent 10px 66%,#0001 79%,#fff2),repeating-linear-gradient(60deg,#fff1 0 1px,#0001 1px 2px),var(--felt);transition:bottom .47s cubic-bezier(.19,.86,.2,1.52)}
 [data-sk-bookmark] .sk-strap i:before{content:"";position:absolute;inset:3px;border-inline:1px dashed #fffa}
 [data-sk-bookmark][aria-pressed=true] .sk-strap i{bottom:-56px}
 [data-sk-bookmark] .sk-strap svg{position:absolute;top:23px;left:5px;opacity:0;transition:opacity .18s}
 [data-sk-bookmark][aria-pressed=true] svg{opacity:1}
 [data-sk-bookmark]:focus-visible{outline:3px solid var(--felt);outline-offset:6px}
 [data-sk-bookmark]:disabled{opacity:.6;cursor:default}
 @media(prefers-reduced-motion:reduce){[data-sk-bookmark],[data-sk-bookmark] .sk-strap i,[data-sk-bookmark] .sk-strap svg{transition:none}}
 `}</style>
      <button
        type="button"
        data-sk-bookmark={finish}
        disabled={disabled}
        aria-pressed={active}
        aria-label={label || "Bookmark"}
        onClick={() => {
          if (saved === undefined) set(!active);
          onSavedChange?.(!active);
        }}
      >
        <span className="sk-strap" aria-hidden="true">
          <i />
          <svg width="25" height="25" viewBox="0 0 24 24">
            <path
              d="M5 12l5 5 9-10"
              stroke="white"
              strokeWidth="2.6"
              fill="none"
            />
          </svg>
        </span>
        <strong>{active ? savedLabel : label}</strong>
      </button>
    </>
  );
}
