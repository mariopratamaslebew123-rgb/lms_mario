
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./tambah.css";

type Jurusan = {
  _id: string;
  namaJurusan: string;
  kodeJurusan: string;
};

export default function TambahKelasPage() {
  const router = useRouter();

  const [namaKelas, setNamaKelas] = useState("");
  const [tingkat, setTingkat] = useState("X");
  const [waliKelas, setWaliKelas] = useState("");
  const [jurusan, setJurusan] = useState("");
  const [tahunAkademik, setTahunAkademik] = useState("");

  const [jurusanList, setJurusanList] = useState<Jurusan[]>([]);

  const [loadingData, setLoadingData] = useState(true);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        setLoadingData(true);

        const jurusanRes = await fetch("/api/jurusan");

        if (!jurusanRes.ok) {
          throw new Error("Gagal mengambil data jurusan.");
        }

        const jurusanData = await jurusanRes.json();

        setJurusanList(
          Array.isArray(jurusanData)
            ? jurusanData
            : jurusanData.data || []
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat mengambil data."
        );
      } finally {
        setLoadingData(false);
      }
    }

    fetchData();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!namaKelas.trim()) {
      setError("Nama kelas wajib diisi.");
      return;
    }

    if (!jurusan) {
      setError("Silakan pilih jurusan.");
      return;
    }

    if (!waliKelas) {
      setError("Silakan pilih wali kelas.");
      return;
    }

    if (!tahunAkademik.trim()) {
      setError("Tahun akademik wajib diisi.");
      return;
    }

    try {
      setLoadingSubmit(true);

      const response = await fetch("/api/kelas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          namaKelas: namaKelas.trim(),
          tingkat,
          jurusan,
          waliKelas,
          tahunAkademik: tahunAkademik.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menambahkan kelas.");
      }

      alert("Kelas berhasil ditambahkan!");
      router.push("/admin/kelas-siswa");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan kelas."
      );
    } finally {
      setLoadingSubmit(false);
    }
  }

  return (
    <main className="tambah-kelas-page">
      <div className="tambah-kelas-header">
        <div>
          <h1>Tambah Kelas</h1>
          <p>Tambahkan data kelas baru ke dalam sistem.</p>
        </div>

        <Link href="/admin/kelas-siswa" className="btn-kembali">
          Kembali
        </Link>
      </div>

      <section className="tambah-kelas-card">
        <form onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          {loadingData ? (
            <p className="loading-text">Memuat data jurusan...</p>
          ) : (
            <>
              <div className="form-group">
                <label htmlFor="namaKelas">Nama Kelas</label>
                <input
                  id="namaKelas"
                  type="text"
                  placeholder="Contoh: XI PPLG 1"
                  value={namaKelas}
                  onChange={(e) => setNamaKelas(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tingkat">Tingkat</label>
                <select
                  id="tingkat"
                  value={tingkat}
                  onChange={(e) => setTingkat(e.target.value)}
                  required
                >
                  <option value="X">Kelas X</option>
                  <option value="XI">Kelas XI</option>
                  <option value="XII">Kelas XII</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="jurusan">Jurusan</label>
                <select
                  id="jurusan"
                  value={jurusan}
                  onChange={(e) => setJurusan(e.target.value)}
                  required
                >
                  <option value="">-- Pilih Jurusan --</option>

                  {jurusanList.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.kodeJurusan} - {item.namaJurusan}
                    </option>
                  ))}
                </select>

                {jurusanList.length === 0 && (
                  <small className="form-hint">
                    Belum ada jurusan. Tambahkan jurusan terlebih dahulu.
                  </small>
                )}

                <Link
                  href="/admin/kelas-siswa/jurusan"
                  className="form-link"
                >
                  + Kelola Jurusan
                </Link>
              </div>

              <div className="form-group">
                <label htmlFor="waliKelas">Wali Kelas</label>
                <input
                  id="waliKelas"
                  value={waliKelas}
                  onChange={(e) => setWaliKelas(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="tahunAkademik">Tahun Akademik</label>
                <input
                  id="tahunAkademik"
                  type="text"
                  placeholder="Contoh: 2026/2027"
                  value={tahunAkademik}
                  onChange={(e) => setTahunAkademik(e.target.value)}
                  required
                />
              </div>

              <div className="form-actions">
                <Link
                  href="/admin/kelas-siswa"
                  className="btn-batal"
                >
                  Batal
                </Link>

                <button
                  type="submit"
                  className="btn-simpan"
                  disabled={
                    loadingSubmit ||
                    jurusanList.length === 0
                  }
                >
                  {loadingSubmit ? "Menyimpan..." : "Simpan Kelas"}
                </button>
              </div>
            </>
          )}
        </form>
      </section>
    </main>
  );
}
