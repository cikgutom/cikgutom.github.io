# SiapSedia Tahun 1

Platform web pembelajaran untuk kanak-kanak prasekolah dan Tahun 1 (kohort 6 dan 7 tahun, KP2027).
Laman statik HTML/CSS/JS biasa tanpa build step.

## Struktur

- `index.html`: menu utama. Senarai modul ada dalam tatasusunan `MODS`. Modul dengan `href` kosong dipaparkan sebagai "Akan datang".
- `huruf/index.html`: modul Surih Huruf ABC. Fail ini hanya mengandungi data: perkataan contoh dan garisan setiap huruf dalam objek `GL`.
- `nombor/index.html`: modul Surih Nombor 0–10. Fail ini hanya mengandungi data: perkataan nombor, objek untuk dikira dan garisan dalam `GL`.
- `suku-kata/index.html`: modul Suku Kata. Kanak-kanak tekan kepingan suku kata ikut urutan untuk membina perkataan.
  - Senarai `DATA` berbeza ikut bahasa: BM guna suku kata KV, EN guna syllable perkataan Inggeris.
  - Kemajuan disimpan ikut bahasa (`{ms:{}, en:{}}`). Dalam menu, modul ini ditanda `perLang:true`.
  - Suara EN hanya sebut perkataan penuh, sebab suara mesin kurang tepat untuk suku kata Inggeris.
- `shared/surih.js` + `shared/surih.css`: enjin surihan yang dikongsi.
  - Enjin ini mengendalikan kanvas, nombor urutan, anak panah, demo Tunjuk, semakan arah, bintang dan jalur pilihan.
  - Modul memanggil `SiapSedia.surih({...})` dan membina garisan dengan `SiapSedia.path` (`ln`, `ar`, `cat`, `dot`).
  - Pembaikan pada enjin terpakai kepada semua modul surihan.
- `shared/tema.css`: warna, fon, pengepala, butang 🏠 dan butang segmen. Semua halaman guna fail ini.
- `shared/siapsedia.js`: `SiapSedia.getLang/setLang` (bahasa dikongsi semua halaman), `readJSON/writeJSON` (storan yang selamat), `speak(teks, bahasa)` (suara) dan `keys` (kunci kemajuan setiap modul).
- `shared/surih.css` juga menyediakan susun atur asas (`main`, `.card`, `.btn`, `.strip`). Modul bukan surihan seperti Suku Kata pun menggunakannya.
- `sw.js` + `manifest.webmanifest` + `icons/`: mod tanpa internet (PWA). `siapsedia.js` mendaftarkan service worker secara automatik, tetapi hanya pada http/https dan tidak dari file://.
  - **Setiap kali fail diubah dan dimuat naik, naikkan `VERSION` dalam `sw.js`.** Jika tidak, peranti akan terus guna fail lama dari cache.
  - Fail baharu (contohnya modul baharu) mesti ditambah ke senarai `FILES` dalam `sw.js`.
  - Halaman baharu perlu ada `<link rel="manifest">`, `theme-color` dan pautan ikon dalam `<head>`.
- Modul baharu diletakkan dalam folder sendiri (contohnya `nombor/index.html`). Ia mesti:
  - guna `../shared/`,
  - ada butang 🏠 yang kembali ke `../index.html`,
  - daftarkan kunci kemajuannya dalam `SiapSedia.keys`,
  - ditambah ke `MODS` dalam menu utama.

## Peraturan

- **Bahasa jawapan:** Sentiasa jawab dalam Bahasa Melayu.
- **Dwibahasa BM/English:** Platform ada butang tukar bahasa (BM ⇄ EN). Semua teks UI, mesej dan suara ikut bahasa yang dipilih.
  - Perkataan contoh setiap huruf mesti ikut bahasa, dan emoji/gambar pun ikut perkataan itu. Contohnya "A untuk Ayam 🐔" / "A for Apple 🍎".
  - Jangan terjemah perkataan contoh secara literal. Pilih perkataan yang memang bermula dengan huruf itu dalam bahasa tersebut.
  - Suara (speechSynthesis) guna `ms-MY` untuk BM dan `en-GB`/`en-US` untuk EN. Tukar juga `<html lang>`.
- **Sasaran pengguna:** Kanak-kanak 5–7 tahun yang guna jari pada phone/tablet.
  - Butang besar: kawasan sentuh minimum 48px (sasarkan 56px atau lebih), dengan jarak yang cukup antara butang.
  - Teks ringkas dan mudah. Satu arahan pendek sahaja, dan guna ikon/emoji untuk sokong teks.
  - Guna `touch-action: none` pada kawasan surih. Pastikan layout berfungsi pada lebar phone (≥320px) tanpa skrol mendatar.
  - Hormati `prefers-reduced-motion`.
- **Privasi:** Jangan simpan data peribadi kanak-kanak. Ini termasuk nama, umur, sekolah, foto, suara/rakaman, lokasi dan ID peranti.
  - Tiada log masuk, tiada analitik dan tiada penghantaran data ke pelayan.
  - `localStorage` hanya boleh simpan kemajuan tanpa nama (contohnya bintang setiap huruf) dan tetapan (bahasa, mod huruf). Setiap baca/tulis mesti dalam `try/catch`.
