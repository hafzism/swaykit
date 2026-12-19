export type Cap = {
  code: string;
  label: string;
  width: number;
  x: number;
  y: number;
  text?: string;
  shift?: string;
  group: "main" | "modifier" | "accent";
};

type KeySpec = Pick<Cap, "code" | "label" | "width" | "text" | "shift">;
const special = (code: string, label: string, width = 1): KeySpec => ({
  code,
  label,
  width,
});
const letters = (keys: string) =>
  Array.from(keys, (letter) => ({
    code: "Key" + letter,
    label: letter,
    text: letter.toLowerCase(),
    shift: letter,
    width: 1,
  }));
const punctuation: Record<string, string> = {
  "-": "Minus",
  "=": "Equal",
  "[": "BracketLeft",
  "]": "BracketRight",
  "\\": "Backslash",
  ";": "Semicolon",
  "'": "Quote",
  ",": "Comma",
  ".": "Period",
  "/": "Slash",
  "`": "Backquote",
};
const symbols = (keys: string, shifted: string) =>
  Array.from(keys, (text, i) => ({
    code: punctuation[text] ?? "Digit" + text,
    label: text,
    text,
    shift: shifted[i],
    width: 1,
  }));
const digits = symbols("1234567890", "!@#$%^&*()");

export function keyboardLayout(
  compact: boolean,
  alternate = false,
  violet = false,
): Cap[] {
  const shift = special("ShiftLeft", "⇧", 1.5),
    caps = special("CapsLock", "⇪"),
    enter = special("Enter", "↵", 1.5),
    del = special("Backspace", "⌫"),
    left = special("ArrowLeft", "←"),
    right = special("ArrowRight", "→"),
    up = special("ArrowUp", "↑"),
    down = special("ArrowDown", "↓");
  const rows: KeySpec[][] = compact
    ? [
        digits,
        alternate
          ? symbols("-=[]\\;',./", '_+{}|:"<>?')
          : letters("QWERTYUIOP"),
        [
          ...(alternate
            ? [
                ...symbols("`", "~"),
                special("Home", "Home", 2),
                up,
                special("End", "End", 2),
                special("Delete", "Del", 2),
                special("Light", "☼"),
              ]
            : letters("ASDFGHJKL")),
          del,
        ],
        [
          shift,
          ...(alternate
            ? [
                special("Escape", "Esc", 2),
                down,
                special("Tab", "Tab", 2),
                special("ControlLeft", "Ctrl", 2),
              ]
            : letters("ZXCVBNM")),
          enter,
        ],
        [
          special("Layer", alternate ? "ABC" : "#+=", 1.5),
          caps,
          special("Space", "", 4.5),
          ...(alternate ? [special("AltLeft", "Alt")] : symbols(".", ">")),
          left,
          right,
        ],
      ]
    : [
        [
          special("Escape", "Esc"),
          ...digits,
          ...symbols("-=", "_+"),
          special("Backspace", "⌫", 2),
          special("Volume", ""),
        ],
        [
          special("Tab", "Tab", 1.5),
          ...letters("QWERTYUIOP"),
          ...symbols("[]", "{}"),
          { ...symbols("\\", "|")[0], width: 1.5 },
          special("Delete", "Del"),
        ],
        [
          special("CapsLock", "Caps", 1.75),
          ...letters("ASDFGHJKL"),
          ...symbols(";'", ':"'),
          special("Enter", "Enter  ↵", 2.25),
          violet ? special("PageUp", "PgUp") : special("Home", "Home"),
        ],
        [
          special("ShiftLeft", "⇧  Shift", 2.25),
          ...letters("ZXCVBNM"),
          ...symbols(",./", "<>?"),
          special("ShiftRight", "Shift", 1.75),
          up,
          violet ? special("PageDown", "PgDn") : special("End", "End"),
        ],
        [
          special("ControlLeft", "Ctrl", 1.25),
          special("MetaLeft", "⌘", 1.25),
          special("AltLeft", "Alt", 1.25),
          special("Space", "", 6.25),
          special("AltRight", "Alt"),
          special("Light", "☼"),
          special("ControlRight", "Ctrl"),
          left,
          down,
          right,
        ],
      ];
  return rows.flatMap((row, y) => {
    let edge = -(compact ? 10 : 16) / 2;
    return row.map((key): Cap => {
      const x = edge + key.width / 2;
      edge += key.width;
      const group = ["Escape", "Enter"].includes(key.code)
        ? "accent"
        : key.text || key.code === "Space"
          ? "main"
          : "modifier";
      return { ...key, x, y: 2 - y, group };
    });
  });
}

export type EditState = { value: string; start: number; end: number };
// Use the same caret rules for virtual keys and repeat, independent of WebGL.
export function editKey(
  state: EditState,
  key: Cap,
  shift: boolean,
  caps: boolean,
): EditState {
  const { value, start, end } = state;
  const move = (at: number) => ({ value, start: at, end: at });
  const put = (text: string, a = start, b = end) => {
    if (value.length - b + a + text.length > 500) return state;
    return {
      value: value.slice(0, a) + text + value.slice(b),
      start: a + text.length,
      end: a + text.length,
    };
  };
  const previous =
    start - (value.slice(0, start).match(/[\s\S]$/u)?.[0].length ?? 0);
  const next = end + (value.slice(end).match(/^[\s\S]/u)?.[0].length ?? 0);
  const line = start ? value.lastIndexOf("\n", start - 1) + 1 : 0;
  const lineEnd = (from: number) =>
    value.indexOf("\n", from) < 0 ? value.length : value.indexOf("\n", from);
  switch (key.code) {
    case "PageUp":
      return move(0);
    case "PageDown":
      return move(value.length);
    case "Space":
      return put(" ");
    case "Tab":
      return put("\t");
    case "Enter":
      return put("\n");
    case "Backspace":
      return put("", start === end ? previous : start, end);
    case "Delete":
      return put("", start, start === end ? next : end);
    case "ArrowLeft":
      return move(start === end ? previous : start);
    case "ArrowRight":
      return move(start === end ? next : end);
    case "Home":
      return move(line);
    case "End":
      return move(lineEnd(start));
    case "ArrowUp": {
      if (!line) return move(0);
      const lastStart = line > 1 ? value.lastIndexOf("\n", line - 2) + 1 : 0;
      return move(Math.min(line - 1, lastStart + start - line));
    }
    case "ArrowDown": {
      const nextLine = Math.min(value.length, lineEnd(start) + 1);
      return move(Math.min(lineEnd(nextLine), nextLine + start - line));
    }
  }
  if (!key.text) return state;
  const upper = key.code.startsWith("Key") ? shift !== caps : shift;
  return put((upper && key.shift) || key.text);
}

// Stable ordering keeps colour choices attached to the same key across layouts.
export const paintKeys = [
  ...keyboardLayout(false).map((k) => k.code),
  "Layer",
  "Backquote",
];
export const capColors = [
  "#f0eee8",
  "#aaa9a3",
  "#292b2d",
  "#ed5929",
  "#4563b4",
  "#8ea59a",
  "#efc672",
  "#aca0ff",
];
export function paintSlot(code: string) {
  return paintKeys.indexOf(
    code === "PageUp" ? "Home" : code === "PageDown" ? "End" : code,
  );
}
export function paintKey(paint: string, code: string, color: number) {
  const slot = paintSlot(code);
  if (slot < 0) return paint;
  const values = paint.padEnd(paintKeys.length, "0").split("");
  values[slot] = String(color);
  return values.join("").replace(/0+$/, "");
}
