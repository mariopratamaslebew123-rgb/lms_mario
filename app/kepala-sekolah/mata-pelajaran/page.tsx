"use client";

import { useEffect, useState, type FormEvent } from "react";

type Mapel = {
  id: string;
  code: string;
  name: string;
  teacherName: string;
  className: string;
  academicYear: string;
  status: "Aktif" | "Draft";
};

const empty = { code: "", name: "", teacherName: "", className: "", academicYear: "2026/2027", status: "Aktif" as "Aktif" | "Draft" };

export default function MapelKepala() {
  const [rows, setRows] = useState<Mapel[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/kepala-sekolah/mata-pelajaran", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat mata pelajaran.");
      setRows(result.data);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/kepala-sekolah/mata-pelajaran", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat mata pelajaran.");
        return result.data as Mapel[];
      })
      .then((items) => { if (active) setRows(items); })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat data."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch(editId ? `/api/kepala-sekolah/mata-pelajaran/${editId}` : "/api/kepala-sekolah/mata-pelajaran", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menyimpan.");
      setForm(empty);
      setEditId("");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan.");
    }
  }

  async function remove(row: Mapel) {
    if (!window.confirm(`Hapus mata pelajaran ${row.name}?`)) return;
    const response = await fetch(`/api/kepala-sekolah/mata-pelajaran/${row.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menghapus."); return; }
    await load();
  }

  function edit(row: Mapel) {
    setEditId(row.id);
    setForm({ code: row.code, name: row.name, teacherName: row.teacherName, className: row.className, academicYear: row.academicYear, status: row.status });
  }

  const filtered = rows.filter((row) => `${row.code} ${row.name} ${row.teacherName}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="kp-page">
      <div className="kp-heading"><div><h1>Mata Pelajaran</h1><p>Kelola mata pelajaran, guru pengampu, kelas, dan status.</p></div></div>
      <form className="kp-crud-form" onSubmit={submit}>
        <input required placeholder="Kode mata pelajaran" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
        <input required placeholder="Nama mata pelajaran" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Guru pengampu" value={form.teacherName} onChange={(e) => setForm({ ...form, teacherName: e.target.value })} />
        <input placeholder="Kelas" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} />
        <input placeholder="Tahun akademik" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "Aktif" | "Draft" })}><option>Aktif</option><option>Draft</option></select>
        <button type="submit" className="kp-primary">{editId ? "Simpan Perubahan" : "Tambah"}</button>
        {editId && <button type="button" className="kp-crud-cancel" onClick={() => { setEditId(""); setForm(empty); }}>Batal</button>}
      </form>
      {error && <p className="kp-crud-error" role="alert">{error}</p>}
      <div className="kp-filter"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari mata pelajaran..." /></div>
      <div className="kp-table">
        <div className="kp-row head"><span>Kode</span><span>Mata Pelajaran</span><span>Guru</span><span>Kelas</span><span>Status</span><span>Aksi</span></div>
        {loading && <div className="kp-crud-empty">Memuat data...</div>}
        {!loading && filtered.length === 0 && <div className="kp-crud-empty">Belum ada mata pelajaran.</div>}
        {filtered.map((row) => (
          <div className="kp-row" key={row.id}><strong>{row.code}</strong><span>{row.name}</span><span>{row.teacherName}</span><span>{row.className}</span><span><b className={`kp-status ${row.status === "Draft" ? "draft" : ""}`}>{row.status}</b></span><span className="kp-crud-actions"><button type="button" onClick={() => edit(row)}>Edit</button><button type="button" onClick={() => remove(row)}>Hapus</button></span></div>
        ))}
      </div>
      <style>{`.kp-crud-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr)) auto auto;gap:8px;margin-bottom:12px}.kp-crud-form input,.kp-crud-form select{height:38px;border:1px solid #ddd1c9;border-radius:6px;padding:0 10px}.kp-crud-cancel{height:38px;border:1px solid #ddd1c9;border-radius:6px;background:#fff}.kp-crud-error{border-radius:6px;background:#fff3f1;color:#b3483d;padding:10px;font-size:11px}.kp-crud-empty{padding:28px;text-align:center;color:#777}.kp-crud-actions{display:flex;gap:5px}.kp-crud-actions button{height:28px;border:1px solid #eaded6;border-radius:5px;background:#fff;font-size:9px}@media(max-width:900px){.kp-crud-form{grid-template-columns:1fr 1fr}.kp-row{grid-template-columns:1fr 1.4fr 1fr .8fr}.kp-row>*:nth-child(3),.kp-row>*:nth-child(4){display:none}}`}</style>
    </div>
  );
}
