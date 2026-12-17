'use strict';
(() => {
 const input=document.getElementById('tank-file'),open=document.getElementById('tank-open'),notice=document.getElementById('tank-file-status');
 let uri='',start=0;
 function clear(){++start;if(uri)URL.revokeObjectURL(uri);uri='';open.hidden=true;open.removeAttribute('href');input.value='';notice.textContent='';}
 input.addEventListener('change', async()=>{
  const f=input.files[0];clear();const generation=start;if(!f)return;
  try{
   if(f.size<5||f.size>150*1024*1024||!f.name.toLowerCase().endsWith('.pdf')||await f.slice(0,5).text()!=='%PDF-')throw Error();
   if(generation!==start||document.getElementById('desk').hidden)return;
   uri=URL.createObjectURL(new Blob([f],{type:'application/pdf'}));
   open.href=uri;open.hidden=false;notice.textContent='選んだPDFをこの端末で開けます。SKSSには保存・送信しません。';
  }catch{if(generation===start)notice.textContent='PDFを開けませんでした。PDF（150 MB以下）を選んでください。';}
 });
 document.getElementById('lock').addEventListener('click',()=>{if(document.getElementById('desk').hidden)clear();});
 window.addEventListener('storage',()=>{if(document.getElementById('desk').hidden)clear();});
 window.addEventListener('pagehide',clear);
})();
