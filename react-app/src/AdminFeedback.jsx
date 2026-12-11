import {useState} from "react";
import {reviewFeedback,stamp} from "./store";
import {t} from "./i18n";
// School Admin: every parent feedback and parent-reported issue of THIS school, in one page.
export default function AdminFeedback({s,force}){
 const all=s.feedback.filter(x=>x.school===s.sess.school),[fl,setFl]=useState("All"),list=all.filter(x=>fl==="All"||x.kind===fl),fresh=all.filter(x=>x.status==="New").length;
 return(<section className="wrap"><div className="card"><h2>{t("📝 Parent feedback & issues")}</h2>
  <div className="tabs">{[["All","All"],["Feedback","Feedback"],["Issue","Issues"]].map(([k,l])=><button key={k} className={"tab"+(fl===k?" on":"")} onClick={()=>setFl(k)}>{t(l)}</button>)}<span className="note" style={{alignSelf:"center"}}>{t("{a} new · {b} total",{a:fresh,b:all.length})}</span></div>
  {list.length?list.map(x=><div key={x.id} className="notif"><span className={"tag "+(x.kind==="Issue"?"late":"")}>{t(x.kind)}</span><span className="tag">{t(x.cat)}</span>{x.status==="New"&&<span className="tag sos">{t("New")}</span>}<b>{t("Bus {b}",{b:x.bus})}</b>
   <div style={{whiteSpace:"pre-wrap"}}>{x.msg}</div><div className="note">{t("Parent")}{x.by?`: ${x.by}`:""} · {stamp(x.time)}</div>
   {x.status==="New"&&<button className="tab" onClick={()=>{reviewFeedback(s,x.id);force()}}>{t("Mark reviewed")}</button>}</div>)
  :<div className="note">{t("Nothing here yet. Feedback and issues sent by parents appear in this page.")}</div>}</div></section>)}
