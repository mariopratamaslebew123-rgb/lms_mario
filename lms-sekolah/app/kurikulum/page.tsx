import Icon from "./icons";
import type { IconName } from "./icons";

const stats: [string, string, string, IconName][] = [
 ["1.248","Total Siswa","↑ +34 dari semester lalu","kelas"],
 ["98.2%","Kehadiran Guru","↑ +1.8% rata-rata minggu ini","person"],
 ["A (Unggul)","Akreditasi","Valid hingga Okt 2026","star"],
];

export default function KurikulumDashboard(){
 return <div className="ku-page"><div className="ku-heading"><div><h1>Executive Dashboard</h1><p>Ringkasan performa dan metrik operasional sekolah hari ini.</p></div><button className="ku-primary"><Icon name="plus" size={15}/>Buat Tugas Baru</button></div>
 <section className="kd-stats">{stats.map(([value,label,detail,icon])=><article key={value}><div><span>{label}</span><Icon name={icon} size={18}/></div><strong>{value}</strong><small>{detail}</small></article>)}</section>
 <section className="kd-grid"><article className="kd-card"><header><h2>Tren Nilai Akademik</h2><button>Semester Ganjil</button></header><div className="kd-chart">{[38,46,42,55,68,62,76,82].map((h,i)=><i key={i} style={{height:`${h}%`}}/>)}</div></article><article className="kd-card"><header><h2>Perlu Perhatian</h2><b>3 Baru</b></header><div className="kd-alert"><span>!</span><div><strong>Absensi Guru Rendah</strong><p>Guru Fisika kelas XII IPA 2 tidak hadir 3 hari berturut-turut.</p></div></div><div className="kd-alert"><span>📅</span><div><strong>Jadwal Bentrok</strong><p>Konflik penggunaan lab komputer.</p></div></div></article></section>
 <style>{`.kd-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:16px}.kd-stats article{height:112px;border:1px solid #eaded5;border-radius:8px;background:#fff;padding:16px}.kd-stats article>div{display:flex;justify-content:space-between;color:#777;font-size:9px;text-transform:uppercase}.kd-stats strong{display:block;margin-top:14px;font-family:Georgia,serif;font-size:24px}.kd-stats small{display:block;margin-top:7px;color:#777;font-size:9px}.kd-grid{display:grid;grid-template-columns:1.6fr 1fr;gap:16px}.kd-card{border:1px solid #eaded5;border-radius:8px;background:#fff;padding:16px}.kd-card header{display:flex;justify-content:space-between;border-bottom:1px solid #eaded5;padding-bottom:12px}.kd-card h2{margin:0;font-size:14px}.kd-card header button{border:1px solid #eaded5;border-radius:5px;background:#fff;font-size:9px}.kd-card header b{padding:4px 8px;border-radius:10px;background:#f1d8d5;font-size:9px}.kd-chart{height:220px;display:flex;align-items:flex-end;gap:18px;padding:20px 10px 0}.kd-chart i{flex:1;border-radius:4px 4px 0 0;background:linear-gradient(#e9a268,#f1dfc8)}.kd-alert{display:flex;gap:10px;padding:12px 0;border-bottom:1px solid #eee}.kd-alert>span{width:30px;height:30px;display:grid;place-items:center;border-radius:50%;background:#f4dcd8}.kd-alert strong{font-size:10px}.kd-alert p{margin:4px 0;font-size:9px;color:#777}@media(max-width:800px){.kd-stats,.kd-grid{grid-template-columns:1fr}}`}</style></div>
}
