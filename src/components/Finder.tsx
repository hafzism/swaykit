"use client";
import { useEffect, useRef, useState } from "react";
import { Search, CornerDownLeft, Box, Component, X } from "lucide-react";
import { catalog, playgroundPath } from "@/lib/catalog";
import { matches } from "@/lib/collections";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Finder() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState(0);
  const router = useRouter();
  const results = catalog.filter((i) => matches(i, query));
  const chosen = results[position];
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.defaultPrevented || e.isComposing || e.altKey || e.shiftKey) return;
      const slash = e.key === "/" && !e.ctrlKey && !e.metaKey;
      if (!slash && !(e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)))
        return;
      if (
        slash &&
        (e.target as HTMLElement)?.closest?.(
          "input,textarea,select,[contenteditable],canvas",
        )
      )
        return;
      if (document.querySelector("dialog:modal,.fullscreen")) return;
      e.preventDefault();
      setOpen(true);
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    const el = dialog.current;
    if (!open || !el) return;
    el.showModal();
    input.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);
  useEffect(() => {
    if (open)
      dialog.current
        ?.querySelector('[aria-selected="true"]')
        ?.scrollIntoView({ block: "nearest" });
  }, [position, open, query]);
  function close() {
    setOpen(false);
    setQuery("");
    setPosition(0);
  }
  return (
    <>
      <button
        className="find-button"
        aria-label="Search components"
        aria-keyshortcuts="Control+k Meta+k /"
        onClick={() => setOpen(true)}
      >
        <Search size={16} />
        <span>Search</span>
        <kbd>/</kbd>
      </button>
      <dialog
        ref={dialog}
        className="finder"
        aria-label="Search components"
        onCancel={close}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {open && (
          <div>
            <div className="find-field">
              <Search size={20} />
              <input
                ref={input}
                role="combobox"
                aria-label="Find a component"
                aria-expanded="true"
                aria-controls="finder-list"
                aria-autocomplete="list"
                aria-activedescendant={
                  chosen ? "find-" + chosen.slug : undefined
                }
                placeholder="Search all components"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPosition(0);
                }}
                onKeyDown={(e) => {
                  if (!results.length || e.nativeEvent.isComposing) return;
                  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                    e.preventDefault();
                    setPosition(
                      (pos) =>
                        (pos +
                          (e.key === "ArrowDown" ? 1 : -1) +
                          results.length) %
                        results.length,
                    );
                  }
                  if (e.key === "Enter" && chosen) {
                    e.preventDefault();
                    close();
                    router.push(playgroundPath(chosen));
                  }
                }}
              />
              <button aria-label="Close search" onClick={close}>
                <X size={18} />
              </button>
            </div>
            <div id="finder-list" role="listbox" aria-label="Components">
              {results.map((i, k) => (
                <Link
                  key={i.slug}
                  id={"find-" + i.slug}
                  tabIndex={-1}
                  role="option"
                  aria-selected={k === position}
                  href={playgroundPath(i)}
                  prefetch={false}
                  onClick={close}
                >
                  {i.category === "3D" ? (
                    <Box size={18} />
                  ) : (
                    <Component size={18} />
                  )}
                  {i.name}
                  <span>{i.category}</span>
                  {k === position && <CornerDownLeft size={14} />}
                </Link>
              ))}
              {!results.length && <p role="status">No matching components</p>}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
