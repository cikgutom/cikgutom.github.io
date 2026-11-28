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
  return{
    getLang(){return get(LANG_KEY)==="en"?"en":"ms"},
    setLang(l){set(LANG_KEY,l==="en"?"en":"ms")},
    readJSON(k){try{return JSON.parse(get(k)||"null")}catch(e){return null}},
    writeJSON(k,v){try{set(k,JSON.stringify(v))}catch(e){}},
    // Suara: ms-MY (atau suara Indonesia) untuk BM, en-GB/en untuk EN.
    // queue:true = tunggu suara sebelum habis (jangan potong). rate: kelajuan.
    speak(text,lang,opt={}){try{
      const u=new SpeechSynthesisUtterance(text),vs=speechSynthesis.getVoices();
      const v=lang==="ms"?(vs.find(v=>/^ms/i.test(v.lang))||vs.find(v=>/^id/i.test(v.lang))):(vs.find(v=>/^en-GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang)));
      if(v){u.voice=v;u.lang=v.lang}else u.lang=lang==="ms"?"ms-MY":"en-GB";
      u.rate=opt.rate||.85;if(!opt.queue)speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}},
    // Kunci kemajuan setiap modul (supaya menu utama boleh papar bintang)
    keys:{huruf:"surih-abc-v1",nombor:"surih-nombor-v1",sukukata:"suku-kata-v1"}
  };
})();
