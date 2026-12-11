import {useState} from "react";
import LiveMap from "./LiveMap";
import {Timeline,Legend,Delay,stat} from "./Shared";
import {roadOf,registerBus,updateBus,deleteBus,busToForm,notify,myBuses,codeOf,addParent,removeParent,releaseKid,stamp} from "./store";
import {t} from "./i18n";
const F=[["bus","Bus number (KA 01 F 1234)"],["cap","Seats"],["route","Route name (Route 14)"],["area","Area / locality"],["driver","Driver name"],["dph","Driver phone"],["cond","Conductor name"],["cph","Conductor phone"]];
export default function AdminPortal({s,force}){
 const sc=s.sess.school,mine=myBuses(s),[ac,setAc]=useState(0),[g,setG]=useState({}),[msg,setMsg]=useState(""),[edit,setEdit]=useState(null),[del,setDel]=useState(null),[pf,setPf]=useState({name:"",phone:""}),[pm,setPm]=useState(""),[dp,setDp]=useState(null);
 const i=mine.includes(ac)?ac:mine[0],r=s.routes[i],m=s.sims[i],kids=s.kids.filter(k=>k.i===i),on=kids.filter(k=>k.s==="on"||k.s==="done").length;
 const roster=s.reg.roster.filter(x=>x.school===sc),denied=s.reg.denied.filter(x=>x.school===sc);
 const save=()=>{const f={...g,school:sc},x=edit===null?registerBus(s,f):updateBus(s,edit,f);setMsg(x);if(x.startsWith("✅")){setG({});setEdit(null)}force()};
 const test=()=>{notify(s,{aud:["School Admin"],school:sc,to:[s.cfg.adminMail],type:"ok",subject:t("SchoolBus Connect test email"),text:t("This is a test notification from SchoolBus Connect.")});force()};
 return(<section className="wrap">
  <div className="card" style={{marginBottom:16}}><h2>🏫 {sc}</h2><p className="note">{t("School code")}: <b>{codeOf(sc)}</b> · {t("Only parents, drivers and staff of this registered school can use this portal.")}</p>
   <h2 style={{marginTop:12}}>{t("📧 Admin notifications")}</h2><p className="note">{t("Emergency (SOS), late-student, feedback and complaint alerts pop up here and are emailed to this Gmail.")}</p>
   <div className="row"><input type="email" style={{margin:0,flex:3}} placeholder={t("Admin Gmail (e.g. admin@gmail.com)")} value={s.cfg.adminMail} onChange={e=>{s.cfg.adminMail=e.target.value;force()}}/><button className="btn" style={{flex:1}} onClick={test}>{t("Send test")}</button></div></div>
  <div className="card" style={{marginBottom:16}}><h2>{t("📡 Live fleet tracking")} <span className="sim">{t("SIMULATION")}</span></h2>
   {r?<><div className="schools" style={{marginBottom:12}}>{mine.map(k=><button key={k} className={"school"+(k===i?" on":"")} onClick={()=>setAc(k)}><b>🚌 {s.routes[k].bus}</b><span className="note">{s.routes[k].route.split(" · ")[0]}</span><br/><Delay m={s.sims[k]}/></button>)}</div>
   <div className="grid g2"><div><div style={{fontWeight:600,marginBottom:4}}>{t("Bus {b}",{b:r.bus})} · {stat(r,m).where}</div>
    <div className="note" style={{marginBottom:10}}>{r.school} · {t("Driver")}: {r.driver} · {t("Conductor")}: {r.cond} · {m.wait>0?t("⏳ waiting for {n}",{n:m.waitFor}):t("{n} km/h",{n:Math.round(m.kmh)})} · {t("Students: {a} on board of {b} registered",{a:on,b:kids.length})}</div><Legend/><Timeline r={r} m={m}/></div>
    <div><LiveMap r={r} m={m} road={roadOf(s,i)}/></div></div></>:<div className="note">{t("No buses registered for your school yet.")}</div>}</div>
  <div className="grid g2" style={{alignItems:"start",marginBottom:16}}>
   <div className="card"><h2>{t("👪 Registered parents & students")}</h2>
    <p className="note">{t("Only parents added here can create an account. Each parent can register only one student, and a student can never be registered twice.")}</p>
    <div className="row"><input placeholder={t("Parent name")} value={pf.name} onChange={e=>setPf({...pf,name:e.target.value})}/><input type="tel" placeholder={t("Parent phone (10 digits)")} value={pf.phone} onChange={e=>setPf({...pf,phone:e.target.value})}/></div>
    <button className="btn" style={{width:"100%"}} onClick={()=>{const o=addParent(s,pf.name,pf.phone);setPm(o);if(o.startsWith("✅"))setPf({name:"",phone:""});force()}}>{t("Register parent")}</button><p className="note">{pm}</p>
    {roster.map(x=>{const acc=s.reg.parents.find(p=>p.school===sc&&p.phone===x.phone),kid=acc&&s.kids.find(k=>k.parent===acc.id);
     return<div key={x.phone} className="notif"><b>{x.name}</b> · {x.phone}<br/><span className="note">{acc?t("Account created"):t("Account not created yet")} · {kid?`🎒 ${kid.n} · ${t("Class")} ${kid.c} · #${kid.roll} · ${t("Bus {b}",{b:kid.bus})}`:t("No student registered")}</span><br/>
      {kid&&<><button className="tab" onClick={()=>{releaseKid(s,kid);force()}}>{t("Release student")}</button>{" "}</>}
      {dp===x.phone?<><button className="tab" style={{background:"var(--red)",color:"#fff"}} onClick={()=>{removeParent(s,x.phone);setDp(null);force()}}>{t("Confirm remove")}</button> <button className="tab" onClick={()=>setDp(null)}>{t("No")}</button></>:<button className="tab" onClick={()=>setDp(x.phone)}>{t("Remove parent")}</button>}</div>})}</div>
   <div className="card"><h2>{t("🔒 Blocked registration attempts")}</h2>
    {denied.length?denied.map(d=><div key={d.id} className="notif"><span className="tag sos">{t("Denied")}</span><b>{d.student}</b> · #{d.roll}<div className="note">{t("Tried by")}: {d.by} · {stamp(d.time)}</div></div>):<div className="note">{t("No blocked attempts. If someone tries to register a student who is already registered, the request is denied and shown here.")}</div>}</div></div>
  <div className="grid g2" style={{alignItems:"start"}}>
   <div className="card"><h2>{edit===null?t("🚌 Register bus & allocate route"):t("✏️ Edit bus {b}",{b:s.routes[edit]?s.routes[edit].bus:""})}</h2>
    <input disabled value={sc}/>
    {F.map(([k,p])=><input key={k} placeholder={t(p)} value={g[k]||""} onChange={e=>setG({...g,[k]:e.target.value})}/>)}
    <textarea rows="5" placeholder={t("Stops in order, one per line: Stop name, HH:MM, latitude, longitude\n(lat/lng optional · last line = school)")} value={g.stops||""} onChange={e=>setG({...g,stops:e.target.value})}/>
    <div className="row"><button className="btn" onClick={save}>{edit===null?t("Register bus"):t("Save changes")}</button>{edit!==null&&<button className="btn ghost" style={{color:"var(--ink)"}} onClick={()=>{setEdit(null);setG({});setMsg("")}}>{t("Cancel")}</button>}</div><p className="note">{msg}</p></div>
   <div className="card"><h2>{t("Allocated buses")}</h2>{mine.map(k=>{const x=s.routes[k];return<div key={k} className="notif"><b>🚌 {x.bus}</b> · {x.school}<br/><span className="note">{x.route} · {t("{n} stops",{n:x.stops.length})}{x.cap&&` · ${t("{n} seats",{n:x.cap})}`}<br/>{t("Driver")}: {x.driver} ({x.dph||"-"})<br/>{t("Conductor")}: {x.cond} ({x.ph})</span><br/>
    <button className="tab" onClick={()=>{setEdit(k);setG(busToForm(x));setMsg("")}}>{t("✏️ Edit")}</button>{" "}
    {del===k?<><button className="tab" style={{background:"var(--red)",color:"#fff"}} onClick={()=>{setMsg(deleteBus(s,k));setDel(null);setEdit(null);force()}}>{t("Confirm delete")}</button> <button className="tab" onClick={()=>setDel(null)}>{t("No")}</button></>:<button className="tab" onClick={()=>setDel(k)}>{t("🗑️ Delete")}</button>}</div>})}</div></div></section>)}
