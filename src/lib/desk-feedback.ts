// Keep spoken feedback local to each instrument. Never start audio on mount.
export function deskFeedback(canvas: HTMLCanvasElement) {
  const live = document.createElement("span");
  live.setAttribute("role", "status");
  live.style.cssText =
    "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
  canvas.parentElement!.appendChild(live);
  let context: AudioContext | undefined;
  return {
    say(message: string) {
      live.textContent = message;
    },
    unlock() {
      if (!window.AudioContext) return;
      try {
        context ??= new AudioContext();
        if (context.state === "suspended")
          void context.resume().catch(() => {});
      } catch {
        /* The instrument is fully functional without sound. */
      }
    },
    strike(kind: "wood" | "bell" | "tick") {
      if (!context || context.state !== "running") return;
      const ctx = context;
      const chime = kind === "bell";
      const wood = kind === "wood";
      const start = ctx.currentTime;
      const notes = chime
        ? [1130, 1732, 2991, 4100]
        : wood
          ? [330, 571, 1480, 2100]
          : [1200, 3400];
      const hits = chime ? [0, 0.14, 0.28] : wood ? [0, 0.012] : [0];
      for (const delay of hits) {
        notes.forEach((pitch, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const at = start + delay;
          const end =
            at + (chime ? 1.1 : wood ? 0.074 : 0.024) / (1 + i * 0.18);
          osc.frequency.setValueAtTime(pitch, at);
          if (!chime)
            osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, end);
          osc.type = wood ? "triangle" : "sine";
          gain.gain.setValueAtTime(0, at);
          gain.gain.linearRampToValueAtTime(
            (wood ? 0.21 : chime ? 0.08 : 0.027) / (i + 1),
            at + 0.001,
          );
          gain.gain.exponentialRampToValueAtTime(0.0001, end);
          osc.connect(gain).connect(ctx.destination);
          osc.start(at);
          osc.stop(end);
        });
      }
    },
    dispose() {
      live.remove();
      void context?.close().catch(() => {});
    },
  };
}
