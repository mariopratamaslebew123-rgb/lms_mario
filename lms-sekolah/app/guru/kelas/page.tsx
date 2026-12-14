"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Icon from "./icons";
import "./kelas.css";

/* =========================================================
   TIPE — sesuai respons GET /api/kelas
========================================================= */

type KelasApi = {
  _id: string;
  namaKelas: string;
  tingkat: string;
  waliKelas: { _id: string; name: string } | null;
  jumlahSiswa: number;
  tahunAkademik: string;
};

type ApiResponse = {
  success: boolean;
  data?: KelasApi[];
  message?: string;
};

/* =========================================================
   PAGE — /guru/kelas
   Sidebar / header ada di ../layout.tsx
========================================================= */

export default function KelasSayaPage() {
  const [kelas, setKelas] = useState<KelasApi[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [pesan, setPesan] = useState("");
  const [tahun, setTahun] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [menuKelas, setMenuKelas] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/kelas", { cache: "no-store" })
      .then(async (res) => {
        const json: ApiResponse = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.message || "Data kelas gagal dimuat.");
        }
        return json.data ?? [];
      })
      .then((list) => {
        if (!active) return;
        const terbaru = [...new Set(list.map((k) => k.tahunAkademik).filter(Boolean))]
          .sort()
          .reverse()[0];
        setKelas(list);
        setTahun(terbaru ?? "");
        setStatus("ready");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setPesan(err instanceof Error ? err.message : "Data kelas gagal dimuat.");
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const tahunList = useMemo(
    () => [...new Set(kelas.map((k) => k.tahunAkademik).filter(Boolean))].sort().reverse(),
    [kelas]
  );

  const tampil = tahun ? kelas.filter((k) => k.tahunAkademik === tahun) : kelas;

  function muatUlang() {
    setStatus("loading");
    setReloadKey((n) => n + 1);
  }

  async function hapusKelas(k: KelasApi) {
    if (!window.confirm(`Hapus kelas ${k.namaKelas}?`)) return;
    try {
      const res = await fetch(`/api/kelas/${k._id}`, { method: "DELETE" });
      const json: ApiResponse = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Kelas gagal dihapus.");
      }
      setKelas((current) => current.filter((item) => item._id !== k._id));
      setMenuKelas(null);
    } catch (error) {
      setPesan(error instanceof Error ? error.message : "Kelas gagal dihapus.");
      setStatus("error");
    }
  }

  return (
    <div className="kls-page">
      {/* ---------- JUDUL ---------- */}

      <div className="kls-head">
        <div>
          <h1>Manajemen Kelas</h1>
          <p>Kelola daftar kelas dan jadwal mengajar Anda semester ini.</p>
        </div>

        {tahunList.length > 0 && (
          <label className="kls-select">
            <select
              value={tahun}
              onChange={(e) => setTahun(e.target.value)}
              aria-label="Tahun akademik"
            >
              {tahunList.map((t) => (
                <option key={t} value={t}>
                  Tahun Akademik {t}
                </option>
              ))}
            </select>
            <Icon name="chevron" size={16} />
          </label>
        )}
      </div>

      {/* ---------- STATUS MUAT ---------- */}

      {status === "loading" && (
        <p className="kls-state" role="status">
          Memuat data kelas...
        </p>
      )}

      {status === "error" && (
        <div className="kls-state error" role="alert">
          <p>{pesan}</p>
          <button type="button" className="kls-retry" onClick={muatUlang}>
            Coba lagi
          </button>
        </div>
      )}

      {/* ---------- DAFTAR KELAS ---------- */}

      {status === "ready" && (
        <>
          {tampil.length === 0 && <p className="kls-state">Belum ada kelas yang terdaftar.</p>}

          <section className="kls-grid" aria-label="Daftar kelas">
            {tampil.map((k) => (
              <article key={k._id} className="kls-card">
                <div className="kls-top">
                  <span className="kls-tag">Tingkat {k.tingkat}</span>

                  <button
                    type="button"
                    className="kls-kebab"
                    aria-label={`Menu ${k.namaKelas}`}
                    aria-expanded={menuKelas === k._id}
                    onClick={() => setMenuKelas((current) => current === k._id ? null : k._id)}
                  >
                    <Icon name="more" size={18} />
                  </button>
                  {menuKelas === k._id && (
                    <div className="kls-menu">
                      <Link href={`/guru/kelas/${k._id}`} onClick={() => setMenuKelas(null)}>Lihat detail / edit</Link>
                      <button type="button" onClick={() => hapusKelas(k)}>Hapus kelas</button>
                    </div>
                  )}
                </div>

                <div>
                  <h2>{k.namaKelas}</h2>
                  <p className="kls-sub">
                    {k.waliKelas ? `Wali Kelas: ${k.waliKelas.name}` : "Belum ada wali kelas"}
                  </p>
                </div>

                <ul className="kls-info">
                  <li>
                    <Icon name="group" size={16} />
                    {k.jumlahSiswa} Siswa
                  </li>
                  <li>
                    <Icon name="calendar" size={16} />
                    Tahun Akademik {k.tahunAkademik}
                  </li>
                </ul>

                <Link href={`/guru/kelas/${k._id}`} className="kls-btn">
                  Lihat Detail Kelas
                </Link>
              </article>
            ))}

            <Link href="/guru/kelas/tambah" className="kls-add">
              <span className="kls-add-icon">
                <Icon name="plus" size={22} />
              </span>
              Tambah Kelas Baru
            </Link>
          </section>
        </>
      )}
    </div>
  );
}