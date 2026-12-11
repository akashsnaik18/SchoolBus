import {useState} from "react";
import {sendSOS,reportIssue,stamp,busIndex} from "./store";
import {t} from "./i18n";
const KINDS=["Accident","Bus breakdown","Medical emergency","Fire / smoke","Road blocked / heavy traffic","Student safety issue","Other"];
const ISSUES=["Tyre / puncture","Engine / mechanical problem","Door / seat / window damage","Traffic / route problem","Student behaviour","Other"];
// Driver SOS page: emergency SOS + normal bus-issue message. Both are stored in the School Admin "Bus issues" page.
export default function SosPortal({s,force}){
 const[open,setOpen]=useState(false),[kind,setKind]=useState(KINDS[0]),[msg,setMsg]=useState(""),[out,setOut]=useState(""),[ik,setIk]=useState(ISSUES[0]),[im,setIm]=useState(""),[iout,setIout]=useState("");
 const i=busIndex(s,s.sess.bus),by=s.sess.by;if(i<0)return<section className="wrap"><div className="card">{t("Your bus is no longer registered. Please contact the school admin.")}</div></section>;
 const r=s.routes[i],mine=s.issues.filter(x=>x.bus===r.bus&&x.school===r.school).slice(0,5);
 const sos=()=>{setOut(sendSOS(s,{ri:i,by,kind,msg}));setOpen(false);setMsg("");force()};
 const rep=()=>{const o=reportIssue(s,{ri:i,by,kind:ik,msg:im});setIout(o);if(o.startsWith("✅"))setIm("");force()};
 return(<section className="wrap"><div className="grid g2" style={{alignItems:"start"}}>
  <div className="card"><h2>{t("🆘 Emergency SOS")}</h2>
   <div className="notif">{t("Bus {b}",{b:r.bus})} · {t("Reported by")}: <b>{t(by)}</b> ({s.sess.name})</div>
   <p className="note">{t("Sends an alert with the bus location to the school admin. It is saved in the admin “Bus issues” page.")}</p>
   {!open&&<button className="sosbtn" onClick={()=>setOpen(true)}>SOS</button>}
   {open&&<div className="card" style={{background:"var(--redbg)",marginBottom:10}}>
    <b>{t("What is the emergency?")}</b><div className="chips" style={{margin:"8px 0"}}>{KINDS.map(k=><button key={k} style={k===kind?{background:"var(--red)",color:"#fff"}:{}} onClick={()=>setKind(k)}>{t(k)}</button>)}</div>
    <textarea rows="3" placeholder={t("Describe the situation (what happened, how many students, what help is needed)")} value={msg} onChange={e=>setMsg(e.target.value)}/>
    <div className="row"><button className="btn" style={{background:"var(--red)",color:"#fff"}} onClick={sos}>{t("🚨 Send emergency alert")}</button><button className="btn ghost" style={{color:"var(--ink)"}} onClick={()=>setOpen(false)}>{t("Cancel")}</button></div></div>}
   {out&&<p style={{fontWeight:700}}>{out}</p>}</div>
  <div className="grid">
   <div className="card"><h2>{t("🔧 Report a bus issue")}</h2><p className="note">{t("For problems that are not an emergency. Sent to the school admin.")}</p>
    <select value={ik} onChange={e=>setIk(e.target.value)}>{ISSUES.map(k=><option key={k} value={k}>{t(k)}</option>)}</select>
    <textarea rows="3" placeholder={t("Describe the issue…")} value={im} onChange={e=>setIm(e.target.value)}/>
    <button className="btn" style={{width:"100%"}} onClick={rep}>{t("Send to school admin")}</button><p className="note">{iout}</p></div>
   <div className="card"><h2>{t("Sent from Bus {b}",{b:r.bus})}</h2>{mine.length?mine.map(x=><div key={x.id} className="notif"><span className={"tag "+(x.type==="SOS"?"sos":"")}>{t(x.type)}</span><span className={"tag "+(x.status==="Open"?"":"res")}>{t(x.status)}</span><b>{t(x.title)}</b><div className="note">{stamp(x.time)}</div></div>):<div className="note">{t("Nothing sent yet.")}</div>}</div>
  </div></div></section>)}
