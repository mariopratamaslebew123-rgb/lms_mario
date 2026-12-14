"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function MuridProfil() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/murid/profil", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat profil.");
        return result.data as { name: string; email: string };
      })
      .then((profile) => {
        if (!active) return;
        setName(profile.name);
        setEmail(profile.email);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Gagal memuat profil.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function saveProfile(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/murid/profil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memperbarui profil.");
      setPassword("");
      setNotice("Profil berhasil diperbarui. Silakan masuk kembali.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount() {
    if (!window.confirm("Hapus akun murid Anda? Semua pengumpulan tugas akan ikut terhapus.")) return;
    try {
      const response = await fetch("/api/murid/profil", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menghapus akun.");
      router.replace("/login");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus akun.");
    }
  }

  return (
    <div className="mpf-page">
      <h1>Profil Murid</h1>
      <p>Kelola data akun Anda.</p>
      <form className="mpf-card" onSubmit={saveProfile}>
        {loading ? <p className="mpf-empty">Memuat profil...</p> : (
          <>
            <label>Nama Lengkap<input value={name} onChange={(event) => setName(event.target.value)} required /></label>
            <label>Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>Password Baru<small> Kosongkan jika tidak diubah</small><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter" /></label>
            {error && <p className="mpf-error" role="alert">{error}</p>}
            {notice && <p className="mpf-notice" role="status">{notice}</p>}
            <div className="mpf-actions">
              <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button>
              <button type="button" className="mpf-delete" onClick={deleteAccount}>Hapus Akun</button>
            </div>
          </>
        )}
      </form>
      <style>{`
        .mpf-page{max-width:720px}.mpf-page h1{margin:0;font-family:Georgia,serif;font-size:28px}.mpf-page>p{margin:6px 0 18px;font-size:12px;color:#777}.mpf-card{display:flex;flex-direction:column;gap:14px;border:1px solid #eaded6;border-radius:8px;background:#fff;padding:20px}.mpf-card label{display:flex;flex-direction:column;gap:7px;font-size:11px;font-weight:700}.mpf-card label small{color:#777;font-weight:400}.mpf-card input{height:42px;border:1px solid #ddd1cc;border-radius:6px;padding:0 12px}.mpf-actions{display:flex;gap:8px;margin-top:6px}.mpf-actions button{height:38px;border:0;border-radius:6px;background:#ed7413;color:#fff;padding:0 14px;font-weight:700}.mpf-actions .mpf-delete{background:#fff0ec;color:#b3483d}.mpf-error,.mpf-notice,.mpf-empty{margin:0;padding:10px;border-radius:6px;font-size:11px}.mpf-error{background:#fff3f1;color:#b3483d}.mpf-notice{background:#effaf3;color:#237a46}.mpf-empty{color:#777}
      `}</style>
    </div>
  );
}
