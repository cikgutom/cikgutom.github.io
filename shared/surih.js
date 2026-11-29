/* Enjin surihan dikongsi untuk modul SiapSedia (huruf, nombor, ...).
   Perlukan siapsedia.js dimuatkan dahulu.

   1) Bina garisan dengan SiapSedia.path (koordinat 0–1, ikut urutan tulisan):
        T = garis atas, X = garis tengah, B = garis dasar, D = garis ekor
        ln(x1,y1,x2,y2)          garis lurus
        ar(cx,cy,rx,ry,a0,a1)    lengkok; darjah: 0 kanan, 90 bawah, -90 atas; sudut menurun = lawan jam
        cat(...bahagian)          sambung beberapa bahagian jadi satu garisan
        dot(x,y)                  titik (contoh titik huruf i)
   2) Panggil SiapSedia.surih({...}). Lihat huruf/index.html atau nombor/index.html sebagai contoh. */
(()=>{
const T=.15,X=.45,B=.75,D=.93;
const ln=(x1,y1,x2,y2)=>{const n=Math.max(2,Math.ceil(Math.hypot(x2-x1,y2-y1)/.008)),p=[];for(let i=0;i<=n;i++)p.push([x1+(x2-x1)*i/n,y1+(y2-y1)*i/n]);return p};
const ar=(cx,cy,rx,ry,a0,a1)=>{const r=Math.PI/180,n=Math.max(6,Math.ceil(Math.abs(a1-a0)*r*Math.max(rx,ry)/.008)),p=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*r;p.push([cx+rx*Math.cos(a),cy+ry*Math.sin(a)])}return p};
const cat=(...s)=>s.reduce((a,b)=>a.concat(a.length?b.slice(1):b),[]);
const dot=(x,y)=>[[x,y]];
// Garisan berbilang titik: pl(x1,y1, x2,y2, x3,y3, ...) — sambungan garis lurus pendek
const pl=(...v)=>{const s=[];for(let i=2;i<v.length;i+=2)s.push(ln(v[i-2],v[i-1],v[i],v[i+1]));return cat(...s)};
SiapSedia.path={T,X,B,D,ln,ar,cat,dot,pl};

/* Teks umum enjin. Modul tambah: title, item ("huruf"/"letter"), Item ("Huruf"/"Letter"), dan boleh tindih yang lain. */
const BASE={
  ms:{say:"🔊 Dengar",show:"👆 Tunjuk",undo:"↶ Undur",clear:"🧽 Padam",check:"✔ Semak",prev:"◀ Sebelum",next:"Seterusnya ▶",crayon:"Krayon:",
    note:"Bintang dan pilihan bahasa disimpan dalam peranti ini sahaja.",
    start:(it,c)=>`Surih ${it} ${c} dengan jari kamu!`,retry:(it,c)=>`Cuba lagi! Surih ${it} ${c}.`,keep:"Bagus, teruskan!",
    need1:it=>`Surih seluruh ${it} dulu ya 🙂`,need2:"Sikit lagi! Ada bahagian belum disurih.",
    res:["","Boleh! Cuba kemaskan lagi.","Bagus!","Hebat sekali!"],moreStar:"Ikut anak panah untuk dapat ⭐ lagi.",
    arrow:"Ikut arah anak panah 🙂",follow:"Ikut nombor dan anak panah 👆",cheer3:"Hebat!",cheer:"Bagus!",
    aHome:"Menu utama",aLang:"Bahasa",aMode:"Jenis",aCard:"Kawasan surih",aInk:it=>`Surih ${it} di sini dengan jari`,aStrip:it=>`Pilih ${it}`,
    aColors:"Warna krayon",stars:"bintang",color:"Warna"},
  en:{say:"🔊 Listen",show:"👆 Show me",undo:"↶ Undo",clear:"🧽 Clear",check:"✔ Check",prev:"◀ Back",next:"Next ▶",crayon:"Crayon:",
    note:"Stars and language choice are saved on this device only.",
    start:(it,c)=>`Trace the ${it} ${c} with your finger!`,retry:(it,c)=>`Try again! Trace the ${it} ${c}.`,keep:"Great, keep going!",
    need1:it=>`Trace the whole ${it} first 🙂`,need2:"Almost! Some parts are not traced yet.",
    res:["","Nice! Try to be neater.","Good job!","Awesome!"],moreStar:"Follow the arrows to get another ⭐.",
    arrow:"Follow the arrows 🙂",follow:"Follow the numbers and arrows 👆",cheer3:"Awesome!",cheer:"Good job!",
    aHome:"Home",aLang:"Language",aMode:"Type",aCard:"Tracing area",aInk:it=>`Trace the ${it} here with your finger`,aStrip:it=>`Choose a ${it}`,
    aColors:"Crayon colours",stars:"stars",color:"Colour"}
};

/* cfg:
   storeKey  kunci localStorage kemajuan (daftar juga dalam SiapSedia.keys)
   count     bilangan item
   modes     [{id,label}] pilihan (contoh huruf besar/kecil); tiada = satu mod "N"
   key(i)    kunci simpanan bintang item i (lalai: String(i))
   label(i,mode)        teks item (jalur & kad)
   glyph(i,mode)        senarai garisan item
   card(i,lang,mode)    {pic:HTML gambar, word:teks} atau {pic, html:HTML perkataan}
   say(i,lang)          teks untuk butang Dengar
   sayLang              bahasa suara butang Dengar jika berbeza daripada bahasa UI (contoh Jawi: "ms")
   sayItems(i,lang)     (pilihan) jujukan Dengar dengan rakaman: [[teks, jeda ms, "audio/nama-asas"], ...]
                        menggantikan say(); bahagian tanpa rakaman disebut dengan suara mesin
   clips(i,lang)        (pilihan) senarai nama asas rakaman untuk dimuat lebih awal bila item dibuka
   rtl                  true = tulisan kanan ke kiri (jalur huruf diterbalikkan; butang Sebelum/Seterusnya & kekunci anak panah kekal seperti BM/BI)
   tx {ms:{...},en:{...}} */
SiapSedia.surih=function(cfg){
const modes=cfg.modes||[{id:"N"}],N=cfg.count,MAX=N*3*modes.length;
const TXS={};for(const l of ["ms","en"])TXS[l]=Object.assign({},BASE[l],cfg.tx[l]);
const key=i=>cfg.key?cfg.key(i):String(i);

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
  <section class="card" id="card">
    <div class="stage" id="stage"><canvas id="guide"></canvas><canvas id="ink"></canvas><canvas id="fx"></canvas></div>
    <div class="bar" aria-hidden="true"><i id="prog"></i></div>
    <p class="msg" id="msg" role="status"></p>
  </section>
  <aside class="side">
    <div class="word"><div class="pic" id="pic" aria-hidden="true"></div><div><b id="big"></b><span id="wordTxt"></span></div></div>
    <div class="btns tools">
      <button class="btn" id="say"></button><button class="btn show" id="show"></button>
      <button class="btn" id="undo"></button><button class="btn" id="clear"></button>
    </div>
    <div class="btns nav">
      <button class="btn check" id="check"></button><button class="btn" id="prev"></button><button class="btn go" id="next"></button>
    </div>
    <div class="colors" role="group" id="colors"><small id="crayon"></small></div>
  </aside>
</main>
<div class="stripWrap"><nav class="strip" id="strip"></nav><p class="note" id="note"></p></div>`;
if(cfg.rtl)document.body.classList.add("rtl");

/* ---------- Keadaan ---------- */
const COLS=["#ff6b4a","#2f9bdc","#2fbf71","#8b5cf6","#14263b"];
const ARROW="#ff8a3d",GREEN="#2fbf71";
const $=id=>document.getElementById(id);
const stage=$("stage"),gC=$("guide"),iC=$("ink"),fC=$("fx");
const g=gC.getContext("2d"),ic=iC.getContext("2d"),fx=fC.getContext("2d");
const HR=220,hit=document.createElement("canvas");hit.width=hit.height=HR;const hc=hit.getContext("2d",{willReadFrequently:true});
let mode=modes[0].id,idx=0,color=COLS[0],S=400,dpr=1,strokes=[],cur=null,tpl=[],fillM=null,tolM=null,samples=[],done=false,lastCov=0,kCur=0;
let lang=SiapSedia.getLang();
let store=SiapSedia.readJSON(cfg.storeKey);if(!store||typeof store!=="object")store={};
for(const m of modes)if(!store[m.id]||typeof store[m.id]!=="object")store[m.id]={};
const save=()=>SiapSedia.writeJSON(cfg.storeKey,store);
const tx=()=>TXS[lang];
const ch=()=>cfg.label(idx,mode);
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Templat & topeng ---------- */
function paintStroke(ctx,pts,sc,w,col){
  if(!pts.length)return;ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap="round";ctx.lineJoin="round";
  if(pts.length===1){ctx.beginPath();ctx.arc(pts[0][0]*sc,pts[0][1]*sc,w/2,0,7);ctx.fill();return}
  ctx.beginPath();ctx.moveTo(pts[0][0]*sc,pts[0][1]*sc);for(const p of pts)ctx.lineTo(p[0]*sc,p[1]*sc);ctx.stroke();
}
function buildTpl(){
  tpl=cfg.glyph(idx,mode).map(p=>{let len=0;for(let i=1;i<p.length;i++)len+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);
    const a=p[0],b=p[p.length-1];return{p,len,dot:p.length<2,closed:p.length>2&&Math.hypot(a[0]-b[0],a[1]-b[1])<.03}});
  const o=document.createElement("canvas");o.width=o.height=HR;const x=o.getContext("2d",{willReadFrequently:true});
  for(const t of tpl)paintStroke(x,t.p,HR,HR*.09,"#000");
  let d=x.getImageData(0,0,HR,HR).data;fillM=new Uint8Array(HR*HR);
  for(let i=0;i<HR*HR;i++)fillM[i]=d[i*4+3]>120?1:0;
  x.clearRect(0,0,HR,HR);for(const t of tpl)paintStroke(x,t.p,HR,HR*.17,"#000");
  d=x.getImageData(0,0,HR,HR).data;tolM=new Uint8Array(HR*HR);
  for(let i=0;i<HR*HR;i++)tolM[i]=d[i*4+3]>60?1:0;
  samples=[];for(let y=1;y<HR;y+=3)for(let xx=1;xx<HR;xx+=3)if(fillM[y*HR+xx])samples.push(y*HR+xx);
}

/* ---------- Lukis panduan, nombor urutan & anak panah ---------- */
function head(p,ang,col){
  const s=S*.034;g.save();g.translate(p[0]*S,p[1]*S);g.rotate(ang);g.fillStyle=col;
  g.beginPath();g.moveTo(s,0);g.lineTo(-s*.7,-s*.8);g.lineTo(-s*.25,0);g.lineTo(-s*.7,s*.8);g.closePath();g.fill();g.restore();
}
function arrows(t){
  g.setLineDash([]);paintStroke(g,t.p,S,Math.max(3,S*.012),ARROW);
  const gap=Math.min(.16,t.len/2.2);let acc=0,next=gap*.9;
  for(let i=1;i<t.p.length;i++){const a=t.p[i-1],b=t.p[i];acc+=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(acc>=next&&acc<t.len-.05){head(b,Math.atan2(b[1]-a[1],b[0]-a[0]),ARROW);next+=gap}}
  if(!t.closed){const n=t.p.length,e=t.p[n-1],f=t.p[Math.max(0,n-3)];head(e,Math.atan2(e[1]-f[1],e[0]-f[0]),ARROW)}
}
function numDot(p,n,on){
  const r=S*.04,x=p[0]*S,y=p[1]*S;
  g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=on?GREEN:"rgba(47,191,113,.35)";g.fill();
  g.lineWidth=Math.max(2,S*.007);g.strokeStyle="#fff";g.stroke();
  g.fillStyle="#fff";g.font=`800 ${Math.round(S*.05)}px "Baloo 2",sans-serif`;g.textAlign="center";g.textBaseline="middle";g.fillText(n,x,y+S*.003);
}
function drawGuide(){
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,S,S);
  const hl=(y,c,w,dash)=>{g.beginPath();g.setLineDash(dash||[]);g.strokeStyle=c;g.lineWidth=w;g.moveTo(0,y*S);g.lineTo(S,y*S);g.stroke()};
  hl(T,"#dfe8f2",2);hl(X,"#dfe8f2",2,[S*.02,S*.016]);hl(B,"#b9c9db",3);hl(D,"#eef3f9",2);g.setLineDash([]);
  for(const t of tpl)paintStroke(g,t.p,S,S*.09,"#e3ebf4");
  g.setLineDash([S*.018,S*.022]);for(const t of tpl)if(!t.dot)paintStroke(g,t.p,S,Math.max(2,S*.006),"#9fb2c8");g.setLineDash([]);
  if(kCur<tpl.length&&!tpl[kCur].dot)arrows(tpl[kCur]);
  for(let k=tpl.length-1;k>kCur;k--)numDot(tpl[k].p[0],k+1,false);
  if(kCur<tpl.length)numDot(tpl[kCur].p[0],kCur+1,true);
}
function redrawInk(){
  ic.setTransform(dpr,0,0,dpr,0,0);ic.clearRect(0,0,S,S);hc.clearRect(0,0,HR,HR);
  for(const s of strokes){paintStroke(ic,s.p,S,S*.065,s.c);paintStroke(hc,s.p,HR,HR*.17,"#000")}
}

/* ---------- Semakan ---------- */
const px=v=>Math.min(HR-1,Math.max(0,Math.round(v*HR)));
function coverage(d){
  if(!samples.length)return 0;d=d||hc.getImageData(0,0,HR,HR).data;let c=0;
  for(const i of samples)if(d[i*4+3]>100)c++;return c/samples.length;
}
function strokeCov(d){
  return tpl.map(t=>{let c=0,n=0;for(let i=0;i<t.p.length;i+=2){n++;if(d[(px(t.p[i][1])*HR+px(t.p[i][0]))*4+3]>100)c++}return n?c/n:0});
}
function outside(){
  let n=0,o=0;for(const s of strokes)for(const p of s.p){n++;if(!tolM[px(p[1])*HR+px(p[0])])o++}
  return n?o/n:0;
}
function setProg(){
  const d=hc.getImageData(0,0,HR,HR).data;lastCov=coverage(d);
  let k=strokeCov(d).findIndex(v=>v<.85);if(k<0)k=tpl.length;
  if(k!==kCur){kCur=k;drawGuide()}
  $("prog").style.width=Math.round(lastCov*100)+"%";
}
// Padankan satu garisan kanak-kanak dengan garisan templat, kemudian semak arahnya.
function analyse(s){
  s.k=-1;s.fwd=false;s.rev=false;
  const kp=s.p.filter((_,i)=>i%2===0);let best=-1,bc=0,bi=null;
  tpl.forEach((t,k)=>{const ids=[];for(const q of kp){let md=1e9,mi=0;for(let i=0;i<t.p.length;i++){const dx=t.p[i][0]-q[0],dy=t.p[i][1]-q[1],dd=dx*dx+dy*dy;if(dd<md){md=dd;mi=i}}if(md<.0036)ids.push(mi)}
    if(ids.length>bc){bc=ids.length;best=k;bi=ids}});
  if(best<0||bc<Math.max(1,kp.length*.4))return;
  const t=tpl[best];s.k=best;if(t.dot){s.fwd=true;return}
  const n=t.p.length-1;let sum=0;
  for(let i=1;i<bi.length;i++){let dd=(bi[i]-bi[i-1])/n;if(t.closed){if(dd>.5)dd-=1;if(dd<-.5)dd+=1}sum+=dd}
  s.fwd=sum>.02;s.rev=sum<-.05;
}
const dirAll=()=>tpl.every((t,k)=>t.dot||strokes.some(s=>s.k===k&&s.fwd));

/* ---------- Input sentuh ---------- */
function pos(e){const r=iC.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
iC.addEventListener("pointerdown",e=>{if(done)return;e.preventDefault();try{iC.setPointerCapture(e.pointerId)}catch(_){}cur={c:color,p:[pos(e)]};strokes.push(cur);redrawLast()});
iC.addEventListener("pointermove",e=>{if(!cur)return;e.preventDefault();let evs=e.getCoalescedEvents?e.getCoalescedEvents():[];if(!evs.length)evs=[e];for(const ev of evs)cur.p.push(pos(ev));redrawLast()});
const end=()=>{if(!cur)return;const s=cur;cur=null;analyse(s);setProg();
  if(lastCov>=.9&&kCur>=tpl.length)finish();else if(s.rev)msg(tx().arrow);else if(lastCov>.3)msg(tx().keep)};
iC.addEventListener("pointerup",end);iC.addEventListener("pointercancel",end);iC.addEventListener("lostpointercapture",end);
function redrawLast(){
  const s=cur;if(!s)return;const n=s.p.length,seg=s.p.slice(Math.max(0,n-2));
  ic.setTransform(dpr,0,0,dpr,0,0);paintStroke(ic,seg,S,S*.065,s.c);paintStroke(hc,seg,HR,HR*.17,"#000");
}

/* ---------- Mesej & suara ---------- */
function msg(t){$("msg").textContent=t}
const speak=t=>SiapSedia.speak(t,lang);

function finish(){
  const t=tx(),cov=coverage(),out=outside();
  if(cov<.75){msg(cov<.4?t.need1(t.item):t.need2);return}
  const dir=dirAll(),st=(out<.12?2:1)+(dir?1:0);done=true;
  const k=key(idx);store[mode][k]=Math.max(store[mode][k]||0,st);save();
  msg(t.res[st]+" "+"⭐".repeat(st)+(dir?"":" "+t.moreStar));
  speak(st===3?t.cheer3:t.cheer);renderStrip();renderTotal();confetti(st);
}

/* ---------- Kesan: konfeti & demo ---------- */
let fxRun=0;
function clearFx(){fxRun++;fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,S,S)}
function confetti(n){
  if(reduced())return;
  const id=++fxRun,P=[];for(let i=0;i<40+n*25;i++)P.push({x:S/2,y:S*.55,vx:(Math.random()-.5)*S*.03,vy:-Math.random()*S*.035-S*.01,c:COLS[i%4],r:S*(.008+Math.random()*.01),a:Math.random()*6});
  let f=0;const step=()=>{if(id!==fxRun)return;fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,S,S);
    for(const p of P){p.vy+=S*.0012;p.x+=p.vx;p.y+=p.vy;p.a+=.2;fx.fillStyle=p.c;fx.save();fx.translate(p.x,p.y);fx.rotate(p.a);fx.fillRect(-p.r,-p.r/2,p.r*2,p.r);fx.restore()}
    if(++f<90)requestAnimationFrame(step);else fx.clearRect(0,0,S,S)};
  requestAnimationFrame(step);
}
function demo(){
  msg(tx().follow);clearFx();if(reduced())return;
  const id=fxRun,trail=[],col="rgba(255,107,74,.6)";let k=0,t0=null;
  const step=ts=>{if(id!==fxRun)return;if(t0===null)t0=ts;
    const tp=tpl[k],dur=tp.dot?300:tp.len/.7*1000,f=Math.min(1,Math.max(0,(ts-t0)/dur));
    fx.setTransform(dpr,0,0,dpr,0,0);fx.clearRect(0,0,S,S);
    for(const q of trail)paintStroke(fx,q,S,S*.035,col);
    const part=tp.p.slice(0,Math.max(1,Math.round(f*tp.p.length)));paintStroke(fx,part,S,S*.035,col);
    const tip=part[part.length-1];fx.font=`${Math.round(S*.09)}px sans-serif`;fx.textAlign="center";fx.textBaseline="top";fx.fillText("👆",tip[0]*S,tip[1]*S);
    if(f>=1){trail.push(tp.p);k++;t0=ts+300;
      if(k>=tpl.length){setTimeout(()=>{if(id===fxRun)fx.clearRect(0,0,S,S)},800);return}}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
}

/* ---------- Saiz ---------- */
function resize(){
  dpr=Math.min(window.devicePixelRatio||1,2.5);S=stage.clientWidth||400;
  for(const c of [gC,iC,fC]){c.width=Math.round(S*dpr);c.height=Math.round(S*dpr)}
  drawGuide();redrawInk();
}
new ResizeObserver(()=>resize()).observe(stage);

/* ---------- Muat item & paparan ---------- */
function updWord(){
  const c=cfg.card(idx,lang,mode);$("pic").innerHTML=c.pic;$("big").textContent=ch();
  if(c.html!=null)$("wordTxt").innerHTML=c.html;else $("wordTxt").textContent=c.word;
}
function load(i){
  idx=(i+N)%N;strokes=[];cur=null;done=false;clearFx();SiapSedia.stopSpeech();
  if(cfg.clips)SiapSedia.preload(cfg.clips(idx,lang));
  buildTpl();kCur=0;updWord();drawGuide();redrawInk();setProg();msg(tx().start(tx().item,ch()));renderStrip();
  // Tengahkan butang dalam jalur (tatal jalur sahaja, bukan halaman; berfungsi untuk kiri→kanan & kanan→kiri)
  const st=$("strip"),b=st.children[idx];
  if(b){const br=b.getBoundingClientRect(),sr=st.getBoundingClientRect();st.scrollBy({left:br.left+br.width/2-(sr.left+sr.width/2),behavior:reduced()?"auto":"smooth"})}
}
function renderStrip(){
  const t=tx();let h="";
  for(let i=0;i<N;i++){const s=store[mode][key(i)]||0,c=cfg.label(i,mode);
    h+=`<button data-i="${i}" ${i===idx?'aria-current="true"':''} aria-label="${t.Item} ${c}${s?", "+s+" "+t.stars:""}">${c}<small>${"★".repeat(s)}</small></button>`}
  $("strip").innerHTML=h;
}
function renderTotal(){let t=0;for(const m of modes)for(const k in store[m.id])t+=+store[m.id][k]||0;$("total").textContent=`⭐ ${t} / ${MAX}`}
function setMode(m){mode=m;document.querySelectorAll("#modeGrp button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===m));load(idx)}
function applyLang(){
  const t=tx();document.documentElement.lang=lang;document.title=t.title;$("title").textContent=t.title;
  for(const id of ["say","show","undo","clear","check","prev","next","crayon","note"])$(id).textContent=t[id];
  $("home").setAttribute("aria-label",t.aHome);$("langGrp").setAttribute("aria-label",t.aLang);
  if($("modeGrp"))$("modeGrp").setAttribute("aria-label",t.aMode);
  $("card").setAttribute("aria-label",t.aCard);iC.setAttribute("aria-label",t.aInk(t.item));
  $("strip").setAttribute("aria-label",t.aStrip(t.item));$("colors").setAttribute("aria-label",t.aColors);
  document.querySelectorAll(".sw").forEach((b,i)=>b.setAttribute("aria-label",t.color+" "+(i+1)));
  $("langMs").setAttribute("aria-pressed",lang==="ms");$("langEn").setAttribute("aria-pressed",lang==="en");
}
function setLang(l){
  lang=l;SiapSedia.setLang(l);
  applyLang();updWord();renderStrip();if(!done)msg(tx().start(tx().item,ch()));
  if(cfg.clips)SiapSedia.preload(cfg.clips(idx,lang)); // rakaman bahasa baharu
}

/* ---------- Butang ---------- */
$("colors").insertAdjacentHTML("beforeend",COLS.map((c,i)=>`<button class="sw" style="background:${c}" data-c="${c}" aria-pressed="${i===0}"></button>`).join(""));
$("colors").addEventListener("click",e=>{const b=e.target.closest(".sw");if(!b)return;color=b.dataset.c;for(const s of document.querySelectorAll(".sw"))s.setAttribute("aria-pressed",s===b)});
$("strip").addEventListener("click",e=>{const b=e.target.closest("button");if(b)load(+b.dataset.i)});
$("say").onclick=()=>cfg.sayItems
  ?SiapSedia.speakSeq(cfg.sayItems(idx,lang),cfg.sayLang||lang)
  :SiapSedia.speak(cfg.say(idx,lang),cfg.sayLang||lang);
$("show").onclick=demo;
$("undo").onclick=()=>{if(done)return;strokes.pop();redrawInk();setProg()};
$("clear").onclick=()=>{strokes=[];done=false;clearFx();redrawInk();setProg();msg(tx().retry(tx().item,ch()))};
$("check").onclick=()=>{if(!done)finish()};
$("next").onclick=()=>load(idx+1);$("prev").onclick=()=>load(idx-1);
if($("modeGrp"))$("modeGrp").addEventListener("click",e=>{const b=e.target.closest("button");if(b)setMode(b.dataset.m)});
$("langMs").onclick=()=>setLang("ms");$("langEn").onclick=()=>setLang("en");
const fwd="ArrowRight",back="ArrowLeft";
document.addEventListener("keydown",e=>{if(e.key===fwd)load(idx+1);if(e.key===back)load(idx-1)});
try{speechSynthesis.getVoices()}catch(e){}

document.querySelectorAll("#modeGrp button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===mode));
applyLang();renderTotal();load(0);resize();
if(document.fonts&&document.fonts.load)document.fonts.load(`800 40px "Baloo 2"`).then(()=>drawGuide()).catch(()=>{});
};
})();
