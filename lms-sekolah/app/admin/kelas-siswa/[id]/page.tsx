"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";

type Detail = {
  _id: string;
  namaKelas: string;
  tingkat: "X" | "XI" | "XII";
  waliKelas: { _id: string; name: string } | null;
  waliKelasName?: string;
  siswa: { _id: string; name: string }[];
  tahunAkademik: string;
};

export default function EditKelasPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [nama, setNama] = useState("");
  const [tingkat, setTingkat] = useState("X");
  const [wali, setWali] = useState("");
  const [tahun, setTahun] = useState("");
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [pesan, setPesan] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/kelas/${params.id}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((kelasRes) => {
        if (!kelasRes.success) throw new Error(kelasRes.message || "Data kelas gagal dimuat.");
        const detail = kelasRes.data as Detail;
        setNama(detail.namaKelas);
        setTingkat(detail.tingkat);
        setWali(detail.waliKelasName || detail.waliKelas?.name || "");
        setTahun(detail.tahunAkademik);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        setPesan(error instanceof Error ? error.message : "Data kelas gagal dimuat.");
        setStatus("error");
      });
  }, [params.id]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setPesan("");
    try {
      const res = await fetch(`/api/kelas/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namaKelas: nama,
          tingkat,
          waliKelas: wali,
          tahunAkademik: tahun,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Gagal memperbarui kelas.");
      router.push("/admin/kelas-siswa");
      router.refresh();
    } catch (error) {
      setPesan(error instanceof Error ? error.message : "Gagal memperbarui kelas.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="tambah-kelas-page">
      <div className="tambah-kelas-header">
        <div><h1>Edit Kelas</h1><p>Perbarui nama, tingkat, wali kelas, dan tahun akademik.</p></div>
        <Link href="/admin/kelas-siswa" className="btn-kembali">Kembali</Link>
      </div>
      {status === "loading" && <p className="loading-text">Memuat data kelas...</p>}
      {status === "error" && <div className="form-error">{pesan}</div>}
      {status === "ready" && (
        <section className="tambah-kelas-card">
          <form onSubmit={submit}>
            {pesan && <div className="form-error">{pesan}</div>}
            <div className="form-group"><label htmlFor="nama">Nama Kelas</label><input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} /></div>
            <div className="form-group"><label htmlFor="tingkat">Tingkat</label><select id="tingkat" value={tingkat} onChange={(e) => setTingkat(e.target.value)}><option>X</option><option>XI</option><option>XII</option></select></div>
            <div className="form-group"><label htmlFor="wali">Wali Kelas</label><input id="wali" value={wali} onChange={(e) => setWali(e.target.value)} placeholder="Contoh: Budi Santoso" /></div>
            <div className="form-group"><label htmlFor="tahun">Tahun Akademik</label><input id="tahun" value={tahun} onChange={(e) => setTahun(e.target.value)} /></div>
            <div className="form-actions"><button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button></div>
          </form>
        </section>
      )}
    </main>
  );
}
