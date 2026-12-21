import type { Settings } from "./instrument-frame";

// Draw on the phosphor layer before it is mapped onto the curved glass.
export function televisionScreen(
  ctx: CanvasRenderingContext2D,
  values: Settings,
  redraw: () => void,
) {
  const { width: w, height: h } = ctx.canvas;
  const video = document.createElement("video");
  video.loop = video.muted = video.playsInline = true;
  video.crossOrigin = "anonymous";
  const image = new Image();
  image.onload = image.onerror = redraw;
  image.crossOrigin = "anonymous";
  let photo = "",
    movie = "",
    blocked = false,
    frozen = false,
    playing = false,
    elapsed = 0;
  function pause() {
    video.pause();
    playing = false;
  }
  function sync() {
    const nextPhoto = String(values.imageSrc || "");
    const nextMovie = String(values.videoSrc || "");
    if (photo !== nextPhoto) {
      photo = nextPhoto;
      if (photo) image.src = photo;
      else image.removeAttribute("src");
    }
    if (movie !== nextMovie) {
      pause();
      movie = nextMovie;
      blocked = false;
      if (movie) video.src = movie;
      else video.removeAttribute("src");
      video.load();
    }
  }
  const noise = document.createElement("canvas");
  noise.width = 160;
  noise.height = 120;
  const snow = noise.getContext("2d")!;
  const pixels = snow.createImageData(noise.width, noise.height);
  function staticField() {
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data[i] =
        pixels.data[i + 1] =
        pixels.data[i + 2] =
          Math.random() * 255;
      pixels.data[i + 3] = 255;
    }
    snow.putImageData(pixels, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(noise, 0, 0, w, h);
  }
  function cover(
    source: HTMLVideoElement | HTMLImageElement,
    width: number,
    height: number,
  ) {
    const scale = Math.max(w / width, h / height);
    ctx.drawImage(
      source,
      (w - width * scale) / 2,
      (h - height * scale) / 2,
      width * scale,
      height * scale,
    );
  }
  function sunset() {
    const sky = ctx.createLinearGradient(0, 0, 0, 300);
    sky.addColorStop(0, "#45274c");
    sky.addColorStop(0.42, "#ed685d");
    sky.addColorStop(0.72, "#ffc965");
    sky.addColorStop(1, "#ffe799");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffefa1";
    ctx.beginPath();
    ctx.arc(293, 152, 79, 0, 2 * Math.PI);
    ctx.fill();
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = sky;
      ctx.fillRect(207, 155 + i * 10, 170, 1 + i * 0.75);
    }
    for (const [i, color] of [
      "#c2524d",
      "#853547",
      "#472346",
      "#21142f",
      "#160d1e",
    ].entries()) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const u = x + elapsed * (2 + i * 3) + i * 106;
        const z =
          202 +
          i * 28 +
          Math.sin(u * 0.019) * 29 +
          Math.sin(u * 0.06) * 5 +
          Math.sin(u * 0.01) * 19 +
          Math.sin(u * 0.24) * 1.35;
        ctx.lineTo(x, z);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = ((146 + elapsed * 16 + i * 16) % 590) - 68;
      const y = 120 + Math.sin(i * 0.85) * 12 + i * 2;
      const flap = 3 + 2 * Math.sin(elapsed * 3 + i * 4);
      ctx.strokeStyle = "#311835";
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(x - 7, y - flap);
      ctx.lineTo(x, y);
      ctx.lineTo(x + 7, y - flap);
      ctx.stroke();
    }
  }
  function vector() {
    ctx.fillStyle = "#001c1a";
    ctx.fillRect(0, 0, w, h);
    ctx.lineWidth = 1.6;
    for (let row = 0; row < 38; row++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const a = (x - w / 2) / w;
        const y =
          113 +
          row * 5 -
          Math.exp(-a * a * 28) *
            (46 +
              Math.sin(16 * a + elapsed + row * 0.21) * 44 +
              Math.sin(x * 0.084 - elapsed * 2 + row * 0.12) * 19);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.strokeStyle = "hsl(" + (152 + row * 1.2) + " 92% 64%)";
      ctx.stroke();
    }
  }
  function bars() {
    [
      "#f5f4e8",
      "#f5dc46",
      "#5adadd",
      "#52cd5e",
      "#de57d3",
      "#da3945",
      "#264bea",
      "#141414",
    ].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect((i * w) / 8, 0, w / 8, h);
      ctx.fillStyle = "hsl(0 0% " + (i / 7) * 100 + "%)";
      ctx.fillRect((i * w) / 8, h * 0.74, w / 8, h * 0.26);
    });
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 135, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#141517";
    ctx.fillRect(105, 146, 270, 68);
    ctx.fillStyle = "#fbfbfa";
    ctx.textAlign = "center";
    ctx.font = "bold 42px monospace";
    ctx.fillText("SWAYKIT", w / 2, 193);
  }
  const vignette = ctx.createRadialGradient(
    w / 2,
    h / 2,
    85,
    w / 2,
    h / 2,
    285,
  );
  vignette.addColorStop(0, "#00121500");
  vignette.addColorStop(0.66, "#00121523");
  vignette.addColorStop(1, "#001215ee");
  const gloss = ctx.createLinearGradient(0, 0, 135, h);
  gloss.addColorStop(0, "#ffffff50");
  gloss.addColorStop(0.26, "#e7ffff10");
  gloss.addColorStop(0.27, "#ffffff00");
  gloss.addColorStop(0.89, "#ffffff00");
  gloss.addColorStop(1, "#e7ffff28");
  function paint(dt: number, tuning: boolean, power: number, reduced: boolean) {
    const channel = Number(values.channel);
    const run = channel === 2 && movie && values.on && !frozen && !blocked;
    if (run && !playing) {
      playing = true;
      video.play().catch((error) => {
        if (error.name !== "AbortError") blocked = true;
      });
    } else if (!run && playing) pause();
    if (!frozen && !reduced) elapsed += dt;
    ctx.fillStyle = "#172327";
    ctx.fillRect(0, 0, w, h);
    if (power > 0.01) {
      ctx.save();
      ctx.translate(0, (h / 2) * (1 - power));
      ctx.scale(1, power);
      ctx.filter = values.mono ? "grayscale(100%)" : "none";
      if (tuning || channel === 4) staticField();
      else if (channel === 3) bars();
      else if (channel === 2) {
        if (movie && video.readyState >= 2 && video.videoWidth)
          cover(video, video.videoWidth, video.videoHeight);
        else vector();
      } else if (photo && image.complete && image.naturalWidth)
        cover(image, image.naturalWidth, image.naturalHeight);
      else sunset();
      ctx.filter = "none";
      ctx.fillStyle =
        "rgba(0,0,5," + (1 - Number(values.brightness) * 0.01) + ")";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0,0,5," + Number(values.scanlines) * 0.008 + ")";
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.65);
      ctx.fillStyle = "#ffffff0b";
      ctx.fillRect(0, ((elapsed * 83) % 420) - 60, w, 40);
      ctx.fillStyle = "#d4ffce";
      ctx.shadowColor = "#071b08";
      ctx.shadowBlur = 4;
      ctx.textAlign = "left";
      ctx.font = "bold 29px monospace";
      if (!tuning)
        ctx.fillText("CH 0" + channel + (frozen ? "  Ⅱ" : ""), 41, 54);
      ctx.restore();
    }
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, w, h);
  }
  return {
    sync,
    paint,
    pause,
    freeze(value: boolean) {
      frozen = value;
    },
    retry() {
      if (blocked) {
        blocked = false;
        playing = false;
      }
    },
    dispose() {
      pause();
      image.onload = image.onerror = null;
      image.removeAttribute("src");
      video.removeAttribute("src");
      video.load();
    },
  };
}
