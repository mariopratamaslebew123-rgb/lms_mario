"use client";

import { useEffect, useState } from "react";
import Icon from "../icons";
import "./tugas.css";

type Task = { _id: string; title: string; subject: string; className: string; deadline: string; description: string; progress: string; status: "Aktif" | "Selesai" };

export default function GuruTugasPage() {
  const [data, setData] = useState<Task[]>([]);
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState("");
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Sejarah Nasional");
  const [className, setClassName] = useState("XI IPS 1");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/guru/tugas", { cache: "no-store" });
    const json: { success: boolean; message?: string; data?: Task[] } = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || "Tugas gagal dimuat.");
    setData(json.data || []);
  }
  useEffect(() => {
    let active = true;
    fetch("/api/guru/tugas", { cache: "no-store" })
      .then(async (res) => {
        const json: { success: boolean; message?: string; data?: Task[] } = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Tugas gagal dimuat.");
        return json.data || [];
      })
      .then((items) => { if (active) setData(items); })
      .catch((error: unknown) => { if (active) setFormError(error instanceof Error ? error.message : "Tugas gagal dimuat."); });
    return () => { active = false; };
  }, []);

  function resetForm() {
    setEditId("");
    setTitle("");
    setSubject("Sejarah Nasional");
    setClassName("XI IPS 1");
    setDeadline("");
    setDescription("");
    setFormError("");
  }

  function edit(task: Task) { setEditId(task._id); setTitle(task.title); setSubject(task.subject); setClassName(task.className); setDeadline(task.deadline); setDescription(task.description); setFormError(""); }
  async function save() {
    if (!title.trim()) { setFormError("Judul tugas wajib diisi."); return; }
    if (!subject.trim()) { setFormError("Mata pelajaran wajib diisi."); return; }
    if (!className.trim()) { setFormError("Nama kelas wajib diisi."); return; }
    setSaving(true); setFormError("");
    try {
      const res = await fetch(editId ? `/api/guru/tugas/${editId}` : "/api/guru/tugas", { method: editId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: title.trim(), subject: subject.trim(), className: className.trim(), deadline, description }) });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Tugas gagal disimpan.");
      resetForm(); await load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Tugas gagal disimpan.");
    } finally { setSaving(false); }
  }
  async function remove(task: Task) {
    if (!window.confirm(`Hapus tugas ${task.title}?`)) return;
    try { const res = await fetch(`/api/guru/tugas/${task._id}`, { method: "DELETE" }); const json = await res.json(); if (!res.ok || !json.success) throw new Error(json.message || "Tugas gagal dihapus."); await load(); }
    catch (error) { setFormError(error instanceof Error ? error.message : "Tugas gagal dihapus."); }
  }

  return <div className="gt-page"><div className="gt-heading"><div><h1>Manajemen Tugas</h1><p>Buat dan pantau penugasan untuk kelas Anda.</p></div></div><div className="gt-layout">
    <aside className="gt-create"><h2><Icon name="plus" size={16} /> {editId ? "Edit Tugas" : "Buat Tugas Baru"}</h2><label>Judul Tugas<input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Masukkan judul tugas"/></label><div className="gt-fields"><label>Mata Pelajaran<input value={subject} onChange={(e)=>setSubject(e.target.value)} placeholder="Nama mata pelajaran"/></label><label>Kelas<input value={className} onChange={(e)=>setClassName(e.target.value)} placeholder="Nama kelas"/></label></div><label>Batas Waktu (Deadline)<input type="datetime-local" value={deadline} onChange={(e)=>setDeadline(e.target.value)}/></label><label>Deskripsi Singkat<textarea value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Instruksi pengerjaan..."/></label>{formError&&<p role="alert" className="gt-error">{formError}</p>}<button type="button" className="gt-submit" onClick={save} disabled={saving}>{saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Terbitkan Tugas"}</button>{editId&&<button type="button" className="gt-cancel" onClick={resetForm}>Batal Edit</button>}</aside>
    <section className="gt-monitor"><header><h2><Icon name="monitor" size={19}/> Monitoring Tugas</h2><label><Icon name="search" size={16}/><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Cari tugas..."/></label></header><div className="gt-table"><div className="gt-row gt-head"><span>Judul Tugas</span><span>Kelas</span><span>Batas Waktu</span><span>Progress</span><span>Status</span><span>Aksi</span></div>{data.filter(t=>t.title.toLowerCase().includes(search.toLowerCase())).map(task=><div className="gt-row" key={task._id}><strong>{task.title}</strong><span>{task.className}</span><span>{task.deadline || "-"}</span><b className="progress">{task.progress}</b><span><b className={`gt-status ${task.status.toLowerCase()}`}>{task.status}</b></span><span><button type="button" className="gt-action" onClick={()=>edit(task)}>Edit</button><button type="button" className="gt-action" onClick={()=>remove(task)}>Hapus</button></span></div>)}</div></section>
  </div></div>;
}
