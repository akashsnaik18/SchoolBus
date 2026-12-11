const API=import.meta.env.VITE_API_URL||"http://localhost:5000";
// Sends a real email through the Node/Gmail server (see /server). Returns true/false.
export async function sendMail(to,subject,text){
 try{const r=await fetch(API+"/api/notify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({to,subject,text})});return r.ok}catch{return false}}
