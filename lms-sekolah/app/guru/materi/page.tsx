"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "../icons";
import "./materi.css";

type Material = { _id: string; title: string; subject: string; className: string; date?: string; status: "Published" | "Draft"; type: string; size: string; kind: string };

export default function GuruMateriPage() {
  const [data, setData] = useState<Material[]>([]);
  const [subject, setSubject] = useState("Semua Mata Pelajaran");
  const [className, setClassName] = useState("Semua Kelas");
  const [editId, setEditId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<"Published" | "Draft">("Draft");
  const [formSubject, setFormSubject] = useState("Matematika Lanjut");
  const [formClass, setFormClass] = useState("Kelas 12 IPA 1");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/guru/materi", { cache: "no-store" });
    const json: { success: boolean; message?: string; data?: Material[] } = await res.json();
    if (!res.ok || !json.success) throw new Error(json.message || "Materi gagal dimuat.");
    setData(json.data || []);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/guru/materi", { cache: "no-store" })
      .then(async (res) => {
        const json: { success: boolean; message?: string; data?: Material[] } = await res.json();
        if (!res.ok || !json.success) throw new Error(json.message || "Materi gagal dimuat.");
        return json.data || [];
      })
      .then((items) => { if (active) setData(items); })
      .catch((error: unknown) => { if (active) setFormError(error instanceof Error ? error.message : "Materi gagal dimuat."); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const subjectQuery = subject.trim().toLowerCase();
    const classQuery = className.trim().toLowerCase();
    const showAllSubjects = !subjectQuery || subjectQuery === "semua mata pelajaran";
    const showAllClasses = !classQuery || classQuery === "semua kelas";

    return data.filter((item) =>
      (showAllSubjects || item.subject.toLowerCase().includes(subjectQuery)) &&
      (showAllClasses || item.className.toLowerCase().includes(classQuery))
    );
  }, [data, subject, className]);

  function edit(item: Material) {
    setEditId(item._id);
    setFormOpen(true);
    setTitle(item.title);
    setStatus(item.status);
    setFormSubject(item.subject);
    setFormClass(item.className);
    setFormError("");
  }

  function resetForm() {
    setEditId("");
    setTitle("");
    setStatus("Draft");
    setFormSubject("Matematika Lanjut");
    setFormClass("Kelas 12 IPA 1");
    setFormError("");
  }

  async function save() {
    if (!title.trim()) {
      setFormError("Judul materi wajib diisi.");
      return;
    }
    if (!formSubject.trim()) {
      setFormError("Mata pelajaran wajib diisi.");
      return;
    }
    if (!formClass.trim()) {
      setFormError("Nama kelas wajib diisi.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const res = await fetch(editId ? `/api/guru/materi/${editId}` : "/api/guru/materi", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), subject: formSubject.trim(), className: formClass.trim(), status }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Materi gagal disimpan.");
      resetForm();
      setFormOpen(false);
      await load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Materi gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Material) {
    if (!window.confirm(`Hapus materi ${item.title}?`)) return;
    try {
      const res = await fetch(`/api/guru/materi/${item._id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Materi gagal dihapus.");
      await load();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Materi gagal dihapus.");
    }
  }

  return (
    <div className="gm-page">
      <div className="gm-heading"><div><h1>Manajemen Materi</h1><p>Kelola dan unggah materi pembelajaran untuk kelas Anda.</p></div><button type="button" className="gm-primary" onClick={() => { resetForm(); setFormOpen(true); }}><Icon name="plus" size={16} /> Tambah Materi Baru</button></div>
      {formOpen ? (
        <div className="gm-filter">
          <strong>{editId ? "Edit Materi" : "Materi Baru"}</strong>
          <div className="gm-filter-row">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul materi" />
            <input value={formSubject} onChange={(e) => setFormSubject(e.target.value)} placeholder="Nama mata pelajaran" />
            <input value={formClass} onChange={(e) => setFormClass(e.target.value)} placeholder="Nama kelas" />
            <select value={status} onChange={(e) => setStatus(e.target.value as "Published" | "Draft")}><option>Draft</option><option>Published</option></select>
            <button type="button" className="gm-filter-btn" onClick={save} disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
            <button type="button" className="gm-filter-btn" onClick={() => { resetForm(); setFormOpen(false); }}>Batal</button>
          </div>
          {formError && <p role="alert">{formError}</p>}
        </div>
      ) : null}
      {formError && !formOpen && <p role="alert">{formError}</p>}
      <section className="gm-filter"><strong>Mata Pelajaran &amp; Kelas</strong><div className="gm-filter-row"><label><input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Semua Mata Pelajaran" /></label><label><input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="Semua Kelas" /></label></div></section>
      <section className="gm-table-card"><div className="gm-table"><div className="gm-tr gm-thead"><span>Judul Materi</span><span>Mata Pelajaran</span><span>Kelas</span><span>Tgl. Unggah</span><span>Status</span><span>Aksi</span></div>
        {filtered.map((item) => <div className="gm-tr" key={item._id}><div className="gm-title"><span className={`gm-file ${item.kind}`}><Icon name="file" size={18} /></span><div><strong>{item.title}</strong><small>{item.type} • {item.size}</small></div></div><span>{item.subject}</span><span>{item.className}</span><span>{item.date ? new Date(item.date).toLocaleDateString("id-ID") : "-"}</span><span><b className={`gm-status ${item.status.toLowerCase()}`}>{item.status}</b></span><div className="gm-actions"><button type="button" onClick={() => edit(item)} aria-label={`Edit ${item.title}`}><Icon name="edit" size={16} /></button><button type="button" onClick={() => remove(item)} aria-label={`Hapus ${item.title}`}><Icon name="trash" size={16} /></button></div></div>)}
        {filtered.length === 0 && <p style={{ textAlign: "center", padding: 24 }}>Belum ada materi.</p>}
      </div></section>
    </div>
  );
}
