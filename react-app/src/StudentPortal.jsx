import {useState} from "react";
import {Alerts} from "./Shared";
import {registerKid,myKid} from "./store";
import {myBuses} from "./store";
import {t} from "./i18n";
// Parent: registers ONE student (the same student can never be registered by another parent). Student login: read-only view.
export default function StudentPortal({s,force}){
 const sess=s.sess,k=myKid(s),isParent=sess.role==="Parent",mine=myBuses(s);
 const blank={name:"",cls:"",roll:"",ri:mine[0],stop:"",email:"",miss:false},[f,setF]=useState(blank),[msg,setMsg]=useState("");
 const ri=mine.includes(f.ri)?f.ri:mine[0],r=s.routes[ri],pick=r?r.stops.slice(0,-1):[],stop=pick.some(x=>x[0]===f.stop)?f.stop:(pick[0]||[""])[0],up=(a,v)=>setF({...f,[a]:v});
 const reg=()=>{const o=registerKid(s,{...f,ri,stop},sess.parentId);setMsg(o);if(o.startsWith("✅"))setF(blank);force()};
 const card=k&&<div className="card"><h2>{t("🎒 Registered student")}</h2><div className="notif"><b>{k.n}</b> · {t("Class")} {k.c} · #{k.roll}<br/><span className="note">{s.routes[k.i].school} · {t("Bus {b}",{b:k.bus})} · {t("Pickup")}: {k.stop}</span></div>
  <p className="note">{isParent?t("Only one student can be registered for each parent. To change this registration, please contact the school admin."):t("This is a read-only view.")}</p></div>;
 return(<section className="wrap"><div className="grid g2" style={{alignItems:"start"}}>
  {isParent&&!k&&<div className="card"><h2>{t("🎒 Register your student")}</h2><p className="note">{t("You can register only ONE student. A student already registered by another parent cannot be registered again.")}</p>
   <input placeholder={t("Student full name")} value={f.name} onChange={e=>up("name",e.target.value)}/>
   <div className="row"><input placeholder={t("Class & section (e.g. 5-B)")} value={f.cls} onChange={e=>up("cls",e.target.value)}/><input placeholder={t("Admission / roll no.")} value={f.roll} onChange={e=>up("roll",e.target.value)}/></div>
   <select value={ri} onChange={e=>up("ri",+e.target.value)}>{mine.map(i=><option key={i} value={i}>{t("Bus {b}",{b:s.routes[i].bus})} · {s.routes[i].route.split(" · ")[0]}</option>)}</select>
   <select value={stop} onChange={e=>up("stop",e.target.value)}>{pick.map(x=><option key={x[0]}>{x[0]}</option>)}</select>
   <input type="email" placeholder={t("Parent Gmail for alerts (name@gmail.com)")} value={f.email} onChange={e=>up("email",e.target.value)}/>
   <label className="note" style={{display:"block",marginBottom:10}}><input type="checkbox" style={{width:"auto",margin:"0 6px 0 0"}} checked={f.miss} onChange={e=>up("miss",e.target.checked)}/>{t("Demo: simulate this child missing the bus")}</label>
   <button className="btn" style={{width:"100%"}} onClick={reg}>{t("Register student")}</button>
   {msg&&<p style={{fontWeight:600,color:msg.startsWith("⛔")?"var(--red)":"inherit"}}>{msg}</p>}</div>}
  {card}
  {!isParent&&!k&&<div className="card"><div className="note">{t("No registered student found.")}</div></div>}
  <div className="card"><h2>{t("🔔 Child alerts")}</h2><Alerts feed={s.feed.filter(x=>x.parent===sess.parentId)}/></div></div></section>)}
