"use client";
import * as React from "react";

export type NavFinish = "lacquer" | "atlantic" | "moss";
export type NavBase = {
  finish?: NavFinish;
  label?: string;
  disabled?: boolean;
};
export type NavList = NavBase & {
  options?: string | readonly string[];
};
export function NavSurface({ css }: { css: string }) {
  return (
    <style>{`
:where([data-sk-nav]){--accent:#af3015;--bright:#ff7c46;--deep:#73230c;--shine:inset 0 1px 1px #fff9,inset 0 -1px 2px #12080133;--lift:0 1px 0 #fff8 inset,0 3px 0 #847e71,0 6px 8px #2a1e1138;--cast:inset 0 1px 2px #fff9,inset 0 -2px 3px #18120b26,0 1px 0 #7c776f,0 3px 0 #46433e,0 6px 6px #18130a26,0 15px 23px #1d120e26;--paper:linear-gradient(172deg,#fdfdf9,#d9d7cc);display:block;isolation:isolate;position:relative;width:324px;max-width:100%;min-width:0;box-sizing:border-box;color:#29241f;font:600 13px/1.22 system-ui,sans-serif;letter-spacing:-.015em;text-align:left;container-type:inline-size;color-scheme:light;direction:ltr}
[data-sk-nav][data-finish=atlantic]{--accent:#1645b3;--bright:#5986ff;--deep:#0b2161}
[data-sk-nav][data-finish=moss]{--accent:#156655;--bright:#36b397;--deep:#09412d}
:where([data-sk-nav]) *,[data-sk-nav] *::after,[data-sk-nav] *::before{box-sizing:border-box}
:where([data-sk-nav]) :is(button,input){color:inherit;font:inherit;letter-spacing:inherit;text-transform:none;background:none;box-shadow:none;min-width:0;margin:0;border:0;padding:0}
:where([data-sk-nav]) button{display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .13s,box-shadow .13s}
:where([data-sk-nav]) button:enabled:active{transform:translateY(2px)}
:where([data-sk-nav]) button:disabled{cursor:default;opacity:.54}
:where([data-sk-nav]) :is(button,input):focus-visible{outline:3px solid #1d79ff;outline-offset:-3px;z-index:3}
:where([data-sk-nav]) svg{flex-shrink:0}
:where([data-sk-nav]) .sk-n-cut{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}
:where([data-sk-nav]) .sk-n-mono{font:bold 11px/1.3 ui-monospace,monospace;letter-spacing:.055em;text-transform:uppercase}
${css}
@media (prefers-reduced-motion:reduce){[data-sk-nav] *{transition:none!important;animation:none!important}}
`}</style>
  );
}
const navPaths = {
  folder: "M2 6V4h7l2 2h10v4M2 8v11h18l2-9H5L3 19",
  file: "M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 16h5",
  home: "M3 11l9-8 9 8M6 9v11h4v-6h4v6h4V9",
  next: "M8 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  up: "M5 15l7-7 7 7",
  right: "M4 12h15m-6-6 6 6-6 6",
  left: "M20 12H5m6-6-6 6 6 6",
  return: "M20 5v10H5m6-6-6 6 6 6",
  close: "M6 6l12 12M6 18 18 6",
  plus: "M4 12h16M12 4v16",
  check: "M3 12l6 6L21 5",
  search: "M16 16l5 5M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0",
  reset: "M4 5v6h6M4 11a8 8 0 1 1 2 7",
};
export function NavIcon({
  name,
  size = 16,
}: {
  name: keyof typeof navPaths;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={navPaths[name]} />
    </svg>
  );
}

// The playground stores strings. Arrays also allow commas within a label.
export function choiceLabels(options: string | readonly string[]): string[] {
  const list = typeof options === "string" ? options.split(",") : options;
  return [...new Set(list.map((label) => label.trim()).filter(Boolean))];
}

export type FileTreeProps = NavList & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (path: string) => void;
  expanded?: boolean;
};
type Branch = {
  key: string;
  name: string;
  children: Map<string, Branch>;
  file?: string;
};
function branches(options: FileTreeProps["options"]) {
  const tree = new Map<string, Branch>();
  for (const file of choiceLabels(options ?? "")) {
    let parent = tree,
      path = "";
    const parts = file.split("/").filter(Boolean).slice(0, 64);
    parts.forEach((name, i) => {
      path = path ? path + "/" + name : name;
      const leaf = i === parts.length - 1;
      const key = (leaf ? "file:" : "dir:") + path;
      if (!parent.has(key))
        parent.set(key, {
          key,
          name,
          children: new Map(),
          file: leaf ? file : undefined,
        });
      parent = parent.get(key)!.children;
    });
  }
  return tree;
}

export default function FileTree({
  label = "Project",
  options = "Photos/June.raw, Photos/Jetty.raw, Cover.pdf",
  finish = "lacquer",
  disabled = false,
  expanded = true,
  value,
  defaultValue,
  onValueChange,
}: FileTreeProps) {
  const [switched, toggle] = React.useState<Set<string>>(() => new Set());
  const [current, choose] = React.useState(defaultValue);
  const list = React.useMemo(() => branches(options), [options]);
  function row({ key, file, children, name }: Branch): React.ReactNode {
    const open = expanded !== switched.has(key);
    const active = file !== undefined && file === (value ?? current);
    return (
      <li key={key}>
        <button
          type="button"
          disabled={disabled}
          aria-current={active ? "true" : undefined}
          aria-expanded={!file ? open : undefined}
          title={file ?? name}
          onClick={() => {
            if (file) {
              if (value === undefined) choose(file);
              onValueChange?.(file);
            } else
              toggle((prev) => {
                const next = new Set(prev);
                if (next.has(key)) next.delete(key);
                else next.add(key);
                return next;
              });
          }}
        >
          <NavIcon name={file ? "file" : "folder"} size={18} />
          <span className="sk-n-cut">{name}</span>
          {!file && <NavIcon name={open ? "down" : "next"} />}
        </button>
        {open && !file && <ul>{Array.from(children.values(), row)}</ul>}
      </li>
    );
  }
  return (
    <div
      data-sk-nav="tree"
      data-finish={finish}
      role="group"
      aria-label={label || "Files"}
    >
      <NavSurface
        css={`
          [data-sk-nav="tree"] {
            width: 288px;
            padding: 7px 7px 9px;
            box-shadow: var(--cast);
            border-radius: 10px;
            background: linear-gradient(#e2ac55, #e3a74d 25%, #f1c26a);
            border: 1px solid #ab782f;
          }
          [data-sk-nav="tree"] header {
            padding: 5px 9px;
            transform: rotate(-1deg);
            max-width: 82%;
            width: max-content;
            position: relative;
            margin: -17px 0 10px 3px;
            background: #fffbed;
            box-shadow: 0 2px 5px #5b320e59;
            color: #592f17;
          }
          [data-sk-nav="tree"] ul {
            list-style: none;
            margin: 0;
            padding: 0;
          }
          [data-sk-nav="tree"] > ul {
            position: relative;
            background:
              repeating-linear-gradient(#0000 0 43px, #bdc4c0 43px 44px),
              #fffcef;
            box-shadow:
              0 -3px 0 -1px #d6cfb6,
              0 -6px 0 -2px white,
              0 2px 4px #69360455;
            border-radius: 4px;
            max-height: 180px;
            overflow: auto;
            overscroll-behavior: contain;
            scrollbar-width: thin;
          }
          [data-sk-nav="tree"] ul ul {
            padding-left: 14px;
            border-left: 1px solid #c29272;
            margin-left: 14px;
          }
          [data-sk-nav="tree"] button {
            justify-content: flex-start;
            gap: 8px;
            padding: 0 12px;
            width: 100%;
            font-size: 13px;
          }
          [data-sk-nav="tree"] button svg:first-child {
            color: var(--accent);
          }
          [data-sk-nav="tree"] button svg:nth-child(3) {
            margin-left: auto;
          }
          [data-sk-nav="tree"] button:hover,
          [data-sk-nav="tree"] button[aria-current] {
            background: var(--accent);
            color: white;
          }
          [data-sk-nav="tree"]
            button:is(:hover, [aria-current])
            svg:first-child {
            color: white;
          }
          @container (width < 245px) {
            [data-sk-nav="tree"] ul ul {
              padding-left: 5px;
              margin-left: 6px;
            }
          }
        `}
      />
      <header className="sk-n-mono sk-n-cut">{label}</header>
      <ul>{Array.from(list.values(), row)}</ul>
    </div>
  );
}
