/* Fungsi dikongsi semua halaman SiapSedia Tahun 1.
   Privasi: hanya simpan tetapan (bahasa) dan kemajuan tanpa nama. Tiada data peribadi.
   Setiap akses localStorage dibalut try/catch (boleh gagal dalam mod peribadi / data: URL). */
window.SiapSedia=(()=>{
  const LANG_KEY="siapsedia-lang";
  // Akar laman = folder di atas shared/ (berfungsi walaupun laman dihos dalam subfolder).
  const ROOT=new URL("../",document.currentScript.src);
  // Mod tanpa internet: daftar service worker (hanya http/https; tidak berfungsi dari file://).
  if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))
    addEventListener("load",()=>navigator.serviceWorker.register(new URL("sw.js",ROOT),{scope:ROOT.pathname}).catch(()=>{}));
  const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
  const set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  // Suara: ms-MY (atau suara Indonesia) untuk BM, en-GB/en untuk EN.
  let seqId=0;
  function say(text,lang,opt){try{
    const u=new SpeechSynthesisUtterance(text),vs=speechSynthesis.getVoices();
    const v=lang==="ms"?(vs.find(v=>/^ms/i.test(v.lang))||vs.find(v=>/^id/i.test(v.lang))):(vs.find(v=>/^en-GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang)));
    if(v){u.voice=v;u.lang=v.lang}else u.lang=lang==="ms"?"ms-MY":"en-GB";
    u.rate=opt.rate||.85;if(opt.onend){u.onend=opt.onend;u.onerror=opt.onend}
    speechSynthesis.speak(u)}catch(e){if(opt.onend)opt.onend()}}
  function stop(){seqId++;try{speechSynthesis.cancel()}catch(e){}}
  return{
    getLang(){return get(LANG_KEY)==="en"?"en":"ms"},
    setLang(l){set(LANG_KEY,l==="en"?"en":"ms")},
    readJSON(k){try{return JSON.parse(get(k)||"null")}catch(e){return null}},
    writeJSON(k,v){try{set(k,JSON.stringify(v))}catch(e){}},
    // Sebut satu teks (potong suara sebelumnya). rate: kelajuan.
    speak(text,lang,opt={}){stop();say(text,lang,opt)},
    // Sebut beberapa bahagian bergilir dengan jeda sebenar, contoh:
    //   speakSeq([["bu",1000],["ku",2000],["buku",0]],"ms") → bu … ku … … buku
    // Setiap bahagian ialah ucapan berasingan, supaya suara (terutama iPad) tidak menggabungkannya.
    // Jeda dikira selepas bahagian itu habis disebut. Panggilan speak/speakSeq/stopSpeech baharu membatalkannya.
    // Kita tidak bergantung pada "onend": Safari iPad kadang-kadang menghantarnya sebaik suara MULA,
    // jadi jeda termakan oleh masa bercakap. Sebaliknya, semak setiap 100ms sehingga suara benar-benar senyap.
    speakSeq(items,lang,opt={}){
      stop();const id=seqId;
      const busy=()=>{try{return speechSynthesis.speaking||speechSynthesis.pending}catch(e){return false}};
      const next=i=>{
        if(id!==seqId||i>=items.length)return;
        const [text,gap]=items[i],t0=Date.now(),max=2500+text.length*250;
        say(text,lang,opt);
        const poll=setInterval(()=>{
          if(id!==seqId){clearInterval(poll);return}
          const el=Date.now()-t0;
          // tunggu sekurang-kurangnya 300ms supaya suara sempat bermula; had masa jika pelayar tersekat
          if((el>300&&!busy())||el>max){clearInterval(poll);setTimeout(()=>next(i+1),gap||0)}
        },100);
      };
      next(0);
    },
    stopSpeech:stop,
    // Kunci kemajuan setiap modul (supaya menu utama boleh papar bintang)
    keys:{huruf:"surih-abc-v1",nombor:"surih-nombor-v1",sukukata:"suku-kata-v1"}
  };
})();
