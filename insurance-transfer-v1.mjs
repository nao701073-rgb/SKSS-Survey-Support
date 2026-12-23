const enc=new TextEncoder();
export const LIMITS=Object.freeze({file:20*1024*1024,total:90*1024*1024,count:32,candidates:100,quote:4000,quotesTotal:40000});
const kinds=new Set(['request','inspection','estimate','invoice','packing','photo','scan','statement','other']),roles=new Set(['original','reference']);
const supported=new Set(['pdf','docx','xlsx','csv','txt','png','jpg','jpeg','webp']);
export const validCase=v=>/^[A-Za-z0-9_-]{3,80}$/.test(v);
const hex=a=>[...new Uint8Array(a)].map(b=>b.toString(16).padStart(2,'0')).join('');
export async function sha256(bytes){return hex(await crypto.subtle.digest('SHA-256',bytes));}
const checkName=name=>typeof name==='string'&&name.length>0&&name.length<=240&&!/[\\/:*?"<>|\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name)&&!/[. ]$/.test(name)&&name!=='.'&&name!=='..';
function extension(name){return name.toLowerCase().split('.').pop();}
function plausible(ext,b){
 if(ext==='pdf')return String.fromCharCode(...b.subarray(0,5))==='%PDF-';
 if(ext==='docx'||ext==='xlsx')return b.length>=4&&b[0]===80&&b[1]===75&&b[2]===3&&b[3]===4;
 if(ext==='png')return b.length>=8&&[137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x);
 if(ext==='jpg'||ext==='jpeg')return b.length>=3&&b[0]===255&&b[1]===216&&b[2]===255;
 if(ext==='webp')return b.length>=12&&String.fromCharCode(...b.subarray(0,4))==='RIFF'&&String.fromCharCode(...b.subarray(8,12))==='WEBP';
 if(!b.length||b.includes(0))return false;try{new TextDecoder('utf-8',{fatal:true}).decode(b);return true;}catch{return false;}
}
const imageExt=new Set(['png','jpg','jpeg','webp']);
export class TransferStore {
 constructor(){this.epoch=0;this.clear();}
 clear(){++this.epoch;this.caseId='';this.docs=new Map();this.pending=false;}
 bind(caseId){
  if(!validCase(caseId))throw Error('案件番号は半角英数字・ハイフン・アンダースコアの3〜80文字です。');
  if(this.caseId&&this.caseId!==caseId)throw Error('別の案件です。新しい案件として開始し、原本を再添付してください。');
  this.caseId=caseId;
 }
 dropPhotos(){if(this.pending)throw Error('資料処理中です。');for(const [sha,d] of this.docs)if(d.kind==='photo')this.docs.delete(sha);}
 get total(){return [...this.docs.values()].reduce((n,x)=>n+x.bytes,0);}
 get size(){return this.docs.size;}
 get manifestDocs(){return [...this.docs.values()].map(({data,...x})=>({...x}));}
 async add(files,{caseId,kind='other',role='original',revision=null}={}){
  if(this.pending)throw Error('資料処理中です。完了してから追加してください。');
  this.bind(caseId);
  if(!kinds.has(kind)||!roles.has(role)||!Array.isArray(files)||!files.length)throw Error('資料区分または追加するファイルを確認してください。');
  if(revision&&(!this.docs.has(revision)||files.length!==1||this.docs.get(revision).kind!==kind||this.docs.get(revision).source_role!==role))throw Error('改訂元1件と改訂版1件を指定してください。');
  // Validate all metadata before reading any bytes; the operation is atomic.
  if(files.length>LIMITS.count||files.some(f=>!checkName(f.name)||!supported.has(extension(f.name))||!Number.isSafeInteger(f.size)||f.size<=0||f.size>LIMITS.file))throw Error('対応形式・ファイル名・1件20 MiB以内を確認してください。');
  if(kind==='photo'&&files.some(f=>!imageExt.has(extension(f.name))))throw Error('写真には画像ファイルを指定してください。');
  if(this.total+files.reduce((n,f)=>n+f.size,0)>LIMITS.total||this.size+files.length>LIMITS.count)throw Error('資料は最大32点、合計90 MiBです。');
  const run=this.epoch;this.pending=true;const additions=new Map();const ids=[];
  try{
   for(const f of files){
    const data=new Uint8Array(await f.arrayBuffer());
    if(this.epoch!==run||this.caseId!==caseId)throw Error('案件が変更されたため資料を追加しませんでした。');
    const ext=extension(f.name);
    if(data.length!==f.size||!plausible(ext,data))throw Error('ファイル形式またはサイズを確認できません。');
    const sha=await sha256(data);
    if(this.epoch!==run||this.caseId!==caseId)throw Error('案件が変更されたため資料を追加しませんでした。');
    const prev=this.docs.get(sha)||additions.get(sha);
    if(prev){
     if(revision)throw Error('原本と同一内容のため改訂版ではありません。');
     if(kind==='photo'&&prev.kind!=='photo')throw Error('同一画像が別の資料区分で登録済みです。新規案件から写真として登録してください。');
     ids.push(sha);continue;
    }
    if(revision===sha)throw Error('改訂元と同一内容です。');
    const doc={name:f.name,kind,path:'documents/'+sha+'.'+ext,sha256:sha,bytes:data.length,source_role:role,data};
    if(revision)doc.revision_of=revision;
    additions.set(sha,doc);ids.push(sha);
   }
   if(this.epoch!==run||this.caseId!==caseId)throw Error('案件が変更されたため資料を追加しませんでした。');
   for(const [sha,d] of additions)this.docs.set(sha,d);
   return ids;
  }finally{if(this.epoch===run)this.pending=false;}
 }
 async build({caseId,candidates,photos,localV3=false}){
  if(this.pending||caseId!==this.caseId||!validCase(caseId))throw Error('案件・資料追加状態を確認してください。');
  if(!this.docs.size)throw Error('この案件の原本を添付してください。');
  const run=this.epoch;
  if(!Array.isArray(candidates)||candidates.length>LIMITS.candidates||!Array.isArray(photos)||photos.length>6)throw Error('候補・写真の上限を確認してください。');
  let quoteTotal=0;
  for(const c of candidates){
   if(typeof c.quote!=='string'||!c.quote.trim()||c.quote.length>LIMITS.quote||c.review_state!=='pending_review')throw Error('原文候補の形式または上限を確認してください。');
   quoteTotal+=c.quote.length;
   if(c.doc_sha256===null){if(c.locator!==null||c.source_role!=='manual')throw Error('出典のない候補は手入力として扱います。');}
   else if(!this.docs.has(c.doc_sha256)||typeof c.locator!=='string'||!c.locator||c.source_role==='manual')throw Error('候補の原本がありません。');
  }
  if(quoteTotal>LIMITS.quotesTotal)throw Error('候補の合計文字数上限を超えました。');
  const photoSet=new Set();
  for(const p of photos){
   if(photoSet.has(p.doc_sha256)||this.docs.get(p.doc_sha256)?.kind!=='photo'||typeof p.caption!=='string'||p.caption.length>400||typeof p.caption_reviewed!=='boolean')throw Error('写真原本と説明を再確認してください。');
   photoSet.add(p.doc_sha256);
  }
  for(const d of this.docs.values())if(d.kind==='photo'&&!photoSet.has(d.sha256))throw Error('写真の説明欄を再確認してください。');
  const manifest={schema:'skss-insurance-transfer-v1',case_id:caseId,documents:this.manifestDocs,candidates,photos};
  if(localV3){
   const created=Math.floor(Date.now()/1000),expires=created+86400;
   const id=hex(crypto.getRandomValues(new Uint8Array(16)));
   // Fingerprint binds the handoff metadata and all candidates, not authentication.
   // The receiving local review independently validates bytes and NEVER imports approvals.
   const binding={schema:'skss-insurance-local-handoff-v1',id,case_id:caseId,created_unix:created,expires_unix:expires,review_state:'local_review_required'};
   manifest.handoff={...binding,payload_sha256:await sha256(enc.encode(canonical({binding,manifest})))};
  }
  const mf=enc.encode(JSON.stringify(manifest,null,2));
  if(mf.length>1024*1024)throw Error('受渡し情報の上限を超えました。');
  const entries=[['manifest.json',mf]];
  for(const d of this.docs.values()){
   if(this.epoch!==run||caseId!==this.caseId)throw Error('案件が変更されたため保存しませんでした。');
   if(d.bytes!==d.data.length||await sha256(d.data)!==d.sha256)throw Error('原本SHA256を確認できません。');
   entries.push([d.path,d.data]);
  }
  if(this.epoch!==run||caseId!==this.caseId)throw Error('案件が変更されたため保存しませんでした。');
  const blob=zip(entries);
  if(localV3&&blob.size>20*1024*1024)throw Error('PC v3用ZIPは20 MiB以内です。資料を分ける場合は同一案件の必要原本を再選択し、改訂関係を保持してください。');
  return blob;
 }
}
function canonical(v){
 if(v===null||typeof v!=='object')return JSON.stringify(v);
 if(Array.isArray(v))return '['+v.map(canonical).join(',')+']';
 return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
}
const crcTable=Uint32Array.from({length:256},(_,i)=>{let v=i;for(let j=0;j<8;j++)v=(v>>>1)^((v&1)?0xedb88320:0);return v>>>0;});
function crc(a){let n=0xffffffff;for(const b of a)n=(n>>>8)^crcTable[(n^b)&255];return (n^0xffffffff)>>>0;}
function zip(entries){
 const data=[],dir=[];let offset=0,dsize=0;
 for(const [name,body] of entries){
  const n=enc.encode(name),sum=crc(body),h=new Uint8Array(30),c=new Uint8Array(46),v=new DataView(h.buffer),w=new DataView(c.buffer);
  const u=(x,o,n)=>x.setUint16(o,n,true),i=(x,o,n)=>x.setUint32(o,n,true);
  i(v,0,0x04034b50);u(v,4,20);u(v,6,0x800);u(v,12,33);i(v,14,sum);i(v,18,body.length);i(v,22,body.length);u(v,26,n.length);
  i(w,0,0x02014b50);u(w,4,20);u(w,6,20);u(w,8,0x800);u(w,14,33);i(w,16,sum);i(w,20,body.length);i(w,24,body.length);u(w,28,n.length);i(w,42,offset);
  data.push(h,n,body);dir.push(c,n);offset+=h.length+n.length+body.length;dsize+=c.length+n.length;
 }
 const f=new Uint8Array(22),v=new DataView(f.buffer);
 v.setUint32(0,0x06054b50,true);v.setUint16(8,entries.length,true);v.setUint16(10,entries.length,true);v.setUint32(12,dsize,true);v.setUint32(16,offset,true);
 return new Blob([...data,...dir,f],{type:'application/zip'});
}
