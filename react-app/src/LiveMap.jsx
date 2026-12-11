import {useEffect,useRef,useState} from "react";
import L from "leaflet";import "leaflet/dist/leaflet.css";
import {along} from "./geo";import {stamp} from "./store";import {t,getLang} from "./i18n";import {stat} from "./Shared";

// Google-Maps-style live map.
//  • If VITE_GOOGLE_MAPS_KEY is set  -> the real Google Maps JavaScript API (roads, traffic look, satellite, Street names).
//  • If not (or the key is rejected)  -> a Google-like map built from free tiles (Voyager style) + Map/Satellite switch.
const KEY=window.GOOGLE_MAPS_KEY||import.meta.env.VITE_GOOGLE_MAPS_KEY;
const BLUE="#4285F4",RED="#d93025",GREEN="#188a3e",GREY="#7a8794";
const stopColor=(i,m,at,isAt)=>i===at&&isAt?GREEN:i<m.pos?RED:GREY;

let loader;
const loadGoogle=()=>loader||(loader=new Promise((ok,fail)=>{
 if(window.google&&window.google.maps)return ok(window.google.maps);
 window.__gmReady=()=>ok(window.google.maps);
 const sc=document.createElement("script");sc.async=true;
 sc.src=`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&callback=__gmReady&v=weekly&language=${getLang()}&region=IN`;
 sc.onerror=()=>{loader=null;fail(new Error("Google Maps failed to load"))};document.head.appendChild(sc)}));

// ---------- real Google Maps ----------
function GoogleView({r,m,road,follow,api,onFail}){
 const el=useRef(),g=useRef({}),fit=useRef(""),key=useRef(""),busRef=useRef(null),[ready,setReady]=useState(false);
 const{at,isAt}=stat(r,m),{bus,split}=along(road,m.pos),p=road.pts;busRef.current=bus;
 useEffect(()=>{let dead=false;window.gm_authFailure=()=>onFail();
  loadGoogle().then(maps=>{if(dead)return;
   const map=new maps.Map(el.current,{center:{lat:p[0][0],lng:p[0][1]},zoom:13,streetViewControl:false,gestureHandling:"greedy"});
   g.current={maps,map,stops:[],info:new maps.InfoWindow(),
    casing:new maps.Polyline({map,strokeColor:"#fff",strokeWeight:9,zIndex:1}),
    done:new maps.Polyline({map,strokeColor:RED,strokeWeight:5,zIndex:2}),
    todo:new maps.Polyline({map,strokeColor:BLUE,strokeWeight:5,zIndex:2}),
    bus:new maps.Marker({map,zIndex:999,title:"Bus",icon:{path:maps.SymbolPath.CIRCLE,scale:17,fillColor:"#fff",fillOpacity:1,strokeColor:BLUE,strokeWeight:4},label:{text:"🚌",fontSize:"18px"}})};
   api.current.focus=()=>{map.setZoom(16);map.panTo({lat:busRef.current[0],lng:busRef.current[1]})};
   setReady(true)}).catch(onFail);
  return()=>{dead=true}},[]);
 useEffect(()=>{if(!ready)return;
  const{maps,map,casing,done,todo,info}=g.current,ll=a=>({lat:a[0],lng:a[1]}),f=r.bus+p.length;
  if(fit.current!==f){const b=new maps.LatLngBounds();p.forEach(x=>b.extend(ll(x)));map.fitBounds(b,40);fit.current=f}
  const path=p.map(ll);casing.setPath(path);done.setPath([...path.slice(0,split+1),ll(bus)]);todo.setPath([ll(bus),...path.slice(split+1)]);g.current.bus.setPosition(ll(bus));
  const k=f+"|"+Math.floor(m.pos)+"|"+(isAt?at:-1);
  if(key.current!==k){key.current=k;g.current.stops.forEach(x=>x.setMap(null));
   g.current.stops=r.stops.map((s,i)=>{const here=i===at&&isAt,mk=new maps.Marker({map,position:ll([s[2],s[3]]),title:s[0],zIndex:10,
    icon:{path:maps.SymbolPath.CIRCLE,scale:here?9:7,fillColor:stopColor(i,m,at,isAt),fillOpacity:1,strokeColor:"#fff",strokeWeight:2}});
    mk.addListener("click",()=>{const d=document.createElement("b");d.textContent=s[0]+" · "+s[1];info.setContent(d);info.open(map,mk)});return mk})}
  if(follow.current)map.panTo(ll(bus))});
 return<div ref={el} className="lmap"/>}

// ---------- Google-like map without an API key ----------
const VOYAGER="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
const SAT="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const SATLBL="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}";
function TileView({r,m,road,follow,api}){
 const el=useRef(),mp=useRef(),rg=useRef(),sg=useRef(),tl=useRef(),ll2=useRef(),fit=useRef(""),key=useRef(""),busRef=useRef(null),[sat,setSat]=useState(false);
 const{at,isAt}=stat(r,m),{bus,split}=along(road,m.pos),p=road.pts;busRef.current=bus;
 useEffect(()=>{const map=L.map(el.current,{zoomControl:false,attributionControl:true});
  L.control.zoom({position:"bottomright"}).addTo(map);map.attributionControl.setPrefix(false);
  rg.current=L.layerGroup().addTo(map);sg.current=L.layerGroup().addTo(map);mp.current=map;
  api.current.focus=()=>map.setView(busRef.current,16);return()=>map.remove()},[]);
 useEffect(()=>{const map=mp.current;if(tl.current)tl.current.remove();if(ll2.current){ll2.current.remove();ll2.current=null}
  if(sat){ll2.current=L.tileLayer(SATLBL,{maxZoom:19}).addTo(map)}
  tl.current=sat?L.tileLayer(SAT,{maxZoom:19,attribution:"Imagery © Esri"}):L.tileLayer(VOYAGER,{subdomains:"abcd",maxZoom:20,attribution:"© OpenStreetMap contributors © CARTO"});
  tl.current.addTo(map);tl.current.bringToBack()},[sat]);
 useEffect(()=>{const map=mp.current;if(!map)return;
  const f=r.bus+p.length;if(fit.current!==f){map.fitBounds(p,{padding:[30,30]});fit.current=f}
  rg.current.clearLayers();
  const line=(pts,color,w)=>L.polyline(pts,{color,weight:w,opacity:1,lineCap:"round",lineJoin:"round"}).addTo(rg.current);
  line(p,"#fff",10);line([...p.slice(0,split+1),bus],RED,6);line([bus,...p.slice(split+1)],BLUE,6);
  L.marker(bus,{icon:L.divIcon({html:'<div class="gbus"><span>🚌</span></div>',className:"",iconSize:[38,38],iconAnchor:[19,19]}),zIndexOffset:1000}).addTo(rg.current);
  const k=f+"|"+Math.floor(m.pos)+"|"+(isAt?at:-1);
  if(key.current!==k){key.current=k;sg.current.clearLayers();
   r.stops.forEach((s,i)=>{const here=i===at&&isAt;
    L.circleMarker([s[2],s[3]],{radius:here?10:7,color:"#fff",weight:3,fillColor:stopColor(i,m,at,isAt),fillOpacity:1})
     .bindTooltip(s[0],{permanent:true,direction:"top",className:"stoplbl",offset:[0,-6]}).addTo(sg.current)})}
  sg.current.eachLayer(l=>l.bringToFront());if(follow.current)map.panTo(bus,{animate:false})});
 return<><div ref={el} className="lmap"/>
  <div className="gtype"><button className={sat?"":"on"} onClick={()=>setSat(false)}>{t("Map")}</button><button className={sat?"on":""} onClick={()=>setSat(true)}>{t("Satellite")}</button></div></>}

export default function LiveMap({r,m,road}){
 const follow=useRef(false),api=useRef({}),[google,setGoogle]=useState(!!KEY),{bus}=along(road,m.pos);
 return(<div><div className="gmap">
   {google?<GoogleView r={r} m={m} road={road} follow={follow} api={api} onFail={()=>setGoogle(false)}/>:<TileView r={r} m={m} road={road} follow={follow} api={api}/>}
   <div className="gbar"><button onClick={()=>api.current.focus&&api.current.focus()}>📍 {t("Bus")}</button><label><input type="checkbox" onChange={e=>{follow.current=e.target.checked}}/> {t("Follow")}</label></div></div>
  <div className="mapfoot"><span>🕒 {stamp(new Date())}</span><span>{t("🔄 Live · updates every second")}</span><span>🚌 {m.wait>0?t("Waiting at stop"):t("{n} km/h",{n:Math.round(m.kmh)})}</span>
   <a href={`https://www.google.com/maps/search/?api=1&query=${bus[0]},${bus[1]}`} target="_blank" rel="noreferrer">{t("Open in Google Maps ↗")}</a></div></div>)}
