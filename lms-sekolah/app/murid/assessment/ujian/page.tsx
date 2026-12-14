"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "../../icons";

export default function UjianSiswaPage() {
  const [answer, setAnswer] = useState("");
  const answers = ["B. J. Habibie", "Megawati Soekarnoputri", "Jokowi Dodo", "Soeharto"];

  return (
    <div className="mu-page">
      <header className="mu-top">
        <strong>Privilege E-learning</strong>
        <div><b>Kuis Tengah Semester</b><span><Icon name="clock" size={14}/>59:41</span></div>
        <div className="mu-user"><small>Budi Santoso</small><strong>BS</strong></div>
      </header>
      <div className="mu-progress"><span><b>Progres Pengerjaan</b><small>12 dari 40 Soal Terjawab</small></span><div><i /></div></div>
      <div className="mu-layout">
        <section className="mu-question">
          <b>SOAL NOMOR 13</b>
          <h1>Tebak presiden Indonesia yang ke 3</h1>
          <div className="mu-photo">BJ</div>
          <div className="mu-options">
            {answers.map((item, index) => (
              <button key={item} className={answer === item ? "selected" : ""} onClick={() => setAnswer(item)}>
                <span>{String.fromCharCode(65 + index)}</span>{item}
              </button>
            ))}
          </div>
        </section>
        <aside className="mu-nav">
          <h2>Navigasi Soal</h2>
          <div className="mu-numbers">
            {Array.from({ length: 40 }, (_, i) => i + 1).map((n) => (
              <button key={n} className={n === 13 ? "current" : n < 13 ? "done" : ""}>{n}</button>
            ))}
          </div>
          <button className="mu-submit">Selesaikan Ujian</button>
          <button className="mu-help"><Icon name="help" size={15}/>Butuh Bantuan?</button>
        </aside>
      </div>
      <footer className="mu-actions">
        <Link href="/murid/assessment" className="mu-prev">Sebelumnya</Link>
        <button className="mu-next">Selanjutnya &gt;</button>
      </footer>
      <style>{`
        .mu-page{max-width:1180px}.mu-top{height:54px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #eaded6}.mu-top>strong{color:#ed7413;font-family:Georgia,serif}.mu-top>div{display:flex;align-items:center;gap:14px}.mu-top>div span{display:flex;align-items:center;gap:5px;background:#ed7413;color:#fff;padding:7px 10px;border-radius:5px;font-size:10px}.mu-user small{font-size:9px}.mu-user strong{width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:#dfe8ef;font-size:10px}.mu-progress{display:flex;align-items:center;gap:30px;padding:16px 0}.mu-progress>span{width:180px}.mu-progress b,.mu-progress small{display:block;font-size:9px}.mu-progress small{margin-top:4px;color:#777}.mu-progress>div{flex:1;height:6px;border-radius:5px;background:#eee}.mu-progress i{display:block;width:30%;height:100%;border-radius:5px;background:#ed7413}.mu-layout{display:grid;grid-template-columns:minmax(0,1fr) 220px;gap:16px}.mu-question{min-height:520px;border:1px solid #eaded6;border-radius:8px;background:#fff;padding:24px}.mu-question>b{display:inline-block;padding:5px 8px;border-radius:12px;background:#fff1df;color:#ed7413;font-size:9px}.mu-question h1{margin:12px 0;font-family:Georgia,serif;font-size:22px}.mu-photo{height:260px;display:grid;place-items:center;background:#bfc4c7;border-radius:8px;color:#eee;font-family:Georgia,serif;font-size:72px}.mu-options{display:grid;gap:10px;margin-top:14px}.mu-options button{height:48px;display:flex;align-items:center;gap:10px;border:1px solid #ddd1cc;border-radius:7px;background:#fff;text-align:left;font-size:11px}.mu-options button span{width:24px;height:24px;display:grid;place-items:center;margin-left:8px;border:1px solid #ddd1cc;border-radius:6px}.mu-options button.selected{border-color:#ed7413;background:#fff5ed}.mu-nav{border:1px solid #eaded6;border-radius:8px;background:#fff;padding:14px}.mu-nav h2{margin:0 0 12px;font-size:12px}.mu-numbers{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}.mu-numbers button{height:26px;border:1px solid #eee;border-radius:4px;background:#fff;font-size:9px}.mu-numbers button.done{background:#e8dfe0}.mu-numbers button.current{border-color:#ed7413;background:#fff1df;color:#ed7413}.mu-submit{width:100%;height:38px;margin-top:14px;border:0;border-radius:6px;background:#1d3558;color:#fff;font-size:10px}.mu-help{width:100%;height:36px;margin-top:8px;display:flex;align-items:center;justify-content:center;gap:5px;border:0;background:#fff;font-size:9px}.mu-actions{display:flex;justify-content:space-between;margin-top:16px}.mu-actions a,.mu-actions button{height:38px;border:1px solid #ed7413;border-radius:19px;padding:0 18px;background:#fff;color:#ed7413;font-size:10px}.mu-actions .mu-next{background:#ed7413;color:#fff}@media(max-width:800px){.mu-layout{grid-template-columns:1fr}.mu-nav{order:-1}.mu-photo{height:180px}}
      `}</style>
    </div>
  );
}
