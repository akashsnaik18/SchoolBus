import express from "express";import cors from "cors";import nodemailer from "nodemailer";import "dotenv/config";
const app=express();app.use(cors());app.use(express.json({limit:"50kb"}));
const esc=s=>String(s).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
const tx=nodemailer.createTransport({service:"gmail",auth:{user:process.env.GMAIL_USER,pass:(process.env.GMAIL_APP_PASSWORD||"").replace(/\s/g,"")}});
app.get("/api/health",(_q,r)=>r.json({ok:true,mailConfigured:!!process.env.GMAIL_USER}));
app.post("/api/notify",async(q,r)=>{try{
 const{to,subject,text}=q.body||{};
 const list=[].concat(to||[]).filter(e=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)).slice(0,10);
 if(!list.length||!subject||!text)return r.status(400).json({error:"to, subject and text are required"});
 await tx.sendMail({from:`SchoolBus Connect <${process.env.GMAIL_USER}>`,to:list.join(","),subject:String(subject).slice(0,150),text:String(text).slice(0,3000),
  html:`<div style="font-family:Arial,sans-serif"><h3>🚌 SchoolBus Connect</h3><pre style="font:inherit;white-space:pre-wrap">${esc(String(text).slice(0,3000))}</pre></div>`});
 r.json({ok:true})}catch(e){console.error("Mail error:",e.message);r.status(500).json({error:e.message})}});
const port=process.env.PORT||5000;app.listen(port,()=>console.log("Mail server running on http://localhost:"+port));
