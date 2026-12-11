import KN from "./kn";
// English / Kannada. t("English text",{vars}) returns the Kannada text when Kannada is selected (falls back to English).
let lang="en";try{lang=localStorage.getItem("sbc-lang")||"en"}catch{}
export const getLang=()=>lang;
export const setLang=l=>{lang=l;try{localStorage.setItem("sbc-lang",l)}catch{}};
export const t=(s,v)=>{let o=(lang==="kn"&&KN[s])||s;return v?o.replace(/\{(\w+)\}/g,(_,k)=>v[k]??""):o};
