import * as React from "react";

// Timeline gestures still work in silent preview mode before a file is supplied.
export function useTransport<E extends HTMLMediaElement>(
  src: string | undefined,
  start = 0,
  end = 100,
  loop = false,
  rate = 1,
  onSeek?: (percent: number) => void,
) {
  const ref = React.useRef<E>(null);
  const [position, move] = React.useState(start);
  const [running, run] = React.useState(false);
  const [seconds, duration] = React.useState(30);
  const [error, warn] = React.useState(false);
  const span = Number.isFinite(seconds) && seconds > 0 ? seconds : 30;
  const bound = (n: number) => Math.min(end, Math.max(start, n));
  const seek = (n: number) => {
    const percent = bound(n);
    if (src && ref.current?.readyState)
      ref.current.currentTime = (percent * span) / 100;
    move(percent);
    onSeek?.(percent);
  };
  const pending = React.useRef(0);
  React.useEffect(() => {
    const el = ref.current;
    run(false);
    move(start);
    warn(false);
    duration(30);
    return () => {
      pending.current++;
      el?.pause();
    };
    // Range changes below reposition the playhead without unloading a track.
  }, [src]);
  React.useEffect(() => {
    if (ref.current) ref.current.playbackRate = rate;
    if (position < start || position > end) {
      const p = bound(position);
      move(p);
      if (src && ref.current?.readyState)
        ref.current.currentTime = (span * p) / 100;
    }
  }, [rate, start, end]);
  React.useEffect(() => {
    if (!running || src) return;
    const t = window.setInterval(
      () =>
        move((n) =>
          n >= end ? (loop ? start : end) : Math.min(n + rate / 6, end),
        ),
      50,
    );
    return () => window.clearInterval(t);
  }, [running, src, rate, start, end, loop]);
  React.useEffect(() => {
    if (!src && !loop && position >= end) run(false);
  }, [position, end, loop, src]);
  async function toggle() {
    if (running) {
      pending.current++;
      ref.current?.pause();
      run(false);
      return;
    }
    if (position >= end - 0.01) seek(start);
    if (!src) {
      run(true);
      return;
    }
    const id = ++pending.current;
    try {
      if (!ref.current) return;
      warn(false);
      await ref.current.play();
      if (id === pending.current) run(true);
    } catch {
      if (id === pending.current) {
        warn(true);
        run(false);
      }
    }
  }
  const media = {
    src,
    ref,
    preload: "metadata",
    onError: () => {
      if (src) {
        warn(true);
        run(false);
      }
    },
    onLoadedMetadata: (e: React.SyntheticEvent<E>) => {
      const el = e.currentTarget;
      if (!Number.isFinite(el.duration) || !el.duration) return;
      duration(el.duration);
      el.playbackRate = rate;
      el.currentTime = (start * el.duration) / 100;
      move(start);
    },
    onTimeUpdate: (e: React.SyntheticEvent<E>) => {
      const el = e.currentTarget;
      const p = (el.currentTime / el.duration) * 100;
      if (!Number.isFinite(p)) return;
      if (p >= end && !el.paused) {
        if (loop) {
          el.currentTime = (start * el.duration) / 100;
          move(start);
        } else {
          el.pause();
          el.currentTime = (end * el.duration) / 100;
          move(end);
          run(false);
        }
      } else move(bound(p));
    },
    onPause: () => run(false),
    onEnded: () => {
      if (loop && ref.current) {
        ref.current.currentTime = (span * start) / 100;
        void ref.current
          .play()
          .then(() => run(true))
          .catch(() => warn(true));
      } else run(false);
    },
  };
  function time(percent: number) {
    const s = Math.floor((span * percent) / 100);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  return {
    position: bound(position),
    running,
    error,
    toggle,
    seek,
    media,
    time,
  };
}
