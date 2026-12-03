/* Service worker SiapSedia: simpan semua fail dalam peranti supaya boleh guna tanpa internet.

   PENTING: tambah VERSION (v1 → v2 ...) setiap kali fail laman dikemas kini dan dimuat naik,
   dan tambah fail baharu ke FILES. Cache lama dibuang bila versi baharu aktif.

   Strategi: papar dari cache serta-merta (laju & berfungsi tanpa internet), dan kemas kini
   cache di latar belakang bila ada internet. Perubahan kelihatan pada lawatan seterusnya.
   Tiada data peribadi disimpan di sini — hanya fail laman & fon. */
const VERSION="v40";
// Rakaman suara (folder audio/) disimpan dalam cache sendiri yang TIDAK dibuang bila VERSION naik,
// supaya rakaman yang sudah dimuat turun kekal tanpa internet selepas laman dikemas kini.
const CACHE="siapsedia-"+VERSION,FONTS="siapsedia-fonts",AUDIO="siapsedia-audio";
const FILES=[
  "./","index.html","manifest.webmanifest",
  "icons/icon-192.png","icons/icon-512.png",
  "shared/tema.css","shared/surih.css","shared/siapsedia.js","shared/surih.js","shared/huruf-arab.js","shared/kuiz.js","shared/kuiz.css","shared/kata.js","shared/kata-jawi.js","shared/kuiz-soalan.js","shared/kunci.js","shared/game.js","shared/game.css",
  "huruf/index.html","nombor/index.html","suku-kata/index.html","kira/index.html","garisan/index.html","ibubapa/index.html","bunyi/index.html",
  "padan/index.html","warna/index.html","jawi/index.html","pek/index.html","tentang/index.html","vokal/index.html","baca/index.html","ayat/index.html","eja/index.html","tambah/index.html","nombor20/index.html","banding/index.html","corak/index.html","wang/index.html","masa/index.html","hijaiyah/index.html","suku-jawi/index.html","sambung-jawi/index.html","kedudukan/index.html","sains/index.html","emosi/index.html","komuniti/index.html","doa/index.html","jom-baca/index.html","pdf/index.html","pdf/senarai.json","sekolah/index.html","sekolah/t1-bm.js","sekolah/t1-bi.js","sekolah/t1-mat.js","sekolah/t1-am.js","sekolah/t1-moral.js","sekolah/t1-pi.js","sekolah/t1-ar.js","sekolah/t1-pj.js",
  "games/pra-belon/index.html","games/pra-memori/index.html","games/pra-katak/index.html","games/t1-belon/index.html","games/t1-memori/index.html","games/t1-katak/index.html",
  "games/pra-jawi-belon/index.html","games/pra-jawi-memori/index.html","games/pra-jawi-katak/index.html","games/t1-jawi-belon/index.html","games/t1-jawi-memori/index.html","games/t1-jawi-katak/index.html"
];
const isFont=u=>u.hostname==="fonts.googleapis.com"||u.hostname==="fonts.gstatic.com";
const isAudio=u=>/\/audio\//.test(u.pathname);

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k.startsWith("siapsedia-")&&![CACHE,FONTS,AUDIO].includes(k)).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url),font=isFont(u);
  if(u.origin!==location.origin&&!font)return;
  if(u.pathname.endsWith(".mp4"))return; // video demo: terus dari rangkaian (permintaan separa tidak boleh disimpan dalam cache)
  e.respondWith(caches.open(font?FONTS:isAudio(u)?AUDIO:CACHE).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:!font});
    const net=fetch(r).then(res=>{if(res.ok||res.type==="opaque")c.put(r,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;if(res)return res;
    // Tiada internet & tiada dalam cache: halaman → menu utama
    return r.mode==="navigate"?(await c.match("index.html"))||Response.error():Response.error();
  }));
});
