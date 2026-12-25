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
   if(id!==epoch||!live())return;data=d;status('公開用 GOMO 329件（4,559対）・IMO 4件・支給原表単位換算14方向 読込済み');drawUnit();search();
  }catch(e){if(id===epoch&&live()){$('retry').hidden=false;status('規格を読み込めませんでした。再取得してください。 '+e.message);}}
  finally{if(id===epoch)ctrl=null;}
 }
 function drawUnit(){
  const out=$('unit');out.replaceChildren();if(!data||!live())return;const d=data.unit;
  const units={'lb':'ポンド（lb）','kg':'キログラム（kg）','US gal':'米ガロン（US gal）','Imp gal':'英ガロン（Imp gal）','L':'リットル（L）','bbl':'石油バレル（bbl）'};
  const dim=u=>['lb','kg'].includes(u)?'mass':'volume';
  const allowed=['lb → kg','US gal → L','Imp gal → L','bbl → US gal','bbl → L'];
  if(d.rows.length!==5||new Set(d.rows.map(x=>x[0])).size!==5||!d.rows.every(x=>allowed.includes(x[0])))throw Error('単位換算の出典形式不一致');
  // Additional directions independently read from the very same supplied Table 1, printed page 4.
  // Keep the prior five pinned source values; use printed direct values, never rounded reciprocals.
  const extra=[['kg → lb','2.20462'],['US gal → Imp gal','0.832674'],['US gal → bbl','0.0238095'],['bbl → Imp gal','34.9723'],['Imp gal → US gal','1.20095'],['Imp gal → bbl','0.0285941'],['L → Imp gal','0.219969'],['L → US gal','0.264172'],['L → bbl','0.00628981']];
  const entries=[...d.rows,...extra],direct=new Map(entries);
  if(direct.size!==14)throw Error('換算方向の照合不一致');
  const form=make('div',''),result=make('section','');result.id='public-unit-result';result.setAttribute('aria-live','polite');
  const ctl=(tag,id,label)=>{const e=make(tag,'');e.id='public-unit-'+id;const l=make('label',label);l.append(e);form.append(l);return e;};
  const qty=ctl('input','qty','数量');qty.type='text';qty.inputMode='decimal';qty.maxLength=24;qty.placeholder='例：100';
  const from=ctl('select','from','元単位'),to=ctl('select','to','換算先');
  const fill=(c,keys)=>{const op=make('option','選択してください');op.value='';c.replaceChildren(op);for(const k of keys){const o=make('option',units[k]);o.value=k;c.append(o);}};
  fill(from,Object.keys(units));fill(to,[]);
  const key=(a,b)=>a+' → '+b;
  const fraction=s=>{const [i,f='']=s.split('.');return [BigInt(i+f),10n**BigInt(f.length)];};
  // Exact decimal arithmetic before final display. Half-up; no invented source factors.
  function display(n,d){if(n===0n)return '0';let exp=0,A=n,B=d;while(A<B){A*=10n;exp--;}while(A>=B*10n){B*=10n;exp++;}let places=5-exp,N=n,D=d;if(places>=0)N*=10n**BigInt(places);else D*=10n**BigInt(-places);let q=N/D;if((N%D)*2n>=D)q++;let text=q.toString();if(places<0)return text+'0'.repeat(-places);if(places===0)return text;text=text.padStart(places+1,'0');return (text.slice(0,-places)+'.'+text.slice(-places)).replace(/0+$/,'').replace(/\.$/,'');}
  function calculate(){result.replaceChildren();const a=from.value,b=to.value,raw=qty.value.normalize('NFKC').trim();if(!a||!b||!raw)return;
   if(!Object.hasOwn(units,a)||!Object.hasOwn(units,b)||a===b||dim(a)!==dim(b)){result.append(make('p','同じ種類の異なる単位を選択してください。'));return;}
   if(!/^(?:\d{1,12}(?:\.\d{1,9})?|\.\d{1,9})$/.test(raw)){result.append(make('p','0以上の数値を入力してください。小数9桁、整数12桁まで。'));return;}
   const coeff=direct.get(key(a,b));if(!coeff){result.append(make('p','支給原表に対応する直接換算係数がありません。'));return;}
   const [n,den]=fraction(coeff),[v,w]=fraction(raw.startsWith('.')?'0'+raw:raw);
   const title=make('h3',display(v*n,w*den)+' '+units[b]);result.append(title);
   result.append(make('p','原表係数：'+coeff+' ｜ '+key(a,b)+(a==='bbl'&&b==='US gal'?'（原表脚注：定義上の完全一致）':'')),make('p','出典：本人支給 '+d.source+'（1982刊）'),make('small','表示は最大6有効数字・四捨五入（入力値の測定精度を保証しません）。体積は同温度での換算のみ。'));
  }
  from.addEventListener('change',()=>{fill(to,Object.keys(units).filter(u=>u!==from.value&&from.value&&dim(u)===dim(from.value)));calculate();});
  to.addEventListener('change',calculate);qty.addEventListener('input',calculate);
  form.className='grid';out.append(form,result);
  const reference=make('details','');reference.append(make('summary','支給原表の14方向換算係数'));const dl=document.createElement('dl');for(const [label,val] of entries)dl.append(make('dt',label),make('dd',val));reference.append(dl,make('p','出典：'+d.source));out.append(reference,make('small','質量と体積の異次元換算や密度補正は行いません。個人用原表がある場合はそちらを優先してください。'));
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

