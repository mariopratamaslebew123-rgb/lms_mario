import Link from "next/link";
import Icon, { type IconName } from "./icons";
import { getDashboardData, type DashboardData, type LogItem } from "./dashboard-data";
import "./dashboard.css";

// selalu ambil data terbaru dari database (jangan di-cache saat build)
export const dynamic = "force-dynamic";

const statusLabel: Record<LogItem["status"], string> = {
  sukses: "SUKSES",
  info: "INFO",
  gagal: "GAGAL",
};

const quickActions: { label: string; icon: IconName; href: string }[] = [
  { label: "Tambah User", icon: "person_add", href: "/admin/kelas-siswa/tambah" },
  { label: "Buat Materi", icon: "post_add", href: "/admin/materi" },
  { label: "Kirim Notif", icon: "campaign", href: "/admin/pengaturan" },
  { label: "Backup Data", icon: "cloud_upload", href: "/admin/pengaturan" },
];

/* =========================================================
   PAGE — hanya isi dashboard.
   Sidebar / header / footer ada di layout.tsx
   Data diambil dari MongoDB lewat ./dashboard-data.ts
========================================================= */

export default async function AdminDashboardPage() {
  let data: DashboardData | null = null;

  try {
    data = await getDashboardData();
  } catch (error) {
    console.error("Dashboard admin:", error);
  }

  if (!data) {
    return (
      <div className="db-page">
        <div className="db-heading">
          <div>
            <h1>Dashboard Admin</h1>
            <p>Selamat datang kembali, Admin.</p>
          </div>
        </div>

        <article className="db-card db-quick" role="alert">
          <h2>Data gagal dimuat</h2>
          <p>Tidak dapat mengambil data dari database. Periksa MONGODB_URI dan koneksi MongoDB, lalu muat ulang halaman.</p>
        </article>
      </div>
    );
  }

  const { stats, weekly, health, logs, server, attention, updatedAt } = data;
  const optimal = health.every((h) => h.tone !== "red");
  const perhatian = attention.tanpaSiswa + attention.tanpaWali;

  return (
    <div className="db-page">
      {/* ---------- JUDUL ---------- */}

      <div className="db-heading">
        <div>
          <h1>Dashboard Admin</h1>
          <p>Selamat datang kembali, Admin. Berikut ringkasan data sistem saat ini.</p>
        </div>

        <Link href="/admin/kelas-siswa/tambah" className="db-btn-primary">
          <Icon name="plus" size={18} />
          Tambah Data
        </Link>
      </div>

      {/* ---------- STATISTIK ---------- */}

      <section className="db-stats" aria-label="Ringkasan">
        {stats.map((s) => (
          <article key={s.label} className="db-card db-stat">
            <div className={`db-stat-icon ${s.tone}`}>
              <Icon name={s.icon} size={24} />
            </div>

            <div>
              <span className="db-stat-label">{s.label}</span>
              <div className="db-stat-row">
                <strong>{s.value}</strong>
                {s.trend && (
                  <span className={`db-trend ${s.up ? "up" : "down"}`} title="Dibanding 30 hari lalu">
                    <Icon name={s.up ? "up" : "down"} size={14} />
                    {s.trend}
                  </span>
                )}
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* ---------- GRAFIK + KESEHATAN SISTEM ---------- */}

      <section className="db-row db-row-chart">
        <article className="db-card db-chart">
          <header className="db-card-head">
            <div>
              <h2>Grafik Pendaftaran Pengguna</h2>
              <p>Guru dan siswa yang baru terdaftar dalam 7 hari terakhir</p>
            </div>
          </header>

          <div className="db-chart-body">
            <div className="db-plot" role="img" aria-label="Grafik batang pendaftaran pengguna 7 hari">
              {weekly.map((d) => (
                <div key={d.day} className="db-col">
                  <div className="db-bars">
                    <span
                      className="db-bar siswa"
                      style={{ height: `${d.siswa}%` }}
                      title={`Siswa baru: ${d.siswaN}`}
                    />
                    <span
                      className="db-bar guru"
                      style={{ height: `${d.guru}%` }}
                      title={`Guru baru: ${d.guruN}`}
                    />
                  </div>
                  <span className="db-day">{d.day}</span>
                </div>
              ))}
            </div>

            <div className="db-legend">
              <span>
                <i className="dot siswa" />
                Siswa Baru
              </span>
              <span>
                <i className="dot guru" />
                Guru Baru
              </span>
            </div>
          </div>
        </article>

        <div className="db-stack">
          <article className="db-card db-health">
            <div className="db-health-head">
              <div>
                <h2>Kesehatan Sistem</h2>
                <p>Diperbarui: {updatedAt} WIB</p>
              </div>
              <span
                className="db-optimal"
                style={optimal ? undefined : { background: "var(--red-soft)", color: "var(--red-deep)" }}
              >
                {optimal ? "OPTIMAL" : "PERHATIAN"}
              </span>
            </div>

            <div className="db-health-list">
              {health.map((h) => (
                <div key={h.label}>
                  <div className="db-health-meta">
                    <span>{h.label}</span>
                    <strong>{h.value}</strong>
                  </div>
                  <div className="db-progress">
                    <span className={h.tone} style={{ width: `${h.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="db-card db-server">
            <div className="db-server-map" aria-hidden="true" />
            <div className="db-server-info">
              <h3>Server Database</h3>
              <p>{server.host}</p>
              <span className="db-latency">
                <Icon name="globe" size={16} />
                Latency: {server.latency}
              </span>
            </div>
          </article>
        </div>
      </section>

      {/* ---------- LOG + AKSI CEPAT ---------- */}

      <section className="db-row db-row-log">
        <article className="db-card db-log">
          <header className="db-band">
            <h2>Log Aktivitas Terbaru</h2>
            <Link href="/admin/laporan" className="db-link">
              Lihat Semua
            </Link>
          </header>

          <div className="db-table-wrap">
            <table className="db-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Aksi</th>
                  <th>Waktu</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={4} className="db-time">
                      Belum ada aktivitas.
                    </td>
                  </tr>
                )}

                {logs.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <div className="db-user">
                        <span className="db-avatar">{l.initials}</span>
                        <span>{l.name}</span>
                      </div>
                    </td>
                    <td className="db-action">{l.action}</td>
                    <td className="db-time">{l.time}</td>
                    <td>
                      <span className={`db-badge ${l.status}`}>{statusLabel[l.status]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <div className="db-stack">
          <article className="db-card db-quick">
            <h2>Aksi Cepat</h2>

            <div className="db-quick-grid">
              {quickActions.map((q) => (
                <Link key={q.label} href={q.href} className="db-quick-item">
                  <Icon name={q.icon} size={22} />
                  <strong>{q.label}</strong>
                </Link>
              ))}
            </div>
          </article>

          <article className="db-update">
            <h2>{perhatian === 0 ? "Data Kelas Lengkap" : "Perlu Perhatian"}</h2>
            <p>
              {perhatian === 0
                ? "Semua kelas sudah memiliki wali kelas dan siswa."
                : `${attention.tanpaSiswa} kelas belum memiliki siswa dan ${attention.tanpaWali} kelas belum memiliki wali kelas.`}
            </p>
            <Link
              href="/admin/kelas-siswa"
              className="db-pill-button"
              style={{ display: "inline-flex", alignItems: "center", color: "var(--primary-dark)" }}
            >
              Lihat Detail
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}