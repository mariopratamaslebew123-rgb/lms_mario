"use client";

import { useEffect, useState, type FormEvent } from "react";

type Assessment = { id: string; title: string; subject: string; className: string; schedule: string; status: "Aktif" | "Koreksi" | "Terjadwal" | "Draft" };
const empty = { title: "", subject: "", className: "", schedule: "", status: "Draft" as Assessment["status"] };

export default function AssessmentKepala() {
  const [rows, setRows] = useState<Assessment[]>([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const response = await fetch("/api/assessment", { cache: "no-store" });
    const result = await response.json();
    if (response.ok && result.success) setRows(result.data);
  }
  useEffect(() => {
    let active = true;
    fetch("/api/assessment", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat assessment.");
        return result.data as Assessment[];
      })
      .then((items) => { if (active) setRows(items); })
      .catch((loadError: unknown) => { if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat assessment."); });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch(editId ? `/api/assessment/${editId}` : "/api/assessment", {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menyimpan assessment."); return; }
    setForm(empty); setEditId(""); await load();
  }

  async function remove(row: Assessment) {
    if (!window.confirm(`Hapus assessment ${row.title}?`)) return;
    const response = await fetch(`/api/assessment/${row.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok || !result.success) { setError(result.message || "Gagal menghapus assessment."); return; }
    await load();
  }

  return (
    <div className="kp-page">
      <div className="kp-heading"><div><h1>Monitoring Assessment</h1><p>Kelola assessment lintas mata pelajaran dan kelas.</p></div></div>
      <form className="kn-form" onSubmit={submit}>
        <input required placeholder="Judul assessment" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <input placeholder="Mata pelajaran" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
        <input placeholder="Kelas" value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} />
        <input placeholder="Jadwal" value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Assessment["status"] })}><option>Draft</option><option>Terjadwal</option><option>Aktif</option><option>Koreksi</option></select>
        <button type="submit" className="kp-primary">{editId ? "Perbarui" : "Tambah"}</button>
        {editId && <button type="button" className="kn-cancel" onClick={() => { setEditId(""); setForm(empty); }}>Batal</button>}
      </form>
      {error && <p className="kn-error" role="alert">{error}</p>}
      <div className="kp-table">
        <div className="kp-row head" style={{ gridTemplateColumns: "1.4fr 1fr 1fr 1fr .7fr .7fr" }}><span>Assessment</span><span>Mata Pelajaran</span><span>Kelas</span><span>Jadwal</span><span>Status</span><span>Aksi</span></div>
        {rows.length === 0 && <div className="kn-empty">Belum ada assessment.</div>}
        {rows.map((row) => (
          <div className="kp-row" style={{ gridTemplateColumns: "1.4fr 1fr 1fr 1fr .7fr .7fr" }} key={row.id}>
            <strong>{row.title}</strong><span>{row.subject}</span><span>{row.className}</span><span>{row.schedule}</span><span><b className="kp-status">{row.status}</b></span>
            <span className="kn-actions"><button type="button" onClick={() => { setEditId(row.id); setForm({ title: row.title, subject: row.subject, className: row.className, schedule: row.schedule, status: row.status }); }}>Edit</button><button type="button" onClick={() => remove(row)}>Hapus</button></span>
          </div>
        ))}
      </div>
      <style>{`.kn-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr)) .7fr auto auto;gap:8px;margin-bottom:12px}.kn-form input,.kn-form select{height:38px;border:1px solid #ddd1c9;border-radius:6px;padding:0 10px}.kn-cancel{height:38px;border:1px solid #ddd1c9;border-radius:6px;background:#fff}.kn-error,.kn-empty{padding:12px;color:#777}.kn-error{background:#fff3f1;color:#b3483d;border-radius:6px}.kn-empty{text-align:center}.kn-actions{display:flex;gap:5px}.kn-actions button{height:28px;border:1px solid #eaded6;border-radius:5px;background:#fff;font-size:9px}@media(max-width:900px){.kn-form{grid-template-columns:1fr 1fr}.kp-row{grid-template-columns:1fr 1fr!important}.kp-row>*:nth-child(n+3){display:none}}`}</style>
    </div>
  );
}
