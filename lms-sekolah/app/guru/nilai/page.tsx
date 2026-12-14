"use client";

import { useEffect, useState } from "react";
import Icon from "../icons";
import "./nilai.css";

type Grade={_id:string;name:string;nim:string;assessment:number;task:number;final:number;status:string};

export default function GuruNilaiPage(){
 const [data,setData]=useState<Grade[]>([]);
 const [editId,setEditId]=useState("");
 const [formOpen,setFormOpen]=useState(false);
 const [name,setName]=useState("");
 const [nim,setNim]=useState("");
 const [assessment,setAssessment]=useState(0);
 const [task,setTask]=useState(0);
 const [error,setError]=useState("");
 const [saving,setSaving]=useState(false);
 async function load(){
  const r=await fetch("/api/guru/nilai",{cache:"no-store"});
  const j: {success:boolean;message?:string;data?:Grade[]} = await r.json();
  if(!r.ok||!j.success)throw new Error(j.message||"Nilai gagal dimuat.");
  setData(j.data||[]);
 }
 useEffect(()=>{
  let active=true;
  fetch("/api/guru/nilai",{cache:"no-store"})
   .then(async r=>{const j: {success:boolean;message?:string;data?:Grade[]} = await r.json();if(!r.ok||!j.success)throw new Error(j.message||"Nilai gagal dimuat.");return j.data||[];})
   .then(items=>{if(active)setData(items);})
   .catch((e:unknown)=>{if(active)setError(e instanceof Error?e.message:"Nilai gagal dimuat.");});
  return ()=>{active=false;};
 },[]);
 function edit(g:Grade){setEditId(g._id);setFormOpen(true);setName(g.name);setNim(g.nim);setAssessment(g.assessment);setTask(g.task);setError("");}
 async function save(){
  if(!name.trim()||!nim.trim()){setError("Nama siswa dan NIM wajib diisi.");return;}
  if([assessment,task].some(score=>score<0||score>100)){setError("Nilai harus berada di antara 0 sampai 100.");return;}
  setSaving(true);setError("");
  try{const r=await fetch(editId?`/api/guru/nilai/${editId}`:"/api/guru/nilai",{method:editId?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,nim,assessment,task,subject:"Matematika Dasar",className:"Kelas A - Reguler"})});const json=await r.json();if(!r.ok||!json.success)throw new Error(json.message||"Nilai gagal disimpan.");setEditId("");setFormOpen(false);setName("");setNim("");setAssessment(0);setTask(0);await load();}
  catch(e){setError(e instanceof Error?e.message:"Nilai gagal disimpan.");}finally{setSaving(false);}
 }
 async function remove(g:Grade){if(!window.confirm(`Hapus nilai ${g.name}?`))return;try{const r=await fetch(`/api/guru/nilai/${g._id}`,{method:"DELETE"});const json=await r.json();if(!r.ok||!json.success)throw new Error(json.message||"Nilai gagal dihapus.");await load();}catch(e){setError(e instanceof Error?e.message:"Nilai gagal dihapus.");}}
 function exportGrades(){const csv=[["Nama","NIM","Assessment","Tugas","Nilai Akhir","Status"],...data.map(g=>[g.name,g.nim,g.assessment,g.task,g.final,g.status])].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");const url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="rekap-nilai.csv";a.click();window.setTimeout(()=>URL.revokeObjectURL(url),0);}
 return <div className="gv-page"><div className="gv-heading"><div><h1>Rekapitulasi Nilai Akademik</h1><p>Kelola dan pantau pencapaian akademik mahasiswa/siswa.</p></div><div className="gv-tools"><button type="button" onClick={exportGrades}><Icon name="download" size={15}/>Export Laporan</button><button type="button" className="generate" onClick={()=>{setEditId("");setName("");setNim("");setAssessment(0);setTask(0);setError("");setFormOpen(true);}}><Icon name="plus" size={15}/>Tambah Nilai</button></div></div>
 {formOpen&&<section className="gv-filter"><strong>{editId?"Edit Nilai":"Nilai Baru"}</strong><div className="gv-filter-row gv-grade-form"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Nama siswa"/><input value={nim} onChange={e=>setNim(e.target.value)} placeholder="NIM"/><label>Assessment<input type="number" min="0" max="100" value={assessment} onChange={e=>setAssessment(Number(e.target.value))}/></label><label>Tugas<input type="number" min="0" max="100" value={task} onChange={e=>setTask(Number(e.target.value))}/></label><div className="gv-grade-actions"><button type="button" onClick={save} disabled={saving}>{saving?"Menyimpan...":"Simpan"}</button><button type="button" className="gv-cancel" onClick={()=>{setFormOpen(false);setEditId("");setName("");setNim("");setAssessment(0);setTask(0);setError("");}}>Batal</button></div></div>{error&&<p role="alert" className="gv-error">{error}</p>}</section>}
 {!formOpen&&error&&<p role="alert" className="gv-error">{error}</p>}
 <section className="gv-table-card"><div className="gv-table"><div className="gv-row gv-head"><span>Nama Mahasiswa</span><span>NIM</span><span>Assessment</span><span>Tugas</span><span>Nilai Akhir</span><span>Status</span><span>Aksi</span></div>{data.map(g=><div className="gv-row" key={g._id}><strong>{g.name}</strong><span>{g.nim}</span><span>{g.assessment}</span><span>{g.task}</span><strong>{Number(g.final).toFixed(1)}</strong><span><b className={`gv-status ${g.status.toLowerCase()}`}>{g.status}</b></span><span className="gv-row-actions"><button type="button" onClick={()=>edit(g)} aria-label={`Edit nilai ${g.name}`}><Icon name="edit" size={15}/></button><button type="button" onClick={()=>remove(g)} aria-label={`Hapus nilai ${g.name}`}><Icon name="trash" size={15}/></button></span></div>)}{data.length===0&&<p className="gv-empty">Belum ada nilai. Tekan “Tambah Nilai” untuk membuat data.</p>}</div></section></div>;
}
