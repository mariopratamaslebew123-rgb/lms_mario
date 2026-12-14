"use client";

import { useEffect, useState, type FormEvent } from "react";

type Materi = { _id: string; title: string; subject: string; className: string; status: "Published" | "Draft" };
const empty = { title: "", subject: "", className: "", status: "Draft" as "Published" | "Draft" };

export default function MateriKepala() {
  const [rows, setRows] = useState<Materi[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState("");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/materi", { cache: "no-store" });
    const result = await response.json();
    if (response.ok && result.success) setRows(result.data);
  }
  useEffect(() => {
    let active = true;
    fetch("/api/materi", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat materi.");
        return result.data as Materi[];
      })
      .then((items) => { if (active) setRows(items); })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat materi."); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(editId ? `/api/materi/${editId}` : "/api/materi", {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menyimpan materi."); return; }
    setForm(empty); setEditId(""); await load();
  }

  async function remove(row: Materi) {
    if (!window.confirm(`Hapus materi ${row.title}?`)) return;
    const response = await fetch(`/api/materi/${row._id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menghapus materi."); return; }
    await load();
  }

  const filtered = rows.filter((row) => `${row.title} ${row.subject}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="kp-page">
      <div className="kp-heading"><div><h1>Monitoring Materi</h1><p>Kelola materi pembelajaran dan status publikasi.</p></div></div>
      <form className="kn-form" onSubmit={submit}>
        <input required placeholder="Judul materi" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input placeholder="Mata pelajaran" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <input placeholder="Nama kelas" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as "Published" | "Draft" })}><option>Draft</option><option>Published</option></select>
        <button type="submit" className="kp-primary">{editId ? "Perbarui" : "Tambah"}</button>
        {editId && <button type="button" className="kn-cancel" onClick={() => { setEditId(""); setForm(empty); }}>Batal</button>}
      </form>
      {error && <p className="kn-error" role="alert">{error}</p>}
      <div className="kp-filter"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari materi..." /></div>
      <div className="kp-table">
        <div className="kp-row head" style={{ gridTemplateColumns: "1.8fr 1fr 1fr .7fr .7fr" }}><span>Judul</span><span>Mata Pelajaran</span><span>Kelas</span><span>Status</span><span>Aksi</span></div>
        {filtered.length === 0 && <div className="kn-empty">Belum ada materi.</div>}
        {filtered.map((row) => (
          <div className="kp-row" style={{ gridTemplateColumns: "1.8fr 1fr 1fr .7fr .7fr" }} key={row._id}>
            <strong>{row.title}</strong><span>{row.subject}</span><span>{row.className}</span><span><b className={`kp-status ${row.status === "Draft" ? "draft" : ""}`}>{row.status}</b></span>
            <span className="kn-actions"><button type="button" onClick={() => { setEditId(row._id); setForm({ title: row.title, subject: row.subject, className: row.className, status: row.status }); }}>Edit</button><button type="button" onClick={() => remove(row)}>Hapus</button></span>
          </div>
        ))}
      </div>
      <style>{`.kn-form{display:grid;grid-template-columns:2fr 1fr 1fr .7fr auto auto;gap:8px;margin-bottom:12px}.kn-form input,.kn-form select{height:38px;border:1px solid #ddd1c9;border-radius:6px;padding:0 10px}.kn-cancel{height:38px;border:1px solid #ddd1c9;border-radius:6px;background:#fff}.kn-error,.kn-empty{padding:12px;color:#777}.kn-error{background:#fff3f1;color:#b3483d;border-radius:6px}.kn-empty{text-align:center}.kn-actions{display:flex;gap:5px}.kn-actions button{height:28px;border:1px solid #eaded6;border-radius:5px;background:#fff;font-size:9px}@media(max-width:900px){.kn-form{grid-template-columns:1fr 1fr}.kp-row{grid-template-columns:1fr 1fr!important}.kp-row>*:nth-child(n+3){display:none}}`}</style>
    </div>
  );
}
