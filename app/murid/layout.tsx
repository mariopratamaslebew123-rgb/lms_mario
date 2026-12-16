"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./icons";
import "./murid.css";

const menu: { label: string; href: string; icon: IconName }[] = [
  { label: "Dashboard", href: "/murid", icon: "dashboard" },
  { label: "Materi", href: "/murid/materi", icon: "book" },
  { label: "Assessment", href: "/murid/assessment", icon: "chart" },
  { label: "Tugas & Proyek", href: "/murid/tugas", icon: "task" },
  { label: "Nilai", href: "/murid/nilai", icon: "star" },
];

export default function MuridLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => href === "/murid" ? pathname === "/murid" : pathname.startsWith(href);

  return (
    <div className="mr-layout">
      <aside className={`mr-sidebar ${open ? "open" : ""}`}>
        <div className="mr-brand">
          <span className="mr-brand-icon"><Icon name="book" size={24} /></span>
          <div><strong>Academic Hub</strong><small>STUDENT PORTAL</small></div>
        </div>
        <nav>
          {menu.map((item) => (
            <Link key={item.href} href={item.href} className={active(item.href) ? "active" : ""} onClick={() => setOpen(false)}>
              <Icon name={item.icon} size={18} />{item.label}
            </Link>
          ))}
        </nav>
        <div className="mr-side-bottom">
          <Link href="/murid/profil"><Icon name="person" size={18} />Profil</Link>
        </div>
      </aside>
      {open && <button className="mr-backdrop" aria-label="Tutup menu" onClick={() => setOpen(false)} />}
      <div className="mr-main">
        <header className="mr-header">
          <button className="mr-burger" aria-label="Buka menu" onClick={() => setOpen(true)}><Icon name="menu" size={22} /></button>
          <label className="mr-search"><Icon name="search" size={16} /><input placeholder="Cari materi, tugas..." /></label>
          <div className="mr-user">
            <button aria-label="Notifikasi"><Icon name="bell" size={18} /></button>
            <button aria-label="Bantuan"><Icon name="help" size={18} /></button>
            <div className="mr-avatar">BS</div>
          </div>
        </header>
        <main className="mr-content">{children}</main>
        <footer className="mr-footer"><span>© 2026 Privilege E-Learning</span><div><a href="#">Support</a><a href="#">Privacy Policy</a><a href="#">Terms of Service</a></div></footer>
      </div>
    </div>
  );
}
