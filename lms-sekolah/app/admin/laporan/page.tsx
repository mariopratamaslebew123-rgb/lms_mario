"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "../icons";
import "./laporan.css";

/* =========================================================
   TIPE & DATA (contoh — ganti dengan fetch ke API / MongoDB)
========================================================= */

type Peran = "Admin" | "Guru" | "Siswa" | "Kurikulum" | "Kepala Sekolah";
type Status = "Sukses" | "Gagal";

type Log = {
  id: string;
  nama: string;
  foto?: string; // mis. "/images/users/budi.jpg"
  peran: Peran;
  aktivitas: string;
  waktu: string; // ISO lokal: "2026-10-12T09:15"
  status: Status;
};

const PAGE_SIZE = 4;

function formatWaktu(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const [tgl, jam] = date.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).split(", ");
  return `${tgl}, ${jam} WIB`;
}

function initials(name: string) {
  return name
    .replace(/^(Drs\.|Dr\.|Prof\.)\s*/i, "")
    .replace(/,.*$/, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

/* daftar halaman dengan elipsis: 1 2 3 … 12 */
function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, 2, total, current - 1, current, current + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

/* =========================================================
   PAGE  (/admin/laporan)
========================================================= */

export default function LaporanPage() {
  const [data, setData] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [peran, setPeran] = useState<"semua" | Peran>("semua");
  const [status, setStatus] = useState<"semua" | Status>("semua");
  const [showFilter, setShowFilter] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/laporan", { cache: "no-store" })
      .then(async (response) => {
        const result: { success: boolean; message?: string; data?: Log[] } = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal memuat laporan.");
        }
        return result.data || [];
      })
      .then((rows) => { if (active) setData(rows); })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : "Gagal memuat laporan.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(
    () =>
      data.filter(
        (l) => (peran === "semua" || l.peran === peran) && (status === "semua" || l.status === status)
      ),
    [data, peran, status]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  const isFiltered = peran !== "semua" || status !== "semua";
  const totalLabel = filtered.length;

  function handleExport() {
    const header = ["Pengguna", "Peran", "Aktivitas", "Tanggal & Waktu", "Status"];
    const lines = filtered.map((l) => [l.nama, l.peran, l.aktivitas, formatWaktu(l.waktu), l.status]);
    const csv = [header, ...lines]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "log-aktivitas.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="lp-page">
      {/* ---------- JUDUL ---------- */}

      <div className="lp-heading">
        <div>
          <h1>Log Aktivitas Sistem</h1>
          <p>Pantau seluruh aktivitas pengguna dan perubahan sistem.</p>
        </div>

        <div className="lp-tools">
          <div className="lp-filter-wrap">
            <button
              type="button"
              className={`lp-tool ${isFiltered ? "on" : ""}`}
              aria-expanded={showFilter}
              onClick={() => setShowFilter((v) => !v)}
            >
              <Icon name="filter" size={14} />
              Filter
            </button>

            {showFilter && (
              <div className="lp-popover">
                <label htmlFor="f-peran">Peran</label>
                <select
                  id="f-peran"
                  value={peran}
                  onChange={(e) => {
                    setPeran(e.target.value as "semua" | Peran);
                    setPage(1);
                  }}
                >
                  <option value="semua">Semua</option>
                  <option value="Admin">Admin</option>
                  <option value="Guru">Guru</option>
                  <option value="Siswa">Siswa</option>
                  <option value="Kurikulum">Kurikulum</option>
                  <option value="Kepala Sekolah">Kepala Sekolah</option>
                </select>

                <label htmlFor="f-status">Status</label>
                <select
                  id="f-status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value as "semua" | Status);
                    setPage(1);
                  }}
                >
                  <option value="semua">Semua</option>
                  <option value="Sukses">Sukses</option>
                  <option value="Gagal">Gagal</option>
                </select>

                <div className="lp-popover-foot">
                  {isFiltered && (
                    <button
                      type="button"
                      className="lp-link"
                      onClick={() => {
                        setPeran("semua");
                        setStatus("semua");
                        setPage(1);
                      }}
                    >
                      Reset
                    </button>
                  )}
                  <button type="button" className="lp-link strong" onClick={() => setShowFilter(false)}>
                    Selesai
                  </button>
                </div>
              </div>
            )}
          </div>

          <button type="button" className="lp-tool" onClick={handleExport}>
            <Icon name="download" size={14} />
            Ekspor
          </button>
        </div>
      </div>

      {/* ---------- TABEL ---------- */}

      <article className="lp-card">
        <div className="lp-table-wrap">
          <table className="lp-table">
            <thead>
              <tr>
                <th>Pengguna</th>
                <th>Peran</th>
                <th>Aktivitas</th>
                <th>Tanggal &amp; Waktu</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr><td colSpan={5} className="lp-empty">Memuat laporan aktivitas...</td></tr>
              )}

              {!loading && loadError && (
                <tr><td colSpan={5} className="lp-empty">{loadError}</td></tr>
              )}

              {!loading && !loadError && rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="lp-empty">
                    Tidak ada aktivitas yang cocok dengan filter.
                  </td>
                </tr>
              )}

              {rows.map((l) => (
                <tr key={l.id}>
                  <td>
                    <div className="lp-user">
                      {l.foto ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={l.foto} alt={l.nama} className="lp-avatar" />
                      ) : (
                        <span className={`lp-avatar ${l.peran === "Admin" ? "admin" : ""}`}>{initials(l.nama)}</span>
                      )}
                      <strong>{l.nama}</strong>
                    </div>
                  </td>

                  <td className={`lp-peran ${l.peran === "Admin" ? "admin" : ""}`}>{l.peran}</td>

                  <td className="lp-aktivitas">{l.aktivitas}</td>

                  <td className="lp-waktu">{formatWaktu(l.waktu)}</td>

                  <td>
                    <span className={`lp-badge ${l.status === "Sukses" ? "ok" : "fail"}`}>{l.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="lp-pagination">
          <span>
            {filtered.length === 0
              ? "Menampilkan 0 aktivitas"
              : `Menampilkan ${start + 1}–${start + rows.length} dari ${totalLabel} aktivitas`}
          </span>

          <nav className="lp-pages" aria-label="Halaman">
            <button
              type="button"
              className="lp-page-btn"
              aria-label="Sebelumnya"
              disabled={current === 1}
              onClick={() => setPage(current - 1)}
            >
              <Icon name="prev" size={14} />
            </button>

            {pageList(current, totalPages).map((n, i) =>
              n === "…" ? (
                <span key={`gap-${i}`} className="lp-gap">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  className={`lp-page-btn ${n === current ? "active" : ""}`}
                  aria-current={n === current ? "page" : undefined}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              )
            )}

            <button
              type="button"
              className="lp-page-btn"
              aria-label="Berikutnya"
              disabled={current === totalPages}
              onClick={() => setPage(current + 1)}
            >
              <Icon name="next" size={14} />
            </button>
          </nav>
        </footer>
      </article>
    </div>
  );
}