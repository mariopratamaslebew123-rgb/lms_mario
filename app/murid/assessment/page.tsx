import Link from "next/link";
import Icon from "../icons";

export default function MuridAssessment() {
  return <div className="ma-page"><h1>Assessment &amp; Ujian</h1><p>Pilih assessment yang tersedia untuk mulai mengerjakan.</p>
    <div className="ma-filter"><select><option>Semua Mata Pelajaran</option></select><select><option>Semua Status</option></select></div>
    <section className="ma-list">
      {[
        ["UJIAN UTAMA","Kuis Tengah Semester - Kalkulus","Matematika","Ibu Ratna","40 Pilihan Ganda","90 Menit","24 Okt 2026, 08:00 WIB","aktif"],
        ["KUIS","Kuis Bab 3: Trigonometri","Matematika","Ibu Ratna","25 Soal","45 Menit","22 Okt 2026","draft"],
        ["EVALUASI","Evaluasi Kalkulus Lanjut","Matematika","Bapak Arif","30 Soal","60 Menit","28 Okt 2026","terjadwal"],
      ].map(a=><article key={a[1]}><span className={`ma-tag ${a[7]}`}>{a[0]}</span><h2>{a[1]}</h2><div className="ma-meta"><span><Icon name="book" size={14}/>Mata Kuliah: <b>{a[2]}</b></span><span><Icon name="person" size={14}/>Dosen: <b>{a[3]}</b></span><span><Icon name="chart" size={14}/>{a[4]}</span><span><Icon name="clock" size={14}/>{a[5]}</span></div><p><Icon name="calendar" size={14}/>Waktu Pelaksanaan: {a[6]}</p>{a[7]==="aktif"?<Link href="/murid/assessment/ujian">Persiapkan <Icon name="arrow" size={13}/></Link>:<button>Lihat Detail</button>}</article>)}
    </section>
  <style>{`.ma-page{max-width:1180px}.ma-page>h1{margin:0;font-family:Georgia,serif;font-size:28px}.ma-page>p{margin:6px 0 18px;font-size:12px;color:#777}.ma-filter{display:flex;gap:10px;margin-bottom:16px}.ma-filter select{height:38px;border:1px solid #ddd1cc;border-radius:6px;background:#fff;padding:0 10px;font-size:11px}.ma-list{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.ma-list article{position:relative;border:1px solid #eaded6;border-radius:8px;background:#fff;padding:16px}.ma-tag{display:inline-block;padding:4px 8px;border-radius:10px;background:#fff1df;color:#ed7413;font-size:8px}.ma-tag.aktif{background:#ffe2c6}.ma-list h2{min-height:42px;margin:12px 0;font-family:Georgia,serif;font-size:16px}.ma-meta{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:9px;color:#777}.ma-meta span{display:flex;align-items:center;gap:5px}.ma-meta b{color:#333}.ma-list p{display:flex;align-items:center;gap:5px;font-size:9px;color:#777}.ma-list a,.ma-list button{display:flex;align-items:center;justify-content:center;gap:5px;width:100%;height:36px;border:1px solid #ed7413;border-radius:18px;background:#fff;color:#ed7413;font-size:10px}.ma-list article:first-child a{background:#ed7413;color:#fff}@media(max-width:900px){.ma-list{grid-template-columns:1fr}}`}</style></div>;
}
