/* Kod unlock kandungan berbayar (contoh: Jom Baca Modul 2–8).
   Ibu bapa membeli melalui WhatsApp dan menerima satu kod, contoh JB-K7M2-QX4D.
   Kod disemak dalam peranti sahaja (tiada pelayan, tiada akaun): 4 aksara terakhir ialah
   semakan bagi 4 aksara pertama. Kod yang sah disimpan dalam storan pelayar peranti ini.
   Ini halangan ringan untuk keluarga biasa, bukan perlindungan penuh. Penjana kod:
   alat/jana-kod.js (fail tempatan, JANGAN diterbitkan). Garam di bawah mesti sama dengan penjana. */
(function(){
  const ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // tiada 0/O/1/I supaya tidak keliru
  const PRODUK={jombaca:{awalan:"JB",garam:"kct-jombaca-2026"}};
  const SIMPAN="siapsedia-kod-v1"; // {jombaca:"JB-XXXX-XXXX"}
  function fnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h>>>0}
  function semakan(produk,badan){let h=fnv(PRODUK[produk].garam+":"+badan),o="";for(let i=0;i<4;i++){o+=ABC[h&31];h>>>=5}return o}
  function kemas(kod){return String(kod||"").toUpperCase().replace(/[^A-Z0-9]/g,"")}
  function sah(produk,kod){
    const p=PRODUK[produk];if(!p)return null;
    let k=kemas(kod);if(k.startsWith(p.awalan))k=k.slice(p.awalan.length);
    if(k.length!==8||[...k].some(c=>!ABC.includes(c)))return null;
    const badan=k.slice(0,4),cek=k.slice(4);
    return semakan(produk,badan)===cek?`${p.awalan}-${badan}-${cek}`:null;
  }
  const baca=()=>{const s=SiapSedia.readJSON(SIMPAN);return s&&typeof s==="object"?s:{}};
  SiapSedia.kunci={
    sah,
    terbuka(produk){const k=baca()[produk];return !!(k&&sah(produk,k))},
    buka(produk,kod){const k=sah(produk,kod);if(!k)return false;const s=baca();s[produk]=k;SiapSedia.writeJSON(SIMPAN,s);return true},
    kod(produk){const k=baca()[produk];return k&&sah(produk,k)?k:""},
    tutup(produk){const s=baca();delete s[produk];SiapSedia.writeJSON(SIMPAN,s)}
  };
})();
