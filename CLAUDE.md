# SiapSedia Tahun 1

Platform web pembelajaran untuk kanak-kanak prasekolah dan Tahun 1 (kohort 6 dan 7 tahun, KP2027).
Laman statik HTML/CSS/JS biasa tanpa build step.

## Struktur

- `index.html`: menu utama. Ia ada pautan "👪 Untuk ibu bapa".
- **Senarai modul ada dalam `SiapSedia.modules` (`shared/siapsedia.js`).** Menu utama dan Halaman Ibu Bapa sama-sama guna senarai ini.
  - Setiap modul ada `parts: [kunci kumpulan, label, max bintang]`.
  - Modul dengan `href` kosong dipaparkan sebagai "Akan datang".
  - `sticker: [emoji, bintang diperlukan]` ialah **pelekat ganjaran**. Menu memaparkan koleksi pelekat; yang belum diperoleh dipaparkan pudar dengan kemajuannya.
  - Pelekat baharu diraikan sekali sahaja. Senarai pelekat yang sudah diraikan disimpan dalam `siapsedia-pelekat-dilihat`, dan `clearProgress()` membuang modul itu daripada senarai.
- `ibubapa/index.html`: Halaman Ibu Bapa. Ia memaparkan kemajuan semua modul dan membolehkan kemajuan dipadam, sama ada satu modul atau semua.
  - Pemadaman dilindungi oleh pagar ibu bapa, iaitu soalan tambah rawak, supaya kanak-kanak tidak tersilap padam.
  - Pilihan bahasa tidak dipadam. Semuanya dalam peranti sahaja.
- `garisan/index.html`: modul Garisan Asas, iaitu 13 corak pra-tulisan (garis tegak, melintang, serong, pagar, zigzag, ombak, bukit, mangkuk, bulatan, lingkaran, segi tiga, segi empat) guna enjin surihan. Ia modul pertama di menu.
- `huruf/index.html`: modul Surih Huruf ABC. Fail ini hanya mengandungi data: perkataan contoh dan garisan setiap huruf dalam objek `GL`.
- `nombor/index.html`: modul Surih Nombor 0–10. Fail ini hanya mengandungi data: perkataan nombor, objek untuk dikira dan garisan dalam `GL`.
- `padan/index.html`: modul Padan Huruf. Mod U (A → a) dan mod L (a → A).
  - Pengacau diambil daripada `MIX`, iaitu huruf yang mudah tertukar (b/d/p/q, m/n/w …).
  - Kemajuan disimpan ikut mod (`{U:{}, L:{}}`).
- `warna/index.html`: modul Warna & Bentuk, dengan 12 pusingan tetap dalam `R`: 1–4 warna, 5–8 bentuk, 9–12 warna + bentuk.
  - Pengacau pusingan gabungan berkongsi warna **atau** bentuk, dan setiap soalan mesti ada tepat satu jawapan.
  - Arahan setiap pusingan juga boleh dirakam.
- `suku-kata/index.html`: modul Suku Kata. Kanak-kanak tekan kepingan suku kata ikut urutan untuk membina perkataan.
  - Ada dua tahap dalam `LEVELS`, setiap satu berbeza ikut bahasa: Tahap 1 ada 10 perkataan (KV), dan Tahap 2 ada 20 perkataan, termasuk KVK seperti ka-sut dan bin-tang.
  - EN guna syllable perkataan Inggeris.
  - Kemajuan disimpan ikut bahasa (`{ms:{}, en:{}}`, `perLang:true`). Kunci Tahap 1 ialah `"0".."9"` dan kunci Tahap 2 ialah `"t2-N"`.
  - Suara EN hanya sebut perkataan penuh, sebab suara mesin kurang tepat untuk suku kata Inggeris.
- `bunyi/index.html`: modul Bunyi Awal (A–Z, BM/EN).
  - Gambar dan perkataan ditunjukkan tanpa huruf pertama (?yam). Kanak-kanak pilih huruf awal yang betul daripada 3 pilihan.
  - Perkataan dan gambar ialah **salinan** senarai dalam `huruf/index.html`. Jika satu ditukar, tukar juga yang satu lagi.
  - Kemajuan disimpan ikut bahasa (`perLang`).
- `kira/index.html`: modul Kira & Padan (nombor 1–10), tanpa enjin surihan.
  - Mod A (🍎 → 3): kanak-kanak tekan setiap objek untuk mengira; objek ditanda 1, 2, 3 … dan disebut. Kemudian pilih nombor yang betul.
  - Mod B (3 → 🍎): nombor dan perkataannya ditunjukkan; kanak-kanak pilih kumpulan objek yang sama banyak.
  - Ada 3 pilihan jawapan: jawapan betul + 2 pengacau yang dekat (±1, ±2). Objek dipilih secara rawak supaya kanak-kanak mengira, bukan menghafal gambar.
  - Kemajuan disimpan ikut mod (`{A:{}, B:{}}`, max 60).
- ⚠️ **Surih Hijaiyah belum diterbitkan.** Ia hanya ada di cabang tempatan `modul-jawi`, sementara menunggu semakan guru dan rakaman suara. Jangan tambah modul ini ke `main` tanpa kebenaran pengguna.
  - **Surih Jawi Tunggal sudah diterbitkan (v12) sebagai 🧪 Percubaan, atas permintaan pengguna, sebelum semakan guru.** Ia diterbitkan bersama 70 rakaman guru dan `shared/huruf-arab.js`.
- `hijaiyah/index.html`: modul Surih Hijaiyah. **🧪 Versi percubaan.**
  - 30 huruf hijaiyah, dengan susunan dan nama (tsa, kho, dzal, ro, shod, dhod, tho, zho, lam alif …) ikut poster "Mari belajar huruf hijaiyah" yang diberi pengguna. Tiada huruf khas Jawi.
  - Data ada dalam `L` (huruf, nama, perkataan Arab, sebutan rumi, emoji, maksud BM, maksud BI) dan garisan dalam `GL`.
  - Arah tulisan kanan → kiri (`rtl:true`). Titik ditulis selepas badan huruf.
  - Bentuk garisan dan perkataan contoh **belum disemak guru Pendidikan Islam**. Kad menu ditanda `beta:true` sehingga disemak; buang `beta` selepas disemak. Helaian semakan ada di `bahan-kongsi/hijaiyah-untuk-semakan-guru.png`.
  - **Rakaman suara guru** diletakkan dalam `hijaiyah/audio/`, dengan nama `NN-huruf-<nama>` dan `NN-kata-<rumi>` (`.m4a`, `.mp3` atau `.wav`). Rakaman yang tiada akan diganti dengan suara mesin.
  - Senarai rakaman ada di `bahan-kongsi/senarai-rakaman-hijaiyah.md`. Jana semula senarai ini dengan `node alat/jana-senarai-rakaman.js hijaiyah/index.html bahan-kongsi/senarai-rakaman-hijaiyah.md hijaiyah/audio` setiap kali data `L` berubah. Nama fail ikut data, jadi jika nama huruf atau perkataan ditukar, rakaman lama perlu dinamakan semula.
- `jawi/index.html`: modul Surih Jawi Tunggal. **🧪 Versi percubaan.** Sudah diterbitkan, tetapi masih `beta:true` sehingga disemak guru.
  - 35 huruf, dengan susunan dan nama ikut carta "Huruf-huruf Jawi Tunggal" yang diberi pengguna (alif … kho, cha, dal … ghain, nga, fa, pa, qaf, kaf, ga … wau, va, ha, hamzah, ya, nya).
  - Data ada dalam `L` (huruf, nama, perkataan Melayu dalam Jawi, rumi, emoji, maksud BI). Bentuk garisan ada dalam `shared/huruf-arab.js` (`SiapSedia.arab`).
  - Modul ini **berasingan daripada Surih Hijaiyah**, dan pengguna mahu kedua-duanya kekal. Hijaiyah ada salinan bentuk garisan sendiri, jadi pembetulan bentuk huruf yang dikongsi perlu dibuat di kedua-dua tempat.
  - Dalam carta, PA ditunjukkan sebagai kotak kosong dan GA sebagai ک tanpa titik. Kita guna ڤ dan ݢ; kedua-duanya perlu disahkan guru.
  - Rakaman: `jawi/audio/`. Senarai rakaman: `bahan-kongsi/senarai-rakaman-jawi.md` (jana dengan `alat/jana-senarai-rakaman.js`). Helaian semakan: `bahan-kongsi/jawi-tunggal-untuk-semakan-guru.png`.
- `shared/surih.js` + `shared/surih.css`: enjin surihan yang dikongsi.
  - Enjin ini mengendalikan kanvas, nombor urutan, anak panah, demo Tunjuk, semakan arah, bintang dan jalur pilihan.
  - Modul memanggil `SiapSedia.surih({...})` dan membina garisan dengan `SiapSedia.path` (`ln`, `ar`, `cat`, `dot`, `pl`).
  - Pilihan tambahan: `rtl` (tulisan kanan ke kiri), `sayLang` (bahasa suara butang Dengar) dan `card()` boleh pulangkan `html`.
  - Pembaikan pada enjin terpakai kepada semua modul surihan.
- `shared/tema.css`: warna, fon, pengepala, butang 🏠 dan butang segmen. Semua halaman guna fail ini.
- `shared/siapsedia.js`: `SiapSedia.getLang/setLang` (bahasa dikongsi semua halaman), `readJSON/writeJSON` (storan yang selamat), `speak(teks, bahasa)` (suara) dan `keys` (kunci kemajuan setiap modul).
  - `speakSeq([[teks, jeda, rakaman?], ...])` memainkan rakaman jika ada, dan guna suara mesin jika tiada.
  - Panggil `preload([...])` bila item dibuka, supaya rakaman sedia dimainkan terus dari sentuhan. Ini penting untuk iPad.
  - Rakaman mesti suara **guru**, tidak sekali-kali suara kanak-kanak.
- **Rakaman dikongsi:** `audio/ms/` dan `audio/en/` di akar laman. `SiapSedia.clip(bahasa, teks)` menukar teks kepada nama fail dengan `slug()`, contohnya "Ayam" → `audio/ms/ayam`.
  - Satu rakaman digunakan oleh semua modul yang menyebut perkataan itu.
  - Nama huruf: `huruf-a`. Suku kata: `sk-ka`. Arahan pula ikut teks penuhnya.
  - Senarai rakaman: jalankan `node alat/jana-senarai-rakaman-semua.js bahan-kongsi`. Ia menghasilkan `senarai-rakaman-ms.md` dan `senarai-rakaman-en.md`, dan menukar fail `.ogg` daripada Telegram (sebenarnya M4A) kepada `.m4a`.
  - Jika data perkataan dalam modul ditukar, jana semula senarai rakaman. `slug()` dalam alat itu mesti sama dengan `SiapSedia.slug()`.
  - `sw.js` menyimpan rakaman dalam cache `siapsedia-audio`, yang tidak dibuang bila `VERSION` naik.
- `shared/surih.css` juga menyediakan susun atur asas (`main`, `.card`, `.btn`, `.strip`). Modul bukan surihan seperti Suku Kata pun menggunakannya.
- `sw.js` + `manifest.webmanifest` + `icons/`: mod tanpa internet (PWA). `siapsedia.js` mendaftarkan service worker secara automatik, tetapi hanya pada http/https dan tidak dari file://.
  - **Setiap kali fail diubah dan dimuat naik, naikkan `VERSION` dalam `sw.js`.** Jika tidak, peranti akan terus guna fail lama dari cache.
  - Fail baharu (contohnya modul baharu) mesti ditambah ke senarai `FILES` dalam `sw.js`.
  - Halaman baharu perlu ada `<link rel="manifest">`, `theme-color` dan pautan ikon dalam `<head>`.
- Modul baharu diletakkan dalam folder sendiri (contohnya `nombor/index.html`). Ia mesti:
  - guna `../shared/`,
  - ada butang 🏠 yang kembali ke `../index.html`,
  - daftarkan kunci kemajuannya dalam `SiapSedia.keys`,
  - ditambah ke `SiapSedia.modules`, dengan `parts` yang betul supaya Halaman Ibu Bapa boleh memaparkan dan memadamnya.

## Peraturan

- **Bahasa jawapan:** Sentiasa jawab dalam Bahasa Melayu.
- **Dwibahasa BM/English:** Platform ada butang tukar bahasa (BM ⇄ EN). Semua teks UI, mesej dan suara ikut bahasa yang dipilih.
  - Perkataan contoh setiap huruf mesti ikut bahasa, dan emoji/gambar pun ikut perkataan itu. Contohnya "A untuk Ayam 🐔" / "A for Apple 🍎".
  - Jangan terjemah perkataan contoh secara literal. Pilih perkataan yang memang bermula dengan huruf itu dalam bahasa tersebut.
  - Suara (speechSynthesis) guna `ms-MY` untuk BM dan `en-GB`/`en-US` untuk EN. Tukar juga `<html lang>`.
  - **Pengecualian Jawi Tunggal:** Jawi ialah tulisan bahasa Melayu. Dalam mod EN, butang dan mesej menjadi BI, tetapi perkataan contoh kekal Melayu dalam Jawi dengan maksud BI, contohnya چيچق (cicak) — house lizard. Suara butang Dengar sentiasa BM.
  - **Pengecualian Hijaiyah:** Perkataan contoh ialah perkataan Arab yang sama dalam kedua-dua bahasa. Hanya maksudnya bertukar, contohnya كتاب kitab — buku / book. Suara butang Dengar sentiasa BM.
- **Sasaran pengguna:** Kanak-kanak 5–7 tahun yang guna jari pada phone/tablet.
  - Butang besar: kawasan sentuh minimum 48px (sasarkan 56px atau lebih), dengan jarak yang cukup antara butang.
  - Teks ringkas dan mudah. Satu arahan pendek sahaja, dan guna ikon/emoji untuk sokong teks.
  - Guna `touch-action: none` pada kawasan surih. Pastikan layout berfungsi pada lebar phone (≥320px) tanpa skrol mendatar.
  - Hormati `prefers-reduced-motion`.
- **Privasi:** Jangan simpan data peribadi kanak-kanak. Ini termasuk nama, umur, sekolah, foto, suara/rakaman, lokasi dan ID peranti.
  - Tiada log masuk, tiada analitik dan tiada penghantaran data ke pelayan.
  - `localStorage` hanya boleh simpan kemajuan tanpa nama (contohnya bintang setiap huruf) dan tetapan (bahasa, mod huruf). Setiap baca/tulis mesti dalam `try/catch`.
