"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function KepalaProfil() {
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
    fetch("/api/kepala-sekolah/profil", { cache: "no-store" })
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

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/kepala-sekolah/profil", {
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

  async function removeAccount() {
    if (!window.confirm("Hapus akun kepala sekolah? Tindakan ini tidak dapat dibatalkan.")) return;
    try {
      const response = await fetch("/api/kepala-sekolah/profil", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menghapus akun.");
      router.replace("/login");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus akun.");
    }
  }

  return (
    <div className="kp-profile">
      <div className="kp-heading">
        <div>
          <h1>Profil Kepala Sekolah</h1>
          <p>Kelola data akun kepala sekolah.</p>
        </div>
      </div>
      <form className="kp-profile-card" onSubmit={submit}>
        {loading ? (
          <p className="kp-profile-empty">Memuat profil...</p>
        ) : (
          <>
            <label>
              Nama Lengkap
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label>
              Email
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label>
              Password Baru
              <small>Kosongkan jika tidak diubah</small>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter" />
            </label>
            {error && <p className="kp-profile-error" role="alert">{error}</p>}
            {notice && <p className="kp-profile-notice" role="status">{notice}</p>}
            <div className="kp-profile-actions">
              <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button>
              <button type="button" className="kp-profile-delete" onClick={removeAccount}>Hapus Akun</button>
            </div>
          </>
        )}
      </form>
      <style>{`
        .kp-profile{max-width:720px}.kp-profile-card{display:flex;flex-direction:column;gap:14px;border:1px solid #eaded6;border-radius:8px;background:#fff;padding:20px}.kp-profile-card label{display:flex;flex-direction:column;gap:7px;font-size:11px;font-weight:700}.kp-profile-card label small{color:#777;font-weight:400}.kp-profile-card input{height:42px;border:1px solid #ddd1c9;border-radius:6px;padding:0 12px}.kp-profile-actions{display:flex;gap:8px}.kp-profile-actions button{height:38px;border:0;border-radius:6px;background:#be4b32;color:#fff;padding:0 14px;font-weight:700}.kp-profile-actions .kp-profile-delete{background:#fff0ec;color:#b3483d}.kp-profile-error,.kp-profile-notice,.kp-profile-empty{margin:0;padding:10px;border-radius:6px;font-size:11px}.kp-profile-error{background:#fff3f1;color:#b3483d}.kp-profile-notice{background:#effaf3;color:#237a46}.kp-profile-empty{color:#777}
      `}</style>
    </div>
  );
}
