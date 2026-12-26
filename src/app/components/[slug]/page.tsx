import { readFile } from "node:fs/promises";
import { notFound } from "next/navigation";
import { catalog, library } from "@/lib/catalog";
import Playground from "@/components/Playground";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return library.map(({ slug }) => ({ slug }));
}
async function getItem({ params }: Props) {
  const { slug } = await params;
  return library.find((item) => item.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const item = await getItem(props);
  return {
    robots: catalog.includes(item) ? undefined : { index: false },
    title: item.name + " Playground — SwayKit",
    description: item.hint,
  };
}
export default async function Page(props: Props) {
  const item = await getItem(props);
  const sizes = JSON.parse(await readFile("public/npm/sizes.json", "utf8"));
  const registry = JSON.parse(
    await readFile("public/r/" + item.slug + ".json", "utf8"),
  );
  return (
    <Playground
      key={item.slug}
      item={{ ...item, dependencies: registry.dependencies }}
      bytes={sizes[item.slug]}
      source={registry.files[0].content}
    />
  );
}
