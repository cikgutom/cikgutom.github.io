// Jana senarai rakaman suara DIKONGSI (audio/ms/ & audio/en/) untuk semua modul, terus daripada data modul.
// Perkataan yang berulang (contoh "ayam" dalam Huruf & Bunyi Awal) disenaraikan SEKALI sahaja.
// Juga: fail .ogg yang sebenarnya M4A (Telegram) ditukar namanya kepada .m4a secara automatik.
//
// Guna (dari folder laman):
//   node alat/jana-senarai-rakaman-semua.js <folder-output>
// Contoh: node alat/jana-senarai-rakaman-semua.js bahan-kongsi
const fs=require("fs"),path=require("path");
const ROOT=path.resolve(__dirname,".."),OUT=path.resolve(process.argv[2]||"bahan-kongsi");
const read=f=>fs.readFileSync(path.join(ROOT,f),"utf8");

// Ambil "const NAMA=<nilai>" daripada fail modul (kurungan seimbang), kemudian nilai dengan pemalar lain
function getConst(src,name,ctx={}){
  const i=src.indexOf(`const ${name}=`);if(i<0)throw new Error(`tiada const ${name}`);
  let j=src.indexOf("=",i)+1;const open=src[j],close={"[":"]","{":"}"}[open];let d=0,k=j;
  for(;k<src.length;k++){if(src[k]===open)d++;else if(src[k]===close&&--d===0)break}
  return Function(...Object.keys(ctx),`return (${src.slice(j,k+1)})`)(...Object.values(ctx));
}
// MESTI sama dengan SiapSedia.slug() dalam shared/siapsedia.js
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");

const L={ms:new Map(),en:new Map()}; // slug → {say, kumpulan, modul:Set}
const add=(lang,text,say,group,mod)=>{const k=slug(text);if(!L[lang].has(k))L[lang].set(k,{say,group,mods:new Set()});L[lang].get(k).mods.add(mod)};

// Huruf, Bunyi Awal & Padan Huruf
const huruf=read("huruf/index.html"),WORDS=getConst(huruf,"WORDS"),FOR=getConst(huruf,"FOR");
const ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for(const lang of ["ms","en"]){
  for(const c of ABC){add(lang,"huruf "+c,`nama huruf "${c}"`,"1. Nama huruf","Huruf, Bunyi Awal, Padan Huruf")}
  add(lang,FOR[lang],`"${FOR[lang]}"`,"2. Perkataan penghubung","Huruf, Bunyi Awal");
  WORDS[lang].forEach(([w])=>add(lang,w,`"${w}"`,"3. Perkataan contoh huruf","Huruf, Bunyi Awal"));
}
// Nombor & Kira
const NAMES=getConst(read("nombor/index.html"),"NAMES");
for(const lang of ["ms","en"])NAMES[lang].forEach(w=>add(lang,w,`"${w}"`,"4. Nombor","Nombor, Kira & Padan"));
const kTX=getConst(read("kira/index.html"),"TX");
for(const lang of ["ms","en"]){add(lang,kTX[lang].sayA,`"${kTX[lang].sayA}"`,"7. Arahan","Kira & Padan");add(lang,kTX[lang].find,`"${kTX[lang].find}"`,"7. Arahan","Kira & Padan")}
// Suku Kata (suku kata BM sahaja; perkataan BM & EN)
const LV=getConst(read("suku-kata/index.html"),"LEVELS");
for(const lv of [1,2])for(const lang of ["ms","en"])for(const [w] of LV[lv][lang]){
  const parts=w.split("-");
  if(lang==="ms")parts.forEach(p=>add("ms","sk "+p,`suku kata "${p}"`,"5. Suku kata","Suku Kata"));
  add(lang,parts.join(""),`"${parts.join("")}"`,"3b. Perkataan suku kata","Suku Kata");
}
// Jom Baca (BM sahaja): bunyi vokal/konsonan & suku kata (sk-…), perkataan, perkataan dalam ayat
{
  const JM=getConst(read("jom-baca/index.html"),"M");
  for(const m of JM){if(m.soon)continue;const mod=`Jom Baca Modul ${m.no}`;
    for(const g of m.bunyi){if(g.k)add("ms","sk "+g.k,`bunyi "${g.k}"`,"5. Suku kata",mod);
      for(const x of g.items){const s=Array.isArray(x)?x[0]:x;add("ms","sk "+s,`suku kata "${s}"`,"5. Suku kata",mod);if(Array.isArray(x))add("ms",x[1],`"${x[1]}"`,"3b. Perkataan suku kata",mod)}}
    for(const [w] of m.kata){w.split("-").forEach(p=>add("ms","sk "+p,`suku kata "${p}"`,"5. Suku kata",mod));const r=w.replace(/-/g,"");add("ms",r,`"${r}"`,"3b. Perkataan suku kata",mod)}
    for(const [s] of m.ayat)for(const w of s.replace(/[.,?!]/g,"").split(/\s+/).filter(Boolean))add("ms",w,`"${w}"`,"8. Perkataan bacaan",mod);
  }
}
// Garisan Asas
const garisan=read("garisan/index.html");
const P=getConst(garisan,"P",{ln:()=>0,ar:()=>0,cat:()=>0,pl:()=>0,spiral:()=>0});
P.forEach(p=>{add("ms",p[2],`"${p[2]}"`,"6. Nama garisan","Garisan Asas");add("en",p[3],`"${p[3]}"`,"6. Nama garisan","Garisan Asas")});
// Warna & Bentuk (arahan penuh setiap pusingan)
const warna=read("warna/index.html"),COL=getConst(warna,"COL"),SHP=getConst(warna,"SHP"),R=getConst(warna,"R");
const wTX=getConst(warna,"TX",{COL,SHP});
for(const lang of ["ms","en"])R.forEach(r=>{const a=wTX[lang].ask(r);add(lang,a,`"${a}"`,"7. Arahan","Warna & Bentuk")});

// Vokal, Baca Perkataan, Eja (perkataan bergambar) & Baca Ayat
{
  const kata=getConst(read("shared/kata.js").replace("SiapSedia.kata=","const KATA="),"KATA");
  const vW=getConst(read("vokal/index.html"),"W");
  for(const lang of ["ms","en"]){
    kata[lang].forEach(([w])=>add(lang,w,`"${w}"`,"8. Perkataan bacaan","Baca Perkataan, Eja"));
    vW[lang].forEach(([w])=>add(lang,w,`"${w}"`,"8. Perkataan bacaan","Huruf Vokal"));
  }
  const S=getConst(read("ayat/index.html"),"S");
  for(const lang of ["ms","en"])S[lang].forEach(([s])=>add(lang,s,`ayat "${s}"`,"9. Ayat","Baca Ayat"));
}

// Nombor 10–20 (Surih Nombor mod 10–20 & Nombor 11–20), Tambah & Tolak, Banding & Ukur
{
  const N20=getConst(read("nombor20/index.html"),"N20");
  for(const lang of ["ms","en"])N20[lang].forEach(w=>add(lang,w,`"${w}"`,"4. Nombor","Surih Nombor, Nombor 11–20"));
  const TW=getConst(read("tambah/index.html"),"W");
  for(const lang of ["ms","en"])["plus","minus","eq"].forEach(k=>add(lang,TW[lang][k],`"${TW[lang][k]}"`,"10. Matematik","Tambah & Tolak"));
  const R=getConst(read("banding/index.html"),"R",{grp:()=>"",big:()=>"",bar:()=>"",col:()=>""});
  R.forEach(([ms,en])=>{for(const [lang,s] of [["ms",ms],["en",en]]){const c=s.replace(/[🍓]/gu,"").trim();add(lang,c,`"${c}"`,"7. Arahan","Banding & Ukur")}});
}

// Corak & Susun, Wang, Masa
{
  const cTX=getConst(read("corak/index.html"),"TX");
  const cl=s=>s.replace(/[^\p{L}\d' ?]/gu,"").trim();
  for(const lang of ["ms","en"])Object.values(cTX[lang]).forEach(s=>add(lang,cl(s),`"${cl(s)}"`,"7. Arahan","Corak & Susun"));
  const wang=read("wang/index.html"),D=getConst(wang,"D"),wTX=getConst(wang,"TX",{D});
  Object.values(D).forEach(d=>{add("ms",d[3],`"${d[3]}"`,"11. Wang & masa","Wang");add("en",d[4],`"${d[4]}"`,"11. Wang & masa","Wang")});
  for(const lang of ["ms","en"]){add(lang,wTX[lang].find,`"${wTX[lang].find}"`,"7. Arahan","Wang");add(lang,cl(wTX[lang].askB),`"${cl(wTX[lang].askB)}"`,"7. Arahan","Wang")}
  const masa=read("masa/index.html"),T=getConst(masa,"TIMES"),A=getConst(masa,"ACT"),DY=getConst(masa,"DAYS"),HR=getConst(masa,"HOURS"),NUM=getConst(masa,"NUM");
  const mTX=getConst(masa,"TX",{NUM});
  for(const lang of ["ms","en"]){
    T[lang].forEach(([n])=>add(lang,n,`"${n}"`,"11. Wang & masa","Masa"));
    A.forEach(a=>{const s=lang==="ms"?a[1]:a[2];add(lang,s,`"${s}"`,"11. Wang & masa","Masa")});
    DY[lang].forEach(d=>add(lang,d,`"${d}"`,"11. Wang & masa","Masa"));
    HR.forEach(h=>{const s=mTX[lang].pk(h);add(lang,s,`"${s}"`,"11. Wang & masa","Masa")});
  }
}

// Suku Kata Jawi & Sambung Huruf Jawi — suara BM (suku kata rumi & perkataan Melayu)
{
  const kj=Function("return "+read("shared/kata-jawi.js").match(/kata:(\[[\s\S]*?\]\])/)[1])();
  kj.forEach(([w])=>{const r=w.replace(/-/g,"");add("ms",r,`"${r}"`,"8. Perkataan bacaan","Suku Kata Jawi, Sambung Huruf Jawi")});
  // Mod A Suku Kata Jawi guna rakaman suku kata (sk-ba …)
  const sj=read("suku-jawi/index.html"),KON=getConst(sj,"KON"),VOW=getConst(sj,"VOW");
  KON.forEach((c,i)=>{const r=c+VOW[i%3];add("ms","sk "+r,`suku kata "${r}"`,"5. Suku kata","Suku Kata, Suku Kata Jawi")});
}

// Semak fail sedia ada (+ betulkan .ogg yang sebenarnya M4A)
const fixed=[];
function have(lang,k){
  const dir=path.join(ROOT,"audio",lang);if(!fs.existsSync(dir))return false;
  const ogg=path.join(dir,k+".ogg");
  if(fs.existsSync(ogg)&&fs.readFileSync(ogg).slice(4,8).toString()==="ftyp"&&!fs.existsSync(path.join(dir,k+".m4a"))){
    fs.renameSync(ogg,path.join(dir,k+".m4a"));fixed.push(`audio/${lang}/${k}.ogg → .m4a`);
  }
  return [".m4a",".mp3",".wav"].some(e=>fs.existsSync(path.join(dir,k+e)));
}
const LN={ms:"BM",en:"English"};
fs.mkdirSync(OUT,{recursive:true});
for(const lang of ["ms","en"]){
  const rows=[...L[lang].entries()].sort((a,b)=>a[1].group.localeCompare(b[1].group,"ms")||0);
  let done=0,cur="",body="";
  for(const [k,v] of rows){
    if(v.group!==cur){cur=v.group;body+=`\n### ${cur}\n\n| ✓ | Sebut | Nama fail | Digunakan dalam |\n|---|---|---|---|\n`}
    const ok=have(lang,k);if(ok)done++;
    body+=`| ${ok?"✅":"⬜"} | ${v.say} | \`${k}.m4a\` | ${[...v.mods].join(", ")} |\n`;
  }
  const md=`# Senarai Rakaman Suara — ${LN[lang]} (semua modul)

Letak fail dalam folder **\`audio/${lang}/\`** di dalam folder laman. Sudah ada: **${done} / ${rows.length}**.
Setiap perkataan hanya perlu dirakam **sekali** — fail yang sama digunakan oleh semua modul yang disenaraikan.
Rakaman yang belum ada akan diganti dengan suara mesin, jadi boleh rakam sedikit demi sedikit (mulakan dengan bahagian yang paling kerap didengar: nombor & huruf).

## Cara merakam (iPhone → Telegram → laptop)

1. **Voice Memos**: sebut **satu** perkataan, berhenti. Potong senyap di awal & hujung (••• → Edit Recording → Trim).
2. Tukar nama rakaman kepada **nama fail tanpa \`.m4a\`**, contoh \`${[...L[lang].keys()][0]}\`.
3. Share → Telegram → Saved Messages. Di laptop: klik kanan → Save As → folder \`audio/${lang}/\`.
4. Jika Telegram menyimpan sebagai \`.ogg\`, tidak mengapa — skrip ini menukarnya kepada \`.m4a\` secara automatik.
5. Beritahu Claude untuk semak & kemas kini senarai ini.

> Privasi: rakam suara **guru sahaja**, bukan kanak-kanak. Fail ini akan diterbitkan di laman awam.
${body}`;
  fs.writeFileSync(path.join(OUT,`senarai-rakaman-${lang}.md`),md);
  console.log(`${lang}: ${rows.length} rakaman, sudah ada ${done}`);
}
if(fixed.length)console.log("Dibetulkan:\n  "+fixed.join("\n  "));
