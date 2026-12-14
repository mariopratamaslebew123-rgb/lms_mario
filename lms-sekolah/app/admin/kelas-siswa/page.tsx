
"use client";

import { useState, useEffect, type ReactNode } from "react";
import Link from "next/link";
import "./kelas-siswa.css";

/* =========================================================
   DATA DARI DATABASE
========================================================= */

type KelasData = {
  id: string;
  namaKelas: string;
  tingkat: "X" | "XI" | "XII";
  wali: string;
  siswa: number;
  tahunAkademik: string;
};

type KelasApi = {
  _id: string;
  namaKelas: string;
  tingkat: "X" | "XI" | "XII";
  waliKelas: { _id: string; name: string } | null;
  jumlahSiswa: number;
  tahunAkademik: string;
};

type KelasResponse = {
  success: boolean;
  data?: KelasApi[];
  kelas?: KelasApi[];
  message?: string;
};

const tingkatList = ["X", "XI", "XII"];
const ITEMS_PER_PAGE = 10;

/* =========================================================
   IKON
========================================================= */

const glyphs = {
  plus: <path d="M12 5v14M5 12h14" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  filter: <path d="M4 7h16M7 12h10M10 17h4" />,
  edit: (
    <>
      <path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="m14.5 7.5 3 3" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6" />
      <path d="m6 7 1 13h10l1-13M9 7V4h6v3" />
    </>
  ),
  left: <path d="m14 6-6 6 6 6" />,
  right: <path d="m10 6 6 6-6 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
} satisfies Record<string, ReactNode>;

type GlyphName = keyof typeof glyphs;

function Glyph({
  name,
  size = 18,
}: {
  name: GlyphName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {glyphs[name]}
    </svg>
  );
}

function initials(nama: string) {
  return nama
    .replace(/[^A-Za-z ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/* =========================================================
   PAGE — /admin/kelas-siswa
========================================================= */

export default function KelasSiswaPage() {
  const [query, setQuery] = useState("");
  const [tingkat, setTingkat] = useState("semua");
  const [page, setPage] = useState(1);

  const [kelas, setKelas] = useState<KelasData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================================
     MENGAMBIL DATA DARI API
  ========================================================= */

  async function fetchKelas() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/kelas", {
        cache: "no-store",
      });

      const result: KelasResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengambil data kelas");
      }

      setKelas(
        (result.kelas || result.data || []).map((item) => ({
          id: item._id,
          namaKelas: item.namaKelas,
          tingkat: item.tingkat,
          wali: item.waliKelas?.name || "-",
          siswa: item.jumlahSiswa ?? 0,
          tahunAkademik: item.tahunAkademik,
        }))
      );
    } catch (err) {
      console.error("FETCH KELAS ERROR:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengambil data"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/kelas", { cache: "no-store" })
      .then(async (response) => {
        const result: KelasResponse = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data kelas");
        }
        return (result.kelas || result.data || []).map((item) => ({
          id: item._id,
          namaKelas: item.namaKelas,
          tingkat: item.tingkat,
          wali: item.waliKelas?.name || "-",
          siswa: item.jumlahSiswa ?? 0,
          tahunAkademik: item.tahunAkademik,
        }));
      })
      .then((items) => {
        if (active) setKelas(items);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal mengambil data kelas");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  /* =========================================================
     PENCARIAN DAN FILTER
  ========================================================= */

  const q = query.trim().toLowerCase();

  const rows = kelas.filter(
    (k) =>
      (tingkat === "semua" || k.tingkat === tingkat) &&
      (!q ||
        k.namaKelas.toLowerCase().includes(q) ||
        k.wali.toLowerCase().includes(q))
  );

  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalKelas = rows.length;

  const totalPages = Math.ceil(totalKelas / ITEMS_PER_PAGE);

  const currentPage = Math.min(
    page,
    Math.max(totalPages, 1)
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedRows = rows.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const pages = Array.from(
    { length: totalPages },
    (_, i) => i + 1
  );

  /* =========================================================
     HAPUS DATA KELAS
  ========================================================= */

  async function handleDelete(id: string, nama: string) {
    const yakin = window.confirm(
      `Apakah kamu yakin ingin menghapus kelas ${nama}?`
    );

    if (!yakin) return;

    try {
      const response = await fetch(`/api/kelas/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menghapus kelas");
      }

      await fetchKelas();

      alert("Data kelas berhasil dihapus!");
    } catch (err) {
      console.error("DELETE ERROR:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus kelas"
      );
    }
  }

  /* =========================================================
     TAMPILAN
  ========================================================= */

  return (
    <div className="ks-page">

      {/* JUDUL */}

      <div className="ks-head">
        <div>
          <h1>Manajemen Data Kelas</h1>
          <p>
            Kelola daftar kelas, wali kelas, dan informasi akademik lainnya.
          </p>
        </div>

        <Link
          href="/admin/kelas-siswa/tambah"
          className="ks-btn-primary"
        >
          <Glyph name="plus" size={18} />
          Tambah Kelas Baru
        </Link>
      </div>

      {/* PENCARIAN & FILTER */}

      <div className="ks-toolbar">
        <label className="ks-search">
          <Glyph name="search" size={18} />

          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nama kelas atau wali kelas..."
            aria-label="Cari kelas"
          />
        </label>

        <div className="ks-toolbar-right">
          <label className="ks-select">
            <select
              value={tingkat}
              onChange={(e) => {
                setTingkat(e.target.value);
                setPage(1);
              }}
              aria-label="Filter tingkat"
            >
              <option value="semua">Semua Tingkat</option>

              {tingkatList.map((t) => (
                <option key={t} value={t}>
                  Tingkat {t}
                </option>
              ))}
            </select>

            <Glyph name="chevron" size={16} />
          </label>

          <button type="button" className="ks-filter-btn">
            <Glyph name="filter" size={16} />
            Filter
          </button>
        </div>
      </div>

      {/* TABEL */}

      <section className="ks-card" aria-label="Daftar kelas">
        <header className="ks-band">
          <h2>Daftar Kelas</h2>
        </header>

        <div className="ks-table-wrap">
          <table className="ks-table">
            <thead>
              <tr>
                <th>Nama Kelas</th>
                <th className="center">Tingkat</th>
                <th>Wali Kelas</th>
                <th className="center">Jumlah Siswa</th>
                <th className="center">Tahun Akademik</th>
                <th className="center">Actions</th>
              </tr>
            </thead>

            <tbody>

              {/* LOADING */}

              {loading && (
                <tr>
                  <td colSpan={6} className="ks-empty">
                    Memuat data kelas...
                  </td>
                </tr>
              )}

              {/* ERROR */}

              {!loading && error && (
                <tr>
                  <td colSpan={6} className="ks-empty">
                    {error}
                  </td>
                </tr>
              )}

              {/* DATA KELAS */}

              {!loading &&
                !error &&
                paginatedRows.map((k) => (
                  <tr key={k.id}>
                    <td className="ks-nama">
                      {k.namaKelas}
                    </td>

                    <td className="center">
                      {k.tingkat}
                    </td>

                    <td>
                      <div className="ks-wali">
                        <span className="ks-avatar">
                          {initials(k.wali)}
                        </span>

                        <span>{k.wali}</span>
                      </div>
                    </td>

                    <td className="center">
                      {k.siswa} Siswa
                    </td>

                    <td className="center">
                      {k.tahunAkademik}
                    </td>

                    <td>
                      <div className="ks-actions">
                        <Link
                          href={`/admin/kelas-siswa/${k.id}`}
                          className="ks-icon-btn edit"
                          aria-label={`Edit ${k.namaKelas}`}
                        >
                          <Glyph name="edit" size={16} />
                        </Link>

                        <button
                          type="button"
                          className="ks-icon-btn delete"
                          aria-label={`Hapus ${k.namaKelas}`}
                          onClick={() =>
                            handleDelete(k.id, k.namaKelas)
                          }
                        >
                          <Glyph name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {/* DATA KOSONG */}

              {!loading &&
                !error &&
                rows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="ks-empty">
                      Tidak ada kelas yang cocok dengan pencarian Anda.
                    </td>
                  </tr>
                )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}

        <footer className="ks-foot">
          <span>
            Menampilkan{" "}
            {totalKelas === 0
              ? 0
              : `${startIndex + 1}–${Math.min(
                  startIndex + ITEMS_PER_PAGE,
                  totalKelas
                )}`}{" "}
            dari {totalKelas} Kelas
          </span>

          <nav className="ks-pager" aria-label="Halaman">

            <button
              type="button"
              className="ks-page-btn"
              aria-label="Halaman sebelumnya"
              disabled={currentPage === 1 || loading}
              onClick={() => setPage(currentPage - 1)}
            >
              <Glyph name="left" size={14} />
            </button>

            {pages.map((p) => (
              <button
                key={p}
                type="button"
                className={`ks-page-btn ${
                  p === currentPage ? "active" : ""
                }`}
                aria-current={
                  p === currentPage ? "page" : undefined
                }
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            ))}

            <button
              type="button"
              className="ks-page-btn"
              aria-label="Halaman berikutnya"
              disabled={
                currentPage === totalPages ||
                totalPages === 0 ||
                loading
              }
              onClick={() => setPage(currentPage + 1)}
            >
              <Glyph name="right" size={14} />
            </button>

          </nav>
        </footer>
      </section>
    </div>
  );
}
