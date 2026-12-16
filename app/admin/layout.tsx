"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import Icon, { type IconName } from "./icons";
import "./admin.css";

/* =========================================================
   FONTS
========================================================= */

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

/* =========================================================
   MENU
========================================================= */

// Sidebar (kiri)
const sideMenu = [
  { name: "Dashboard", href: "/admin", icon: "dashboard" as IconName },
  { name: "Kelas & Siswa", href: "/admin/kelas-siswa", icon: "groups" as IconName },
  { name: "Siswa", href: "/admin/siswa", icon: "groups" as IconName },
  { name: "Guru", href: "/admin/guru", icon: "school" as IconName },
  { name: "Materi", href: "/admin/materi", icon: "menu_book" as IconName },
  { name: "Assessment", href: "/admin/assessment", icon: "quiz" as IconName },
  { name: "Laporan", href: "/admin/laporan", icon: "description" as IconName },
];

// Menu atas (header)
const topMenu = [
  { name: "Mata Pelajaran", href: "/admin/mata-pelajaran" },
  { name: "Materi", href: "/admin/materi" },
  { name: "Assessment", href: "/admin/assessment" },
  { name: "Tugas", href: "/admin/tugas" },
  { name: "Pengaturan", href: "/admin/pengaturan" },
];

/* =========================================================
   LAYOUT — dipakai semua halaman /admin/*
========================================================= */

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    router.push("/login");
  }

  // "/admin" hanya aktif di dashboard; menu lain aktif juga di sub-halamannya
  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <div className={`admin-layout ${inter.variable} ${jakarta.variable}`}>
      {/* ================= SIDEBAR ================= */}

      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="admin-logo">
          <div className="admin-logo-mark">
            <Icon name="school" size={22} />
          </div>
          <h2>indonesia pintar</h2>
        </div>

        <nav className="admin-nav" aria-label="Menu utama">
          {sideMenu.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-nav-item ${isActive(item.href) ? "active" : ""}`}
              aria-current={isActive(item.href) ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              <Icon name={item.icon} size={20} className="nav-icon" />
              <span className="nav-text">{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button type="button" className="sidebar-help">
            <Icon name="help" size={20} className="nav-icon" />
            <span className="nav-text">Bantuan</span>
          </button>

          <button type="button" className="sidebar-logout" onClick={handleLogout}>
            <Icon name="logout" size={20} className="nav-icon" />
            <span className="nav-text">Keluar</span>
          </button>
        </div>
      </aside>

      {menuOpen && <div className="admin-backdrop" onClick={() => setMenuOpen(false)} />}

      {/* ================= MAIN ================= */}

      <div className="admin-main">
        {/* HEADER */}

        <header className="admin-header">
          <button
            type="button"
            className="header-burger"
            aria-label="Buka menu"
            onClick={() => setMenuOpen(true)}
          >
            <Icon name="menu" size={22} />
          </button>

          <nav className="top-nav" aria-label="Menu atas">
            {topMenu.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`top-nav-item ${isActive(item.href) ? "active" : ""}`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="header-menu">
            <button type="button" className="icon-button" aria-label="Notifikasi">
              <Icon name="notifications" size={20} />
              <i className="notif-dot" />
            </button>

            <button type="button" className="icon-button" aria-label="Pengaturan">
              <Icon name="settings" size={20} />
            </button>

            {/* Ganti isi dengan <img src="/images/admin.jpg" alt="" /> bila ada foto */}
            <div className="profile-avatar">A</div>

            <Link href="/admin/profil" className="profile-button">
              Profile
            </Link>
          </div>
        </header>

        {/* ================= CONTENT ================= */}

        <main className="admin-content">{children}</main>

        {/* FOOTER */}

        <footer className="admin-footer">
          <strong>© 2026 Privilege E-learning. All Rights Reserved.</strong>

          <nav aria-label="Footer">
            <a href="#">Support</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </nav>
        </footer>
      </div>
    </div>
  );
}