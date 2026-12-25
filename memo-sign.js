(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const preview = byId('preview'), desk = byId('desk'), work = byId('work');
  const controls = document.createElement('div');
  controls.className = 'hint';
  controls.hidden = true;
  controls.innerHTML = `
    <details><summary>現場メモにサインを入れる</summary>
    <p>枠内に指やマウスで署名するか、サインだけの画像を選んでください。ロック・再読み込みで消去します。案件には保存しません。</p>
    <canvas width="1200" height="360" aria-label="手書きサイン欄"></canvas>
    <label>画像を読み込む（PNG・JPEG）<input type="file" accept="image/png,image/jpeg"></label>
    <button type="button">サインを消去</button>
    <span role="status"></span></details>
    <label hidden><input type="checkbox"> このメモにサインを印刷する</label>`;
  preview.before(controls);
  const pad = controls.querySelector('canvas'), ctx = pad.getContext('2d');
  pad.style.cssText = 'display:block;width:100%;max-width:480px;height:auto;background:white;outline:1px solid #789;touch-action:none';
  const file = controls.querySelector('[type=file]'), use = controls.querySelector('[type=checkbox]');
  use.style.cssText = 'display:inline-block;width:auto;margin-right:6px';
  const status = controls.querySelector('[role=status]');
  const signature = document.createElement('div');
  signature.style.cssText = 'width:45mm;max-width:100%;margin:8mm 0 0 auto;text-align:center;break-inside:avoid;white-space:normal;color:black;font:11pt Georgia,serif';
  const copy = pad.cloneNode(false);
  copy.style.cssText = 'display:block;width:100%;height:auto;border-bottom:1px solid black';
  signature.append(copy, 'S.K. Surveyor');
  let ink = false, pointer = null, revision = 0;
  function active() {
    return !desk.hidden && !work.hidden && !preview.hidden &&
      byId('work-title').textContent.startsWith('現場メモ') &&
      preview.firstChild?.nodeType === Node.TEXT_NODE && preview.firstChild.data.startsWith('現場メモ');
  }
  function render() {
    use.parentElement.hidden = !ink;
    if (!ink || !use.checked || !active()) { signature.remove(); return; }
    const out = copy.getContext('2d');
    out.clearRect(0,0,copy.width,copy.height);
    out.drawImage(pad,0,0);
    if (signature.parentNode !== preview) preview.append(signature);
  }
  function clear() {
    revision++;
    pointer = null;
    ctx.clearRect(0,0,pad.width,pad.height);
    ink = use.checked = false;
    file.value = status.textContent = '';
    copy.width = pad.width;
    render();
  }
  controls.querySelector('button').onclick = clear;
  use.onchange = render;
  function point(e) {
    const r = pad.getBoundingClientRect();
    return [(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height];
  }
  pad.onpointerdown = e => {
    if (pointer !== null || e.button !== 0) return;
    revision++;
    status.textContent = '';
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    ctx.beginPath();
    ctx.moveTo(...point(e));
    ctx.lineWidth = 6;
    ctx.lineCap = ctx.lineJoin = 'round';
  };
  pad.onpointermove = e => {
    if (pointer !== e.pointerId) return;
    ctx.lineTo(...point(e));
    ctx.stroke();
    ink = use.checked = true;
    render();
  };
  pad.onlostpointercapture = e => { if (pointer === e.pointerId) pointer = null; };
  file.onchange = async () => {
    const f = file.files[0];
    if (!f) return;
    clear();
    const version = revision;
    try {
      if (!['image/png','image/jpeg'].includes(f.type) || f.size > 10000000) throw Error();
      const reader = new FileReader();
      const img = new Image();
      img.src = await new Promise((resolve,reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(f);
      });
      await img.decode();
      if (version !== revision || !active()) return;
      const k = Math.min(pad.width/img.width,pad.height/img.height);
      ctx.drawImage(img,(pad.width-img.width*k)/2,(pad.height-img.height*k)/2,img.width*k,img.height*k);
      ink = use.checked = true;
      render();
    } catch {
      if (version === revision) status.textContent = '10MB以下のPNGまたはJPEGを選んでください。';
    }
  };
  const observer = new MutationObserver(records => {
    if (records.every(r => r.type === 'childList' && [...r.addedNodes,...r.removedNodes].every(n => n === signature))) return;
    if (desk.hidden || records.some(r => r.target === desk)) clear();
    revision++;
    pointer = null;
    use.checked = false;
    controls.hidden = !active();
    controls.querySelector('details').open = false;
    render();
  });
  for (const el of [desk,work,preview]) observer.observe(el,{attributes:true,attributeFilter:['hidden'],childList:el===preview});
  window.addEventListener('pagehide',clear);
})();
