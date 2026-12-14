"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Icon from "../icons";
import "./assessment.css";

type AssessmentStatus = "Aktif" | "Koreksi" | "Terjadwal" | "Draft";

type Assessment = {
  id: string;
  title: string;
  detail: string;
  subject: string;
  className: string;
  schedule: string;
  participant: string;
  status: AssessmentStatus;
};

const EMPTY_FORM = {
  title: "",
  detail: "",
  subject: "",
  className: "",
  schedule: "",
  participant: "",
  status: "Draft" as AssessmentStatus,
};

const PAGE_SIZE = 5;

export default function AssessmentPage() {
  const [data, setData] = useState<Assessment[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<"Semua" | AssessmentStatus>("Semua");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadAssessment() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/assessment", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat assessment.");
      setData(result.data || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat assessment.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/assessment", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat assessment.");
        return result.data as Assessment[];
      })
      .then((items) => {
        if (active) setData(items || []);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat assessment.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    return data.filter((item) =>
      (status === "Semua" || item.status === status) &&
      (!query || `${item.title} ${item.subject} ${item.className}`.toLowerCase().includes(query))
    );
  }, [data, keyword, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        editId ? `/api/assessment/${editId}` : "/api/assessment",
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menyimpan assessment.");
      setNotice(result.message || "Assessment berhasil disimpan.");
      setForm(EMPTY_FORM);
      setEditId("");
      setPage(1);
      await loadAssessment();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan assessment.");
    } finally {
      setSaving(false);
    }
  }

  function edit(item: Assessment) {
    setEditId(item.id);
    setForm({
      title: item.title,
      detail: item.detail || "",
      subject: item.subject,
      className: item.className,
      schedule: item.schedule,
      participant: item.participant,
      status: item.status,
    });
    document.getElementById("assessment-form")?.scrollIntoView({ behavior: "smooth" });
  }

  async function remove(item: Assessment) {
    if (!window.confirm(`Hapus assessment "${item.title}"?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/assessment/${item.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menghapus assessment.");
      setNotice(result.message || "Assessment berhasil dihapus.");
      await loadAssessment();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus assessment.");
    }
  }

  function handleExport() {
    const header = ["Judul", "Detail", "Mata Pelajaran", "Kelas", "Jadwal", "Peserta", "Status"];
    const rowsToExport = filtered.map((item) => [
      item.title,
      item.detail,
      item.subject,
      item.className,
      item.schedule,
      item.participant,
      item.status,
    ]);
    const csv = [header, ...rowsToExport]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "assessment.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="as-page">
      <div className="as-heading">
        <div>
          <h1>Manajemen Assessment</h1>
          <p>Tambah, ubah, cari, hapus, dan ekspor data assessment.</p>
        </div>
        <button type="button" className="as-btn-primary" onClick={() => document.getElementById("assessment-form")?.scrollIntoView({ behavior: "smooth" })}>
          <Icon name="plus" size={16} />
          Assessment Baru
        </button>
      </div>

      <form id="assessment-form" className="assessment-form" onSubmit={submit}>
        <h2>{editId ? "Edit Assessment" : "Tambah Assessment"}</h2>
        <div className="assessment-form-grid">
          <label>Judul<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Judul assessment" /></label>
          <label>Mata Pelajaran<input required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Contoh: Matematika" /></label>
          <label>Kelas<input required value={form.className} onChange={(e) => setForm({ ...form, className: e.target.value })} placeholder="Contoh: XII IPA 1" /></label>
          <label>Jadwal<input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} placeholder="Contoh: 10 Des 2026, 08:00" /></label>
          <label>Peserta<input value={form.participant} onChange={(e) => setForm({ ...form, participant: e.target.value })} placeholder="Contoh: 35 siswa" /></label>
          <label>Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AssessmentStatus })}>
              <option value="Draft">Draft</option>
              <option value="Terjadwal">Terjadwal</option>
              <option value="Aktif">Aktif</option>
              <option value="Koreksi">Koreksi</option>
            </select>
          </label>
          <label className="assessment-detail">Detail<textarea value={form.detail} onChange={(e) => setForm({ ...form, detail: e.target.value })} placeholder="Deskripsi assessment" /></label>
        </div>
        {error && <p className="assessment-error" role="alert">{error}</p>}
        {notice && <p className="assessment-notice" role="status">{notice}</p>}
        <div className="assessment-form-actions">
          <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : editId ? "Perbarui Assessment" : "Simpan Assessment"}</button>
          {editId && <button type="button" className="assessment-cancel" onClick={() => { setEditId(""); setForm(EMPTY_FORM); }}>Batal</button>}
        </div>
      </form>

      <article className="as-card as-table-card">
        <div className="as-toolbar">
          <label className="assessment-search">
            <Icon name="search" size={14} />
            <input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1); }} placeholder="Cari assessment..." />
          </label>
          <div className="as-tools">
            <select className="assessment-filter" value={status} onChange={(e) => { setStatus(e.target.value as "Semua" | AssessmentStatus); setPage(1); }}>
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Koreksi">Koreksi</option>
              <option value="Terjadwal">Terjadwal</option>
              <option value="Draft">Draft</option>
            </select>
            <button type="button" className="as-tool" onClick={handleExport}><Icon name="download" size={14} />Export</button>
          </div>
        </div>

        <div className="as-table-wrap">
          <table className="as-table">
            <thead>
              <tr><th>Judul Assessment</th><th>Mata Pelajaran</th><th>Kelas</th><th>Jadwal</th><th>Peserta</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} className="as-empty">Memuat assessment...</td></tr>}
              {!loading && rows.length === 0 && <tr><td colSpan={7} className="as-empty">Belum ada assessment.</td></tr>}
              {!loading && rows.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.title}</strong>{item.detail && <small className="assessment-row-detail">{item.detail}</small>}</td>
                  <td>{item.subject}</td>
                  <td>{item.className}</td>
                  <td>{item.schedule}</td>
                  <td>{item.participant}</td>
                  <td><span className={`as-status ${item.status.toLowerCase()}`}>{item.status}</span></td>
                  <td><div className="assessment-actions"><button type="button" onClick={() => edit(item)}>Edit</button><button type="button" className="assessment-delete" onClick={() => remove(item)}>Hapus</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="as-pagination">
          <span>Menampilkan {rows.length} dari {filtered.length} assessment</span>
          <nav className="as-pages" aria-label="Halaman">
            <button type="button" className="as-page-btn" disabled={current === 1} onClick={() => setPage(current - 1)}>‹</button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
              <button type="button" key={number} className={`as-page-btn ${number === current ? "active" : ""}`} onClick={() => setPage(number)}>{number}</button>
            ))}
            <button type="button" className="as-page-btn" disabled={current === totalPages} onClick={() => setPage(current + 1)}>›</button>
          </nav>
        </footer>
      </article>

      <style>{`
        .assessment-form{display:flex;flex-direction:column;gap:14px;border:1px solid #f0dccb;border-radius:16px;background:#fff;padding:20px}
        .assessment-form h2{font-family:var(--font-head);color:var(--primary)}
        .assessment-form-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
        .assessment-form-grid label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:700}
        .assessment-form-grid input,.assessment-form-grid select,.assessment-form-grid textarea{width:100%;border:1px solid #ead5c0;border-radius:9px;padding:9px 10px;font:inherit}
        .assessment-form-grid input,.assessment-form-grid select{height:42px}
        .assessment-detail{grid-column:1/-1}.assessment-detail textarea{min-height:90px;resize:vertical}
        .assessment-form-actions,.assessment-actions{display:flex;gap:8px}
        .assessment-form-actions button,.assessment-actions button{height:38px;border:0;border-radius:8px;background:#f0a84b;color:#4b2d16;padding:0 13px;font-weight:800}
        .assessment-form-actions .assessment-cancel,.assessment-actions .assessment-delete{background:#fff0eb;color:#a62d25}
        .assessment-error,.assessment-notice{margin:0;padding:10px;border-radius:8px;font-size:12px}
        .assessment-error{background:#fff0eb;color:#a62d25}.assessment-notice{background:#effaf3;color:#237a46}
        .assessment-search{height:38px;display:flex;align-items:center;gap:7px;border:1px solid #ead5c0;border-radius:8px;padding:0 10px}
        .assessment-search input{width:220px;border:0;outline:0}.assessment-filter{height:38px;border:1px solid #ead5c0;border-radius:8px;padding:0 10px;background:#fff}
        .assessment-row-detail{display:block;max-width:260px;margin-top:4px;color:#81756b;font-size:10px}
        .assessment-actions button{height:30px;padding:0 9px;font-size:10px}
        @media(max-width:900px){.assessment-form-grid{grid-template-columns:1fr 1fr}.assessment-search input{width:150px}}
        @media(max-width:600px){.assessment-form-grid{grid-template-columns:1fr}.as-toolbar{align-items:stretch}.assessment-search input{width:100%}}
      `}</style>
    </div>
  );
}
