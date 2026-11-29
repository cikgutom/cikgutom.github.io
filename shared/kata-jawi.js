/* Data Jawi prasekolah — dikongsi oleh Suku Kata Jawi & Sambung Huruf Jawi.
   PERLU DISEMAK GURU (ejaan Jawi). Hanya perkataan KV-KV yang ejaannya ikut suku kata terbuka:
   suku kata = huruf konsonan + vokal (a → ا, i/e → ي, u/o → و).
   kataJawi: [rumi (suku kata dipisah "-"), emoji, maksud BI]  — ejaan Jawi dibina daripada suku kata. */
(function(){
  const C={b:"ب",t:"ت",j:"ج",d:"د",k:"ک",l:"ل",m:"م",n:"ن",s:"س",p:"ڤ",r:"ر",g:"ݢ",ng:"ڠ"};
  const V={a:"ا",i:"ي",e:"ي",u:"و",o:"و"};
  // "bu" → "بو"; "nga" → "ڠا"
  const suku=r=>{const m=r.match(/^(ng|[a-z])([aeiou])$/);if(!m||!C[m[1]])throw new Error("suku kata Jawi tidak disokong: "+r);return C[m[1]]+V[m[2]]};
  SiapSedia.jawi={
    C,V,suku,
    jawi:w=>w.split("-").map(suku).join(""),
    kata:[["bu-ku","📖","book"],["ka-ki","🦶","foot"],["su-su","🥛","milk"],["ku-ku","💅","nails"],["bu-nga","🌸","flower"],["ba-ju","👕","shirt"],
          ["ro-ti","🍞","bread"],["to-pi","🎩","hat"],["gi-gi","🦷","teeth"],["la-bu","🎃","pumpkin"],["ja-ri","☝️","finger"],["pa-di","🌾","rice plant"],
          ["sa-pu","🧹","broom"],["da-du","🎲","dice"],["ku-da","🐴","horse"],["lo-ri","🚚","lorry"],["na-si","🍚","rice"],["bo-la","⚽","ball"]]
  };
})();
