# SwayKit

**300 interactive React components** · [112 3D elements](#3d-elements) · [188 UI components](#ui-components) · [916 presets](#scene-and-presets)

[Live showcase](https://swaykit.vercel.app/) · [Playground](https://swaykit.vercel.app/components/pipe-chart/) · [Docs](https://swaykit.vercel.app/docs/) · [Run locally](#getting-started) · [Deploy](#deploy-to-vercel)

On the showcase, press **Cmd/Ctrl + K** or **/** to search both collections. Use the arrow keys and Enter to open a playground. Try a gesture, tune the controls, preview a phone layout and copy the result. You can try your own images, video and audio [without uploading them](#local-media).

Browse [new 3D models](https://swaykit.vercel.app/components/?show=new) or [new UI controls](https://swaykit.vercel.app/ui/?show=new). **Filters** combines categories and narrows them by feature. Choose **List** to scan names and descriptions. The URL preserves search, sort, layout and filters. **Saved** uses presets stored in this browser.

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
| [Iris Lens](src/registry/iris-lens.tsx) | Adjust the iris with the outer ring and press the glass to fire the shutter. |
| [Slide Viewer](src/registry/slide-viewer.tsx) | Swipe the reel to change slides and tap the lamp to dim the image. |
| [Kaleidoscope](src/registry/kaleidoscope.tsx) | Turn the rim and tap the glass to change the number of reflections. |
| [Theatre Light](src/registry/theatre-light.tsx) | Spread the barn doors and tap the lens to swap colour gels. |
| [Photo Enlarger](src/registry/photo-enlarger.tsx) | Raise the head to enlarge a print and tap the paper to invert it. |
| [Typewriter](src/registry/typewriter.tsx) | Type with the keys, tap the paper to change ink and tap the return lever. |
| [Letterpress](src/registry/letterpress.tsx) | Tap the card to select a plate and pull the handle to print. |
| [Pattern Roller](src/registry/pattern-roller.tsx) | Drag the roller over the sheet and tap the paper to adjust the repeat. |
| [Screen Print](src/registry/screen-print.tsx) | Choose a stencil and pull the squeegee down to transfer the ink. |
| [Ticket Punch](src/registry/ticket-punch.tsx) | Slide the ticket to a number and press the handle to punch it. |
| [Pottery Wheel](src/registry/pottery-wheel.tsx) | Shape the neck and belly of the vase, then flick the platter to spin it. |
| [Table Loom](src/registry/table-loom.tsx) | Pass the shuttle across the warp and tap the fabric to switch weaves. |
| [Thread Winder](src/registry/thread-winder.tsx) | Hold the handle to wind yarn and tap the other spool to rewind. |
| [Paper Fan](src/registry/paper-fan.tsx) | Pull the ribs apart to unfold the fan and tap its pivot to change the print. |
| [Cam Bird](src/registry/cam-bird.tsx) | Turn the crank to flap the wings or tap the bird to start the motor. |
| [Abacus](src/registry/abacus.tsx) | Slide the beads to change each digit and tap the display to clear it. |
| [Nixie Clock](src/registry/nixie-clock.tsx) | Swipe each pair of tubes to set the time and tap the base to pause. |
| [Lift Gate](src/registry/lift-gate.tsx) | Choose a floor and tap the cabin to open or close its doors. |
| [Oil Lantern](src/registry/oil-lantern.tsx) | Light the lantern with a tap and adjust the flame with the wick wheel. |
| [Zoetrope](src/registry/zoetrope.tsx) | Spin the drum to animate the ball and tap the base to brake. |
| [Harbor Tug](src/registry/harbor-tug.tsx) | Steer through the swell and tap the hull to cruise. |
| [Cable Tram](src/registry/cable-tram.tsx) | Slide the cabin along its cable, swing it and open the doors. |
| [Steam Locomotive](src/registry/steam-locomotive.tsx) | Start the wheels and drag to control speed and steam. |
| [Rally Truck](src/registry/rally-truck.tsx) | Steer the truck and adjust the suspension as it drives. |
| [Rescue Helicopter](src/registry/rescue-helicopter.tsx) | Start both rotors, then drag to bank and climb. |
| [Orbital Satellite](src/registry/orbital-satellite.tsx) | Aim the antenna and fold the solar panels for storage. |
| [Launch Tower](src/registry/launch-tower.tsx) | Move the service arm aside, ignite the engine and slide up to launch. |
| [Lunar Rover](src/registry/lunar-rover.tsx) | Turn the cameras, raise the sample arm and tap to scan. |
| [Jet Turbofan](src/registry/jet-turbofan.tsx) | Start the fan, adjust thrust and slide up to expose the turbine. |
| [Flight Horizon](src/registry/flight-horizon.tsx) | Drag the sky to change pitch and roll. Tap the housing to level out. |
| [Tower Crane](src/registry/tower-crane.tsx) | Hoist a crate, move it along the boom and tap to release. |
| [Tracked Excavator](src/registry/tracked-excavator.tsx) | Extend the arm and curl the bucket to dig. |
| [Cement Mixer](src/registry/cement-mixer.tsx) | Spin the drum and adjust the angle of the delivery chute. |
| [Scissor Lift](src/registry/scissor-lift.tsx) | Raise the platform, slide out the deck and unlatch the gate. |
| [Quarry Hauler](src/registry/quarry-hauler.tsx) | Tip the bed and tap to dump or refill the load. |
| [Drawbridge](src/registry/drawbridge.tsx) | Raise the spans, guide the boat between the piers and change the signals. |
| [Rail Crossing](src/registry/rail-crossing.tsx) | Slide the train across the road and raise the barrier after it passes. |
| [Floodgate](src/registry/floodgate.tsx) | Raise the sluice, vary the inflow and tap to start the pump. |
| [Coastal Beacon](src/registry/coastal-beacon.tsx) | Aim the lantern, extend the beam and tap to sweep the coast. |
| [Wind Farm](src/registry/wind-farm.tsx) | Turn the turbines, increase the wind and tap to brake. |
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
| [Boarding Pass](src/registry/boarding-pass.tsx) | Turn the ticket over to inspect the gate and boarding details. |
| [Rail Map](src/registry/rail-map.tsx) | Tap a station to plan a stop and see the journey time. |
| [Baggage Scale](src/registry/baggage-scale.tsx) | Move the weight to check the allowance and excess. |
| [Passport Book](src/registry/passport-book.tsx) | Stamp each destination independently and tap again to clear. |
| [Flight Path](src/registry/flight-path.tsx) | Scrub the trip to preview distance and progress along a curved route. |
| [Hotel Nights](src/registry/hotel-nights.tsx) | Change the number of nights to price a stay. |
| [Map Pin](src/registry/map-pin.tsx) | Drag the pin or use arrow keys to mark coordinates on a plan. |
| [Parking Meter](src/registry/parking-meter.tsx) | Set parking time in quarters of an hour and read the tariff. |
| [Coffee Dose](src/registry/coffee-dose.tsx) | Set the coffee dose and read the water weight for the brew ratio. |
| [Pizza Builder](src/registry/pizza-builder.tsx) | Select toppings to build a custom pizza and return a topping mask. |
| [Scoop Stack](src/registry/scoop-stack.tsx) | Build a cone one scoop at a time and remove the last scoop. |
| [Serving Card](src/registry/serving-card.tsx) | Scale recipe amounts together by adjusting the serving count. |
| [Spice Scale](src/registry/spice-scale.tsx) | Choose heat from mild to fiery or use the arrow keys. |
| [Measuring Jug](src/registry/measuring-jug.tsx) | Set a liquid volume and read its equivalent in US cups. |
| [Toast Dial](src/registry/toast-dial.tsx) | Drag the slider to preview how dark the toast will be. |
| [Hob Selector](src/registry/hob-selector.tsx) | Toggle the four cooking zones independently. |
| [Coin Jar](src/registry/coin-jar.tsx) | Add or remove coins to change a savings goal. |
| [Spending Limit](src/registry/spending-limit.tsx) | Set a spending cap and see remaining funds or overspend. |
| [Payment Fan](src/registry/payment-fan.tsx) | Switch between payment methods in a fanned wallet. |
| [Expense Split](src/registry/expense-split.tsx) | Choose who shares the bill and see how spare cents are assigned. |
| [Envelope Budget](src/registry/envelope-budget.tsx) | Allocate funds between two paper envelopes. |
| [Order Book](src/registry/order-book.tsx) | Select a price level to return a bid or ask from a sample order book. |
| [Roundup Switch](src/registry/roundup-switch.tsx) | Pick a rounding increment and preview the spare change. |
| [Cash Counter](src/registry/cash-counter.tsx) | Set a cash amount and count notes by denomination. |
| [Contact Sheet](src/registry/contact-sheet.tsx) | Flag frames independently for a photo shortlist. |
| [Print Turner](src/registry/print-turner.tsx) | Rotate the photo in quarter turns for portrait or landscape. |
| [Vignette Mask](src/registry/vignette-mask.tsx) | Drag the lens control to darken the edges without changing the source. |
| [Gradient Map](src/registry/gradient-map.tsx) | Map shadow and highlight colours onto the image. |
| [Crop Guide](src/registry/crop-guide.tsx) | Switch the crop overlay between square, portrait and wide formats. |
| [Blind Reveal](src/registry/blind-reveal.tsx) | Slide the blind up to reveal a photo. |
| [Frame Shop](src/registry/frame-shop.tsx) | Preview a print in different frame materials. |
| [Exposure Blend](src/registry/exposure-blend.tsx) | Blend two photos and return their opacity mix. |
| [Task Pad](src/registry/task-pad.tsx) | Tick a task or clear all ticks with the clip. |
| [Sprint Board](src/registry/sprint-board.tsx) | Select a task and change its stage with the arrow keys or buttons. |
| [Workload Bars](src/registry/workload-bars.tsx) | Choose a category then adjust its hours against a weekly limit. |
| [Week Planner](src/registry/week-planner.tsx) | Toggle morning and afternoon availability for each weekday. |
| [Overlap Clock](src/registry/overlap-clock.tsx) | Scrub across a day to compare working hours at three offsets. |
| [Repeat Rule](src/registry/repeat-rule.tsx) | Set a repeat interval or turn the schedule off. |
| [Quadrant Board](src/registry/quadrant-board.tsx) | Drag the pin or use the arrow keys to score effort and impact. |
| [Version Tape](src/registry/version-tape.tsx) | Scrub the history then apply a revision to the active slot. |
| [JSON Inspector](src/registry/json-inspector.tsx) | Open objects and pick a value to export its JSON Pointer. |
| [Easing Curve](src/registry/easing-curve.tsx) | Pull the control points or focus a handle and press arrow keys. |
| [Grid Template](src/registry/grid-template.tsx) | Set the column count, gap and number of preview tiles. |
| [Viewport Ruler](src/registry/viewport-ruler.tsx) | Drag the ruler or jump to a device width. |
| [Box Model](src/registry/box-model.tsx) | Select a box layer and set its pixel thickness. |
| [Flex Align](src/registry/flex-align.tsx) | Choose a position on the pad to align the objects. |
| [Step Motion](src/registry/step-motion.tsx) | Set discrete motion steps then test the transition. |
| [Request Builder](src/registry/request-builder.tsx) | Build a local request preview by editing the method and path. |
| [Font Cabinet](src/registry/font-cabinet.tsx) | Pull out a type sample to select its font family. |
| [Type Scale](src/registry/type-scale.tsx) | Select a type size and tune the ratio between the steps. |
| [Tracking Proof](src/registry/tracking-proof.tsx) | Slide the track to adjust spacing or press a fine adjustment key. |
| [Case Converter](src/registry/case-converter.tsx) | Enter text and press a key to transform its capitalization. |
| [Find Replace](src/registry/find-replace.tsx) | Find exact matches, then replace one or all at once. |
| [Markup Bar](src/registry/markup-bar.tsx) | Select text then wrap or unwrap it with Markdown syntax. |
| [Text Layout](src/registry/text-layout.tsx) | Choose paragraph alignment and tune the line height. |
| [Reading Meter](src/registry/reading-meter.tsx) | Paste your draft and set the reading speed to estimate its duration. |
| [Column Picker](src/registry/column-picker.tsx) | Toggle columns and preview the resulting table. |
| [Row Selector](src/registry/row-selector.tsx) | Select individual rows or toggle the whole list at once. |
| [Rule Filter](src/registry/rule-filter.tsx) | Set a comparison and drag the threshold through your values. |
| [Sort Chain](src/registry/sort-chain.tsx) | Promote a field and switch between ascending and descending order. |
| [Density Switch](src/registry/density-switch.tsx) | Choose a row height and preview how many records fit. |
| [Access Grid](src/registry/access-grid.tsx) | Set independent permissions for each role in the grid. |
| [CSV Preview](src/registry/csv-preview.tsx) | Paste delimited text and choose the separator to preview rows. |
| [Cell Editor](src/registry/cell-editor.tsx) | Open a cell to edit, press Enter to save or Escape to cancel. |
| [Interval Coach](src/registry/interval-coach.tsx) | Start a work and rest cycle, pause it or skip to the next phase. |
| [Plate Loader](src/registry/plate-loader.tsx) | Tap to add matching plate pairs or remove the most recent pair. |
| [Pace Split](src/registry/pace-split.tsx) | Pick a race distance and set a pace in seconds per kilometre. |
| [Rep Counter](src/registry/rep-counter.tsx) | Tap the plunger to count a rep or hold it to repeat. |
| [Route Incline](src/registry/route-incline.tsx) | Adjust horizontal distance and elevation to estimate the average grade. |
| [Lap Board](src/registry/lap-board.tsx) | Tap the track to add a lap or step back to correct the distance. |
| [Court Score](src/registry/court-score.tsx) | Tap either score to award a point, then undo the last point or reset. |
| [Trail Goal](src/registry/trail-goal.tsx) | Set a daily step count and watch your position climb the trail. |
| [Path Crumbs](src/registry/path-crumbs.tsx) | Jump to a parent folder in the current path. |
| [File Tree](src/registry/file-tree.tsx) | Expand folders to find and select a file. |
| [Command Palette](src/registry/command-palette.tsx) | Search for an action and press Enter to run it. |
| [Split Pane](src/registry/split-pane.tsx) | Resize the panes with the handle or arrow keys. |
| [Speed Dial](src/registry/speed-dial.tsx) | Tap the plus key and choose a shortcut. |
| [Tab Shelf](src/registry/tab-shelf.tsx) | Switch tabs, close one and restore the last closed tab. |
| [List Transfer](src/registry/list-transfer.tsx) | Tap an item to send it to the opposite list. |
| [Signature Slip](src/registry/signature-slip.tsx) | Sign on the paper or type a name. Undo individual strokes. |
| [Phone Line](src/registry/phone-line.tsx) | Choose a dialling code and enter a local number. |
| [Domain Mail](src/registry/domain-mail.tsx) | Type a username and complete the address with a suggested domain. |
| [Choice Stamps](src/registry/choice-stamps.tsx) | Stamp one or more interests and tap again to deselect. |
| [Seat Map](src/registry/seat-map.tsx) | Choose an available seat facing the screen. |
| [Shortcut Recorder](src/registry/shortcut-recorder.tsx) | Record a key combination or tap the modifiers on a phone. |
| [Date Span](src/registry/date-span.tsx) | Pick arrival and departure dates to count nights. |
| [Weekday Strip](src/registry/weekday-strip.tsx) | Select individual days or the whole working week. |
| [Duration Drum](src/registry/duration-drum.tsx) | Step through hours, minutes and seconds on three counters. |
| [Slot Picker](src/registry/slot-picker.tsx) | Choose an appointment from the open time slots. |
| [Focus Clock](src/registry/focus-clock.tsx) | Start a timed session, pause it or reset the dial. |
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
| [Aspect Lock](src/registry/aspect-lock.tsx) | Lock the proportions, resize and rotate the canvas. |
| [Angle Square](src/registry/angle-square.tsx) | Drag along the arc to read an angle in degrees or radians. |
| [Hour Matrix](src/registry/hour-matrix.tsx) | Slide over the two rows to inspect intensity by hour. |
| [Price Trace](src/registry/price-trace.tsx) | Scrub the line to compare a price with the opening value. |
| [Stack Bars](src/registry/stack-bars.tsx) | Select a column to see both values and their sum. |
| [Waterfall Flow](src/registry/waterfall-flow.tsx) | Follow each gain or loss through the running total. |
| [Speed Bins](src/registry/speed-bins.tsx) | Scrub the histogram to count samples in each speed range. |
| [Scatter Plane](src/registry/scatter-plane.tsx) | Point to a dot to read its coordinates. |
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

## Compatibility

The gallery lists 300 active components. Twelve earlier demos are retired from discovery. Their npm exports, saved presets, registry entries and direct URLs still work.

`goal-keeper`, `race-circuit`, `token-mask`, `priority-stack`, `birthday-card`, `month-carousel`, `time-offset`, `exchange-board`, `byte-counter`, `percent-finder`, `slope-comparison`, `sort-header`.

CSV Preview shows up to 100 rows and 30 columns. Request Builder previews the request locally. Use sample data in shared settings. Payment Fan and Order Book are interface controls. Your application supplies payment processing and market data.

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
