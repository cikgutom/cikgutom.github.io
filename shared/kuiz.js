/* Enjin kuiz dikongsi — modul bukan surihan (Vokal, Baca, Ayat, Eja, Tambah …).
   Modul hanya memberi data:  SiapSedia.kuiz({...})  — enjin membina halaman, jalur, bintang, suara & storan.

   cfg:
     storeKey   kunci localStorage (daftar dalam SiapSedia.keys)
     title      {ms,en}
     perLang    true = kandungan berbeza ikut bahasa → kumpulan kemajuan "ms-A", "en-A" …
                false → kumpulan kemajuan ialah id mod sahaja ("A", "B" …)
                (mesti sama dengan `parts` modul dalam SiapSedia.modules)
     modes      [{id, label}]  (label boleh emoji; satu mod = tiada butang mod)
     count(mode, lang)            bilangan soalan
     item(i, mode, lang)  →  {
       key?      kunci storan (lalai: i)
       strip     label jalur (emoji/teks)
       ask       arahan pendek di atas soalan
       q         HTML soalan (gambar/perkataan/ayat)
       say       [[teks, jeda, klip?]] — butang Dengar (klip = teks untuk nama fail rakaman; false = tiada)
       autoSay?  true = disebut bila soalan dibuka (selepas sentuhan pertama)
       type      "pick" (pilih satu) | "order" (tekan ikut urutan)
       options   pick:  [{v, html, label?}]  + answer: v
                 order: [{v, html, label?}]  (termasuk pengacau) + seq: [v, v, …]  + slotHtml?(v)
       cols?     bilangan lajur jubin
       done?     {show?: HTML dipapar dalam #reveal, say?: [[…]]} bila betul
     }
     sayLang?   bahasa suara & rakaman tetap (contoh "ms" untuk Jawi); lalai = bahasa UI
     tx         teks tambahan/ganti {ms:{…}, en:{…}} (lihat BASE)
   Privasi: hanya bintang tanpa nama disimpan (readJSON/writeJSON). */
(function(){
const BASE={
  ms:{say:"🔊 Dengar",again:"🔁 Ulang",prev:"◀ Sebelum",next:"Seterusnya ▶",good:"Betul! 👍",wrong:"Cuba lagi 🙂",hint:"Cari yang bercahaya ✨",
    res:["","Siap! Cuba lagi tanpa silap.","Bagus!","Hebat sekali!"],note:"Bintang dan pilihan bahasa disimpan dalam peranti ini sahaja.",
    aHome:"Menu utama",aLang:"Bahasa",aMode:"Jenis latihan",aCard:"Soalan",aTiles:"Pilihan jawapan",aStrip:"Pilih soalan",Item:"Soalan",stars:"bintang"},
  en:{say:"🔊 Listen",again:"🔁 Again",prev:"◀ Back",next:"Next ▶",good:"Yes! 👍",wrong:"Try again 🙂",hint:"Find the glowing one ✨",
    res:["","Done! Try again with no mistakes.","Good job!","Awesome!"],note:"Stars and language choice are saved on this device only.",
    aHome:"Home",aLang:"Language",aMode:"Activity type",aCard:"Question",aTiles:"Answer choices",aStrip:"Choose a question",Item:"Question",stars:"stars"}
};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");

SiapSedia.kuiz=function(cfg){
  const TX={ms:Object.assign({},BASE.ms,(cfg.tx||{}).ms),en:Object.assign({},BASE.en,(cfg.tx||{}).en)};
  const modes=cfg.modes&&cfg.modes.length?cfg.modes:[{id:"N",label:""}];
  document.body.innerHTML=`
<header class="top">
  <div class="brand"><a class="home" id="home" href="../index.html">🏠</a><h1 id="title"></h1></div>
  <div class="score">
    <div class="seg" role="group" id="langGrp"><button id="langMs" lang="ms">BM</button><button id="langEn" lang="en">EN</button></div>
    ${modes.length>1?`<div class="seg" role="group" id="modeGrp">${modes.map(m=>`<button data-m="${m.id}">${m.label}</button>`).join("")}</div>`:""}
    <span class="pill" id="total"></span>
  </div>
</header>
<main>
  <section class="card kz" id="card">
    <p class="ask" id="ask"></p>
    <div id="q"></div>
    <div class="slots" id="slots"></div>
    <div class="reveal" id="reveal" aria-live="polite"></div>
    <p class="msg" id="msg" role="status"></p>
  </section>
  <aside class="side">
    <div class="tiles" id="tiles" role="group"></div>
    <div class="btns">
      <button class="btn" id="say"></button><button class="btn" id="again"></button>
      <button class="btn" id="prev"></button><button class="btn go" id="next"></button>
    </div>
  </aside>
</main>
<div class="stripWrap"><nav class="strip" id="strip"></nav><p class="note" id="note"></p></div>`;

  const $=id=>document.getElementById(id);
  let lang=SiapSedia.getLang(),mode=modes[0].id,idx=0,it=null,mistakes=0,done=false,filled=0,touched=false;
  let store=SiapSedia.readJSON(cfg.storeKey);if(!store||typeof store!=="object")store={};
  const part=()=>cfg.perLang?`${lang}-${mode}`:mode;
  const grp=()=>{const p=part();if(!store[p]||typeof store[p]!=="object")store[p]={};return store[p]};
  const tx=()=>TX[lang],n=()=>cfg.count(mode,lang),keyOf=(i,x)=>String(x&&x.key!=null?x.key:i);
  const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
  const msg=t=>$("msg").textContent=t;
  const vl=()=>cfg.sayLang||lang; // bahasa suara
  const clipOf=s=>s[2]===false?null:SiapSedia.clip(vl(),s[2]||s[0]);
  const seq=list=>(list||[]).map(s=>[s[0],s[1]||0,clipOf(s)]);
  const speak=list=>{if(list&&list.length)SiapSedia.speakSeq(seq(list),vl())};
  const preload=x=>SiapSedia.preload([...(x.say||[]),...((x.done&&x.done.say)||[])].map(clipOf).filter(Boolean));

  function load(i){
    SiapSedia.stopSpeech();
    idx=(i+n())%n();it=cfg.item(idx,mode,lang);mistakes=0;done=false;filled=0;
    $("ask").textContent=it.ask||"";$("q").innerHTML=it.q||"";$("reveal").innerHTML="";msg("");
    const opts=it.type==="order"?shuffle(it.options.slice()):it.options;
    $("slots").innerHTML=it.type==="order"?it.seq.map(()=>`<span class="slot"></span>`).join(""):"";
    $("slots").classList.toggle("many",it.type==="order"&&it.seq.length>4);
    const cols=it.cols||(it.type==="order"?Math.min(opts.length,opts.length>4?3:2):Math.min(opts.length,3));
    $("tiles").style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;
    $("tiles").innerHTML=opts.map(o=>`<button class="tile ${it.tileClass||""}" data-v="${esc(o.v)}"${o.label?` aria-label="${esc(o.label)}"`:""}>${o.html}</button>`).join("");
    preload(it);renderStrip();
    const st=$("strip"),b=st.children[idx];
    if(b){const br=b.getBoundingClientRect(),sr=st.getBoundingClientRect();st.scrollBy({left:br.left+br.width/2-(sr.left+sr.width/2),behavior:reduced()?"auto":"smooth"})}
    if(it.autoSay&&touched)setTimeout(()=>speak(it.say),250);
  }
  function hintCorrect(v){const h=[...document.querySelectorAll(".tile")].find(x=>!x.disabled&&x.dataset.v===String(v));if(h)h.classList.add("hint");msg(tx().hint)}
  function wrong(b,want){
    mistakes++;b.classList.remove("no");void b.offsetWidth;b.classList.add("no");
    if(mistakes>=2)hintCorrect(want);else msg(tx().wrong);
  }
  function finish(){
    done=true;const st=it.type==="order"?(mistakes===0?3:mistakes<=2?2:1):(mistakes===0?3:mistakes===1?2:1);
    const g=grp(),k=keyOf(idx,it);g[k]=Math.max(g[k]||0,st);SiapSedia.writeJSON(cfg.storeKey,store);
    document.querySelectorAll("#q .gap").forEach(g=>g.classList.add("on")); // huruf yang hilang dipapar
    if(it.done&&it.done.show)$("reveal").innerHTML=it.done.show;
    msg(tx().res[st]+" "+"⭐".repeat(st));
    speak((it.done&&it.done.say)||it.say);renderStrip();renderTotal();
  }
  function tap(b){
    if(done||b.disabled)return;touched=true;
    document.querySelectorAll(".tile.hint").forEach(x=>x.classList.remove("hint"));
    if(it.type==="order"){
      const want=String(it.seq[filled]);
      if(b.dataset.v===want){
        const slot=$("slots").children[filled];slot.innerHTML=it.slotHtml?it.slotHtml(it.seq[filled]):b.innerHTML;slot.classList.add("on");
        b.disabled=true;filled++;
        if(filled===it.seq.length)finish();else msg(tx().good);
      }else wrong(b,want);
    }else{
      if(b.dataset.v===String(it.answer)){b.classList.add("ok");finish()}
      else wrong(b,it.answer);
    }
  }
  function renderStrip(){
    const t=tx(),g=grp();let h="";
    for(let i=0;i<n();i++){const x=i===idx&&it?it:cfg.item(i,mode,lang),s=g[keyOf(i,x)]||0;
      h+=`<button data-i="${i}" ${i===idx?'aria-current="true"':''} aria-label="${t.Item} ${i+1}${s?", "+s+" "+t.stars:""}">${x.strip}<small>${"★".repeat(s)}</small></button>`}
    $("strip").innerHTML=h;
  }
  function renderTotal(){const g=grp();let s=0;for(const k in g)s+=+g[k]||0;$("total").textContent=`⭐ ${s} / ${n()*3}`}
  function applyLang(){
    const t=tx();document.documentElement.lang=lang;document.title=cfg.title[lang];$("title").textContent=cfg.title[lang];
    for(const id of ["say","again","prev","next","note"])$(id).textContent=t[id];
    $("home").setAttribute("aria-label",t.aHome);$("langGrp").setAttribute("aria-label",t.aLang);
    if($("modeGrp"))$("modeGrp").setAttribute("aria-label",t.aMode);
    $("card").setAttribute("aria-label",t.aCard);$("tiles").setAttribute("aria-label",t.aTiles);$("strip").setAttribute("aria-label",t.aStrip);
    $("langMs").setAttribute("aria-pressed",lang==="ms");$("langEn").setAttribute("aria-pressed",lang==="en");
  }
  function setMode(m){mode=m;document.querySelectorAll("#modeGrp button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));renderTotal();load(idx)}
  function setLang(l){lang=l;SiapSedia.setLang(l);applyLang();renderTotal();load(idx)}

  $("tiles").addEventListener("click",e=>{const b=e.target.closest(".tile");if(b)tap(b)});
  $("strip").addEventListener("click",e=>{const b=e.target.closest("button");if(b){touched=true;load(+b.dataset.i)}});
  if($("modeGrp"))$("modeGrp").addEventListener("click",e=>{const b=e.target.closest("button");if(b){touched=true;setMode(b.dataset.m)}});
  $("say").onclick=()=>{touched=true;speak(it.say)};
  $("again").onclick=()=>{touched=true;load(idx)};
  $("prev").onclick=()=>{touched=true;load(idx-1)};$("next").onclick=()=>{touched=true;load(idx+1)};
  $("langMs").onclick=()=>setLang("ms");$("langEn").onclick=()=>setLang("en");
  document.addEventListener("keydown",e=>{if(e.target.closest&&e.target.closest("input"))return;
    if(e.key==="ArrowRight"){touched=true;load(idx+1)}if(e.key==="ArrowLeft"){touched=true;load(idx-1)}});
  addEventListener("pageshow",e=>{if(e.persisted){const l=SiapSedia.getLang();if(l!==lang)setLang(l)}});
  applyLang();
  if($("modeGrp"))document.querySelectorAll("#modeGrp button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===mode));
  renderTotal();load(0);
  return {load,get lang(){return lang},get mode(){return mode}};
};
})();
