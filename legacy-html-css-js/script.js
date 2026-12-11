const ROUTES=[
 {school:"Greenwood High School",route:"Route 12 · Whitefield → School",cond:"Ravi Kumar",bus:"KA 01 F 4521",driver:"Ramesh Naik",dph:"+919811000001",area:"Whitefield",cap:"40",ph:"+919800000001",stops:[["Whitefield Main Rd","07:00",12.9698,77.75],["ITPL Gate","07:08",12.9856,77.7375],["Hoodi Circle","07:16",12.9917,77.716],["Mahadevapura","07:25",12.991,77.697],["KR Puram Bridge","07:34",13.005,77.695],["Tin Factory","07:42",12.997,77.67],["Greenwood High School","07:52",12.9784,77.6408]]},
 {school:"St. Mary’s Public School",route:"Route 5 · Jayanagar → School",cond:"Suresh Babu",bus:"KA 03 G 1187",driver:"Manjunath S",dph:"+919811000002",area:"Jayanagar",cap:"36",ph:"+919800000002",stops:[["Jayanagar 4th Block","07:10",12.925,77.583],["South End Circle","07:17",12.938,77.58],["Lalbagh West Gate","07:24",12.9507,77.5848],["Wilson Garden","07:33",12.948,77.597],["Richmond Circle","07:41",12.964,77.599],["St. Mary’s Public School","07:50",12.9756,77.607]]},
 {school:"Sunrise International",route:"Route 8 · Yelahanka → School",cond:"Mahesh Gowda",bus:"KA 05 H 7730",driver:"Prakash R",dph:"+919811000003",area:"Yelahanka",cap:"42",ph:"+919800000003",stops:[["Yelahanka New Town","06:55",13.1007,77.5963],["Attur Layout","07:03",13.093,77.587],["Jakkur Cross","07:12",13.078,77.607],["Hebbal Flyover","07:24",13.0358,77.597],["Mekhri Circle","07:34",13.0143,77.58],["Palace Guttahalli","07:41",13.002,77.572],["Sunrise International","07:50",12.99,77.57]]}
];
const $=id=>document.getElementById(id);
const S=ROUTES.map((r,i)=>({pos:[1.4,0.5,2.6][i],delay:[4,0,9][i],log:[],chat:[]}));
let cur=0,role="Parent";
const fmt=(t,d=0)=>{let[h,m]=t.split(":").map(Number);m+=d;h+=Math.floor(m/60);m%=60;return String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")};
// roles
["Parent","Driver","Student","School Admin"].forEach((r,i)=>{const b=document.createElement("button");b.className="tab"+(i?"":" on");b.textContent=r;b.onclick=()=>{role=r;[...$("roles").children].forEach(x=>x.classList.toggle("on",x===b))};$("roles").append(b)});
$("login").onclick=()=>{$("landing").classList.add("hidden");$("app").classList.remove("hidden");$("out").classList.remove("hidden");$("who").textContent="Logged in as "+role;const all=role==="School Admin"||role==="Driver",par=role==="Parent";$("nav").classList.toggle("hidden",!(all||par));document.querySelector('#nav [data-w="adm"]').classList.toggle("hidden",!all);init();initStu();initAdm();show(all?(role==="Driver"?"app":"adm"):par?"app":"stu")};
$("out").onclick=()=>{$("landing").classList.remove("hidden");$("app").classList.add("hidden");$("stu").classList.add("hidden");$("adm").classList.add("hidden");$("nav").classList.add("hidden");$("out").classList.add("hidden")};
$("theme").onclick=()=>{const d=document.documentElement,dark=getComputedStyle(d).getPropertyValue("--bg").trim()==="#0f151c";d.dataset.theme=dark?"light":"dark"};
function init(){
 $("cnt").textContent=new Set(ROUTES.map(r=>r.school)).size;renderKids();
 $("schools").innerHTML="";
 ROUTES.forEach((r,i)=>{const b=document.createElement("button");b.className="school"+(i===cur?" on":"");b.innerHTML="<b>"+r.school+"</b><span class='note'>"+r.route.split(" · ")[0]+" · "+r.stops.length+" stops</span>";b.onclick=()=>{cur=i;init()};$("schools").append(b)});
 const r=ROUTES[cur];
 $("rname").textContent=r.school+" — "+r.route;
 $("cond").textContent="Conductor: "+r.cond+" · "+r.ph;
 $("call").href="tel:"+r.ph;$("call").textContent="📞 Call "+r.cond.split(" ")[0];
 $("sms").href="sms:"+r.ph;$("sms").textContent="✉️ SMS";
 $("chips").innerHTML="";
 ["Is the bus on time?","My child will miss the bus","Please wait 2 minutes"].forEach(t=>{const b=document.createElement("button");b.textContent=t;b.onclick=()=>say(t);$("chips").append(b)});
 renderChat();render();
}
function stat(i,p){const s=ROUTES[i].stops.length;if(p>=s-1+0.12)return"end";return null}
function render(){
 const r=ROUTES[cur],st=S[cur],n=r.stops.length;
 const at=Math.round(st.pos),isAt=Math.abs(st.pos-at)<0.12&&at<n;
 const arrived=st.pos>=n-1;
 $("tl").innerHTML=r.stops.map((s,i)=>{
  let c="up",lab="Upcoming";
  if(i===at&&isAt){c="here";lab="At stop now"}else if(i<st.pos){c="passed";lab="Departed"}
  return "<li class='"+c+"'><div class='dot'></div><div><div class='nm'>"+s[0]+"</div><small class='note'>"+lab+"</small></div><div class='tm'>"+fmt(s[1],st.delay)+"<small>Sch "+s[1]+"</small></div></li>"}).join("");
 const d=st.delay;
 $("late").textContent=d>0?d+" min late":"On time";
 $("pill").textContent=d>2?"Delayed":"Running well";$("pill").className="pill "+(d>2?"late":"ok");
 const prev=Math.floor(st.pos),next=Math.min(n-1,Math.ceil(st.pos));
 $("where").textContent=arrived?"Bus has reached "+r.stops[n-1][0]:isAt?"Bus is at "+r.stops[at][0]:"Left "+r.stops[prev][0]+" · next: "+r.stops[next][0]+" at "+fmt(r.stops[next][1],d);
 drawMap(r,st,at,isAt);
}
const ROADS=[],LM={};
const straight=r=>({pts:r.stops.map(s=>[s[2],s[3]]),idx:r.stops.map((_,i)=>i)});
const roadOf=i=>ROADS[i]||straight(ROUTES[i]);
async function loadRoad(i){const r=ROUTES[i];try{const c=r.stops.map(s=>s[3]+","+s[2]).join(";");
 const j=await(await fetch("https://router.project-osrm.org/route/v1/driving/"+c+"?overview=full&geometries=geojson")).json();
 const pts=j.routes[0].geometry.coordinates.map(p=>[p[1],p[0]]);let from=0;
 const idx=r.stops.map(s=>{let b=from,bd=1e9;for(let k=from;k<pts.length;k++){const d=(pts[k][0]-s[2])**2+(pts[k][1]-s[3])**2;if(d<bd){bd=d;b=k}}from=b;return b});
 ROADS[i]={pts,idx}}catch(e){}}
function along(road,pos){const p=road.pts,x=road.idx,n=x.length;if(pos>=n-1)return{bus:p[p.length-1],split:p.length-1};
 const i=Math.floor(pos),f=pos-i,t=x[i]+(x[i+1]-x[i])*f,k=Math.min(Math.floor(t),p.length-2),u=Math.min(1,t-k),a=p[k],b=p[k+1];
 return{bus:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],split:k}}
function drawMap(r,st,at,isAt,tgt,ix){const el=$(tgt);if(!el.clientWidth||!window.L)return;const road=roadOf(ix===undefined?cur:ix),p=road.pts;
 let o=LM[tgt];if(!o){const map=L.map(el);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(map);
  o=LM[tgt]={map,route:L.layerGroup().addTo(map),stops:L.layerGroup().addTo(map),w:0,key:"",fit:""}}
 if(o.w!==el.clientWidth){o.w=el.clientWidth;o.map.invalidateSize();o.fit=""}
 const{bus,split}=along(road,st.pos);
 if(o.fit!==r.bus+p.length){o.map.fitBounds(p,{padding:[30,30]});o.fit=r.bus+p.length}
 o.route.clearLayers();
 L.polyline(p,{color:"#fff",weight:9}).addTo(o.route);
 L.polyline(p.slice(0,split+1).concat([bus]),{color:"#d93025",weight:5}).addTo(o.route);
 L.polyline([bus].concat(p.slice(split+1)),{color:"#1a73e8",weight:5}).addTo(o.route);
 L.marker(bus,{icon:L.divIcon({html:"🚌",className:"busicon",iconSize:[30,30]})}).addTo(o.route);
 const key=r.bus+p.length+"|"+Math.floor(st.pos)+"|"+(isAt?at:-1);
 if(o.key!==key){o.key=key;o.stops.clearLayers();r.stops.forEach((s,i)=>{const here=i===at&&isAt;
  L.circleMarker([s[2],s[3]],{radius:here?10:7,color:"#fff",weight:2,fillColor:here?"#188a3e":i<st.pos?"#d93025":"#7a8794",fillOpacity:1}).bindTooltip(s[0],{permanent:true,direction:"top",className:"stoplbl",offset:[0,-6]}).addTo(o.stops)})}
 o.stops.eachLayer(l=>l.bringToFront())}
function note(t){const st=S[cur];st.log.unshift(t);$("notifs").innerHTML=st.log.slice(0,5).map(x=>"<div class='notif'>"+x+"</div>").join("")||"<div class='note'>No alerts yet.</div>"}
let lastAt={};
setInterval(()=>{
 S.forEach((st,i)=>{const n=ROUTES[i].stops.length;
  const before=Math.round(st.pos);
  st.pos+=0.025;if(st.pos>=n-1){st.pos=0;lastAt[i]=-1;KIDS.forEach(k=>{if(k.i===i)k.s="wait"});st.delay=Math.floor(Math.random()*6)}kidTick(i);
  if(Math.random()<0.02)st.delay=Math.max(0,st.delay+(Math.random()<0.6?1:-1));
  const a=Math.round(st.pos);if(Math.abs(st.pos-a)<0.12&&lastAt[i]!==a){lastAt[i]=a;if(i===cur)note("🟢 Bus arrived at "+ROUTES[i].stops[a][0]+" ("+(st.delay>0?st.delay+" min late":"on time")+")")}
 });
 if(!$("app").classList.contains("hidden"))render();if(!$("adm").classList.contains("hidden"))admRender();
},1000);
// chat
function renderChat(){const st=S[cur];$("chat").innerHTML=st.chat.length?st.chat.map(m=>"<div class='m"+(m[0]?" me":"")+"'>"+m[1]+"</div>").join(""):"<div class='note'>Message "+ROUTES[cur].cond+" about your child’s bus.</div>";$("chat").scrollTop=1e5;$("notifs").innerHTML=S[cur].log.slice(0,5).map(x=>"<div class='notif'>"+x+"</div>").join("")||"<div class='note'>No alerts yet.</div>"}
function say(t){t=t.trim();if(!t)return;const st=S[cur],k=cur;st.chat.push([1,t.replace(/</g,"&lt;")]);renderChat();$("msg").value="";
 setTimeout(()=>{const s=S[k];s.chat.push([0,"Noted. Current delay is "+s.delay+" min — I’ll update you. (demo auto-reply)"]);if(k===cur)renderChat()},1500)}
$("send").onclick=()=>say($("msg").value);
$("msg").onkeydown=e=>{if(e.key==="Enter")say($("msg").value)};
let ac=0;
function admRender(){if(ac>=ROUTES.length)ac=0;const r=ROUTES[ac],st=S[ac],n=r.stops.length,at=Math.round(st.pos),isAt=Math.abs(st.pos-at)<0.12&&at<n,d=st.delay;
 $("afleet").innerHTML=ROUTES.map((x,i)=>{const s=S[i];return "<button class='school"+(i===ac?" on":"")+"' onclick='ac="+i+";admRender()'><b>🚌 "+esc(x.bus)+"</b><span class='note'>"+esc(x.school)+"</span><br><span class='pill "+(s.delay>2?"late":"ok")+"'>"+(s.delay>0?s.delay+" min late":"On time")+"</span></button>"}).join("");
 $("atl").innerHTML=r.stops.map((s,i)=>{let c="up",lab="Upcoming";if(i===at&&isAt){c="here";lab="At stop now"}else if(i<st.pos){c="passed";lab="Departed"}return "<li class='"+c+"'><div class='dot'></div><div><div class='nm'>"+esc(s[0])+"</div><small class='note'>"+lab+"</small></div><div class='tm'>"+fmt(s[1],d)+"<small>Sch "+s[1]+"</small></div></li>"}).join("");
 const prev=Math.floor(st.pos),next=Math.min(n-1,Math.ceil(st.pos)),kids=KIDS.filter(k=>k.i===ac),on=kids.filter(k=>k.s==="on"||k.s==="done").length;
 $("ahead").textContent="Bus "+r.bus+" · "+(st.pos>=n-1?"reached "+r.stops[n-1][0]:isAt?"at "+r.stops[at][0]:"left "+r.stops[prev][0]+", next: "+r.stops[next][0])+" · "+(d>0?d+" min late":"on time");
 $("ainfo").textContent=r.school+" · Driver: "+r.driver+" · Conductor: "+r.cond+" · Students: "+on+" on board of "+kids.length+" registered";
 drawMap(r,st,at,isAt,"amap",ac)}
// child alerts + admin
const FEED=[];
function feed(type,t){FEED.unshift({type,t,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})});$("alerts").innerHTML=$("alerts2").innerHTML=FEED.slice(0,8).map(f=>"<div class='notif' style='border-left:4px solid var(--"+(f.type==="bad"?"red":"green")+");padding-left:8px;background:var(--"+(f.type==="bad"?"redbg":"greenbg")+")'>"+esc(f.t)+" <span class='note'>"+f.time+"</span></div>").join("")}
function kidTick(i){const st=S[i],n=ROUTES[i].stops.length;KIDS.forEach(k=>{if(k.i!==i)return;
 if(k.s==="wait"&&Math.abs(st.pos-k.si)<0.12){if(k.miss)k.s="pend";else{k.s="on";feed("ok","✅ "+k.n+" boarded Bus "+k.bus+" at "+k.stop)}}
 else if(k.s==="pend"&&st.pos>k.si+0.2){k.s="missed";feed("bad","⚠️ "+k.n+" missed the bus at "+k.stop+". The bus has moved on to school. Please arrange a drop or call the conductor.")}
 else if(k.s==="on"&&st.pos>=n-1-0.12){k.s="done";feed("ok","🎒 "+k.n+" has reached "+ROUTES[i].school+" safely")}})}
function initAdm(){$("sl").innerHTML=[...new Set(ROUTES.map(r=>r.school))].map(s=>'<option value="'+esc(s)+'">').join("");
 $("alist").innerHTML=ROUTES.map(r=>"<div class='notif'><b>🚌 "+esc(r.bus)+"</b> · "+esc(r.school)+"<br><span class='note'>"+esc(r.route)+" · "+r.stops.length+" stops"+(r.cap?" · "+esc(r.cap)+" seats":"")+"<br>Driver: "+esc(r.driver)+" ("+esc(r.dph||"-")+")<br>Conductor: "+esc(r.cond)+" ("+esc(r.ph)+")</span></div>").join("")}
$("areg").onclick=()=>{const g=id=>$(id).value.trim(),m=$("amsg");
 const stops=g("astops").split("\n").map(l=>l.split(",").map(x=>x.trim())).filter(a=>a[0]).map(a=>[a[0],/^\d{1,2}:\d{2}$/.test(a[1]||"")?a[1].padStart(5,"0"):"00:00",parseFloat(a[2]),parseFloat(a[3])]);stops.forEach((x,i)=>{if(isNaN(x[2])||isNaN(x[3])){x[2]=12.9716+i*0.012;x[3]=77.5946+i*0.009}});
 if(!g("asch")||!g("abus")||!g("arname")||stops.length<2||!g("adrv")||!g("acnd")||!g("acph")){m.textContent="Please fill school, bus number, route, at least 2 stops, driver and conductor details.";return}
 if(ROUTES.some(r=>r.bus.toLowerCase()===g("abus").toLowerCase())){m.textContent="This bus number is already registered.";return}
 ROUTES.push({school:g("asch"),route:g("arname")+" · "+(g("aarea")||"Area")+" → "+stops[stops.length-1][0],cond:g("acnd"),ph:g("acph"),bus:g("abus").toUpperCase(),driver:g("adrv"),dph:g("adph"),area:g("aarea"),cap:g("acap"),stops});
 S.push({pos:0,delay:0,log:[],chat:[]});loadRoad(ROUTES.length-1);m.textContent="✅ Bus "+g("abus").toUpperCase()+" registered and allocated to "+g("arname")+".";["asch","abus","acap","aarea","arname","astops","adrv","adph","acnd","acph"].forEach(x=>$(x).value="");initAdm();initStu();init()};
// student portal
const KIDS=[];
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function show(w){if(w==="adm")setTimeout(admRender,0);$("adm").classList.toggle("hidden",w!=="adm");$("app").classList.toggle("hidden",w!=="app");$("stu").classList.toggle("hidden",w!=="stu");document.querySelectorAll("#nav .tab").forEach(b=>b.classList.toggle("on",b.dataset.w===w))}
document.querySelectorAll("#nav .tab").forEach(b=>b.onclick=()=>show(b.dataset.w));
function initStu(){$("ksch").innerHTML=ROUTES.map((r,i)=>"<option value='"+i+"'>"+r.school+" · "+r.route.split(" · ")[0]+"</option>").join("");$("ksch").onchange=fillStu;fillStu();renderKids()}
function fillStu(){const r=ROUTES[$("ksch").value];$("kbus").innerHTML="<option>Bus "+r.bus+" · "+r.route.split(" · ")[0]+"</option>";$("kstop").innerHTML="<option disabled>Pickup stop</option>"+r.stops.slice(0,-1).map(s=>"<option>"+esc(s[0])+"</option>").join("");$("kstop").selectedIndex=1}
$("kreg").onclick=()=>{const n=$("kname").value.trim(),c=$("kcls").value.trim();if(!n||!c){$("kmsg").textContent="Please enter the student’s name and class.";return}
 const i=+$("ksch").value;const stp=$("kstop").value,si=ROUTES[i].stops.findIndex(s=>s[0]===stp);KIDS.push({n,c,roll:$("kroll").value.trim(),i,bus:ROUTES[i].bus,stop:stp,si,ph:$("kph").value.trim(),miss:$("kmiss").checked,s:S[i].pos>si+0.2?"later":"wait"});$("kmiss").checked=false;
 $("kmsg").textContent="✅ "+n+" registered on bus "+ROUTES[i].bus+".";["kname","kcls","kroll","kph"].forEach(x=>$(x).value="");renderKids()};
function renderKids(){
 $("klist").innerHTML=KIDS.length?KIDS.map((k,x)=>"<div class='notif'><b>"+esc(k.n)+"</b> · Class "+esc(k.c)+(k.roll?" · #"+esc(k.roll):"")+"<br><span class='note'>"+ROUTES[k.i].school+" · Bus "+k.bus+" · Pickup: "+esc(k.stop)+(k.ph?" · "+esc(k.ph):"")+"</span><br><button class='tab' onclick='KIDS.splice("+x+",1);renderKids()'>Remove</button></div>").join(""):"<div class='note'>No students registered yet.</div>";
 $("kids").innerHTML=KIDS.length?"<div class='lg' style='margin:0 0 6px'>My children — tap to track their bus</div><div class='tabs'>"+KIDS.map(k=>"<button class='tab"+(k.i===cur?" on":"")+"' onclick='cur="+k.i+";init()'>🎒 "+esc(k.n)+" · "+k.bus+"</button>").join("")+"</div>":"<div class='note'>No children registered yet — add them in the Student portal.</div>"}
ROUTES.forEach((_,i)=>loadRoad(i));
