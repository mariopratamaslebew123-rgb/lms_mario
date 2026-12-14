"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon,{type IconName} from "./icons";
import "./kurikulum.css";
import "../kepala-sekolah/kepala.css";

const menu:{name:string;href:string;icon:IconName}[]=[
 {name:"Dashboard",href:"/kurikulum",icon:"dashboard"},
 {name:"Kelas",href:"/kurikulum/kelas",icon:"kelas"},
 {name:"Mata Pelajaran",href:"/kurikulum/mata-pelajaran",icon:"subject"},
 {name:"Materi",href:"/kurikulum/materi",icon:"book"},
 {name:"Assessment",href:"/kurikulum/assessment",icon:"chart"},
 {name:"Nilai",href:"/kurikulum/nilai",icon:"star"},
 {name:"Laporan",href:"/kurikulum/laporan",icon:"report"},
];

export default function KurikulumLayout({children}:{children:ReactNode}){
 const pathname=usePathname();const [open,setOpen]=useState(false);
 const active=(href:string)=>href==="/kurikulum"?pathname===href:pathname.startsWith(href);
 return <div className="ku-layout">
  <aside className={`ku-sidebar ${open?"open":""}`}>
   <div className="ku-brand"><span><Icon name="subject" size={22}/></span><div><strong>KURIKULUM</strong><small>ACADEMIC MANAGEMENT</small></div></div>
   <nav>{menu.map(item=><Link key={item.href} href={item.href} className={active(item.href)?"active":""} onClick={()=>setOpen(false)}><Icon name={item.icon} size={18}/>{item.name}</Link>)}</nav>
   <div className="ku-bottom"><Link href="/kurikulum/profil"><Icon name="person" size={18}/>Profil</Link></div>
  </aside>
  {open&&<button className="ku-backdrop" aria-label="Tutup menu" onClick={()=>setOpen(false)}/>}
  <div className="ku-main">
   <header className="ku-header"><button className="ku-burger" onClick={()=>setOpen(true)} aria-label="Buka menu"><Icon name="menu" size={22}/></button><label className="ku-search"><Icon name="search" size={16}/><input placeholder="Cari data akademik..."/></label><div className="ku-actions"><button><Icon name="bell" size={18}/></button><button><Icon name="settings" size={18}/></button><span className="ku-avatar">BS</span></div></header>
   <main className="ku-content">{children}</main>
  </div>
 </div>
}
