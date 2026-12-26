"use client";
import dynamic from "next/dynamic";
import type { Config, Item, MediaValues } from "@/lib/catalog";
import type { InstrumentProps } from "@/lib/instrument-frame";
const KineticType = dynamic(() => import("@/registry/kinetic-type"));
const PressButton = dynamic(() => import("@/registry/press-button"));
const SlideSwitch = dynamic(() => import("@/registry/slide-switch"));
const FoilCard = dynamic(() => import("@/registry/foil-card"));
const RailSlider = dynamic(() => import("@/registry/rail-slider"));
const HoldButton = dynamic(() => import("@/registry/hold-button"));
const CellProgress = dynamic(() => import("@/registry/cell-progress"));
const MarqueeRating = dynamic(() => import("@/registry/marquee-rating"));
const HourglassLoader = dynamic(() => import("@/registry/hourglass-loader"));
const TurbineSpinner = dynamic(() => import("@/registry/turbine-spinner"));
const TransitSteps = dynamic(() => import("@/registry/transit-steps"));
const DrawerAccordion = dynamic(() => import("@/registry/drawer-accordion"));
const VaultModal = dynamic(() => import("@/registry/vault-modal"));
const LabelTooltip = dynamic(() => import("@/registry/label-tooltip"));
const PagerToast = dynamic(() => import("@/registry/pager-toast"));
const TapeInput = dynamic(() => import("@/registry/tape-input"));
const LensSearch = dynamic(() => import("@/registry/lens-search"));
const FlipDatePicker = dynamic(() => import("@/registry/flip-date-picker"));
const DialTimePicker = dynamic(() => import("@/registry/dial-time-picker"));
const FolioTabs = dynamic(() => import("@/registry/folio-tabs"));
const RangeSlider = dynamic(() => import("@/registry/range-slider"));
const ReelSelect = dynamic(() => import("@/registry/reel-select"));
const LatchCheckbox = dynamic(() => import("@/registry/latch-checkbox"));
const QuantityStepper = dynamic(() => import("@/registry/quantity-stepper"));
const SegmentKeys = dynamic(() => import("@/registry/segment-keys"));
const KeycapButton = dynamic(() => import("@/registry/keycap-button"));
const RotaryDial = dynamic(() => import("@/registry/rotary-dial"));
const RockerSwitch = dynamic(() => import("@/registry/rocker-switch"));
const CreditCard = dynamic(() => import("@/registry/credit-card"));
const AnalogGauge = dynamic(() => import("@/registry/analog-gauge"));
const CombinationInput = dynamic(() => import("@/registry/combination-input"));
const PigmentDeck = dynamic(() => import("@/registry/pigment-deck"));
const AxisPad = dynamic(() => import("@/registry/axis-pad"));
const InboxDrop = dynamic(() => import("@/registry/inbox-drop"));
const RelayCode = dynamic(() => import("@/registry/relay-code"));
const MemoPad = dynamic(() => import("@/registry/memo-pad"));
const TuningRadio = dynamic(() => import("@/registry/tuning-radio"));
const TagRack = dynamic(() => import("@/registry/tag-rack"));
const IrisPassword = dynamic(() => import("@/registry/iris-password"));
const OrbitDonut = dynamic(() => import("@/registry/orbit-donut"));
const PipeChart = dynamic(() => import("@/registry/pipe-chart"));
const StreakGrid = dynamic(() => import("@/registry/streak-grid"));
const ChartRecorder = dynamic(() => import("@/registry/chart-recorder"));
const SignalRadar = dynamic(() => import("@/registry/signal-radar"));
const SplitPrint = dynamic(() => import("@/registry/split-print"));
const PhotoLoupe = dynamic(() => import("@/registry/photo-loupe"));
const FilmStrip = dynamic(() => import("@/registry/film-strip"));
const DarkroomPrint = dynamic(() => import("@/registry/darkroom-print"));
const LapTimer = dynamic(() => import("@/registry/lap-timer"));
const WorldClock = dynamic(() => import("@/registry/world-clock"));
const TrailCompass = dynamic(() => import("@/registry/trail-compass"));
const UnitConverter = dynamic(() => import("@/registry/unit-converter"));
const SpiritLevel = dynamic(() => import("@/registry/spirit-level"));
const SlideCaliper = dynamic(() => import("@/registry/slide-caliper"));
const TicketPager = dynamic(() => import("@/registry/ticket-pager"));
const RibbonSave = dynamic(() => import("@/registry/ribbon-save"));
const MagneticDock = dynamic(() => import("@/registry/magnetic-dock"));
const ScratchTicket = dynamic(() => import("@/registry/scratch-ticket"));
const CopyStamp = dynamic(() => import("@/registry/copy-stamp"));
const ServiceBell = dynamic(() => import("@/registry/service-bell"));
const DepartureBoard = dynamic(() => import("@/registry/departure-board"));
const QueueList = dynamic(() => import("@/registry/queue-list"));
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
const FilmSlate = dynamic(() => import("@/registry/film-slate"), {
  ssr: false,
  loading,
});
const KitchenTimer = dynamic(() => import("@/registry/kitchen-timer"), {
  ssr: false,
  loading,
});
const DraftingCompass = dynamic(() => import("@/registry/drafting-compass"), {
  ssr: false,
  loading,
});
const AirHockey = dynamic(() => import("@/registry/air-hockey"), {
  ssr: false,
  loading,
});
const NewtonCradle = dynamic(() => import("@/registry/newton-cradle"), {
  ssr: false,
  loading,
});
const RollAlley = dynamic(() => import("@/registry/roll-alley"), {
  ssr: false,
  loading,
});
const PinballTable = dynamic(() => import("@/registry/pinball-table"), {
  ssr: false,
  loading,
});
const PocketCalculator = dynamic(() => import("@/registry/pocket-calculator"), {
  ssr: false,
  loading,
});
const DrawingTablet = dynamic(() => import("@/registry/drawing-tablet"), {
  ssr: false,
  loading,
});
const DiceTray = dynamic(() => import("@/registry/dice-tray"), {
  ssr: false,
  loading,
});
const KineticMobile = dynamic(() => import("@/registry/kinetic-mobile"), {
  ssr: false,
  loading,
});
const PocketBilliards = dynamic(() => import("@/registry/pocket-billiards"), {
  ssr: false,
  loading,
});
const HamsterPop = dynamic(() => import("@/registry/hamster-pop"), {
  ssr: false,
  loading,
});
const RingToss = dynamic(() => import("@/registry/ring-toss"), {
  ssr: false,
  loading,
});
const PegDrop = dynamic(() => import("@/registry/peg-drop"), {
  ssr: false,
  loading,
});
const RotaryTelephone = dynamic(() => import("@/registry/rotary-telephone"), {
  ssr: false,
  loading,
});
const PencilSharpener = dynamic(() => import("@/registry/pencil-sharpener"), {
  ssr: false,
  loading,
});
const LabelMaker = dynamic(() => import("@/registry/label-maker"), {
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
    case "film-slate":
      return <FilmSlate {...config} {...events} />;
    case "kitchen-timer":
      return <KitchenTimer {...config} {...events} />;
    case "drafting-compass":
      return <DraftingCompass {...config} {...events} />;

    case "air-hockey":
      return <AirHockey {...config} {...events} />;
    case "newton-cradle":
      return <NewtonCradle {...config} {...events} />;
    case "roll-alley":
      return <RollAlley {...config} {...events} />;

    case "pigment-deck":
      return (
        <PigmentDeck
          {...config}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "axis-pad":
      return (
        <AxisPad
          {...config}
          x={Number(config.defaultX)}
          y={Number(config.defaultY)}
          onPositionChange={(defaultX, defaultY) =>
            events.onChange?.({ defaultX, defaultY })
          }
        />
      );
    case "tuning-radio":
      return (
        <TuningRadio
          {...config}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    // Only appearance and initial examples are serialized. Live entries stay in the field.
    case "inbox-drop":
      return <InboxDrop key={String(config.multiple)} {...config} />;
    case "memo-pad":
      return <MemoPad {...config} />;
    case "relay-code":
      return (
        <RelayCode key={Number(config.digits)} {...config} autoComplete="off" />
      );
    case "tag-rack":
      return <TagRack key={String(config.initialTags)} {...config} />;
    case "iris-password":
      return <IrisPassword {...config} autoComplete="off" />;

    case "pinball-table":
      return <PinballTable {...config} {...events} />;
    case "pocket-calculator":
      return <PocketCalculator {...config} {...events} />;
    case "drawing-tablet":
      return <DrawingTablet {...config} {...events} />;

    case "dice-tray":
      return <DiceTray {...config} {...events} />;
    case "kinetic-mobile":
      return <KineticMobile {...config} {...events} />;
    case "pocket-billiards":
      return <PocketBilliards {...config} {...events} />;

    case "orbit-donut":
      return <OrbitDonut {...config} />;
    case "pipe-chart":
      return (
        <PipeChart
          {...config}
          values={String(config.defaultValues)}
          onValuesChange={(values) =>
            events.onChange?.({ defaultValues: values.join(",") })
          }
        />
      );
    case "streak-grid":
      return <StreakGrid {...config} />;
    case "chart-recorder":
      return <ChartRecorder {...config} />;
    case "signal-radar":
      return <SignalRadar {...config} />;

    case "photo-loupe":
      return <PhotoLoupe {...config} imageSrc={media.imageSrc} />;
    case "film-strip":
      return (
        <FilmStrip
          {...config}
          images={media.images}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "split-print":
      return (
        <SplitPrint
          {...config}
          images={media.images}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "darkroom-print":
      return (
        <DarkroomPrint
          {...config}
          imageSrc={media.imageSrc}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );

    case "hamster-pop":
      return <HamsterPop {...config} {...events} />;
    case "ring-toss":
      return <RingToss {...config} {...events} />;
    case "peg-drop":
      return <PegDrop {...config} {...events} />;

    case "lap-timer":
      return <LapTimer {...config} />;
    case "world-clock":
      return (
        <WorldClock
          {...config}
          zone={String(config.defaultZone)}
          onZoneChange={(defaultZone) => events.onChange?.({ defaultZone })}
        />
      );
    case "unit-converter":
      return <UnitConverter key={String(config.conversion)} {...config} />;
    case "trail-compass":
    case "spirit-level":
    case "slide-caliper": {
      const Gauge = {
        "trail-compass": TrailCompass,
        "spirit-level": SpiritLevel,
        "slide-caliper": SlideCaliper,
      }[item.slug];
      return (
        <Gauge
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    }

    case "ticket-pager":
      return (
        <TicketPager
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "ribbon-save":
      return (
        <RibbonSave
          {...config}
          saved={Boolean(config.defaultSaved)}
          onSavedChange={(defaultSaved) => events.onChange?.({ defaultSaved })}
        />
      );
    case "magnetic-dock":
      return (
        <MagneticDock
          {...config}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "departure-board":
      return (
        <DepartureBoard
          {...config}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "copy-stamp":
      return <CopyStamp {...config} />;
    case "scratch-ticket":
      return <ScratchTicket {...config} />;
    case "service-bell":
      return <ServiceBell {...config} />;
    case "queue-list":
      return (
        <QueueList
          {...config}
          value={String(config.options)}
          onOrderChange={(items) =>
            events.onChange?.({ options: items.join(",") })
          }
        />
      );

    case "rotary-telephone":
      return <RotaryTelephone {...config} {...events} />;
    case "pencil-sharpener":
      return <PencilSharpener {...config} {...events} />;
    case "label-maker":
      return <LabelMaker {...config} {...events} />;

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
