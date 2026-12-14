"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Icon from "../icons";
import "./guru.css";

/* =========================================================
   TIPE — sesuai respons GET /api/guru
========================================================= */

type Penugasan = "Wali Kelas" | "Belum ditugaskan";

type KelasRingkas = { _id: string; namaKelas: string };

type GuruApi = {
  _id: string;
  name: string;
  email: string;
  kelas: KelasRingkas[];
};

type Ringkasan = {
  totalGuru: number;
  totalSiswa: number;
  guruBertugas: number;
  kelasTanpaWali: KelasRingkas[];
};

type ListResponse = {
  success: boolean;
  data?: { guru: GuruApi[]; ringkasan: Ringkasan };
  message?: string;
};

type SaveResponse = { success: boolean; message?: string };

const PENUGASAN: Penugasan[] = ["Wali Kelas", "Belum ditugaskan"];
const PAGE_SIZE = 4;
const IDEAL_RASIO = 20;

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function penugasanDari(g: GuruApi): Penugasan {
  return g.kelas.length > 0 ? "Wali Kelas" : "Belum ditugaskan";
}

/* =========================================================
   PAGE
========================================================= */

export default function GuruPage() {
  // data dari database
  const [guru, setGuru] = useState<GuruApi[]>([]);
  const [ringkasan, setRingkasan] = useState<Ringkasan | null>(null);
  const [statusMuat, setStatusMuat] = useState<"loading" | "error" | "ready">("loading");
  const [pesanMuat, setPesanMuat] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // form
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [editId, setEditId] = useState("");

  // tabel
  const [filterStatus, setFilterStatus] = useState<"semua" | Penugasan>("semua");
  const [showFilter, setShowFilter] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;

    fetch("/api/guru", { cache: "no-store" })
      .then(async (res) => {
        const json: ListResponse = await res.json();
        if (!res.ok || !json.success || !json.data) {
          throw new Error(json.message || "Gagal memuat data guru.");
        }
        return json.data;
      })
      .then((d) => {
        if (!active) return;
        setGuru(d.guru);
        setRingkasan(d.ringkasan);
        setStatusMuat("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setPesanMuat(err instanceof Error ? err.message : "Gagal memuat data guru.");
        setStatusMuat("error");
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const filtered = useMemo(
    () => (filterStatus === "semua" ? guru : guru.filter((g) => penugasanDari(g) === filterStatus)),
    [guru, filterStatus]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  /* ---------- RINGKASAN ---------- */

  const totalGuru = ringkasan?.totalGuru ?? 0;
  const rasio =
    ringkasan && totalGuru > 0 ? Math.round(ringkasan.totalSiswa / totalGuru) : null;
  const efektif = rasio !== null && rasio <= IDEAL_RASIO;
  const persenBertugas =
    ringkasan && totalGuru > 0 ? Math.round((ringkasan.guruBertugas / totalGuru) * 100) : 0;
  const belumDitugaskan = ringkasan ? totalGuru - ringkasan.guruBertugas : 0;
  const kelasTanpaWali = ringkasan?.kelasTanpaWali ?? [];

  /* ---------- FORM ---------- */

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");

    const next: Record<string, string> = {};
    if (nama.trim().length < 3) next.nama = "Nama lengkap wajib diisi.";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Format email tidak valid.";
    if (!editId && password.length < 6) next.password = "Password minimal 6 karakter.";
    if (editId && password.length > 0 && password.length < 6) next.password = "Password minimal 6 karakter.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const res = await fetch(editId ? `/api/guru/${editId}` : "/api/guru", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nama.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const json: SaveResponse = await res.json();

      if (!res.ok || !json.success) {
        setServerError(json.message || "Gagal menyimpan data guru.");
        return;
      }

      setNama("");
      setEmail("");
      setPassword("");
      setPage(1);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      setEditId("");
      setReloadKey((n) => n + 1);
    } catch {
      setServerError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  function mulaiEdit(g: GuruApi) {
    setEditId(g._id);
    setNama(g.name);
    setEmail(g.email);
    setPassword("");
    setServerError("");
    document.getElementById("form-guru")?.scrollIntoView({ behavior: "smooth" });
  }

  async function hapusGuru(g: GuruApi) {
    if (!window.confirm(`Hapus guru ${g.name}?`)) return;
    try {
      const res = await fetch(`/api/guru/${g._id}`, { method: "DELETE" });
      const json: SaveResponse = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal menghapus guru.");
      setReloadKey((n) => n + 1);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Gagal menghapus guru.");
    }
  }

  /* ---------- EXPORT ---------- */

  function handleExport() {
    const header = ["Nama", "Email", "Wali Kelas", "Penugasan"];
    const lines = filtered.map((g) => [
      g.name,
      g.email,
      g.kelas.map((k) => k.namaKelas).join(", "),
      penugasanDari(g),
    ]);
    const csv = [header, ...lines]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");

    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data-guru.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="gr-page">
      {/* ---------- RINGKASAN ---------- */}

      <section className="gr-stats" aria-label="Ringkasan guru">
        <article className="gr-card gr-rasio">
          <span className="gr-label">Rasio Guru-Siswa</span>
          <strong className="gr-rasio-value">{rasio === null ? "-" : `1 : ${rasio}`}</strong>
          <div className="gr-rasio-foot">
            {rasio !== null && (
              <span
                className="gr-chip ok"
                style={efektif ? undefined : { background: "var(--red-soft)", color: "var(--red-deep)" }}
              >
                <Icon name="down" size={12} />
                {efektif ? "Efektif" : "Kurang guru"}
              </span>
            )}
            <span>Ideal: 1:{IDEAL_RASIO}</span>
          </div>
          <Icon name="groups" size={72} className="gr-watermark" />
        </article>

        <article className="gr-card gr-total">
          <div className="gr-total-top">
            <div>
              <span className="gr-label">Total Tenaga Pengajar</span>
              <div className="gr-total-value">
                <strong>{ringkasan ? totalGuru : "-"}</strong>
                <span>Orang</span>
              </div>
            </div>
            <div className="gr-total-icon">
              <Icon name="badge" size={20} />
            </div>
          </div>

          <div
            className="gr-progress"
            role="progressbar"
            aria-valuenow={persenBertugas}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${persenBertugas}%` }} />
          </div>
          <small>{persenBertugas}% sudah menjadi wali kelas</small>
        </article>

        <article className="gr-card gr-need">
          <h2>
            <Icon name="alert" size={16} />
            Kebutuhan Pengajar
          </h2>
          <ul>
            {!ringkasan && (
              <li>
                <span>Memuat data...</span>
              </li>
            )}

            {ringkasan && kelasTanpaWali.length === 0 && belumDitugaskan === 0 && (
              <li>
                <span>Semua kelas sudah memiliki wali kelas.</span>
              </li>
            )}

            {kelasTanpaWali.slice(0, 3).map((k) => (
              <li key={k._id}>
                <span>{k.namaKelas} belum punya wali kelas</span>
                <span className="gr-tag urgent">URGENT</span>
              </li>
            ))}

            {kelasTanpaWali.length > 3 && (
              <li>
                <span>dan {kelasTanpaWali.length - 3} kelas lainnya</span>
              </li>
            )}

            {belumDitugaskan > 0 && (
              <li>
                <span>{belumDitugaskan} guru belum ditugaskan</span>
                <span className="gr-tag pending">PENDING</span>
              </li>
            )}
          </ul>
        </article>
      </section>

      {/* ---------- FORM + TABEL ---------- */}

      <section className="gr-main">
        <div className="gr-left">
          <form className="gr-card gr-form" onSubmit={handleSubmit} noValidate id="form-guru">
            <h2>Input Data Guru</h2>
            <p className="gr-sub">Tambah personil pengajar baru</p>

            <div className="gr-field">
              <label htmlFor="nama">Nama Lengkap</label>
              <input
                id="nama"
                type="text"
                placeholder="Contoh: Dr. Sarah Wijaya"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                aria-invalid={!!errors.nama}
              />
              {errors.nama && <em>{errors.nama}</em>}
            </div>

            <div className="gr-field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="text"
                inputMode="email"
                autoComplete="off"
                placeholder="nama@sekolah.sch.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
              />
              {errors.email && <em>{errors.email}</em>}
            </div>

            <div className="gr-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="text"
                autoComplete="off"
                placeholder="Minimal 6 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={!!errors.password}
              />
              {errors.password && <em>{errors.password}</em>}
            </div>

            <button type="submit" className="gr-submit" disabled={saving}>
              <Icon name="save" size={18} />
            {saving ? "Menyimpan..." : editId ? "Perbarui Data Guru" : "Simpan Data Guru"}
            </button>

            {serverError && (
              <p
                className="gr-saved"
                role="alert"
                style={{ background: "var(--red-soft)", color: "var(--red-deep)" }}
              >
                {serverError}
              </p>
            )}

            {saved && (
              <p className="gr-saved" role="status">
                Data guru berhasil ditambahkan.
              </p>
            )}
          </form>

          <aside className="gr-tips">
            <Icon name="bulb" size={18} />
            <div>
              <strong>Tips Admin</strong>
              <p>
                Guru dapat langsung masuk memakai email dan password ini. Tetapkan sebagai wali kelas
                lewat menu Kelas &amp; Siswa.
              </p>
            </div>
          </aside>
        </div>

        {/* ---------- TABEL ---------- */}

        <article className="gr-card gr-table-card">
          <header className="gr-table-head">
            <h2>Data Guru</h2>

            <div className="gr-tools">
              <div className="gr-filter-wrap">
                <button
                  type="button"
                  className={`gr-tool ${filterStatus !== "semua" ? "on" : ""}`}
                  aria-expanded={showFilter}
                  onClick={() => setShowFilter((v) => !v)}
                >
                  <Icon name="filter" size={14} />
                  Filter
                </button>

                {showFilter && (
                  <div className="gr-popover">
                    <label htmlFor="f-status">Penugasan</label>
                    <select
                      id="f-status"
                      value={filterStatus}
                      onChange={(e) => {
                        setFilterStatus(e.target.value as "semua" | Penugasan);
                        setPage(1);
                        setShowFilter(false);
                      }}
                    >
                      <option value="semua">Semua</option>
                      {PENUGASAN.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <button type="button" className="gr-tool" onClick={handleExport} disabled={filtered.length === 0}>
                <Icon name="download" size={14} />
                Export
              </button>
            </div>
          </header>

          <div className="gr-table-wrap">
            <table className="gr-table">
              <thead>
                <tr>
                  <th>Guru</th>
                  <th>Email</th>
                  <th>Wali Kelas</th>
                  <th>Penugasan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {statusMuat === "loading" && (
                  <tr>
                    <td colSpan={5} className="gr-empty">
                      Memuat data guru...
                    </td>
                  </tr>
                )}

                {statusMuat === "error" && (
                  <tr>
                    <td colSpan={5} className="gr-empty" role="alert">
                      {pesanMuat}{" "}
                      <button
                        type="button"
                        className="gr-tool"
                        onClick={() => {
                          setStatusMuat("loading");
                          setReloadKey((n) => n + 1);
                        }}
                      >
                        Coba lagi
                      </button>
                    </td>
                  </tr>
                )}

                {statusMuat === "ready" && rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="gr-empty">
                      {guru.length === 0
                        ? "Belum ada guru yang terdaftar."
                        : "Tidak ada guru dengan penugasan tersebut."}
                    </td>
                  </tr>
                )}

                {statusMuat === "ready" &&
                  rows.map((g) => (
                    <tr key={g._id}>
                      <td>
                        <div className="gr-person">
                          <span className="gr-avatar">{initials(g.name)}</span>
                          <strong>{g.name}</strong>
                        </div>
                      </td>
                      <td className="gr-nip">{g.email}</td>
                      <td>
                        {g.kelas.length === 0 ? (
                          <span className="gr-mapel slate">-</span>
                        ) : (
                          g.kelas.map((k) => (
                            <span key={k._id} className="gr-mapel peach" style={{ marginRight: 4 }}>
                              {k.namaKelas}
                            </span>
                          ))
                        )}
                      </td>
                      <td>
                        <span className={`gr-status ${g.kelas.length > 0 ? "on" : "off"}`}>
                          <i />
                          {penugasanDari(g)}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button type="button" className="gr-tool" onClick={() => mulaiEdit(g)} aria-label={`Edit ${g.name}`}>
                            <Icon name="edit" size={14} />
                          </button>
                          <button type="button" className="gr-tool" onClick={() => hapusGuru(g)} aria-label={`Hapus ${g.name}`}>
                            <Icon name="trash" size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <footer className="gr-pagination">
            <span>
              Menampilkan {rows.length} dari {filtered.length} guru
            </span>

            <nav className="gr-pages" aria-label="Halaman">
              <button
                type="button"
                className="gr-page-btn"
                aria-label="Sebelumnya"
                disabled={current === 1}
                onClick={() => setPage(current - 1)}
              >
                <Icon name="prev" size={16} />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={`gr-page-btn ${n === current ? "active" : ""}`}
                  aria-current={n === current ? "page" : undefined}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                className="gr-page-btn"
                aria-label="Berikutnya"
                disabled={current === totalPages}
                onClick={() => setPage(current + 1)}
              >
                <Icon name="next" size={16} />
              </button>
            </nav>
          </footer>
        </article>
      </section>

      {/* ---------- TOMBOL MENGAMBANG: loncat ke form ---------- */}

      <a href="#form-guru" className="gr-fab" aria-label="Tambah guru baru">
        <Icon name="plus" size={26} />
      </a>
    </div>
  );
}