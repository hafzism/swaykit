"use client";
import dynamic from "next/dynamic";
import type { Config, Item, MediaValues } from "@/lib/catalog";
import type { InstrumentProps } from "@/lib/instrument-frame";
import KineticType from "@/registry/kinetic-type";
import PressButton from "@/registry/press-button";
import SlideSwitch from "@/registry/slide-switch";
import FoilCard from "@/registry/foil-card";
import RailSlider from "@/registry/rail-slider";
import HoldButton from "@/registry/hold-button";
import CellProgress from "@/registry/cell-progress";
import MarqueeRating from "@/registry/marquee-rating";
import HourglassLoader from "@/registry/hourglass-loader";
import TurbineSpinner from "@/registry/turbine-spinner";
import TransitSteps from "@/registry/transit-steps";
import DrawerAccordion from "@/registry/drawer-accordion";
import VaultModal from "@/registry/vault-modal";
import LabelTooltip from "@/registry/label-tooltip";
import PagerToast from "@/registry/pager-toast";
import TapeInput from "@/registry/tape-input";
import LensSearch from "@/registry/lens-search";
import FlipDatePicker from "@/registry/flip-date-picker";
import DialTimePicker from "@/registry/dial-time-picker";
import FolioTabs from "@/registry/folio-tabs";
import RangeSlider from "@/registry/range-slider";
import ReelSelect from "@/registry/reel-select";
import LatchCheckbox from "@/registry/latch-checkbox";
import QuantityStepper from "@/registry/quantity-stepper";
import SegmentKeys from "@/registry/segment-keys";
import KeycapButton from "@/registry/keycap-button";
import RotaryDial from "@/registry/rotary-dial";
import RockerSwitch from "@/registry/rocker-switch";
import CreditCard from "@/registry/credit-card";
import AnalogGauge from "@/registry/analog-gauge";
import CombinationInput from "@/registry/combination-input";
const loading = () => (
  <span className="render-loader" aria-label="Loading instrument" />
);
const SolarOrrery = dynamic(() => import("@/registry/solar-orrery"), {
  ssr: false,
  loading,
});
const CapsuleMachine = dynamic(() => import("@/registry/capsule-machine"), {
  ssr: false,
  loading,
});
const ReceiptPrinter = dynamic(() => import("@/registry/receipt-printer"), {
  ssr: false,
  loading,
});
const Camera = dynamic(() => import("@/registry/instant-camera"), {
  ssr: false,
  loading,
});
const Keyboard = dynamic(() => import("@/registry/mechanical-keyboard"), {
  ssr: false,
  loading,
});
const Form = dynamic(() => import("@/registry/form-instrument"), {
  ssr: false,
  loading,
});
const Pass = dynamic(() => import("@/registry/swing-pass"), {
  ssr: false,
  loading,
});
const Flip = dynamic(() => import("@/registry/flip-counter"), {
  ssr: false,
  loading,
});
const Maze = dynamic(() => import("@/registry/tilt-maze"), {
  ssr: false,
  loading,
});
const Lamp = dynamic(() => import("@/registry/desk-lamp"), {
  ssr: false,
  loading,
});
const Pulse = dynamic(() => import("@/registry/pulse-sequencer"), {
  ssr: false,
  loading,
});
const Loop = dynamic(() => import("@/registry/loop-deck"), {
  ssr: false,
  loading,
});
const Mix = dynamic(() => import("@/registry/mix-console"), {
  ssr: false,
  loading,
});

const RetroHandheld = dynamic(() => import("@/registry/retro-handheld"), {
  ssr: false,
  loading,
});
const ClawMachine = dynamic(() => import("@/registry/claw-machine"), {
  ssr: false,
  loading,
});
const CrtTelevision = dynamic(() => import("@/registry/crt-television"), {
  ssr: false,
  loading,
});
const DesktopFan = dynamic(() => import("@/registry/desktop-fan"), {
  ssr: false,
  loading,
});
const MechanicalSafe = dynamic(() => import("@/registry/mechanical-safe"), {
  ssr: false,
  loading,
});
const PuzzleCube = dynamic(() => import("@/registry/puzzle-cube"), {
  ssr: false,
  loading,
});
const PhotoGallery = dynamic(() => import("@/registry/photo-gallery"), {
  ssr: false,
  loading,
});
export default function Renderer({
  media = {},
  onCameraFile,
  item,
  config,
  replay = 0,
  onChange,
  ...props
}: InstrumentProps & {
  item: Item;
  config: Config;
  replay?: number;
  media?: MediaValues;
  onCameraFile?: (file: File | null) => void;
}) {
  const events = {
    ...props,
    onChange: onChange
      ? (next: Config) => onChange({ ...config, ...next })
      : undefined,
  };
  switch (item.slug) {
    case "solar-orrery":
      return <SolarOrrery {...config} {...events} />;
    case "capsule-machine":
      return (
        <CapsuleMachine {...config} imageSrc={media.imageSrc} {...events} />
      );
    case "receipt-printer":
      return (
        <ReceiptPrinter {...config} imageSrc={media.imageSrc} {...events} />
      );
    case "retro-handheld":
      return <RetroHandheld {...config} {...media} {...events} />;
    case "claw-machine":
      return <ClawMachine {...config} {...media} {...events} />;
    case "crt-television":
      return <CrtTelevision {...config} {...media} {...events} />;
    case "desktop-fan":
      return <DesktopFan {...config} {...media} {...events} />;
    case "mechanical-safe":
      return <MechanicalSafe {...config} {...media} {...events} />;
    case "puzzle-cube":
      return <PuzzleCube {...config} {...media} {...events} />;
    case "photo-gallery":
      return <PhotoGallery {...config} {...media} {...events} />;
    case "hourglass-loader":
      return <HourglassLoader {...config} />;
    case "turbine-spinner":
      return (
        <TurbineSpinner
          {...config}
          running={Boolean(config.defaultRunning)}
          onRunningChange={(defaultRunning) =>
            events.onChange?.({ defaultRunning })
          }
        />
      );
    case "vault-modal":
      return <VaultModal {...config} />;
    case "label-tooltip":
      return <LabelTooltip {...config} key={String(config.text)} />;
    case "pager-toast":
      return <PagerToast {...config} />;
    // Live text belongs to the input. Only its presentation is copied or saved.
    case "tape-input":
      return <TapeInput {...config} key={String(config.type)} />;
    case "lens-search":
      return <LensSearch {...config} key={String(config.suggestions)} />;
    case "range-slider":
      return (
        <RangeSlider
          {...config}
          low={Number(config.defaultLow)}
          high={Number(config.defaultHigh)}
          onRangeChange={(defaultLow, defaultHigh) =>
            events.onChange?.({ defaultLow, defaultHigh })
          }
        />
      );
    case "latch-checkbox":
      return (
        <LatchCheckbox
          {...config}
          checked={Boolean(config.defaultChecked)}
          onCheckedChange={(defaultChecked) =>
            events.onChange?.({ defaultChecked, indeterminate: false })
          }
        />
      );
    case "cell-progress":
    case "marquee-rating":
    case "quantity-stepper": {
      const Input = {
        "cell-progress": CellProgress,
        "marquee-rating": MarqueeRating,
        "quantity-stepper": QuantityStepper,
      }[item.slug];
      return (
        <Input
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    }
    case "transit-steps":
    case "drawer-accordion":
    case "flip-date-picker":
    case "dial-time-picker":
    case "folio-tabs":
    case "reel-select":
    case "segment-keys": {
      const Input = {
        "transit-steps": TransitSteps,
        "drawer-accordion": DrawerAccordion,
        "flip-date-picker": FlipDatePicker,
        "dial-time-picker": DialTimePicker,
        "folio-tabs": FolioTabs,
        "reel-select": ReelSelect,
        "segment-keys": SegmentKeys,
      }[item.slug];
      return (
        <Input
          {...config}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    }
    case "keycap-button":
      return <KeycapButton {...config} />;
    case "rotary-dial":
      return (
        <RotaryDial
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) =>
            events.onChange?.({ ...config, defaultValue })
          }
        />
      );
    case "rocker-switch":
      return (
        <RockerSwitch
          {...config}
          checked={Boolean(config.defaultChecked)}
          onCheckedChange={(defaultChecked) =>
            events.onChange?.({ ...config, defaultChecked })
          }
        />
      );
    case "credit-card":
      return (
        <CreditCard
          {...config}
          imageSrc={media.imageSrc}
          flipped={Boolean(config.defaultFlipped)}
          onFlip={(defaultFlipped) =>
            events.onChange?.({ ...config, defaultFlipped })
          }
        />
      );
    case "analog-gauge":
      return (
        <AnalogGauge
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) =>
            events.onChange?.({ ...config, defaultValue })
          }
        />
      );
    case "combination-input":
      return <CombinationInput {...config} />;
    case "instant-camera":
      return (
        <Camera
          {...config}
          onFileChange={onCameraFile}
          imageSrc={media.imageSrc}
          {...events}
        />
      );
    case "mechanical-keyboard":
      return <Keyboard {...config} {...events} />;
    case "press-button":
      return <PressButton {...config} />;
    case "slide-switch":
      return (
        <SlideSwitch
          {...config}
          checked={Boolean(config.defaultChecked)}
          onCheckedChange={(defaultChecked) =>
            events.onChange?.({ ...config, defaultChecked })
          }
        />
      );
    case "foil-card":
      return (
        <FoilCard
          {...config}
          imageSrc={media.imageSrc}
          flipped={Boolean(config.defaultFlipped)}
          onFlip={(defaultFlipped) =>
            events.onChange?.({ ...config, defaultFlipped })
          }
        />
      );
    case "rail-slider":
      return (
        <RailSlider
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) =>
            events.onChange?.({ ...config, defaultValue })
          }
        />
      );
    case "hold-button":
      return <HoldButton {...config} />;
    case "form-instrument":
      return <Form {...config} {...events} />;
    case "swing-pass":
      return <Pass {...config} imageSrc={media.imageSrc} {...events} />;
    case "flip-counter":
      return <Flip {...config} {...events} />;
    case "tilt-maze":
      return <Maze {...config} {...events} />;
    case "desk-lamp":
      return <Lamp {...config} {...events} />;
    case "pulse-sequencer":
      return <Pulse {...config} {...events} />;
    case "loop-deck":
      return <Loop {...config} audioSrc={media.audioSrc} {...events} />;
    case "mix-console":
      return <Mix {...config} {...events} />;
    default:
      return <KineticType {...config} replayKey={replay} />;
  }
}
