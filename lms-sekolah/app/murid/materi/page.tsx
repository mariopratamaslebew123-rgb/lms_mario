"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Icon from "../icons";

type StudyStatus = "Belum Dipelajari" | "Sedang Dipelajari" | "Selesai";

type StudentMaterial = {
  id: string;
  title: string;
  subject: string;
  className: string;
  type: string;
  size: string;
  kind: string;
  savedId: string | null;
  status: StudyStatus;
  note: string;
};

export default function MuridMateri() {
  const [materials, setMaterials] = useState<StudentMaterial[]>([]);
  const [query, setQuery] = useState("");
  const [viewSaved, setViewSaved] = useState(false);
  const [editing, setEditing] = useState<StudentMaterial | null>(null);
  const [status, setStatus] = useState<StudyStatus>("Belum Dipelajari");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadMaterials() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/murid/materi", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat materi.");
      setMaterials(result.data || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat materi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/murid/materi", { cache: "no-store" })
      .then(async (response) => {
        const result: { success: boolean; message?: string; data?: StudentMaterial[] } = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat materi.");
        return result.data || [];
      })
      .then((items) => { if (active) setMaterials(items); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat materi.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return materials.filter((item) =>
      (!viewSaved || item.savedId) &&
      (!q || `${item.title} ${item.subject} ${item.className}`.toLowerCase().includes(q))
    );
  }, [materials, query, viewSaved]);

  async function saveMaterial(item: StudentMaterial) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/murid/materi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materialId: item.id }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menyimpan materi.");
      setNotice(result.message);
      await loadMaterials();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan materi.");
    } finally {
      setSaving(false);
    }
  }

  function openEdit(item: StudentMaterial) {
    setEditing(item);
    setStatus(item.status);
    setNote(item.note);
  }

  async function updateMaterial(event: FormEvent) {
    event.preventDefault();
    if (!editing?.savedId) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/murid/materi/${editing.savedId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memperbarui materi.");
      setEditing(null);
      setNotice(result.message);
      await loadMaterials();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal memperbarui materi.");
    } finally {
      setSaving(false);
    }
  }

  async function removeMaterial(item: StudentMaterial) {
    if (!item.savedId || !window.confirm(`Hapus "${item.title}" dari koleksi Anda?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/murid/materi/${item.savedId}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menghapus materi.");
      setNotice(result.message);
      await loadMaterials();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus materi.");
    }
  }

  return (
    <div className="mm-page">
      <h1>Katalog Materi Belajar</h1>
      <p>Jelajahi materi, simpan ke koleksi, ubah status belajar, dan catat ringkasan pribadi.</p>

      <div className="mm-filter">
        <label className="mm-search">
          <Icon name="search" size={14} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari materi atau mata pelajaran..." />
        </label>
        <button type="button" className={viewSaved ? "active" : ""} onClick={() => setViewSaved((value) => !value)}>
          {viewSaved ? "Tampilkan Semua" : "Materi Tersimpan"}
        </button>
      </div>

      {notice && <p className="mm-notice" role="status">{notice}</p>}
      {error && <p className="mm-error" role="alert">{error}</p>}
      {loading && <p className="mm-empty">Memuat materi...</p>}
      {!loading && filtered.length === 0 && <p className="mm-empty">{viewSaved ? "Belum ada materi tersimpan." : "Materi belum tersedia."}</p>}

      <section className="mm-grid">
        {filtered.map((item) => (
          <article key={item.id}>
            <div className="mm-art"><Icon name="book" size={20} /></div>
            <span>{item.subject}</span>
            <h2>{item.title}</h2>
            <small>{item.className} · {item.type} · {item.size}</small>
            {item.savedId && (
              <div className="mm-study"><b>{item.status}</b>{item.note && <p>{item.note}</p>}</div>
            )}
            <div className="mm-actions">
              {!item.savedId ? (
                <button type="button" onClick={() => saveMaterial(item)} disabled={saving}>Simpan Materi</button>
              ) : (
                <>
                  <button type="button" onClick={() => openEdit(item)}>Edit Status</button>
                  <button type="button" className="mm-delete" onClick={() => removeMaterial(item)}>Hapus</button>
                </>
              )}
            </div>
          </article>
        ))}
      </section>

      {editing && (
        <div className="mm-overlay" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setEditing(null);
        }}>
          <form className="mm-dialog" onSubmit={updateMaterial}>
            <h2>Edit Materi Tersimpan</h2>
            <p>{editing.title}</p>
            <label>Status
              <select value={status} onChange={(event) => setStatus(event.target.value as StudyStatus)}>
                <option>Belum Dipelajari</option>
                <option>Sedang Dipelajari</option>
                <option>Selesai</option>
              </select>
            </label>
            <label>Catatan Pribadi
              <textarea maxLength={5000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Catat poin penting..." />
            </label>
            <small>{note.length}/5000 karakter</small>
            <div className="mm-dialog-actions">
              <button type="button" className="mm-cancel" onClick={() => setEditing(null)} disabled={saving}>Batal</button>
              <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .mm-page{max-width:1180px}.mm-page>h1{margin:0;font-family:Georgia,serif;font-size:28px}.mm-page>p{margin:6px 0 20px;font-size:12px;color:#777}.mm-filter{min-height:68px;display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid #eaded6;border-radius:8px;background:#fff;margin-bottom:16px;padding:10px 12px}.mm-search{height:38px;display:flex;align-items:center;gap:7px;border:1px solid #ddd1cc;border-radius:6px;padding:0 10px}.mm-search input{width:280px;border:0;outline:0}.mm-filter button,.mm-actions button,.mm-dialog-actions button{height:36px;border:1px solid #ed7413;border-radius:18px;background:#fff;color:#ed7413;padding:0 14px;font-size:10px}.mm-filter button.active,.mm-actions button:first-child:not(.mm-delete),.mm-dialog-actions button[type="submit"]{background:#ed7413;color:#fff}.mm-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.mm-grid article{overflow:hidden;border:1px solid #eaded6;border-radius:8px;background:#fff}.mm-art{height:80px;display:grid;place-items:center;background:#fff1df;color:#ed7413}.mm-grid article>span{display:block;margin:14px 16px 6px;font-size:9px;text-transform:uppercase;color:#777}.mm-grid h2{margin:0 16px;font-family:Georgia,serif;font-size:16px}.mm-grid article>small{display:block;min-height:44px;margin:12px 16px 8px;font-size:11px;line-height:1.5;color:#777}.mm-study{margin:0 16px 12px;border-radius:6px;background:#f8f4ef;padding:8px}.mm-study b{font-size:10px;color:#2c8552}.mm-study p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin:5px 0 0;font-size:10px;color:#666}.mm-actions{display:flex;gap:7px;padding:0 16px 16px}.mm-actions button{flex:1}.mm-actions .mm-delete{border-color:#d8b8b2;background:#fff;color:#b3483d}.mm-notice,.mm-error,.mm-empty{margin:0 0 12px;padding:12px;border-radius:6px;font-size:11px}.mm-notice{background:#effaf3;color:#237a46}.mm-error{background:#fff3f1;color:#b3483d}.mm-empty{border:1px solid #eaded6;background:#fff;color:#777}.mm-overlay{position:fixed;z-index:60;inset:0;display:grid;place-items:center;background:rgba(23,36,58,.42);padding:16px}.mm-dialog{width:min(520px,100%);display:flex;flex-direction:column;gap:10px;border-radius:10px;background:#fff;padding:22px}.mm-dialog h2{margin:0;font-family:Georgia,serif}.mm-dialog p{margin:0;color:#666;font-size:12px}.mm-dialog label{display:flex;flex-direction:column;gap:6px;font-size:11px;font-weight:700}.mm-dialog select,.mm-dialog textarea{border:1px solid #ddd1cc;border-radius:6px;padding:10px}.mm-dialog textarea{min-height:140px;resize:vertical}.mm-dialog>small{align-self:flex-end;color:#777}.mm-dialog-actions{display:flex;justify-content:flex-end;gap:8px}.mm-dialog-actions .mm-cancel{border-color:#ddd1cc;color:#555}@media(max-width:800px){.mm-grid{grid-template-columns:1fr}.mm-filter{align-items:stretch;flex-direction:column}.mm-search input{width:100%}}
      `}</style>
    </div>
  );
}
