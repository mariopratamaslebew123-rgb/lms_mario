"use client";

import { useEffect, useState, type FormEvent } from "react";

type Teacher = { id: string; name: string; email: string };
type SchoolClass = {
  _id: string;
  namaKelas: string;
  tingkat: "X" | "XI" | "XII";
  waliKelas: { _id: string; name: string } | null;
  jumlahSiswa: number;
  tahunAkademik: string;
};

const EMPTY_FORM = {
  namaKelas: "",
  tingkat: "X" as "X" | "XI" | "XII",
  waliKelas: "",
  tahunAkademik: "",
};

export default function ClassCrudManager() {
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [classResponse, teacherResponse] = await Promise.all([
        fetch("/api/kelas", { cache: "no-store" }),
        fetch("/api/kelas/guru", { cache: "no-store" }),
      ]);
      const [classResult, teacherResult] = await Promise.all([
        classResponse.json(),
        teacherResponse.json(),
      ]);
      if (!classResponse.ok || !classResult.success) {
        throw new Error(classResult.message || "Gagal memuat kelas.");
      }
      if (!teacherResponse.ok || !teacherResult.success) {
        throw new Error(teacherResult.message || "Gagal memuat daftar guru.");
      }
      setClasses(classResult.data || classResult.kelas || []);
      setTeachers(teacherResult.guru || []);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Gagal memuat data kelas.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/kelas", { cache: "no-store" }),
      fetch("/api/kelas/guru", { cache: "no-store" }),
    ])
      .then(async ([classResponse, teacherResponse]) => {
        const [classResult, teacherResult] = await Promise.all([
          classResponse.json(),
          teacherResponse.json(),
        ]);
        if (!classResponse.ok || !classResult.success) {
          throw new Error(classResult.message || "Gagal memuat kelas.");
        }
        if (!teacherResponse.ok || !teacherResult.success) {
          throw new Error(teacherResult.message || "Gagal memuat daftar guru.");
        }
        return { classes: classResult.data || classResult.kelas || [], teachers: teacherResult.guru || [] };
      })
      .then((result) => {
        if (!active) return;
        setClasses(result.classes);
        setTeachers(result.teachers);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat data kelas.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  function reset() {
    setForm(EMPTY_FORM);
    setEditId("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(editId ? `/api/kelas/${editId}` : "/api/kelas", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menyimpan kelas.");
      }
      reset();
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal menyimpan kelas.");
    } finally {
      setSaving(false);
    }
  }

  function edit(item: SchoolClass) {
    setEditId(item._id);
    setForm({
      namaKelas: item.namaKelas,
      tingkat: item.tingkat,
      waliKelas: item.waliKelas?._id || "",
      tahunAkademik: item.tahunAkademik,
    });
  }

  async function remove(item: SchoolClass) {
    if (!window.confirm(`Hapus kelas ${item.namaKelas}?`)) return;
    setError("");
    try {
      const response = await fetch(`/api/kelas/${item._id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menghapus kelas.");
      }
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus kelas.");
    }
  }

  const filtered = classes.filter((item) =>
    `${item.namaKelas} ${item.waliKelas?.name || ""}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="class-crud">
      <header className="class-crud-heading">
        <div>
          <h1>Manajemen Kelas</h1>
          <p>Kelola kelas, tingkat, wali kelas, dan tahun akademik.</p>
        </div>
      </header>

      <form className="class-crud-form" onSubmit={submit}>
        <h2>{editId ? "Edit Kelas" : "Tambah Kelas"}</h2>
        <div className="class-crud-fields">
          <label>Nama Kelas<input required value={form.namaKelas} onChange={(event) => setForm({ ...form, namaKelas: event.target.value })} /></label>
          <label>Tingkat<select value={form.tingkat} onChange={(event) => setForm({ ...form, tingkat: event.target.value as "X" | "XI" | "XII" })}><option>X</option><option>XI</option><option>XII</option></select></label>
          <label>Wali Kelas<select required value={form.waliKelas} onChange={(event) => setForm({ ...form, waliKelas: event.target.value })}><option value="">Pilih guru</option>{teachers.map((teacher) => <option value={teacher.id} key={teacher.id}>{teacher.name}</option>)}</select></label>
          <label>Tahun Akademik<input required placeholder="2026/2027" value={form.tahunAkademik} onChange={(event) => setForm({ ...form, tahunAkademik: event.target.value })} /></label>
        </div>
        {error && <p className="class-crud-error" role="alert">{error}</p>}
        <div className="class-crud-actions">
          <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Tambah Kelas"}</button>
          {editId && <button type="button" className="secondary" onClick={reset}>Batal</button>}
        </div>
      </form>

      <section className="class-crud-card">
        <header><h2>Daftar Kelas</h2><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari kelas atau wali..." /></header>
        <div className="class-crud-table-wrap">
          <table>
            <thead><tr><th>Nama Kelas</th><th>Tingkat</th><th>Wali Kelas</th><th>Siswa</th><th>Tahun Akademik</th><th>Aksi</th></tr></thead>
            <tbody>
              {loading && <tr><td colSpan={6} className="empty">Memuat kelas...</td></tr>}
              {!loading && filtered.length === 0 && <tr><td colSpan={6} className="empty">Belum ada kelas.</td></tr>}
              {!loading && filtered.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item.namaKelas}</strong></td><td>{item.tingkat}</td><td>{item.waliKelas?.name || "-"}</td>
                  <td>{item.jumlahSiswa}</td><td>{item.tahunAkademik}</td>
                  <td><div className="class-crud-row-actions"><button type="button" onClick={() => edit(item)}>Edit</button><button type="button" className="delete" onClick={() => remove(item)}>Hapus</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <style>{`
        .class-crud{max-width:1180px;color:#332e2c}.class-crud-heading h1{margin:0;font:700 29px Georgia,serif;color:#26384a}.class-crud-heading p{margin:6px 0 20px;font-size:12px;color:#777}.class-crud-form,.class-crud-card{border:1px solid #eaded6;border-radius:8px;background:#fff}.class-crud-form{padding:18px;margin-bottom:16px}.class-crud-form h2,.class-crud-card h2{margin:0 0 14px;font:700 15px Georgia,serif}.class-crud-fields{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.class-crud-fields label{display:flex;flex-direction:column;gap:6px;font-size:11px;font-weight:700}.class-crud-fields input,.class-crud-fields select,.class-crud-card header input{height:38px;min-width:0;border:1px solid #ddd1c9;border-radius:6px;background:#fff;padding:0 10px}.class-crud-actions,.class-crud-row-actions{display:flex;gap:7px;margin-top:12px}.class-crud-actions button,.class-crud-row-actions button{height:34px;border:0;border-radius:6px;background:#bd3822;color:#fff;padding:0 12px;font-size:11px;font-weight:700;cursor:pointer}.class-crud-actions .secondary,.class-crud-row-actions .delete{border:1px solid #eaded6;background:#fff;color:#555}.class-crud-error{margin:10px 0 0;color:#b3483d;font-size:12px}.class-crud-card>header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-bottom:1px solid #eaded6}.class-crud-card>header h2{margin:0}.class-crud-table-wrap{overflow:auto}.class-crud-card table{width:100%;border-collapse:collapse}.class-crud-card th,.class-crud-card td{padding:12px 14px;border-bottom:1px solid #eee5df;text-align:left;font-size:11px;white-space:nowrap}.class-crud-card th{background:#fffaf7;color:#80706a;font-size:9px;text-transform:uppercase}.class-crud-row-actions{margin:0}.class-crud-row-actions button{height:28px;padding:0 9px}.class-crud-card .empty{text-align:center;color:#777;padding:28px}.@media(max-width:850px){.class-crud-fields{grid-template-columns:1fr 1fr}.class-crud-card>header{align-items:flex-start;flex-direction:column}.class-crud-card>header input{width:100%}}@media(max-width:500px){.class-crud-fields{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}
