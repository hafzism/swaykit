import { isCalendarDate } from "./calendar-date";
import { choiceLabels } from "./choice-labels";

export type Config = Record<string, string | number | boolean>;
type ControlBase = { key: string; label: string };
export type Control = ControlBase &
  (
    | { type: "range"; min: number; max: number; step: number; unit: string }
    | { type: "select"; options: string[] }
    | { type: "toggle" }
    | { type: "date" }
    | { type: "time" }
    | { type: "text"; length: number }
  );
export type MediaInput = {
  key: "imageSrc" | "images" | "videoSrc" | "audioSrc" | "prizeImage";
  kind: "image" | "images" | "video" | "audio";
  label: string;
};
export type MediaValues = {
  imageSrc?: string;
  images?: string[];
  videoSrc?: string;
  audioSrc?: string;
  prizeImage?: string;
};
export type Item = {
  media?: MediaInput[];
  slug: string;
  name: string;
  component: string;
  category: "3D" | "UI";
  callback?: string;
  action?: "play" | "pulse" | "swing" | "advance" | "restart";
  hint: string;
  tags: string[];
  dependencies: string[];
  defaults: Config;
  controls: Control[];
  presets: Record<string, Config>;
};
const range = (
  key: string,
  label: string,
  min = 0,
  max = 100,
  step = 1,
  unit = "%",
): Control => ({ key, label, type: "range", min, max, step, unit });
const select = (key: string, label: string, ...options: string[]): Control => ({
  key,
  label,
  type: "select",
  options,
});
const toggle = (key: string, label: string): Control => ({
  key,
  label,
  type: "toggle",
});
const text = (key: string, label: string, length: number): Control => ({
  key,
  label,
  type: "text",
  length,
});
const audio = toggle("sound", "Sound");
const disabled = toggle("disabled", "Disabled");
const metal = select("finish", "Finish", "silver", "graphite");
const three = ["three", "@types/three"];
const entries: Item[] = [
  {
    slug: "solar-orrery",
    name: "Solar Orrery",
    component: "SolarOrrery",
    category: "3D",
    tags: [
      "planet",
      "space",
      "orbit",
      "earth",
      "saturn",
      "astronomy",
      "clockwork",
      "brass",
    ],
    hint: "Drag to wind · Tap a planet · Tap the sun to pause",
    dependencies: three,
    defaults: {
      finish: "midnight",
      speed: 1,
      running: true,
      reverse: false,
      focus: "system",
    },
    controls: [
      select("finish", "Base", "midnight", "ivory", "oxblood", "pine"),
      select(
        "focus",
        "Inspect",
        "system",
        "mercury",
        "venus",
        "earth",
        "mars",
        "jupiter",
        "saturn",
      ),
      range("speed", "Orbit speed", 0.25, 4, 0.25, "×"),
      toggle("running", "Running"),
      toggle("reverse", "Reverse"),
    ],
    presets: {
      Midnight: {},
      Porcelain: { finish: "ivory", speed: 0.5 },
      Retrograde: { finish: "oxblood", speed: 2, reverse: true },
      Rings: { finish: "pine", focus: "saturn" },
    },
  },
  {
    slug: "capsule-machine",
    name: "Capsule Machine",
    component: "CapsuleMachine",
    category: "3D",
    tags: [
      "gacha",
      "vending",
      "prize",
      "dispenser",
      "toy",
      "gumball",
      "physics",
      "image",
    ],
    hint: "Shake the globe · Turn the crank · Tap the capsule to open",
    dependencies: three,
    media: [{ key: "imageSrc", label: "Prize artwork", kind: "image" }],
    callback: "onPrize",
    defaults: {
      finish: "poppy",
      label: "GACHA",
      speed: 1,
      sound: true,
    },
    controls: [
      text("label", "Sign", 8),
      select("finish", "Shell", "poppy", "lagoon", "plum", "graphite"),
      range("speed", "Crank speed", 0.5, 2, 0.1, "×"),
      audio,
    ],
    presets: {
      Poppy: {},
      Lagoon: { finish: "lagoon", label: "LUCKY" },
      Plum: { finish: "plum", label: "COSMOS", speed: 0.7 },
      Noir: { finish: "graphite", label: "SECRET", speed: 1.6 },
    },
  },
  {
    slug: "receipt-printer",
    name: "Receipt Printer",
    component: "ReceiptPrinter",
    category: "3D",
    tags: [
      "thermal",
      "paper",
      "ticket",
      "artwork",
      "message",
      "image",
      "print",
      "download",
    ],
    hint: "Hold Feed to print · Pull to tear · Tap the receipt to save",
    dependencies: three,
    media: [{ key: "imageSrc", label: "Receipt artwork", kind: "image" }],
    callback: "onPrint",
    defaults: {
      heading: "SWAYKIT",
      message: "Good things take time.",
      finish: "ivory",
      ink: "black",
      speed: 1,
      sound: true,
    },
    controls: [
      text("heading", "Heading", 18),
      text("message", "Message", 54),
      select("finish", "Shell", "ivory", "graphite", "sage", "tangerine"),
      select("ink", "Ink", "black", "indigo", "cranberry"),
      range("speed", "Print speed", 0.5, 2, 0.1, "×"),
      audio,
    ],
    presets: {
      Studio: {},
      Botanical: {
        finish: "sage",
        heading: "FIELD NOTES",
        message: "A walk in the woods.",
      },
      Express: {
        finish: "tangerine",
        speed: 2,
        ink: "cranberry",
        heading: "EXPRESS",
        message: "One way to anywhere.",
      },
      Blueprint: {
        finish: "graphite",
        ink: "indigo",
        heading: "EDITION 01",
        message: "Printed in blue.",
      },
    },
  },
  {
    slug: "retro-handheld",
    name: "Retro Handheld",
    component: "RetroHandheld",
    category: "3D",
    tags: [
      "game",
      "console",
      "arcade",
      "pixel",
      "portable",
      "cartridge",
      "retro",
    ],
    hint: "Tap the screen to play · Tap the cartridge to switch games",
    dependencies: three,
    defaults: {
      game: "orbit",
      finish: "ivory",
      brightness: 95,
      speed: 1,
      sound: true,
    },
    controls: [
      select("game", "Cartridge", "orbit", "stack"),
      select("finish", "Shell", "ivory", "mango", "lavender", "graphite"),
      range("brightness", "Brightness", 25),
      range("speed", "Game speed", 0.5, 1.5, 0.1, "×"),
      audio,
    ],
    presets: {
      Classic: {},
      Citrus: { finish: "mango", game: "stack" },
      Dream: { finish: "lavender", speed: 0.7 },
      Turbo: { finish: "graphite", game: "stack", speed: 1.3 },
    },
  },
  {
    slug: "claw-machine",
    name: "Claw Machine",
    component: "ClawMachine",
    category: "3D",
    tags: [
      "arcade",
      "game",
      "crane",
      "prize",
      "joystick",
      "toy",
      "grab",
      "image",
    ],
    hint: "Drag the stick or tap a prize · Press the red button to grab",
    dependencies: three,
    media: [{ key: "prizeImage", label: "Prize artwork", kind: "image" }],
    callback: "onWin",
    defaults: {
      finish: "cherry",
      marquee: "LUCKY",
      grip: 70,
      sound: true,
    },
    controls: [
      text("marquee", "Marquee", 10),
      select("finish", "Cabinet", "cherry", "mint", "lilac", "graphite"),
      range("grip", "Grip"),
      audio,
    ],
    presets: {
      Classic: {},
      Mint: { finish: "mint", marquee: "CATCH", grip: 95 },
      Candy: { finish: "lilac", marquee: "DREAM" },
      Expert: { finish: "graphite", marquee: "JACKPOT", grip: 22 },
    },
  },

  {
    slug: "crt-television",
    name: "CRT Television",
    component: "CrtTelevision",
    category: "3D",
    tags: [
      "tv",
      "vintage",
      "crt",
      "broadcast",
      "channel",
      "video",
      "photo",
      "static",
    ],
    hint: "Tap to tune · Hold to freeze · Turn the dials",
    dependencies: three,
    media: [
      { key: "imageSrc", label: "Channel 1 image", kind: "image" },
      { key: "videoSrc", label: "Channel 2 video", kind: "video" },
    ],
    defaults: {
      finish: "tangerine",
      channel: 1,
      brightness: 90,
      scanlines: 36,
      mono: false,
      on: true,
    },
    controls: [
      select("finish", "Cabinet", "tangerine", "cream", "graphite"),
      range("channel", "Channel", 1, 4, 1, ""),
      range("brightness", "Brightness", 10, 100),
      range("scanlines", "Scanlines"),
      toggle("mono", "Monochrome"),
      toggle("on", "Power"),
    ],
    presets: {
      Sunset: {},
      Vector: { finish: "graphite", channel: 2, scanlines: 58 },
      Broadcast: { finish: "cream", channel: 3, scanlines: 28 },
      Snow: { finish: "graphite", channel: 4, mono: true, brightness: 65 },
    },
  },
  {
    slug: "desktop-fan",
    name: "Desktop Fan",
    component: "DesktopFan",
    category: "3D",
    tags: [
      "fan",
      "desk",
      "wind",
      "physics",
      "breeze",
      "oscillation",
      "ribbons",
    ],
    hint: "Drag to aim · Tap for power · Hold for a gust",
    dependencies: three,
    defaults: {
      finish: "seafoam",
      speed: 2,
      tilt: 6,
      turn: 23,
      oscillate: true,
      ribbons: true,
    },
    controls: [
      select("finish", "Enamel", "seafoam", "ivory", "graphite", "cherry"),
      range("speed", "Speed", 0, 3, 1, ""),
      range("tilt", "Tilt", -18, 30, 1, "°"),
      range("turn", "Direction", -55, 55, 1, "°"),
      toggle("oscillate", "Oscillate"),
      toggle("ribbons", "Streamers"),
    ],
    presets: {
      Breeze: {},
      Still: {
        finish: "ivory",
        speed: 0,
        turn: -16,
        tilt: 8,
        oscillate: false,
      },
      Gale: {
        finish: "cherry",
        speed: 3,
        turn: 36,
        tilt: 12,
        oscillate: false,
      },
      Studio: { finish: "graphite", speed: 1, ribbons: false },
    },
  },
  {
    slug: "mechanical-safe",
    name: "Mechanical Safe",
    component: "MechanicalSafe",
    category: "3D",
    tags: [
      "safe",
      "vault",
      "combination",
      "lock",
      "secret",
      "puzzle",
      "door",
      "image",
      "message",
    ],
    hint: "Match each digit · Tap the handle to confirm",
    dependencies: three,
    media: [{ key: "imageSrc", label: "Inside photo", kind: "image" }],
    defaults: {
      finish: "graphite",
      combination: 246,
      message: "For you",
      open: false,
    },
    controls: [
      select("finish", "Steel", "graphite", "ivory", "navy"),
      range("combination", "Combination", 0, 999, 1, ""),
      text("message", "Inside note", 28),
      toggle("open", "Open door"),
    ],
    presets: {
      Vault: {},
      Archive: {
        finish: "ivory",
        combination: 135,
        message: "Private collection",
      },
      Treasure: {
        finish: "navy",
        combination: 808,
        message: "A little luck",
        open: true,
      },
    },
  },

  {
    slug: "puzzle-cube",
    name: "Puzzle Cube",
    component: "PuzzleCube",
    category: "3D",
    tags: [
      "rubik",
      "toy",
      "game",
      "puzzle",
      "twist",
      "cube",
      "solve",
      "scramble",
    ],
    hint: "Swipe a row · Tap a face · Switch to Rotate",
    dependencies: three,
    defaults: { palette: "classic", body: "graphite", mark: true, speed: 1 },
    controls: [
      select("palette", "Tiles", "classic", "sherbet", "mineral"),
      select("body", "Core", "graphite", "ivory"),
      range("speed", "Turn speed", 0.5, 2, 0.1, "×"),
      toggle("mark", "Maker’s mark"),
    ],
    presets: {
      Classic: {},
      Sorbet: { palette: "sherbet", body: "ivory" },
      Earth: { palette: "mineral", mark: false, speed: 0.7 },
    },
  },
  {
    slug: "photo-gallery",
    name: "Photo Gallery",
    component: "PhotoGallery",
    category: "3D",
    tags: [
      "image",
      "photo",
      "upload",
      "pictures",
      "draggable",
      "gallery",
      "prints",
      "stack",
      "polaroid",
    ],
    hint: "Flick a print · Tap to enlarge",
    dependencies: three,
    media: [{ key: "images", label: "Gallery photos", kind: "images" }],
    defaults: {
      caption: "Field notes",
      film: "color",
      paper: "white",
      friction: 42,
    },
    controls: [
      text("caption", "Caption", 22),
      select("film", "Film", "color", "warm", "mono"),
      select("paper", "Paper", "white", "cream", "ink"),
      range("friction", "Friction"),
    ],
    presets: {
      Studio: {},
      Archive: { film: "warm", paper: "cream", caption: "From the archive" },
      Noir: {
        film: "mono",
        paper: "ink",
        caption: "After hours",
        friction: 26,
      },
    },
  },

  {
    slug: "instant-camera",
    media: [{ key: "imageSrc", label: "Camera photo", kind: "image" }],
    name: "Instant Camera",
    component: "InstantCamera",
    category: "3D",
    tags: [
      "polaroid",
      "photo",
      "film",
      "camera",
      "flash",
      "instant",
      "shutter",
      "print",
    ],
    hint: "Press the red shutter · Drag the lens to zoom",
    dependencies: three,
    callback: "onCapture",
    defaults: {
      finish: "ivory",
      film: "original",
      grain: 32,
      caption: "",
      zoom: 1,
      flash: true,
      sound: true,
    },
    controls: [
      select("finish", "Body", "ivory", "graphite", "mint", "coral"),
      select("film", "Film", "original", "warm", "mono"),
      text("caption", "Print caption", 32),
      range("zoom", "Zoom", 1, 3, 0.1, "×"),
      range("grain", "Film grain"),
      toggle("flash", "Flash"),
      audio,
    ],
    presets: {
      Classic: {},
      Noir: { finish: "graphite", film: "mono", flash: false, grain: 52 },
      Sage: { finish: "mint", film: "warm", grain: 24 },
      Sunset: { finish: "coral", film: "warm", grain: 52, flash: false },
    },
  },
  {
    slug: "mechanical-keyboard",
    name: "Keyboard",
    component: "MechanicalKeyboard",
    category: "3D",
    tags: [
      "keys",
      "type",
      "mechanical",
      "typing",
      "switches",
      "keycaps",
      "qwerty",
    ],
    hint: "Type, hold or slide · Brush to paint keys",
    dependencies: three,
    callback: "onTextChange",
    defaults: {
      layout: "auto",
      keycaps: "midnight",
      caseFinish: "black",
      accent: "lavender",
      legends: "sans",
      spaceLabel: "",
      switchType: "thock",
      angle: 42,
      turn: -35,
      travel: 4,
      volume: 58,
      sound: true,
      backlight: true,
      paint: "",
    },
    controls: [
      select(
        "keycaps",
        "Keycaps",
        "midnight",
        "porcelain",
        "carbon",
        "sand",
        "ice",
      ),
      select(
        "accent",
        "Accent",
        "lavender",
        "graphite",
        "orange",
        "blue",
        "sage",
      ),
      select("caseFinish", "Case", "silver", "black"),
      select("legends", "Legends", "sans", "mono", "blank"),
      text("spaceLabel", "Spacebar", 16),
      select("switchType", "Switch sound", "thock", "clicky", "silent"),
      range("volume", "Volume"),
      audio,
      range("travel", "Key travel", 1, 5, 0.5, "mm"),
      toggle("backlight", "Backlight"),
      select("layout", "Layout", "auto", "full", "compact"),
      range("angle", "Tilt", 0, 48, 1, "°"),
      range("turn", "Rotation", -35, 35, 1, "°"),
    ],
    presets: {
      Violet: {},
      Studio: {
        keycaps: "porcelain",
        caseFinish: "silver",
        accent: "graphite",
        angle: 30,
        turn: 6,
        spaceLabel: "Swaykit",
        backlight: false,
      },
      Noir: {
        keycaps: "carbon",
        caseFinish: "black",
        accent: "orange",
        switchType: "clicky",
        legends: "mono",
        turn: 6,
        angle: 30,
        backlight: true,
      },
      Dune: {
        keycaps: "sand",
        accent: "sage",
        switchType: "silent",
        turn: -5,
        caseFinish: "silver",
        angle: 30,
        backlight: false,
      },
      Glacier: {
        keycaps: "ice",
        caseFinish: "silver",
        backlight: false,
        accent: "blue",
        legends: "mono",
        angle: 18,
        turn: 0,
      },
    },
  },
  {
    slug: "form-instrument",
    name: "Form",
    component: "FormInstrument",
    category: "3D",
    action: "pulse",
    hint: "Press and drag the pins",
    tags: ["surface", "pins", "3D", "waves", "physics"],
    dependencies: three,
    defaults: { mode: "wave", height: 72, frequency: 45, hold: false },
    controls: [
      select("mode", "Pattern", "wave", "ripple", "saddle"),
      range("height", "Height"),
      range("frequency", "Frequency"),
      toggle("hold", "Hold motion"),
    ],
    presets: {
      Rolling: {},
      Echo: { mode: "ripple", height: 96, frequency: 34 },
      Weave: { mode: "saddle", height: 95, frequency: 52 },
      Still: { hold: true, height: 24 },
    },
  },
  {
    slug: "swing-pass",
    media: [{ key: "imageSrc", label: "Pass portrait", kind: "image" }],
    name: "Pass",
    component: "SwingPass",
    category: "3D",
    action: "swing",
    hint: "Tap to flip, drag to swing",
    tags: ["card", "badge", "lanyard", "physics", "id", "profile"],
    dependencies: three,
    defaults: {
      name: "Alex Morgan",
      role: "Creative developer",
      finish: "carbon",
      damping: 36,
      back: false,
    },
    controls: [
      text("name", "Name", 24),
      text("role", "Role", 32),
      select("finish", "Finish", "carbon", "paper"),
      range("damping", "Damping"),
      toggle("back", "Reverse side"),
    ],
    presets: {
      Studio: {},
      Paper: { finish: "paper", role: "Art director" },
      Float: { damping: 4 },
      Guest: {
        name: "Guest",
        role: "Open studio",
        finish: "paper",
        damping: 78,
      },
    },
  },
  {
    slug: "flip-counter",
    name: "Flip",
    component: "FlipCounter",
    category: "3D",
    action: "advance",
    hint: "Tap, hold or slide a digit",
    tags: ["counter", "number", "split flap", "ticker", "mechanical"],
    dependencies: three,
    defaults: {
      count: 2468,
      finish: "graphite",
      label: "Swaykit / No. 04",
      duration: 330,
    },
    controls: [
      range("count", "Count", 0, 9999, 1, ""),
      text("label", "Top label", 20),
      select("finish", "Digits", "graphite", "ivory"),
      range("duration", "Flip time", 120, 720, 10, " ms"),
    ],
    presets: {
      Classic: {},
      Ivory: { finish: "ivory", count: 1024 },
      Rapid: { duration: 140, count: 9998 },
      Slow: { duration: 640, count: 1234 },
    },
  },
  {
    slug: "tilt-maze",
    name: "Maze",
    component: "TiltMaze",
    category: "3D",
    action: "restart",
    hint: "Hold or drag to tilt the board",
    tags: ["physics", "ball", "marble", "puzzle", "labyrinth", "game"],
    dependencies: three,
    defaults: {
      layout: "switchback",
      gravity: 72,
      friction: 48,
      finish: "porcelain",
    },
    controls: [
      select("layout", "Layout", "switchback", "spiral", "open"),
      range("gravity", "Gravity", 10),
      range("friction", "Friction"),
      select("finish", "Finish", "porcelain", "carbon"),
    ],
    presets: {
      Classic: {},
      Spiral: { layout: "spiral", finish: "carbon" },
      Glide: { gravity: 95, friction: 12 },
      Easy: { layout: "open", gravity: 58, friction: 62 },
    },
  },
  {
    slug: "desk-lamp",
    name: "Lamp",
    component: "DeskLamp",
    category: "3D",
    hint: "Tap for light, hold to dim, drag to pose",
    tags: ["light", "switch", "desk", "joint", "arm", "brightness", "dimmer"],
    dependencies: three,
    defaults: {
      finish: "graphite",
      height: 69,
      reach: 63,
      brightness: 82,
      on: true,
    },
    controls: [
      toggle("on", "Power"),
      range("brightness", "Brightness"),
      range("height", "Height"),
      range("reach", "Reach"),
      select("finish", "Finish", "graphite", "porcelain", "steel"),
    ],
    presets: {
      Desk: {},
      Reading: { height: 26, reach: 78, brightness: 98, finish: "steel" },
      Night: { brightness: 22, reach: 38, height: 32 },
      Gallery: { height: 94, reach: 30, finish: "porcelain" },
    },
  },
  {
    slug: "pulse-sequencer",
    name: "Pulse",
    component: "PulseSequencer",
    category: "3D",
    action: "play",
    hint: "Tap the pads, then press play",
    tags: ["drum", "sequencer", "audio", "pads", "3D", "music"],
    dependencies: three,
    defaults: { tempo: 108, pattern: "100010100010001010101010", sound: true },
    controls: [range("tempo", "Tempo", 60, 180, 1, " bpm"), audio],
    presets: {
      Break: {},
      House: { tempo: 124, pattern: "101010100010001001010101" },
      Shuffle: { tempo: 93, pattern: "100101000010001011010110" },
      Blank: { pattern: "000000000000000000000000" },
    },
  },
  {
    slug: "loop-deck",
    media: [{ key: "audioSrc", label: "Audio track", kind: "audio" }],
    name: "Loop",
    component: "LoopDeck",
    category: "3D",
    action: "play",
    hint: "Press play or spin the record",
    tags: ["turntable", "audio", "vinyl", "music", "3D", "player"],
    dependencies: three,
    defaults: { label: "Side A", speed: 100, position: 0, sound: true },
    controls: [
      text("label", "Record label", 14),
      range("speed", "Speed", 50, 150),
      range("position", "Cue point"),
      audio,
    ],
    presets: {
      Original: {},
      Slow: { label: "After hours", speed: 68, position: 25 },
      Fast: { label: "45 RPM", speed: 135 },
      Silent: { sound: false },
    },
  },
  {
    slug: "mix-console",
    name: "Mix",
    component: "MixConsole",
    category: "3D",
    action: "play",
    hint: "Drag the faders or mute a channel",
    tags: ["audio", "3D", "mixer", "fader", "slider", "music"],
    dependencies: three,
    defaults: {
      bass: 74,
      keys: 42,
      pad: 85,
      lead: 56,
      mutes: "0000",
      sound: true,
    },
    controls: [
      range("bass", "Bass"),
      range("keys", "Keys"),
      range("pad", "Pad"),
      range("lead", "Lead"),
      audio,
    ],
    presets: {
      Studio: {},
      Ambient: { bass: 22, keys: 65, pad: 96, lead: 18 },
      Bass: { bass: 94, keys: 30, pad: 47, lead: 14 },
      Flat: { bass: 60, keys: 60, pad: 60, lead: 60 },
    },
  },
  {
    slug: "cell-progress",
    name: "Cell Progress",
    component: "CellProgress",
    category: "UI",
    tags: [
      "progress bar",
      "progressbar",
      "loading",
      "battery",
      "energy",
      "charge",
      "level",
      "meter",
      "percentage",
      "status",
      "indicator",
    ],
    hint: "Drag the glass or hold the bolt · Tap at full to reset",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Charge",
      defaultValue: 68,
      finish: "lime",
      showValue: true,
      interactive: true,
    },
    controls: [
      range("defaultValue", "Progress"),
      select("finish", "Liquid", "lime", "aqua", "ember"),
      toggle("showValue", "Percentage"),
      toggle("interactive", "Interactive"),
      text("label", "Accessible name", 40),
    ],
    presets: {
      Charge: {},
      Upload: { finish: "aqua", defaultValue: 42, label: "Upload" },
      Reserve: { finish: "ember", defaultValue: 19, label: "Remaining power" },
    },
  },
  {
    slug: "hourglass-loader",
    name: "Hourglass Loader",
    component: "HourglassLoader",
    category: "UI",
    tags: [
      "loading",
      "loader",
      "hourglass",
      "timer",
      "waiting",
      "sand",
      "indeterminate",
      "spinner",
      "status",
      "indicator",
      "loop",
    ],
    hint: "Tap to flip · Hold to pause the sand",
    callback: "onFlip",
    dependencies: [],
    defaults: {
      label: "Loading",
      duration: 6000,
      size: 172,
      finish: "bronze",
      running: true,
      interactive: true,
    },
    controls: [
      select("finish", "Frame", "bronze", "graphite", "silver"),
      range("duration", "Drain time", 1500, 30000, 500, "ms"),
      range("size", "Height", 24, 240, 2, "px"),
      toggle("running", "Running"),
      toggle("interactive", "Interactive"),
      text("label", "Accessible name", 40),
    ],
    presets: {
      Bronze: {},
      Quick: { finish: "graphite", duration: 2500, size: 144 },
      Silver: { finish: "silver", duration: 12000, size: 184 },
    },
  },
  {
    slug: "marquee-rating",
    name: "Marquee Rating",
    component: "MarqueeRating",
    category: "UI",
    tags: [
      "rating",
      "star rating",
      "rating stars",
      "review",
      "half stars",
      "score",
      "feedback",
      "stars",
      "form",
    ],
    hint: "Tap or drag across the stars · Use the arrow keys to adjust",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Rating",
      defaultValue: 3.5,
      step: 0.5,
      finish: "midnight",
      readOnly: false,
      disabled: false,
    },
    controls: [
      range("defaultValue", "Rating", 0, 5, 0.5, " / 5"),
      range("step", "Star increment", 0.5, 1, 0.5, ""),
      select("finish", "Frame", "midnight", "porcelain", "cranberry"),
      text("label", "Accessible name", 40),
      toggle("readOnly", "Read only"),
      disabled,
    ],
    presets: {
      Cinema: {},
      Review: { finish: "porcelain", step: 1, defaultValue: 4 },
      Encore: { finish: "cranberry", defaultValue: 5 },
    },
  },
  {
    slug: "turbine-spinner",
    name: "Turbine Spinner",
    component: "TurbineSpinner",
    category: "UI",
    tags: [
      "loading",
      "loader",
      "spin",
      "spinner",
      "turbine",
      "fan",
      "rotor",
      "indeterminate",
      "indicator",
      "loop",
      "status",
    ],
    hint: "Tap to stop or start · Hold to brake · Flick the rim",
    callback: "onRunningChange",
    dependencies: [],
    defaults: {
      label: "Loading",
      defaultRunning: true,
      speed: 48,
      size: 166,
      finish: "titanium",
      interactive: true,
    },
    controls: [
      select("finish", "Rotor", "titanium", "copper", "carbon"),
      range("speed", "Speed", 10, 120, 1, " rpm"),
      range("size", "Diameter", 24, 220, 2, "px"),
      toggle("defaultRunning", "Running"),
      toggle("interactive", "Interactive"),
      text("label", "Accessible name", 40),
    ],
    presets: {
      Titanium: {},
      Copper: { finish: "copper", speed: 22, size: 182 },
      Carbon: { finish: "carbon", speed: 90, size: 150 },
    },
  },
  {
    slug: "transit-steps",
    name: "Transit Steps",
    component: "TransitSteps",
    category: "UI",
    tags: [
      "steps",
      "stepper",
      "train",
      "form",
      "progress",
      "progress tracker",
      "milestones",
      "wizard",
      "multi step",
      "navigation",
      "checkout",
    ],
    hint: "Drag the train or press a station · Arrows change steps",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Checkout",
      options: "Cart, Details, Pay, Done",
      defaultValue: "Details",
      finish: "express",
      disabled: false,
    },
    controls: [
      text("options", "Steps, separated by commas", 120),
      select("defaultValue", "Current step"),
      select("finish", "Train", "express", "coast", "forest"),
      text("label", "Accessible name", 40),
      disabled,
    ],
    presets: {
      Express: {},
      Travel: {
        label: "Booking",
        options: "Route, Seats, Pay",
        defaultValue: "Route",
        finish: "coast",
      },
      Studio: {
        label: "Project",
        options: "Brief, Draft, Edit, Final",
        defaultValue: "Edit",
        finish: "forest",
      },
    },
  },
  {
    slug: "drawer-accordion",
    name: "Drawer Accordion",
    component: "DrawerAccordion",
    category: "UI",
    tags: [
      "accordion",
      "disclosure",
      "drawer",
      "collapse",
      "expand",
      "FAQ",
      "panels",
      "cabinet",
    ],
    hint: "Pull a handle down or up · Tap a drawer to toggle",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Archive",
      heading1: "Field notes",
      content1: "Meet at the north pier at sunrise.",
      heading2: "Equipment",
      content2: "Camera, spare film and a light meter.",
      heading3: "Contacts",
      content3: "Call the studio after the shoot.",
      finish: "teal",
      defaultValue: "first",
      disabled: false,
    },
    controls: [
      select("finish", "Cabinet", "teal", "graphite", "clay"),
      select("defaultValue", "Open drawer", "first", "second", "third", "none"),
      text("label", "Accessible name", 32),
      text("heading1", "First label", 20),
      text("content1", "First note", 70),
      text("heading2", "Second label", 20),
      text("content2", "Second note", 70),
      text("heading3", "Third label", 20),
      text("content3", "Third note", 70),
      disabled,
    ],
    presets: {
      Archive: {},
      Studio: {
        label: "Studio",
        finish: "graphite",
        defaultValue: "second",
        heading1: "Session",
        content1: "Room B, four in the afternoon.",
        heading2: "Track list",
        content2: "Daylight, Interlude, Blue Hour.",
        heading3: "Mix notes",
        content3: "Keep the first vocal take.",
      },
      Café: {
        label: "Café",
        finish: "clay",
        defaultValue: "third",
        heading1: "Coffee",
        content1: "Single origin from Oaxaca.",
        heading2: "Bakery",
        content2: "Try the cardamom buns.",
        heading3: "Hours",
        content3: "Open daily from 8 am to 6 pm.",
      },
    },
  },
  {
    slug: "vault-modal",
    name: "Vault Modal",
    component: "VaultModal",
    category: "UI",
    tags: [
      "modal",
      "dialog",
      "confirm",
      "popup",
      "overlay",
      "alert",
      "vault",
      "lock",
      "safe",
    ],
    hint: "Tap the door or turn the wheel clockwise",
    callback: "onConfirm",
    dependencies: [],
    defaults: {
      label: "Open vault",
      title: "Open this vault?",
      message: "Anyone here will be able to see its contents.",
      confirmLabel: "Open",
      cancelLabel: "Cancel",
      finish: "graphite",
      disabled: false,
    },
    controls: [
      text("label", "Door label", 24),
      text("title", "Title", 48),
      text("message", "Message", 160),
      text("confirmLabel", "Confirm key", 20),
      text("cancelLabel", "Cancel key", 20),
      select("finish", "Door", "graphite", "steel", "olive"),
      disabled,
    ],
    presets: {
      Vault: {},
      Publish: {
        label: "Publish",
        title: "Publish changes?",
        message: "Your new version will be visible to everyone.",
        confirmLabel: "Publish",
        finish: "steel",
      },
      Archive: {
        label: "Archive",
        title: "Archive project?",
        message: "You can restore this project from the archive.",
        confirmLabel: "Archive",
        cancelLabel: "Keep",
        finish: "olive",
      },
    },
  },
  {
    slug: "label-tooltip",
    name: "Label Tooltip",
    component: "LabelTooltip",
    category: "UI",
    tags: [
      "tooltip",
      "tool tip",
      "hover",
      "focus",
      "helper",
      "text",
      "label",
      "hint",
      "icon",
      "key",
    ],
    hint: "Hover, focus or tap a key · Tap outside to hide",
    dependencies: [],
    defaults: {
      leftText: "Copy link",
      text: "Save for later",
      rightText: "Share",
      finish: "ivory",
      placement: "top",
      delay: 200,
    },
    controls: [
      text("leftText", "Link tip", 42),
      text("text", "Bookmark tip", 42),
      text("rightText", "Share tip", 42),
      select("finish", "Case", "ivory", "graphite", "yellow"),
      select("placement", "Placement", "top", "bottom"),
      range("delay", "Hover delay", 0, 1000, 50, "ms"),
    ],
    presets: {
      Ivory: {},
      Shortcuts: {
        finish: "graphite",
        leftText: "Copy · ⌘ C",
        text: "Save · ⌘ S",
        rightText: "Share · ⌘ K",
        delay: 100,
      },
      Travel: {
        finish: "yellow",
        placement: "bottom",
        leftText: "Copy route",
        text: "Pin this stop",
        rightText: "Send trip",
        delay: 350,
      },
    },
  },
  {
    slug: "pager-toast",
    name: "Pager Toast",
    component: "PagerToast",
    category: "UI",
    tags: [
      "toast",
      "notification",
      "message",
      "snackbar",
      "status",
      "banner",
      "feedback",
      "pager",
      "alert",
      "swipe",
    ],
    hint: "Tap to send · Hold to pause · Swipe to dismiss",
    callback: "onOpenChange",
    dependencies: [],
    defaults: {
      label: "Send ping",
      message: "Message sent",
      finish: "mango",
      duration: 5000,
      placement: "bottom",
    },
    controls: [
      text("label", "Send key", 18),
      text("message", "Notification", 90),
      select("finish", "Case", "mango", "ink", "mint"),
      select("placement", "Placement", "top", "bottom"),
      range("duration", "Duration (0 keeps open)", 0, 12000, 1000, "ms"),
    ],
    presets: {
      Ping: {},
      Saved: {
        label: "Save",
        message: "Draft saved",
        finish: "mint",
        duration: 3000,
      },
      Delivery: {
        label: "Track",
        message: "Your order has arrived",
        finish: "ink",
        placement: "top",
        duration: 0,
      },
    },
  },
  {
    slug: "flip-date-picker",
    name: "Flip Date Picker",
    component: "FlipDatePicker",
    category: "UI",
    tags: [
      "date picker",
      "calendar",
      "day",
      "month",
      "year",
      "datepicker",
      "input",
      "form",
      "schedule",
    ],
    hint: "Swipe to change days · Tap the date for the calendar",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Date",
      defaultValue: "2026-12-23",
      finish: "scarlet",
      weekStart: "monday",
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 28),
      { key: "defaultValue", type: "date", label: "Date" },
      select("finish", "Cover", "scarlet", "ink", "pine"),
      select("weekStart", "First day", "monday", "sunday"),
      disabled,
    ],
    presets: {
      Scarlet: {},
      "Leap day": {
        finish: "ink",
        weekStart: "sunday",
        defaultValue: "2028-02-29",
      },
      Pine: { finish: "pine", defaultValue: "2027-04-16" },
    },
  },
  {
    slug: "lens-search",
    name: "Lens Search",
    component: "LensSearch",
    category: "UI",
    tags: [
      "search bar",
      "search input",
      "searchbox",
      "suggestions",
      "autocomplete",
      "combobox",
      "typeahead",
      "form",
    ],
    hint: "Type to filter · Tap a result or press Enter",
    callback: "onSearch",
    dependencies: [],
    defaults: {
      label: "Search",
      placeholder: "Search components",
      suggestions:
        "Range Slider, Reel Select, Latch Checkbox, Solar Orrery, Instant Camera",
      finish: "graphite",
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 28),
      text("placeholder", "Placeholder", 40),
      text("suggestions", "Suggestions, separated by commas", 240),
      metal,
      disabled,
    ],
    presets: {
      Library: {},
      Cities: {
        label: "Destination",
        placeholder: "Find a city",
        suggestions: "London, Lisbon, Seoul, Tokyo, Mumbai, Copenhagen",
        finish: "silver",
      },
      Music: {
        label: "Genre",
        placeholder: "Search genres",
        suggestions: "Ambient, Electronic, Folk, House, Jazz, Pop, Soul",
      },
    },
  },
  {
    slug: "folio-tabs",
    name: "Folio Tabs",
    component: "FolioTabs",
    category: "UI",
    tags: [
      "tabs",
      "navigation",
      "tab list",
      "swipe",
      "folder",
      "panel",
      "paper",
    ],
    hint: "Tap a tab or swipe the paper · Arrows switch tabs",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Workspace",
      options: "Notes, Tasks, Files",
      defaultValue: "Notes",
      finish: "manila",
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 28),
      text("options", "Tabs, separated by commas", 96),
      select("defaultValue", "Open tab"),
      select("finish", "Folder", "manila", "sage", "slate"),
      disabled,
    ],
    presets: {
      Manila: {},
      Checklist: { finish: "sage", defaultValue: "Tasks" },
      Archive: { finish: "slate", defaultValue: "Files" },
    },
  },
  {
    slug: "tape-input",
    name: "Tape Input",
    component: "TapeInput",
    category: "UI",
    tags: [
      "text input",
      "text field",
      "textbox",
      "email",
      "single line",
      "input",
      "form",
      "label",
      "type",
    ],
    hint: "Type on the tape · Tap the orange key to clear",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Project name",
      placeholder: "Untitled",
      type: "text",
      maxLength: 32,
      finish: "ivory",
      sound: false,
      disabled: false,
    },
    controls: [
      text("label", "Label", 30),
      text("placeholder", "Placeholder", 48),
      select("type", "Input type", "text", "email", "tel", "url"),
      range("maxLength", "Character limit", 1, 120, 1, ""),
      select("finish", "Finish", "ivory", "cobalt", "charcoal"),
      audio,
      disabled,
    ],
    presets: {
      Project: {},
      Email: {
        label: "Email",
        placeholder: "you@example.com",
        type: "email",
        maxLength: 100,
        finish: "cobalt",
      },
      Website: {
        label: "Website",
        placeholder: "https://",
        type: "url",
        maxLength: 120,
        finish: "charcoal",
        sound: true,
      },
    },
  },
  {
    slug: "dial-time-picker",
    name: "Dial Time Picker",
    component: "DialTimePicker",
    category: "UI",
    tags: [
      "time picker",
      "clock",
      "hours",
      "minutes",
      "timer",
      "timepicker",
      "schedule",
      "alarm",
      "watch",
      "input",
      "form",
    ],
    hint: "Drag a hand · Hold an arrow to repeat",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Time",
      defaultValue: "10:08",
      finish: "steel",
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 28),
      { type: "time", key: "defaultValue", label: "Time" },
      select("finish", "Case", "steel", "midnight", "sand"),
      disabled,
    ],
    presets: {
      Steel: {},
      Midnight: { defaultValue: "23:55", finish: "midnight" },
      Sand: { defaultValue: "07:15", finish: "sand" },
    },
  },
  {
    slug: "range-slider",
    name: "Range Slider",
    component: "RangeSlider",
    category: "UI",
    tags: [
      "range",
      "slider",
      "price",
      "filter",
      "minimum",
      "maximum",
      "dual thumb",
      "interval",
      "form",
    ],
    hint: "Drag either grip · Slide the lit band to move both",
    callback: "onRangeChange",
    dependencies: [],
    defaults: {
      label: "Price",
      unit: "$",
      defaultLow: 22,
      defaultHigh: 78,
      finish: "silver",
      disabled: false,
    },
    controls: [
      text("label", "Label", 22),
      text("unit", "Unit", 4),
      range("defaultLow", "Lower value", 0, 100, 1, ""),
      range("defaultHigh", "Upper value", 0, 100, 1, ""),
      metal,
      disabled,
    ],
    presets: {
      Price: {},
      Focus: {
        label: "Focus",
        unit: "cm",
        defaultLow: 10,
        defaultHigh: 46,
        finish: "graphite",
      },
      Opacity: { label: "Opacity", unit: "%", defaultLow: 50, defaultHigh: 95 },
    },
  },
  {
    slug: "reel-select",
    name: "Reel Select",
    component: "ReelSelect",
    category: "UI",
    tags: [
      "dropdown",
      "drop down",
      "select",
      "options",
      "menu",
      "combobox",
      "listbox",
      "form",
    ],
    hint: "Tap to choose · Swipe the reel · Type to search",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Playback",
      options: "Stereo, Mono, Spatial, Surround",
      defaultValue: "Stereo",
      finish: "graphite",
      disabled: false,
    },
    controls: [
      text("label", "Label", 22),
      text("options", "Options, separated by commas", 160),
      select("defaultValue", "Selection"),
      metal,
      disabled,
    ],
    presets: {
      Audio: {},
      Format: {
        label: "Format",
        options: "JPEG, PNG, WebP, TIFF, AVIF",
        defaultValue: "WebP",
        finish: "silver",
      },
      Delivery: {
        label: "Delivery",
        options: "Standard, Express, Pickup",
        defaultValue: "Express",
      },
    },
  },
  {
    slug: "latch-checkbox",
    name: "Latch Checkbox",
    component: "LatchCheckbox",
    category: "UI",
    tags: [
      "checkbox",
      "check box",
      "checkmark",
      "mixed",
      "indeterminate",
      "input",
      "form",
    ],
    hint: "Press the lens or its label · Space toggles the check",
    callback: "onCheckedChange",
    dependencies: [],
    defaults: {
      label: "Auto save",
      finish: "emerald",
      defaultChecked: true,
      indeterminate: false,
      sound: true,
      disabled: false,
    },
    controls: [
      text("label", "Label", 40),
      select("finish", "Lens", "emerald", "amber", "ice"),
      toggle("defaultChecked", "Checked"),
      toggle("indeterminate", "Mixed"),
      audio,
      disabled,
    ],
    presets: {
      Save: {},
      Mixed: {
        label: "Select all",
        defaultChecked: false,
        indeterminate: true,
        finish: "amber",
      },
      Quiet: {
        label: "Notify me",
        defaultChecked: false,
        finish: "ice",
        sound: false,
      },
    },
  },
  {
    slug: "quantity-stepper",
    name: "Quantity Stepper",
    component: "QuantityStepper",
    category: "UI",
    tags: [
      "number",
      "counter",
      "plus",
      "minus",
      "cart",
      "input",
      "quantity",
      "stepper",
      "spinbutton",
      "form",
    ],
    hint: "Hold − or + to repeat · Drag the digits up or down",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Quantity",
      defaultValue: 3,
      finish: "navy",
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 30),
      range("defaultValue", "Quantity", 0, 99, 1, ""),
      select("finish", "Finish", "navy", "silver", "cherry"),
      disabled,
    ],
    presets: {
      Navy: {},
      Silver: { finish: "silver", defaultValue: 12 },
      Cherry: { finish: "cherry", defaultValue: 24 },
    },
  },
  {
    slug: "segment-keys",
    name: "Segment Keys",
    component: "SegmentKeys",
    category: "UI",
    tags: [
      "radio",
      "radio group",
      "segmented control",
      "button group",
      "selection",
      "tabs",
      "form",
    ],
    hint: "Press a key · Use the arrows to change your selection",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "View",
      options: "Day, Week, Month",
      defaultValue: "Week",
      finish: "porcelain",
      sound: true,
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 30),
      text("options", "Options, separated by commas", 52),
      select("defaultValue", "Selection"),
      select("finish", "Finish", "porcelain", "graphite", "ocean"),
      audio,
      disabled,
    ],
    presets: {
      Calendar: {},
      Size: {
        label: "Size",
        options: "S, M, L, XL",
        defaultValue: "M",
        finish: "graphite",
      },
      Billing: {
        label: "Billing",
        options: "Monthly, Yearly",
        defaultValue: "Yearly",
        finish: "ocean",
      },
    },
  },
  {
    slug: "keycap-button",
    name: "Keycap Button",
    component: "KeycapButton",
    category: "UI",
    tags: [
      "mechanical",
      "keyboard",
      "key",
      "shortcut",
      "press",
      "button",
      "switch",
      "sound",
    ],
    hint: "Press the cap · Use the shortcut while focused",
    callback: "onClick",
    dependencies: [],
    defaults: {
      label: "Capture",
      shortcut: "K",
      finish: "tangerine",
      icon: "frame",
      sound: true,
      disabled: false,
    },
    controls: [
      text("label", "Label", 12),
      text("shortcut", "Shift + key", 1),
      select("icon", "Icon", "frame", "layers", "play"),
      select("finish", "Keycap", "tangerine", "porcelain", "graphite"),
      audio,
      disabled,
    ],
    presets: {
      Capture: {},
      Layers: {
        label: "Layers",
        shortcut: "L",
        icon: "layers",
        finish: "porcelain",
      },
      Play: { label: "Play", shortcut: "P", icon: "play", finish: "graphite" },
    },
  },
  {
    slug: "rotary-dial",
    name: "Rotary Dial",
    component: "RotaryDial",
    category: "UI",
    tags: ["knob", "volume", "brightness", "level", "slider", "input", "range"],
    hint: "Tap the scale · Drag the dial up or down",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Volume",
      unit: "%",
      defaultValue: 68,
      finish: "graphite",
      accent: "amber",
      disabled: false,
    },
    controls: [
      text("label", "Label", 12),
      text("unit", "Unit", 3),
      range("defaultValue", "Value", 0, 100, 1, ""),
      metal,
      select("accent", "Light", "amber", "ice", "mint"),
      disabled,
    ],
    presets: {
      Volume: {},
      Brightness: {
        label: "Brightness",
        finish: "silver",
        accent: "ice",
        defaultValue: 88,
      },
      Tempo: { label: "Tempo", unit: "bpm", accent: "mint", defaultValue: 96 },
    },
  },
  {
    slug: "rocker-switch",
    name: "Rocker Switch",
    component: "RockerSwitch",
    category: "UI",
    tags: [
      "power",
      "toggle",
      "led",
      "switch",
      "light",
      "electrical",
      "on",
      "off",
    ],
    hint: "Tap to switch · Drag up or down",
    callback: "onCheckedChange",
    dependencies: [],
    defaults: {
      label: "Power",
      finish: "ruby",
      defaultChecked: true,
      sound: true,
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 32),
      select("finish", "Lens", "ruby", "amber", "emerald"),
      toggle("defaultChecked", "Switched on"),
      audio,
      disabled,
    ],
    presets: {
      Ruby: {},
      Amber: { finish: "amber" },
      Emerald: { finish: "emerald" },
    },
  },
  {
    slug: "credit-card",
    name: "Credit Card",
    component: "CreditCard",
    category: "UI",
    tags: [
      "payment",
      "bank",
      "metal",
      "debit",
      "credit",
      "holographic",
      "flip",
      "image",
      "artwork",
      "tilt",
    ],
    hint: "Tilt with your pointer · Tap to flip",
    callback: "onFlip",
    dependencies: [],
    media: [{ key: "imageSrc", label: "Card artwork", kind: "image" }],
    defaults: {
      brand: "Sway",
      displayName: "Alex Morgan",
      finish: "titanium",
      tilt: 16,
      defaultFlipped: false,
    },
    controls: [
      text("brand", "Brand", 12),
      text("displayName", "Display name", 22),
      select("finish", "Finish", "titanium", "onyx", "cobalt"),
      range("tilt", "Tilt", 0, 24, 1, "°"),
      toggle("defaultFlipped", "Show reverse"),
    ],
    presets: {
      Titanium: {},
      Onyx: { finish: "onyx", brand: "Studio", tilt: 20 },
      Cobalt: { finish: "cobalt", brand: "Orbit", tilt: 14 },
    },
  },
  {
    slug: "analog-gauge",
    name: "Analog Gauge",
    component: "AnalogGauge",
    category: "UI",
    tags: [
      "meter",
      "level",
      "needle",
      "indicator",
      "range",
      "speed",
      "vu",
      "dial",
      "progress",
    ],
    hint: "Tap or drag across the scale",
    callback: "onValueChange",
    dependencies: [],
    defaults: {
      label: "Output",
      unit: "%",
      defaultValue: 72,
      threshold: 80,
      finish: "ivory",
      disabled: false,
    },
    controls: [
      text("label", "Label", 12),
      text("unit", "Unit", 3),
      range("defaultValue", "Value", 0, 100, 1, ""),
      range("threshold", "Red zone", 0, 100, 1, ""),
      select("finish", "Face", "ivory", "graphite", "amber"),
      disabled,
    ],
    presets: {
      Output: {},
      Speed: {
        label: "Speed",
        unit: "mph",
        defaultValue: 46,
        threshold: 65,
        finish: "graphite",
      },
      Load: { label: "Load", defaultValue: 89, threshold: 75, finish: "amber" },
    },
  },
  {
    slug: "combination-input",
    name: "Combination Input",
    component: "CombinationInput",
    category: "UI",
    tags: [
      "code",
      "pin",
      "combination",
      "wheel",
      "input",
      "lock",
      "digits",
      "number",
    ],
    hint: "Tap or drag each wheel · Press the arrow to submit",
    callback: "onComplete",
    dependencies: [],
    defaults: {
      label: "Combination",
      digits: 4,
      finish: "graphite",
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 32),
      range("digits", "Digits", 3, 6, 1, ""),
      metal,
      disabled,
    ],
    presets: {
      Four: {},
      Three: { digits: 3, finish: "silver" },
      Six: { digits: 6 },
    },
  },

  {
    slug: "press-button",
    name: "Press Button",
    component: "PressButton",
    category: "UI",
    hint: "Press either edge to tilt the key",
    callback: "onClick",
    tags: ["keycap", "cta", "action", "submit"],
    dependencies: [],
    defaults: {
      label: "Continue",
      finish: "graphite",
      depth: 6,
      feedback: true,
      disabled: false,
    },
    controls: [
      text("label", "Label", 22),
      select("finish", "Finish", "graphite", "porcelain"),
      range("depth", "Travel", 2, 10, 1, "px"),
      toggle("feedback", "Show checkmark"),
      disabled,
    ],
    presets: {
      Graphite: {},
      Porcelain: { finish: "porcelain", label: "Get started", depth: 8 },
      Flat: { label: "Next", depth: 2, feedback: false },
    },
  },
  {
    slug: "slide-switch",
    name: "Slide Switch",
    component: "SlideSwitch",
    category: "UI",
    hint: "Tap or drag the metal thumb",
    callback: "onCheckedChange",
    tags: ["toggle", "power", "settings", "on", "off"],
    dependencies: [],
    defaults: {
      label: "Power",
      finish: "silver",
      defaultChecked: true,
      disabled: false,
    },
    controls: [
      text("label", "Accessible name", 32),
      metal,
      toggle("defaultChecked", "Switched on"),
      disabled,
    ],
    presets: {
      Silver: {},
      Graphite: { finish: "graphite", defaultChecked: false },
    },
  },
  {
    slug: "foil-card",
    media: [{ key: "imageSrc", label: "Foil artwork", kind: "image" }],
    name: "Foil Card",
    component: "FoilCard",
    category: "UI",
    hint: "Drag to tilt · Tap to flip",
    callback: "onFlip",
    tags: ["membership", "pass", "credit", "flip", "tilt"],
    dependencies: [],
    defaults: {
      title: "Swaykit",
      serial: "0001  /  2026",
      detail: "Studio access",
      finish: "obsidian",
      tilt: 16,
      defaultFlipped: false,
    },
    controls: [
      text("title", "Title", 12),
      text("serial", "Serial", 20),
      text("detail", "Reverse", 24),
      select("finish", "Finish", "obsidian", "platinum"),
      range("tilt", "Tilt", 0, 26, 1, "°"),
      toggle("defaultFlipped", "Show reverse"),
    ],
    presets: {
      Obsidian: {},
      Platinum: {
        title: "Edition",
        finish: "platinum",
        detail: "Member since 2026",
        serial: "N°  0048",
        tilt: 20,
      },
    },
  },
  {
    slug: "rail-slider",
    name: "Rail Slider",
    component: "RailSlider",
    category: "UI",
    hint: "Drag the fader or tap the rail",
    callback: "onValueChange",
    tags: ["range", "fader", "level", "input"],
    dependencies: [],
    defaults: {
      label: "Intensity",
      finish: "silver",
      defaultValue: 64,
      disabled: false,
    },
    controls: [
      text("label", "Label", 20),
      metal,
      range("defaultValue", "Value"),
      disabled,
    ],
    presets: {
      Silver: {},
      Graphite: { finish: "graphite", label: "Opacity", defaultValue: 38 },
    },
  },
  {
    slug: "hold-button",
    name: "Hold Button",
    component: "HoldButton",
    category: "UI",
    hint: "Hold to confirm · Release early to cancel",
    callback: "onConfirm",
    tags: ["confirm", "unlock", "long press", "action"],
    dependencies: [],
    defaults: {
      label: "Hold to unlock",
      success: "Unlocked",
      duration: 1200,
      disabled: false,
    },
    controls: [
      text("label", "Label", 16),
      text("success", "Success label", 16),
      range("duration", "Hold time", 400, 3000, 100, "ms"),
      disabled,
    ],
    presets: {
      Unlock: {},
      Confirm: {
        label: "Hold to confirm",
        success: "Confirmed",
        duration: 800,
      },
      Secure: { label: "Hold to lock", success: "Locked", duration: 2000 },
    },
  },
  {
    slug: "kinetic-type",
    name: "Kinetic Type",
    component: "KineticType",
    category: "UI",
    hint: "A character-by-character reveal",
    tags: ["typography", "reveal", "text", "animation"],
    dependencies: ["gsap", "@gsap/react"],
    defaults: {
      text: "Make it move.",
      size: 96,
      duration: 1,
      stagger: 0.06,
      distance: 110,
      font: "sans",
      outline: false,
    },
    controls: [
      text("text", "Your text", 100),
      select("font", "Typeface", "sans", "serif", "mono"),
      range("size", "Font size", 24, 160, 1, "px"),
      range("duration", "Duration", 0.2, 3, 0.1, "s"),
      range("stagger", "Character delay", 0, 0.2, 0.005, "s"),
      range("distance", "Reveal distance", 0, 180, 5),
      toggle("outline", "Outline text"),
    ],
    presets: {
      Signature: {},
      Editorial: {
        text: "A little drama.",
        font: "serif",
        duration: 1.6,
        stagger: 0.1,
      },
      Outline: { text: "Outside the lines.", outline: true, size: 76 },
      "Quick cut": { text: "Less. But better.", duration: 0.6, stagger: 0.025 },
    },
  },
];
const studioControls: Control[] = [
  range("studioYaw", "Orbit", -40, 40, 1, "°"),
  range("studioPitch", "Elevation", -25, 25, 1, "°"),
  range("studioZoom", "Scale", 60, 145),
  range("studioLight", "Lighting", 40, 165),
  select("studioMaterial", "Surface", "original", "satin", "matte", "polished"),
  toggle("studioShadows", "Shadows"),
  select("studioQuality", "Resolution", "auto", "eco", "high"),
];
export const catalog: Item[] = entries.map((item) =>
  item.category === "UI"
    ? item
    : {
        ...item,
        controls: [...item.controls, ...studioControls],
        defaults: {
          ...item.defaults,
          studioYaw: 0,
          studioPitch: 0,
          studioZoom: 100,
          studioLight: 100,
          studioMaterial: "original",
          studioShadows: true,
          studioQuality: "auto",
        },
      },
);
export const sections = [
  { category: "3D", name: "3D Elements", path: "/components/" },
  { category: "UI", name: "UI Components", path: "/ui/" },
] as const;
export const featured = catalog.filter((item) => item.category === "3D");

// A selector with no fixed list follows the labels in the options field.
export function selectionOptions(
  field: Extract<Control, { type: "select" }>,
  config: Config,
) {
  return field.options.length
    ? field.options
    : choiceLabels(String(config.options ?? ""));
}

export function parseConfig(item: Item, input: unknown): Config {
  const config = { ...item.defaults };
  if (!input || typeof input !== "object") return config;
  const values = input as Config;
  for (const control of item.controls) {
    const { key, type } = control,
      value = values[key];
    if (type === "toggle" && typeof value === "boolean") config[key] = value;
    if (type === "text" && typeof value === "string")
      config[key] = value.slice(0, control.length);
    if (type === "date" && (value === "" || isCalendarDate(value)))
      config[key] = value;
    if (
      type === "time" &&
      typeof value === "string" &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
    )
      config[key] = value;
    if (type === "select") {
      const options = selectionOptions(control, config);
      if (typeof value === "string" && options.includes(value))
        config[key] = value;
      else if (
        !control.options.length &&
        !options.includes(String(config[key]))
      )
        config[key] = options[0] ?? "";
    }
    if (
      type === "range" &&
      typeof value === "number" &&
      Number.isFinite(value)
    ) {
      const stepped =
        control.min +
        Math.round((value - control.min) / control.step) * control.step;
      config[key] = Math.min(
        control.max,
        Math.max(control.min, Number(stepped.toFixed(4))),
      );
    }
  }
  if (item.slug === "marquee-rating" && config.step === 1)
    config.defaultValue = Math.round(Number(config.defaultValue));
  if (
    (item.slug === "turbine-spinner" || item.slug === "hourglass-loader") &&
    config.interactive
  )
    config.size = Math.max(44, Number(config.size));
  if (item.slug === "range-slider" && config.defaultLow > config.defaultHigh)
    config.defaultHigh = config.defaultLow;
  if (item.slug === "latch-checkbox" && config.indeterminate)
    config.defaultChecked = false;
  if (
    item.slug === "mechanical-keyboard" &&
    typeof values.paint === "string" &&
    /^[0-8]{0,70}$/.test(values.paint)
  )
    config.paint = values.paint;
  for (const key of ["pattern", "mutes"]) {
    const bits = values[key];
    if (
      typeof config[key] === "string" &&
      typeof bits === "string" &&
      bits.length === config[key].length &&
      /^[01]+$/.test(bits)
    )
      config[key] = bits;
  }
  return config;
}
export const installCommand = "npm install swaykit";
// Only symbolic asset paths may cross the copy/share boundary.
export function mediaExamples(item: Item, media: MediaValues = {}) {
  const examples: Record<string, string | string[]> = {};
  for (const { key, kind } of item.media ?? []) {
    if (!media[key]) continue;
    if (kind === "images")
      examples[key] = (media.images ?? [])
        .slice(0, 6)
        .map((_, i) => "/images/photo-" + (i + 1) + ".jpg");
    else
      examples[key] =
        kind === "audio"
          ? "/audio/track.mp3"
          : kind === "video"
            ? "/video/clip.mp4"
            : "/images/photo.jpg";
  }
  return examples;
}
export function installPrompt(item: Item, config: Config, media?: MediaValues) {
  const assets = mediaExamples(item, media);
  const hint = Object.keys(assets).length
    ? " Use these additional media props with my own local assets: " +
      JSON.stringify(assets) +
      "."
    : "";
  const props = parseConfig(item, config);
  const callback =
    item.callback &&
    props.interactive !== false &&
    !props.disabled &&
    !props.readOnly
      ? ` Connect ${item.callback} to the app's action.`
      : "";
  const guidance: Record<string, string> = {
    "cell-progress":
      " For live progress pass value as a percentage and set interactive to false.",
    "hourglass-loader":
      " Render during a pending operation. Use interactive={false} for a passive loading indicator.",
    "turbine-spinner":
      " Render during a pending operation. Use interactive={false} for a passive spinner.",
    "transit-steps":
      " Pass the active step label as value and connect it to the matching content.",
    "marquee-rating": " Use name to include the score in form submissions.",
    "folio-tabs":
      " Supply one child panel per tab, in the same order as the labels.",
    "label-tooltip":
      " For an existing control, wrap one focusable element in LabelTooltip and pass its hint as text. Omit the child to show the three demo keys.",
    "pager-toast":
      " For app events, set showTrigger to false and control open with onOpenChange. Set duration to 0 for persistent notices.",
  };
  return `Add ${item.name} to my React app. Run \`${installCommand}\`, then import ${item.component} from "swaykit/${item.slug}". Use the installed component with these props: ${JSON.stringify(props)}. Keep it responsive and preserve touch and keyboard interaction.${callback}${guidance[item.slug] ?? ""}${hint}`;
}
export function usageCode(
  item: Item,
  config: Config,
  standalone = false,
  media?: MediaValues,
) {
  const name = item.component;
  const path = standalone ? "./" + name : "swaykit/" + item.slug;
  return `import ${name} from "${path}";\n\nexport default function Example() {\n  return (\n    <${name}\n${Object.entries(
    { ...parseConfig(item, config), ...mediaExamples(item, media) },
  )
    .map(([key, value]) => `      ${key}={${JSON.stringify(value)}}`)
    .join("\n")}\n    />\n  );\n}`;
}
export function playgroundPath(item: Item, config?: Config) {
  return (
    "/components/" +
    item.slug +
    "/" +
    (config
      ? "?config=" +
        encodeURIComponent(JSON.stringify(parseConfig(item, config)))
      : "")
  );
}
