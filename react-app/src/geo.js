// Road geometry for the route. Falls back to straight lines between stops if the routing service is unreachable.
export const straight=r=>({pts:r.stops.map(s=>[s[2],s[3]]),idx:r.stops.map((_,i)=>i)});
export async function fetchRoad(r){
 const c=r.stops.map(s=>s[3]+","+s[2]).join(";");
 const j=await(await fetch(`https://router.project-osrm.org/route/v1/driving/${c}?overview=full&geometries=geojson`)).json();
 const pts=j.routes[0].geometry.coordinates.map(([x,y])=>[y,x]);let from=0;
 const idx=r.stops.map(s=>{let b=from,bd=1e9;for(let k=from;k<pts.length;k++){const d=(pts[k][0]-s[2])**2+(pts[k][1]-s[3])**2;if(d<bd){bd=d;b=k}}from=b;return b});
 return{pts,idx}}
export function along(road,pos){const p=road.pts,x=road.idx,n=x.length;if(pos>=n-1)return{bus:p[p.length-1],split:p.length-1};
 const i=Math.floor(pos),f=pos-i,t=x[i]+(x[i+1]-x[i])*f,k=Math.min(Math.floor(t),p.length-2),u=Math.min(1,t-k),a=p[k],b=p[k+1];
 return{bus:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],split:k}}
