"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Icon from "../icons";
import "./detail.css";

type DetailKelas = {
  _id: string;
  namaKelas: string;
  tingkat: string;
  waliKelas: { _id: string; name: string; email: string } | null;
  siswa: { _id: string; name: string; email: string }[];
  tahunAkademik: string;
};

export default function DetailKelasPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [kelas, setKelas] = useState<DetailKelas | null>(null);
  const [originalKelas, setOriginalKelas] = useState<DetailKelas | null>(null);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [pesan, setPesan] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  async function simpanPerubahan() {
    if (!kelas) return;
    setSaving(true);
    setPesan("");
    try {
      const res = await fetch(`/api/kelas/${kelas._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaKelas: kelas.namaKelas,
          tingkat: kelas.tingkat,
          tahunAkademik: kelas.tahunAkademik,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Perubahan kelas gagal disimpan.");
      setOriginalKelas(kelas);
      setEditing(false);
    } catch (error) {
      setPesan(error instanceof Error ? error.message : "Perubahan kelas gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function hapusKelas() {
    if (!kelas || !window.confirm(`Hapus kelas ${kelas.namaKelas}?`)) return;
    try {
      const res = await fetch(`/api/kelas/${kelas._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Kelas gagal dihapus.");
      router.push("/guru/kelas");
    } catch (error) {
      setPesan(error instanceof Error ? error.message : "Kelas gagal dihapus.");
    }
  }

  useEffect(() => {
    let active = true;

    fetch(`/api/kelas/${params.id}`, { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Data kelas gagal dimuat.");
        return json.data as DetailKelas;
      })
      .then((data) => {
        if (!active) return;
        setKelas(data);
        setOriginalKelas(data);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        setPesan(error instanceof Error ? error.message : "Data kelas gagal dimuat.");
        setStatus("error");
      });

    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <div className="kld-page">
      <Link href="/guru/kelas" className="kld-back">
        <Icon name="chevron" size={15} /> Kembali ke Kelas Saya
      </Link>

      {status === "loading" && <p className="kld-state">Memuat detail kelas...</p>}
      {status === "error" && <p className="kld-state error">{pesan}</p>}

      {status === "ready" && kelas && (
        <>
          <div className="kld-heading">
            <div>
              <span className="kld-tag">Tingkat {kelas.tingkat}</span>
              {editing ? (
                <div className="kld-edit-fields">
                  <input aria-label="Nama kelas" value={kelas.namaKelas} onChange={(event) => setKelas({ ...kelas, namaKelas: event.target.value })} />
                  <select aria-label="Tingkat" value={kelas.tingkat} onChange={(event) => setKelas({ ...kelas, tingkat: event.target.value })}>
                    <option>X</option><option>XI</option><option>XII</option>
                  </select>
                  <input aria-label="Tahun akademik" value={kelas.tahunAkademik} onChange={(event) => setKelas({ ...kelas, tahunAkademik: event.target.value })} />
                </div>
              ) : (
                <>
                  <h1>{kelas.namaKelas}</h1>
                  <p>Tahun Akademik {kelas.tahunAkademik}</p>
                </>
              )}
            </div>
            <div className="kld-actions">
              {editing ? (
                <>
                  <button type="button" onClick={() => { if (originalKelas) setKelas(originalKelas); setEditing(false); setPesan(""); }}>Batal</button>
                  <button type="button" disabled={saving} onClick={simpanPerubahan}>{saving ? "Menyimpan..." : "Simpan"}</button>
                </>
              ) : (
                <>
                  <button type="button" onClick={() => { setOriginalKelas(kelas); setEditing(true); }}>Edit Kelas</button>
                  <button type="button" className="danger" onClick={hapusKelas}>Hapus Kelas</button>
                </>
              )}
            </div>
          </div>
          {pesan && <p className="kld-error" role="alert">{pesan}</p>}

          <section className="kld-stats">
            <article>
              <Icon name="group" size={20} />
              <div><strong>{kelas.siswa.length}</strong><span>Jumlah Siswa</span></div>
            </article>
            <article>
              <Icon name="person" size={20} />
              <div>
                <strong>{kelas.waliKelas?.name ?? "-"}</strong>
                <span>Wali Kelas</span>
              </div>
            </article>
          </section>

          <section className="kld-card">
            <header><h2>Daftar Siswa</h2><span>{kelas.siswa.length} siswa</span></header>
            {kelas.siswa.length === 0 ? (
              <p className="kld-empty">Belum ada siswa pada kelas ini.</p>
            ) : (
              <div className="kld-list">
                {kelas.siswa.map((siswa) => (
                  <article key={siswa._id}>
                    <span className="kld-avatar">{siswa.name.slice(0, 2).toUpperCase()}</span>
                    <div><strong>{siswa.name}</strong><small>{siswa.email}</small></div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
