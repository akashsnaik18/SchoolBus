import {Delay,stat} from "./Shared";
import {busIndex} from "./store";
import {t} from "./i18n";
// Driver portal page: bus status only. Late messages are on the "Late students" page, emergencies on "SOS emergency".
export default function DriverPortal({s,force}){
 const i=busIndex(s,s.sess.bus);if(i<0)return<section className="wrap"><div className="card">{t("Your bus is no longer registered. Please contact the school admin.")}</div></section>;
 const r=s.routes[i],m=s.sims[i],mm=Math.floor(m.wait/60),ss=String(Math.floor(m.wait%60)).padStart(2,"0");
 return(<section className="wrap"><div className="card" style={{maxWidth:620,margin:"0 auto"}}><h2>{t("🚌 Driver portal")}</h2>
  <div className="notif"><b>{t("Bus {b}",{b:r.bus})}</b> · {r.school}<br/><span className="note">{r.route}<br/>{t("Driver")}: {r.driver} · {t("Conductor")}: {r.cond} ({r.ph})<br/>{t("Logged in as {n}",{n:`${s.sess.name} (${t(s.sess.by)})`})}</span></div>
  <div className="status" style={{margin:"10px 0 6px"}}><Delay m={m}/><span className="note">{m.wait>0?t("Stopped (waiting)"):t("{n} km/h",{n:Math.round(m.kmh)})}</span></div>
  <div style={{fontWeight:600,marginBottom:10}}>{stat(r,m).where}</div>
  {m.wait>0&&<div className="pill late" style={{display:"block",marginBottom:10}}>{t("⏳ Waiting for {n} — {mm}:{ss} left (maximum 5 min per stop)",{n:m.waitFor,mm,ss})}</div>}
  <input type="email" placeholder={t("Driver Gmail for notifications (optional)")} value={s.cfg.driverMail} onChange={e=>{s.cfg.driverMail=e.target.value;force()}}/></div></section>)}
