// Print artwork is drawn into local texture space so the edges stay crisp at any zoom.
export function scenicPrint(c: CanvasRenderingContext2D, index: number) {
  const palette = [
    ["#1d3461", "#5990bf", "#ffd993", "#32b5c0", "#245874"],
    ["#ed6050", "#fdb752", "#ffffc3", "#de4634", "#851b34"],
    ["#1c1444", "#74409b", "#e0f7ee", "#352674", "#21183b"],
    ["#006561", "#ecbc69", "#fef3ca", "#1d7766", "#0c3738"],
    ["#3352b3", "#9cd8fb", "#fffcce", "#294c99", "#0f3667"],
    ["#873148", "#ffa986", "#ffe5be", "#a04845", "#76274c"],
  ][index % 6];
  c.save();
  c.scale(c.canvas.width / 600, c.canvas.height / 420);
  const [sky, horizon, light, medium, dark] = palette;
  const g = c.createLinearGradient(0, 0, 0, 250);
  g.addColorStop(0, sky);
  g.addColorStop(1, horizon);
  c.fillStyle = g;
  c.fillRect(0, 0, 600, 420);
  function polygon(color: string, ...points: number[]) {
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
  c.fillStyle = light;
  const sx = 110 + ((index * 179) % 370);
  c.beginPath();
  c.arc(sx, 120, 65 + (index % 3) * 6, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 28; i++) {
    c.fillRect((i * 127 + index * 71) % 600, 10 + ((i * i) % 108), 2, 2);
  }
  for (let i = 0; i < 4; i++) {
    const x = i * 206 - 14,
      y = 65 + (((i + index * 17) * 53) % 122);
    polygon(medium, x - 191, 259, x, y, x + 194, 260);
    polygon(dark, x, y, x + 194, 260, x + 79, 257);
    polygon(
      light,
      x - 46,
      y + (260 - y) * 0.24,
      x,
      y,
      x + 58,
      y + (260 - y) * 0.3,
      x + 12,
      y + 22,
      x - 9,
      y + 29,
    );
  }
  c.fillStyle = dark;
  c.fillRect(0, 258, 600, 162);
  for (let i = 0; i < 45; i++) {
    const d = 10 + i * 2;
    c.fillStyle = i % 2 ? medium : light;
    c.fillRect(
      sx - d * 0.5 + Math.cos(i * 3) * 28,
      262 + i * 3,
      d,
      1 + (i % 3),
    );
  }
  for (let i = 0; i < 9; i++) {
    const x = i * 26 + 3,
      y = 114 + Math.sin(i + index) * 63;
    if (index % 2) (c.translate(600, 0), c.scale(-1, 1));
    c.fillStyle = dark;
    polygon(dark, 0, 234, 251, 286, 0, 351);
    for (let j = 0; j < 3; j++)
      polygon(dark, x - 18, 240 + j * 22, x, y + j * 19, x + 18, 240 + j * 22);
    if (index % 2) (c.scale(-1, 1), c.translate(-600, 0));
  }
  const x = index % 2 ? 127 : 458;
  polygon(light, x - 54, 335, x + 50, 335, x + 29, 350, x - 37, 350);
  polygon(light, x - 42, 325, x, 249, x, 325);
  polygon(horizon, x + 5, 258, x + 38, 325, x + 5, 325);
  c.restore();
}

export function posterArt(
  c: CanvasRenderingContext2D,
  plate: string,
  colour: string,
  coverage = 1,
) {
  c.save();
  const w = c.canvas.width,
    h = c.canvas.height;
  c.clearRect(0, 0, w, h);
  c.scale(w / 400, h / 500);
  c.fillStyle = "#f4ebcc";
  c.fillRect(0, 0, 400, 500);
  c.beginPath();
  c.rect(0, 0, 400, 500 * coverage);
  c.clip();
  c.strokeStyle = c.fillStyle = colour;
  c.lineWidth = 4;
  c.strokeRect(21, 21, 358, 458);
  c.font = "700 20px monospace";
  c.fillText("EDITION   /   06", 43, 66);
  c.font = "900 69px sans-serif";
  c.fillText(plate.toUpperCase(), 41, 446, 320);
  c.translate(200, 224);
  if (plate === "solar" || plate === "orbit") {
    for (let j = 0; j < 12; j++) {
      c.rotate(Math.PI / 6);
      if (plate === "orbit") {
        c.beginPath();
        c.ellipse(0, 0, 138, 56, 0, 0, 2 * Math.PI);
        c.stroke();
      } else c.fillRect(-11, 96, 22, 47);
    }
    c.beginPath();
    c.arc(0, 0, plate === "solar" ? 82 : 37, 0, Math.PI * 2);
    c.fill();
  } else if (plate === "peak" || plate === "pulse") {
    for (let i = 0; i < 8; i++) {
      c.beginPath();
      c.moveTo(-149, -10 + i * 20);
      c.lineTo(-27, -134 + i * 20);
      c.lineTo(12, -78 + i * 20);
      c.lineTo(60, -124 + i * 20);
      c.lineTo(149, -10 + i * 20);
      c.lineWidth = 11;
      c.stroke();
    }
  } else if (plate === "leaf") {
    for (let i = 0; i < 5; i++)
      for (const d of [-1, 1]) {
        c.beginPath();
        c.ellipse(d * 62, 58 - i * 43, 65, 18, -d * 0.49, 0, 2 * Math.PI);
        c.fill();
      }
    c.fillRect(-4, -89, 8, 231);
  } else {
    c.lineWidth = 11;
    for (let i = 0; i < 11; i++) {
      c.beginPath();
      for (let x = -141; x <= 141; x += 2)
        c.lineTo(x, 22 * i - 120 + Math.sin(x / 28 + i * 0.32) * 26);
      c.stroke();
    }
  }
  c.restore();
}
