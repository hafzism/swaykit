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
            {sections.map((section) => {
              const entries = catalog.filter(
                (i) => i.category === section.category,
              );
              return (
                <details key={section.category}>
                  <summary>
                    {section.name} <small>{entries.length}</small>
                  </summary>
                  <div>
                    <Link href={section.path}>
                      <strong>View all ↗</strong>
                    </Link>
                    {entries.map((item) => (
                      <Link
                        prefetch={false}
                        key={item.slug}
                        href={playgroundPath(item)}
                      >
                        {item.name}
                      </Link>
                    ))}
                  </div>
                </details>
              );
            })}
          </nav>
          <article className="docs-article">
            <section>
              <h2>Try it</h2>
              <p>
                Press <kbd>⌘ K</kbd> or <kbd>Ctrl K</kbd> to search the library.
                Select a name in
                <Link href="/components/"> 3D Elements</Link> or{" "}
                <Link href="/ui/">UI Components</Link> to open the playground.
              </p>
              <p>
                Pull the plunger on the{" "}
                <Link href="/components/pinball-table/">pinball table</Link> and
                tap the flippers. Try dragging the divider on{" "}
                <Link href="/components/split-print/">Split Print</Link>, then
                swap in your own photos.
              </p>
              <p>
                Pick a preset or adjust the controls. <strong>Save</strong>{" "}
                keeps your settings in <Link href="/saved/">Saved</Link> on this
                browser. <strong>Share</strong> copies a link to the current
                setup.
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
                Choose up to six images for{" "}
                <Link href="/components/film-strip/">Film Strip</Link>, a track
                for <Link href="/components/loop-deck/">Loop</Link> or a video
                for the <Link href="/components/crt-television/">TV</Link>. The{" "}
                <Link href="/components/instant-camera/">instant camera</Link>{" "}
                can also use your camera with permission on HTTPS or localhost.
              </p>
              <p>
                Preview files stay in this tab. Replace the example paths in{" "}
                <strong>Usage</strong> with your own assets. Shared settings
                include editable labels and notes. Use sample data in the demos,
                especially passwords and verification codes.
              </p>
              <pre>{'<FilmStrip images={["/one.jpg", "/two.jpg"]} />'}</pre>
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
