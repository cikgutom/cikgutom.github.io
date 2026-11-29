/* Pembantu kuiz bergambar (di atas shared/kuiz.js) — modul hanya memberi senarai soalan.
   SiapSedia.kuizSoalan({storeKey, title, modes:[{id,label,rounds}], tx?, sayLang?, cols?})
   rounds: [[tanya BM, tanya EN, gambar soalan (HTML/emoji), [[emoji, BM, EN], …]], …]
           pilihan PERTAMA ialah jawapan betul; kedudukannya diputar ikut nombor soalan.
   Tanpa perLang: kemajuan disimpan ikut mod (soalan sama untuk BM & EN, hanya teks bertukar). */
(function(){
  const clean=s=>String(s).replace(/<[^>]+>/g,"").replace(/[^\p{L}\p{N}' ?,.]/gu,"").replace(/\s+/g," ").trim();
  SiapSedia.kuizSoalan=function(cfg){
    const M={};for(const m of cfg.modes)M[m.id]=m;
    return SiapSedia.kuiz({
      storeKey:cfg.storeKey,title:cfg.title,tx:cfg.tx,sayLang:cfg.sayLang,
      modes:cfg.modes.map(m=>({id:m.id,label:m.label})),
      count:m=>M[m].rounds.length,
      item(i,m,l){
        const [ms,en,q,opts]=M[m].rounds[i],ask=l==="en"?en:ms,lab=o=>l==="en"?o[2]:o[1];
        const list=opts.map((o,k)=>({v:k,html:`<span class="oe">${o[0]}</span><span class="ol">${lab(o)}</span>`,label:lab(o)}));
        const ans=list.shift(),placed=list.slice();placed.splice(i%(list.length+1),0,ans);
        const first=[...(typeof Intl!=="undefined"&&Intl.Segmenter?[...new Intl.Segmenter().segment(String(q).replace(/<[^>]+>/g,""))].map(x=>x.segment):[...String(q)])].find(c=>/\p{Extended_Pictographic}/u.test(c))||String(i+1);
        return {strip:first,ask,q:q?`<div class="qpic" aria-hidden="true">${q}</div>`:"",say:[[clean(ask),0]],type:"pick",tileClass:"tm",
          options:placed,answer:0,cols:cfg.cols||(placed.length>3?2:placed.length),done:{say:[[clean(lab(opts[0])),0]]}};
      }
    });
  };
})();
