"use client";
import {
  InstrumentFrame,
  type InstrumentProps,
  type Setup,
  type Settings,
} from "../lib/instrument-frame";
import { createFormScene } from "../lib/form-scene";
import type { FieldMode } from "../lib/form-dynamics";

function parameters(settings: Settings) {
  return {
    mode: settings.mode as FieldMode,
    amplitude: Number(settings.height) / 100,
    rate: Number(settings.frequency) / 100,
    held: Boolean(settings.hold),
    studio: settings,
  };
}
const setupForm: Setup = (canvas, initial, update) => {
  const scene = createFormScene(
    canvas,
    ({ mode, amplitude, rate, held }) =>
      update({
        mode,
        height: Math.round(amplitude * 100),
        frequency: Math.round(rate * 100),
        hold: held,
      }),
    parameters(initial),
  );
  return {
    ...scene,
    sync(settings) {
      scene.sync(parameters(settings));
    },
    command(name) {
      if (name === "pulse") scene.pulse();
      if (name === "reset") scene.reset();
    },
  };
};
export type FormInstrumentProps = InstrumentProps & {
  mode?: FieldMode;
  height?: number;
  frequency?: number;
  hold?: boolean;
};
export default function FormInstrument({
  mode = "wave",
  height = 72,
  frequency = 45,
  hold = false,
  ...events
}: FormInstrumentProps) {
  return (
    <InstrumentFrame
      {...events}
      settings={{ mode, height, frequency, hold }}
      setup={setupForm}
      description="Form. Press the surface, turn the dial or slide the fader. Keys 1–3 change patterns, arrows adjust height and speed, Space sends a pulse, H holds and R resets."
    />
  );
}
