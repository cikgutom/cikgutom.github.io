/* Enjin permainan dikongsi (🎮 Permainan): Pop Belon, Kad Memori, Katak Lompat.
   Halaman permainan hanya mengandungi data dan memanggil:
     SiapSedia.game({id, type:"belon"|"memori"|"katak", icon, title:{ms,en}, rounds:[{id, ic, ms, en, make(lang)}]})
   make(lang) memulangkan kandungan satu pusingan (dijana rawak setiap kali main):
     belon  → 10 soalan {ask:html, say, ans, pool:[nilai pengacau], sayA?}
     memori → 6 pasangan [[html, sebutan, bahasa?, kelas?], [html, sebutan, bahasa?, kelas?]]
     katak  → 10 soalan {ask:html, say, ans, opts:[3 pilihan], sayA?}
   Bintang terbaik (1–3) setiap pusingan disimpan dalam store.R[id] — sama format dengan parts [["R","",max]].
   cfg.sayLang: paksa bahasa suara (contoh Jawi: sentiasa "ms"). Teks Jawi dipapar dengan fon Noto Naskh Arabic (muat dalam halaman).
   Tiada data peribadi; storan melalui SiapSedia.readJSON/writeJSON. */
(function(){
const S=window.SiapSedia;
const NUM_MS=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"];
const NUM_EN=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const TENS_EN=["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function num(n,lang){
  if(lang==="en"){if(n<20)return NUM_EN[n];if(n===100)return "one hundred";const t=Math.floor(n/10),u=n%10;return TENS_EN[t]+(u?"-"+NUM_EN[u]:"")}
  if(n<10)return NUM_MS[n];if(n===10)return "sepuluh";if(n===11)return "sebelas";if(n<20)return NUM_MS[n-10]+" belas";if(n===100)return "seratus";
  const t=Math.floor(n/10),u=n%10;return NUM_MS[t]+" puluh"+(u?" "+NUM_MS[u]:"");
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// 3 pilihan: jawapan + 2 pengacau berbeza
const near=(ans,cands)=>{ans=String(ans);const c=shuffle([...new Set(cands.map(String))].filter(v=>v!==ans));return shuffle([ans,c[0],c[1]].filter(v=>v!==undefined))};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduced=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;

const TX={
  ms:{play:"▶ Main",again:"🔁 Main lagi",next:"Seterusnya ▶",listen:"Dengar",good:["Betul!","Hebat!","Bagus!","Pandai!"],wrong:"Bukan itu. Cuba lagi 🙂",hint:"Cari yang bercahaya ✨",
    res:["","Siap! Main lagi untuk 3 bintang.","Bagus!","Hebat sekali!"],moves:n=>`Langkah: ${n}`,
    how:{belon:"Lihat dan dengar, kemudian pop belon yang betul! 🎈",memori:"Buka 2 kad. Cari pasangan yang sepadan! 🃏",katak:"Pilih jawapan yang betul supaya katak melompat pulang! 🐸"},
    note:"Bintang dan pilihan bahasa disimpan dalam peranti ini sahaja.",aHome:"Menu utama",aLang:"Bahasa",aRound:"Pilih permainan",card:"Kad",stars:"bintang"},
  en:{play:"▶ Play",again:"🔁 Play again",next:"Next ▶",listen:"Listen",good:["Yes!","Great!","Well done!","Clever!"],wrong:"Not that one. Try again 🙂",hint:"Find the glowing one ✨",
    res:["","Done! Play again for 3 stars.","Good job!","Awesome!"],moves:n=>`Moves: ${n}`,
    how:{belon:"Look and listen, then pop the right balloon! 🎈",memori:"Flip 2 cards. Find the matching pairs! 🃏",katak:"Pick the right answer to help the frog hop home! 🐸"},
    note:"Stars and language choice are saved on this device only.",aHome:"Home",aLang:"Language",aRound:"Choose a game",card:"Card",stars:"stars"}
};

function game(cfg){
  const SK=S.keys[cfg.id],R=cfg.rounds,$=id=>document.getElementById(id);
  let lang=S.getLang(),ri=0,state="start",G=null;
  let store=S.readJSON(SK);if(!store||typeof store!=="object")store={};if(!store.R||typeof store.R!=="object")store.R={};
  const t=()=>TX[lang],rd=()=>R[ri];
  const say=(text,l)=>{l=l||cfg.sayLang||lang;S.speakSeq([[String(text),0,S.clip(l,String(text))]],l)};
  const goodWord=()=>pick(t().good);

  document.body.insertAdjacentHTML("afterbegin",`<header class="top"><div class="brand"><a class="home" id="home" href="${cfg.home||"../../index.html"}">🏠</a><h1 id="title"></h1></div>
    <div class="score"><div class="seg" role="group" id="langGrp"><button id="langMs" lang="ms">BM</button><button id="langEn" lang="en">EN</button></div><span class="pill" id="total"></span></div></header>
    <main class="gm"><nav class="rounds" id="rounds"></nav><section class="gcard" id="stage" aria-live="polite"></section><p class="note" id="note"></p></main>`);
  const stage=$("stage");

  function renderRounds(){
    $("rounds").setAttribute("aria-label",t().aRound);
    $("rounds").innerHTML=R.map((r,i)=>{const s=+store.R[r.id]||0;
      return `<button data-r="${i}" aria-pressed="${i===ri}" aria-label="${esc(r[lang])}, ${s} ${t().stars}"><b>${r.ic}</b><span>${r[lang]}</span><small>${"★".repeat(s)}${"☆".repeat(3-s)}</small></button>`}).join("");
  }
  function renderTotal(){let s=0;for(const r of R)s+=+store.R[r.id]||0;$("total").textContent=`⭐ ${s} / ${R.length*3}`}
  function stop(){if(G&&G.timer)clearInterval(G.timer);G=null;S.stopSpeech()}
  function render(){
    stop();renderRounds();renderTotal();const T=t();
    if(state==="start")stage.innerHTML=`<div class="intro"><div class="big" aria-hidden="true">${cfg.icon}</div><h2>${rd().ic} · ${rd()[lang]}</h2><p>${T.how[cfg.type]}</p><button class="gbtn go" id="play">${T.play}</button></div>`;
  }
  function finish(st){
    const r=rd();stop();store.R[r.id]=Math.max(+store.R[r.id]||0,st);S.writeJSON(SK,store);renderRounds();renderTotal();state="end";const T=t();
    stage.innerHTML=`<div class="intro"><div class="big stars" aria-label="${st} ${T.stars}">${"⭐".repeat(st)}<span class="off">${"⭐".repeat(3-st)}</span></div><h2>${T.res[st]}</h2>
      <div class="row"><button class="gbtn" id="again">${T.again}</button>${R.length>1?`<button class="gbtn go" id="nextR">${T.next}</button>`:""}</div></div>`;
    say(T.res[st],lang); // maklum balas ikut bahasa UI
  }
  const msg=s=>{const m=$("msg");if(m)m.textContent=s};
  const scoreMiss=m=>m<=1?3:m<=4?2:1;

  /* ---------- 🎈 Pop Belon ---------- */
  function startBelon(){
    G={type:"belon",qs:rd().make(lang),qi:0,miss:0,qmiss:0,timer:0,stat:reduced()};
    stage.innerHTML=`<div class="gbar"><button class="sayq" id="sayq" aria-label="${t().listen}">🔊</button><div class="ask" id="ask"></div><span class="prog" id="prog"></span></div><div class="sky" id="sky"></div><p class="msg" id="msg" role="status"></p>`;
    belonQ();
    if(!G.stat){const d=cfg.rise||7;spawn(d*.62);spawn(d*.34);spawn(d*.08);G.timer=setInterval(()=>spawn(0),cfg.gap||1100)}
  }
  function belonQ(){const q=G.qs[G.qi];G.qmiss=0;$("ask").innerHTML=q.ask;$("prog").textContent=`${G.qi+1}/${G.qs.length}`;say(q.say);if(G.stat)fillStatic()}
  function balloon(v,l){const b=document.createElement("button");b.className="bln c"+rnd(0,5);b.dataset.v=v;b.dataset.l=l;b.innerHTML=`<span class="bb">${esc(v)}</span>`;return b}
  function spawn(pre){
    const sky=$("sky");if(!sky||!G||document.hidden)return;const q=G.qs[G.qi],ans=String(q.ans);
    const live=[...sky.querySelectorAll(".bln:not(.pop)")];if(live.length>=6)return;
    const sb=sky.getBoundingClientRect(),low=new Set(pre?live.map(b=>+b.dataset.l):live.filter(b=>b.getBoundingClientRect().bottom>sb.bottom-90).map(b=>+b.dataset.l));
    const lanes=shuffle([0,1,2,3,4].filter(l=>!low.has(l)));if(!lanes.length)return;
    const hasAns=live.some(b=>b.dataset.v===ans);
    const v=!hasAns&&(Math.random()<.55||live.length>=3)?ans:pick(q.pool.map(String).filter(x=>x!==ans));
    const b=balloon(v,lanes[0]);b.style.left=`calc(${lanes[0]*20}% + ${rnd(0,6)}px)`;
    b.style.setProperty("--h",(sky.clientHeight+140)+"px");b.style.animationDuration=(cfg.rise||7)+"s";if(pre)b.style.animationDelay=(-pre)+"s";
    b.addEventListener("animationend",e=>{if(e.target===b)b.remove()});sky.appendChild(b);
  }
  // Gerakan dikurangkan: 6 belon tetap (tidak terbang), disusun semula setiap soalan
  function fillStatic(){
    const sky=$("sky"),q=G.qs[G.qi],ans=String(q.ans),d=shuffle([...new Set(q.pool.map(String))].filter(x=>x!==ans)).slice(0,5);
    sky.innerHTML="";shuffle([ans,...d]).forEach((v,i)=>{const b=balloon(v,i);b.classList.add("static");b.style.left=`${(i%3)*33+5}%`;b.style.top=`${i<3?8:52}%`;b.style.bottom="auto";sky.appendChild(b)});
  }
  function popBalloon(b){
    if(!G||b.classList.contains("pop"))return;const q=G.qs[G.qi];
    if(b.dataset.v===String(q.ans)){
      b.classList.add("pop");setTimeout(()=>b.remove(),320);msg(goodWord()+" "+q.ans);say(q.sayA||q.ans);
      document.querySelectorAll(".bln.hint").forEach(x=>x.classList.remove("hint"));
      G.qi++;if(G.qi>=G.qs.length){const m=G.miss;setTimeout(()=>finish(scoreMiss(m)),600);G.timer&&clearInterval(G.timer);return}
      setTimeout(()=>{if(G&&G.type==="belon")belonQ()},500);
    }else{
      G.miss++;G.qmiss++;b.classList.remove("no");void b.offsetWidth;b.classList.add("no");
      if(G.qmiss>=2&&G.stat){const h=[...document.querySelectorAll(".bln")].find(x=>x.dataset.v===String(q.ans));if(h)h.classList.add("hint");msg(t().hint)}else msg(t().wrong);
    }
  }

  /* ---------- 🃏 Kad Memori ---------- */
  function startMemori(){
    const pairs=rd().make(lang),side=(p,k)=>({k,h:p[0],s:p[1],l:p[2]||cfg.sayLang||lang,c:p[3]||""});
    const cards=shuffle(pairs.flatMap((p,k)=>[side(p[0],k),side(p[1],k)]));
    G={type:"memori",cards,open:[],moves:0,found:0,n:pairs.length,lock:false};
    stage.innerHTML=`<div class="gbar"><div class="ask small">${t().how.memori}</div><span class="prog" id="prog">${t().moves(0)}</span></div>
      <div class="mgrid" id="mgrid">${cards.map((c,i)=>`<button class="mc" data-i="${i}" aria-label="${t().card} ${i+1}"><span class="back" aria-hidden="true">❓</span><span class="face ${c.c}">${c.h}</span></button>`).join("")}</div><p class="msg" id="msg" role="status"></p>`;
  }
  function flip(b){
    if(!G||G.lock||b.classList.contains("up")||b.classList.contains("done"))return;
    const i=+b.dataset.i,c=G.cards[i];b.classList.add("up");b.setAttribute("aria-label",c.s);say(c.s,c.l);G.open.push(i);
    if(G.open.length<2)return;
    G.moves++;$("prog").textContent=t().moves(G.moves);const [a,z]=G.open,ba=document.querySelector(`.mc[data-i="${a}"]`);G.open=[];
    if(G.cards[a].k===G.cards[z].k){
      ba.classList.add("done");b.classList.add("done");G.found++;msg(goodWord());
      if(G.found>=G.n){const n=G.n,m=G.moves;setTimeout(()=>finish(m<=n+2?3:m<=n*2+1?2:1),900)}
    }else{
      G.lock=true;msg("");setTimeout(()=>{if(!G)return;ba.classList.remove("up");b.classList.remove("up");ba.setAttribute("aria-label",t().card+" "+(a+1));b.setAttribute("aria-label",t().card+" "+(i+1));G.lock=false},1100);
    }
  }

  /* ---------- 🐸 Katak Lompat ---------- */
  function startKatak(){
    const qs=rd().make(lang);G={type:"katak",qs,qi:0,miss:0,qmiss:0,lock:false};
    stage.innerHTML=`<div class="track" id="track" aria-hidden="true">${qs.map(()=>"<i></i>").join("")}<i class="end">🏠</i><span class="frog" id="frog">🐸</span></div>
      <div class="gbar"><button class="sayq" id="sayq" aria-label="${t().listen}">🔊</button><div class="ask" id="ask"></div><span class="prog" id="prog"></span></div>
      <div class="pads" id="pads"></div><p class="msg" id="msg" role="status"></p>`;
    moveFrog(0);katakQ();
  }
  function moveFrog(p){const tr=$("track"),d=tr&&tr.querySelectorAll("i")[p],f=$("frog");if(!d||!f)return;f.style.left=(d.offsetLeft+d.offsetWidth/2)+"px"}
  function katakQ(){
    const q=G.qs[G.qi];G.qmiss=0;G.lock=false;$("ask").innerHTML=q.ask;$("prog").textContent=`${G.qi+1}/${G.qs.length}`;
    const ar=q.opts.some(o=>/[؀-ۿݐ-ݿ]/.test(o)),long=!ar&&q.opts.some(o=>String(o).length>3);
    $("pads").innerHTML=q.opts.map(o=>`<button class="pad${long?" txt":""}${ar?" jwp":""}" data-v="${esc(o)}">${esc(o)}</button>`).join("");msg("");say(q.say);
  }
  function jump(b){
    if(!G||G.lock)return;const q=G.qs[G.qi];
    document.querySelectorAll(".pad.hint").forEach(x=>x.classList.remove("hint"));
    if(b.dataset.v===String(q.ans)){
      G.lock=true;b.classList.add("ok");msg(goodWord());say(q.sayA||q.ans);G.qi++;moveFrog(G.qi);
      const f=$("frog");f.classList.remove("hop");void f.offsetWidth;f.classList.add("hop");
      if(G.qi>=G.qs.length){const m=G.miss;setTimeout(()=>finish(scoreMiss(m)),900);return}
      setTimeout(()=>{if(G&&G.type==="katak")katakQ()},900);
    }else{
      G.miss++;G.qmiss++;b.classList.remove("no");void b.offsetWidth;b.classList.add("no");
      if(G.qmiss>=2){const h=[...document.querySelectorAll(".pad")].find(x=>x.dataset.v===String(q.ans));if(h)h.classList.add("hint");msg(t().hint)}else msg(t().wrong);
    }
  }

  /* ---------- Peristiwa ---------- */
  function play(){state="play";stop();if(cfg.type==="belon")startBelon();else if(cfg.type==="memori")startMemori();else startKatak()}
  $("rounds").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;ri=+b.dataset.r;state="start";render()});
  stage.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.id==="play"||b.id==="again")play();
    else if(b.id==="nextR"){ri=(ri+1)%R.length;state="start";render()}
    else if(b.id==="sayq"&&G&&G.qs){const q=G.qs[G.qi];if(q)say(q.say)}
    else if(b.classList.contains("bln"))popBalloon(b);
    else if(b.classList.contains("mc"))flip(b);
    else if(b.classList.contains("pad"))jump(b);
  });
  addEventListener("resize",()=>{if(G&&G.type==="katak")moveFrog(G.qi)});
  function applyLang(){const T=t(),ttl=cfg.title[lang];document.documentElement.lang=lang;document.title=ttl;$("title").textContent=ttl;$("note").textContent=T.note;
    $("home").setAttribute("aria-label",T.aHome);$("langGrp").setAttribute("aria-label",T.aLang);
    $("langMs").setAttribute("aria-pressed",lang==="ms");$("langEn").setAttribute("aria-pressed",lang==="en")}
  // Tukar bahasa: kembali ke skrin mula (kandungan dijana semula dalam bahasa baharu)
  function setLang(l){lang=l;S.setLang(l);applyLang();state="start";render()}
  $("langMs").onclick=()=>setLang("ms");$("langEn").onclick=()=>setLang("en");
  applyLang();render();
}
game.num=num;game.shuffle=shuffle;game.pick=pick;game.rnd=rnd;game.near=near;game.esc=esc;
S.game=game;
})();
