"use client";
import * as React from "react";
import { NavSurface, NavIcon, type NavList } from "../lib/nav-kit";
import { choiceLabels } from "../lib/choice-labels";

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
