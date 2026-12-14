"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import Icon, { type IconName } from "./icons";
import "./guru.css";

/* =========================================================
   FONTS
========================================================= */

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

/* =========================================================
   MENU
========================================================= */

const sideMenu: { name: string; href: string; icon: IconName }[] = [
  { name: "Dashboard", href: "/guru", icon: "dashboard" },
  { name: "Kelas Saya", href: "/guru/kelas", icon: "kelas" },
  { name: "Materi", href: "/guru/materi", icon: "book" },
  { name: "Assessment", href: "/guru/assessment", icon: "chart" },
  { name: "Tugas", href: "/guru/tugas", icon: "task" },
  { name: "Nilai", href: "/guru/nilai", icon: "star" },
];

/* =========================================================
   LAYOUT — dipakai semua halaman /guru/*
========================================================= */

export default function GuruLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // "/guru" hanya aktif di dashboard; menu lain aktif juga di sub-halamannya
  function isActive(href: string) {
    if (href === "/guru") return pathname === "/guru";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className={`tc-layout ${sans.variable} ${serif.variable}`}>
      {/* ================= SIDEBAR ================= */}

      <aside className={`tc-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="tc-logo">indonesia pintar</div>

        <nav className="tc-nav" aria-label="Menu utama">
          {sideMenu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`tc-nav-item ${isActive(item.href) ? "active" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <Icon name={item.icon} size={17} />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        <Link
          href="/guru/profil"
          className={`tc-nav-item tc-profile-link ${
            isActive("/guru/profil") ? "active" : ""
          }`}
          onClick={() => setMenuOpen(false)}
        >
          <Icon name="person" size={17} />
          <span>Profil</span>
        </Link>
      </aside>

      {menuOpen && (
        <div className="tc-backdrop" onClick={() => setMenuOpen(false)} />
      )}

      {/* ================= MAIN ================= */}

      <div className="tc-main">
        <header className="tc-header">
          <button
            type="button"
            className="tc-burger"
            aria-label="Buka menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" size={22} />
          </button>

          <label className="tc-search">
            <Icon name="search" size={16} />
            <input type="search" placeholder="Cari data akademik..." />
          </label>

          <div className="tc-header-actions">
            <button type="button" className="tc-icon-btn" aria-label="Notifikasi">
              <Icon name="bell" size={18} />
              <i className="tc-notif-dot" />
            </button>

            <button type="button" className="tc-icon-btn" aria-label="Pengaturan">
              <Icon name="settings" size={18} />
            </button>

            {/* Ganti isi dengan <img src="/images/guru.jpg" alt="" /> bila ada foto */}
            <div className="tc-avatar">B</div>
          </div>
        </header>

        <main className="tc-content">{children}</main>
      </div>
    </div>
  );
}