/* Matematik Tahun 1 (KSSR): soalan dijana rawak supaya sentiasa baharu & jawapan sentiasa tepat.
   Setiap topik ada gen(lang) → {q, a:[BETUL, salah …], pic?}. Bahasa soalan ikut pilihan BM/EN (macam DLP).
   Sesetengah topik ada bank tetap (q) — boleh campur dengan gen. */
(function(){
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
// 3 pilihan berbeza: jawapan + pengacau dekat (dalam had)
function near(n,deltas,lo=0,hi=100){const s=new Set([n]);for(const d of deltas.sort(()=>Math.random()-.5)){const v=n+d;if(v>=lo&&v<=hi)s.add(v);if(s.size===3)break}
  let k=1;while(s.size<3){if(n+k<=hi)s.add(n+k);if(s.size<3&&n-k>=lo)s.add(n-k);k++}return [...s].map(String)}
const SA=["","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"],EN1=["","one","two","three","four","five","six","seven","eight","nine"];
const EN10=["","ten","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"],TEEN=["ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
function word(n,l){if(n===100)return l==="ms"?"seratus":"one hundred";const t=Math.floor(n/10),u=n%10;
  if(l==="ms"){if(n<10)return SA[n];if(n===10)return "sepuluh";if(n===11)return "sebelas";if(n<20)return SA[u]+" belas";return SA[t]+" puluh"+(u?" "+SA[u]:"")}
  if(n<10)return EN1[n];if(n<20)return TEEN[u];return EN10[t]+(u?"-"+EN1[u]:"")}
const DAY={ms:["Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu","Ahad"],en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]};
const MON={ms:["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"],en:["January","February","March","April","May","June","July","August","September","October","November","December"]};
const CLOCK=["🕐","🕑","🕒","🕓","🕔","🕕","🕖","🕗","🕘","🕙","🕚","🕛"];
const NAMES=["Ali","Aina","Ravi","Mei Ling","Siti","Daniel","Hana","Arif"],THINGS={ms:[["guli","🔵"],["gula-gula","🍬"],["pensel","✏️"],["buku","📘"],["epal","🍎"]],en:[["marbles","🔵"],["sweets","🍬"],["pencils","✏️"],["books","📘"],["apples","🍎"]]};

(window.SiapSedia.bank=window.SiapSedia.bank||{})["t1-mat"]={
  ms:"Matematik",en:"Mathematics",ic:"🔢",say:"lang",
  topics:[
    {id:"nombor",ic:"🔢",ms:"Nombor hingga 100",en:"Numbers to 100",gen(l){
      const n=R(11,99),t=Math.floor(n/10),u=n%10,k=R(0,4);
      if(k===0)return {q:l==="ms"?`${t} puluh dan ${u} sa = ?`:`${t} tens and ${u} ones = ?`,a:near(n,[10,-10,1,-1])};
      if(k===1){if(t===u||u===0)return this.gen(l);const tens=R(0,1),d=tens?t:u;
        return {q:l==="ms"?`Nilai digit ${d} dalam nombor ${n} ialah …`:`What is the value of the digit ${d} in ${n}?`,a:tens?[String(t*10),String(t),String(n)]:[String(u),String(u*10),String(n)]}}
      if(k===2){const m=R(1,99);return R(0,1)?{q:l==="ms"?`Nombor selepas ${m} ialah …`:`What number comes after ${m}?`,a:near(m+1,[-2,1,10])}:{q:l==="ms"?`Nombor sebelum ${m+1} ialah …`:`What number comes before ${m+1}?`,a:near(m,[2,-1,10])}}
      if(k===3){const a=near(n,[R(-30,30)||5,R(-30,30)||-7]).map(Number);const big=R(0,1),ans=big?Math.max(...a):Math.min(...a);return {q:l==="ms"?(big?"Yang manakah nombor paling besar?":"Yang manakah nombor paling kecil?"):(big?"Which number is the biggest?":"Which number is the smallest?"),a:[String(ans),...a.filter(x=>x!==ans).map(String)]}}
      const sw=u*10+t,opts=[String(n)];if(u&&sw!==n)opts.push(String(sw));for(const v of near(n,[10,-10,1,-1]))if(!opts.includes(v)&&opts.length<3)opts.push(v);
      return {q:l==="ms"?`Tulis dalam angka: ${word(n,l)}`:`Write in numbers: ${word(n,l)}`,a:opts}}},
    {id:"tambah",ic:"➕",ms:"Tambah",en:"Addition",gen(l){
      if(R(0,2)===0){const nm=pick(NAMES),[th,e]=pick(THINGS[l]),a=R(5,40),b=R(3,30);
        return {q:l==="ms"?`${nm} ada ${a} ${th}. Dia dapat ${b} lagi. Berapakah jumlahnya?`:`${nm} has ${a} ${th}. ${nm} gets ${b} more. How many altogether?`,a:near(a+b,[1,-1,10,-10]),pic:e}}
      const a=R(2,60),b=R(2,99-a);return {q:`${a} + ${b} = ?`,a:near(a+b,[1,-1,10,-10])}}},
    {id:"tolak",ic:"➖",ms:"Tolak",en:"Subtraction",gen(l){
      if(R(0,2)===0){const nm=pick(NAMES),[th,e]=pick(THINGS[l]),a=R(15,60),b=R(2,a-3);
        return {q:l==="ms"?`${nm} ada ${a} ${th}. ${b} diberikan kepada kawan. Berapakah baki?`:`${nm} has ${a} ${th} and gives ${b} to a friend. How many are left?`,a:near(a-b,[1,-1,10,-10]),pic:e}}
      const a=R(10,99),b=R(1,a-1);return {q:`${a} − ${b} = ?`,a:near(a-b,[1,-1,10,-10])}}},
    {id:"pecahan",ic:"🍕",ms:"Pecahan",en:"Fractions",q:[],gen(l){
      const T=[
        [l==="ms"?"Sebiji kek dipotong 2 bahagian sama besar. Satu bahagian ialah …":"A cake is cut into 2 equal parts. One part is …",["½","¼","1"],"🎂"],
        [l==="ms"?"Sebiji pizza dipotong 4 bahagian sama besar. Satu bahagian ialah …":"A pizza is cut into 4 equal parts. One part is …",["¼","½","4"],"🍕"],
        [l==="ms"?"\"Setengah\" ditulis sebagai …":"\"One half\" is written as …",["½","¼","2"]],
        [l==="ms"?"\"Suku\" ditulis sebagai …":"\"One quarter\" is written as …",["¼","½","4"]],
        [l==="ms"?"Sekeping roti dibahagi dua sama besar. Berapa bahagian semuanya?":"A slice of bread is cut in half. How many parts are there?",["2","4","1"],"🍞"],
        [l==="ms"?"Sebiji oren dibahagi empat sama besar. Berapa bahagian semuanya?":"An orange is cut into quarters. How many parts are there?",["4","2","3"],"🍊"],
        [l==="ms"?"Yang manakah lebih besar?":"Which is bigger?",["½","¼"]],
        [l==="ms"?"Dua bahagian ¼ sama dengan …":"Two quarters make …",["½","1","¼"]],
        [l==="ms"?"Dua bahagian ½ sama dengan …":"Two halves make …",[l==="ms"?"1 (sebiji penuh)":"1 (one whole)","¼","½"]]];
      const [q,a,pic]=pick(T);return {q,a,pic}}},
    {id:"wang",ic:"💰",ms:"Wang hingga RM10",en:"Money to RM10",gen(l){
      const k=R(0,3);
      if(k===0){const a=R(1,5),b=R(1,10-a);return {q:`RM${a} + RM${b} = ?`,a:near(a+b,[1,-1,2],1,10).map(v=>"RM"+v)}}
      if(k===1){const a=R(3,10),b=R(1,a-1);return {q:`RM${a} − RM${b} = ?`,a:near(a-b,[1,-1,2],0,10).map(v=>"RM"+v)}}
      if(k===2){const c=pick([[50,50,"RM1"],[20,80,"RM1"],[10,90,"RM1"],[50,20,"70 sen"],[10,20,"30 sen"],[20,20,"40 sen"]]);
        return {q:`${c[0]} sen + ${c[1]} sen = ?`,a:[c[2],...(c[2]==="RM1"?["RM2","90 sen"]:[`${c[0]+c[1]+10} sen`,`${c[0]+c[1]-10} sen`])]}}
      const p=R(2,9),nm=pick(NAMES);return {q:l==="ms"?`${nm} membeli sebuah buku RM${p}. ${nm} membayar RM10. Berapakah baki wang?`:`${nm} buys a book for RM${p} and pays RM10. How much change?`,a:near(10-p,[1,-1,2],0,10).map(v=>"RM"+v),pic:"📘"}}},
    {id:"masa",ic:"🕒",ms:"Masa & Waktu",en:"Time",gen(l){
      const k=R(0,3);
      if(k===0){const h=R(1,12);return {q:l==="ms"?"Pukul berapakah ini?":"What time is it?",a:[h,h%12+1,(h+10)%12+1].map(x=>l==="ms"?`pukul ${x}`:`${x} o'clock`),pic:CLOCK[h-1]}}
      if(k===1){const i=R(0,6),D=DAY[l];return {q:l==="ms"?`Hari selepas ${D[i]} ialah …`:`What day comes after ${D[i]}?`,a:[D[(i+1)%7],D[(i+6)%7],D[(i+2)%7]]}}
      if(k===2){const i=R(0,11),M=MON[l];return {q:l==="ms"?`Bulan selepas ${M[i]} ialah …`:`What month comes after ${M[i]}?`,a:[M[(i+1)%12],M[(i+11)%12],M[(i+3)%12]]}}
      return pick([
        {q:l==="ms"?"Berapa hari dalam seminggu?":"How many days are there in a week?",a:["7","5","12"]},
        {q:l==="ms"?"Berapa bulan dalam setahun?":"How many months are there in a year?",a:["12","7","10"]},
        {q:l==="ms"?"Kita bersarapan pada waktu …":"We eat breakfast in the …",a:l==="ms"?["pagi","malam","petang"]:["morning","night","evening"],pic:"🍳"},
        {q:l==="ms"?"Kita tidur pada waktu …":"We sleep at …",a:l==="ms"?["malam","tengah hari","pagi"]:["night","noon","morning"],pic:"🌙"}])}},
    {id:"ukuran",ic:"📏",ms:"Ukuran",en:"Measurement",gen(l){
      const k=R(0,2);
      if(k===0){const A=pick(l==="ms"?["Pensel","Pita","Tali"]:["The pencil","The ribbon","The rope"]),B=pick(l==="ms"?["pembaris","penyapu","kayu"]:["the ruler","the broom","the stick"]),a=R(3,15),b=R(3,15);if(a===b)return this.gen(l);
        return {q:l==="ms"?`${A} panjangnya ${a} klip kertas. ${B[0].toUpperCase()+B.slice(1)} panjangnya ${b} klip kertas. Yang manakah lebih panjang?`:`${A} is ${a} paper clips long. ${B[0].toUpperCase()+B.slice(1)} is ${b} paper clips long. Which is longer?`,a:a>b?[A.replace(/^The /,"the "),B]:[B,A.replace(/^The /,"the ")]}}
      if(k===1)return pick([
        {q:l==="ms"?"Yang manakah lebih berat?":"Which is heavier?",a:l==="ms"?["gajah","semut"]:["an elephant","an ant"],pic:"🐘🐜"},
        {q:l==="ms"?"Yang manakah lebih ringan?":"Which is lighter?",a:l==="ms"?["bulu ayam","batu bata"]:["a feather","a brick"]},
        {q:l==="ms"?"Yang manakah lebih tinggi?":"Which is taller?",a:l==="ms"?["zirafah","kucing"]:["a giraffe","a cat"],pic:"🦒🐱"},
        {q:l==="ms"?"Yang manakah boleh mengisi lebih banyak air?":"Which holds more water?",a:l==="ms"?["baldi","cawan"]:["a bucket","a cup"]}]);
      const a=R(2,9),b=R(2,9);if(a===b)return this.gen(l);
      return {q:l==="ms"?`Bekas A diisi ${a} cawan air. Bekas B diisi ${b} cawan air. Bekas manakah yang isi padunya lebih banyak?`:`Container A holds ${a} cups of water. Container B holds ${b} cups. Which holds more?`,a:a>b?[l==="ms"?"Bekas A":"Container A",l==="ms"?"Bekas B":"Container B"]:[l==="ms"?"Bekas B":"Container B",l==="ms"?"Bekas A":"Container A"]}}},
    {id:"bentuk",ic:"🔷",ms:"Bentuk 2D & 3D",en:"2D & 3D Shapes",gen(l){
      const M=l==="ms";return pick([
        {q:M?"Berapakah sisi sebuah segi tiga?":"How many sides does a triangle have?",a:["3","4","5"],pic:"🔺"},
        {q:M?"Berapakah sisi sebuah segi empat sama?":"How many sides does a square have?",a:["4","3","6"],pic:"🔲"},
        {q:M?"Bentuk yang tiada bucu ialah …":"Which shape has no corners?",a:M?["bulatan","segi tiga","segi empat"]:["circle","triangle","square"]},
        {q:M?"Bola berbentuk …":"A ball is shaped like a …",a:M?["sfera","kubus","kon"]:["sphere","cube","cone"],pic:"⚽"},
        {q:M?"Tin minuman berbentuk …":"A drink can is shaped like a …",a:M?["silinder","kon","kubus"]:["cylinder","cone","cube"],pic:"🥫"},
        {q:M?"Dadu berbentuk …":"A dice is shaped like a …",a:M?["kubus","sfera","silinder"]:["cube","sphere","cylinder"],pic:"🎲"},
        {q:M?"Aiskrim kon berbentuk …":"An ice cream cone is shaped like a …",a:M?["kon","kuboid","sfera"]:["cone","cuboid","sphere"],pic:"🍦"},
        {q:M?"Kotak kasut berbentuk …":"A shoe box is shaped like a …",a:M?["kuboid","sfera","kon"]:["cuboid","sphere","cone"],pic:"📦"},
        {q:M?"Berapakah bucu sebuah kubus?":"How many corners (vertices) does a cube have?",a:["8","6","4"],pic:"🎲"},
        {q:M?"Berapakah permukaan rata sebuah kubus?":"How many flat faces does a cube have?",a:["6","4","8"],pic:"🎲"},
        {q:M?"Muka jam dinding berbentuk …":"The face of a wall clock is a …",a:M?["bulatan","segi tiga","segi empat tepat"]:["circle","triangle","rectangle"],pic:"🕒"}])}}
  ]
};
})();
