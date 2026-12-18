'use strict';
function estimate(f){
 const nonempty = x => typeof x === 'string' && x.trim().length > 0;
 if(f.scope !== 'single' || f.verified !== true || !nonempty(f.source)) throw Error('単一事故・円建てで、適用条件・計算方法・出典が確認済みの場合だけ試算できます。');
 const parse = (v,label) => {
  if(typeof v !== 'string' || !/^\d{1,15}$/.test(v)) throw Error(label+'は0以上・15桁以内の整数（円）を入力してください。');
  return BigInt(v);
 };
 if(!['deduct-first','cap-first'].includes(f.rule)) throw Error('契約で確認した免責と限度額の適用順を選択してください。');
 const loss=parse(f.loss,'てん補対象損害額'), deduct=parse(f.deduct,'免責金額'), cap=parse(f.cap,'適用限度額');
 const min=(a,b)=>a<b?a:b, zero=a=>a<0n?0n:a;
 const step1=f.rule==='deduct-first'?zero(loss-deduct):min(loss,cap);
 return {step1, result:f.rule==='deduct-first'?min(step1,cap):zero(step1-deduct)};
}
if(typeof module !== 'undefined') module.exports={estimate};
if(typeof document !== 'undefined'){
 const form=document.getElementById('insurance-estimate-form'), out=form.querySelector('output');
 const paint=(s)=>{out.textContent=s;};
 form.addEventListener('input',()=>paint(''));
 form.addEventListener('reset',()=>paint(''));
 form.addEventListener('submit',e=>{
  e.preventDefault();
  if(document.getElementById('insurance').hidden||document.getElementById('desk').hidden)return;
  const fd=new FormData(form), f=Object.fromEntries(fd);
  f.verified=fd.has('verified');
  try{
   const r=estimate(f), yen=n=>n.toLocaleString('ja-JP')+'円';
   const calc=f.rule==='deduct-first' ? '免責控除後 → 限度額を適用' : '限度額適用後 → 免責を控除';
   paint('参考試算：'+yen(r.result)+'\n'+calc+'（途中額：'+yen(r.step1)+'）\n根拠：'+f.source.trim());
  }catch(err){paint('試算できません：'+err.message);}
 });
}

