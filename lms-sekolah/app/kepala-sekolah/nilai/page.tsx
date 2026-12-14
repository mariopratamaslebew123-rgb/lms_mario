"use client";

import { useEffect, useState, type FormEvent } from "react";

type Nilai = { id: string; name: string; nim: string; subject: string; className: string; assessment: number; task: number; final: number; status: "Lulus" | "Remedial" };
const empty = { name: "", nim: "", subject: "", className: "", assessment: 0, task: 0, final: 0, status: "Remedial" as "Lulus" | "Remedial" };

export default function NilaiKepala() {
  const [rows, setRows] = useState<Nilai[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/kepala-sekolah/nilai", { cache: "no-store" });
    const result = await response.json();
    if (response.ok && result.success) setRows(result.data);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/kepala-sekolah/nilai", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat nilai.");
        return result.data as Nilai[];
      })
      .then((items) => { if (active) setRows(items); })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat nilai."); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(editId ? `/api/kepala-sekolah/nilai/${editId}` : "/api/kepala-sekolah/nilai", {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menyimpan nilai."); return; }
    setForm(empty);
    setEditId("");
    await load();
  }

  async function remove(row: Nilai) {
    if (!window.confirm(`Hapus nilai ${row.name}?`)) return;
    const response = await fetch(`/api/kepala-sekolah/nilai/${row.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menghapus nilai."); return; }
    await load();
  }

  function edit(row: Nilai) {
    setEditId(row.id);
    setForm({ name: row.name, nim: row.nim, subject: row.subject, className: row.className, assessment: row.assessment, task: row.task, final: row.final, status: row.status });
  }

  const filtered = rows.filter((row) => `${row.name} ${row.nim} ${row.subject}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="kp-page">
      <div className="kp-heading"><div><h1>Pusat Pemantauan Nilai</h1><p>Kelola data nilai siswa berdasarkan mata pelajaran.</p></div></div>
      <form className="kn-form" onSubmit={submit}>
        <input required placeholder="Nama siswa" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required placeholder="NIS/NIM" value={form.nim} onChange={(e) => setForm({ ...form, nim: e.target.value })} />
        <input required placeholder="Mata pelajaran" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <input placeholder="Kelas" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} />
        <input type="number" min="0" max="100" placeholder="Assessment" value={form.assessment} onChange={(e) => setForm({ ...form, assessment: Number(e.target.value) })} />
        <input type="number" min="0" max="100" placeholder="Tugas" value={form.task} onChange={(e) => setForm({ ...form, task: Number(e.target.value) })} />
        <input type="number" min="0" max="100" placeholder="Nilai akhir" value={form.final} onChange={(e) => setForm({ ...form, final: Number(e.target.value) })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "Lulus" | "Remedial" })}><option>Lulus</option><option>Remedial</option></select>
        <button type="submit" className="kp-primary">{editId ? "Perbarui" : "Tambah"}</button>
        {editId && <button type="button" className="kn-cancel" onClick={() => { setEditId(""); setForm(empty); }}>Batal</button>}
      </form>
      {error && <p className="kn-error" role="alert">{error}</p>}
      <div className="kp-filter"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama, NIS, atau mata pelajaran..." /></div>
      <div className="kp-table">
        <div className="kp-row head" style={{ gridTemplateColumns: "1fr 1fr 1fr .7fr .7fr .7fr .7fr" }}><span>Siswa</span><span>Mata Pelajaran</span><span>Kelas</span><span>Tugas</span><span>Assessment</span><span>Final</span><span>Aksi</span></div>
        {filtered.length === 0 && <div className="kn-empty">Belum ada data nilai.</div>}
        {filtered.map((row) => (
          <div className="kp-row" style={{ gridTemplateColumns: "1fr 1fr 1fr .7fr .7fr .7fr .7fr" }} key={row.id}>
            <strong>{row.name}<br /><small>{row.nim}</small></strong><span>{row.subject}</span><span>{row.className || "-"}</span><span>{row.task}</span><span>{row.assessment}</span><span>{row.final}</span>
            <span className="kn-actions"><button type="button" onClick={() => edit(row)}>Edit</button><button type="button" onClick={() => remove(row)}>Hapus</button></span>
          </div>
        ))}
      </div>
      <style>{`.kn-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px}.kn-form input,.kn-form select{height:38px;border:1px solid #ddd1c9;border-radius:6px;padding:0 10px}.kn-cancel{height:38px;border:1px solid #ddd1c9;border-radius:6px;background:#fff}.kn-error,.kn-empty{padding:12px;color:#777}.kn-error{background:#fff3f1;color:#b3483d;border-radius:6px}.kn-empty{text-align:center}.kn-actions{display:flex;gap:5px}.kn-actions button{height:28px;border:1px solid #eaded6;border-radius:5px;background:#fff;font-size:9px}@media(max-width:900px){.kn-form{grid-template-columns:1fr 1fr}.kp-row{grid-template-columns:1fr 1fr!important}.kp-row>*:nth-child(n+3){display:none}}`}</style>
    </div>
  );
}
