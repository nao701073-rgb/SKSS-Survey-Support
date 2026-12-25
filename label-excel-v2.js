'use strict';
globalThis.SkssLabelExcel=(()=>{
 const pin='6d34b85e6980692bc2c2e7500e09e86f3c420474c66600f30b63f73df7ff1329';
 const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const crcTable=Uint32Array.from({length:256},(_,i)=>{let v=i;for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);return v>>>0;});
 const crc=a=>{let n=0xffffffff;for(const b of a)n=(n>>>8)^crcTable[(n^b)&255];return (n^0xffffffff)>>>0;};
 function zip(entries){
  const data=[],dir=[];let offset=0,dsize=0;
  for(const [name,body] of entries){
   const n=te.encode(name),sum=crc(body),h=new Uint8Array(30),c=new Uint8Array(46);
   const v=new DataView(h.buffer),w=new DataView(c.buffer);
   const u=(x,o,n)=>x.setUint16(o,n,true),i=(x,o,n)=>x.setUint32(o,n,true);
   i(v,0,0x04034b50);u(v,4,20);u(v,6,0x800);u(v,12,33);i(v,14,sum);i(v,18,body.length);i(v,22,body.length);u(v,26,n.length);
   i(w,0,0x02014b50);u(w,4,20);u(w,6,20);u(w,8,0x800);u(w,14,33);i(w,16,sum);i(w,20,body.length);i(w,24,body.length);u(w,28,n.length);i(w,42,offset);
   data.push(h,n,body);dir.push(c,n);offset+=h.length+n.length+body.length;dsize+=c.length+n.length;
  }
  const f=new Uint8Array(22),v=new DataView(f.buffer);
  v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,dsize,true);v.setUint32(16,offset,true);
  return new Blob([...data,...dir,f],{type:'application/zip'});
 }
 const esc=s=>s.replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&apos;",'"':"&quot;"}[c]));


 async function parse(file){
  if(!file||file.size>500000)throw Error('指定の新しいサンプルラベル原本形式パックを選択してください。');
  const ab=await file.arrayBuffer();
  const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(['7efb199754fea79e6b6d348ce7bae38bf8439668e459b228c1c535cc11d3fb96','6ade5be8f8a98b0c8e05dd9b0a8c928b0ab808352605dc8521ddb45088239d00'].includes(sha))throw Error('旧版の原本パックです。最新版のVer.2.0準拠パックを選択してください。');
  if(sha!==pin)throw Error('確認済みの原本形式パックと一致しません。新版のVer.2.0準拠パックを選択してください。');
  const pack=JSON.parse(td.decode(ab));if(pack.format!=='skss-label-template-v2')throw Error('新版の原本形式パックを選択してください。');
  return pack;
 }
 const publicVerified=new WeakSet();
 async function parsePublic(file){
  if(!file||file.size!==355659)throw Error('公開用ラベル確認版のサイズ不一致');
  const ab=await file.arrayBuffer(),sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',ab))].map(n=>n.toString(16).padStart(2,'0')).join('');
  if(sha!=='ad1db9192859ab523640400d54f6713cc8c0f6703c07e37125dac926cd6ace73')throw Error('公開用ラベル確認版のSHA不一致');
  const pack=JSON.parse(td.decode(ab));if(pack.format!=='skss-label-public-derived-v1'||Object.keys(pack.forms).sort().join(',')!=='10,5')throw Error('公開用ラベル確認版の形式不一致');publicVerified.add(pack);return pack;
 }
 function parts(pack,d){
  const mode=String(d.copies),f=pack?.forms?.[mode];
  if((pack?.format!=='skss-label-template-v2'&&!publicVerified.has(pack))||!f||!['5','10'].includes(mode))throw Error('正式ラベル5枚か通常ラベル10枚を選択してください。');
  const kind=String(d.labelKind??'').trim();
  const type=String(d.labelVesselType??'').toUpperCase().trim(),label=['VESSEL','COASTER','BARGE'].includes(type)?type:'VESSEL';
  let vessel=String(d.labelVessel??'').trim(),prefix=String(d.labelPrefix??'').trim().toUpperCase();
  if(prefix&&!['M/T','M/V','M/S','C/T'].includes(prefix))throw Error('船名接頭辞を選択してください。');
  if(prefix&&vessel&&!/^(M\/T|M\/V|M\/S|C\/T)(?:\s|$)/i.test(vessel))vessel=mode==='5'?prefix+" '"+vessel+"'":prefix+" '' "+vessel+" ''";
  let date=String(d.sampleOn??'').trim();const m=date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(m){const t=new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));if(t.getUTCFullYear()===+m[1]&&t.getUTCMonth()===+m[2]-1&&t.getUTCDate()===+m[3])date=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'}).format(t);}
  const sampleType=String(d.labelSampleType??'').trim(),sampleNo=String(d.sampledFrom??'').trim(),sample=sampleType&&sampleNo.toLowerCase().startsWith(sampleType.toLowerCase())?sampleNo:[sampleType,sampleNo].filter(Boolean).join(' ');
  const data={KIND:kind,DESCRIPTION:d.description,VESSEL:vessel,VESSELLABEL:mode==='5'?'Name of '+label[0]+label.slice(1).toLowerCase():label,SAMPLEDFROM:sample,AT:d.sampleAt,ON:date,BY:d.sampleBy,APPLICANT:d.applicant,PORTROUTE:d.labelPortRoute};
  for(const k of Object.keys(data)){const v=String(data[k]??'').trim();if(/[\u0000-\u001f\u007f]/.test(v))throw Error('ラベル入力に改行・制御文字を入れないでください。');
   if([...v].length>60)throw Error(k+'：原本欄に収まるよう短く入力してください。');
   data[k]=esc(k==='KIND'&&mode==='10'&&!v?' ':v);
  }
  return {f,mode,entries:Object.fromEntries(Object.entries(f.entries).map(([n,b])=>[n,n==='xl/worksheets/sheet1.xml'?te.encode(td.decode(bytes(b)).replace(/__SKSSLABEL_([A-Z]+)__/g,(_,k)=>data[k]??'')):bytes(b)]))};
 }
 function generate(pack,d){return new Blob([zip(Object.entries(parts(pack,d).entries))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});}
 // Render the exact same generated OOXML cells, styles, and original logo anchors.
 // Browser font metrics and printer drivers may differ from Excel.
 function preview(pack,d){
  const {f,entries,mode}=parts(pack,d),N='http://www.w3.org/2000/svg';
  const xml=n=>new DOMParser().parseFromString(td.decode(entries[n]),'application/xml');
  const all=(x,n)=>Array.from(x?.getElementsByTagNameNS('*',n)||[]);
  const direct=(x,n)=>Array.from(x?.children||[]).find(a=>a.localName===n);
  const attr=(x,k,def='')=>x?.getAttribute(k)??def;
  const num=(x,k,def=0)=>Number(attr(x,k,String(def)))||0;
  const add=(parent,tag,attrs={})=>{const x=document.createElementNS(N,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));parent.append(x);return x};
  const addr=s=>{const m=s.match(/^([A-Z]+)(\d+)$/);return [Array.from(m[1]).reduce((n,x)=>n*26+x.charCodeAt(0)-64,0),Number(m[2])];};
  const root=xml('xl/worksheets/sheet1.xml').documentElement,st=xml('xl/styles.xml').documentElement;
  const [lo,hi]=f.area.split(':').map(addr),[c0,r0]=lo,[c1,r1]=hi;
  const coldefs=all(root,'col'),rowdefs=Object.fromEntries(all(root,'row').map(x=>[num(x,'r'),x]));
  const cw=c=>{const x=coldefs.find(q=>num(q,'min')<=c&&num(q,'max')>=c);if(attr(x,'hidden')==='1')return 0;const w=num(x,'width',8.43);return w>=1?Math.floor(w*7+.5)+5:Math.floor(w*12+.5);};
  const rh=r=>attr(rowdefs[r],'hidden')==='1'?0:num(rowdefs[r],'ht',13.5)*4/3;
  const xs={[c0]:0},ys={[r0]:0};for(let c=c0;c<=c1;c++)xs[c+1]=xs[c]+cw(c);for(let r=r0;r<=r1;r++)ys[r+1]=ys[r]+rh(r);
  const pw=210/25.4*96,ph=297/25.4*96,W=xs[c1+1],H=ys[r1+1],m=direct(root,'pageMargins'),left=num(m,'left')*96,top=num(m,'top')*96,right=num(m,'right')*96,bottom=num(m,'bottom')*96;
  const scaleX=Math.min(1,(pw-left-right)/W),scaleY=Math.min(1,(ph-top-bottom)/H);
  const svg=document.createElementNS(N,'svg');svg.setAttribute('viewBox','0 0 '+pw+' '+ph);svg.setAttribute('width','100%');svg.setAttribute('role','img');svg.setAttribute('aria-label',mode==='5'?'正式ラベル5枚 原本セル準拠プレビュー':'通常ラベル10枚 原本セル準拠プレビュー');svg.classList.add('skss-original-label-proof');
  add(svg,'rect',{x:0,y:0,width:pw,height:ph,fill:'white'});
  const g=add(svg,'g',{transform:'translate('+left+' '+top+') scale('+scaleX+' '+scaleY+')'});
  const xfs=Array.from(direct(st,'cellXfs').children),fonts=Array.from(direct(st,'fonts').children),borders=Array.from(direct(st,'borders').children),fills=Array.from(direct(st,'fills').children);
  const key=(c,r)=>c+','+r, map=new Map(),merges=new Map(),covered=new Set();
  for(const x of all(root,'c')){const [c,r]=addr(attr(x,'r'));map.set(key(c,r),x);}
  for(const x of all(root,'mergeCell')){const [a,b]=attr(x,'ref').split(':').map(addr);merges.set(key(...a),b);for(let c=a[0];c<=b[0];c++)for(let r=a[1];r<=b[1];r++)if(key(c,r)!==key(...a))covered.add(key(c,r));}
  const rgb=(x,def='#111')=>{const v=attr(x,'rgb');return /^[0-9A-F]{6,8}$/i.test(v)?'#'+v.slice(-6):def;};
  const style=x=>xfs[num(x,'s')]||xfs[0],value=x=>all(x,'t').map(v=>v.textContent).join('');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  for(const [k,cell] of map){const [c,r]=k.split(',').map(Number);if(c<c0||c>c1||r<r0||r>r1)continue;
   const x=xs[c],y=ys[r],w=cw(c),h=rh(r),xf=style(cell),b=borders[num(xf,'borderId')],fi=fills[num(xf,'fillId')],pat=direct(fi,'patternFill');
   if(attr(pat,'patternType')==='solid')add(g,'rect',{x,y,width:w,height:h,fill:rgb(direct(pat,'fgColor'),'white')});
   for(const [side,x1,y1,x2,y2] of [['left',x,y,x,y+h],['right',x+w,y,x+w,y+h],['top',x,y,x+w,y],['bottom',x,y+h,x+w,y+h]]){
    const z=direct(b,side),t=attr(z,'style');if(!t)continue;const sw=['medium','thick','double'].includes(t)?1.6:.7;
    const at={x1,y1,x2,y2,stroke:rgb(direct(z,'color')),'stroke-width':sw};if(/dash|dot/i.test(t))at['stroke-dasharray']=/dot/i.test(t)?'1 2':'4 2';add(g,'line',at);
   }
  }
  for(const [k,cell] of map){const [c,r]=k.split(',').map(Number);if(c<c0||c>c1||r<r0||r>r1||covered.has(k))continue;
   let v=value(cell);if(!v)continue;const xf=style(cell),font=fonts[num(xf,'fontId')],a=direct(xf,'alignment'),align=attr(a,'horizontal','left'),vert=attr(a,'vertical','bottom'),merge=merges.get(k)||[c,r];let endc=merge[0];const endr=merge[1];const fmt=num(xf,'numFmtId');const fmtDef=all(st,'numFmt').find(n=>num(n,'numFmtId')===fmt);
   if(attr(fmtDef,'formatCode').includes('SAMPLE'))v=v.trim()+(v.trim()?' ':'')+'SAMPLE';
   if(!merges.has(k)&&['left','general'].includes(align)&&attr(a,'shrinkToFit')!=='1')while(endc<c1){const next=key(endc+1,r),nc=map.get(next);if(!nc||covered.has(next)||merges.has(next)||value(nc)||num(style(nc),'borderId')!==num(xf,'borderId'))break;endc++;}
   const w=xs[Math.min(endc,c1)+1]-xs[c],h=ys[Math.min(endr,r1)+1]-ys[r],family=attr(direct(font,'name'),'val','Arial'),size0=num(direct(font,'sz'),'val',11)*4/3,bold=!!direct(font,'b'),italic=!!direct(font,'i');let size=size0;
   if(ctx){ctx.font=(italic?'italic ':'')+(bold?'bold ':'')+size+'px "'+family+'"';const measure=ctx.measureText(v).width;if(measure>w-3&&measure>0)size=Math.max(4,size*(w-3)/measure);}
   const centered=['center','centerContinuous'].includes(align),rightAligned=align==='right',x=xs[c]+(centered?w/2:rightAligned?w-1:1),y=ys[r]+(vert==='center'?h/2+size*.34:vert==='top'?size:h-2);
   const node=add(g,'text',{x,y,'font-family':family+', Arial, sans-serif','font-size':size,'font-weight':bold?'bold':'normal','font-style':italic?'italic':'normal','text-anchor':centered?'middle':rightAligned?'end':'start',fill:rgb(direct(font,'color'))});node.textContent=v;
  }
  const rel=xml('xl/drawings/_rels/drawing1.xml.rels'),relmap=Object.fromEntries(all(rel,'Relationship').map(x=>[attr(x,'Id'),attr(x,'Target').replace(/^\.\.\//,'xl/')]));
  const draw=xml('xl/drawings/drawing1.xml');
  const coords=x=>{const n=t=>Number(direct(x,t).textContent);return [xs[n('col')+1]+n('colOff')/9525,ys[n('row')+1]+n('rowOff')/9525];};
  for(const an of all(draw,'twoCellAnchor')){const [x,y]=coords(direct(an,'from')),[xx,yy]=coords(direct(an,'to')),id=all(an,'blip')[0]?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','embed'),path=relmap[id],b=f.entries[path];if(b)add(g,'image',{x,y,width:xx-x,height:yy-y,href:'data:image/png;base64,'+b,preserveAspectRatio:'none'});}
  const footer=direct(direct(root,'headerFooter'),'oddFooter')?.textContent?.replace(/&[LCR]/g,'').trim();if(footer==='B-1-2'){const foot=add(svg,'text',{x:pw-right,y:ph-num(m,'footer',0)*96-3,'font-size':12,'font-family':'Arial, sans-serif','text-anchor':'end',fill:'#111'});foot.textContent=footer;}
  return svg;
 }
 return Object.freeze({parse,parsePublic,generate,preview});
})();
