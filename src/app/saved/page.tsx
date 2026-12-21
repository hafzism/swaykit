import { SavedCollection } from "@/components/Saved";
import { Header, Footer } from "@/components/Shell";
export const metadata = { title: "Saved presets — SwayKit" };
export default function Page() {
  return (
    <>
      <Header />
      <main id="main">
        <SavedCollection />
      </main>
      <Footer />
    </>
  );
}
