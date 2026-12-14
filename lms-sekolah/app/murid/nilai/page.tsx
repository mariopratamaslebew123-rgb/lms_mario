import Icon from "../icons";

export default function MuridNilai() {
  const rows=[
    ["Matematika Dasar","85","88","86.5","Lulus"],
    ["Fisika Dasar","78","82","80.0","Lulus"],
    ["Sejarah Kebudayaan","92","95","93.5","Lulus"],
    ["Bahasa Inggris","60","70","65.0","Remedial"],
  ];
  return <div className="mn-page"><h1>Nilai Akademik</h1><p>Rekapitulasi nilai assessment, tugas, dan nilai akhir Anda.</p>
    <div className="mn-summary"><article><span>Rata-rata Nilai</span><strong>88.5</strong></article><article><span>Mata Pelajaran</span><strong>8</strong></article><article><span>Status</span><strong>Terbaik</strong></article></div>
    <section className="mn-card"><header><h2>Rincian Nilai</h2><button><Icon name="download" size={14}/>Ekspor</button></header><div className="mn-row mn-head"><span>Mata Pelajaran</span><span>Assessment</span><span>Tugas</span><span>Nilai Akhir</span><span>Status</span></div>{rows.map(r=><div className="mn-row" key={r[0]}><strong>{r[0]}</strong><span>{r[1]}</span><span>{r[2]}</span><strong>{r[3]}</strong><b className={r[4].toLowerCase()}>{r[4]}</b></div>)}</section>
  <style>{`.mn-page{max-width:1180px}.mn-page>h1{margin:0;font-family:Georgia,serif;font-size:28px}.mn-page>p{margin:6px 0 18px;font-size:12px;color:#777}.mn-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:16px}.mn-summary article{border:1px solid #eaded6;border-radius:8px;background:#fff;padding:16px}.mn-summary span{display:block;font-size:9px;color:#777}.mn-summary strong{display:block;margin-top:8px;font-family:Georgia,serif;font-size:22px}.mn-card{border:1px solid #eaded6;border-radius:8px;background:#fff;overflow:hidden}.mn-card header{height:58px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eaded6;padding:0 16px}.mn-card h2{margin:0;font-size:14px}.mn-card header button{display:flex;align-items:center;gap:6px;height:34px;border:1px solid #ed7413;border-radius:5px;background:#fff;color:#ed7413;font-size:10px}.mn-row{display:grid;grid-template-columns:2fr 1fr 1fr 1fr .8fr;align-items:center;min-height:64px;border-bottom:1px solid #eee5e0;padding:0 16px;font-size:11px}.mn-head{min-height:40px;background:#fffaf7;font-size:9px;text-transform:uppercase;color:#777}.mn-row b{justify-self:start;padding:4px 8px;border-radius:5px;background:#ddefdf;color:#398653;font-size:9px}.mn-row b.remedial{background:#f3d6d4;color:#bd5555}@media(max-width:700px){.mn-summary{grid-template-columns:1fr}.mn-row{grid-template-columns:1.6fr .7fr .7fr}.mn-row>*:nth-child(5){display:none}}`}</style></div>;
}
