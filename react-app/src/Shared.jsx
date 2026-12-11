import {fmt} from "./store";
import {t} from "./i18n";
export function stat(r,m){const n=r.stops.length,at=Math.round(m.pos),isAt=Math.abs(m.pos-at)<0.12&&at<n,prev=Math.floor(m.pos),next=Math.min(n-1,Math.ceil(m.pos));
 const where=m.pos>=n-1?t("Bus has reached {s}",{s:r.stops[n-1][0]}):isAt?t("Bus is at {s}",{s:r.stops[at][0]}):t("Left {a} · next: {b} at {time}",{a:r.stops[prev][0],b:r.stops[next][0],time:fmt(r.stops[next][1],m.delay)});
 return{n,at,isAt,where}}
export const Legend=()=>(<div className="lg"><span><i style={{background:"var(--red)"}}/>{t("Passed")}</span><span><i style={{background:"var(--green)"}}/>{t("At / current stop")}</span><span><i style={{background:"var(--grey)"}}/>{t("Upcoming")}</span></div>);
export const Delay=({m})=><span className={"pill "+(m.delay>2?"late":"ok")}>{m.delay>0?t("{n} min late",{n:m.delay}):t("On time")}</span>;
export function Timeline({r,m}){const{at,isAt}=stat(r,m);
 return(<ul className="tl">{r.stops.map((s,i)=>{let c="up",lab=t("Upcoming");if(i===at&&isAt){c="here";lab=t("At stop now")}else if(i<m.pos){c="passed";lab=t("Departed")}
  return(<li key={i} className={c}><div className="dot"/><div><div className="nm">{s[0]}</div><small className="note">{lab}</small></div><div className="tm">{fmt(s[1],m.delay)}<small>{t("Sch {t}",{t:s[1]})}</small></div></li>)})}</ul>)}
export function Alerts({feed}){return feed.length?feed.slice(0,8).map((f,i)=>(<div key={i} className="notif" style={{borderLeft:`4px solid var(--${f.type==="bad"?"red":"green"})`,paddingLeft:8,background:`var(--${f.type==="bad"?"redbg":"greenbg"})`}}>{f.t} <span className="note">{f.time}</span></div>)):<div className="note">{t("No child alerts yet. Alerts appear when your child boards, reaches school, or misses the bus.")}</div>}
