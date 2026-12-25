const input = document.getElementById('request-pdf');
const form = document.getElementById('case-form');
const preview = document.getElementById('request-text');
const extracted = document.getElementById('request-pdf-text');
const append = document.getElementById('request-pdf-append');
const review = document.getElementById('request-pdf-review');
const message = document.getElementById('request-pdf-status');
const maxBytes = 20 * 1024 * 1024, maxPages = 15, maxText = 12000;
let generation = 0, currentTask;
const syncSubmit=()=>{const b=document.getElementById('case-submit');if(b)b.disabled=form.dataset.pdfTextBusy==='1'||form.dataset.ocrBusy==='1';};
function cancel() {
  ++generation;delete form.dataset.pdfTextBusy;syncSubmit();
  if (currentTask) void currentTask.destroy().catch(() => {});
  currentTask = undefined;
}
function clearExtraction() { extracted.value = ''; review.hidden = true;delete extracted.dataset.reviewOcr;document.getElementById('request-result')?.replaceChildren(); }
form.addEventListener('reset', () => { cancel(); clearExtraction(); delete preview.dataset.reviewOcr; message.textContent = ''; });
for(const id of ['cases','desk']){const section=document.getElementById(id);new MutationObserver(()=>{if(section.hidden){cancel();clearExtraction();message.textContent='';}}).observe(section,{attributes:true,attributeFilter:['hidden']});}
window.addEventListener('pagehide',()=>{cancel();clearExtraction();});
append.addEventListener('click', () => {
  if (review.hidden || !extracted.value.trim()) return;
  const combined = preview.value + (preview.value ? '\n\n' : '') + extracted.value;
  if (combined.length > maxText) {
    message.textContent = '確認欄が12,000字を超えるため追加できません。抽出結果から必要な行だけをコピーしてください。';
    return;
  }
  preview.value = combined;
  if(extracted.dataset.reviewOcr==='1')preview.dataset.reviewOcr='1';
  clearExtraction();
  message.textContent = '確認欄に追記しました。案件の入力欄は変更していません。';
  preview.focus();
});
function lines(items, viewport) {
  const rows = [];
  for (const {str, transform, width, dir} of items) {
    if (!str?.trim() || !transform || dir !== 'ltr') continue;
    const [a,b,,,x,y] = transform;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(width) || Math.abs(b) > Math.abs(a) * 0.1) continue;
    let row = rows.find(r => Math.abs(r.y - y) <= 2);
    if (!row) { row = {y, pieces: []}; rows.push(row); }
    row.pieces.push({x, width, str});
  }
  const ordered=rows.sort((a,b) => b.y-a.y); const text=ordered.map(row => {
    let right = -Infinity, s = '';
    for (const r of row.pieces.sort((a,b) => a.x-b.x)) {
      if (s && r.x-right > 1.2 && !/\s$/.test(s) && !/^\s/.test(r.str)) s += ' ';
      s += r.str;
      right = r.x+r.width;
    }
    return s.trim();
  }).join('\n');
  let region=null;if(viewport&&viewport.rotation===0){const hints=ordered.filter(row=>/^(?:Applicant|Re|Vessel(?: name)?|Cargo\s*\/\s*(?:Quantity|Quanjty|Quantty|Quantlty)|Loading at\s*\/\s*on|Discharging at\s*\/\s*on|PORT FROM|PORT TO)\b/i.test(row.pieces.map(x=>x.str).join(' ').trim()));if(hints.length>=2){const ys=hints.map(row=>viewport.convertToViewportPoint(0,row.y)[1]),xs=hints.flatMap(row=>row.pieces.flatMap(p=>[viewport.convertToViewportPoint(p.x,row.y)[0],viewport.convertToViewportPoint(p.x+p.width,row.y)[0]]));const lo=Math.max(0,Math.floor(Math.min(...ys)/viewport.height*100)-3),hi=Math.min(100,Math.ceil(Math.max(...ys)/viewport.height*100)+5),left=Math.max(0,Math.floor(Math.min(...xs)/viewport.width*100)-6),right=Math.min(100,Math.ceil(Math.max(...xs)/viewport.width*100)+15);if(hi-lo>=5&&hi-lo<=50&&right-left>=20)region={lo,hi,left,right};}}
  return {text,region};
}
document.getElementById('request-pdf-fill').addEventListener('click', () => {
  if (review.hidden || !extracted.value.trim()) return;
  // The existing intake handler is synchronous; do not alter its parsing rules.
  const previous = preview.value, previousOcr=preview.dataset.reviewOcr;
  try {
    preview.value = extracted.value;
    if(extracted.dataset.reviewOcr==='1')preview.dataset.reviewOcr='1';else delete preview.dataset.reviewOcr;
    document.getElementById('read-request').click();
  } finally {
    preview.value = previous;
    if(previousOcr==='1')preview.dataset.reviewOcr='1';else delete preview.dataset.reviewOcr;
  }
});
input.addEventListener('change', async () => {
  cancel();
  clearExtraction();
  const run = generation;
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  form.dataset.pdfTextBusy='1';syncSubmit();message.textContent = 'PDFの文字を読み取っています…';
  let task, timer, expired = false, validatedPages=0;
  try {
    if (file.size < 5 || file.size > maxBytes) throw new Error('20 MiB以下のPDFを選んでください。');
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!new TextDecoder().decode(bytes.slice(0,1024)).includes('%PDF-')) throw new Error('PDF形式のファイルを選んでください。');
    const pdfjs = await import('./vendor/pdfjs/pdf.min.mjs');
    if (run !== generation) return;
    pdfjs.GlobalWorkerOptions.workerSrc = new URL('./vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    task = currentTask = pdfjs.getDocument({data:bytes,isEvalSupported:false,useWasm:false,cMapUrl: new URL('./vendor/pdfjs/cmaps/', import.meta.url).href,cMapPacked:true,
       useWorkerFetch:false,disableFontFace:true,useSystemFonts:false,
       enableXfa:false,stopAtErrors:true});
    const result = await Promise.race([(async () => {
      const pdf = await task.promise;
      if (pdf.numPages > maxPages) throw new Error('15ページ以下のPDFを選んでください。');
      validatedPages=pdf.numPages;const parts = [];let region=null;
      for (let n=1; n<=pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const part = lines((await page.getTextContent()).items,n===1?page.getViewport({scale:1}):null);
        if(n===1)region=part.region;page.cleanup();
        if (part.text) parts.push(part.text);
      }
      return {value:parts.join('\n\n'), count:parts.length, pages:pdf.numPages,region};
    })(), new Promise((_,reject) => { timer = setTimeout(() => { expired=true; reject(new Error('読み取りに時間がかかりすぎました。PDFを分割するか、文字を貼り付けてください。')); },15000); })]);
    if (run !== generation) return;
    if (!result.value || !/[\p{L}\p{N}]/u.test(result.value)){message.textContent='文字層がありません。画像OCRを開始します。';document.dispatchEvent(new CustomEvent('skss-request-text-ready',{detail:{file,pages:result.pages,empty:true,region:null}}));return;}
    if (result.value.length > maxText) throw new Error('読み取った文字が12,000字を超えました。必要なページだけにするか、文字を貼り付けてください。');
    extracted.value = result.value;
    review.hidden = false;
    message.textContent = `文字を読み取りました（${result.count}/${result.pages}ページ）。原本と照合してください。`;
    const count=typeof readRequestCandidates==='function'?readRequestCandidates(extracted.value,false,true):0;
    document.dispatchEvent(new CustomEvent('skss-request-text-ready',{detail:{file,pages:result.pages,partial:result.count<result.pages,count,region:result.region,empty:false}}));
  } catch (e) {
    if (run !== generation) return;
    message.textContent = e?.name === 'PasswordException' ? 'パスワード付きのPDFは読み取れません。解錠後のPDFを選ぶか、文字を貼り付けてください。' :
      expired || /[\p{Script=Hiragana}\p{Script=Han}]/u.test(e?.message || '') ? e.message : 'PDFの文字を読み取れませんでした。文字を貼り付けるか、手入力してください。';
    if(validatedPages&&expired)message.textContent+=' 必要なら手動OCRを選択してください。';
  } finally {
    clearTimeout(timer);if(run===generation){delete form.dataset.pdfTextBusy;syncSubmit();}
    if (currentTask === task) currentTask = undefined;
    if (task) void task.destroy().catch(() => {});
  }
});
