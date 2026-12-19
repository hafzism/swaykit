import { keyboardLayout, editKey, paintKey, type Cap } from "./keyboard-layout";
import { keyboardModel } from "./keyboard-model";
import { keySounds } from "./key-sound";
import type { Machine, Settings } from "./instrument-frame";

export function connectKeyboard(
  canvas: HTMLCanvasElement,
  initial: Settings,
  change: (s: Settings) => void,
  field: HTMLTextAreaElement,
  tools: { brush: number; output?: (text: string) => void },
): Machine {
  const values = { ...initial };
  const model = keyboardModel(canvas, values);
  const audio = keySounds();
  const codes = new Map(keyboardLayout(false).map((cap) => [cap.code, cap]));
  for (const cap of keyboardLayout(false, false, true))
    codes.set(cap.code, cap);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const events = new AbortController(),
    opts = { signal: events.signal };
  const touch = document.createElement("div");
  touch.style.cssText =
    "position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);touch-action:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent";
  touch.setAttribute("aria-hidden", "true");
  canvas.parentElement!.appendChild(touch);
  let active = false,
    frame = 0,
    last = 0,
    sticky = false,
    lock = false;
  const physical = new Set<string>();
  type Contact = {
    key?: Cap;
    start: number;
    volume: number;
    moved: boolean;
    used: boolean;
    repeat?: number;
  };
  const fingers = new Map<number, Contact>();
  const held = (code: string) =>
    physical.has(code) ||
    Array.from(fingers.values()).some((c) => c.key?.code === code);
  const shifted = () => sticky || held("ShiftLeft") || held("ShiftRight");
  function draw(now: number) {
    frame = 0;
    if (!active) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    if (model.draw(dt, now, reduced.matches)) wake();
    else last = 0;
  }
  function wake() {
    if (active && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const area = model.resize();
    if (area) {
      touch.style.width = area.width + "px";
      touch.style.height = area.height + "px";
    }
    wake();
  }
  function sync(patch: Settings) {
    const layoutChanged = [
      "layout",
      "angle",
      "turn",
      "keycaps",
      ...Object.keys(patch).filter((k) => k.startsWith("studio")),
    ].some((k) => k in patch && patch[k] !== values[k]);
    Object.assign(values, patch);
    if (!values.sound) audio.silence();
    if (layoutChanged) resize();
    model.sync();
    wake();
  }
  function set(patch: Settings) {
    sync(patch);
    change({ ...values });
  }
  function sound(key: Cap, up = false) {
    if (values.sound)
      audio.play(
        String(values.switchType),
        Number(values.volume),
        key.width,
        key.x,
        up,
      );
  }
  function press(key: Cap) {
    model.down.add(key.code);
    model.holdUntil.set(key.code, performance.now() + 85);
    model.modifiers(shifted(), lock);
    sound(key);
    wake();
  }
  function release(key: Cap) {
    if (!held(key.code) && model.down.delete(key.code)) sound(key, true);
    model.modifiers(shifted(), lock);
    wake();
  }
  // Programmatic selection changes don't scroll a textarea like native typing.
  function revealCaret() {
    if (
      field.scrollWidth <= field.clientWidth &&
      field.scrollHeight <= field.clientHeight
    )
      return;
    if (
      field.selectionEnd === field.value.length &&
      !field.value.includes("\n")
    ) {
      field.scrollLeft = field.scrollWidth;
      return;
    }
    const lines = field.value.slice(0, field.selectionEnd).split("\n");
    const style = getComputedStyle(field);
    field.scrollTop = (lines.length - 1) * parseFloat(style.lineHeight);
    if (field.scrollWidth <= field.clientWidth) return;
    // Match the field's proportional font, kerning and tabs, even after edits
    // in the middle of a long line.
    const ruler = document.createElement("span");
    Object.assign(ruler.style, {
      position: "absolute",
      visibility: "hidden",
      whiteSpace: "pre",
      font:
        style.font ||
        `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`,
      letterSpacing: style.letterSpacing,
      tabSize: style.tabSize,
    });
    ruler.textContent = lines[lines.length - 1];
    field.after(ruler);
    const x = ruler.offsetWidth;
    ruler.remove();
    const width =
      field.clientWidth -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight);
    if (x < field.scrollLeft) field.scrollLeft = x;
    else if (x + 2 > field.scrollLeft + width) field.scrollLeft = x + 2 - width;
  }
  function edit(key: Cap) {
    const text = field.value;
    let a = field.selectionStart,
      b = field.selectionEnd;
    const control =
      held("ControlLeft") || held("ControlRight") || held("MetaLeft");
    if (control && key.code === "KeyA") {
      field.select();
      return;
    }
    if (control && key.code === "Backspace" && a === b)
      a = text.slice(0, a).replace(/\S+\s*$/, "").length;
    const next = editKey(
      { value: text, start: a, end: b },
      key,
      shifted(),
      lock,
    );
    if (next.value !== text) {
      field.value = next.value;
      tools.output?.(next.value);
    }
    field.setSelectionRange(next.start, next.end);
    revealCaret();
  }
  function strike(key: Cap) {
    for (const c of fingers.values()) {
      if (c.key?.code.startsWith("Shift") && !key.code.startsWith("Shift"))
        c.used = true;
    }
    press(key);
    if (tools.brush >= 0 && key.code !== "Layer") {
      set({ paint: paintKey(String(values.paint), key.code, tools.brush) });
      return;
    }
    switch (key.code) {
      case "CapsLock":
        lock = !lock;
        break;
      case "ShiftLeft":
      case "ShiftRight":
        break;
      case "Layer":
        model.layer();
        break;
      case "Light":
        set({ backlight: !values.backlight });
        break;
      case "Escape":
        sticky = false;
        field.blur();
        break;
      default:
        edit(key);
        if (key.text || key.code === "Space") sticky = false;
    }
    model.modifiers(shifted(), lock);
  }
  function repeat(contact: Contact) {
    const key = contact.key;
    if (
      !key ||
      tools.brush >= 0 ||
      !(
        key.text ||
        key.code.startsWith("Arrow") ||
        ["Space", "Backspace", "Delete"].includes(key.code)
      )
    )
      return;
    const tick = () => {
      if (!active || contact.key !== key || tools.brush >= 0) return;
      edit(key);
      contact.repeat = window.setTimeout(tick, 75);
    };
    contact.repeat = window.setTimeout(tick, 470);
  }
  function down(e: PointerEvent) {
    if (!active || e.button !== 0 || fingers.has(e.pointerId)) return;
    const key = model.pick(e.clientX, e.clientY);
    if (!key) return;
    e.preventDefault();
    touch.setPointerCapture(e.pointerId);
    field.focus({ preventScroll: true });
    const contact = {
      key,
      start: e.clientX - e.clientY,
      volume: Number(values.volume),
      used: false,
      moved: false,
    };
    fingers.set(e.pointerId, contact);
    if (key.code !== "Volume") {
      strike(key);
      repeat(contact);
    }
  }
  function move(e: PointerEvent) {
    if (!active) return;
    const finger = fingers.get(e.pointerId);
    if (finger?.key?.code === "Volume") {
      const delta = e.clientX - e.clientY - finger.start;
      if (Math.abs(delta) > 3) finger.moved = true;
      if (finger.moved)
        set({
          volume: Math.max(0, Math.min(100, Math.round(finger.volume + delta))),
          sound: true,
        });
      return;
    }
    const key = model.pick(e.clientX, e.clientY);
    if (!finger) {
      if (e.pointerType === "mouse") {
        touch.style.cursor =
          key?.code === "Volume" ? "ew-resize" : key ? "pointer" : "default";
        if (model.hover(key?.code ?? "")) wake();
      }
      return;
    }
    if (
      key?.code === finger.key?.code ||
      finger.key?.code === "Layer" ||
      (tools.brush < 0 && finger.key?.code.startsWith("Shift"))
    )
      return;
    clearTimeout(finger.repeat);
    const prev = finger.key;
    finger.key = key?.code === "Volume" ? undefined : key;
    if (prev) release(prev);
    finger.moved = true;
    if (finger.key) {
      strike(finger.key);
      repeat(finger);
    }
  }
  function end(e: PointerEvent) {
    const finger = fingers.get(e.pointerId);
    if (!finger) return;
    fingers.delete(e.pointerId);
    clearTimeout(finger.repeat);
    const key = finger.key;
    if (!key) return;
    if (
      e.type === "pointerup" &&
      !finger.moved &&
      !finger.used &&
      tools.brush < 0
    ) {
      if (key.code.startsWith("Shift")) sticky = !sticky;
      if (key.code === "Volume") {
        set({
          sound: !values.sound || !values.volume,
          volume: values.volume || 58,
        });
        sound(key);
      }
    }
    release(key);
  }
  function keydown(e: KeyboardEvent) {
    if (!active || e.isComposing || e.key === "Tab") return;
    // Leave native text editing, selection, IME and browser shortcuts intact.
    const key = codes.get(e.code);
    if (!key) return;
    if (!e.repeat) {
      physical.add(e.code);
      if (e.code === "CapsLock") lock = e.getModifierState("CapsLock");
      press(key);
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (tools.brush >= 0) {
      e.preventDefault();
      if (!e.repeat)
        set({ paint: paintKey(String(values.paint), key.code, tools.brush) });
    } else if (
      (sticky ||
        (lock && !e.getModifierState("CapsLock")) ||
        Array.from(fingers.values()).some((f) =>
          f.key?.code.startsWith("Shift"),
        )) &&
      key.text
    ) {
      e.preventDefault();
      edit(key);
      sticky = false;
      model.modifiers(shifted(), lock);
    }
  }
  function keyup(e: KeyboardEvent) {
    if (!physical.delete(e.code)) return;
    const key = codes.get(e.code);
    if (key) release(key);
  }
  function cancel() {
    for (const finger of fingers.values()) clearTimeout(finger.repeat);
    fingers.clear();
    physical.clear();
    sticky = false;
    model.down.clear();
    model.holdUntil.clear();
    model.modifiers(false, lock);
    model.hover("");
    model.sync();
    audio.silence();
    wake();
  }
  touch.addEventListener("pointerdown", down, opts);
  touch.addEventListener("pointermove", move, opts);
  touch.addEventListener(
    "pointerleave",
    () => {
      model.hover("");
      wake();
    },
    opts,
  );
  for (const event of [
    "pointercancel",
    "pointerup",
    "lostpointercapture",
  ] as const)
    touch.addEventListener(event, end, opts);
  touch.addEventListener("contextmenu", (e) => e.preventDefault(), opts);
  field.addEventListener("keydown", keydown, opts);
  field.addEventListener("keyup", keyup, opts);
  field.addEventListener("input", () => tools.output?.(field.value), opts);
  field.addEventListener("blur", cancel, opts);

  window.addEventListener("blur", cancel, opts);
  reduced.addEventListener("change", wake, opts);
  resize();
  return {
    resize,
    sync,
    command(name) {
      if (name === "clear") {
        field.value = "";
        tools.output?.("");
      }
    },
    setActive(next) {
      active = next;
      if (active) wake();
      else {
        cancel();
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    },
    dispose() {
      active = false;
      cancelAnimationFrame(frame);
      cancel();
      events.abort();
      touch.remove();
      audio.dispose();
      model.dispose();
    },
  };
}
