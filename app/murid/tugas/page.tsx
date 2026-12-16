"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Icon from "../icons";

type Submission = { _id: string; content: string; updatedAt: string };
type StudentTask = {
  _id: string;
  title: string;
  subject: string;
  className: string;
  deadline: string;
  description: string;
  submission: Submission | null;
};

export default function MuridTugas() {
  const [tasks, setTasks] = useState<StudentTask[]>([]);
  const [search, setSearch] = useState("");
  const [editingTask, setEditingTask] = useState<StudentTask | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTasks = useCallback(async () => {
    try {
      const response = await fetch("/api/murid/tugas", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal memuat tugas.");
      }
      setTasks(result.data);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat tugas.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/murid/tugas", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal memuat tugas.");
        }
        return result.data as StudentTask[];
      })
      .then((data) => {
        if (!active) return;
        setTasks(data);
        setError("");
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        setError(loadError instanceof Error ? loadError.message : "Gagal memuat tugas.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredTasks = useMemo(
    () => tasks.filter((task) =>
      `${task.title} ${task.subject}`.toLowerCase().includes(search.trim().toLowerCase())
    ),
    [tasks, search]
  );

  function openSubmission(task: StudentTask) {
    setEditingTask(task);
    setContent(task.submission?.content ?? "");
    setError("");
    setNotice("");
  }

  async function saveSubmission(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingTask || !content.trim()) {
      setError("Isi pengumpulan wajib diisi.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const submissionId = editingTask.submission?._id;
      const response = await fetch(
        submissionId ? `/api/murid/pengumpulan/${submissionId}` : "/api/murid/pengumpulan",
        {
          method: submissionId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ taskId: editingTask._id, content: content.trim() }),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Pengumpulan gagal disimpan.");
      }
      setEditingTask(null);
      setContent("");
      setNotice(result.message || "Pengumpulan berhasil disimpan.");
      setLoading(true);
      await loadTasks();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Pengumpulan gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteSubmission(task: StudentTask) {
    if (!task.submission || !window.confirm(`Hapus pengumpulan untuk "${task.title}"?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/murid/pengumpulan/${task.submission._id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Pengumpulan gagal dihapus.");
      }
      setNotice(result.message || "Pengumpulan berhasil dihapus.");
      setLoading(true);
      await loadTasks();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Pengumpulan gagal dihapus.");
    }
  }

  return (
    <div className="mt-page">
      <h1>Tugas &amp; Proyek</h1>
      <p>Pantau tugas kelas dan kelola pengumpulan Anda.</p>
      <section className="mt-card">
        <header>
          <h2>Tugas Kelas</h2>
          <label>
            <Icon name="search" size={14} />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari tugas..." />
          </label>
        </header>
        {notice && <p className="mt-notice" role="status">{notice}</p>}
        {error && <p className="mt-error" role="alert">{error}</p>}
        {loading && <p className="mt-empty" role="status">Memuat tugas...</p>}
        {!loading && filteredTasks.length === 0 && (
          <p className="mt-empty">{tasks.length ? "Tidak ada tugas yang cocok dengan pencarian." : "Belum ada tugas untuk kelas Anda."}</p>
        )}
        {!loading && filteredTasks.map((task) => (
          <article className="mt-task" key={task._id}>
            <div className={`mt-state ${task.submission ? "submitted" : ""}`} aria-hidden="true" />
            <div className="mt-detail">
              <h3>{task.title}</h3>
              <p>{task.subject} · {task.className}</p>
              {task.description && <small>{task.description}</small>}
              <small><Icon name="clock" size={12} /> Tenggat: {task.deadline || "Belum ditentukan"}</small>
              {task.submission && <small className="mt-submitted">Terakhir diperbarui: {new Date(task.submission.updatedAt).toLocaleString("id-ID")}</small>}
            </div>
            <b className={task.submission ? "mt-submitted" : "mt-pending"}>
              {task.submission ? "Sudah Dikumpulkan" : "Belum Dikumpulkan"}
            </b>
            <div className="mt-actions">
              <button type="button" onClick={() => openSubmission(task)}>
                {task.submission ? "Edit" : "Kumpulkan"}
              </button>
              {task.submission && (
                <button type="button" className="mt-delete" onClick={() => deleteSubmission(task)}>
                  Hapus
                </button>
              )}
            </div>
          </article>
        ))}
      </section>

      {editingTask && (
        <div className="mt-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !saving) setEditingTask(null);
        }}>
          <form className="mt-dialog" onSubmit={saveSubmission} aria-labelledby="mt-dialog-title">
            <h2 id="mt-dialog-title">{editingTask.submission ? "Edit Pengumpulan" : "Kumpulkan Tugas"}</h2>
            <p>{editingTask.title}</p>
            <label htmlFor="mt-content">Jawaban / tautan pengumpulan</label>
            <textarea
              id="mt-content"
              maxLength={10000}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Tuliskan jawaban atau tautan file tugas Anda..."
              required
            />
            <small>{content.length}/10000 karakter</small>
            {error && <p className="mt-error" role="alert">{error}</p>}
            <div className="mt-dialog-actions">
              <button type="button" className="mt-cancel" disabled={saving} onClick={() => setEditingTask(null)}>Batal</button>
              <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Pengumpulan"}</button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .mt-page{max-width:1180px}.mt-page>h1{margin:0;font-family:Georgia,serif;font-size:28px}.mt-page>p{margin:6px 0 18px;font-size:12px;color:#777}.mt-card{border:1px solid #eaded6;border-radius:8px;background:#fff;overflow:hidden}.mt-card header{height:64px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eaded6;padding:0 18px}.mt-card h2{margin:0;font-size:14px}.mt-card header label{display:flex;align-items:center;gap:7px;width:220px;height:36px;border:1px solid #ddd1cc;border-radius:6px;padding:0 9px}.mt-card header input{width:100%;border:0;outline:0;font-size:11px}.mt-task{display:grid;grid-template-columns:24px minmax(0,2fr) 1fr auto;align-items:center;gap:14px;min-height:84px;border-bottom:1px solid #eee5e0;padding:12px 18px}.mt-state{width:16px;height:16px;border:1.5px solid #ed7413;border-radius:50%}.mt-state.submitted{background:#ed7413;box-shadow:inset 0 0 0 4px #fff}.mt-detail h3{margin:0;font-size:12px}.mt-detail p{margin:3px 0;font-size:10px;color:#555}.mt-detail small{display:flex;align-items:center;gap:4px;margin-top:4px;font-size:9px;color:#777}.mt-submitted{color:#2c8552!important}.mt-pending{font-size:10px;color:#c47a1a}.mt-actions{display:flex;gap:6px}.mt-actions button,.mt-dialog-actions button{height:32px;border:1px solid #ed7413;border-radius:5px;background:#ed7413;padding:0 12px;color:#fff;font-size:10px;cursor:pointer}.mt-actions .mt-delete{border-color:#d8b8b2;background:#fff;color:#b3483d}.mt-empty,.mt-notice,.mt-error{margin:0;padding:16px 18px;font-size:11px}.mt-empty{color:#777}.mt-notice{color:#237a46;background:#f0faf3}.mt-error{color:#b3483d;background:#fff3f1}.mt-overlay{position:fixed;z-index:60;inset:0;display:grid;place-items:center;background:rgba(23,36,58,.42);padding:16px}.mt-dialog{width:min(520px,100%);display:flex;flex-direction:column;gap:10px;border-radius:10px;background:#fff;padding:22px;box-shadow:0 12px 40px rgba(0,0,0,.18)}.mt-dialog h2{margin:0;font-family:Georgia,serif;font-size:20px}.mt-dialog>p{margin:0;color:#666;font-size:12px}.mt-dialog label{font-size:11px;font-weight:700}.mt-dialog textarea{min-height:150px;resize:vertical;border:1px solid #ddd1cc;border-radius:6px;padding:10px;font:inherit;font-size:12px}.mt-dialog>small{align-self:flex-end;color:#777;font-size:10px}.mt-dialog-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}.mt-dialog-actions .mt-cancel{border-color:#ddd1cc;background:#fff;color:#555}.mt-dialog-actions button:disabled,.mt-actions button:disabled{opacity:.6;cursor:wait}@media(max-width:700px){.mt-card header{padding:0 12px}.mt-task{grid-template-columns:22px 1fr;gap:8px;padding:14px 12px}.mt-task>b,.mt-actions{grid-column:2}.mt-actions{justify-self:start}.mt-card header label{width:170px}}
      `}</style>
    </div>
  );
}
