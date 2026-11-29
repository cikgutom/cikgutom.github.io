/* Bentuk garisan huruf Jawi (bentuk tunggal) untuk modul Surih Jawi Tunggal (jawi/index.html).
   Perlukan surih.js dimuat dahulu (SiapSedia.path).
   Nota: modul Surih Hijaiyah ada salinan bentuknya sendiri dalam hijaiyah/index.html (sengaja
   diasingkan atas permintaan pengguna). Jika guru membetulkan bentuk huruf yang ada dalam
   kedua-dua modul, betulkan di KEDUA-DUA tempat.
   ⚠️ VERSI PERCUBAAN — perlu disemak guru.

   Koordinat 0–1. Arah tulisan kanan → kiri. Setiap huruf = senarai garisan ikut urutan:
   badan huruf dahulu, kemudian titik (titik kanan dahulu). Guna: SiapSedia.arab["ب"] */
(()=>{
const {B,ln,ar,cat,dot,pl}=SiapSedia.path;
const bowl=()=>ar(.5,.56,.24,.16,-10,170);                 // badan ba/ta/tsa: kanan → bawah → kiri
const jimB=()=>cat(ln(.36,.42,.64,.40),ln(.64,.40,.32,.6),ar(.5,.66,.2,.22,180,30));
const dalB=()=>pl(.45,.40,.62,.64,.58,.72,.36,.72);
const raB=()=>ar(.36,.55,.22,.31,0,80);
const sinB=()=>cat(pl(.8,.52,.79,.7,.73,.7,.72,.56,.71,.7,.65,.7,.64,.56,.63,.66),ar(.46,.66,.17,.2,0,170));
const sadB=()=>cat(ar(.72,.63,.12,.08,180,540),ar(.43,.66,.17,.2,0,170));
const thoB=()=>ar(.55,.66,.2,.08,180,540);
const ainB=()=>cat(ar(.55,.47,.08,.07,-40,-270),ln(.55,.54,.66,.55),ln(.66,.55,.32,.66),ar(.5,.7,.18,.2,180,30));
const faB=()=>cat(ar(.68,.56,.06,.06,90,-270),ln(.68,.62,.74,.6),ar(.5,.56,.24,.16,10,170));
const qafB=()=>cat(ar(.62,.54,.06,.06,90,-270),ln(.62,.6,.66,.6),ar(.48,.6,.18,.24,0,170));
const kafB=()=>pl(.66,.22,.66,.72,.28,.72,.26,.64);           // badan kaf/ga: turun, kemudian dasar ke kiri
const nunB=()=>ar(.5,.56,.18,.2,-10,190);
const wauB=()=>cat(ar(.56,.56,.06,.06,0,-360),ar(.36,.56,.26,.3,0,85));
const yaB=()=>pl(.64,.42,.56,.44,.5,.5,.52,.56,.62,.6,.68,.66,.62,.76,.48,.8,.34,.76,.28,.68);
const dots3up=(x,y)=>[dot(x+.05,y),dot(x-.05,y),dot(x,y-.08)]; // tiga titik: kanan, kiri, atas

SiapSedia.arab={
  "ا":[ln(.5,.18,.5,B)],
  "ب":[bowl(),dot(.5,.84)],
  "ت":[bowl(),dot(.56,.42),dot(.44,.42)],
  "ث":[bowl(),...dots3up(.5,.43)],
  "ج":[jimB(),dot(.5,.7)],
  "ح":[jimB()],
  "خ":[jimB(),dot(.5,.28)],
  "چ":[jimB(),dot(.56,.68),dot(.44,.68),dot(.5,.76)],       // Jawi: tiga titik di bawah
  "د":[dalB()],
  "ذ":[dalB(),dot(.42,.3)],
  "ر":[raB()],
  "ز":[raB(),dot(.58,.42)],
  "س":[sinB()],
  "ش":[sinB(),...dots3up(.71,.42)],
  "ص":[sadB()],
  "ض":[sadB(),dot(.72,.46)],
  "ط":[thoB(),ln(.42,.28,.42,.62)],
  "ظ":[thoB(),ln(.42,.28,.42,.62),dot(.56,.5)],
  "ع":[ainB()],
  "غ":[ainB(),dot(.55,.3)],
  "ڠ":[ainB(),...dots3up(.55,.3)],                          // Jawi: nga
  "ف":[faB(),dot(.68,.4)],
  "ڤ":[faB(),...dots3up(.68,.42)],                          // Jawi: pa
  "ق":[qafB(),dot(.66,.38),dot(.58,.38)],
  "ك":[kafB(),cat(ar(.5,.5,.045,.04,-40,-270),ln(.5,.54,.58,.52))], // kaf: badan, kemudian tanda kecil di dalam
  "ݢ":[kafB(),ln(.74,.16,.5,.32),dot(.44,.26)],             // Jawi: ga — badan, garis serong atas, titik
  "ل":[cat(ln(.66,.18,.66,.62),ar(.48,.62,.18,.2,0,170))],
  "م":[cat(ar(.56,.62,.07,.07,180,-180),ln(.49,.62,.49,.92))],
  "ن":[nunB(),dot(.5,.42)],
  "ڽ":[nunB(),...dots3up(.5,.42)],                          // Jawi: nya
  "و":[wauB()],
  "ۏ":[wauB(),dot(.56,.4)],                                 // Jawi: va
  "ه":[ar(.5,.62,.13,.13,-90,-450)],
  "لا":[cat(ln(.64,.2,.62,.62),ar(.52,.62,.1,.1,0,150)),ln(.36,.2,.5,.7)], // lam alif: lam dahulu, kemudian alif
  "ء":[cat(ar(.52,.56,.07,.07,-40,-270),ln(.52,.63,.66,.6))],
  "ي":[yaB(),dot(.54,.88),dot(.44,.88)]
};
})();
