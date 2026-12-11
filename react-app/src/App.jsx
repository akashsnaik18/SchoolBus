import {useEffect,useReducer,useRef,useState} from "react";
import {createStore,tick,loadRoad,SPEEDS,busIndex} from "./store";
import {t,getLang,setLang} from "./i18n";
import Login from "./Login";import ParentPortal from "./ParentPortal";import StudentPortal from "./StudentPortal";import AdminPortal from "./AdminPortal";
import FeedbackPortal from "./FeedbackPortal";import DriverPortal from "./DriverPortal";import DriverLate from "./DriverLate";import SosPortal from "./SosPortal";
import IssuesPortal from "./IssuesPortal";import AdminFeedback from "./AdminFeedback";import AdminLate from "./AdminLate";
const NAMES={app:"Parent portal",stu:"Student portal",fb:"Feedback",pis:"Issues",drv:"Driver portal",dlate:"Late students",sos:"SOS emergency",adm:"School Admin",afb:"Parent feedback",late:"Late students",iss:"Bus issues"};
// Which pages each role can open (nothing else is available to that role)
const ALLOWED={Parent:["app","stu","fb","pis"],Student:["stu"],Driver:["drv","dlate","sos"],"School Admin":["adm","afb","late","iss"]};
const START={Parent:"app",Student:"stu",Driver:"drv","School Admin":"adm"};
export default function App(){
 const ref=useRef(null);if(!ref.current)ref.current=createStore();const s=ref.current;
 const[,bump]=useReducer(x=>x+1,0),force=()=>bump(),[sess,setSess]=useState(null),[portal,setPortal]=useState("app"),[dark,setDark]=useState(false);
 useEffect(()=>{s.routes.forEach((_,i)=>loadRoad(s,i))},[]);
 useEffect(()=>{const x=setInterval(()=>{tick(s);bump()},1000);return()=>clearInterval(x)},[]);
 useEffect(()=>{document.documentElement.dataset.theme=dark?"dark":"light"},[dark]);
 const onLogin=x=>{s.sess=x;setSess(x);setPortal(START[x.role])},logout=()=>{s.sess=null;setSess(null)};
 const toggleLang=()=>{setLang(getLang()==="kn"?"en":"kn");document.documentElement.lang=getLang();bump()};
 const role=sess&&sess.role,tabs=role?ALLOWED[role]:[],admin=role==="School Admin",sc=sess&&sess.school,di=role==="Driver"?busIndex(s,sess.bus):-1,plate=di>=0?s.routes[di].bus:null;
 const mineIssues=s.issues.filter(x=>x.school===sc),sos=mineIssues.filter(x=>x.type==="SOS"&&x.status==="Open"),openIssues=mineIssues.filter(x=>x.status==="Open").length;
 const unreplied=s.late.filter(x=>x.school===sc&&!x.replies.length&&(!plate||x.bus===plate)).length,newFb=s.feedback.filter(x=>x.school===sc&&x.status==="New").length;
 const badge={iss:openIssues,late:unreplied,dlate:unreplied,afb:newFb};
 const show=x=>x.aud.includes(role)&&(!x.school||x.school===sc)&&(role!=="Driver"||!x.bus||x.bus===plate)&&((role!=="Parent"&&role!=="Student")||!x.parent||x.parent===sess.parentId);
 const toasts=role?s.toasts.filter(show).slice(0,4):[];
 const P={s,force};
 return(<>
  <header className="top"><div className="wrap"><div className="logo">🚌 School<span>Bus</span> Connect</div>
   <div><button className="btn ghost" style={{color:"#fff",padding:"6px 10px",fontWeight:700}} title="Language / ಭಾಷೆ" onClick={toggleLang}>{getLang()==="kn"?"English":"ಕನ್ನಡ"}</button> <select className="sm" title={t("Simulation speed")} value={s.speed} onChange={e=>{s.speed=+e.target.value;bump()}}>{SPEEDS.map(x=><option key={x} value={x}>{x===1?t("Real speed"):t("Demo ×{n}",{n:x})}</option>)}</select> <button className="btn ghost" style={{color:"#fff",padding:"6px 10px"}} onClick={()=>setDark(!dark)}>◐</button> {role&&<button className="btn ghost" style={{color:"#fff",padding:"6px 12px"}} onClick={logout}>{t("Log out")}</button>}</div></div></header>
  {admin&&sos.length>0&&<div className="sosbar"><span>🚨 {t("{n} active SOS — Bus {b}: {k}",{n:sos.length,b:sos[0].bus,k:t(sos[0].title.replace("🚨 SOS — ",""))})}</span><button className="btn" style={{background:"#fff",color:"var(--red)",padding:"4px 12px"}} onClick={()=>setPortal("iss")}>{t("View")}</button></div>}
  <div className="toasts">{toasts.map(x=><div key={x.id} className={"toast "+x.type} onClick={()=>{s.toasts=s.toasts.filter(q=>q!==x);bump()}}><b>{x.subject}</b><div style={{whiteSpace:"pre-wrap"}}>{x.text}</div></div>)}</div>
  {!role&&<section>
   <div className="hero"><div className="wrap grid g2" style={{alignItems:"center"}}>
    <div><h1>{t("Know exactly where your child’s bus is.")}</h1><p>{t("Live running status, delay updates, stop-by-stop progress, SOS alerts and late-student messages — built for school buses.")}</p><span className="sim">{t("DEMO · simulated GPS data")}</span>
     <p style={{marginTop:14,fontSize:14}}>🔒 {t("Only registered schools, and the parents, drivers and staff they have registered, can use this website.")}</p></div>
    <Login s={s} onLogin={onLogin}/></div></div>
   <div className="wrap grid g2"><div className="card"><h2>{t("📍 Live tracking")}</h2><p className="note">{t("GPS module → ESP32 → Internet → Backend → website map (hardware proposed; this demo simulates it).")}</p></div><div className="card"><h2>{t("🛡️ Student safety")}</h2><p className="note">{t("Driver SOS, late-student messages, delay alerts and Gmail notifications.")}</p></div></div></section>}
  {role&&tabs.length>1&&<nav className="wrap bottomnav" style={{paddingBottom:0}}><div className="tabs" style={{margin:0}}>{tabs.map(x=><button key={x} className={"tab"+(portal===x?" on":"")} onClick={()=>setPortal(x)}>{t(NAMES[x])}{badge[x]>0?` (${badge[x]})`:""}</button>)}</div></nav>}
  {role&&tabs.includes(portal)&&<>
   {portal==="app"&&<ParentPortal {...P} go={setPortal}/>}
   {portal==="stu"&&<StudentPortal {...P}/>}
   {portal==="fb"&&<FeedbackPortal key="fb" {...P} kind="Feedback"/>}
   {portal==="pis"&&<FeedbackPortal key="pis" {...P} kind="Issue"/>}
   {portal==="drv"&&<DriverPortal {...P}/>}
   {portal==="dlate"&&<DriverLate {...P}/>}
   {portal==="sos"&&<SosPortal {...P}/>}
   {portal==="adm"&&<AdminPortal {...P}/>}
   {portal==="afb"&&<AdminFeedback {...P}/>}
   {portal==="late"&&<AdminLate {...P}/>}
   {portal==="iss"&&<IssuesPortal {...P}/>}</>}
 </>)}
