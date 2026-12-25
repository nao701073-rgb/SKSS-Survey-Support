'use strict';
// Confirmed public reference subset; local private vault is never written.
(()=>{
 const $=id=>document.getElementById('public-ref-'+id),desk=document.getElementById('desk');if(!$('box')||!desk)return;
 const live=()=>!desk.hidden&&typeof key!=='undefined'&&!!key;
 let data=null,epoch=0,ctrl=null;
 function status(t){$('status').textContent=t;const h=document.getElementById('public-ref-home-status');if(h)h.textContent=t;}
 function clear(){$('retry').hidden=true;epoch++;ctrl?.abort();ctrl=null;data=null;$('search').value='';$('kind').value='all';$('results').replaceChildren();$('unit').replaceChildren();status('公開用規格・支給原表を準備します。');}
 const make=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;return e;};
 async function load(){
  if(!live()||data||ctrl)return;const id=++epoch;ctrl=new AbortController();$('retry').hidden=true;
  status('公開用規格を読み込んでいます。');
  try{const zipped=typeof DecompressionStream==='function',opt={credentials:'same-origin',cache:'no-cache',signal:ctrl.signal};
   const hash=async v=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',v))].map(x=>x.toString(16).padStart(2,'0')).join('');
   let ab;
   if(zipped){const pins=['dc2114a7f72cab050a4f140e26d1d312ea128c18cde14ecc008f36249088e13c','3038456675fdf140d49cf211e24cf9fd93fa7ec32fc83d37483a993532006ee9'];
    const parts=await Promise.all(pins.map(async (pin,i)=>{const r=await fetch('public-reference-v86.p0'+(i+1)+'.bin',opt);if(!r.ok)throw Error('通信エラー');const a=await r.arrayBuffer();if(a.byteLength!==164449||await hash(a)!==pin)throw Error('分割SHA不一致');return new Uint8Array(a);}));
    const both=new Uint8Array(328898);both.set(parts[0],0);both.set(parts[1],164449);
    if(await hash(both)!=='e1170d49ff3c2ed0f014c71522cde00660854a85f226801a6a70333de5df0fd7')throw Error('圧縮SHA不一致');ab=await new Response(new Blob([both]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   }else{const r=await fetch('public-reference-v86.json',opt);if(!r.ok)throw Error('圧縮形式非対応。最新版ブラウザーまたは個人用パックをご利用ください。');ab=await r.arrayBuffer();}
   if(ab.byteLength!==1027274||await hash(ab)!=='77b0b328f0f24a97ef26c08f5d7c5d34ec64e2e968aa612f8faa76d29833f493')throw Error('公開資料SHA不一致');
   const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(ab));if(d.format!=='skss-public-reference-v1'||d.sourceEdition!=='v86-derived'||d.gomoPairs!==4559||d.rows?.length!==333||d.unit?.rows?.length!==5)throw Error('資料構成不一致');
   let g=0,i=0,lines=0;for(const row of d.rows){if(row.length!==6||!['GOMO','IMO'].includes(row[0])||!row.every(t=>typeof t==='string'&&t.trim()))throw Error('資料行構成不一致');const en=row[4].split(/\r?\n/).filter(t=>t.trim()).length,ja=row[5].split(/\r?\n/).filter(t=>t.trim()).length;if(en!==ja)throw Error('対訳行不一致');if(row[0]==='GOMO'){g++;lines+=en;}else i++;}
   if(g!==329||i!==4||lines!==4559||!d.unit.rows.every(r=>r.length===2&&typeof r[0]==='string'&&/^\d+(?:\.\d+)?$/.test(r[1])))throw Error('件数不一致');
   if(id!==epoch||!live())return;data=d;status('公開用 GOMO 329件（4,559対）・IMO 4件・支給原表単位換算5項目 読込済み');drawUnit();search();
  }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('規格を読み込めませんでした。再取得してください。 '+e.message);}}
  finally{if(id===epoch)ctrl=null;}
 }
 function drawUnit(){
  const out=$('unit');out.replaceChildren();if(!data||!live())return;const d=data.unit;out.append(make('h3','支給原表の公開用参照値（登録不要）'));
  const dl=document.createElement('dl');for(const [label,val] of d.rows)dl.append(make('dt',label),make('dd',val));out.append(dl,make('p','出典：'+d.source),make('small','体積の換算係数は同じ温度での換算に限ります。個人用原表を登録済みの場合はそちらを優先して確認してください。'));
 }
 function search(){
  const out=$('results');out.replaceChildren();if(!data||!live())return;const q=$('search').value.normalize('NFKC').trim().toLowerCase(),kind=$('kind').value;
  if(kind==='all'&&!q){out.append(make('p','規格区分を選択するか、キーワード・章節番号を入力してください。'));return;}
  const terms=q.split(/\s+/).filter(Boolean),hits=data.rows.filter(r=>(kind==='all'||r[0]===kind)&&terms.every(t=>r.join(' ').normalize('NFKC').toLowerCase().includes(t)));
  out.append(make('p',hits.length+'件'+(hits.length>40?'（先頭40件）':'')));
  for(const [f,title,loc,source,en,ja] of hits.slice(0,40)){
   const node=make('details','');node.append(make('summary',title),make('p','原典所在：'+loc+' ／ '+source));
   const open=make('button','原文・参考仮訳を別ウィンドウで開く');open.type='button';
   // Existing reader preserves original/translation presentation and safe text rendering.
   referenceReaderButton(node,title,parent=>{parent.append(make('p','公開用原典照合抜粋。原典の版・適用確認が必要です。'),make('p','原典所在：'+loc+' ／ '+source));drawReferenceParallel(parent,[title,loc,en,ja]);});
   out.append(node);
  }
 }
 $('retry').addEventListener('click',()=>void load());$('search').addEventListener('input',search);$('kind').addEventListener('change',search);
 new MutationObserver(()=>{if(live())void load();else clear();}).observe(desk,{attributes:true,attributeFilter:['hidden']});window.addEventListener('pagehide',clear);clear();if(live())void load();
})();

