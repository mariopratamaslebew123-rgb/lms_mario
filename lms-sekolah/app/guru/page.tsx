import Link from "next/link";
import Icon, { type IconName } from "./icons";
import "./guru.css"


/* =========================================================
   DATA (contoh — ganti dengan data dari API / MongoDB)
========================================================= */

const stats: { label: string; value: string; icon: IconName }[] = [
  { label: "Total Kelas Saya", value: "4", icon: "kelas" },
  { label: "Total Siswa", value: "120", icon: "group" },
  { label: "Materi Aktif", value: "15", icon: "book" },
  { label: "Assessment Aktif", value: "8", icon: "chart" },
  { label: "Rata-rata Nilai", value: "88.5%", icon: "trend" },
];

// tinggi (%) dan warna tiap batang
const performance = [
  { height: 32, color: "#e3c5c8", label: "Minggu 1" },
  { height: 46, color: "#d4a6ab", label: "Minggu 2" },
  { height: 62, color: "#b06b73", label: "Minggu 3" },
  { height: 78, color: "#8f3a45", label: "Minggu 4" },
  { height: 92, color: "#ff0a0a", label: "Minggu 5" },
  { height: 70, color: "#ff3b32", label: "Minggu 6" },
  { height: 54, color: "#a89580", label: "Minggu 7" },
];

const quickActions: { label: string; href: string; icon: IconName; outline?: boolean }[] = [
  { label: "Upload Materi", href: "/guru/materi", icon: "upload" },
  { label: "Buat Assessment", href: "/guru/assessment", icon: "copy" },
  { label: "Buat Tugas", href: "/guru/tugas", icon: "file", outline: true },
];

const deadlines: { title: string; date: string; icon: IconName }[] = [
  { title: "Ujian Tengah Semester - Bisnis Digital", date: "24 Okt 2023, 08.00 WIB", icon: "calendar" },
  { title: "Tugas Makalah Ekonomi Makro", date: "26 Okt 2023, 23.59 WIB", icon: "clock" },
];

type SubmissionStatus = "submitted" | "late";

const submissions: {
  name: string;
  task: string;
  status: SubmissionStatus;
}[] = [
  { name: "Andi Susanto", task: "Makro Bab 1", status: "submitted" },
  { name: "Budi Raharjo", task: "Analisis Data", status: "late" },
];

const statusLabel: Record<SubmissionStatus, string> = {
  submitted: "Submitted",
  late: "Late",
};

const activities: {
  title: string;
  text: string;
  time: string;
  icon: IconName;
  side: "left" | "right";
  strong?: boolean;
}[] = [
  {
    title: "Materi Diperbarui",
    text: "Silabus Bisnis Digital v2 diunggah.",
    time: "2 jam yang lalu",
    icon: "file",
    side: "right",
    strong: true,
  },
  {
    title: "Diskusi Baru",
    text: "Pertanyaan di forum Ekonomi.",
    time: "Kemarin, 14:30",
    icon: "forum",
    side: "left",
  },
];

/* =========================================================
   PAGE — hanya isi dashboard.
   Sidebar / header ada di layout.tsx
========================================================= */

export default function GuruDashboardPage() {
  return (
    <div className="tc-page">
      {/* ---------- JUDUL ---------- */}

      <div className="tc-heading">
        <h1>Selamat Datang, Prof. Budi</h1>
        <p>Ringkasan aktivitas akademik Anda hari ini.</p>
      </div>

      {/* ---------- STATISTIK ---------- */}

      <section className="tc-stats" aria-label="Ringkasan">
        {stats.map((s) => (
          <article key={s.label} className="tc-card tc-stat">
            <Icon name={s.icon} size={22} />
            <span className="tc-stat-label">{s.label}</span>
            <strong>{s.value}</strong>
          </article>
        ))}
      </section>

      {/* ---------- KONTEN UTAMA ---------- */}

      <section className="tc-grid">
        {/* ===== KOLOM KIRI ===== */}

        <div className="tc-col">
          <article className="tc-card tc-panel">
            <header className="tc-panel-head">
              <h2>Class Performance Trend</h2>
              <Link href="/guru/nilai" className="tc-link">
                View Detailed Report
              </Link>
            </header>

            <div
              className="tc-chart"
              role="img"
              aria-label="Grafik batang tren performa kelas"
            >
              {performance.map((p) => (
                <span
                  key={p.label}
                  className="tc-bar"
                  style={{ height: `${p.height}%`, background: p.color }}
                  title={`${p.label}: ${p.height}%`}
                />
              ))}
            </div>
          </article>

          <div className="tc-pair">
            <article className="tc-card tc-panel">
              <header className="tc-panel-head tc-underline">
                <h2>Upcoming Deadlines</h2>
              </header>

              <ul className="tc-deadlines">
                {deadlines.map((d) => (
                  <li key={d.title}>
                    <span className="tc-deadline-icon">
                      <Icon name={d.icon} size={15} />
                    </span>
                    <div>
                      <strong>{d.title}</strong>
                      <span>{d.date}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </article>

            <article className="tc-card tc-panel">
              <header className="tc-panel-head">
                <h2>Recent Submissions</h2>
              </header>

              <div className="tc-table-wrap">
                <table className="tc-table">
                  <thead>
                    <tr>
                      <th>Siswa</th>
                      <th>Tugas</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((s) => (
                      <tr key={s.name}>
                        <td>{s.name}</td>
                        <td>{s.task}</td>
                        <td>
                          <span className={`tc-badge ${s.status}`}>
                            {statusLabel[s.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          </div>
        </div>

        {/* ===== KOLOM KANAN ===== */}

        <div className="tc-col">
          <article className="tc-card tc-panel">
            <header className="tc-panel-head">
              <h2>Quick Actions</h2>
            </header>

            <div className="tc-quick">
              {quickActions.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className={`tc-quick-btn ${q.outline ? "outline" : ""}`}
                >
                  <Icon name={q.icon} size={14} />+ {q.label}
                </Link>
              ))}
            </div>
          </article>

          <article className="tc-card tc-panel">
            <header className="tc-panel-head tc-underline">
              <h2>Recent Activities</h2>
            </header>

            <div className="tc-timeline">
              {activities.map((a) => (
                <div key={a.title} className={`tc-tl ${a.side}`}>
                  <span className={`tc-tl-node ${a.strong ? "strong" : ""}`}>
                    <Icon name={a.icon} size={13} />
                  </span>

                  <div className="tc-tl-card">
                    <strong>{a.title}</strong>
                    <p>{a.text}</p>
                    <span>{a.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}