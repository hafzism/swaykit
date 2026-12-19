import { readFile } from "node:fs/promises";
import { notFound } from "next/navigation";
import { catalog } from "@/lib/catalog";
import Playground from "@/components/Playground";
import { version } from "../../../../package.json";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return catalog.map(({ slug }) => ({ slug }));
}
async function getItem({ params }: Props) {
  const { slug } = await params;
  return catalog.find((item) => item.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const item = await getItem(props);
  return { title: item.name + " Playground — SwayKit", description: item.hint };
}
export default async function Page(props: Props) {
  const item = await getItem(props);
  const sizes = JSON.parse(await readFile("public/npm/sizes.json", "utf8"));
  const source = await readFile(
    "public/source/" + item.component + ".tsx",
    "utf8",
  );
  return (
    <Playground
      key={item.slug}
      item={item}
      bytes={sizes[item.slug]}
      version={version}
      source={source}
    />
  );
}
