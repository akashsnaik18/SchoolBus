import {useState} from "react";
import {login,parentSignup} from "./store";
import {t} from "./i18n";
const ROLES=["Parent","Driver","Student","School Admin"];
// Every role needs a REGISTERED SCHOOL CODE. Unregistered schools are denied.
export default function Login({s,onLogin}){
 const[role,setRole]=useState("Parent"),[mode,setMode]=useState("login"),[f,setF]=useState({code:"",phone:"",pass:"",name:"",roll:""}),[err,setErr]=useState("");
 const up=(k,v)=>setF({...f,[k]:v}),signup=role==="Parent"&&mode==="signup";
 const go=()=>{const o=signup?parentSignup(s,f):login(s,role,f);if(o.err)setErr(o.err);else{setErr("");onLogin(o.sess)}};
 const key=e=>e.key==="Enter"&&go();
 return(<div className="card" style={{color:"var(--ink)"}}><h2>{signup?t("Create parent account"):t("Log in")}</h2>
  <div className="tabs">{ROLES.map(x=><button key={x} className={"tab"+(x===role?" on":"")} onClick={()=>{setRole(x);setMode("login");setErr("")}}>{t(x)}</button>)}</div>
  <input placeholder={t("School code (given by your school)")} value={f.code} onChange={e=>up("code",e.target.value)} onKeyDown={key} autoCapitalize="characters"/>
  {signup&&<input placeholder={t("Parent full name")} value={f.name} onChange={e=>up("name",e.target.value)} onKeyDown={key}/>}
  {(role==="Parent"||role==="Driver"||role==="Student")&&<input type="tel" placeholder={role==="Driver"?t("Driver / conductor phone number"):role==="Student"?t("Parent phone number"):t("Phone number registered with the school")} value={f.phone} onChange={e=>up("phone",e.target.value)} onKeyDown={key}/>}
  {role==="Student"&&<input placeholder={t("Student admission / roll number")} value={f.roll} onChange={e=>up("roll",e.target.value)} onKeyDown={key}/>}
  {(role==="Parent"||role==="School Admin")&&<input type="password" placeholder={role==="School Admin"?t("Admin password"):signup?t("Create a password (min 4 characters)"):t("Password")} value={f.pass} onChange={e=>up("pass",e.target.value)} onKeyDown={key}/>}
  <button className="btn" style={{width:"100%"}} onClick={go}>{signup?t("Create account"):t("Log in")}</button>
  {err&&<p style={{color:"var(--red)",fontWeight:600,margin:"8px 0 0"}}>{err}</p>}
  {role==="Parent"&&<p className="note" style={{marginTop:10}}>{signup?<>{t("Already have an account?")} <a href="#" onClick={e=>{e.preventDefault();setMode("login");setErr("")}}>{t("Log in")}</a></>:<>{t("New parent?")} <a href="#" onClick={e=>{e.preventDefault();setMode("signup");setErr("")}}>{t("Create an account")}</a></>}</p>}
  <details className="note" style={{marginTop:10}}><summary>{t("Demo logins")}</summary>
   <div>{t("School codes")}: GHS2026 · SMPS2026 · SIIS2026</div><div>{t("Admin password")}: admin123</div>
   <div>{t("Parent phones")}: 9900000011, 9900000012 ({t("Greenwood")})</div><div>{t("Driver phone")}: 9811000001 ({t("Greenwood")})</div></details></div>)}
