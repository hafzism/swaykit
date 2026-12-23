// A 4 × 4 threshold screen keeps the print at one ink color, even for photographs.
const receiptDots = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function receiptLandscape(c: CanvasRenderingContext2D) {
  const sky = c.createLinearGradient(0, 0, 0, 76);
  sky.addColorStop(0, "#858585");
  sky.addColorStop(0.72, "#fff");
  c.fillStyle = sky;
  c.fillRect(0, 0, 176, 76);
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(121, 22, 16, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 4; i++) {
    c.fillStyle = ["#999", "#656565", "#393939", "#141414"][i];
    c.beginPath();
    c.moveTo(0, 76);
    for (let x = 0; x <= 176; x++) {
      const a = x * 0.052 - 0.89 + i * 1.91;
      c.lineTo(
        x,
        33 +
          i * 10 -
          10 * Math.sin(a) -
          3.4 * Math.sin(a * 2.6) +
          Math.sin(a * 5.8) +
          Math.sin(x * 2 + i) * 1.4,
      );
    }
    c.lineTo(176, 76);
    c.fill();
  }
}

export function receiptArt(
  ctx: CanvasRenderingContext2D,
  heading: string,
  message: string,
  color: string,
  serial: number,
  date: Date,
  photo?: HTMLImageElement,
) {
  const strip = document.createElement("canvas");
  strip.width = 176;
  strip.height = 76;
  const img = strip.getContext("2d")!;
  img.fillStyle = "#fff";
  img.fillRect(0, 0, 176, 76);
  if (photo?.complete && photo.naturalWidth) {
    const w = photo.naturalWidth,
      h = photo.naturalHeight,
      scale = Math.max(176 / w, 76 / h);
    img.drawImage(
      photo,
      (176 - w * scale) / 2,
      (76 - h * scale) / 2,
      w * scale,
      h * scale,
    );
  } else receiptLandscape(img);
  const dots = img.getImageData(0, 0, 176, 76).data;
  const paper = "#fffefa";
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 800, 1000);
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.font = "900 139px sans-serif";
  ctx.fillText(heading.slice(0, 18), 400, 162, 702);
  ctx.font = "bold 34px monospace";
  ctx.fillText(
    date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .toUpperCase(),
    191,
    226,
    287,
  );
  ctx.fillText("Nº " + String(serial).padStart(4, "0"), 644, 226, 208);
  for (const y of [257, 795])
    for (let x = 48; x < 752; x += 28) ctx.fillRect(x, y, 16, 5);
  for (let y = 0; y < 76; y++) {
    for (let x = 0; x < 176; x++) {
      const k = (176 * y + x) * 4;
      const luma =
        dots[k] * 0.2126 + dots[k + 1] * 0.7152 + dots[k + 2] * 0.0722;
      if (luma < 16 * receiptDots[(x % 4) + 4 * (y % 4)] + 8)
        ctx.fillRect(48 + 4 * x, 291 + 4 * y, 4, 4);
    }
  }
  const caption = message.slice(0, 54);
  ctx.font = "bold 50px monospace";
  if (caption.length > 27) {
    let cut = caption.lastIndexOf(" ", 28);
    if (cut < 13) cut = 27;
    ctx.fillText(caption.slice(0, cut), 400, 685, 700);
    ctx.fillText(caption.slice(cut).trim(), 400, 751, 700);
  } else ctx.fillText(caption, 400, 718, 700);
  // Decorative bars vary with the print number.
  for (let x = 85, i = 0; x < 715; i++) {
    const w = 3 * (((i * i + serial + i * 7) % 5) + 1);
    ctx.fillRect(x, 846, w, 87);
    x += w + 4 + 2 * (i % 3);
  }
}
