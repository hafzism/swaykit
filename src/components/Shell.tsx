import Finder from "./Finder";
import Link from "next/link";
import { ArrowUpRight, Bookmark } from "lucide-react";
import { sections, type Item } from "@/lib/catalog";
export function Logo() {
  return (
    <span className="logo">
      <svg
        width="32"
        height="27"
        viewBox="0 0 32 27"
        fill="none"
        aria-hidden="true"
      >
        {[5, 11, 17].map((y) => (
          <path
            key={y}
            d={`M1 ${y + 5} Q6 ${y - 4} 16 ${y + 1} T31 ${y - 4}`}
            strokeWidth="3.8"
            stroke="currentColor"
          />
        ))}
      </svg>
      swaykit
    </span>
  );
}
export function Header({ current }: { current?: Item["category"] }) {
  return (
    <header className="site-header">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Link href="/" aria-label="SwayKit home">
        <Logo />
      </Link>
      <nav aria-label="Main navigation">
        {sections.map((section) => (
          <Link
            key={section.category}
            aria-current={current === section.category ? "page" : undefined}
            href={section.path}
          >
            {section.name}
          </Link>
        ))}
        <Link href="/docs/">Docs</Link>
        <Link href="/saved/" className="saved-link" aria-label="Saved">
          <Bookmark size={15} />
          <span>Saved</span>
        </Link>
      </nav>
      <div className="site-tools">
        <Finder />
        <a href="https://github.com/hafzism/swaykit" className="github">
          GitHub <ArrowUpRight size={15} />
        </a>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <Link href="/">
        <Logo />
      </Link>
      <div>
        <Link href="/docs/">Docs</Link>
        <a href="https://github.com/hafzism/swaykit">
          GitHub <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  );
}
