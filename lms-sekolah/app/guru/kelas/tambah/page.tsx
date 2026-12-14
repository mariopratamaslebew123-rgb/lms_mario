"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Icon from "../icons";
import "./tambah.css";

/* =========================================================
   TIPE — sesuai /api/users dan /api/kelas
========================================================= */

type Orang = { _id: string; name: string; email: string };
type UsersResponse = { success: boolean; data?: Orang[]; message?: string };
type SaveResponse = { success: boolean; message?: string };

const TINGKAT = ["X", "XI", "XII"];

async function ambilUser(role: "GURU" | "MURID"): Promise<Orang[]> {
  const res = await fetch(`/api/users?role=${role}`, { cache: "no-store" });
  const json: UsersResponse = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || "Gagal memuat data pengguna.");
  }
  return json.data ?? [];
}

/* =========================================================
   PAGE — /guru/kelas/tambah
   Sidebar / header ada di ../../layout.tsx
========================================================= */

export default function TambahKelasPage() {
  const router = useRouter();

  // data pilihan
  const [guru, setGuru] = useState<Orang[]>([]);
  const [murid, setMurid] = useState<Orang[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // form
  const [nama, setNama] = useState("");
  const [tingkat, setTingkat] = useState("");
  const [tahun, setTahun] = useState("");
  const [wali, setWali] = useState("");
  const [dipilih, setDipilih] = useState<string[]>([]);
  const [cari, setCari] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    Promise.all([ambilUser("GURU"), ambilUser("MURID")])
      .then(([g, m]) => {
        if (!active) return;
        setGuru(g);
        setMurid(m);
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Gagal memuat data pengguna.");
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const muridTampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    if (!q) return murid;
    return murid.filter(
      (m) => m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q)
    );
  }, [murid, cari]);

  function muatUlang() {
    setStatus("loading");
    setReloadKey((n) => n + 1);
  }

  function toggleSiswa(id: string) {
    setDipilih((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError("");

    const next: Record<string, string> = {};
    if (!nama.trim()) next.nama = "Nama kelas wajib diisi.";
    if (!tingkat) next.tingkat = "Pilih tingkat.";
    if (!tahun.trim()) next.tahun = "Tahun akademik wajib diisi.";
    if (!wali) next.wali = "Pilih wali kelas.";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const res = await fetch("/api/kelas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaKelas: nama.trim(),
          tingkat,
          waliKelas: wali,
          siswa: dipilih,
          tahunAkademik: tahun.trim(),
        }),
      });

      const json: SaveResponse = await res.json();

      if (!res.ok || !json.success) {
        setServerError(json.message || "Gagal menyimpan kelas.");
        return;
      }

      router.push("/guru/kelas");
      router.refresh();
    } catch {
      setServerError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="tmb-page">
      {/* ---------- JUDUL ---------- */}

      <div className="tmb-head">
        <Link href="/guru/kelas" className="tmb-back">
          <Icon name="chevron" size={14} />
          Kembali ke Kelas Saya
        </Link>

        <h1>Tambah Kelas Baru</h1>
        <p>Isi informasi kelas, tentukan wali kelas, lalu pilih siswa yang masuk ke kelas ini.</p>
      </div>

      {/* ---------- STATUS MUAT ---------- */} 

      {status === "loading" && (
        <p className="tmb-state" role="status">
          Memuat data guru dan siswa...
        </p>
      )}

      {status === "error" && (
        <div className="tmb-state error" role="alert">
          <p>{loadError}</p>
          <button type="button" className="tmb-retry" onClick={muatUlang}>
            Coba lagi
          </button>
        </div>
      )}

      {/* ---------- FORM ---------- */}

      {status === "ready" && (
        <form className="tmb-form" onSubmit={handleSubmit} noValidate>
          <div className="tmb-grid">
            {/* ===== INFORMASI KELAS ===== */}

            <section className="tmb-card">
              <h2>Informasi Kelas</h2>

              <div className="tmb-field">
                <label htmlFor="nama">Nama Kelas</label>
                <input
                  id="nama"
                  type="text"
                  placeholder="Contoh: X PPLG1"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  aria-invalid={!!errors.nama}
                />
                {errors.nama && <em>{errors.nama}</em>}
              </div>

              <div className="tmb-two">
                <div className="tmb-field">
                  <label htmlFor="tingkat">Tingkat</label>
                  <div className="tmb-select">
                    <select
                      id="tingkat"
                      value={tingkat}
                      onChange={(e) => setTingkat(e.target.value)}
                      aria-invalid={!!errors.tingkat}
                    >
                      <option value="">Pilih tingkat</option>
                      {TINGKAT.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <Icon name="chevron" size={16} />
                  </div>
                  {errors.tingkat && <em>{errors.tingkat}</em>}
                </div>

                <div className="tmb-field">
                  <label htmlFor="tahun">Tahun Akademik</label>
                  <input
                    id="tahun"
                    type="text"
                    placeholder="Contoh: 2023/2026"
                    value={tahun}
                    onChange={(e) => setTahun(e.target.value)}
                    aria-invalid={!!errors.tahun}
                  />
                  {errors.tahun && <em>{errors.tahun}</em>}
                </div>
              </div>

              <div className="tmb-field">
                <label htmlFor="wali">Wali Kelas</label>
                <div className="tmb-select">
                  <select
                    id="wali"
                    value={wali}
                    onChange={(e) => setWali(e.target.value)}
                    aria-invalid={!!errors.wali}
                  >
                    <option value="">
                      {guru.length === 0 ? "Belum ada user dengan peran GURU" : "Pilih wali kelas"}
                    </option>
                    {guru.map((g) => (
                      <option key={g._id} value={g._id}>
                        {g.name} — {g.email}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron" size={16} />
                </div>
                {errors.wali && <em>{errors.wali}</em>}
              </div>
            </section>

            {/* ===== SISWA ===== */}

            <section className="tmb-card">
              <div className="tmb-card-head">
                <h2>Siswa</h2>
                <span className="tmb-count">{dipilih.length} dipilih</span>
              </div>

              <label className="tmb-search">
                <Icon name="search" size={16} />
                <input
                  type="search"
                  placeholder="Cari nama atau email siswa..."
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  aria-label="Cari siswa"
                />
              </label>

              <ul className="tmb-list">
                {muridTampil.length === 0 && (
                  <li className="tmb-empty">
                    {murid.length === 0
                      ? "Belum ada user dengan peran MURID."
                      : "Tidak ada siswa yang cocok."}
                  </li>
                )}

                {muridTampil.map((m) => (
                  <li key={m._id}>
                    <label className="tmb-check">
                      <input
                        type="checkbox"
                        checked={dipilih.includes(m._id)}
                        onChange={() => toggleSiswa(m._id)}
                      />
                      <span className="tmb-person">
                        <strong>{m.name}</strong>
                        <small>{m.email}</small>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>

              {dipilih.length > 0 && (
                <button type="button" className="tmb-clear" onClick={() => setDipilih([])}>
                  Kosongkan pilihan
                </button>
              )}
            </section>
          </div>

          {serverError && (
            <p className="tmb-alert" role="alert">
              {serverError}
            </p>
          )}

          <div className="tmb-actions">
            <Link href="/guru/kelas" className="tmb-cancel">
              Batal
            </Link>
            <button type="submit" className="tmb-submit" disabled={saving}>
              {saving ? "Menyimpan..." : "Simpan Kelas"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}