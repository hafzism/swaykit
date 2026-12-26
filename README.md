# SwayKit

**200 interactive React components** · [74 3D elements](#3d-elements) · [126 UI components](#ui-components) · [616 presets](#scene-and-presets)

[Live showcase](https://swaykit.vercel.app/) · [Playground](https://swaykit.vercel.app/components/pipe-chart/) · [Docs](https://swaykit.vercel.app/docs/) · [Run locally](#getting-started) · [Deploy](#deploy-to-vercel)

On the showcase, press **Cmd/Ctrl + K** or **/** to search both collections. Use the arrow keys and Enter to open a playground. Try a gesture, tune the controls, preview a phone layout and copy the result. You can try your own images, video and audio [without uploading them](#local-media).

> **In development** — New components and playground updates are on the way.

## Install a component

Install [SwayKit from npm](https://www.npmjs.com/package/swaykit) once in your React project.

```bash
npm install swaykit
```

Try [Pipe Chart](https://swaykit.vercel.app/components/pipe-chart/). Drag a column or focus it and use the arrow keys. Replace these sample percentages with your own.

```tsx
import PipeChart from "swaykit/pipe-chart";

export default function Targets() {
  return (
    <PipeChart
      label="Target reached"
      labels={["Q1", "Q2", "Q3", "Q4"]}
      defaultValues={[42, 53, 61, 84]}
      finish="lagoon"
    />
  );
}
```

Use `editable={false}` for a read-only chart. To store changes in your app, pass `values` and `onValuesChange` from a client component.

Each playground has **Usage** for the configured React example, **AI prompt** for the install command and selected props, and **Source** for standalone TSX and a shadcn command. For example, in a project configured for shadcn, run

```bash
npx shadcn@latest add https://swaykit.vercel.app/r/instant-camera.json
```

## 3D Elements

[Try the 3D collection](https://swaykit.vercel.app/components/) in a browser with WebGL 2. The links below open the component source.

| Component | Try it |
| --- | --- |
| [Drill Press](src/registry/drill-press.tsx) | Lower the bit with the lever. Slide the block to drill again. |
| [Sewing Machine](src/registry/sewing-machine.tsx) | Hold to stitch or turn the handwheel. Tap the reel to change thread. |
| [Hydraulic Press](src/registry/hydraulic-press.tsx) | Hold the crossbar to squeeze a sample. Tap to swap shapes. |
| [Bench Vise](src/registry/bench-vise.tsx) | Turn the handle to close the jaws and tap the base to swivel. |
| [Tape Measure](src/registry/tape-measure.tsx) | Pull the hook, lock the tape and tap the case to rewind. |
| [Piston Engine](src/registry/piston-engine.tsx) | Spin the flywheel and let the pistons coast to a stop. |
| [Gear Train](src/registry/gear-train.tsx) | Spin a wheel and tap the clutch to disengage the gold gear. |
| [Lab Microscope](src/registry/lab-microscope.tsx) | Dial in the focus, then tap the slide to swap specimens. |
| [Prism Optics](src/registry/prism-optics.tsx) | Move the prism through the beam to spread the spectrum. |
| [Beam Balance](src/registry/beam-balance.tsx) | Tap a pan to add a weight or swipe down to remove one. |
| [Observatory](src/registry/observatory.tsx) | Aim the telescope and tap the eyepiece to zoom. |
| [Wave Scope](src/registry/wave-scope.tsx) | Drag to reshape the trace and tap the screen to freeze it. |
| [Wind Tunnel](src/registry/wind-tunnel.tsx) | Turn on the fan and tilt the wing to redirect the airflow. |
| [Brass Metronome](src/registry/brass-metronome.tsx) | Slide the weight to set the tempo. Tap to start or pause. |
| [Rotary Radio](src/registry/rotary-radio.tsx) | Tune by hand or choose a preset and extend the aerial. |
| [Film Projector](src/registry/film-projector.tsx) | Turn the reels and tap to roll the film. |
| [Morse Key](src/registry/morse-key.tsx) | Tap for a dot or hold for a dash. Pause between letters. |
| [Rubber Stamp](src/registry/rubber-stamp.tsx) | Move the handle to stamp a print. Tap the paper to clear it. |
| [Number Padlock](src/registry/number-padlock.tsx) | Match the digits on the brass plate and pull the shackle. |
| [Ten Pin](src/registry/ten-pin.tsx) | Slide to aim and release to bowl. Clear the rack in two rolls. |
| [Putt Course](src/registry/putt-course.tsx) | Pull back from the ball to bank a putt off the rails. |
| [Hoop Shot](src/registry/hoop-shot.tsx) | Aim, hold to build power and release to shoot. |
| [Table Football](src/registry/table-football.tsx) | Slide a red row into position and release to kick. |
| [Dart Flight](src/registry/dart-flight.tsx) | Drag the sight and release to throw three darts per turn. |
| [Goal Keeper](src/registry/goal-keeper.tsx) | Move the gloves across the goal to save five penalties. |
| [Race Circuit](src/registry/race-circuit.tsx) | Hold to accelerate and ease off in the bends over three laps. |
| [Marble Jump](src/registry/marble-jump.tsx) | Jump a marble over its neighbour into an empty hole. |
| [Four Line](src/registry/four-line.tsx) | Take turns dropping counters to make a line of four. |
| [Tile Slide](src/registry/tile-slide.tsx) | Slide numbered tiles into the gap to put them in order. |
| [Memory Lights](src/registry/memory-lights.tsx) | Watch the pads light up and repeat the sequence. |
| [Pair Match](src/registry/pair-match.tsx) | Flip two tiles at a time to find eight pairs. |
| [Peg Code](src/registry/peg-code.tsx) | Guess the colour sequence using the gold and white clues. |
| [Domino Run](src/registry/domino-run.tsx) | Tip a domino to start a cascade. Tap the tray to rebuild. |
| [Spin Top](src/registry/spin-top.tsx) | Flick the striped top and hold it to brake. |
| [Balance Beam](src/registry/balance-beam.tsx) | Tilt the bar to keep the ball between the stops. |
| [Magnet Fishing](src/registry/magnet-fishing.tsx) | Lower the magnet onto a fish and lift to reel it in. |
| [Film Slate](src/registry/film-slate.tsx) | Lift the clapper and release it to mark a take. |
| [Kitchen Timer](src/registry/kitchen-timer.tsx) | Wind the dial, press the centre to pause and tap the top to reset. |
| [Drafting Compass](src/registry/drafting-compass.tsx) | Spin the compass to draw, then tap the paper to start again. |
| [Air Hockey](src/registry/air-hockey.tsx) | Drag the paddle to block a shot. Tap to strike back. |
| [Newton’s Cradle](src/registry/newton-cradle.tsx) | Pull back one or more spheres. Tap the base to pause. |
| [Roll Alley](src/registry/roll-alley.tsx) | Aim, hold to build power and release the ball. |
| [Pinball Table](src/registry/pinball-table.tsx) | Pull the plunger to launch. Tap either side to work the flippers. |
| [Pocket Calculator](src/registry/pocket-calculator.tsx) | Press the keys or type a calculation. Drag the case to tilt it. |
| [Drawing Tablet](src/registry/drawing-tablet.tsx) | Sketch directly on the screen or turn the two knobs. |
| [Dice Tray](src/registry/dice-tray.tsx) | Flick the felt to roll and tap the dice you want to keep. |
| [Kinetic Mobile](src/registry/kinetic-mobile.tsx) | Brush the leaves or pull a branch and watch it settle. |
| [Pocket Billiards](src/registry/pocket-billiards.tsx) | Pull back from the cue ball and release to shoot. |
| [Hamster Pop](src/registry/hamster-pop.tsx) | Tap the hamsters before they hide. Gold ears score double. |
| [Ring Toss](src/registry/ring-toss.tsx) | Aim at a peg and adjust the throw by pulling back. |
| [Peg Drop](src/registry/peg-drop.tsx) | Slide the carriage and release a marble into the pegs. |
| [Rotary Telephone](src/registry/rotary-telephone.tsx) | Lift the receiver, dial a number and hang up to clear it. |
| [Pencil Sharpener](src/registry/pencil-sharpener.tsx) | Crank the handle and slide out the drawer to empty the shavings. |
| [Label Maker](src/registry/label-maker.tsx) | Turn the wheel, emboss a letter and press CUT to tear off the label. |
| [Solar Orrery](src/registry/solar-orrery.tsx) | Wind the orbits, pause the sun or hold a planet for a closer look. |
| [Capsule Machine](src/registry/capsule-machine.tsx) | Shake the globe, crank out a capsule and open it to reveal a prize. |
| [Receipt Printer](src/registry/receipt-printer.tsx) | Print a custom image and note on thermal paper. Pull to tear and tap to save. |
| [Retro Handheld](src/registry/retro-handheld.tsx) | Play Orbit or Stack. Tap the cartridge to change games. |
| [Claw Machine](src/registry/claw-machine.tsx) | Aim, grab, then turn your prize to inspect its custom artwork. |
| [CRT Television](src/registry/crt-television.tsx) | Tune four channels. Show a photo or loop a muted video through curved glass. |
| [Desktop Fan](src/registry/desktop-fan.tsx) | Change the speed, tilt the head or hold the grille for a gust. |
| [Mechanical Safe](src/registry/mechanical-safe.tsx) | Turn the dial to reveal a picture or note. This is a visual puzzle. |
| [Puzzle Cube](src/registry/puzzle-cube.tsx) | Swipe a row, tap a face, mix the cube or undo your moves. |
| [Photo Gallery](src/registry/photo-gallery.tsx) | Flick, stack and enlarge up to six prints. |
| [Instant Camera](src/registry/instant-camera.tsx) | Frame a shot, press the shutter and save the developed print. |
| [Keyboard](src/registry/mechanical-keyboard.tsx) | Type on sprung caps, turn the volume dial or paint individual keys. |
| [Form](src/registry/form-instrument.tsx) | Sculpt a field of 768 pins. Change the waveform, height and frequency. |
| [Pass](src/registry/swing-pass.tsx) | Personalise a two-sided badge. Tap to flip, hold to lift and drag to swing. |
| [Flip](src/registry/flip-counter.tsx) | Tap a mechanical digit, hold to repeat, or slide it vertically. |
| [Maze](src/registry/tilt-maze.tsx) | Tilt three marble mazes by holding or dragging the board. |
| [Lamp](src/registry/desk-lamp.tsx) | Drag the articulated shade, tap for power and hold to dim. |
| [Pulse](src/registry/pulse-sequencer.tsx) | Paint an eight-step beat across three rows of pads. |
| [Loop](src/registry/loop-deck.tsx) | Load a track, spin the record, cue a loop and adjust pitch. |
| [Mix](src/registry/mix-console.tsx) | Balance four synthesised voices with faders and mute switches. |

## UI Components

[Try the UI collection](https://swaykit.vercel.app/ui/) or jump to [form examples](#form-controls), [inputs and tabs](#inputs-and-tabs) or [feedback](#disclosure-and-feedback).

| Component | Try it |
| --- | --- |
| [Path Crumbs](src/registry/path-crumbs.tsx) | Jump to a parent folder in the current path. |
| [File Tree](src/registry/file-tree.tsx) | Expand folders to find and select a file. |
| [Command Palette](src/registry/command-palette.tsx) | Search for an action and press Enter to run it. |
| [Split Pane](src/registry/split-pane.tsx) | Resize the panes with the handle or arrow keys. |
| [Speed Dial](src/registry/speed-dial.tsx) | Tap the plus key and choose a shortcut. |
| [Tab Shelf](src/registry/tab-shelf.tsx) | Switch tabs, close one and restore the last closed tab. |
| [Sort Header](src/registry/sort-header.tsx) | Pick a column and tap again to reverse the sort order. |
| [List Transfer](src/registry/list-transfer.tsx) | Tap an item to send it to the opposite list. |
| [Signature Slip](src/registry/signature-slip.tsx) | Sign on the paper or type a name. Undo individual strokes. |
| [Phone Line](src/registry/phone-line.tsx) | Choose a dialling code and enter a local number. |
| [Domain Mail](src/registry/domain-mail.tsx) | Type a username and complete the address with a suggested domain. |
| [Choice Stamps](src/registry/choice-stamps.tsx) | Stamp one or more interests and tap again to deselect. |
| [Seat Map](src/registry/seat-map.tsx) | Choose an available seat facing the screen. |
| [Shortcut Recorder](src/registry/shortcut-recorder.tsx) | Record a key combination or tap the modifiers on a phone. |
| [Token Mask](src/registry/token-mask.tsx) | Hold the eye to reveal a sample token. Release to mask it. |
| [Priority Stack](src/registry/priority-stack.tsx) | Press a stepped key to set the priority. |
| [Date Span](src/registry/date-span.tsx) | Pick arrival and departure dates to count nights. |
| [Weekday Strip](src/registry/weekday-strip.tsx) | Select individual days or the whole working week. |
| [Duration Drum](src/registry/duration-drum.tsx) | Step through hours, minutes and seconds on three counters. |
| [Slot Picker](src/registry/slot-picker.tsx) | Choose an appointment from the open time slots. |
| [Birthday Card](src/registry/birthday-card.tsx) | Set a birth date and see the day adjust for shorter months. |
| [Month Carousel](src/registry/month-carousel.tsx) | Step through months across the end of the year. |
| [Focus Clock](src/registry/focus-clock.tsx) | Start a timed session, pause it or reset the dial. |
| [Time Offset](src/registry/time-offset.tsx) | Shift a time by a fixed number of hours and check the day. |
| [Hue Field](src/registry/hue-field.tsx) | Slide to pick a hue and drag to set saturation and brightness. |
| [Gradient Card](src/registry/gradient-card.tsx) | Choose two colours and rotate the gradient. |
| [Ink Mixer](src/registry/ink-mixer.tsx) | Adjust the four CMYK ink levels to mix a print colour. |
| [Contrast Test](src/registry/contrast-test.tsx) | Compare the contrast ratio of two colours. |
| [Focal Point](src/registry/focal-point.tsx) | Drag the target to mark the subject in your photo. |
| [Corner Radius](src/registry/corner-radius.tsx) | Shape each corner separately or link all four. |
| [Shadow Box](src/registry/shadow-box.tsx) | Move the light and soften the edge of the shadow. |
| [Pixel Tile](src/registry/pixel-tile.tsx) | Paint, erase or invert pixels on an eight-by-eight grid. |
| [Fraction Wheel](src/registry/fraction-wheel.tsx) | Select a slice and change the number of equal parts. |
| [Scale Ruler](src/registry/scale-ruler.tsx) | Slide along a scale drawing to read the length in metres. |
| [Tip Split](src/registry/tip-split.tsx) | Set a tip and divide the bill between guests. |
| [Exchange Board](src/registry/exchange-board.tsx) | Enter your own exchange rate and reverse the conversion. |
| [Byte Counter](src/registry/byte-counter.tsx) | Compare a file size in decimal and binary units. |
| [Aspect Lock](src/registry/aspect-lock.tsx) | Lock the proportions, resize and rotate the canvas. |
| [Percent Finder](src/registry/percent-finder.tsx) | Calculate a share, increase or decrease by percentage. |
| [Angle Square](src/registry/angle-square.tsx) | Drag along the arc to read an angle in degrees or radians. |
| [Hour Matrix](src/registry/hour-matrix.tsx) | Slide over the two rows to inspect intensity by hour. |
| [Price Trace](src/registry/price-trace.tsx) | Scrub the line to compare a price with the opening value. |
| [Stack Bars](src/registry/stack-bars.tsx) | Select a column to see both values and their sum. |
| [Waterfall Flow](src/registry/waterfall-flow.tsx) | Follow each gain or loss through the running total. |
| [Speed Bins](src/registry/speed-bins.tsx) | Scrub the histogram to count samples in each speed range. |
| [Scatter Plane](src/registry/scatter-plane.tsx) | Point to a dot to read its coordinates. |
| [Slope Comparison](src/registry/slope-comparison.tsx) | Trace a line to compare the before and after values. |
| [Age Pyramid](src/registry/age-pyramid.tsx) | Drag up or down to compare groups by age band. |
| [Cart Receipt](src/registry/cart-receipt.tsx) | Change the quantity and send the subtotal to checkout. |
| [Loyalty Book](src/registry/loyalty-book.tsx) | Collect a stamp or undo the last punch. |
| [Coupon Tear](src/registry/coupon-tear.tsx) | Tear off the perforated stub to reveal an offer code. |
| [Price Plan](src/registry/price-plan.tsx) | Switch billing periods to compare totals and savings. |
| [Product Swatch](src/registry/product-swatch.tsx) | Choose a finish to update the product preview. |
| [Parcel Route](src/registry/parcel-route.tsx) | Inspect each stop along the delivery route. |
| [Gift Wrap](src/registry/gift-wrap.tsx) | Open the parcel to read the card and retie the ribbon. |
| [Shipping Meter](src/registry/shipping-meter.tsx) | Adjust the basket total to see how close you are to free shipping. |
| [Post Box](src/registry/post-box.tsx) | Write a note and send it with the arrow or Ctrl + Enter. |
| [Reaction Tray](src/registry/reaction-tray.tsx) | Choose a reaction and tap again to remove it. |
| [Ballot Box](src/registry/ballot-box.tsx) | Vote to see the results or retract your vote to choose again. |
| [Message Drawer](src/registry/message-drawer.tsx) | Slide the envelope left to reveal the archive action. |
| [Clip Trimmer](src/registry/clip-trimmer.tsx) | Mark the start and end of a video clip, then play the selection. |
| [Wave Player](src/registry/wave-player.tsx) | Play your recording and scrub through its waveform. |
| [Vinyl Loop](src/registry/vinyl-loop.tsx) | Choose a passage of a recording to play on repeat. |
| [Caption Card](src/registry/caption-card.tsx) | Drag a caption over your photo or nudge it with the arrow keys. |
| [Pigment Deck](src/registry/pigment-deck.tsx) | Pick a swatch or tap the colour chip to mix your own. |
| [Axis Pad](src/registry/axis-pad.tsx) | Drag the joystick to set two coordinates. Press the target to centre it. |
| [Inbox Drop](src/registry/inbox-drop.tsx) | Drop files on the folder or tap it to browse. |
| [Relay Code](src/registry/relay-code.tsx) | Type or paste sample digits into glowing tubes. |
| [Memo Pad](src/registry/memo-pad.tsx) | Write on ruled paper. Tap the folded corner to clear or undo. |
| [Tuning Radio](src/registry/tuning-radio.tsx) | Drag the pointer along the scale or press a preset key. |
| [Tag Rack](src/registry/tag-rack.tsx) | Add tags with Enter or a comma. Tap a tag to remove it. |
| [Iris Password](src/registry/iris-password.tsx) | Tap the lens to reveal or conceal sample text. |
| [Orbit Donut](src/registry/orbit-donut.tsx) | Spin the chart or tap a slice to read its share. |
| [Pipe Chart](src/registry/pipe-chart.tsx) | Drag a column or use the arrow keys to change its value. |
| [Streak Grid](src/registry/streak-grid.tsx) | Slide across the tiles to read daily activity. |
| [Chart Recorder](src/registry/chart-recorder.tsx) | Scrub the paper to move the pen or replay the trace. |
| [Signal Radar](src/registry/signal-radar.tsx) | Sweep across the display to inspect each score. |
| [Split Print](src/registry/split-print.tsx) | Drag the seam to compare two images. |
| [Photo Loupe](src/registry/photo-loupe.tsx) | Move a magnifying lens over a photograph. |
| [Film Strip](src/registry/film-strip.tsx) | Swipe the negative or use the keys to advance one frame. |
| [Darkroom Print](src/registry/darkroom-print.tsx) | Slide the exposure dial to lighten or darken a print. |
| [Lap Timer](src/registry/lap-timer.tsx) | Start the stopwatch and mark splits with the lap key. |
| [World Clock](src/registry/world-clock.tsx) | Turn the crown or use the arrow keys to change time zones. |
| [Trail Compass](src/registry/trail-compass.tsx) | Drag the needle to set a bearing in degrees. |
| [Unit Converter](src/registry/unit-converter.tsx) | Edit either measurement or swap the two units. |
| [Spirit Level](src/registry/spirit-level.tsx) | Slide the bubble to change the tilt. Tap the readout to level it. |
| [Slide Caliper](src/registry/slide-caliper.tsx) | Drag the sliding jaw along a 0–100 scale. |
| [Ticket Pager](src/registry/ticket-pager.tsx) | Swipe the ticket or tap the arrows to change pages. |
| [Ribbon Save](src/registry/ribbon-save.tsx) | Press the book to set or release the ribbon bookmark. |
| [Magnetic Dock](src/registry/magnetic-dock.tsx) | Glide over the keys and tap a destination. |
| [Scratch Ticket](src/registry/scratch-ticket.tsx) | Rub away the foil to reveal a message. |
| [Copy Stamp](src/registry/copy-stamp.tsx) | Press to copy text and watch the stamp confirm success. |
| [Service Bell](src/registry/service-bell.tsx) | Tap the metal dome to ring the bell. |
| [Departure Board](src/registry/departure-board.tsx) | Flip through the destinations with taps or arrow keys. |
| [Queue List](src/registry/queue-list.tsx) | Drag a handle or use the up and down buttons to reorder items. |
| [Cell Progress](src/registry/cell-progress.tsx) | Drag the liquid or hold the bolt to charge. Tap at 100% to reset. |
| [Hourglass Loader](src/registry/hourglass-loader.tsx) | Tap to flip the hourglass. Hold to stop the sand. |
| [Marquee Rating](src/registry/marquee-rating.tsx) | Slide across the stars or use the arrow keys to rate in half steps. |
| [Turbine Spinner](src/registry/turbine-spinner.tsx) | Flick the blades, hold to brake or tap to start and stop. |
| [Transit Steps](src/registry/transit-steps.tsx) | Drag the train or choose a station to switch steps. |
| [Drawer Accordion](src/registry/drawer-accordion.tsx) | Tap a drawer or pull its handle down to reveal a note. Push up to close. |
| [Vault Modal](src/registry/vault-modal.tsx) | Turn the wheel clockwise or tap the door to open a confirmation dialog. |
| [Label Tooltip](src/registry/label-tooltip.tsx) | Hover, focus or tap a key to reveal an embossed label. |
| [Pager Toast](src/registry/pager-toast.tsx) | Send a notification, hold it to pause or swipe it away. |
| [Flip Date Picker](src/registry/flip-date-picker.tsx) | Swipe through days or tap the calendar to pick a date. |
| [Lens Search](src/registry/lens-search.tsx) | Type to filter suggestions, then tap a match or press Enter. |
| [Folio Tabs](src/registry/folio-tabs.tsx) | Swipe the paper or use the arrow keys to switch folders. |
| [Tape Input](src/registry/tape-input.tsx) | Type to advance the ruler. Press the orange key to clear the field. |
| [Dial Time Picker](src/registry/dial-time-picker.tsx) | Drag a clock hand or hold an arrow to advance the time. |
| [Range Slider](src/registry/range-slider.tsx) | Drag either grip or slide the illuminated interval as a pair. |
| [Reel Select](src/registry/reel-select.tsx) | Swipe through choices, tap to open the dropdown or type to search. |
| [Latch Checkbox](src/registry/latch-checkbox.tsx) | Press a backlit checkbox with checked, unchecked and mixed states. |
| [Quantity Stepper](src/registry/quantity-stepper.tsx) | Hold either button to repeat or drag the digits up and down. |
| [Segment Keys](src/registry/segment-keys.tsx) | Select a mechanical radio key by touch or with the arrow keys. |
| [Keycap Button](src/registry/keycap-button.tsx) | Press a sculpted key with a configurable shortcut and switch sound. |
| [Rotary Dial](src/registry/rotary-dial.tsx) | Tap the scale, turn the knob or use arrow keys. |
| [Rocker Switch](src/registry/rocker-switch.tsx) | Rock a backlit lens on and off. |
| [Credit Card](src/registry/credit-card.tsx) | Apply artwork, tilt the metal and flip the decorative card. |
| [Analog Gauge](src/registry/analog-gauge.tsx) | Move a sprung needle and set its red zone. |
| [Combination Input](src/registry/combination-input.tsx) | Roll the wheels and submit digits through a callback. |
| [Press Button](src/registry/press-button.tsx) | Press a raised key at either edge. Adjust travel and finish. |
| [Slide Switch](src/registry/slide-switch.tsx) | Tap, slide the metal thumb or use Space. |
| [Foil Card](src/registry/foil-card.tsx) | Tilt the foil with a pointer or finger. Tap to flip. |
| [Rail Slider](src/registry/rail-slider.tsx) | Drag, tap the rail or use the arrow keys. |
| [Hold Button](src/registry/hold-button.tsx) | Hold to confirm with a finger, Space or Enter. Release early to cancel. |
| [Kinetic Type](src/registry/kinetic-type.tsx) | Customise a character reveal. |

The charts start with example data. Trail Compass, Spirit Level and Slide Caliper let you set values manually. They use no device sensors or physical calibration.

### Progress and ratings

Pass a percentage to `CellProgress` to display live progress. For tasks with no known end time, show an hourglass or turbine while the task is pending. Set `interactive={false}` to keep the animation running without a button.

```tsx
import { CellProgress, HourglassLoader, TurbineSpinner } from "swaykit";

export function Upload({ percent }: { percent?: number }) {
  return percent === undefined ? (
    <HourglassLoader label="Preparing upload" interactive={false} />
  ) : (
    <CellProgress label="Upload" value={percent} />
  );
}

export function Saving() {
  return <TurbineSpinner label="Saving" size={32} interactive={false} />;
}
```

Use `<MarqueeRating name="rating" defaultValue={0} step={0.5} />` in a form. Set `step={1}` for whole stars. To control a rating or a `TransitSteps` selection, pass `value` and `onValueChange`. The rating returns a number from 0 to 5 and the train returns the selected label from `options`.

### Form controls

Give each field a `name` to include it in a form. Read a range with `formData.getAll("price")` to get both bounds in order. The checkbox follows native form behaviour and only submits when checked.

`TagRack` submits one entry per tag. Use `formData.getAll("tags")` for `name="tags"`. An `AxisPad` named `position` submits `position.x` and `position.y`. `InboxDrop` gives you the selected files through `onFilesChange` or the native form.

Use sample text in Iris Password and test digits in Relay Code. These fields collect input. Your app handles authentication and code verification.

```tsx
import { LatchCheckbox, QuantityStepper, RangeSlider, ReelSelect, SegmentKeys } from "swaykit";

export default function Filters() {
  return (
    <form>
      <RangeSlider name="price" max={500} step={5} defaultLow={50} defaultHigh={250} />
      <ReelSelect name="sort" label="Sort" options={["Recent", "Price", "Rating"]} />
      <LatchCheckbox name="stock" label="In stock" />
      <QuantityStepper name="quantity" min={1} max={20} defaultValue={1} />
      <SegmentKeys name="size" label="Size" options="S, M, L" defaultValue="M" />
      <button type="reset">Reset</button>
      <button type="submit">Apply</button>
    </form>
  );
}
```

For controlled use, pair `value` with `onValueChange`, `checked` with `onCheckedChange`, or `low` and `high` with `onRangeChange(low, high)`. In the playground, separate choices with commas. In code, use an array when a label contains a comma.

### Inputs and tabs

`TapeInput` accepts native text input props. `LensSearch` filters the suggestions you supply. Pass `onSearch(query)` to handle a selection or submission. Without a handler, it submits its enclosing form. Text and queries typed in a preview stay out of shared settings, presets and copied examples.

`FlipDatePicker` uses `YYYY-MM-DD` for values and optional `min` and `max` bounds. It starts on the local date unless you pass a value. Use `defaultValue=""` to start empty. `DialTimePicker` uses 24-hour `HH:mm` values.

Pass one child per folder to `FolioTabs`. Switching folders preserves each panel's state.

```tsx
import { DialTimePicker, FlipDatePicker, FolioTabs, TapeInput } from "swaykit";

export function Appointment() {
  return (
    <form>
      <FolioTabs label="Appointment" options={["Details", "Schedule"]}>
        <TapeInput name="title" label="Title" maxLength={48} />
        <div>
          <FlipDatePicker name="date" />
          <DialTimePicker name="time" defaultValue="09:30" />
        </div>
      </FolioTabs>
      <button type="submit">Save</button>
    </form>
  );
}
```

### Disclosure and feedback

`DrawerAccordion` takes three heading and content pairs. You can also pass three child panels. Their state persists when closed. Use `value` and `onValueChange` with `"first"`, `"second"`, `"third"` or `"none"` to manage the open drawer.

`VaultModal` opens a native confirmation dialog. Pass `onConfirm` for the action and use children to replace the message. `LabelTooltip` accepts a single focusable child. Without a child, it displays the three demo keys.

Use `PagerToast` with `showTrigger={false}` to send feedback from your own controls. Set `duration={0}` to keep a notice visible until dismissed. An optional `onAction` adds a button with a custom `actionLabel`.

```tsx
"use client";

import { useState } from "react";
import { LabelTooltip, PagerToast } from "swaykit";

export function CopyLink() {
  const [notice, setNotice] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice("Link copied");
    } catch {
      setNotice("Couldn't copy link");
    }
  }

  return (
    <>
      <LabelTooltip text="Copy this page's URL">
        <button type="button" onClick={copy}>Copy link</button>
      </LabelTooltip>
      <PagerToast
        showTrigger={false}
        open={Boolean(notice)}
        message={notice}
        onOpenChange={(open) => { if (!open) setNotice(""); }}
      />
    </>
  );
}
```

### Scene and presets

Open **Scene** to set the camera angle, scale, light level, surface finish, shadows and resolution. Fullscreen keeps an editor available behind the sliders icon. The frame meter samples rendered frames while the scene moves. The gzip figure measures the emitted JavaScript and its local imports, excluding external packages.

Use **Save** to add named presets to a collection in this browser. The last save for a component opens by default. A shared link takes precedence. Clear the current settings with Reset. Remove individual presets on [Saved](https://swaykit.vercel.app/saved/).

### Local media

Pick or drop files in **Controls**. SwayKit previews them in the current tab without uploading them.

- **Images** — Compare two photos in Split Print or browse up to six in Film Strip and Photo Gallery. Pair photos with finishes in Product Swatch, mark a subject in Focal Point or add text in Caption Card. Other image previews include Photo Loupe, Darkroom Print and Instant Camera. Each image can be up to 16 MB and 48 megapixels.
- **Audio and video** — Load a track into Wave Player, Vinyl Loop or Loop. Select part of a video in Clip Trimmer or play it on CRT Television’s second channel. Each file can be up to 100 MB. Playback depends on browser codec support.

Reset or reload to release the files. Local files stay out of presets, links and prompts. Use sample data in **Controls** because shared settings and prompts can include your labels, notes and default values.

Copied examples use placeholder paths. For canvas textures, replace them with same-origin assets or enable cross-origin access.

```tsx
import PhotoGallery from "swaykit/photo-gallery";

export default function Prints() {
  return (
    <PhotoGallery images={["/photos/alps.jpg", "/photos/lake.jpg"]} caption="Summer" />
  );
}
```

### Clockwork and collectibles

- **Solar Orrery** models six planets with compressed orbits. Drag to wind, tap the sun to pause or tap the base to reverse. Hold a planet to peek, or tap it and drag to rotate. Space pauses, the arrow keys wind or select, and Home returns to the system.
- **Capsule Machine** accepts a custom badge through `imageSrc`. Shake the globe, turn the crank, then tap the capsule to reveal a charm. Space or Enter advances each step. The `onPrize` callback receives the charm name when it opens.
- **Receipt Printer** converts `imageSrc` to a single ink colour. Hold Feed to speed up the rollers. Pull the paper to tear it off, then tap it to save. Space prints, Up tears and Enter saves. The `onPrint` callback receives an 800 × 1000 PNG data URL when the feed finishes.

### Instant camera

Press the red button on the model or use Space while the camera is focused. Drag the lens for 1–3× digital zoom, tap the flash to change exposure or drag the case to rotate. Tap the viewfinder to compose the shot. Drag the print to move it, tap it to enlarge it or download the 1000 × 1200 JPEG. Choose the caption and film before taking the photo.

The [sample frame](https://science.nasa.gov/resource/apollo-8s-iconic-earthrise/) is *Earthrise* by NASA / Bill Anders. You can also choose a local photo or select **Use camera** on HTTPS or localhost. The live feed requires permission and stops when you close it or leave the camera. Flash is simulated. Photos and video stay in the browser and are excluded from presets, sharing and prompts. In your own app, pass `onCapture={(jpeg: Blob) => ...}` to `InstantCamera` to handle the finished file.

### Mechanical keyboard

Violet uses lavender modifiers, illuminated legends and a dark case. Choose Studio for the original white board.

Focus the typing line to use your keyboard or tap the model directly. Hold to repeat, drag across caps or tap Shift before a letter. The automatic layout switches to larger keys below 590 px. Use **#+=** for symbols and **ABC** to return. Drag the dial to adjust volume and tap it to mute.

Use the brush to paint individual caps, the eraser to restore a key and the checkmark to return to typing. Saved settings include paint, case, legends, travel and switch sound. Typed text stays in the local field and never enters the share link or prompt. To receive edits in your own app, pass an `onTextChange` callback to `MechanicalKeyboard` from `swaykit/mechanical-keyboard`.

## Getting started

You'll need Node.js 20.9 or newer and npm.

```bash
npm ci
npm run dev
```

Open [the showcase](http://localhost:3001/), [3D Elements](http://localhost:3001/components/) or [UI Components](http://localhost:3001/ui/).

Check and build the project with these commands.

```bash
npm run typecheck
npm run verify
npm run build
```

The build generates the registry assets and exports the site to `out/`. Fonts and production artwork are stored locally. The site runs as static files without a server, database, or runtime API keys.

## Package releases

Push or merge into `master`. Two things happen automatically.

- [Vercel](https://swaykit.vercel.app/) builds the site and the shadcn registry through its Git integration.
- [Release components](https://github.com/hafzism/swaykit/actions/workflows/release.yml) compares the packed library with `swaykit@latest`. When the files differ, it builds the next patch, checks the site and components, publishes the verified archive with provenance and checks its integrity on npm. Site-only changes skip publication.

The private website keeps its own version. No version edit, release commit or tag is needed. The workflow serializes releases and skips superseded commits. To check the public version, run

```bash
npm view swaykit version dist.tarball
```

To test the release path, choose **Actions → Release components → Run workflow** on `master`. Leave **Test the next patch without publishing** checked. To retry a failed release, clear it. The workflow compares with npm again before publishing.

Publishing uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/) for `hafzism/swaykit`, workflow `release.yml`, environment `package-release`. The environment accepts only the `master` branch. Keep these settings in sync if renaming the workflow, repository or branch. No npm token or Vercel key is needed in repository secrets.

Existing lockfiles keep working. Vercel serves the original 0.4.0 and 0.4.1 archives and redirects 0.4.2 and the old package metadata endpoint to npm. Local builds still generate archives under `public/npm/`. `SWAYKIT_REGISTRY_ORIGIN` overrides the origin in their metadata.

## Deploy to Vercel

SwayKit is set up for Vercel's Next.js integration. See [Vercel's Hobby plan](https://vercel.com/docs/plans/hobby) for personal project eligibility and limits.

1. Create an empty repository on GitHub, GitLab, or Bitbucket, and push this project to it. If using GitHub, create the repository without an initial README or license, then run the commands GitHub provides to add the remote and push your existing branch.
2. Sign in to [Vercel](https://vercel.com/), choose **Add New → Project**, and import the repository.
3. Keep the project root as `./` and the framework preset as **Next.js**. Vercel should detect the build settings; the build command is `npm run build`. Leave the output directory at its detected default.
4. No environment variables are required for the current site. Select **Deploy**.
5. Once the build finishes, open the provided `vercel.app` URL. Pushes to the production branch trigger production deployments. Other branches can receive preview deployments.

If a build fails, open its build logs in Vercel and check the root directory and build command. For another static host, publish the generated `out/` directory. See [Vercel's Git deployment guide](https://vercel.com/docs/git) for more details.

## Adding components

1. Put the React component in `src/registry/` and add metadata, defaults, controls and presets to [the catalog](src/lib/catalog.ts). Add its slug to the appropriate [collection filters](src/lib/collections.ts).
2. Register the preview in [Renderer](src/components/Renderer.tsx). Use category `UI` or `3D`. For a 3D element, save a transparent 910 × 690 WebP preview of the model in `public/models/<slug>.webp`. Component pages and npm exports are generated from the catalog.
3. Run `npm run registry` after source edits. Commit the generated TSX in `public/source/` and registry items in `public/r/`. The development server and production build also regenerate them on startup.

See [design notes](docs/design-research.md) for references and interaction decisions.
