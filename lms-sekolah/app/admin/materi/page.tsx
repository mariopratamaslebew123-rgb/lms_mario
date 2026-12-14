"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Icon from "../icons";
import "./materi.css";

type Curriculum = "Merdeka" | "K13";
type SubjectStatus = "Aktif" | "Draft";
type Subject = {
  id: string;
  code: string;
  name: string;
  teacherName: string;
  className: string;
  academicYear: string;
  curriculum: Curriculum;
  status: SubjectStatus;
};

const EMPTY_FORM = {
  code: "",
  name: "",
  teacherName: "",
  className: "",
  academicYear: "2026/2027",
  curriculum: "Merdeka" as Curriculum,
  status: "Aktif" as SubjectStatus,
};
const PAGE_SIZE = 4;

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "?";
}

export default function MataPelajaranAdminPage() {
  const [data, setData] = useState<Subject[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState("");
  const [query, setQuery] = useState("");
  const [filterCurriculum, setFilterCurriculum] = useState<"semua" | Curriculum>("semua");
  const [showFilter, setShowFilter] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadSubjects() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/mata-pelajaran", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat mata pelajaran.");
      setData(result.data || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat mata pelajaran.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/mata-pelajaran", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat mata pelajaran.");
        return result.data as Subject[];
      })
      .then((items) => { if (active) setData(items || []); })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat mata pelajaran.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((item) =>
      (filterCurriculum === "semua" || item.curriculum === filterCurriculum) &&
      (!q || `${item.code} ${item.name} ${item.teacherName} ${item.className}`.toLowerCase().includes(q))
    );
  }, [data, filterCurriculum, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const rows = filtered.slice(start, start + PAGE_SIZE);
  const merdekaCount = data.filter((item) => item.curriculum === "Merdeka").length;
  const k13Count = data.filter((item) => item.curriculum === "K13").length;
  const activeCount = data.filter((item) => item.status === "Aktif").length;

  function resetForm() {
    setForm(EMPTY_FORM);
    setEditId("");
    setError("");
  }

  function openCreate() {
    resetForm();
    setFormOpen(true);
  }

  function openEdit(item: Subject) {
    setForm({
      code: item.code,
      name: item.name,
      teacherName: item.teacherName || "",
      className: item.className || "",
      academicYear: item.academicYear || "2026/2027",
      curriculum: item.curriculum || "Merdeka",
      status: item.status || "Draft",
    });
    setEditId(item.id);
    setError("");
    setFormOpen(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(editId ? `/api/mata-pelajaran/${editId}` : "/api/mata-pelajaran", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menyimpan mata pelajaran.");
      setNotice(result.message || "Mata pelajaran berhasil disimpan.");
      setFormOpen(false);
      resetForm();
      setPage(1);
      await loadSubjects();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan mata pelajaran.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Subject) {
    if (!window.confirm(`Hapus mata pelajaran ${item.name}?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/mata-pelajaran/${item.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menghapus mata pelajaran.");
      setNotice(result.message || "Mata pelajaran berhasil dihapus.");
      await loadSubjects();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus mata pelajaran.");
    }
  }

  function exportData() {
    const header = ["Kode Mapel", "Nama Mata Pelajaran", "Guru Pengampu", "Kelas", "Tahun Akademik", "Kurikulum", "Status"];
    const lines = filtered.map((item) => [item.code, item.name, item.teacherName, item.className, item.academicYear, item.curriculum, item.status]);
    const csv = [header, ...lines].map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mata-pelajaran.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <div className="mp-page">
      <div className="mp-heading">
        <div>
          <h1>Manajemen Mata Pelajaran</h1>
          <p>Kelola daftar kurikulum, mata pelajaran, dan penugasan guru.</p>
        </div>
        <button type="button" className="mp-btn-primary" onClick={openCreate}>
          <Icon name="plus" size={16} />Tambah Mata Pelajaran
        </button>
      </div>

      <section className="mp-stats" aria-label="Ringkasan mata pelajaran">
        <article className="mp-card mp-total">
          <div className="mp-card-top"><span className="mp-label">Total Mata Pelajaran</span><div className="mp-icon-box"><Icon name="description" size={18} /></div></div>
          <strong className="mp-total-value">{loading ? "—" : data.length}</strong>
          <span className="mp-ok"><Icon name="check" size={14} />{activeCount} Aktif</span>
        </article>
        <article className="mp-card mp-kurikulum">
          <div className="mp-card-top"><span className="mp-label">Kurikulum Aktif</span><div className="mp-icon-box"><Icon name="school" size={18} /></div></div>
          <ul>
            <li><strong>Kurikulum Merdeka</strong><span className="mp-count hot">{merdekaCount} Mapel</span></li>
            <li><span>Kurikulum 2013</span><span className="mp-count">{k13Count} Mapel</span></li>
          </ul>
        </article>
        <article className="mp-card mp-sync">
          <div className="mp-sync-head"><span className="mp-info"><Icon name="info" size={12} /></span><strong>Data Kurikulum</strong></div>
          <p>Data pada halaman ini tersimpan di database sekolah dan dapat dikelola langsung.</p>
          <button type="button" className="mp-btn-outline" onClick={openCreate}><Icon name="plus" size={14} />Tambah Mata Pelajaran</button>
        </article>
      </section>

      {error && !formOpen && <p className="mp-feedback error" role="alert">{error}</p>}
      {notice && <p className="mp-feedback success" role="status">{notice}</p>}

      <article className="mp-card mp-table-card">
        <header className="mp-table-head">
          <h2>Daftar Mata Pelajaran</h2>
          <div className="mp-tools">
            <label className="mp-search"><Icon name="search" size={14} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Cari kode atau nama..." /></label>
            <div className="mp-filter-wrap">
              <button type="button" className={`mp-tool ${filterCurriculum !== "semua" ? "on" : ""}`} aria-expanded={showFilter} onClick={() => setShowFilter((open) => !open)}>
                <Icon name="filter" size={14} />Filter
              </button>
              {showFilter && <div className="mp-popover"><label htmlFor="f-kurikulum">Kurikulum</label><select id="f-kurikulum" value={filterCurriculum} onChange={(event) => { setFilterCurriculum(event.target.value as "semua" | Curriculum); setPage(1); setShowFilter(false); }}><option value="semua">Semua</option><option value="Merdeka">Merdeka</option><option value="K13">K13</option></select></div>}
            </div>
            <button type="button" className="mp-tool" onClick={exportData} disabled={filtered.length === 0}><Icon name="download" size={14} />Export</button>
          </div>
        </header>
        <div className="mp-table-wrap">
          <table className="mp-table">
            <thead><tr><th>Kode Mapel</th><th>Nama Mata Pelajaran</th><th>Guru Pengampu</th><th>Kelas</th><th>Kurikulum</th><th>Status</th><th className="r">Aksi</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={7} className="mp-empty">Memuat mata pelajaran...</td></tr>}
              {!loading && rows.length === 0 && <tr><td colSpan={7} className="mp-empty">Belum ada mata pelajaran. Tambahkan data baru untuk memulai.</td></tr>}
              {!loading && rows.map((item) => (
                <tr key={item.id}>
                  <td className="mp-kode">{item.code}</td>
                  <td><strong className="mp-nama">{item.name}</strong></td>
                  <td><div className="mp-guru"><span className="mp-avatar">{initials(item.teacherName)}</span><span>{item.teacherName || "-"}</span></div></td>
                  <td>{item.className || "-"}</td>
                  <td><span className={`mp-badge ${item.curriculum === "K13" ? "k13" : "merdeka"}`}>{item.curriculum}</span></td>
                  <td><span className={`mp-badge ${item.status === "Aktif" ? "merdeka" : "k13"}`}>{item.status}</span></td>
                  <td className="r"><div className="mp-actions">
                    <button type="button" className="mp-icon-btn" aria-label={`Edit ${item.name}`} onClick={() => openEdit(item)}><Icon name="edit" size={15} /></button>
                    <button type="button" className="mp-icon-btn del" aria-label={`Hapus ${item.name}`} onClick={() => remove(item)}><Icon name="trash" size={15} /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="mp-pagination">
          <span>{filtered.length === 0 ? "Menampilkan 0 mata pelajaran" : `Menampilkan ${start + 1}–${start + rows.length} dari ${filtered.length} mata pelajaran`}</span>
          <nav className="mp-pages" aria-label="Halaman">
            <button type="button" className="mp-page-btn" aria-label="Sebelumnya" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><Icon name="prev" size={14} /></button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => <button type="button" key={number} className={`mp-page-btn ${number === currentPage ? "active" : ""}`} aria-current={number === currentPage ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>)}
            <button type="button" className="mp-page-btn" aria-label="Berikutnya" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><Icon name="next" size={14} /></button>
          </nav>
        </footer>
      </article>

      {formOpen && (
        <div className="mp-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) setFormOpen(false); }}>
          <form className="mp-dialog" onSubmit={submit} aria-labelledby="mp-dialog-title">
            <h2 id="mp-dialog-title">{editId ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}</h2>
            <p>Lengkapi data mata pelajaran di bawah ini.</p>
            <div className="mp-form-grid">
              <label>Kode Mapel<input required maxLength={30} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} placeholder="Contoh: MAT-X-01" /></label>
              <label>Nama Mata Pelajaran<input required maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Nama mata pelajaran" /></label>
              <label>Guru Pengampu<input value={form.teacherName} maxLength={120} onChange={(event) => setForm({ ...form, teacherName: event.target.value })} placeholder="Nama guru" /></label>
              <label>Kelas<input value={form.className} maxLength={120} onChange={(event) => setForm({ ...form, className: event.target.value })} placeholder="Contoh: X, XI" /></label>
              <label>Tahun Akademik<input required value={form.academicYear} maxLength={20} onChange={(event) => setForm({ ...form, academicYear: event.target.value })} placeholder="2026/2027" /></label>
              <label>Kurikulum<select value={form.curriculum} onChange={(event) => setForm({ ...form, curriculum: event.target.value as Curriculum })}><option value="Merdeka">Kurikulum Merdeka</option><option value="K13">Kurikulum 2013</option></select></label>
              <label>Status<select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as SubjectStatus })}><option value="Aktif">Aktif</option><option value="Draft">Draft</option></select></label>
            </div>
            {error && <p className="mp-feedback error" role="alert">{error}</p>}
            <div className="mp-dialog-actions">
              <button type="button" className="mp-cancel" disabled={saving} onClick={() => { setFormOpen(false); resetForm(); }}>Batal</button>
              <button type="submit" className="mp-save" disabled={saving}><Icon name="save" size={15} />{saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Simpan Mata Pelajaran"}</button>
            </div>
          </form>
        </div>
      )}
      <style>{`
        .mp-feedback{padding:10px 14px;border-radius:8px;font-size:12px}.mp-feedback.error{background:var(--red-soft);color:var(--red-deep)}.mp-feedback.success{background:var(--green-soft);color:var(--green-deep)}
        .mp-overlay{position:fixed;z-index:80;inset:0;display:grid;place-items:center;overflow:auto;background:rgba(11,28,48,.42);padding:20px}
        .mp-dialog{width:min(680px,100%);display:flex;flex-direction:column;gap:14px;border:1px solid var(--line);border-radius:14px;background:#fff;padding:24px;box-shadow:0 20px 60px rgba(11,28,48,.2)}
        .mp-dialog h2{color:var(--primary);font-family:var(--font-head);font-size:22px}.mp-dialog>p{color:var(--text);font-size:13px}
        .mp-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.mp-form-grid label{display:flex;flex-direction:column;gap:6px;color:var(--text);font-size:12px;font-weight:600}
        .mp-form-grid input,.mp-form-grid select{height:40px;border:1px solid var(--line);border-radius:7px;background:#fff;padding:0 10px;color:var(--ink);font:inherit;font-weight:400}
        .mp-dialog-actions{display:flex;justify-content:flex-end;gap:8px}.mp-dialog-actions button{height:38px;display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--line);border-radius:7px;padding:0 14px;font:inherit;font-size:12px;font-weight:700}
        .mp-dialog-actions .mp-cancel{background:#fff;color:var(--text)}.mp-dialog-actions .mp-save{border-color:var(--primary);background:var(--primary);color:#fff}
        .mp-dialog-actions button:disabled{opacity:.6;cursor:wait}.mp-table .mp-nama{color:var(--primary);font-weight:600}
        @media(max-width:600px){.mp-form-grid{grid-template-columns:1fr}.mp-dialog{padding:18px}.mp-dialog-actions{flex-direction:column-reverse}.mp-dialog-actions button{width:100%}}
      `}</style>
    </div>
  );
}
