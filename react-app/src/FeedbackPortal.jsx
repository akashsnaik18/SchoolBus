import {useState} from "react";
import {submitFeedback,myBuses,myKid} from "./store";
import {t} from "./i18n";
// One form component used for BOTH parent pages: kind="Feedback" and kind="Issue". Visible only in the School Admin portal.
const CFG={
 Feedback:{icon:"📝",title:"Feedback",note:"Share feedback or a suggestion about the school bus service. It is sent only to the school admin.",cats:["General","Suggestion","Compliment"],ph:"Write your feedback…",btn:"Send feedback"},
 Issue:{icon:"⚠️",title:"Report an issue",note:"Report a problem with a bus. It is sent only to the school admin.",cats:["Bus condition","Driver / conductor behaviour","Timing / delay","Safety concern","Other"],ph:"Describe the issue…",btn:"Send issue"}};
export default function FeedbackPortal({s,force,kind}){
 const c=CFG[kind],mine=myBuses(s),k=myKid(s),[f,setF]=useState({ri:k?k.i:mine[0],cat:c.cats[0],msg:""}),[out,setOut]=useState("");
 const ri=mine.includes(f.ri)?f.ri:mine[0],up=(a,v)=>setF({...f,[a]:v}),p=s.reg.parents.find(x=>x.id===s.sess.parentId);
 const send=()=>{const o=submitFeedback(s,{kind,ri,cat:f.cat,msg:f.msg,by:p?`${p.name} · ${p.phone}`:""});setOut(o);if(o.startsWith("✅"))setF({...f,msg:""});force()};
 return(<section className="wrap"><div className="card" style={{maxWidth:560,margin:"0 auto"}}>
  <h2>{c.icon} {t(c.title)}</h2><p className="note">{t(c.note)}</p>
  <select value={ri} onChange={e=>up("ri",+e.target.value)}>{mine.map(i=><option key={i} value={i}>{t("Bus {b}",{b:s.routes[i].bus})} · {s.routes[i].route.split(" · ")[0]}</option>)}</select>
  <select value={f.cat} onChange={e=>up("cat",e.target.value)}>{c.cats.map(x=><option key={x} value={x}>{t(x)}</option>)}</select>
  <textarea rows="5" placeholder={t(c.ph)} value={f.msg} onChange={e=>up("msg",e.target.value)}/>
  <button className="btn" style={{width:"100%"}} onClick={send}>{t(c.btn)}</button><p className="note">{out}</p></div></section>)}
