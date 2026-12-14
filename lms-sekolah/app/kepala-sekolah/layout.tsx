"use client";
import {useState,type ReactNode} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import Icon,{type IconName} from "./icons";
import "./kepala.css";

const menu:{name:string;href:string;icon:IconName}[]=[
 {name:"Dashboard",href:"/kepala-sekolah",icon:"dashboard"},
 {name:"Kelas & Siswa",href:"/kepala-sekolah/kelas",icon:"kelas"},
 {name:"Mata Pelajaran",href:"/kepala-sekolah/mata-pelajaran",icon:"subject"},
 {name:"Materi",href:"/kepala-sekolah/materi",icon:"book"},
 {name:"Assessment",href:"/kepala-sekolah/assessment",icon:"chart"},
 {name:"Nilai",href:"/kepala-sekolah/nilai",icon:"star"},
 {name:"Laporan",href:"/kepala-sekolah/laporan",icon:"report"},
];
export default function KepalaLayout({children}:{children:ReactNode}){
 const pathname=usePathname();const [open,setOpen]=useState(false);
 const active=(href:string)=>href==="/kepala-sekolah"?pathname===href:pathname.startsWith(href);
 return <div className="kp-layout">
  <aside className={`kp-sidebar ${open?"open":""}`}><div className="kp-brand"><span><Icon name="kelas" size={23}/></span><div><strong>kepala sekolah</strong><small>Executive Portal</small></div></div>
   <nav>{menu.map(i=><Link key={i.href} href={i.href} className={active(i.href)?"active":""} onClick={()=>setOpen(false)}><Icon name={i.icon} size={18}/>{i.name}</Link>)}</nav>
   <div className="kp-bottom"><Link href="/kepala-sekolah/profil"><Icon name="person" size={18}/>Profil</Link></div>
  </aside>
  {open&&<button className="kp-backdrop" aria-label="Tutup menu" onClick={()=>setOpen(false)}/>}
  <div className="kp-main"><header className="kp-header"><button className="kp-burger" onClick={()=>setOpen(true)} aria-label="Buka menu"><Icon name="menu" size={22}/></button><label className="kp-search"><Icon name="search" size={16}/><input placeholder="Cari data akademik..."/></label><div className="kp-actions"><button><Icon name="bell" size={18}/></button><button><Icon name="settings" size={18}/></button><span>BS</span></div></header><main className="kp-content">{children}</main></div>
 </div>
}
