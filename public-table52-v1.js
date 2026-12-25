'use strict';
// Exact published derivative of supplied print Table 52, not Table 52A.
(()=>{
 const $=n=>document.getElementById('table52-'+n),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const rows=Object.freeze({
  bbl60F_to_m3_15C:Object.freeze([[6540,6830,'0.15886'],[6840,7220,'0.15887'],[7230,7680,'0.15888'],[7690,7790,'0.15889'],[7800,7980,'0.15890'],[7990,8590,'0.15891'],[8600,9640,'0.15892'],[9650,10740,'0.15893']].map(Object.freeze)),
  m3_15C_to_bbl60F:Object.freeze([[6540,6970,'6.295'],[6980,7780,'6.294'],[7790,9010,'6.293'],[9020,10740,'6.292']].map(Object.freeze))
 });
 const labels={bbl60F_to_m3_15C:'m³（15℃）／バレル（60°F）',m3_15C_to_bbl60F:'バレル（60°F）／m³（15℃）'};
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 // Compare the exact entered decimal to the printed inclusive bounds. Never round.
 function decimal(v){v=String(v).normalize('NFKC').trim();if(!/^\d{1,4}(?:\.\d{1,7})?$/.test(v))return null;const [a,f='']=v.split('.');return Number(a)*1e7+Number(f.padEnd(7,'0'));}
 function lookup(){const out=$('result');out.replaceChildren();if(!live())return;const dir=$('direction').value,raw=$('density').value.trim();if(!Object.hasOwn(rows,dir)||!raw){out.textContent='換算方向と15℃密度を入力してください。';return;}if(!$('ack').checked){out.textContent='貨物・密度基準・換算方向の確認欄を選んでください。';return;}const d=decimal(raw);if(d===null){out.textContent='15℃密度をkg/m³の数値で入力してください。';return;}const hits=rows[dir].filter(([a,b])=>d>=a*1e6&&d<=b*1e6);if(hits.length!==1){out.textContent='原表の記載範囲に一致する係数はありません。範囲外・区間の隙間は丸めません。';return;}const [a,b,v]=hits[0];const add=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;out.append(e);};add('h3','原表係数：'+v+' '+labels[dir]);add('p','15℃密度の原表範囲：'+(a/10).toFixed(1)+'～'+(b/10).toFixed(1)+' kg/m³');add('p','出典：本人支給 PETROLEUM MEASUREMENT TABLES Vol. XII（ASTM D1250-80、1982）Table 52、印刷171–172頁。');add('small','原表記載係数のみ。数量計算・丸め・補間・逆数は行いません。Table 52Aではありません。');}
 function reset(){ $('direction').value='';$('density').value='';$('ack').checked=false;$('result').replaceChildren(); }
 $('direction').addEventListener('change',()=>{$('ack').checked=false;lookup();});$('density').addEventListener('input',lookup);$('ack').addEventListener('input',lookup);
 new MutationObserver(()=>{if(!live())reset();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',reset);
})();
