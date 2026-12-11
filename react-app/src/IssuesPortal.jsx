import {useState} from "react";
import {resolveIssue,stamp} from "./store";
import {t} from "./i18n";
// School Admin: all SOS alerts and bus issues updated by the driver / conductor of THIS school.
export default function IssuesPortal({s,force}){
 const all=s.issues.filter(x=>x.school===s.sess.school),[fl,setFl]=useState("All"),list=all.filter(x=>fl==="All"||x.status===fl),open=all.filter(x=>x.status==="Open").length;
 return(<section className="wrap"><div className="card"><h2>{t("🚌 Bus issues & emergencies")}</h2><p className="note">{t("Updated by the driver or conductor from the Driver portal.")}</p>
  <div className="tabs">{["All","Open","Resolved"].map(x=><button key={x} className={"tab"+(fl===x?" on":"")} onClick={()=>setFl(x)}>{t(x)}</button>)}<span className="note" style={{alignSelf:"center"}}>{t("{a} open · {b} total",{a:open,b:all.length})}</span></div>
  {list.length?list.map(x=><div key={x.id} className="notif"><span className={"tag "+(x.type==="SOS"?"sos":"")}>{t(x.type)}</span><span className={"tag "+(x.status==="Open"?"":"res")}>{t(x.status)}</span><b>{t("Bus {b}",{b:x.bus})}</b> — {x.title.startsWith("🚨 SOS — ")?"🚨 SOS — "+t(x.title.replace("🚨 SOS — ","")):t(x.title)}
   <div style={{whiteSpace:"pre-wrap"}}>{x.msg}</div><div className="note">{t("Reported by")} {t(x.by||"Driver")} · {stamp(x.time)}{x.resolved&&` · ${t("resolved")} ${stamp(x.resolved)}`}</div>
   {x.status==="Open"&&<button className="tab" onClick={()=>{resolveIssue(s,x.id);force()}}>{t("Mark resolved")}</button>}</div>)
  :<div className="note">{t("No issues. SOS alerts and bus issues sent by drivers and conductors appear here.")}</div>}</div></section>)}
