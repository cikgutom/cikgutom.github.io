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
  /* Rakaman suara (fail audio guru). Fail dicari ikut "nama asas" tanpa sambungan:
     audio/01-huruf-alif → cuba .m4a, kemudian .mp3, kemudian .wav. Jika tiada, guna suara mesin.
     Fail dimuat dahulu (preload) sebagai blob supaya:
       - main serta-merta bila butang ditekan (iPad hanya benarkan bunyi terus dari sentuhan),
       - service worker boleh cache fail penuh (berfungsi tanpa internet selepas dimainkan sekali).
     Rakaman hanya fail statik dalam projek; tiada apa-apa dirakam atau dihantar dari peranti pengguna. */
  const player=new Audio(),clips={},ready={};
  /* RAKAMAN=false: semua rakaman suara (audio/) TIDAK dimainkan — seluruh app guna suara mesin.
     Fail rakaman kekal dalam repo; tukar kepada true untuk menghidupkannya semula. */
  const RAKAMAN=false;
  function loadClip(base){
    if(!RAKAMAN)return clips[base]=clips[base]||Promise.resolve(null);
    if(!clips[base])clips[base]=(async()=>{
      for(const ext of [".m4a",".mp3",".wav"]){
        try{const r=await fetch(base+ext);if(r.ok){const b=await r.blob();if(b.size>0)return ready[base]=URL.createObjectURL(b)}}catch(e){}
      }
      return null;
    })();
    return clips[base];
  }
  // Main rakaman; ok() bila habis, fail() jika pelayar enggan memainkannya
  function playClip(url,ok,fail){
    let fin=false;const end=f=>{if(fin)return;fin=true;player.onended=player.onerror=null;f()};
    player.onended=()=>end(ok);player.onerror=()=>end(fail);
    try{player.src=url;const p=player.play();if(p&&p.catch)p.catch(()=>end(fail))}catch(e){end(fail)}
  }
  function stop(){seqId++;try{speechSynthesis.cancel()}catch(e){}try{player.onended=player.onerror=null;player.pause()}catch(e){}}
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
    // Setiap bahagian boleh ada rakaman: [teks, jeda, "audio/01-huruf-alif"]. Jika rakaman sudah
    // dimuat (lihat preload), ia dimainkan; jika tidak, teks disebut dengan suara mesin.
    speakSeq(items,lang,opt={}){
      stop();const id=seqId;
      const busy=()=>{try{return speechSynthesis.speaking||speechSynthesis.pending}catch(e){return false}};
      const after=(i,gap)=>{if(id===seqId)setTimeout(()=>next(i+1),gap||0)};
      const tts=i=>{
        const [text,gap]=items[i],t0=Date.now(),max=2500+text.length*250;
        say(text,lang,opt);
        const poll=setInterval(()=>{
          if(id!==seqId){clearInterval(poll);return}
          const el=Date.now()-t0;
          // tunggu sekurang-kurangnya 300ms supaya suara sempat bermula; had masa jika pelayar tersekat
          if((el>300&&!busy())||el>max){clearInterval(poll);after(i,gap)}
        },100);
      };
      const next=i=>{
        if(id!==seqId)return;
        if(i>=items.length){if(opt.ondone)opt.ondone();return}
        if(opt.onstep)opt.onstep(i); // contoh: serlahkan perkataan yang sedang dibaca
        const [,gap,clip]=items[i],url=clip&&ready[clip];
        if(url)playClip(url,()=>after(i,gap),()=>{if(id===seqId)tts(i)});else tts(i);
      };
      next(0);
    },
    stopSpeech:stop,
    // Muat rakaman lebih awal (contoh bila huruf dibuka), supaya sedia bila butang Dengar ditekan.
    preload(bases){for(const b of bases||[])loadClip(b)},
    // Untuk semakan: adakah rakaman ini ada & sudah dimuat?
    hasClip(base){return !!ready[base]},
    /* Rakaman dikongsi semua modul: audio/<bahasa>/<nama>.m4a di akar laman.
       Perkataan yang sama (contoh "ayam" dalam Huruf & Bunyi Awal) hanya perlu dirakam SEKALI.
       clip("ms","Ayam") → ".../audio/ms/ayam" (tanpa sambungan; .m4a/.mp3/.wav dicari automatik).
       Senarai penuh: bahan-kongsi/senarai-rakaman-ms.md & -en.md (alat/jana-senarai-rakaman-semua.js). */
    slug(s){return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"")},
    clip(lang,text){return new URL(`audio/${lang}/${this.slug(text)}`,ROOT).href},
    // Kunci kemajuan setiap modul (supaya menu utama boleh papar bintang)
    keys:{huruf:"surih-abc-v1",nombor:"surih-nombor-v1",sukukata:"suku-kata-v1",hijaiyah:"surih-hijaiyah-v1",jawi:"surih-jawi-tunggal-v1",kira:"kira-padan-v1",garisan:"surih-garisan-v1",bunyi:"bunyi-awal-v1",padan:"padan-huruf-v1",warna:"warna-bentuk-v1",vokal:"vokal-v1",baca:"baca-perkataan-v1",ayat:"baca-ayat-v1",eja:"eja-perkataan-v1",tambah:"tambah-tolak-v1",nombor20:"nombor-20-v1",banding:"banding-ukur-v1",corak:"corak-susun-v1",wang:"wang-v1",masa:"masa-v1",sukujawi:"suku-kata-jawi-v1",sambungjawi:"sambung-jawi-v1",kedudukan:"kedudukan-3d-v1",sains:"sains-awal-v1",emosi:"emosi-keselamatan-v1",komuniti:"keluarga-komuniti-v1",doa:"doa-adab-v1",jombaca:"jom-baca-v1",t1bm:"t1-bm-v1",t1bi:"t1-bi-v1",t1mat:"t1-mat-v1",t1am:"t1-am-v1",t1moral:"t1-moral-v1",t1pi:"t1-pi-v1",t1ar:"t1-ar-v1",t1pj:"t1-pj-v1",gpbelon:"game-pra-belon-v1",gpmemori:"game-pra-memori-v1",gpkatak:"game-pra-katak-v1",gtbelon:"game-t1-belon-v1",gtmemori:"game-t1-memori-v1",gtkatak:"game-t1-katak-v1",gpjbelon:"game-pra-jawi-belon-v1",gpjmemori:"game-pra-jawi-memori-v1",gpjkatak:"game-pra-jawi-katak-v1",gtjbelon:"game-t1-jawi-belon-v1",gtjmemori:"game-t1-jawi-memori-v1",gtjkatak:"game-t1-jawi-katak-v1"},
    /* Senarai modul — SATU sumber untuk menu utama dan Halaman Ibu Bapa.
       Tambah modul baharu di sini (href kosong = "akan datang"). href relatif kepada akar laman.
       parts: kumpulan kemajuan dalam storan modul [kunci, label, max bintang].
       perLang: kandungan berbeza ikut bahasa → menu kira bintang bahasa semasa sahaja.
       beta: papar label "Percubaan" sehingga disemak guru.
       sticker: pelekat ganjaran [emoji, bintang diperlukan] — lebih kurang ⅓ daripada satu bahasa/mod.
       cat: kategori di menu utama — "bahasa" | "mat" | "jawi" (lihat SiapSedia.cats).
       perLang + beberapa mod: kumpulan "ms-A", "en-A" … (enjin kuiz.js); menu kira kumpulan bahasa semasa. */
    modules:[
      {id:"garisan",cat:"bahasa",href:"garisan/index.html",ic:"✏️",ms:"Garisan Asas",en:"Warm-up Lines",parts:[["N","",39]],sticker:["🐢",12]},
      {id:"huruf",cat:"bahasa",href:"huruf/index.html",ic:"🔤",ms:"Surih Huruf",en:"Trace Letters",parts:[["U","A B C",78],["L","a b c",78]],sticker:["🦁",26]},
      {id:"padan",cat:"bahasa",href:"padan/index.html",ic:"🔠",ms:"Padan Huruf",en:"Match Letters",parts:[["U","A → a",78],["L","a → A",78]],sticker:["🦋",26]},
      {id:"bunyi",cat:"bahasa",href:"bunyi/index.html",ic:"👂",ms:"Bunyi Awal",en:"First Sounds",perLang:true,parts:[["ms","BM",78],["en","EN",78]],sticker:["🦜",26]},
      {id:"jombaca",cat:"bahasa",href:"jom-baca/index.html",ic:"📗",ms:"Jom Baca",en:"Let's Read (BM)",parts:[["m1","Modul 1",10],["m2","Modul 2",10],["m3","Modul 3",10],["m4","Modul 4",10],["m5","Modul 5",10],["m6","Modul 6",10],["m7","Modul 7",10],["m8","Modul 8",10]],sticker:["🦊",8]},
      {id:"vokal",cat:"bahasa",href:"vokal/index.html",ic:"🅰️",ms:"Huruf Vokal",en:"Vowels",perLang:true,parts:[["ms-A","BM a e i o u",30],["ms-B","BM b_la",30],["en-A","EN a e i o u",30],["en-B","EN c_t",30]],sticker:["🐸",20]},
      {id:"sukukata",cat:"bahasa",href:"suku-kata/index.html",ic:"🧩",ms:"Suku Kata",en:"Syllables",perLang:true,parts:[["ms","BM",90],["en","EN",90]],sticker:["🐼",30]},
      {id:"baca",cat:"bahasa",href:"baca/index.html",ic:"📖",ms:"Baca Perkataan",en:"Read Words",perLang:true,parts:[["ms-A","BM abc → 🐱",60],["ms-B","BM 🐱 → abc",60],["en-A","EN abc → 🐱",60],["en-B","EN 🐱 → abc",60]],sticker:["🦉",40]},
      {id:"eja",cat:"bahasa",href:"eja/index.html",ic:"✍️",ms:"Eja Perkataan",en:"Spelling",perLang:true,parts:[["ms-A","BM b_ku",60],["ms-B","BM 🔀",60],["en-A","EN c_t",60],["en-B","EN 🔀",60]],sticker:["🐬",40]},
      {id:"ayat",cat:"bahasa",href:"ayat/index.html",ic:"📝",ms:"Baca Ayat",en:"Read Sentences",perLang:true,parts:[["ms-A","BM Abc. → 🖼️",36],["ms-B","BM 🔀",36],["en-A","EN Abc. → 🖼️",36],["en-B","EN 🔀",36]],sticker:["🦒",24]},
      {id:"nombor",cat:"mat",href:"nombor/index.html",ic:"🔢",ms:"Surih Nombor",en:"Trace Numbers",parts:[["N","0–10",33],["T","10–20",33]],sticker:["🚀",11]},
      {id:"kira",cat:"mat",href:"kira/index.html",ic:"🧮",ms:"Kira & Padan",en:"Count & Match",parts:[["A","🍎 → 3",30],["B","3 → 🍎",30]],sticker:["🐙",20]},
      {id:"nombor20",cat:"mat",href:"nombor20/index.html",ic:"🔟",ms:"Nombor 11–20",en:"Numbers 11–20",parts:[["A","🍎 → 13",30],["B","13 → 🍎",30]],sticker:["🦖",20]},
      {id:"tambah",cat:"mat",href:"tambah/index.html",ic:"➕",ms:"Tambah & Tolak",en:"Add & Take Away",parts:[["P","➕",30],["M","➖",30]],sticker:["🐨",20]},
      {id:"banding",cat:"mat",href:"banding/index.html",ic:"⚖️",ms:"Banding & Ukur",en:"Compare & Measure",parts:[["N","",45]],sticker:["🐳",15]},
      {id:"corak",cat:"mat",href:"corak/index.html",ic:"🧩",ms:"Corak & Susun",en:"Patterns & Order",parts:[["C","🔴🔵❓",30],["S","🐭→🐘",24],["A","🍎🍌🚗",30]],sticker:["🦚",28]},
      {id:"wang",cat:"mat",href:"wang/index.html",ic:"💰",ms:"Wang",en:"Money",parts:[["K","👛 RM?",18],["B","🛒 RM",24]],sticker:["🐘",14]},
      {id:"masa",cat:"mat",href:"masa/index.html",ic:"🕒",ms:"Masa",en:"Time",perLang:true,parts:[["ms-W","BM 🌅🌙",24],["ms-H","BM 📅",21],["ms-J","BM 🕒",24],["en-W","EN 🌅🌙",24],["en-H","EN 📅",21],["en-J","EN 🕒",24]],sticker:["🐓",23]},
      {id:"kedudukan",cat:"mat",href:"kedudukan/index.html",ic:"📦",ms:"Kedudukan & Bentuk 3D",en:"Position & 3D Shapes",parts:[["P","🐱📦",30],["B","⚽🎲🥫",30]],sticker:["🦓",20]},
      {id:"sains",cat:"diri",href:"sains/index.html",ic:"🔬",ms:"Sains Awal",en:"Early Science",parts:[["D","👁️👂👃",24],["H","🐟🌊",30],["C","🌱☀️🌧️",24]],sticker:["🐞",26]},
      {id:"emosi",cat:"diri",href:"emosi/index.html",ic:"😊",ms:"Emosi & Keselamatan",en:"Feelings & Safety",parts:[["E","😀😢😠",24],["N","🤝💛",24],["K","🧼🚦",24]],sticker:["🦄",24]},
      {id:"komuniti",cat:"diri",href:"komuniti/index.html",ic:"🏘️",ms:"Keluarga & Komuniti",en:"Family & Community",parts:[["F","👨‍👩‍👧",24],["P","👨‍🚒👩‍⚕️",24],["M","🌺🐯",24]],sticker:["🐠",24]},
      {id:"warna",cat:"mat",href:"warna/index.html",ic:"🎨",ms:"Warna & Bentuk",en:"Colours & Shapes",parts:[["N","",36]],sticker:["🌈",12]},
      {id:"jawi",cat:"jawi",href:"jawi/index.html",ic:"🕌",ms:"Surih Jawi Tunggal",en:"Trace Jawi Letters",beta:true,parts:[["N","",105]]},
      {id:"sukujawi",cat:"jawi",href:"suku-jawi/index.html",ic:"🧩",ms:"Suku Kata Jawi",en:"Jawi Syllables",beta:true,parts:[["A","ba → با",45],["B","🧩 بوکو",54]]},
      {id:"sambungjawi",cat:"jawi",href:"sambung-jawi/index.html",ic:"🔗",ms:"Sambung Huruf Jawi",en:"Join Jawi Letters",beta:true,parts:[["A","🔤 → 🔗",54],["B","🧩 🔤",54]]},
      {id:"t1bm",cat:"t1",href:"sekolah/index.html#t1-bm",ic:"📖",ms:"Bahasa Melayu",en:"Bahasa Melayu",parts:[["suku","Abjad & Bunyi Suku Kata",10],["kosa","Perkataan & Frasa",10],["sopan","Bahasa Sopan",10],["diri","Diri & Keluarga",10],["faham","Membaca & Memahami",10],["ayat","Bina Ayat & Tanda Baca",10],["bilangan","Tatabahasa: Penjodoh & Kata Sendi",10]],sticker:["🦀",20]},
      {id:"t1bi",cat:"t1",href:"sekolah/index.html#t1-bi",ic:"🔠",ms:"English",en:"English",parts:[["sounds","Huruf & Bunyi",10],["blend","Gabung Bunyi (CVC)",10],["words","Perkataan, Nama & Nombor",10],["greet","Ucapan & Kata Sopan",10],["me","Tentang Diri & Rutin",10],["info","Membaca Notis & Teks Ringkas",10],["write","Ejaan & Huruf Besar",10]],sticker:["🐧",20]},
      {id:"t1mat",cat:"t1",href:"sekolah/index.html#t1-mat",ic:"🔢",ms:"Matematik",en:"Mathematics",parts:[["nombor","Nilai Nombor hingga 100",10],["ikatan","Ikatan Nombor",10],["tambah","Tambah hingga 30",10],["tolak","Tolak dalam Lingkungan 30",10],["wang","Wang",10],["bentuk","Bentuk Dua Dimensi",10],["masa","Masa",10],["panjang","Ukuran Panjang",10],["data","Piktograf",10]],sticker:["🦈",30]},
      {id:"t1am",cat:"t1",href:"sekolah/index.html#t1-am",ic:"🌏",ms:"Alam dan Manusia",en:"Alam dan Manusia",parts:[["diri","Diri Saya & Keluarga",10],["sihat","Saya Sihat, Saya Gembira",10],["selamat","Kekal Selamat",10],["alam","Indahnya Alam",10],["cahaya","Kraf Cahaya",10],["mercu","Mercu Tanda",10]],sticker:["🐊",20]},
      {id:"t1moral",cat:"t1",href:"sekolah/index.html#t1-moral",ic:"🤝",ms:"Pendidikan Moral",en:"Moral Education",parts:[["diri","Pembentukan Diri",10],["keluarga","Keluarga Saya",10],["sekolah","Hubungan Saya dengan Sekolah",10],["sosial","Kemoralan Sosial",10],["malaysia","Negaraku Malaysia",10]],sticker:["🦔",15]},
      {id:"t1pi",cat:"t1",href:"sekolah/index.html#t1-pi",ic:"🕌",ms:"Pendidikan Islam",en:"Pendidikan Islam",beta:true,parts:[["quran","Al-Quran",10],["hadis","Hadis: Memberi Salam",10],["akidah","Akidah: Rukun Iman & Rukun Islam",10],["bersuci","Fiqah: Bersuci & Wuduk",10],["solat","Fiqah: Solat",10],["akhlak","Akhlak: Adab Makan & Keluarga",10],["sirah","Sirah Nabi Muhammad SAW",10],["jawi","Asas Jawi",10]],sticker:["🌴",20]},
      {id:"t1ar",cat:"t1",href:"sekolah/index.html#t1-ar",ic:"🗨️",ms:"Bahasa Arab",en:"Bahasa Arab",beta:true,parts:[["huruf","Huruf Hijaiyah",10],["ibarat","Ungkapan Harian",10],["keluarga","Keluarga",10],["kelas","Di Kelas",10],["alat","Alat Tulis",10],["sekolah","Warga Sekolah",10]],sticker:["🐫",15]},
      {id:"t1pj",cat:"t1",href:"sekolah/index.html#t1-pj",ic:"🤸",ms:"Pendidikan Jasmani",en:"Physical Education",parts:[["konsep","Konsep Pergerakan",10],["lokomotor","Lokomotor & Bukan Lokomotor",10],["gimnastik","Irama & Gimnastik Asas",10],["manipulasi","Kemahiran Manipulasi",10],["rekreasi","Rekreasi & Pendidikan Luar",10],["kecergasan","Kecergasan Fizikal",10]],sticker:["🐎",15]},
      {id:"hijaiyah",cat:"jawi",href:"hijaiyah/index.html",ic:"📜",ms:"Surih Hijaiyah",en:"Trace Hijaiyah",beta:true,parts:[["N","",90]]},
      {id:"pdf",cat:"lembaran",href:"pdf/index.html",ic:"🖨️",ms:"Lembaran PDF",en:"PDF Worksheets",parts:[]},
      {id:"gpbelon",cat:"gpra",href:"games/pra-belon/index.html",ic:"🎈",ms:"Pop Belon",en:"Balloon Pop",parts:[["R","A B C · A → a · 🍎 → 3",9]],sticker:["🐰",6]},
      {id:"gpmemori",cat:"gpra",href:"games/pra-memori/index.html",ic:"🃏",ms:"Kad Memori",en:"Memory Cards",parts:[["R","A ↔ a · 3 ↔ 🍎 · 🐔 ↔ A",9]],sticker:["🐻",6]},
      {id:"gpkatak",cat:"gpra",href:"games/pra-katak/index.html",ic:"🐸",ms:"Katak Lompat",en:"Frog Hop",parts:[["R","1 2 3 ? · A B C ? · 🍎 → 3",9]],sticker:["🦘",6]},
      {id:"gtbelon",cat:"gt1",href:"games/t1-belon/index.html",ic:"🎈",ms:"Pop Belon Matematik",en:"Maths Balloon Pop",parts:[["R","➕ · ➖ · 42",9]],sticker:["🐒",6]},
      {id:"gtmemori",cat:"gt1",href:"games/t1-memori/index.html",ic:"🃏",ms:"Kad Memori Kata",en:"Word Memory",parts:[["R","🐱 ↔ abc · BM ↔ EN · 4+3 ↔ 7",9]],sticker:["🦩",6]},
      {id:"gtkatak",cat:"gt1",href:"games/t1-katak/index.html",ic:"🐸",ms:"Katak Lompat",en:"Frog Hop",parts:[["R","2 4 6 ? · ◀ 47 ▶ · 🐱 abc",9]],sticker:["🐯",6]},
      {id:"gpjbelon",cat:"jawi",href:"games/pra-jawi-belon/index.html",ic:"🎈",ms:"Pop Belon Jawi",en:"Jawi Balloon Pop",beta:true,parts:[["R","ba → ب · bu → بو · 🐱 → ك",9]]},
      {id:"gpjmemori",cat:"jawi",href:"games/pra-jawi-memori/index.html",ic:"🃏",ms:"Kad Memori Jawi",en:"Jawi Memory Cards",beta:true,parts:[["R","ب ↔ ba · 🥛 ↔ سوسو · bu ↔ بو",9]]},
      {id:"gpjkatak",cat:"jawi",href:"games/pra-jawi-katak/index.html",ic:"🐸",ms:"Katak Lompat Jawi",en:"Jawi Frog Hop",beta:true,parts:[["R","ا ب ت ؟ · 📘 → بوکو · سوسو → 🥛",9]]},
      {id:"gtjbelon",cat:"gt1",href:"games/t1-jawi-belon/index.html",ic:"🎈",ms:"Pop Belon Jawi",en:"Jawi Balloon Pop",beta:true,parts:[["R","syin → ش · 🧼 → ص · buku → بوکو",9]]},
      {id:"gtjmemori",cat:"gt1",href:"games/t1-jawi-memori/index.html",ic:"🃏",ms:"Kad Memori Jawi",en:"Jawi Memory Cards",beta:true,parts:[["R","ش ↔ syin · buku ↔ بوکو · 🐱 ↔ ك",9]]},
      {id:"gtjkatak",cat:"gt1",href:"games/t1-jawi-katak/index.html",ic:"🐸",ms:"Katak Lompat Jawi",en:"Jawi Frog Hop",beta:true,parts:[["R","ا ب ت ؟ · ✔ بوکو · بو + کو",9]]},
      {id:"doa",cat:"jawi",href:"doa/index.html",ic:"🤲",ms:"Doa Harian & Adab",en:"Daily Prayers & Manners",beta:true,parts:[["D","🤲",24],["A","🙋✋",24],["R","🕌📖",24]]}
    ],
    // Kategori menu utama (ikut susunan)
    // Tahap di menu utama: [id, BM, EN, kategori yang dipapar]
    levels:[["pra","🧸 Prasekolah","🧸 Preschool",["bahasa","mat","diri","jawi","gpra","lembaran"]],["t1","🎒 Tahun 1","🎒 Year 1",["t1","gt1"]]],
    cats:[["t1","📚 Subjek Tahun 1","📚 Year 1 Subjects"],["gt1","🎮 Permainan","🎮 Games"],["bahasa","📖 Bahasa","📖 Language"],["mat","🔢 Matematik","🔢 Maths"],["diri","🌱 Diri & Dunia","🌱 Me & My World"],["jawi","🕌 Jawi & Agama","🕌 Jawi & Islam"],["gpra","🎮 Permainan","🎮 Games"],["lembaran","🖨️ Lembaran Kerja","🖨️ Worksheets"]],
    // Kumpulan kemajuan bahasa semasa untuk modul perLang ("ms" atau "ms-A" …)
    partsFor(m,lang){return m.perLang?m.parts.filter(p=>p[0]===lang||p[0].startsWith(lang+"-")):m.parts},
    // Jumlah bintang modul (semua kumpulan & bahasa) — untuk pelekat
    totalStars(m){return m.parts.reduce((t,p)=>t+this.partStars(m,p[0]),0)},
    // Pelekat: diperoleh bila jumlah bintang ≥ sasaran. "Dilihat" disimpan supaya sambutan dipapar sekali sahaja.
    stickerEarned(m){return !!m.sticker&&this.totalStars(m)>=m.sticker[1]},
    stickersSeen(){const s=this.readJSON("siapsedia-pelekat-dilihat");return Array.isArray(s)?s:[]},
    markStickerSeen(id){const s=this.stickersSeen();if(!s.includes(id)){s.push(id);this.writeJSON("siapsedia-pelekat-dilihat",s)}},
    // Bintang satu kumpulan kemajuan (contoh huruf besar "U"), dibaca dari storan
    partStars(m,part){
      const s=this.readJSON(this.keys[m.id]),g=s&&typeof s==="object"?s[part]:null;
      let t=0;if(g&&typeof g==="object")for(const v of Object.values(g))t+=+v||0;return t;
    },
    // Padam kemajuan satu modul (hanya data dalam peranti ini)
    clearProgress(id){
      try{localStorage.removeItem(this.keys[id])}catch(e){}
      this.writeJSON("siapsedia-pelekat-dilihat",this.stickersSeen().filter(x=>x!==id)); // pelekat boleh diraikan semula
    }
  };
})();

/* ===== Akses berbayar (KP: kod pakej) =====
   Seluruh app dikunci. Pembeli (ToyyibPay) menerima kod akses mengikut pakej:
     P = Pakej Prasekolah (Prasekolah + Jom Baca + Lembaran PDF) · T = Pakej Tahun 1 · C = Combo (semua)
   Format kod: P2612-K7MQ-X4DF → huruf pakej + YYMM (bulan kod dikeluarkan) + 4 aksara rawak + 4 aksara semakan.
   AKSES SEUMUR HIDUP (v39): setiap kod sah kekal aktif selama-lamanya, termasuk kod lama yang dahulu bertarikh tamat 1 tahun.
   Kod disemak dalam peranti sahaja (tiada akaun, tiada pelayan) dan disimpan dalam storan pelayar.
   Penjana kod: alat/jana-kod.js (fail tempatan, JANGAN diterbitkan). GARAM mesti sama dalam kedua-dua fail. */
(function(){
  const S=window.SiapSedia,ABC="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",GARAM="kct-akses-2026",SIMPAN="siapsedia-akses-v1";
  const PAKEJ={P:{ms:"Pakej Prasekolah",en:"Preschool Pack",tahap:["pra"]},T:{ms:"Pakej Tahun 1",en:"Year 1 Pack",tahap:["t1"]},C:{ms:"Combo SiapSedia",en:"SiapSedia Combo",tahap:["pra","t1"]}};
  const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h>>>0};
  const cek=b=>{let h=fnv(GARAM+":"+b),o="";for(let i=0;i<4;i++){o+=ABC[h&31];h>>>=5}return o};
  function sah(kod){
    const k=String(kod||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
    if(k.length!==13)return null;
    const L=k[0],yymm=k.slice(1,5),r=k.slice(5,9),c=k.slice(9);
    if(!PAKEJ[L]||!/^[0-9]{4}$/.test(yymm)||[...r+c].some(x=>!ABC.includes(x))||cek(L+yymm+r)!==c)return null;
    const y=2000+ +yymm.slice(0,2),m=+yymm.slice(2);if(m<1||m>12)return null;
    return {kod:`${L}${yymm}-${r}-${c}`,pakej:L,tamat:null,hayat:true,aktif:true};
  }
  const baca=()=>{const a=S.readJSON(SIMPAN);return Array.isArray(a)?a:[]};
  S.akses={
    PAKEJ,sah,
    // Semua kod tersimpan (yang sah), termasuk yang sudah tamat
    senarai(){return baca().map(sah).filter(Boolean)},
    // Ada akses aktif untuk tahap ini? ("pra" atau "t1")
    tahap(lv){return this.senarai().some(x=>x.aktif&&PAKEJ[x.pakej].tahap.includes(lv))},
    adaAkses(){return this.senarai().some(x=>x.aktif)},
    buka(kod){const r=sah(kod);if(!r)return {ok:false,sebab:"salah"};if(!r.aktif)return {ok:false,sebab:"tamat",r};
      const a=baca().filter(k=>{const x=sah(k);return x&&x.kod!==r.kod});a.push(r.kod);S.writeJSON(SIMPAN,a);return {ok:true,r}},
    buang(kod){S.writeJSON(SIMPAN,baca().filter(k=>{const x=sah(k);return !x||x.kod!==kod}))},
    // Tahap bagi satu modul (ikut kategori dalam SiapSedia.levels)
    tahapModul(m){const l=S.levels.find(l=>l[3].includes(m.cat));return l?l[0]:"pra"}
  };
  // Pagar halaman: modul yang tiada akses → kembali ke menu (menu memaparkan skrin kunci & cara beli)
  const ROOT=new URL("../",document.currentScript.src);
  let rel=decodeURIComponent(location.pathname).slice(decodeURIComponent(ROOT.pathname).length);if(rel===""||rel.endsWith("/"))rel+="index.html";
  const BEBAS=["index.html","ibubapa/index.html","tentang/index.html","pek/index.html"];
  if(!BEBAS.includes(rel)){
    const m=S.modules.find(m=>m.href&&m.href.split("#")[0]===rel);
    if(m&&!S.akses.tahap(S.akses.tahapModul(m)))location.replace(new URL("index.html#kunci-"+S.akses.tahapModul(m),ROOT).href);
  }
})();
