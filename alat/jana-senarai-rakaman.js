// Jana senarai rakaman suara daripada data L dalam modul (nama fail sentiasa sepadan dengan kod).
// L: [huruf, nama, perkataan, sebutan rumi, ...]
// Guna (dari folder projek):
//   node alat/jana-senarai-rakaman.js hijaiyah/index.html bahan-kongsi/senarai-rakaman-hijaiyah.md hijaiyah/audio
const fs=require("fs"),path=require("path");
const [,,page,out,audioDir]=process.argv;
const src=fs.readFileSync(page,"utf8");
const title=(src.match(/<title>([^<]*)<\/title>/)||[])[1]||"Modul";
const L=eval(src.match(/const L=(\[[\s\S]*?\]);/)[1]);
// mesti sama dengan slug() dalam modul
const slug=s=>s.toLowerCase().replace(/['’]/g,"").replace(/\s+/g,"-");
const nn=i=>String(i+1).padStart(2,"0");
const have=b=>audioDir&&[".m4a",".mp3",".wav"].some(e=>fs.existsSync(path.join(audioDir,b+e)));
const folder=path.relative(process.cwd(),audioDir||path.join(path.dirname(page),"audio")).replace(/\\/g,"/");
let done=0;
const rows=L.map(([h,nm,word,rm],i)=>{
  const a=`${nn(i)}-huruf-${slug(nm)}`,b=`${nn(i)}-kata-${slug(rm)}`;
  const ca=have(a)?"✅":"⬜",cb=have(b)?"✅":"⬜";done+=(ca==="✅")+(cb==="✅");
  return `| ${nn(i)} | ${h} | ${ca} "${nm}" → \`${a}.m4a\` | ${cb} "${rm}" (${word}) → \`${b}.m4a\` |`;
});
const md=`# Senarai Rakaman Suara — ${title}

Rakam **${L.length*2} fail**: nama setiap huruf dan perkataan contohnya. Sudah ada: **${done} / ${L.length*2}**.
Rakaman yang belum ada akan diganti dengan suara mesin, jadi boleh rakam sedikit demi sedikit.

## Cara merakam

1. Guna aplikasi rakaman di phone: **Voice Memos** (iPhone/iPad) atau **Perakam / Recorder** (Android).
2. Bilik yang senyap. Pegang phone kira-kira sejengkal dari mulut.
3. **Satu fail untuk satu sebutan.** Sebut sekali sahaja, jelas dan perlahan sedikit — seperti mengajar di kelas.
4. Potong senyap di awal dan hujung (Voice Memos: Edit → Trim) supaya jeda dalam laman tepat.
5. Namakan fail **tepat** seperti dalam jadual (huruf kecil, guna \`-\`). Format \`.m4a\`, \`.mp3\` atau \`.wav\` semua boleh.
6. Letak semua fail dalam folder **\`${folder}/\`** dalam projek, kemudian beritahu Claude untuk semak & push.

> Privasi: rakam suara **guru sahaja**, bukan kanak-kanak. Fail ini akan diterbitkan di laman awam.

## Jadual rakaman

| No | Huruf | Nama huruf | Perkataan contoh |
|---|---|---|---|
${rows.join("\n")}

⚠️ Jika guru menukar nama huruf atau perkataan contoh, minta Claude kemas kini data dan jana semula
senarai ini **sebelum** merakam, kerana nama fail ikut data.
`;
fs.writeFileSync(out,md);console.log("ok",L.length*2,"fail; sudah ada",done);
