"use client";

import { useEffect, useMemo, useState } from "react";
import Icon from "../icons";
import "./assessment.css";

type Assessment = { id: string; title: string; detail: string; subject: string; className: string; schedule: string; participant: string; status: "Aktif"|"Koreksi"|"Terjadwal"|"Draft" };

export default function GuruAssessmentPage() {
  const [data,setData]=useState<Assessment[]>([]);
  const [subject,setSubject]=useState("Semua Mata Pelajaran");
  const [className,setClassName]=useState("Semua Kelas");
  const [status,setStatus]=useState("Semua Status");
  const [editId,setEditId]=useState("");
  const [formOpen,setFormOpen]=useState(false);
  const [title,setTitle]=useState("");
  const [detail,setDetail]=useState("");
  const [itemStatus,setItemStatus]=useState<Assessment["status"]>("Draft");
  const [formSubject,setFormSubject]=useState("Matematika Wajib");
  const [formClass,setFormClass]=useState("X MIPA 1");
  const [schedule,setSchedule]=useState("");
  const [formError,setFormError]=useState("");
  const [saving,setSaving]=useState(false);

  async function load(){try{const r=await fetch("/api/guru/assessment",{cache:"no-store"});const j=await r.json();if(!r.ok||!j.success)throw new Error(j.message||"Assessment gagal dimuat.");setData(j.data);}catch(error){setFormError(error instanceof Error?error.message:"Assessment gagal dimuat.");}}
  useEffect(()=>{
    let active=true;
    fetch("/api/guru/assessment",{cache:"no-store"})
      .then(async r=>{
        const j: {success:boolean;message?:string;data?:Assessment[]} = await r.json();
        if(!r.ok||!j.success) throw new Error(j.message||"Assessment gagal dimuat.");
        return j.data||[];
      })
      .then(items=>{if(active)setData(items);})
      .catch(error=>{if(active)setFormError(error instanceof Error?error.message:"Assessment gagal dimuat.");});
    return ()=>{active=false;};
  },[]);
  const filtered=useMemo(()=>{
    const subjectQuery=subject.trim().toLowerCase();
    const classQuery=className.trim().toLowerCase();
    const showAllSubjects=!subjectQuery||subjectQuery==="semua mata pelajaran";
    const showAllClasses=!classQuery||classQuery==="semua kelas";
    return data.filter(i=>
      (showAllSubjects||i.subject.toLowerCase().includes(subjectQuery)) &&
      (showAllClasses||i.className.toLowerCase().includes(classQuery)) &&
      (status==="Semua Status"||i.status===status)
    );
  },[data,subject,className,status]);

  function edit(i:Assessment){setEditId(i.id);setFormOpen(true);setTitle(i.title);setDetail(i.detail);setItemStatus(i.status);setFormSubject(i.subject);setFormClass(i.className);setSchedule(i.schedule==="Belum dijadwalkan"?"":i.schedule);setFormError("");}
  async function save(){
    if(!title.trim()){setFormError("Judul assessment wajib diisi.");return;}
    if(!formSubject.trim()){setFormError("Mata pelajaran wajib diisi.");return;}
    if(!formClass.trim()){setFormError("Nama kelas wajib diisi.");return;}
    setSaving(true);setFormError("");
    try {
      const r=await fetch(editId?`/api/guru/assessment/${editId}`:"/api/guru/assessment",{method:editId?"PUT":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({title:title.trim(),detail,subject:formSubject.trim(),className:formClass.trim(),schedule:schedule||"Belum dijadwalkan",status:itemStatus})});
      const json=await r.json();if(!r.ok||!json.success)throw new Error(json.message||"Assessment gagal disimpan.");
      setEditId("");setFormOpen(false);setTitle("");setDetail("");await load();
    } catch(error){setFormError(error instanceof Error?error.message:"Assessment gagal disimpan.");}
    finally{setSaving(false);}
  }
  async function remove(i:Assessment){if(!window.confirm(`Hapus assessment ${i.title}?`))return;try{const r=await fetch(`/api/guru/assessment/${i.id}`,{method:"DELETE"});const json=await r.json();if(!r.ok||!json.success)throw new Error(json.message||"Assessment gagal dihapus.");await load();}catch(error){setFormError(error instanceof Error?error.message:"Assessment gagal dihapus.");}}

  return <div className="ga-page"><div className="ga-heading"><div><h1>Manajemen Assessment</h1><p>Buat, jadwalkan, dan pantau evaluasi pembelajaran kelas Anda.</p></div><button type="button" className="ga-primary" onClick={()=>{setEditId("");setTitle("");setDetail("");setSchedule("");setFormOpen(true);setFormError("");}}><Icon name="plus" size={17}/>Buat Assessment Baru</button></div>
    {formOpen&&<section className="ga-filter"><strong>{editId?"Edit Assessment":"Assessment Baru"}</strong><div className="ga-form-grid"><input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Judul assessment"/><input value={detail} onChange={e=>setDetail(e.target.value)} placeholder="Detail assessment"/><input value={formSubject} onChange={e=>setFormSubject(e.target.value)} placeholder="Nama mata pelajaran"/><input value={formClass} onChange={e=>setFormClass(e.target.value)} placeholder="Nama kelas"/><input value={schedule} onChange={e=>setSchedule(e.target.value)} placeholder="Jadwal assessment"/><select value={itemStatus} onChange={e=>setItemStatus(e.target.value as Assessment["status"])}><option>Draft</option><option>Aktif</option><option>Koreksi</option><option>Terjadwal</option></select><button type="button" onClick={save} disabled={saving}>{saving?"Menyimpan...":"Simpan"}</button><button type="button" className="ga-cancel" onClick={()=>{setFormOpen(false);setEditId("");setFormError("");}}>Batal</button></div>{formError&&<p role="alert" className="ga-error">{formError}</p>}</section>}
    <section className="ga-stats"><article className="ga-stat"><div><strong>Assessment Aktif</strong><p><b>{data.filter(i=>i.status==="Aktif").length}</b> assessment aktif</p></div><Icon name="calendar" size={22}/></article><article className="ga-stat"><div><strong>Menunggu Koreksi</strong><p><b>{data.filter(i=>i.status==="Koreksi").length}</b> menunggu koreksi</p></div><Icon name="clock" size={22}/></article><article className="ga-stat"><div><strong>Total Assessment</strong><p><b>{data.length}</b> tercatat</p></div><Icon name="trend" size={22}/></article></section>
    <section className="ga-filter"><strong>Mata Pelajaran &amp; Kelas</strong><div className="ga-filter-row"><label><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Semua Mata Pelajaran"/></label><label><input value={className} onChange={e=>setClassName(e.target.value)} placeholder="Semua Kelas"/></label><label><select value={status} onChange={e=>setStatus(e.target.value)}><option>Semua Status</option><option>Aktif</option><option>Koreksi</option><option>Terjadwal</option><option>Draft</option></select></label></div></section>
    {!formOpen&&formError&&<p role="alert" className="ga-error">{formError}</p>}
    <section className="ga-table-card"><div className="ga-table"><div className="ga-row ga-head"><span>Assessment</span><span>Mapel &amp; Kelas</span><span>Jadwal</span><span>Peserta</span><span>Status</span><span>Aksi</span></div>{filtered.map(i=><div className="ga-row" key={i.id}><div className="ga-title"><strong>{i.title}</strong><small>{i.detail}</small></div><div><strong>{i.className}</strong><small>{i.subject}</small></div><span>{i.schedule}</span><span>{i.participant}</span><span><b className={`ga-status ${i.status.toLowerCase()}`}>{i.status}</b></span><div className="ga-actions"><button type="button" aria-label={`Edit ${i.title}`} onClick={()=>edit(i)}><Icon name="edit" size={16}/></button><button type="button" aria-label={`Hapus ${i.title}`} onClick={()=>remove(i)}><Icon name="trash" size={16}/></button></div></div>)}{filtered.length===0&&<p className="ga-empty">Belum ada assessment.</p>}</div></section></div>;
}
