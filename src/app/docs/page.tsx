import Link from "next/link";
import { Header, Footer } from "@/components/Shell";
import {
  catalog,
  installCommand,
  sections,
  playgroundPath,
} from "@/lib/catalog";
export const metadata = { title: "Docs — SwayKit" };

export default function Page() {
  return (
    <>
      <Header />
      <main id="main">
        <div className="page-heading">
          <h1>Quick start</h1>
        </div>
        <div className="docs-layout">
          <nav aria-label="Playgrounds" className="docs-nav">
            {sections.map((section) => (
              <div key={section.category}>
                <Link href={section.path}>
                  <strong>{section.name}</strong>
                </Link>
                {catalog
                  .filter((item) => item.category === section.category)
                  .map((item) => (
                    <Link key={item.slug} href={playgroundPath(item)}>
                      {item.name} ↗
                    </Link>
                  ))}
              </div>
            ))}
          </nav>
          <article className="docs-article">
            <section>
              <h2>Try it</h2>
              <p>
                Play with a <Link href="/components/">3D element</Link> or tap a{" "}
                <Link href="/ui/">UI component</Link>. Select its name to
                customise it. Use <strong>Save</strong> to name a preset and
                choose a collection. Find it in{" "}
                <Link href="/saved/">Saved</Link> on this browser. Share copies
                a link with your settings.
              </p>
              <p>
                Hold the <Link href="/components/cell-progress/">bolt</Link> to
                charge, flip the{" "}
                <Link href="/components/hourglass-loader/">hourglass</Link> or
                flick the{" "}
                <Link href="/components/turbine-spinner/">turbine</Link>. Slide
                across the <Link href="/components/marquee-rating/">stars</Link>{" "}
                to rate or drag the{" "}
                <Link href="/components/transit-steps/">train</Link> to a step.
              </p>
              <p>
                Pull a <Link href="/components/drawer-accordion/">drawer</Link>,
                turn the{" "}
                <Link href="/components/vault-modal/">vault wheel</Link> or tap
                a <Link href="/components/label-tooltip/">label key</Link>. Hold
                a{" "}
                <Link href="/components/pager-toast/">pager notification</Link>{" "}
                to pause it. Swipe sideways to dismiss it.
              </p>
              <p>
                Swipe a <Link href="/components/folio-tabs/">folder</Link> or a{" "}
                <Link href="/components/flip-date-picker/">calendar</Link>. Drag
                the{" "}
                <Link href="/components/dial-time-picker/">clock hands</Link> or
                hold an arrow to set the time.
              </p>
              <p>
                Text you type into the{" "}
                <Link href="/components/tape-input/">tape input</Link> or{" "}
                <Link href="/components/lens-search/">search bar</Link> stays
                out of saved presets, shared links and copied examples.
              </p>
              <p>
                Drag the lit band on the{" "}
                <Link href="/components/range-slider/">range slider</Link> to
                move both grips. Swipe the{" "}
                <Link href="/components/reel-select/">reel</Link> to change
                options, or tap it to open the list.
              </p>
              <p>
                On the{" "}
                <Link href="/components/instant-camera/">instant camera</Link>,
                drag the lens to zoom and press the red shutter. Tap the print
                to enlarge it. Choose a photo or enable your camera on HTTPS or
                localhost. Photos stay on your device.
              </p>
              <p>
                On the{" "}
                <Link href="/components/mechanical-keyboard/">keyboard</Link>,
                tap a key or focus the typing line. Hold to repeat, drag the
                dial for volume or use the brush to paint keycaps. On small
                screens, tap <strong>#+=</strong> for symbols.
              </p>
            </section>
            <section>
              <h2>Scene</h2>
              <p>
                Set the camera, light, surface and shadows in any 3D playground.
                Open the sliders in fullscreen to keep editing. Use Eco
                resolution for a lighter preview.
              </p>
              <p>
                The frame meter samples active 3D renders. Gzip sizes include
                the component’s local imports and exclude third-party packages.
              </p>
            </section>
            <section>
              <h2>Your media</h2>
              <p>
                Add up to six images to the{" "}
                <Link href="/components/photo-gallery/">gallery</Link>, a track
                to <Link href="/components/loop-deck/">Loop</Link> or a muted
                clip to the <Link href="/components/crt-television/">TV</Link>.
                Print an image on a{" "}
                <Link href="/components/receipt-printer/">receipt</Link> or hide
                it inside a{" "}
                <Link href="/components/capsule-machine/">capsule</Link>.
              </p>
              <p>
                Files stay in this tab until you remove them, reset or reload.
                Replace the paths in Usage with your own assets. Shared settings
                include editable text, so use sample names and notes.
              </p>
              <pre>{'<PhotoGallery images={["/one.jpg", "/two.jpg"]} />'}</pre>
            </section>
            <section>
              <h2>Install</h2>
              <p>Install SwayKit once in your React project.</p>
              <pre>{installCommand}</pre>
              <p>
                Copy <strong>Usage</strong> from the playground to import your
                component.
              </p>
              <pre>{`"use client";

import SlideSwitch from "swaykit/slide-switch";

export default function Example() {
  return (
    <SlideSwitch
      label="Notifications"
      defaultChecked={false}
      onCheckedChange={enabled => console.log(enabled)}
    />
  );
}`}</pre>
              <p style={{ marginTop: 16 }}>
                3D elements need WebGL 2 and a container with width. The form
                controls use React and CSS. Pass a <code>name</code> to include
                a field in a form. Read both range values with{" "}
                <code>formData.getAll("price")</code>.
              </p>
            </section>
            <section>
              <h2>AI prompt</h2>
              <p>
                Copy <strong>AI prompt</strong> and tell your coding assistant
                where the component belongs. It gets the install command, import
                path and your settings. Local files stay on your device.
              </p>
            </section>
            <section>
              <h2>Copy source</h2>
              <p>
                <strong>Source</strong> has the standalone TSX file,
                dependencies and an optional shadcn command. For a local file,
                change the import in Usage to its path.
              </p>
              <pre>{'import SlideSwitch from "./SlideSwitch";'}</pre>
            </section>
          </article>
        </div>
      </main>
      <Footer />
    </>
  );
}
