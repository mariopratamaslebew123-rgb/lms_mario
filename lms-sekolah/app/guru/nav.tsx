"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Glyph, { type GlyphName } from "./glyph";

const items: { href: string; label: string; icon: GlyphName }[] = [
  { href: "/guru", label: "Dashboard", icon: "dashboard" },
  { href: "/guru/kelas", label: "Kelas Saya", icon: "cap" },
  { href: "/guru/materi", label: "Materi", icon: "book" },
  { href: "/guru/assessment", label: "Assessment", icon: "chart" },
  { href: "/guru/tugas", label: "Tugas", icon: "clipboard" },
  { href: "/guru/nilai", label: "Nilai", icon: "star" },
];

export default function GuruNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/guru" ? pathname === "/guru" : pathname.startsWith(href);

  return (
    <nav className="gr-nav" aria-label="Menu guru">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`gr-nav-link${isActive(item.href) ? " is-active" : ""}`}
        >
          <Glyph name={item.icon} size={18} />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}