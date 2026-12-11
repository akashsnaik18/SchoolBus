import {useState} from "react";
import {replyLate,lateStatus,stamp} from "./store";
import {t} from "./i18n";
const QUICK=["OK, we will wait","Sorry, we cannot wait longer","Please be at the stop on time"];
function LateItem({s,x,by,force}){
 const[tx,setTx]=useState("");
 const send=v=>{v=(v??tx).trim();if(!v)return;replyLate(s,x.id,by,v);setTx("");force()};
 return(<div className="notif">
  <span className="tag late">{t("Student late")}</span>{!x.replies.length&&<span className="tag sos">{t("New")}</span>}<b>{x.kid}</b> · {t("Bus {b}",{b:x.bus})}
  <div>{x.msg}</div>
  <div className="note">{x.school} · {t("pickup")} {x.stop} · {t("asked to wait {n} min",{n:x.mins})} · {stamp(x.time)}</div>
  {x.by&&<div className="note">{t("From parent")}: {x.by}</div>}
  <div className="note">{lateStatus(s,x)}</div>
  {x.replies.map((q,i)=><div key={i} className={"m"+(q.by===by?" me":"")} style={{marginTop:6}}><b>{t(q.by)}:</b> {q.text}<div className="note" style={{color:"inherit",opacity:.7}}>{stamp(q.time)}</div></div>)}
  <div className="chips" style={{marginTop:8}}>{QUICK.map(q=><button key={q} onClick={()=>send(t(q))}>{t(q)}</button>)}</div>
  <div className="row"><input style={{margin:0,flex:3}} placeholder={t("Reply to the parent…")} value={tx} onChange={e=>setTx(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}/><button className="btn" style={{flex:1}} onClick={()=>send()}>{t("Reply")}</button></div></div>)}
// by = "Driver" | "Conductor" | "School Admin". bus = plate to show only that bus (driver); none = whole school (admin).
export default function LatePortal({s,force,by,bus}){
 const list=s.late.filter(x=>x.school===s.sess.school&&(!bus||x.bus===bus));
 return(<div className="card"><h2>{t("⏰ Late-student messages")}</h2>
  <p className="note">{bus?t("Messages from parents whose child will be late for Bus {b}. The bus waits a maximum of 5 minutes at one stop. Your reply is sent to the parent.",{b:bus}):t("Messages from parents whose child will be late. The bus waits a maximum of 5 minutes at one stop. Your reply is sent to the parent.")}</p>
  {list.length?list.map(x=><LateItem key={x.id} s={s} x={x} by={by} force={force}/>):<div className="note">{t("No late-student messages yet. New messages pop up here instantly.")}</div>}</div>)}
