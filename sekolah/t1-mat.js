/* Matematik Tahun 1 — ikut Dokumen Kurikulum Matematik Tahun 1, Kurikulum Persekolahan 2027 (KP2027):
   1.0 Nombor bulat hingga 100 (nilai, ikatan nombor) · 2.0 Tambah hingga 30, tolak dalam lingkungan 30 · 3.0 Wang
   (wang kertas hingga RM10, syiling hingga RM1) · 4.0 Bentuk 2D · 5.0 Masa · 6.0 Ukuran panjang · 7.0 Piktograf.
   Soalan dijana rawak: gen(lang) → {q, a:[BETUL, salah …], pic?}. Bahasa soalan ikut pilihan BM/EN (macam DLP). */
(function(){
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
function near(n,deltas,lo=0,hi=100){const s=new Set([n]);for(const d of [...deltas].sort(()=>Math.random()-.5)){const v=n+d;if(v>=lo&&v<=hi)s.add(v);if(s.size===3)break}
  let k=1;while(s.size<3){if(n+k<=hi)s.add(n+k);if(s.size<3&&n-k>=lo)s.add(n-k);k++}return [...s].map(String)}
const SA=["sifar","satu","dua","tiga","empat","lima","enam","tujuh","lapan","sembilan"],EN1=["zero","one","two","three","four","five","six","seven","eight","nine"];
const EN10=["","ten","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"],TEEN=["ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
function word(n,l){if(n===100)return l==="ms"?"seratus":"one hundred";const t=Math.floor(n/10),u=n%10;
  if(l==="ms"){if(n<10)return SA[n];if(n===10)return "sepuluh";if(n===11)return "sebelas";if(n<20)return SA[u]+" belas";return SA[t]+" puluh"+(u?" "+SA[u]:"")}
  if(n<10)return EN1[n];if(n<20)return TEEN[u];return EN10[t]+(u?"-"+EN1[u]:"")}
const ORD={ms:["pertama","kedua","ketiga","keempat","kelima"],en:["first","second","third","fourth","fifth"]};
const DAY={ms:["Isnin","Selasa","Rabu","Khamis","Jumaat","Sabtu","Ahad"],en:["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]};
const MON={ms:["Januari","Februari","Mac","April","Mei","Jun","Julai","Ogos","September","Oktober","November","Disember"],en:["January","February","March","April","May","June","July","August","September","October","November","December"]};
const CLOCK=["🕐","🕑","🕒","🕓","🕔","🕕","🕖","🕗","🕘","🕙","🕚","🕛"];
const NAMES=["Ali","Aina","Ravi","Mei Ling","Siti","Daniel","Hana","Arif"];
const THINGS={ms:[["biji guli","🔵"],["biji gula-gula","🍬"],["batang pensel","✏️"],["buah buku","📘"],["biji epal","🍎"]],en:[["marbles","🔵"],["sweets","🍬"],["pencils","✏️"],["books","📘"],["apples","🍎"]]};
const ANIM=["🐱","🐶","🐰","🐸","🐢"],FRUIT=[["🍎","epal","apples"],["🍌","pisang","bananas"],["🍊","oren","oranges"],["🍇","anggur","grapes"]];

(window.SiapSedia.bank=window.SiapSedia.bank||{})["t1-mat"]={
  ms:"Matematik",en:"Mathematics",ic:"🔢",say:"lang",kp:"KP2027",
  topics:[
    {id:"nombor",ic:"🔢",ms:"Nilai Nombor hingga 100",en:"Numbers to 100",sp:"SP 1.1.1 – 1.1.4",gen(l){
      const n=R(11,99),t=Math.floor(n/10),u=n%10,k=R(0,4);
      if(k===0){const sw=u*10+t,o=[String(n)];if(u&&sw!==n)o.push(String(sw));for(const v of near(n,[10,-10,1,-1]))if(!o.includes(v)&&o.length<3)o.push(v);
        return {q:l==="ms"?`Tulis dalam angka: ${word(n,l)}`:`Write in numbers: ${word(n,l)}`,a:o}}
      if(k===1){const m=R(1,98);return R(0,1)?{q:l==="ms"?`Nombor selepas ${m} ialah …`:`What number comes after ${m}?`,a:near(m+1,[-2,1,10])}:{q:l==="ms"?`Nombor sebelum ${m+1} ialah …`:`What number comes before ${m+1}?`,a:near(m,[2,-1,10])}}
      if(k===2){const a=near(n,[R(-30,30)||5,R(-30,30)||-7]).map(Number),big=R(0,1),ans=big?Math.max(...a):Math.min(...a);
        return {q:l==="ms"?(big?`Nombor manakah lebih daripada yang lain?`:`Nombor manakah kurang daripada yang lain?`):(big?"Which number is the greatest?":"Which number is the smallest?"),a:[String(ans),...a.filter(x=>x!==ans).map(String)]}}
      if(k===3){const s=R(1,90),step=pick([1,2,5,10]),seq=[s,s+step,s+2*step];if(s+3*step>100)return this.gen(l);
        return {q:l==="ms"?`${seq.join(", ")}, ___ ? Apakah nombor seterusnya?`:`${seq.join(", ")}, ___ ? What comes next?`,a:near(s+3*step,[step,-step,1])}}
      const i=R(0,4),row=[...ANIM].sort(()=>Math.random()-.5);
      return {q:l==="ms"?`Dari kiri: ${row.join(" ")}. Haiwan yang ${ORD.ms[i]} ialah …`:`From the left: ${row.join(" ")}. Which animal is ${ORD.en[i]}?`,a:[row[i],...row.filter((_,j)=>j!==i).slice(0,2)]}}},
    {id:"ikatan",ic:"🔗",ms:"Ikatan Nombor",en:"Number Bonds",sp:"SP 1.2.1",gen(l){
      const total=R(2,18),a=R(Math.max(0,total-9),Math.min(9,total)),b=total-a,k=R(0,2);
      if(k===0)return {q:l==="ms"?`${a} dan ___ ialah ${total}.`:`${a} and ___ make ${total}.`,a:near(b,[1,-1,2],0,9)};
      if(k===1)return {q:l==="ms"?`${a} dan ${b} ialah …`:`${a} and ${b} make …`,a:near(total,[1,-1,2],0,18)};
      const opts=[[a,b]];while(opts.length<3){const x=R(0,9),y=R(0,9);if(x+y!==total&&!opts.some(o=>o[0]===x&&o[1]===y))opts.push([x,y])}
      return {q:l==="ms"?`Pasangan manakah membentuk ${total}?`:`Which pair makes ${total}?`,a:opts.map(([x,y])=>l==="ms"?`${x} dan ${y}`:`${x} and ${y}`)}}},
    {id:"tambah",ic:"➕",ms:"Tambah hingga 30",en:"Addition up to 30",sp:"SP 2.1.1 – 2.1.3",gen(l){
      if(R(0,2)===0){const nm=pick(NAMES),[th,e]=pick(THINGS[l]),a=R(2,15),b=R(1,30-a);
        return {q:l==="ms"?`${nm} ada ${a} ${th}. ${nm} dapat ${b} lagi. Berapakah jumlahnya?`:`${nm} has ${a} ${th}. ${nm} gets ${b} more. How many altogether?`,a:near(a+b,[1,-1,2,-2],0,30),pic:e}}
      const a=R(1,20),b=R(1,30-a);return {q:`${a} + ${b} = ?`,a:near(a+b,[1,-1,10,-10],0,30)}}},
    {id:"tolak",ic:"➖",ms:"Tolak dalam Lingkungan 30",en:"Subtraction within 30",sp:"SP 2.2.1 – 2.2.3",gen(l){
      if(R(0,2)===0){const nm=pick(NAMES),[th,e]=pick(THINGS[l]),a=R(6,30),b=R(1,a-1);
        return {q:l==="ms"?`${nm} ada ${a} ${th}. ${b} diberikan kepada kawan. Berapakah bakinya?`:`${nm} has ${a} ${th} and gives ${b} to a friend. How many are left?`,a:near(a-b,[1,-1,2,-2],0,30),pic:e}}
      const a=R(3,30),b=R(1,a);return {q:`${a} − ${b} = ?`,a:near(a-b,[1,-1,10],0,30)}}},
    {id:"wang",ic:"💰",ms:"Wang",en:"Money",sp:"SP 3.1.1 · 3.2.1 – 3.2.3",gen(l){
      const M=l==="ms",k=R(0,5);
      if(k===0)return pick([
        {q:M?"Wang kertas RM5 berwarna …":"The RM5 note is …",a:M?["hijau","merah","biru"]:["green","red","blue"]},
        {q:M?"Wang kertas RM10 berwarna …":"The RM10 note is …",a:M?["merah","hijau","biru"]:["red","green","blue"]},
        {q:M?"Wang kertas RM1 berwarna …":"The RM1 note is …",a:M?["biru","merah","hijau"]:["blue","red","green"]},
        {q:M?"Yang manakah duit syiling?":"Which one is a coin?",a:["50 sen","RM5","RM10"]},
        {q:M?"Yang manakah wang kertas?":"Which one is a note?",a:["RM1","20 sen","10 sen"]}]);
      if(k===1){const n=R(1,10),notes=[];let r=n;for(const v of [10,5,1])while(r>=v){notes.push("RM"+v);r-=v}
        return {q:M?`Berapakah jumlah wang ini? ${notes.join(" + ")}`:`How much money is this? ${notes.join(" + ")}`,a:near(n,[1,-1,5],1,10).map(v=>"RM"+v)}}
      if(k===2){const c=[5,10,20,50],coins=[];let t=0;for(let i=R(2,4);i>0;i--){const v=pick(c);if(t+v<=100){coins.push(v);t+=v}}
        const f=v=>v===100?"RM1":v+" sen";return {q:M?`Berapakah jumlah duit syiling ini? ${coins.map(v=>v+" sen").join(" + ")}`:`How much are these coins? ${coins.map(v=>v+" sen").join(" + ")}`,a:near(t,[5,-5,10,-10],5,100).map(Number).map(f)}}
      if(k===3){const x=pick([[5,1,"RM1"],[10,5,"RM5"],[10,1,"RM1"]]);return {q:M?`RM${x[0]} sama nilai dengan berapa keping wang kertas ${x[2]}?`:`RM${x[0]} is the same as how many ${x[2]} notes?`,a:near(x[0]/x[1],[1,-1,5],1,10)}}
      if(k===4){const x=pick([[50,10],[20,10],[50,5],[10,5],[100,50],[100,20]]);return {q:M?`${x[0]===100?"RM1":x[0]+" sen"} sama nilai dengan berapa keping duit syiling ${x[1]} sen?`:`${x[0]===100?"RM1":x[0]+" sen"} is the same as how many ${x[1]} sen coins?`,a:near(x[0]/x[1],[1,-1,2],1,20)}}
      const a=R(1,10),b=R(1,10);if(a===b)return {q:M?`RM${a} ___ RM${b}`:`RM${a} ___ RM${b}`,a:M?["sama nilai dengan","lebih daripada","kurang daripada"]:["is the same as","is more than","is less than"]};
      return {q:M?`RM${a} ___ RM${b}`:`RM${a} ___ RM${b}`,a:M?(a>b?["lebih daripada","kurang daripada","sama nilai dengan"]:["kurang daripada","lebih daripada","sama nilai dengan"]):(a>b?["is more than","is less than","is the same as"]:["is less than","is more than","is the same as"])}}},
    {id:"bentuk",ic:"🔷",ms:"Bentuk Dua Dimensi",en:"2D Shapes",sp:"SP 4.1.1 – 4.1.3",gen(l){
      const M=l==="ms";if(R(0,3)===0){const P=pick([["🔺","🔵"],["⬛","🔺"],["🔵","⬛"]]),n=R(2,3),seq=[];for(let i=0;i<n*2;i++)seq.push(P[i%2]);
        return {q:M?`Apakah bentuk seterusnya? ${seq.join(" ")} ___`:`What shape comes next? ${seq.join(" ")} ___`,a:[P[0],P[1],"⭐"]}}
      return pick([
        {q:M?"Berapakah sisi sebuah segi tiga?":"How many sides does a triangle have?",a:["3","4","1"],pic:"🔺"},
        {q:M?"Berapakah bucu sebuah segi tiga?":"How many corners does a triangle have?",a:["3","4","0"],pic:"🔺"},
        {q:M?"Berapakah sisi sebuah segi empat sama?":"How many sides does a square have?",a:["4","3","5"],pic:"⬛"},
        {q:M?"Berapakah bucu sebuah segi empat tepat?":"How many corners does a rectangle have?",a:["4","3","0"]},
        {q:M?"Bentuk manakah mempunyai 1 sisi melengkung?":"Which shape has 1 curved side?",a:M?["bulatan","segi tiga","segi empat sama"]:["circle","triangle","square"]},
        {q:M?"Bentuk manakah tiada bucu?":"Which shape has no corners?",a:M?["bulatan","segi tiga","segi empat tepat"]:["circle","triangle","rectangle"]},
        {q:M?"Segi empat sama mempunyai 4 sisi yang …":"A square has 4 sides that are …",a:M?["sama panjang","tidak sama panjang","melengkung"]:["the same length","different lengths","curved"]},
        {q:M?"Muka jam dinding berbentuk …":"A wall clock face is a …",a:M?["bulatan","segi tiga","segi empat tepat"]:["circle","triangle","rectangle"],pic:"🕒"},
        {q:M?"Pintu biasanya berbentuk …":"A door is usually a …",a:M?["segi empat tepat","bulatan","segi tiga"]:["rectangle","circle","triangle"],pic:"🚪"},
        {q:M?"Bumbung rumah ini berbentuk …":"The roof of this house is a …",a:M?["segi tiga","bulatan","segi empat sama"]:["triangle","circle","square"],pic:"🏠"}])}},
    {id:"masa",ic:"🕒",ms:"Masa",en:"Time",sp:"SP 5.1.1 · 5.1.2 · 5.2.1",gen(l){
      const M=l==="ms",k=R(0,4);
      if(k===0){const h=R(1,12);return {q:M?"Pukul berapakah ini?":"What time is it?",a:[h,h%12+1,(h+10)%12+1].map(x=>M?`pukul ${x}`:`${x} o'clock`),pic:CLOCK[h-1]}}
      if(k===1){const i=R(0,6),D=DAY[l];return {q:M?`Hari selepas ${D[i]} ialah …`:`What day comes after ${D[i]}?`,a:[D[(i+1)%7],D[(i+6)%7],D[(i+2)%7]]}}
      if(k===2){const i=R(0,11),Mn=MON[l];return {q:M?`Bulan selepas ${Mn[i]} ialah …`:`What month comes after ${Mn[i]}?`,a:[Mn[(i+1)%12],Mn[(i+11)%12],Mn[(i+3)%12]]}}
      if(k===3){const W=M?["pagi","tengah hari","petang","malam"]:["morning","noon","afternoon","night"],i=R(0,2);
        return {q:M?`Selepas waktu ${W[i]} ialah waktu …`:`What comes after ${W[i]}?`,a:[W[i+1],W[(i+3)%4],W[(i+2)%4]].filter((v,j,a)=>a.indexOf(v)===j)}}
      return pick([
        {q:M?"Berapa hari dalam seminggu?":"How many days are in a week?",a:["7","5","12"]},
        {q:M?"Berapa bulan dalam setahun?":"How many months are in a year?",a:["12","7","10"]},
        {q:M?"Kita bersarapan pada waktu …":"We eat breakfast in the …",a:M?["pagi","malam","petang"]:["morning","night","afternoon"],pic:"🍳"},
        {q:M?"Kita tidur pada waktu …":"We sleep at …",a:M?["malam","tengah hari","pagi"]:["night","noon","morning"],pic:"🌙"},
        {q:M?"Hari Merdeka disambut pada 31 Ogos. Bulannya ialah …":"Merdeka Day is on 31 August. The month is …",a:M?["Ogos","Julai","September"]:["August","July","September"]}])}},
    {id:"panjang",ic:"📏",ms:"Ukuran Panjang",en:"Length",sp:"SP 6.1.1 – 6.2.3",gen(l){
      const M=l==="ms",k=R(0,3);
      if(k===0){const n=R(3,9);return {q:M?`Pensel ini sama panjang dengan klip kertas di bawah. Berapa klip kertas panjangnya?`:`This pencil is as long as the paper clips below. How many paper clips long is it?`,a:near(n,[1,-1,2],1,12),pic:"✏️<br>"+"📎".repeat(n)}}
      if(k===1){const n=R(2,15);return {q:M?`Hujung objek berada pada senggatan 0 dan ${n} pada pembaris. Berapakah panjangnya?`:`An object starts at 0 and ends at ${n} on the ruler. How long is it?`,a:near(n,[1,-1,2],1,20).map(v=>v+" cm"),pic:"📏"}}
      if(k===2){const O=M?[["Pita","pita"],["Tali","tali"],["Kayu","kayu"]]:[["The ribbon","ribbon"],["The rope","rope"],["The stick","stick"]],v=[R(3,20),R(3,20),R(3,20)];if(new Set(v).size<3)return this.gen(l);
        const long=R(0,1),i=long?v.indexOf(Math.max(...v)):v.indexOf(Math.min(...v));
        return {q:(M?`Pita ${v[0]} cm, tali ${v[1]} cm, kayu ${v[2]} cm. Yang manakah paling ${long?"panjang":"pendek"}?`:`Ribbon ${v[0]} cm, rope ${v[1]} cm, stick ${v[2]} cm. Which is the ${long?"longest":"shortest"}?`),a:[O[i][1],...O.filter((_,j)=>j!==i).map(o=>o[1])]}}
      return pick([
        {q:M?"Unit untuk mengukur panjang dengan pembaris ialah …":"The unit we use on a ruler is …",a:M?["sentimeter (cm)","kilogram (kg)","ringgit (RM)"]:["centimetre (cm)","kilogram (kg)","ringgit (RM)"]},
        {q:M?"Ular lebih ___ daripada cacing.":"A snake is ___ than a worm.",a:M?["panjang","pendek","sama panjang"]:["longer","shorter","the same length"],pic:"🐍"},
        {q:M?"Pembaris 30 cm dan pensel 15 cm. Pensel lebih ___ daripada pembaris.":"A ruler is 30 cm and a pencil is 15 cm. The pencil is ___ than the ruler.",a:M?["pendek","panjang","berat"]:["shorter","longer","heavier"]}])}},
    {id:"data",ic:"📊",ms:"Piktograf",en:"Pictographs",sp:"SP 7.1.1 – 7.1.4",gen(l){
      const M=l==="ms",ppl=[...NAMES].sort(()=>Math.random()-.5).slice(0,3),[e,fm,fe]=pick(FRUIT),n=ppl.map(()=>R(1,6));if(new Set(n).size<3)return this.gen(l);
      const chart=ppl.map((p,i)=>`${p}: ${e.repeat(n[i])}`).join(" · "),k=R(0,2),key=M?`(${e} = 1 biji ${fm})`:`(${e} = 1 ${fe.replace(/s$/,"")})`;
      if(k===0){const i=R(0,2);return {q:M?`${chart} ${key} Berapa biji ${fm} ${ppl[i]}?`:`${chart} ${key} How many ${fe} does ${ppl[i]} have?`,a:near(n[i],[1,-1,2],0,10)}}
      if(k===1){const most=R(0,1),i=most?n.indexOf(Math.max(...n)):n.indexOf(Math.min(...n));
        return {q:M?`${chart} ${key} Siapakah yang paling ${most?"banyak":"sedikit"} ${fm}?`:`${chart} ${key} Who has the ${most?"most":"fewest"} ${fe}?`,a:[ppl[i],...ppl.filter((_,j)=>j!==i)]}}
      const tot=n.reduce((a,b)=>a+b,0);return {q:M?`${chart} ${key} Berapakah jumlah ${fm} semuanya?`:`${chart} ${key} How many ${fe} altogether?`,a:near(tot,[1,-1,2],0,30)}}}
  ]
};
})();
