"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import "./siswa.css";

type Siswa = { _id: string; name: string; email: string };

export default function SiswaPage() {
  const [data, setData] = useState<Siswa[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [editId, setEditId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/users?role=MURID", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json.message || "Gagal memuat siswa.");
      setData(json.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat siswa.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/users?role=MURID", { cache: "no-store" })
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok || !json.success) throw new Error(json.message || "Gagal memuat siswa.");
        return json.data as Siswa[];
      })
      .then((items) => { if (active) setData(items || []); })
      .catch((err: unknown) => { if (active) setError(err instanceof Error ? err.message : "Gagal memuat siswa."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((item) => !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q));
  }, [data, query]);

  function resetForm() {
    setEditId("");
    setName("");
    setEmail("");
    setPassword("");
  }

  function edit(item: Siswa) {
    setEditId(item._id);
    setName(item.name);
    setEmail(item.email);
    setPassword("");
    document.getElementById("form-siswa")?.scrollIntoView({ behavior: "smooth" });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (name.trim().length < 3) return setError("Nama siswa minimal 3 karakter.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Format email tidak valid.");
    if (!editId && password.length < 6) return setError("Password minimal 6 karakter.");
    if (editId && password && password.length < 6) return setError("Password minimal 6 karakter.");

    setSaving(true);
    try {
      const response = await fetch(editId ? `/api/users/${editId}` : "/api/users", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json.message || "Gagal menyimpan siswa.");
      resetForm();
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan siswa.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: Siswa) {
    if (!window.confirm(`Hapus siswa ${item.name}?`)) return;
    try {
      const response = await fetch(`/api/users/${item._id}`, { method: "DELETE" });
      const json = await response.json();
      if (!response.ok || !json.success) throw new Error(json.message || "Gagal menghapus siswa.");
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Gagal menghapus siswa.");
    }
  }

  return (
    <div className="sw-page">
      <div className="sw-heading">
        <div>
          <h1>Manajemen Data Siswa</h1>
          <p>Tambah, ubah, cari, dan hapus akun siswa.</p>
        </div>
      </div>
      <section className="sw-layout">
        <form id="form-siswa" className="sw-card sw-form" onSubmit={submit}>
          <h2>{editId ? "Edit Data Siswa" : "Tambah Siswa"}</h2>
          <label>Nama Lengkap<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nama siswa" /></label>
          <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@sekolah.sch.id" /></label>
          <label>Password {editId && <small>(kosongkan jika tidak diubah)</small>}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter" /></label>
          {error && <p className="sw-error" role="alert">{error}</p>}
          <div className="sw-form-actions">
            <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : editId ? "Perbarui Siswa" : "Simpan Siswa"}</button>
            {editId && <button type="button" className="sw-secondary" onClick={resetForm}>Batal</button>}
          </div>
        </form>
        <article className="sw-card sw-table-card">
          <header className="sw-table-head">
            <h2>Daftar Siswa</h2>
            <input className="sw-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari siswa..." />
          </header>
          <div className="sw-table-wrap">
            <table className="sw-table">
              <thead><tr><th>Nama</th><th>Email</th><th>Aksi</th></tr></thead>
              <tbody>
                {loading && <tr><td colSpan={3} className="sw-empty">Memuat data siswa...</td></tr>}
                {!loading && filtered.length === 0 && <tr><td colSpan={3} className="sw-empty">Belum ada siswa.</td></tr>}
                {!loading && filtered.map((item) => (
                  <tr key={item._id}>
                    <td><strong>{item.name}</strong></td><td>{item.email}</td>
                    <td><div className="sw-actions"><button type="button" onClick={() => edit(item)}>Edit</button><button type="button" className="sw-delete" onClick={() => remove(item)}>Hapus</button></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </div>
  );
}
