
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import "./jurusan.css";

type JurusanData = {
  id: string;
  namaJurusan: string;
  kodeJurusan: string;
  deskripsi: string;
};

export default function JurusanPage() {
  const [data, setData] = useState<JurusanData[]>([]);
  const [namaJurusan, setNamaJurusan] = useState("");
  const [kodeJurusan, setKodeJurusan] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchJurusan() {
    try {
      const res = await fetch("/api/jurusan", {
        cache: "no-store",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message);
      }

      setData(result.data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat jurusan"
      );
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/jurusan", { cache: "no-store" })
      .then(async (res) => {
        const result = await res.json();
        if (!res.ok || !result.success) {
          throw new Error(result.message || "Gagal memuat jurusan");
        }
        return result.data as JurusanData[];
      })
      .then((items) => {
        if (active) setData(items || []);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Gagal memuat jurusan");
      });

    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setNamaJurusan("");
    setKodeJurusan("");
    setDeskripsi("");
    setEditId(null);
    setError("");
  }

  function handleEdit(item: JurusanData) {
    setEditId(item.id);
    setNamaJurusan(item.namaJurusan);
    setKodeJurusan(item.kodeJurusan);
    setDeskripsi(item.deskripsi);
    setError("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const url = editId
        ? `/api/jurusan/${editId}`
        : "/api/jurusan";

      const res = await fetch(url, {
        method: editId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          namaJurusan,
          kodeJurusan,
          deskripsi,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message || "Gagal menyimpan jurusan");
      }

      alert(result.message);

      resetForm();
      await fetchJurusan();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan"
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(item: JurusanData) {
    if (!window.confirm(`Hapus jurusan ${item.namaJurusan}?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/jurusan/${item.id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.message);
      }

      alert(result.message);
      await fetchJurusan();
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Gagal menghapus jurusan"
      );
    }
  }

  return (
    <div className="jur-page">
      <div className="jur-head">
        <div>
          <h1>Manajemen Jurusan</h1>
          <p>Kelola program keahlian sekolah.</p>
        </div>

        <Link
          href="/admin/kelas-siswa"
          className="jur-back"
        >
          ← Kembali ke Kelas
        </Link>
      </div>

      <section className="jur-card">
        <h2>{editId ? "Edit Jurusan" : "Tambah Jurusan Baru"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="jur-grid">
            <div className="jur-group">
              <label>Nama Jurusan *</label>
              <input
                value={namaJurusan}
                onChange={(e) => setNamaJurusan(e.target.value)}
                placeholder="Contoh: Pengembangan Perangkat Lunak dan Gim"
                required
              />
            </div>

            <div className="jur-group">
              <label>Kode Jurusan *</label>
              <input
                value={kodeJurusan}
                onChange={(e) => setKodeJurusan(e.target.value)}
                placeholder="Contoh: PPLG"
                required
              />
            </div>

            <div className="jur-group full">
              <label>Deskripsi</label>
              <textarea
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Deskripsi program keahlian..."
                rows={3}
              />
            </div>
          </div>

          {error && <p className="jur-error">{error}</p>}

          <div className="jur-actions">
            {editId && (
              <button
                type="button"
                className="jur-cancel"
                onClick={resetForm}
              >
                Batal Edit
              </button>
            )}

            <button
              type="submit"
              className="jur-submit"
              disabled={loading}
            >
              {loading
                ? "Menyimpan..."
                : editId
                  ? "Simpan Perubahan"
                  : "Tambah Jurusan"}
            </button>
          </div>
        </form>
      </section>

      <section className="jur-card">
        <div className="jur-table-head">
          <h2>Daftar Jurusan</h2>
          <span>{data.length} Jurusan</span>
        </div>

        <div className="jur-table-wrap">
          <table className="jur-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Kode</th>
                <th>Nama Jurusan</th>
                <th>Deskripsi</th>
                <th>Aksi</th>
              </tr>
            </thead>

            <tbody>
              {data.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>
                    <strong>{item.kodeJurusan}</strong>
                  </td>
                  <td>{item.namaJurusan}</td>
                  <td>{item.deskripsi || "-"}</td>
                  <td>
                    <div className="jur-row-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="jur-edit"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="jur-delete"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {data.length === 0 && (
                <tr>
                  <td colSpan={5} className="jur-empty">
                    Belum ada data jurusan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
