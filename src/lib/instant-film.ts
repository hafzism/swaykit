import type { Settings } from "./instrument-frame";

export function squareFrame(width: number, height: number, zoom: number) {
  const size = Math.min(width, height) / Math.max(1, Math.min(3, zoom));
  return { left: (width - size) / 2, top: (height - size) / 2, size };
}

export function frameImage(
  ctx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  zoom: number,
  mirrored: boolean,
  size: number,
  inset = 0,
) {
  const frame =
    source instanceof HTMLVideoElement
      ? squareFrame(source.videoWidth, source.videoHeight, zoom)
      : squareFrame(source.naturalWidth, source.naturalHeight, zoom);
  if (
    !frame.size ||
    (source instanceof HTMLVideoElement
      ? source.readyState < 2
      : !source.complete)
  )
    return false;
  ctx.save();
  // Fill transparent pixels rather than blending them over a previous photo.
  ctx.fillStyle = "#faf9f4";
  ctx.fillRect(inset, inset, size, size);
  if (mirrored) {
    ctx.translate(size + 2 * inset, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(
    source,
    frame.left,
    frame.top,
    frame.size,
    frame.size,
    inset,
    inset,
    size,
    size,
  );
  ctx.restore();
  return true;
}

// Expose only a centre crop. Drawing the source strips EXIF and location data.
export function exposeFilm(
  source: HTMLImageElement | HTMLVideoElement,
  mirror: boolean,
  values: Settings,
) {
  const sheet = document.createElement("canvas");
  sheet.width = 1000;
  sheet.height = 1200;
  const g = sheet.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#faf9f4";
  g.fillRect(0, 0, 1000, 1200);
  if (!frameImage(g, source, Number(values.zoom), mirror, 900, 50)) return;
  const pixels = g.getImageData(50, 50, 900, 900);
  const data = pixels.data;
  const warm = values.film === "warm",
    mono = values.film === "mono";
  // Dye response, gentle lens falloff and correlated grain on the print only.
  for (let i = 0; i < data.length; i += 4) {
    const x = (((i / 4) % 900) - 450) / 450,
      y = (Math.floor(i / 3600) - 450) / 450;
    const d = x * x + y * y;
    const light = 1 - d * 0.062 + (values.flash ? 0.16 / (1 + d * 2) : 0);
    const noise = (Math.random() - 0.5) * Number(values.grain) * 0.32;
    const r = data[i],
      b = data[i + 2],
      green = data[i + 1];
    const grey = 0.26 * r + 0.63 * green + 0.11 * b;
    data[i] = (mono ? grey : warm ? r * 0.96 + 12 : r) * light + noise + 3;
    data[i + 1] =
      (mono ? grey : warm ? green * 0.94 + 3 : green) * light + noise + 3;
    data[i + 2] = (mono ? grey : warm ? b * 0.82 + 4 : b) * light + noise + 3;
  }
  g.putImageData(pixels, 50, 50);
  g.strokeStyle = "#15131233";
  g.lineWidth = 2;
  g.strokeRect(50, 50, 900, 900);
  g.fillStyle = "#28292a";
  g.textAlign = "center";
  g.font = "italic 58px Georgia,serif";
  g.fillText(String(values.caption).slice(0, 32), 500, 1088, 860);
  return sheet;
}

export function filmProgress(seconds: number) {
  const progress = (start: number, length: number) =>
    Math.min(1, Math.max(0, (seconds - start) / length));
  const lift = progress(1.06, 0.84);
  return {
    feed: progress(0.19, 0.92),
    lift: lift * lift * (3 - 2 * lift),
    reveal: progress(1.15, 1.36),
    shutter: progress(0.07, 0.09),
    done: seconds >= 2.52,
  };
}

export function shutterSound() {
  let audio: AudioContext | undefined;
  return {
    shoot() {
      if (!window.AudioContext) return;
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") void audio.resume().catch(() => {});
        const rate = audio.sampleRate,
          buffer = audio.createBuffer(1, Math.floor(rate * 1.16), rate);
        const data = buffer.getChannelData(0);
        let phase = 0,
          low = 0;
        for (let i = 0; i < data.length; i++) {
          const t = i / rate,
            n = Math.random() * 2 - 1;
          low += 0.15 * (n - low);
          const snap =
            Math.exp(-t * 116) +
            (t > 0.082 ? 0.82 * Math.exp(-(t - 0.082) * 100) : 0);
          const motor = Math.max(
            0,
            Math.min(1, (t - 0.18) * 18, (1.13 - t) * 19),
          );
          phase +=
            (2 * Math.PI * (82 + motor * 30 + Math.sin(t * 24) * 1.6)) / rate;
          data[i] =
            (n * 0.42 + Math.sin(t * 1830) * 0.29) * snap +
            motor *
              (low * 0.104 +
                0.023 * Math.sin(phase) +
                0.012 * Math.sin(phase * 5));
        }
        const node = audio.createBufferSource();
        node.buffer = buffer;
        node.connect(audio.destination);
        node.start();
      } catch {
        /* Audio may be disabled by the host. */
      }
    },
    dispose() {
      if (audio) void audio.close().catch(() => {});
      audio = undefined;
    },
  };
}
