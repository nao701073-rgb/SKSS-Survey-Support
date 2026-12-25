'use strict';
// New-device guide and shortcuts to existing functions. No new data, values or auth.
(()=>{
 const $=id=>document.getElementById(id);
 for(const button of document.querySelectorAll('[data-start-target]'))button.addEventListener('click',()=>{
  if(typeof current==='undefined')return;
  const target=button.dataset.startTarget;
  if(target==='request-pdf'&&current==='cases'){
   const field=$(target);if(field){field.scrollIntoView({block:'center'});field.focus({preventScroll:true});}
  }else if(target==='gomo-public-guide'&&current==='refs'){
   setReferenceWork('marine');const node=$(target);if(node){node.open=true;node.scrollIntoView({block:'start'});node.querySelector('summary')?.focus({preventScroll:true});}
  }
 });
 const link=$('public-start-personal');if(link&&typeof sharedGuest!=='undefined')link.hidden=!sharedGuest;
})();

