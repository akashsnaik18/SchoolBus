import {useState} from "react";
import LiveMap from "./LiveMap";
import {roadOf,submitLate,lateStatus,stamp,myKid} from "./store";
import {Timeline,Legend,Alerts,stat} from "./Shared";
import {t} from "./i18n";
// Parent portal = live tracking of the parent's ONE registered student + "my child will be late" message to the driver.
export default function ParentPortal({s,force,go}){
 const k=myKid(s),[f,setF]=useState({mins:5,msg:""}),[out,setOut]=useState("");
 if(!k)return(<main className="wrap"><div className="card" style={{maxWidth:520,margin:"0 auto"}}><h2>{t("Welcome, {n}",{n:s.sess.name})}</h2><p className="note">{t("No student is registered for your account yet. Register your student in the Student portal to see the live bus.")}</p><button className="btn" onClick={()=>go("stu")}>{t("Go to Student portal")}</button></div></main>);
 const r=s.routes[k.i],m=s.sims[k.i],up=(a,v)=>setF({...f,[a]:v});
 const send=()=>{const o=submitLate(s,{kid:s.kids.indexOf(k),...f});setOut(o);if(o.startsWith("✅"))setF({mins:5,msg:""});force()};
 const mine=s.late.filter(x=>x.kid===k.n&&x.bus===k.bus).slice(0,5);
 return(<main className="wrap">
  <div className="row" style={{alignItems:"center",marginBottom:8}}><b>{t("Parent portal")} · {k.n}</b><div style={{textAlign:"right",flex:"none"}}><span className="sim">{t("SIMULATION")}</span></div></div>
  <div className="grid g2">
   <div className="card"><div className="note">{r.school} — {r.route}</div>
    <div className="status" style={{margin:"6px 0 4px"}}><span className="big">{m.delay>0?t("{n} min late",{n:m.delay}):t("On time")}</span><span className={"pill "+(m.delay>2?"late":"ok")}>{m.delay>2?t("Delayed"):t("Running well")}</span></div>
    <div style={{fontWeight:600,marginBottom:6}}>{stat(r,m).where}</div>
    <div className="note" style={{marginBottom:12}}>{m.wait>0?t("⏳ Waiting at the stop for {n} (max 5 min)",{n:m.waitFor}):t("🚌 Speed {n} km/h",{n:Math.round(m.kmh)})}</div>
    <Legend/><Timeline r={r} m={m}/></div>
   <div className="grid" style={{alignContent:"start"}}>
    <div className="card"><h2>{t("Live bus location")}</h2><LiveMap r={r} m={m} road={roadOf(s,k.i)}/></div>
    <div className="card"><h2>{t("⏰ My child will be late")}</h2>
     <p className="note">{t("This message goes to the bus driver and the school admin. The bus waits at the stop for up to 5 minutes.")}</p>
     <div className="notif">{t("Student")}: <b>{k.n}</b> · {t("Bus {b}",{b:k.bus})} · {t("pickup")} {k.stop}</div>
     <select value={f.mins} onChange={e=>up("mins",+e.target.value)}>{[1,2,3,4,5].map(n=><option key={n} value={n}>{t("Please wait {n} min (max 5)",{n})}</option>)}</select>
     <textarea rows="2" placeholder={t("Message to the driver (optional)")} value={f.msg} onChange={e=>up("msg",e.target.value)}/>
     <button className="btn" style={{width:"100%"}} onClick={send}>{t("Send to driver")}</button>
     {out&&<p className="note">{out}</p>}
     {mine.map(x=><div key={x.id} className="notif"><span className="tag late">{t("Late")}</span>{x.msg}
      <div className="note">{stamp(x.time)} · {lateStatus(s,x)}</div>
      {x.replies.map((q,i)=><div key={i} className="m" style={{marginTop:6}}><b>{t(q.by)}:</b> {q.text}</div>)}</div>)}</div>
    <div className="card"><h2>{t("👧 Child alerts")}</h2><Alerts feed={s.feed.filter(x=>x.parent===s.sess.parentId)}/></div>
   </div></div></main>)}
