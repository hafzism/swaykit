import { MediaProvider } from "@/components/Media";
import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import "./showroom.css";
export const metadata: Metadata = {
  title: "SwayKit — Interactive React components",
  description:
    "Explore interactive 3D elements and tactile UI components. Customise each one and copy the React source.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* Extensions can add attributes to body before hydration. Keep child checks enabled. */}
      <body suppressHydrationWarning>
        <MediaProvider>{children}</MediaProvider>
      </body>
    </html>
  );
}
