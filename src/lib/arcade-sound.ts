// Start the audio context in a pointer or keyboard handler, never during render.
export function arcadeSound() {
  let context: AudioContext | undefined;
  function start(enabled: boolean) {
    if (!enabled || !window.AudioContext) return;
    try {
      context ??= new AudioContext();
      if (context.state === "suspended") void context.resume().catch(() => {});
    } catch {
      // Browsers may disable Web Audio for embedded content.
    }
  }
  function play(
    notes: number[],
    duration = 0.085,
    type: OscillatorType = "triangle",
  ) {
    if (!context) return;
    const audio = context;
    notes.forEach((note, i) => {
      const tone = audio.createOscillator(),
        gain = audio.createGain();
      const time = audio.currentTime + i * duration;
      tone.type = type;
      tone.frequency.value = note;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(
        type === "square" ? 0.022 : 0.09,
        time + 0.006,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 1.6);
      tone.connect(gain).connect(audio.destination);
      tone.start(time);
      tone.stop(time + duration * 1.7);
    });
  }
  function close() {
    void context?.close().catch(() => {});
    context = undefined;
  }
  return { start, play, close };
}
