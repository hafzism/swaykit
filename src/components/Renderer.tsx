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
const TenPin = dynamic(() => import("@/registry/ten-pin"), {
  ssr: false,
  loading,
});
const PuttCourse = dynamic(() => import("@/registry/putt-course"), {
  ssr: false,
  loading,
});
const HoopShot = dynamic(() => import("@/registry/hoop-shot"), {
  ssr: false,
  loading,
});
const TableFootball = dynamic(() => import("@/registry/table-football"), {
  ssr: false,
  loading,
});
const DartFlight = dynamic(() => import("@/registry/dart-flight"), {
  ssr: false,
  loading,
});
const GoalKeeper = dynamic(() => import("@/registry/goal-keeper"), {
  ssr: false,
  loading,
});
const MarbleJump = dynamic(() => import("@/registry/marble-jump"), {
  ssr: false,
  loading,
});
const FourLine = dynamic(() => import("@/registry/four-line"), {
  ssr: false,
  loading,
});
const TileSlide = dynamic(() => import("@/registry/tile-slide"), {
  ssr: false,
  loading,
});
const MemoryLights = dynamic(() => import("@/registry/memory-lights"), {
  ssr: false,
  loading,
});
const PairMatch = dynamic(() => import("@/registry/pair-match"), {
  ssr: false,
  loading,
});
const PegCode = dynamic(() => import("@/registry/peg-code"), {
  ssr: false,
  loading,
});
const DominoRun = dynamic(() => import("@/registry/domino-run"), {
  ssr: false,
  loading,
});
const SpinTop = dynamic(() => import("@/registry/spin-top"), {
  ssr: false,
  loading,
});
const BalanceBeam = dynamic(() => import("@/registry/balance-beam"), {
  ssr: false,
  loading,
});
const RaceCircuit = dynamic(() => import("@/registry/race-circuit"), {
  ssr: false,
  loading,
});
const MagnetFishing = dynamic(() => import("@/registry/magnet-fishing"), {
  ssr: false,
  loading,
});
const GearTrain = dynamic(() => import("@/registry/gear-train"), {
  ssr: false,
  loading,
});
const DrillPress = dynamic(() => import("@/registry/drill-press"), {
  ssr: false,
  loading,
});
const SewingMachine = dynamic(() => import("@/registry/sewing-machine"), {
  ssr: false,
  loading,
});
const HydraulicPress = dynamic(() => import("@/registry/hydraulic-press"), {
  ssr: false,
  loading,
});
const TapeMeasure = dynamic(() => import("@/registry/tape-measure"), {
  ssr: false,
  loading,
});
const PistonEngine = dynamic(() => import("@/registry/piston-engine"), {
  ssr: false,
  loading,
});
const BenchVise = dynamic(() => import("@/registry/bench-vise"), {
  ssr: false,
  loading,
});
const LabMicroscope = dynamic(() => import("@/registry/lab-microscope"), {
  ssr: false,
  loading,
});
const PrismOptics = dynamic(() => import("@/registry/prism-optics"), {
  ssr: false,
  loading,
});
const BeamBalance = dynamic(() => import("@/registry/beam-balance"), {
  ssr: false,
  loading,
});
const Observatory = dynamic(() => import("@/registry/observatory"), {
  ssr: false,
  loading,
});
const WaveScope = dynamic(() => import("@/registry/wave-scope"), {
  ssr: false,
  loading,
});
const WindTunnel = dynamic(() => import("@/registry/wind-tunnel"), {
  ssr: false,
  loading,
});
const BrassMetronome = dynamic(() => import("@/registry/brass-metronome"), {
  ssr: false,
  loading,
});
const RotaryRadio = dynamic(() => import("@/registry/rotary-radio"), {
  ssr: false,
  loading,
});
const FilmProjector = dynamic(() => import("@/registry/film-projector"), {
  ssr: false,
  loading,
});
const MorseKey = dynamic(() => import("@/registry/morse-key"), {
  ssr: false,
  loading,
});
const RubberStamp = dynamic(() => import("@/registry/rubber-stamp"), {
  ssr: false,
  loading,
});
const NumberPadlock = dynamic(() => import("@/registry/number-padlock"), {
  ssr: false,
  loading,
});
const CartReceipt = dynamic(() => import("@/registry/cart-receipt"));
const LoyaltyBook = dynamic(() => import("@/registry/loyalty-book"));
const CouponTear = dynamic(() => import("@/registry/coupon-tear"));
const PricePlan = dynamic(() => import("@/registry/price-plan"));
const ProductSwatch = dynamic(() => import("@/registry/product-swatch"));
const ParcelRoute = dynamic(() => import("@/registry/parcel-route"));
const GiftWrap = dynamic(() => import("@/registry/gift-wrap"));
const ShippingMeter = dynamic(() => import("@/registry/shipping-meter"));
const PostBox = dynamic(() => import("@/registry/post-box"));
const ReactionTray = dynamic(() => import("@/registry/reaction-tray"));
const BallotBox = dynamic(() => import("@/registry/ballot-box"));
const MessageDrawer = dynamic(() => import("@/registry/message-drawer"));
const ClipTrimmer = dynamic(() => import("@/registry/clip-trimmer"));
const WavePlayer = dynamic(() => import("@/registry/wave-player"));
const VinylLoop = dynamic(() => import("@/registry/vinyl-loop"));
const CaptionCard = dynamic(() => import("@/registry/caption-card"));
const SignatureSlip = dynamic(() => import("@/registry/signature-slip"));
const PhoneLine = dynamic(() => import("@/registry/phone-line"));
const DomainMail = dynamic(() => import("@/registry/domain-mail"));
const ChoiceStamps = dynamic(() => import("@/registry/choice-stamps"));
const SeatMap = dynamic(() => import("@/registry/seat-map"));
const ShortcutRecorder = dynamic(() => import("@/registry/shortcut-recorder"));
const TokenMask = dynamic(() => import("@/registry/token-mask"));
const PriorityStack = dynamic(() => import("@/registry/priority-stack"));
const HueField = dynamic(() => import("@/registry/hue-field"));
const GradientCard = dynamic(() => import("@/registry/gradient-card"));
const InkMixer = dynamic(() => import("@/registry/ink-mixer"));
const ContrastTest = dynamic(() => import("@/registry/contrast-test"));
const FocalPoint = dynamic(() => import("@/registry/focal-point"));
const CornerRadius = dynamic(() => import("@/registry/corner-radius"));
const ShadowBox = dynamic(() => import("@/registry/shadow-box"));
const PixelTile = dynamic(() => import("@/registry/pixel-tile"));
const DateSpan = dynamic(() => import("@/registry/date-span"));
const WeekdayStrip = dynamic(() => import("@/registry/weekday-strip"));
const DurationDrum = dynamic(() => import("@/registry/duration-drum"));
const SlotPicker = dynamic(() => import("@/registry/slot-picker"));
const BirthdayCard = dynamic(() => import("@/registry/birthday-card"));
const MonthCarousel = dynamic(() => import("@/registry/month-carousel"));
const FocusClock = dynamic(() => import("@/registry/focus-clock"));
const TimeOffset = dynamic(() => import("@/registry/time-offset"));
const FractionWheel = dynamic(() => import("@/registry/fraction-wheel"));
const ScaleRuler = dynamic(() => import("@/registry/scale-ruler"));
const TipSplit = dynamic(() => import("@/registry/tip-split"));
const ExchangeBoard = dynamic(() => import("@/registry/exchange-board"));
const ByteCounter = dynamic(() => import("@/registry/byte-counter"));
const AspectLock = dynamic(() => import("@/registry/aspect-lock"));
const PercentFinder = dynamic(() => import("@/registry/percent-finder"));
const AngleSquare = dynamic(() => import("@/registry/angle-square"));
const HourMatrix = dynamic(() => import("@/registry/hour-matrix"));
const PriceTrace = dynamic(() => import("@/registry/price-trace"));
const StackBars = dynamic(() => import("@/registry/stack-bars"));
const WaterfallFlow = dynamic(() => import("@/registry/waterfall-flow"));
const SpeedBins = dynamic(() => import("@/registry/speed-bins"));
const ScatterPlane = dynamic(() => import("@/registry/scatter-plane"));
const SlopeComparison = dynamic(() => import("@/registry/slope-comparison"));
const AgePyramid = dynamic(() => import("@/registry/age-pyramid"));
const PathCrumbs = dynamic(() => import("@/registry/path-crumbs"));
const FileTree = dynamic(() => import("@/registry/file-tree"));
const CommandPalette = dynamic(() => import("@/registry/command-palette"));
const SplitPane = dynamic(() => import("@/registry/split-pane"));
const SpeedDial = dynamic(() => import("@/registry/speed-dial"));
const TabShelf = dynamic(() => import("@/registry/tab-shelf"));
const SortHeader = dynamic(() => import("@/registry/sort-header"));
const ListTransfer = dynamic(() => import("@/registry/list-transfer"));
const HarborTug = dynamic(() => import("@/registry/harbor-tug"), {
  ssr: false,
  loading,
});
const CableTram = dynamic(() => import("@/registry/cable-tram"), {
  ssr: false,
  loading,
});
const SteamLocomotive = dynamic(() => import("@/registry/steam-locomotive"), {
  ssr: false,
  loading,
});
const RallyTruck = dynamic(() => import("@/registry/rally-truck"), {
  ssr: false,
  loading,
});
const RescueHelicopter = dynamic(() => import("@/registry/rescue-helicopter"), {
  ssr: false,
  loading,
});
const OrbitalSatellite = dynamic(() => import("@/registry/orbital-satellite"), {
  ssr: false,
  loading,
});
const LaunchTower = dynamic(() => import("@/registry/launch-tower"), {
  ssr: false,
  loading,
});
const LunarRover = dynamic(() => import("@/registry/lunar-rover"), {
  ssr: false,
  loading,
});
const JetTurbofan = dynamic(() => import("@/registry/jet-turbofan"), {
  ssr: false,
  loading,
});
const FlightHorizon = dynamic(() => import("@/registry/flight-horizon"), {
  ssr: false,
  loading,
});
const TowerCrane = dynamic(() => import("@/registry/tower-crane"), {
  ssr: false,
  loading,
});
const TrackedExcavator = dynamic(() => import("@/registry/tracked-excavator"), {
  ssr: false,
  loading,
});
const CementMixer = dynamic(() => import("@/registry/cement-mixer"), {
  ssr: false,
  loading,
});
const ScissorLift = dynamic(() => import("@/registry/scissor-lift"), {
  ssr: false,
  loading,
});
const QuarryHauler = dynamic(() => import("@/registry/quarry-hauler"), {
  ssr: false,
  loading,
});
const Drawbridge = dynamic(() => import("@/registry/drawbridge"), {
  ssr: false,
  loading,
});
const RailCrossing = dynamic(() => import("@/registry/rail-crossing"), {
  ssr: false,
  loading,
});
const Floodgate = dynamic(() => import("@/registry/floodgate"), {
  ssr: false,
  loading,
});
const CoastalBeacon = dynamic(() => import("@/registry/coastal-beacon"), {
  ssr: false,
  loading,
});
const WindFarm = dynamic(() => import("@/registry/wind-farm"), {
  ssr: false,
  loading,
});
const IrisLens = dynamic(() => import("@/registry/iris-lens"), {
  ssr: false,
  loading,
});
const SlideViewer = dynamic(() => import("@/registry/slide-viewer"), {
  ssr: false,
  loading,
});
const Kaleidoscope = dynamic(() => import("@/registry/kaleidoscope"), {
  ssr: false,
  loading,
});
const TheatreLight = dynamic(() => import("@/registry/theatre-light"), {
  ssr: false,
  loading,
});
const PhotoEnlarger = dynamic(() => import("@/registry/photo-enlarger"), {
  ssr: false,
  loading,
});
const Typewriter = dynamic(() => import("@/registry/typewriter"), {
  ssr: false,
  loading,
});
const Letterpress = dynamic(() => import("@/registry/letterpress"), {
  ssr: false,
  loading,
});
const PatternRoller = dynamic(() => import("@/registry/pattern-roller"), {
  ssr: false,
  loading,
});
const ScreenPrint = dynamic(() => import("@/registry/screen-print"), {
  ssr: false,
  loading,
});
const TicketPunch = dynamic(() => import("@/registry/ticket-punch"), {
  ssr: false,
  loading,
});
const PotteryWheel = dynamic(() => import("@/registry/pottery-wheel"), {
  ssr: false,
  loading,
});
const TableLoom = dynamic(() => import("@/registry/table-loom"), {
  ssr: false,
  loading,
});
const ThreadWinder = dynamic(() => import("@/registry/thread-winder"), {
  ssr: false,
  loading,
});
const PaperFan = dynamic(() => import("@/registry/paper-fan"), {
  ssr: false,
  loading,
});
const CamBird = dynamic(() => import("@/registry/cam-bird"), {
  ssr: false,
  loading,
});
const Abacus = dynamic(() => import("@/registry/abacus"), {
  ssr: false,
  loading,
});
const NixieClock = dynamic(() => import("@/registry/nixie-clock"), {
  ssr: false,
  loading,
});
const LiftGate = dynamic(() => import("@/registry/lift-gate"), {
  ssr: false,
  loading,
});
const OilLantern = dynamic(() => import("@/registry/oil-lantern"), {
  ssr: false,
  loading,
});
const Zoetrope = dynamic(() => import("@/registry/zoetrope"), {
  ssr: false,
  loading,
});
const BoardingPass = dynamic(() => import("@/registry/boarding-pass"));
const RailMap = dynamic(() => import("@/registry/rail-map"));
const BaggageScale = dynamic(() => import("@/registry/baggage-scale"));
const PassportBook = dynamic(() => import("@/registry/passport-book"));
const FlightPath = dynamic(() => import("@/registry/flight-path"));
const HotelNights = dynamic(() => import("@/registry/hotel-nights"));
const MapPin = dynamic(() => import("@/registry/map-pin"));
const ParkingMeter = dynamic(() => import("@/registry/parking-meter"));
const CoffeeDose = dynamic(() => import("@/registry/coffee-dose"));
const PizzaBuilder = dynamic(() => import("@/registry/pizza-builder"));
const ScoopStack = dynamic(() => import("@/registry/scoop-stack"));
const ServingCard = dynamic(() => import("@/registry/serving-card"));
const SpiceScale = dynamic(() => import("@/registry/spice-scale"));
const MeasuringJug = dynamic(() => import("@/registry/measuring-jug"));
const ToastDial = dynamic(() => import("@/registry/toast-dial"));
const HobSelector = dynamic(() => import("@/registry/hob-selector"));
const CoinJar = dynamic(() => import("@/registry/coin-jar"));
const SpendingLimit = dynamic(() => import("@/registry/spending-limit"));
const PaymentFan = dynamic(() => import("@/registry/payment-fan"));
const ExpenseSplit = dynamic(() => import("@/registry/expense-split"));
const EnvelopeBudget = dynamic(() => import("@/registry/envelope-budget"));
const OrderBook = dynamic(() => import("@/registry/order-book"));
const RoundupSwitch = dynamic(() => import("@/registry/roundup-switch"));
const CashCounter = dynamic(() => import("@/registry/cash-counter"));
const ContactSheet = dynamic(() => import("@/registry/contact-sheet"));
const PrintTurner = dynamic(() => import("@/registry/print-turner"));
const VignetteMask = dynamic(() => import("@/registry/vignette-mask"));
const GradientMap = dynamic(() => import("@/registry/gradient-map"));
const CropGuide = dynamic(() => import("@/registry/crop-guide"));
const BlindReveal = dynamic(() => import("@/registry/blind-reveal"));
const FrameShop = dynamic(() => import("@/registry/frame-shop"));
const ExposureBlend = dynamic(() => import("@/registry/exposure-blend"));
const TaskPad = dynamic(() => import("@/registry/task-pad"));
const SprintBoard = dynamic(() => import("@/registry/sprint-board"));
const WorkloadBars = dynamic(() => import("@/registry/workload-bars"));
const WeekPlanner = dynamic(() => import("@/registry/week-planner"));
const OverlapClock = dynamic(() => import("@/registry/overlap-clock"));
const RepeatRule = dynamic(() => import("@/registry/repeat-rule"));
const QuadrantBoard = dynamic(() => import("@/registry/quadrant-board"));
const VersionTape = dynamic(() => import("@/registry/version-tape"));
const JsonInspector = dynamic(() => import("@/registry/json-inspector"));
const EasingCurve = dynamic(() => import("@/registry/easing-curve"));
const GridTemplate = dynamic(() => import("@/registry/grid-template"));
const ViewportRuler = dynamic(() => import("@/registry/viewport-ruler"));
const BoxModel = dynamic(() => import("@/registry/box-model"));
const FlexAlign = dynamic(() => import("@/registry/flex-align"));
const StepMotion = dynamic(() => import("@/registry/step-motion"));
const RequestBuilder = dynamic(() => import("@/registry/request-builder"));
const FontCabinet = dynamic(() => import("@/registry/font-cabinet"));
const TypeScale = dynamic(() => import("@/registry/type-scale"));
const TrackingProof = dynamic(() => import("@/registry/tracking-proof"));
const CaseConverter = dynamic(() => import("@/registry/case-converter"));
const FindReplace = dynamic(() => import("@/registry/find-replace"));
const MarkupBar = dynamic(() => import("@/registry/markup-bar"));
const TextLayout = dynamic(() => import("@/registry/text-layout"));
const ReadingMeter = dynamic(() => import("@/registry/reading-meter"));
const ColumnPicker = dynamic(() => import("@/registry/column-picker"));
const RowSelector = dynamic(() => import("@/registry/row-selector"));
const RuleFilter = dynamic(() => import("@/registry/rule-filter"));
const SortChain = dynamic(() => import("@/registry/sort-chain"));
const DensitySwitch = dynamic(() => import("@/registry/density-switch"));
const AccessGrid = dynamic(() => import("@/registry/access-grid"));
const CsvPreview = dynamic(() => import("@/registry/csv-preview"));
const CellEditor = dynamic(() => import("@/registry/cell-editor"));
const IntervalCoach = dynamic(() => import("@/registry/interval-coach"));
const PlateLoader = dynamic(() => import("@/registry/plate-loader"));
const PaceSplit = dynamic(() => import("@/registry/pace-split"));
const RepCounter = dynamic(() => import("@/registry/rep-counter"));
const RouteIncline = dynamic(() => import("@/registry/route-incline"));
const LapBoard = dynamic(() => import("@/registry/lap-board"));
const CourtScore = dynamic(() => import("@/registry/court-score"));
const TrailGoal = dynamic(() => import("@/registry/trail-goal"));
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
    case "harbor-tug":
      return <HarborTug {...config} {...events} />;
    case "cable-tram":
      return <CableTram {...config} {...events} />;
    case "steam-locomotive":
      return <SteamLocomotive {...config} {...events} />;
    case "rally-truck":
      return <RallyTruck {...config} {...events} />;
    case "rescue-helicopter":
      return <RescueHelicopter {...config} {...events} />;
    case "orbital-satellite":
      return <OrbitalSatellite {...config} {...events} />;
    case "launch-tower":
      return <LaunchTower {...config} {...events} />;
    case "lunar-rover":
      return <LunarRover {...config} {...events} />;
    case "jet-turbofan":
      return <JetTurbofan {...config} {...events} />;
    case "flight-horizon":
      return <FlightHorizon {...config} {...events} />;
    case "tower-crane":
      return <TowerCrane {...config} {...events} />;
    case "tracked-excavator":
      return <TrackedExcavator {...config} {...events} />;
    case "cement-mixer":
      return <CementMixer {...config} {...events} />;
    case "scissor-lift":
      return <ScissorLift {...config} {...events} />;
    case "quarry-hauler":
      return <QuarryHauler {...config} {...events} />;
    case "drawbridge":
      return <Drawbridge {...config} {...events} />;
    case "rail-crossing":
      return <RailCrossing {...config} {...events} />;
    case "floodgate":
      return <Floodgate {...config} {...events} />;
    case "coastal-beacon":
      return <CoastalBeacon {...config} {...events} />;
    case "wind-farm":
      return <WindFarm {...config} {...events} />;

    case "iris-lens":
      return <IrisLens {...config} {...events} />;
    case "slide-viewer":
      return <SlideViewer {...config} {...events} />;
    case "kaleidoscope":
      return <Kaleidoscope {...config} {...events} />;
    case "theatre-light":
      return <TheatreLight {...config} {...events} />;
    case "photo-enlarger":
      return <PhotoEnlarger {...config} {...events} />;
    case "typewriter":
      return <Typewriter {...config} {...events} />;
    case "letterpress":
      return <Letterpress {...config} {...events} />;
    case "pattern-roller":
      return <PatternRoller {...config} {...events} />;
    case "screen-print":
      return <ScreenPrint {...config} {...events} />;
    case "ticket-punch":
      return <TicketPunch {...config} {...events} />;
    case "pottery-wheel":
      return <PotteryWheel {...config} {...events} />;
    case "table-loom":
      return <TableLoom {...config} {...events} />;
    case "thread-winder":
      return <ThreadWinder {...config} {...events} />;
    case "paper-fan":
      return <PaperFan {...config} {...events} />;
    case "cam-bird":
      return <CamBird {...config} {...events} />;
    case "abacus":
      return <Abacus {...config} {...events} />;
    case "nixie-clock":
      return <NixieClock {...config} {...events} />;
    case "lift-gate":
      return <LiftGate {...config} {...events} />;
    case "oil-lantern":
      return <OilLantern {...config} {...events} />;
    case "zoetrope":
      return <Zoetrope {...config} {...events} />;

    case "boarding-pass":
      return (
        <BoardingPass
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "rail-map":
      return (
        <RailMap
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "baggage-scale":
      return (
        <BaggageScale
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "passport-book":
      return (
        <PassportBook
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "flight-path":
      return (
        <FlightPath
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "hotel-nights":
      return (
        <HotelNights
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "map-pin":
      return (
        <MapPin
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "parking-meter":
      return (
        <ParkingMeter
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "coffee-dose":
      return (
        <CoffeeDose
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "pizza-builder":
      return (
        <PizzaBuilder
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "scoop-stack":
      return (
        <ScoopStack
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "serving-card":
      return (
        <ServingCard
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "spice-scale":
      return (
        <SpiceScale
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "measuring-jug":
      return (
        <MeasuringJug
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "toast-dial":
      return (
        <ToastDial
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "hob-selector":
      return (
        <HobSelector
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "coin-jar":
      return (
        <CoinJar
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "spending-limit":
      return (
        <SpendingLimit
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "payment-fan":
      return (
        <PaymentFan
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "expense-split":
      return (
        <ExpenseSplit
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "envelope-budget":
      return (
        <EnvelopeBudget
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "order-book":
      return (
        <OrderBook
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "roundup-switch":
      return (
        <RoundupSwitch
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "cash-counter":
      return (
        <CashCounter
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "contact-sheet":
      return (
        <ContactSheet
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          images={media.images}
        />
      );
    case "print-turner":
      return (
        <PrintTurner
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "vignette-mask":
      return (
        <VignetteMask
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "gradient-map":
      return (
        <GradientMap
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "crop-guide":
      return (
        <CropGuide
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "blind-reveal":
      return (
        <BlindReveal
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "frame-shop":
      return (
        <FrameShop
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          imageSrc={media.imageSrc}
        />
      );
    case "exposure-blend":
      return (
        <ExposureBlend
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          images={media.images}
        />
      );
    case "task-pad":
      return <TaskPad key={JSON.stringify(config)} {...config} />;
    case "sprint-board":
      return <SprintBoard key={JSON.stringify(config)} {...config} />;
    case "workload-bars":
      return <WorkloadBars key={JSON.stringify(config)} {...config} />;
    case "week-planner":
      return <WeekPlanner key={JSON.stringify(config)} {...config} />;
    case "overlap-clock":
      return <OverlapClock key={JSON.stringify(config)} {...config} />;
    case "repeat-rule":
      return <RepeatRule key={JSON.stringify(config)} {...config} />;
    case "quadrant-board":
      return <QuadrantBoard key={JSON.stringify(config)} {...config} />;
    case "version-tape":
      return <VersionTape key={JSON.stringify(config)} {...config} />;
    case "json-inspector":
      return <JsonInspector key={JSON.stringify(config)} {...config} />;
    case "easing-curve":
      return <EasingCurve key={JSON.stringify(config)} {...config} />;
    case "grid-template":
      return <GridTemplate key={JSON.stringify(config)} {...config} />;
    case "viewport-ruler":
      return <ViewportRuler key={JSON.stringify(config)} {...config} />;
    case "box-model":
      return <BoxModel key={JSON.stringify(config)} {...config} />;
    case "flex-align":
      return <FlexAlign key={JSON.stringify(config)} {...config} />;
    case "step-motion":
      return <StepMotion key={JSON.stringify(config)} {...config} />;
    case "request-builder":
      return <RequestBuilder key={JSON.stringify(config)} {...config} />;
    case "font-cabinet":
      return <FontCabinet key={JSON.stringify(config)} {...config} />;
    case "type-scale":
      return <TypeScale key={JSON.stringify(config)} {...config} />;
    case "tracking-proof":
      return <TrackingProof key={JSON.stringify(config)} {...config} />;
    case "case-converter":
      return <CaseConverter key={JSON.stringify(config)} {...config} />;
    case "find-replace":
      return <FindReplace key={JSON.stringify(config)} {...config} />;
    case "markup-bar":
      return <MarkupBar key={JSON.stringify(config)} {...config} />;
    case "text-layout":
      return <TextLayout key={JSON.stringify(config)} {...config} />;
    case "reading-meter":
      return <ReadingMeter key={JSON.stringify(config)} {...config} />;
    case "column-picker":
      return <ColumnPicker key={JSON.stringify(config)} {...config} />;
    case "row-selector":
      return <RowSelector key={JSON.stringify(config)} {...config} />;
    case "rule-filter":
      return <RuleFilter key={JSON.stringify(config)} {...config} />;
    case "sort-chain":
      return <SortChain key={JSON.stringify(config)} {...config} />;
    case "density-switch":
      return <DensitySwitch key={JSON.stringify(config)} {...config} />;
    case "access-grid":
      return <AccessGrid key={JSON.stringify(config)} {...config} />;
    case "csv-preview":
      return <CsvPreview key={JSON.stringify(config)} {...config} />;
    case "cell-editor":
      return <CellEditor key={JSON.stringify(config)} {...config} />;

    case "interval-coach":
      return <IntervalCoach key={JSON.stringify(config)} {...config} />;
    case "plate-loader":
      return <PlateLoader key={JSON.stringify(config)} {...config} />;
    case "pace-split":
      return <PaceSplit key={JSON.stringify(config)} {...config} />;
    case "rep-counter":
      return <RepCounter key={JSON.stringify(config)} {...config} />;
    case "route-incline":
      return <RouteIncline key={JSON.stringify(config)} {...config} />;
    case "lap-board":
      return <LapBoard key={JSON.stringify(config)} {...config} />;
    case "court-score":
      return <CourtScore key={JSON.stringify(config)} {...config} />;
    case "trail-goal":
      return <TrailGoal key={JSON.stringify(config)} {...config} />;

    case "ten-pin":
      return <TenPin {...config} {...events} />;
    case "putt-course":
      return <PuttCourse {...config} {...events} />;
    case "hoop-shot":
      return <HoopShot {...config} {...events} />;
    case "table-football":
      return <TableFootball {...config} {...events} />;
    case "dart-flight":
      return <DartFlight {...config} {...events} />;
    case "goal-keeper":
      return <GoalKeeper {...config} {...events} />;
    case "marble-jump":
      return <MarbleJump {...config} {...events} />;
    case "four-line":
      return <FourLine {...config} {...events} />;
    case "tile-slide":
      return <TileSlide {...config} {...events} />;
    case "memory-lights":
      return <MemoryLights {...config} {...events} />;
    case "pair-match":
      return <PairMatch {...config} {...events} />;
    case "peg-code":
      return <PegCode {...config} {...events} />;
    case "domino-run":
      return <DominoRun {...config} {...events} />;
    case "spin-top":
      return <SpinTop {...config} {...events} />;
    case "balance-beam":
      return <BalanceBeam {...config} {...events} />;
    case "race-circuit":
      return <RaceCircuit {...config} {...events} />;
    case "magnet-fishing":
      return <MagnetFishing {...config} {...events} />;
    case "gear-train":
      return <GearTrain {...config} {...events} />;

    case "drill-press":
      return <DrillPress {...config} {...events} />;
    case "sewing-machine":
      return <SewingMachine {...config} {...events} />;
    case "hydraulic-press":
      return <HydraulicPress {...config} {...events} />;
    case "tape-measure":
      return <TapeMeasure {...config} {...events} />;
    case "piston-engine":
      return <PistonEngine {...config} {...events} />;
    case "bench-vise":
      return <BenchVise {...config} {...events} />;
    case "lab-microscope":
      return <LabMicroscope {...config} {...events} />;
    case "prism-optics":
      return <PrismOptics {...config} {...events} />;
    case "beam-balance":
      return <BeamBalance {...config} {...events} />;
    case "observatory":
      return <Observatory {...config} {...events} />;
    case "wave-scope":
      return <WaveScope {...config} {...events} />;
    case "wind-tunnel":
      return <WindTunnel {...config} {...events} />;
    case "brass-metronome":
      return <BrassMetronome {...config} {...events} />;
    case "rotary-radio":
      return <RotaryRadio {...config} {...events} />;
    case "film-projector":
      return <FilmProjector {...config} {...events} />;
    case "morse-key":
      return <MorseKey {...config} {...events} />;
    case "rubber-stamp":
      return <RubberStamp {...config} {...events} />;
    case "number-padlock":
      return <NumberPadlock {...config} {...events} />;

    case "cart-receipt":
      return (
        <CartReceipt
          {...config}
          quantity={Number(config.defaultQuantity)}
          onQuantityChange={(defaultQuantity) =>
            events.onChange?.({ defaultQuantity })
          }
        />
      );
    case "loyalty-book":
      return (
        <LoyaltyBook
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "coupon-tear":
      return <CouponTear {...config} key={JSON.stringify(config)} />;
    case "price-plan":
      return (
        <PricePlan
          {...config}
          yearly={Boolean(config.annual)}
          onPeriodChange={(annual) => events.onChange?.({ annual })}
        />
      );
    case "product-swatch":
      return (
        <ProductSwatch
          {...config}
          images={media.images}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "parcel-route":
      return (
        <ParcelRoute
          {...config}
          key={JSON.stringify([config.current, config.options])}
        />
      );
    case "gift-wrap":
      return (
        <GiftWrap
          {...config}
          open={Boolean(config.defaultOpen)}
          onOpenChange={(defaultOpen) => events.onChange?.({ defaultOpen })}
        />
      );
    case "shipping-meter":
      return (
        <ShippingMeter
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "post-box":
      return <PostBox {...config} key={JSON.stringify(config)} />;
    case "reaction-tray":
      return (
        <ReactionTray
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "ballot-box":
      return <BallotBox {...config} key={JSON.stringify(config)} />;
    case "message-drawer":
      return <MessageDrawer {...config} key={JSON.stringify(config)} />;
    case "clip-trimmer":
      return (
        <ClipTrimmer
          {...config}
          videoSrc={media.videoSrc}
          range={[Number(config.from), Number(config.to)]}
          onRangeChange={(from, to) => events.onChange?.({ from, to })}
        />
      );
    case "wave-player":
      return (
        <WavePlayer
          {...config}
          audioSrc={media.audioSrc}
          key={JSON.stringify(config)}
        />
      );
    case "vinyl-loop":
      return (
        <VinylLoop
          {...config}
          audioSrc={media.audioSrc}
          range={[Number(config.from), Number(config.to)]}
          onRangeChange={(from, to) => events.onChange?.({ from, to })}
        />
      );
    case "caption-card":
      return (
        <CaptionCard
          {...config}
          imageSrc={media.imageSrc}
          position={[Number(config.x), Number(config.y)]}
          onPositionChange={(x, y) => events.onChange?.({ x, y })}
        />
      );

    case "signature-slip":
      return (
        <SignatureSlip key={JSON.stringify([config.weight])} {...config} />
      );
    case "phone-line":
      return <PhoneLine key={JSON.stringify([config.prefixes])} {...config} />;
    case "domain-mail":
      return <DomainMail key={JSON.stringify([config.domains])} {...config} />;
    case "choice-stamps":
      return (
        <ChoiceStamps key={JSON.stringify([config.options])} {...config} />
      );
    case "seat-map":
      return <SeatMap key={JSON.stringify([config.reserved])} {...config} />;
    case "shortcut-recorder":
      return (
        <ShortcutRecorder
          key={JSON.stringify([config.defaultValue])}
          {...config}
        />
      );
    case "token-mask":
      return <TokenMask {...config} />;
    case "priority-stack":
      return (
        <PriorityStack
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          {...config}
        />
      );
    case "hue-field":
      return <HueField key={JSON.stringify([config.initialHue])} {...config} />;
    case "gradient-card":
      return (
        <GradientCard
          key={JSON.stringify([config.first, config.last])}
          {...config}
        />
      );
    case "ink-mixer":
      return <InkMixer key={JSON.stringify([config.cyan])} {...config} />;
    case "contrast-test":
      return <ContrastTest key={JSON.stringify([config.sample])} {...config} />;
    case "focal-point":
      return (
        <FocalPoint
          key={JSON.stringify([config.scene])}
          {...config}
          imageSrc={media.imageSrc}
        />
      );
    case "corner-radius":
      return <CornerRadius key={JSON.stringify([config.radius])} {...config} />;
    case "shadow-box":
      return <ShadowBox key={JSON.stringify([config.sample])} {...config} />;
    case "pixel-tile":
      return <PixelTile key={JSON.stringify([config.pattern])} {...config} />;
    case "date-span":
      return (
        <DateSpan
          key={JSON.stringify([config.start, config.end])}
          {...config}
        />
      );
    case "weekday-strip":
      return <WeekdayStrip key={JSON.stringify([config.monday])} {...config} />;
    case "duration-drum":
      return (
        <DurationDrum
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          {...config}
        />
      );
    case "slot-picker":
      return (
        <SlotPicker
          key={JSON.stringify([config.hour, config.interval, config.blocked])}
          {...config}
        />
      );
    case "birthday-card":
      return <BirthdayCard key={JSON.stringify([config.latest])} {...config} />;
    case "month-carousel":
      return (
        <MonthCarousel
          key={JSON.stringify([config.defaultValue])}
          {...config}
        />
      );
    case "focus-clock":
      return <FocusClock key={JSON.stringify([config.minutes])} {...config} />;
    case "time-offset":
      return <TimeOffset key={JSON.stringify([config.hours])} {...config} />;
    case "fraction-wheel":
      return (
        <FractionWheel key={JSON.stringify([config.slices])} {...config} />
      );
    case "scale-ruler":
      return (
        <ScaleRuler
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          {...config}
        />
      );
    case "tip-split":
      return (
        <TipSplit
          key={JSON.stringify([config.tip, config.symbol])}
          {...config}
        />
      );
    case "exchange-board":
      return (
        <ExchangeBoard
          key={JSON.stringify([config.first, config.second])}
          {...config}
        />
      );
    case "byte-counter":
      return (
        <ByteCounter key={JSON.stringify([config.binaryUnits])} {...config} />
      );
    case "aspect-lock":
      return (
        <AspectLock
          key={JSON.stringify([config.widthPx, config.heightPx])}
          {...config}
        />
      );
    case "percent-finder":
      return <PercentFinder key={JSON.stringify([config.rate])} {...config} />;
    case "angle-square":
      return (
        <AngleSquare
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
          {...config}
        />
      );

    case "hour-matrix":
      return <HourMatrix {...config} />;
    case "price-trace":
      return <PriceTrace {...config} />;
    case "stack-bars":
      return <StackBars {...config} />;
    case "waterfall-flow":
      return <WaterfallFlow {...config} />;
    case "speed-bins":
      return <SpeedBins {...config} />;
    case "scatter-plane":
      return <ScatterPlane {...config} />;
    case "slope-comparison":
      return <SlopeComparison {...config} />;
    case "age-pyramid":
      return <AgePyramid {...config} />;

    case "path-crumbs":
      return (
        <PathCrumbs
          {...config}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "file-tree":
      return (
        <FileTree
          {...config}
          key={JSON.stringify([config.options, config.expanded])}
        />
      );
    case "command-palette":
      return <CommandPalette {...config} key={String(config.options)} />;
    case "split-pane":
      return (
        <SplitPane
          {...config}
          value={Number(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "speed-dial":
      return (
        <SpeedDial
          {...config}
          key={JSON.stringify([config.options, config.defaultOpen])}
        />
      );
    case "tab-shelf":
      return (
        <TabShelf
          {...config}
          key={String(config.options)}
          value={String(config.defaultValue)}
          onValueChange={(defaultValue) => events.onChange?.({ defaultValue })}
        />
      );
    case "sort-header":
      return (
        <SortHeader
          {...config}
          value={{
            column: String(config.defaultColumn),
            direction: config.descending ? "descending" : "ascending",
          }}
          onSort={(sort) =>
            events.onChange?.({
              defaultColumn: sort.column,
              descending: sort.direction === "descending",
            })
          }
        />
      );
    case "list-transfer":
      return (
        <ListTransfer
          {...config}
          key={JSON.stringify([config.options, config.defaultValue])}
        />
      );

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
