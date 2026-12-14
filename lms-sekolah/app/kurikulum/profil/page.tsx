"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type ProfileData = { name: string; email: string };

export default function KurikulumProfilPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData>({ name: "", email: "" });
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/kurikulum/profil", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Gagal memuat profil.");
        return result.data as ProfileData;
      })
      .then((data) => { if (active) setProfile(data); })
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
      const response = await fetch("/api/kurikulum/profil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profile, password }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal memperbarui profil.");
      setPassword("");
      setNotice(result.message || "Profil berhasil diperbarui.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Gagal memperbarui profil.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount() {
    if (!window.confirm("Hapus akun kurikulum? Tindakan ini tidak dapat dibatalkan.")) return;
    setError("");
    try {
      const response = await fetch("/api/kurikulum/profil", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menghapus akun.");
      router.push("/login");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Gagal menghapus akun.");
    }
  }

  return (
    <div className="ku-profile">
      <header className="ku-heading">
        <div><h1>Profil Kurikulum</h1><p>Kelola informasi akun dan kata sandi.</p></div>
      </header>
      <form className="ku-profile-card" onSubmit={submit}>
        {loading ? <p>Memuat profil...</p> : (
          <>
            <label>Nama Lengkap<input required value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} /></label>
            <label>Email<input type="email" required value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} /></label>
            <label>Password Baru<small>Kosongkan jika tidak ingin mengganti password.</small><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 6 karakter" /></label>
            {error && <p className="ku-profile-error" role="alert">{error}</p>}
            {notice && <p className="ku-profile-notice" role="status">{notice}</p>}
            <div className="ku-profile-actions">
              <button type="submit" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Perubahan"}</button>
              <button type="button" className="delete" onClick={deleteAccount}>Hapus Akun</button>
            </div>
          </>
        )}
      </form>
      <style>{`
        .ku-profile{max-width:720px}.ku-profile-card{display:flex;flex-direction:column;gap:14px;border:1px solid #eaded5;border-radius:8px;background:#fff;padding:20px}.ku-profile-card label{display:flex;flex-direction:column;gap:7px;font-size:12px;font-weight:700}.ku-profile-card label small{font-weight:400;color:#777}.ku-profile-card input{height:40px;border:1px solid #ddd1c9;border-radius:6px;padding:0 10px;font:inherit}.ku-profile-actions{display:flex;gap:8px}.ku-profile-actions button{height:38px;border:0;border-radius:6px;background:#d05a2c;color:#fff;padding:0 14px;font-weight:700}.ku-profile-actions .delete{background:#fff0ec;color:#b3483d}.ku-profile-error,.ku-profile-notice{margin:0;padding:10px;border-radius:6px;font-size:12px}.ku-profile-error{background:#fff3f1;color:#b3483d}.ku-profile-notice{background:#effaf3;color:#237a46}
      `}</style>
    </div>
  );
}
