import Link from "next/link";
import Icon, { type IconName } from "./icons";
import "./murid.css";

export default function MuridDashboard() {
  const stats = [
    ["Materi Baru", "12", "book"], ["Tugas Belum", "3", "task"], ["Assessment", "2", "chart"], ["Rata-rata Nilai", "88.5", "star"]
  ] as const;
  return (
    <div className="ms-page">
      <h1 className="ms-title">Selamat Datang, Budi Santoso</h1>
      <section className="ms-stats">
        {stats.map(([label,value,icon]) => <article key={label}><div><span>{label}</span><strong>{value}</strong></div><span className="ms-stat-icon"><Icon name={icon as IconName} size={17}/></span></article>)}
      </section>
      <section className="ms-grid">
        <div className="ms-col">
          <article className="ms-card"><header><h2>Materi Terbaru</h2><Link href="/murid/materi">Lihat Semua</Link></header>
            {[
              ["Pengantar Algoritma & Struktur Data","Ilmu Komputer 101","Baru"],
              ["Sejarah Peradaban Modern","Sosiologi Dasar","Pertemuan 3"],
              ["Rekaman Kelas: Aljabar Linier","Matematika","Pertemuan 4"],
            ].map((m,i)=><div className="ms-material" key={m[0]}><span className="ms-icon"><Icon name={i===0?"book":i===1?"chart":"calendar"} size={17}/></span><div><strong>{m[0]}</strong><small>{m[1]} • {m[2]}</small></div></div>)}
          </article>
          <article className="ms-card"><header><h2>Assessment Mendatang</h2></header><div className="ms-assess"><div><b>Ujian Tengah Semester</b><small>09:00 WIB • 60 Menit</small><Link href="/murid/assessment">Persiapkan</Link></div><div><b>Ujian Praktikum Biologi</b><small>15:00 WIB • Lab Virtual</small><Link href="/murid/assessment">Lihat Detail</Link></div></div></article>
        </div>
        <div className="ms-col">
          <article className="ms-card"><header><h2>Tugas &amp; Proyek</h2><span>3 Pending</span></header>
            {[
              ["Makalah Etika Profesi","Manajemen Bisnis","23:59"],["Proyek Akhir Kelompok UI/UX","Desain Interaksi","18 Nov"],["Review Jurnal Internasional","Metodologi Penelitian","20 Nov"]
            ].map(t=><div className="ms-task" key={t[0]}><input type="checkbox"/><div><strong>{t[0]}</strong><small>{t[1]}</small><em><Icon name="clock" size={11}/>{t[2]}</em></div></div>)}
            <Link href="/murid/tugas" className="ms-task-btn">Kumpulkan Tugas</Link>
          </article>
          <article className="ms-calendar"><header><h2>Agenda Akademik</h2></header><h3>NOVEMBER 2026</h3><div className="ms-days">{["S","S","R","K","J","S","M"].map((day,index)=><b key={`${day}-${index}`}>{day}</b>)}</div><div className="ms-agenda"><span>12</span><div><strong>Batas KRS Semester Depan</strong><small>Administrasi Akademik</small></div></div><div className="ms-agenda"><span>20</span><div><strong>Pengumuman Beasiswa</strong><small>Pengumuman</small></div></div></article>
        </div>
      </section>
      <style>{`
        .ms-page{max-width:1180px}.ms-title{margin:0 0 22px;font-family:Georgia,serif;font-size:28px}.ms-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:18px}.ms-stats article{height:92px;display:flex;justify-content:space-between;align-items:center;border:1px solid #eaded6;border-radius:8px;background:#fff;padding:16px}.ms-stats span{display:block;font-size:9px;text-transform:uppercase;color:#777}.ms-stats strong{display:block;margin-top:8px;font-size:22px}.ms-stat-icon{width:34px;height:34px;display:grid!important;place-items:center;border-radius:50%;background:#fff1df;color:#ed7413}.ms-grid{display:grid;grid-template-columns:1fr 280px;gap:18px}.ms-col{display:flex;flex-direction:column;gap:18px}.ms-card{border:1px solid #eaded6;border-radius:8px;background:#fff}.ms-card header{height:48px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eaded6;padding:0 16px}.ms-card h2,.ms-calendar h2{margin:0;font-size:13px}.ms-card header a,.ms-card header span{font-size:9px;color:#ed7413}.ms-material{display:flex;align-items:center;gap:10px;padding:10px 16px}.ms-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:6px;background:#fff1df;color:#ed7413}.ms-material strong,.ms-material small{display:block}.ms-material strong{font-size:11px}.ms-material small{margin-top:3px;font-size:9px;color:#777}.ms-assess{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:12px}.ms-assess div{border:1px solid #eee1da;border-radius:7px;padding:12px}.ms-assess b,.ms-assess small{display:block}.ms-assess b{font-size:11px}.ms-assess small{margin:5px 0 10px;font-size:9px;color:#777}.ms-assess a{display:block;height:30px;border:1px solid #ed7413;border-radius:15px;text-align:center;line-height:28px;font-size:9px;color:#ed7413}.ms-task{display:flex;gap:8px;padding:10px 16px}.ms-task input{accent-color:#ed7413}.ms-task strong,.ms-task small,.ms-task em{display:block}.ms-task strong{font-size:10px}.ms-task small{font-size:9px;color:#777}.ms-task em{display:flex;align-items:center;gap:4px;margin-top:4px;color:#ed7413;font-size:8px}.ms-task-btn{display:block;height:34px;margin:10px 16px;border-radius:17px;background:#ed7413;color:#fff;text-align:center;line-height:34px;font-size:10px}.ms-calendar{border-radius:8px;background:#18253a;color:#fff;padding:16px}.ms-calendar h3{font-size:9px;color:#ff8121}.ms-days{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:8px}.ms-agenda{display:flex;align-items:center;gap:8px;margin-top:12px;border-radius:6px;background:#26344b;padding:8px}.ms-agenda>span{font-size:18px}.ms-agenda strong,.ms-agenda small{display:block;font-size:9px}@media(max-width:900px){.ms-stats{grid-template-columns:repeat(2,1fr)}.ms-grid{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}
