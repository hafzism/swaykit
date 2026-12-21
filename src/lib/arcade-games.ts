type Cartridge = "orbit" | "stack";
type Round = "ready" | "running" | "paused" | "over";

// Game coordinates are pixels on the low-resolution panel. Rendering is read-only.
export function arcadeGames(play: (notes: number[]) => void) {
  const records = { orbit: 0, stack: 0 };
  let game: Cartridge = "orbit";
  let state: Round = "ready";
  let score = 0,
    time = 0,
    height = 65,
    velocity = 0,
    shipX = 45;
  let gates: { x: number; y: number; scored: boolean }[] = [];
  let blocks: { x: number; w: number }[] = [];
  let travel = 0,
    bob = 0;
  function reset(cartridge: Cartridge) {
    state = "ready";
    game = cartridge;
    score = time = velocity = travel = bob = 0;
    height = 65;
    shipX = 45;
    gates = [
      { x: 164, y: 57, scored: false },
      { x: 268, y: 79, scored: false },
    ];
    blocks = [{ x: 78, w: 68 }];
  }
  reset(game);
  function end() {
    state = "over";
    play([330, 247, 165, 123]);
  }
  function award() {
    score++;
    records[game] = Math.max(score, records[game]);
    play([740, 988]);
  }
  function pause() {
    if (state === "paused") state = "running";
    else if (state === "running") state = "paused";
    else reset(game);
  }
  function action() {
    if (state === "paused") return pause();
    if (state === "over") reset(game);
    if (state === "ready") {
      state = "running";
      play([494, 659, 988]);
      return;
    }
    if (game === "orbit") {
      velocity = -83;
      play([392]);
      return;
    }
    const top = blocks[blocks.length - 1];
    const x = Math.abs(travel - top.x) < 4 ? top.x : Math.round(travel);
    const w = top.w - Math.abs(x - top.x);
    if (w < 4) return end();
    blocks.push({ x: Math.max(x, top.x), w });
    if (blocks.length > 8) blocks.shift();
    award();
    travel = 0;
    bob = 1;
  }
  function frame(dt: number, held: string) {
    if (state !== "running") return;
    time += dt;
    if (game === "stack") {
      const span = 224 - blocks[blocks.length - 1].w;
      const step = (time * (92 + Math.min(115, score * 6))) % (2 * span);
      travel = Math.abs(step - span);
      bob = Math.max(0, bob - dt * 8);
      return;
    }
    const thrust = ["a", "up", "screen"].includes(held);
    velocity = Math.max(
      -87,
      Math.min(106, velocity + dt * (thrust ? -198 : 204)),
    );
    height += velocity * dt;
    if (held === "down") velocity = 65;
    if (held === "left" || held === "right") {
      shipX = Math.max(
        24,
        Math.min(98, shipX + (held === "left" ? -1 : 1) * dt * 65),
      );
    }
    if (height < 8 || height > 128) return end();
    for (const gate of gates) {
      gate.x -= dt * (54 + Math.min(score * 2, 40));
      if (Math.abs(gate.x - shipX) < 14 && Math.abs(gate.y - height) > 24)
        return end();
      if (!gate.scored && gate.x < shipX - 14) {
        gate.scored = true;
        award();
      }
      if (gate.x < -12) {
        gate.x += 208;
        gate.y = 43 + Math.round(Math.random() * 50);
        gate.scored = false;
      }
    }
  }
  function draw(g: CanvasRenderingContext2D) {
    const flight = game === "orbit";
    function rect(x: number, y: number, w: number, h: number, color: string) {
      g.fillStyle = color;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function text(
      value: string,
      x: number,
      y: number,
      size: number,
      color = "#fff4cb",
    ) {
      g.fillStyle = color;
      g.font = "bold " + size + "px monospace";
      g.textAlign = "center";
      g.fillText(value, x, y);
    }
    const night = "#131435",
      mint = "#7ef8de",
      gold = "#ffbc3d";
    const sky = g.createLinearGradient(0, 0, 0, 136);
    sky.addColorStop(0, flight ? "#17183f" : "#006487");
    sky.addColorStop(1, flight ? "#633691" : "#8cffe0");
    g.fillStyle = sky;
    g.fillRect(0, 0, 224, 136);
    if (flight) {
      for (let i = 0; i < 73; i++) {
        const x =
          (((i * 113 + i * i * 7 - time * (2 + (i % 9))) % 224) + 224) % 224;
        const y = (33 * i + i * i) % 136;
        rect(x, y, 1, 1, mint);
        if (i % 7 === 1) {
          rect(x - 2, y, 5, 1, "#fefed3");
          rect(x, y - 2, 1, 5, "#fefed3");
        }
      }
      // Stepped scanlines form the gas giant and its tilted rings.
      for (let row = -27; row <= 27; row++) {
        const half = Math.round(Math.sqrt(27 ** 2 - row ** 2));
        const tone = [
          "#ffc784",
          "#fc9176",
          "#ec6074",
          "#cd427d",
          "#9b3d7b",
          "#7d3879",
        ][Math.floor((row + 27) / 10)];
        rect(101 - half, 60 + row, half * 2, 1, tone);
      }
      for (let x = -42; x <= 42; x++) {
        const y = Math.sqrt(1 - (x / 42) ** 2) * 9;
        rect(101 + x, 60 + y - x * 0.25, 1, 3, gold);
        if (Math.abs(x) > 26) rect(101 + x, 60 - y - x * 0.25, 1, 2, gold);
      }
      for (const { x, y } of gates) {
        for (const side of [-1, 1]) {
          const tip = y + side * 30;
          rect(x - 6, tip, 12, side * 100, "#0b203d");
          rect(x - 5, tip, 3, side * 100, "#388392");
          rect(x - 9, tip, 18, side * 8, night);
          rect(x - 8, tip, 16, side * 3, mint);
          rect(x - 5, tip + side * 5, 10, side * 1, "#36afbf");
        }
      }
      rect(shipX - 17, height - 2, 13, 5, "#ec5164");
      rect(shipX - 12, height - 1, 8, 3, gold);
      rect(shipX - 7, height - 7, 5, 14, "#ff6757");
      rect(shipX - 6, height - 4, 11, 9, "#fff9e9");
      rect(shipX - 1, height - 6, 5, 3, mint);
      rect(shipX + 4, height - 2, 5, 5, "#ff8056");
      rect(shipX - 3, height + 2, 7, 3, "#b2b9ec");
    } else {
      for (let i = 0; i < 15; i++) {
        const x = (i * 67) % 219,
          y = 60 + ((i * 41) % 55);
        rect(x, y, 27, 80, "#408daf");
        rect(x, y, 27, 2, "#f1ffa2");
        for (let j = 0; j < 8; j++) rect(x + 3, y + j * 7 + 6, 5, 3, "#78cad0");
      }
      function slab(x: number, y: number, w: number, color: string) {
        rect(x, y, w, 10, night);
        rect(x + 1, y + 1, w - 2, 7, color);
        rect(x + 1, y + 1, w - 2, 2, "#fff1a4");
        for (let i = x + 3; i < x + w - 3; i += 7)
          rect(i, y + 4, 2, 4, "#29234767");
      }
      const top = blocks[blocks.length - 1];
      const x = state === "ready" ? 25 : travel;
      rect(x + top.w / 2 - 1, 0, 2, 30, night);
      rect(x + top.w / 2 - 5, 25, 10, 5, gold);
      slab(x, 30, top.w, "#ff703d");
      blocks.forEach(({ x, w }, i) =>
        slab(
          x,
          126 - i * 10 - (i === blocks.length - 1 ? bob * 18 : 0),
          w,
          [gold, "#fc659c", mint][i % 3],
        ),
      );
    }
    rect(0, 0, 224, 16, "#100c29b5");
    text(flight ? "ORBIT" : "STACK", 22, 12, 11, mint);
    text(score.toString().padStart(3, "0"), 112, 12, 13);
    text("HI " + records[game].toString().padStart(3, "0"), 199, 12, 10, gold);
    if (state !== "running") {
      const label =
        state === "ready"
          ? flight
            ? "TAP TO FLY"
            : "TAP TO STACK"
          : state === "paused"
            ? "RESUME"
            : "TRY AGAIN";
      rect(61, 96, 102, 20, night);
      rect(61, 96, 102, 2, mint);
      text(label, 112, 111, 12);
    }
  }
  return {
    reset,
    action,
    pause,
    frame,
    draw,
    get running() {
      return state === "running";
    },
  };
}
