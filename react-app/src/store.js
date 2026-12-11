import {INITIAL_ROUTES,SCHOOLS,SEED_ROSTER} from "./data";
import {t,getLang} from "./i18n";
import {straight,fetchRoad,along} from "./geo";
import {sendMail} from "./api";
export const roadOf=(s,i)=>s.roads[i]||straight(s.routes[i]);
export const loadRoad=(s,i)=>{const r=s.routes[i];return fetchRoad(r).then(x=>{const k=s.routes.indexOf(r);if(k>=0)s.roads[k]=x}).catch(()=>{})};
export const fmt=(t,d=0)=>{let[h,m]=t.split(":").map(Number);m+=d;h+=Math.floor(m/60);m%=60;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")};
export const SPEEDS=[1,3,5,10];
export const stamp=d=>d.toLocaleString(getLang()==="kn"?"kn-IN":"en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
const hhmm=d=>d.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
const uid=()=>Date.now()+Math.random();
export const createStore=()=>{const s={routes:[...INITIAL_ROUTES],
 sims:INITIAL_ROUTES.map((_,i)=>({pos:[1.4,0.5,2.6][i]||0,delay:[4,0,9][i]||0,kmh:28,wait:0,wacc:0,waitFor:null,chat:[],log:[],last:-1})),
 kids:[],feed:[],roads:[],issues:[],feedback:[],late:[],toasts:[],cfg:{adminMail:"",driverMail:""},speed:1,sess:null};loadReg(s);return s};
// ---- distance helpers (bus moves at a real school-bus speed, 20-38 km/h)
const hav=(a,b)=>{const t=x=>x*Math.PI/180,h=Math.sin(t(b[0]-a[0])/2)**2+Math.cos(t(a[0]))*Math.cos(t(b[0]))*Math.sin(t(b[1]-a[1])/2)**2;return 2*6371000*Math.asin(Math.sqrt(h))};
const legM=(r,i)=>Math.max(300,hav([r.stops[i][2],r.stops[i][3]],[r.stops[i+1][2],r.stops[i+1][3]])*1.3);
// ---- notifications: pop-up in the portal + real email via the Gmail server
export function notify(s,{aud,to=[],subject,text,type="info",school,bus,parent}){
 s.toasts.unshift({id:uid(),aud,subject,text,type,school,bus,parent,exp:Date.now()+10000});
 const list=[...new Set(to.filter(e=>e&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)))];
 if(list.length)sendMail(list,subject,`${text}\n\n— SchoolBus Connect · ${stamp(new Date())}`).then(ok=>{
  s.toasts.unshift({id:uid(),aud,school,bus,parent,type:ok?"ok":"warn",subject:ok?t("📧 Email sent"):t("⚠️ Email not sent"),text:ok?list.join(", "):t("Mail server not running or Gmail settings wrong (see README)."),exp:Date.now()+7000})})}
const addIssue=(s,o)=>s.issues.unshift({id:uid(),status:"Open",time:new Date(),...o});
const childAlert=(s,k,type,tx)=>{s.feed.unshift({type,t:tx,time:hhmm(new Date()),parent:k.parent,school:k.school});
 notify(s,{aud:["Parent","Student"],school:k.school,parent:k.parent,to:[k.email],subject:`SchoolBus Connect – ${k.n}`,text:tx,type:type==="bad"?"warn":"ok"})};
// ---- simulated GPS: replace tick() with live data from your backend / ESP32 later
export function tick(s){const mult=s.speed;
 s.routes.forEach((r,i)=>{const m=s.sims[i],n=r.stops.length;
  if(m.wait>0){m.wait-=mult;m.wacc+=mult;if(m.wacc>=60){m.delay++;m.wacc-=60}if(m.wait<=0){m.wait=0;m.waitFor=null;m.kmh=22}}
  else{m.kmh=Math.max(20,Math.min(38,m.kmh+Math.random()*3-1.5));m.pos+=(m.kmh/3.6*mult)/legM(r,Math.min(n-2,Math.floor(m.pos)))}
  if(m.pos>=n-1){m.pos=0;m.last=-1;m.delay=Math.floor(Math.random()*6);s.kids.forEach(k=>{if(k.i===i){k.s="wait";k.late=null}})}
  if(Math.random()<0.004*mult)m.delay=Math.max(0,m.delay+(Math.random()<0.6?1:-1));
  const a=Math.round(m.pos);
  if(Math.abs(m.pos-a)<0.12&&m.last!==a){m.last=a;m.log.unshift(t("🟢 Bus arrived at {s} ({d})",{s:r.stops[a][0],d:m.delay>0?t("{n} min late",{n:m.delay}):t("On time")}))}
  s.kids.forEach(k=>{if(k.i!==i)return;
   if(k.s==="wait"&&Math.abs(m.pos-k.si)<0.12){
    const L=k.late;
    if(L&&!L.done){
     if(!L.started){L.started=true;m.pos=k.si;m.wait=Math.max(m.wait,Math.min(5,L.mins)*60);m.waitFor=k.n;m.kmh=0;
      notify(s,{aud:["School Admin","Driver"],school:r.school,bus:r.bus,to:[s.cfg.adminMail,s.cfg.driverMail],type:"warn",subject:t("Bus {b} is waiting for {n}",{b:r.bus,n:k.n}),text:t("The bus is waiting at {stop} for {n} (maximum 5 minutes).",{stop:k.stop,n:k.n})});return}
     if(m.wait>0)return;L.done=true}
    if(k.miss)k.s="pend";else{k.s="on";childAlert(s,k,"ok",t("✅ {n} boarded Bus {b} at {stop}",{n:k.n,b:k.bus,stop:k.stop}))}}
   else if(k.s==="pend"&&m.pos>k.si+0.2){k.s="missed";childAlert(s,k,"bad",t("⚠️ {n} missed the bus at {stop}. The bus has moved on to school. Please arrange a drop or call the conductor.",{n:k.n,stop:k.stop}))}
   else if(k.s==="on"&&m.pos>=n-1-0.12){k.s="done";childAlert(s,k,"ok",t("🎒 {n} has reached {school} safely",{n:k.n,school:r.school}))}})});
 const now=Date.now();s.toasts=s.toasts.filter(x=>x.exp>now)}
// ================= SECURITY: registered schools, parent roster, parent accounts, one-student lock =================
// NOTE: this demo keeps the registry in the browser (localStorage). For real use, move these checks to the server (see README).
const REGK="sbc-registry-v2";
export const digits=p=>String(p||"").replace(/\D/g,"").slice(-10);
export const norm=x=>String(x||"").trim().toLowerCase().replace(/\s+/g," ");
const hashPw=(a,b,c)=>{let h1=0xdeadbeef,h2=0x41c6ce57;const z=a+"|"+b+"|"+c+"|sbc";for(let i=0;i<z.length;i++){const k=z.charCodeAt(i);h1=Math.imul(h1^k,2654435761);h2=Math.imul(h2^k,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)};
export const schoolOf=code=>SCHOOLS.find(x=>x.code.toLowerCase()===String(code||"").trim().toLowerCase());
export const codeOf=name=>(SCHOOLS.find(x=>x.name===name)||{}).code||"";
const saveReg=s=>{try{localStorage.setItem(REGK,JSON.stringify({roster:s.reg.roster,parents:s.reg.parents,denied:s.reg.denied,
 kids:s.kids.map(k=>({n:k.n,c:k.c,roll:k.roll,bus:k.bus,school:k.school,stop:k.stop,ph:k.ph,email:k.email,miss:k.miss,parent:k.parent}))}))}catch{}};
function loadReg(s){let d={};try{d=JSON.parse(localStorage.getItem(REGK)||"{}")}catch{}
 s.reg={roster:d.roster||SEED_ROSTER.map(x=>({...x})),parents:d.parents||[],denied:(d.denied||[]).map(x=>({...x,time:new Date(x.time)}))};
 (d.kids||[]).forEach(k=>{const i=s.routes.findIndex(r=>r.bus===k.bus&&r.school===k.school);if(i<0)return;const si=Math.max(0,s.routes[i].stops.findIndex(x=>x[0]===k.stop));
  s.kids.push({...k,i,si,s:s.sims[i].pos>si+0.2?"later":"wait"})})}
export const myBuses=s=>s.routes.map((_,i)=>i).filter(i=>s.routes[i].school===(s.sess&&s.sess.school));
export const myKid=s=>s.sess?s.kids.find(k=>k.parent===s.sess.parentId):null;
export const busIndex=(s,plate)=>s.routes.findIndex(r=>r.bus===plate&&r.school===(s.sess&&s.sess.school));

export function login(s,role,f){
 const sc=schoolOf(f.code);if(!sc)return{err:t("⛔ Access denied. This school is not registered with SchoolBus Connect.")};
 if(role==="School Admin")return f.pass===sc.adminPass?{sess:{role,school:sc.name}}:{err:t("⛔ Wrong admin password.")};
 if(role==="Driver"){const ph=digits(f.phone),i=s.routes.findIndex(r=>r.school===sc.name&&ph.length===10&&(digits(r.dph)===ph||digits(r.ph)===ph));
  if(i<0)return{err:t("⛔ This phone number is not registered as a driver or conductor of this school.")};
  const r=s.routes[i],drv=digits(r.dph)===ph;return{sess:{role,school:sc.name,bus:r.bus,by:drv?"Driver":"Conductor",name:drv?r.driver:r.cond}}}
 if(role==="Parent"){const ph=digits(f.phone),p=s.reg.parents.find(x=>x.school===sc.name&&x.phone===ph);
  if(!p||p.hash!==hashPw(sc.code,ph,f.pass||""))return{err:t("⛔ Wrong phone number or password. New parents must create an account first.")};
  return{sess:{role,school:sc.name,parentId:p.id,name:p.name}}}
 const k=s.kids.find(x=>x.school===sc.name&&norm(x.roll)===norm(f.roll)&&digits(x.ph)===digits(f.phone));
 if(!k)return{err:t("⛔ No registered student matches this admission number and parent phone.")};
 return{sess:{role:"Student",school:sc.name,parentId:k.parent,name:k.n}}}
export function parentSignup(s,f){
 const sc=schoolOf(f.code);if(!sc)return{err:t("⛔ Access denied. This school is not registered with SchoolBus Connect.")};
 const ph=digits(f.phone),name=(f.name||"").trim();
 if(!name||ph.length!==10||String(f.pass||"").length<4)return{err:t("Enter your name, a 10-digit phone number and a password of at least 4 characters.")};
 if(!s.reg.roster.some(x=>x.school===sc.name&&x.phone===ph))return{err:t("⛔ This phone number is not registered by the school. Please contact the school office.")};
 if(s.reg.parents.some(x=>x.school===sc.name&&x.phone===ph))return{err:t("An account already exists for this phone number. Please log in.")};
 const p={id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),school:sc.name,name,phone:ph,hash:hashPw(sc.code,ph,f.pass)};
 s.reg.parents.push(p);saveReg(s);return{sess:{role:"Parent",school:sc.name,parentId:p.id,name}}}
// School admin: parent roster
export function addParent(s,name,phone){const ph=digits(phone),n=(name||"").trim(),sc=s.sess.school;
 if(!n||ph.length!==10)return t("Enter the parent name and a 10-digit phone number.");
 if(s.reg.roster.some(x=>x.school===sc&&x.phone===ph))return t("This phone number is already registered.");
 s.reg.roster.push({school:sc,name:n,phone:ph});saveReg(s);return t("✅ Parent registered. They can now create an account.")}
export function removeParent(s,phone){const sc=s.sess.school,p=s.reg.parents.find(x=>x.school===sc&&x.phone===phone);
 s.reg.roster=s.reg.roster.filter(x=>!(x.school===sc&&x.phone===phone));
 if(p){s.reg.parents=s.reg.parents.filter(x=>x!==p);s.kids=s.kids.filter(k=>k.parent!==p.id)}saveReg(s)}
export const releaseKid=(s,k)=>{s.kids=s.kids.filter(x=>x!==k);saveReg(s)};

// ---- students (one student per parent; the same student can never be registered by another parent)
export function registerKid(s,f,parentId){
 const p=s.reg.parents.find(x=>x.id===parentId);if(!p)return t("⛔ Only registered parents can register a student.");
 const i=+f.ri,r=s.routes[i];if(!r||r.school!==p.school)return t("⛔ You can only choose a bus of your own school.");
 const name=f.name.trim(),cls=f.cls.trim(),roll=f.roll.trim(),email=(f.email||"").trim();
 if(s.kids.some(k=>k.parent===p.id))return t("⛔ Only one student can be registered for each parent account.");
 if(!name||!cls||!roll)return t("Please enter the student’s name, class and admission number.");
 const dup=s.kids.find(k=>k.school===p.school&&(norm(k.roll)===norm(roll)||(norm(k.n)===norm(name)&&norm(k.c)===norm(cls))));
 if(dup){s.reg.denied.unshift({id:uid(),school:p.school,time:new Date(),student:name,roll,by:`${p.name} · ${p.phone}`});saveReg(s);
  notify(s,{aud:["School Admin"],school:p.school,to:[s.cfg.adminMail],type:"sos",subject:t("🔒 Blocked: student already registered"),
   text:t("{by} tried to register {n} (admission no. {roll}), who is already registered by another parent. The request was denied.",{by:`${p.name} (${p.phone})`,n:name,roll})});
  return t("⛔ Request denied. This student is already registered by another parent. For the student’s safety the same details cannot be used again. Please contact the school office.")}
 const si=Math.max(0,r.stops.findIndex(x=>x[0]===f.stop));
 s.kids.push({n:name,c:cls,roll,i,bus:r.bus,school:p.school,stop:f.stop,si,ph:p.phone,email,miss:!!f.miss,parent:p.id,s:s.sims[i].pos>si+0.2?"later":"wait"});saveReg(s);
 if(email)notify(s,{aud:["Parent","Student"],school:p.school,parent:p.id,to:[email],type:"ok",subject:t("{n} registered on bus {b}",{n:name,b:r.bus}),
  text:t("{n} (Class {c}) is registered for {school}.\nBus {b} · {route}\nPickup stop: {stop}\nYou will get emails when your child boards, reaches school, or misses the bus.",{n:name,c:cls,school:r.school,b:r.bus,route:r.route,stop:f.stop})});
 return t("✅ {n} registered on bus {b}.",{n:name,b:r.bus})}

// ---- parent feedback & issues: stored ONLY for the School Admin (kind = "Feedback" | "Issue")
export function submitFeedback(s,{kind,ri,cat,msg,by}){
 const text=(msg||"").trim();if(!text)return t("Please write your message.");
 const r=s.routes[ri];
 s.feedback.unshift({id:uid(),kind,cat,bus:r.bus,school:r.school,by,msg:text,time:new Date(),status:"New"});
 notify(s,{aud:["School Admin"],school:r.school,to:[s.cfg.adminMail],subject:t("Parent {k} — Bus {b}",{k:t(kind).toLowerCase(),b:r.bus}),text:`${t(cat)}\n${t("Bus {b}",{b:r.bus})} · ${r.school}\n${by||""}\n\n${text}`});
 return kind==="Issue"?t("✅ Your issue was sent to the school admin."):t("✅ Your feedback was sent to the school admin.")}
export const reviewFeedback=(s,id)=>{const x=s.feedback.find(q=>q.id===id);if(x)x.status="Reviewed"};

// ---- student late: parent -> driver (+ school admin). Both can reply.
export function submitLate(s,{kid,mins,msg}){
 const k=s.kids[+kid];if(!k)return t("Register your student first.");
 const r=s.routes[k.i],n=Math.min(5,Math.max(1,+mins||5)),text=(msg||"").trim()||t("{n} will be late.",{n:k.n}),p=s.reg.parents.find(x=>x.id===k.parent);let extra;
 if(k.s==="wait"){k.late={mins:n,started:false,done:false};extra=t("The bus will wait up to {m} min at {stop} (maximum 5 min).",{m:n,stop:k.stop})}
 else extra=t("The bus has already passed the pickup stop or the child is already on board, so it cannot wait.");
 s.late.unshift({id:uid(),kid:k.n,bus:r.bus,school:r.school,stop:k.stop,mins:n,msg:text,by:p?`${p.name} · ${p.phone}`:"",time:new Date(),replies:[]});
 notify(s,{aud:["School Admin","Driver"],school:r.school,bus:r.bus,to:[s.cfg.adminMail,s.cfg.driverMail],type:"warn",subject:t("Student late — Bus {b}",{b:r.bus}),text:`${t("{n} will be late at {stop}",{n:k.n,stop:k.stop})}\n${t("Bus {b}",{b:r.bus})} · ${r.school}\n\n${text}\n\n${extra}`});
 return t("✅ Message sent to the driver and school admin.")+" "+extra}
export function replyLate(s,id,by,text){const x=s.late.find(q=>q.id===id),tx=(text||"").trim();if(!x||!tx)return;
 x.replies.push({by,text:tx,time:new Date()});
 const k=s.kids.find(q=>q.n===x.kid&&q.bus===x.bus);
 notify(s,{aud:["Parent",by==="Driver"||by==="Conductor"?"School Admin":"Driver"],school:x.school,bus:x.bus,parent:k&&k.parent,to:[k&&k.email],type:"ok",subject:t("Reply from {by} — {n}",{by:t(by),n:x.kid}),text:`${t(by)} (${t("Bus {b}",{b:x.bus})}): ${tx}`})}
export const lateStatus=(s,x)=>{const k=s.kids.find(q=>q.n===x.kid&&q.bus===x.bus);if(!k||!k.late)return"";
 return k.late.done?t("✅ Student boarded after the wait"):k.late.started?t("⏳ Bus is waiting now"):t("Bus will wait up to {m} min at {stop}",{m:Math.min(5,k.late.mins),stop:k.stop})};

// ---- driver / conductor -> school admin (stored in the admin "Bus issues" page)
export function sendSOS(s,{ri,by="Driver",kind,msg}){const r=s.routes[ri],m=s.sims[ri],pos=along(roadOf(s,ri),m.pos).bus,near=r.stops[Math.round(m.pos)][0];
 const link=`https://maps.google.com/?q=${pos[0].toFixed(5)},${pos[1].toFixed(5)}`,tx=`🚨 ${t("EMERGENCY")} — ${t(kind)}\n${t("Bus {b}",{b:r.bus})} · ${r.school}\n${t("Reported by")}: ${t(by)}\n${t("Driver")}: ${r.driver} (${r.dph||"-"}) · ${t("Conductor")}: ${r.cond} (${r.ph})\n${t("Near")}: ${near}\n${t("Location")}: ${link}\n\n${msg||t("(no message)")}`;
 addIssue(s,{type:"SOS",by,bus:r.bus,school:r.school,title:`🚨 SOS — ${kind}`,msg:`${msg||t("(no message)")}\n${t("Near")} ${near} · ${link}`});
 notify(s,{aud:["School Admin"],school:r.school,to:[s.cfg.adminMail,...s.kids.filter(k=>k.i===ri).map(k=>k.email)],type:"sos",subject:`🚨 SOS — ${t("Bus {b}",{b:r.bus})}: ${t(kind)}`,text:tx});
 return s.cfg.adminMail?t("🚨 SOS sent to the school admin (and emailed)."):t("🚨 SOS sent to the school admin.")}
export function reportIssue(s,{ri,by,kind,msg}){const text=(msg||"").trim();if(!text)return t("Please describe the issue.");
 const r=s.routes[ri];addIssue(s,{type:"Bus issue",by,bus:r.bus,school:r.school,title:kind,msg:text});
 notify(s,{aud:["School Admin"],school:r.school,to:[s.cfg.adminMail],type:"warn",subject:`${t("Bus issue")} — ${r.bus}: ${t(kind)}`,text:`${t(kind)}\n${t("Bus {b}",{b:r.bus})} · ${r.school}\n${t("Reported by")}: ${t(by)}\n\n${text}`});
 return t("✅ Issue sent to the school admin.")}
export const resolveIssue=(s,id)=>{const x=s.issues.find(q=>q.id===id);if(x){x.status="Resolved";x.resolved=new Date()}};
// ---- bus register / edit / delete
const parseBus=(s,g,skip)=>{const v=k=>(g[k]||"").trim();
 const stops=v("stops").split("\n").map(l=>l.split(",").map(x=>x.trim())).filter(a=>a[0]).map(a=>[a[0],/^\d{1,2}:\d{2}$/.test(a[1]||"")?a[1].padStart(5,"0"):"00:00",parseFloat(a[2]),parseFloat(a[3])]);
 stops.forEach((x,i)=>{if(isNaN(x[2])||isNaN(x[3])){x[2]=12.9716+i*0.012;x[3]=77.5946+i*0.009}});
 if(!v("school")||!v("bus")||!v("route")||stops.length<2||!v("driver")||!v("cond")||!v("cph"))return t("Please fill school, bus number, route, at least 2 stops, driver and conductor details.");
 if(s.routes.some((r,i)=>i!==skip&&r.bus.toLowerCase()===v("bus").toLowerCase()))return t("This bus number is already registered.");
 return{school:v("school"),route:`${v("route")} · ${v("area")||"Area"} → ${stops[stops.length-1][0]}`,cond:v("cond"),ph:v("cph"),bus:v("bus").toUpperCase(),driver:v("driver"),dph:v("dph"),area:v("area"),cap:v("cap"),stops}};
export function registerBus(s,g){if(s.sess&&g.school!==s.sess.school)return t("⛔ You can only register buses for your own school.");const x=parseBus(s,g);if(typeof x==="string")return x;
 s.routes.push(x);s.sims.push({pos:0,delay:0,kmh:28,wait:0,wacc:0,waitFor:null,chat:[],log:[],last:-1});loadRoad(s,s.routes.length-1);
 saveReg(s);return t("✅ Bus {b} registered and allocated to {r}.",{b:x.bus,r:g.route})}
export function updateBus(s,idx,g){if(s.sess&&g.school!==s.sess.school)return t("⛔ You can only register buses for your own school.");const x=parseBus(s,g,idx);if(typeof x==="string")return x;const old=s.routes[idx],changed=JSON.stringify(old.stops)!==JSON.stringify(x.stops);
 s.routes[idx]=x;
 if(changed){const m=s.sims[idx];m.pos=0;m.last=-1;m.wait=0;delete s.roads[idx];loadRoad(s,idx);s.kids.forEach(k=>{if(k.i===idx){k.si=Math.max(0,x.stops.findIndex(q=>q[0]===k.stop));k.s="wait";k.late=null}})}
 s.kids.forEach(k=>{if(k.i===idx)k.bus=x.bus});saveReg(s);return t("✅ Bus {b} updated.",{b:x.bus})}
export function deleteBus(s,idx){if(s.routes.filter(r=>r.school===s.routes[idx].school).length<2)return t("At least one bus must remain for your school.");const b=s.routes[idx].bus;
 s.routes.splice(idx,1);s.sims.splice(idx,1);s.roads.splice(idx,1);s.kids=s.kids.filter(k=>k.i!==idx);s.kids.forEach(k=>{if(k.i>idx)k.i--});saveReg(s);return t("🗑️ Bus {b} deleted (students on it were removed).",{b})}
export const busToForm=r=>({school:r.school,bus:r.bus,cap:r.cap||"",route:r.route.split(" · ")[0],area:r.area||"",driver:r.driver,dph:r.dph||"",cond:r.cond,cph:r.ph,stops:r.stops.map(x=>`${x[0]}, ${x[1]}, ${x[2]}, ${x[3]}`).join("\n")});
