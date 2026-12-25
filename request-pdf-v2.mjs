const input = document.getElementById('request-pdf');
const form = document.getElementById('case-form');
const preview = document.getElementById('request-text');
const extracted = document.getElementById('request-pdf-text');
const append = document.getElementById('request-pdf-append');
const review = document.getElementById('request-pdf-review');
const message = document.getElementById('request-pdf-status');
const maxBytes = 20 * 1024 * 1024, maxPages = 15, maxText = 12000;
let generation = 0, currentTask;
function cancel() {
  ++generation;
  if (currentTask) void currentTask.destroy().catch(() => {});
  currentTask = undefined;
}
function clearExtraction() { extracted.value = ''; review.hidden = true; }
form.addEventListener('reset', () => { cancel(); clearExtraction(); delete preview.dataset.reviewOcr; message.textContent = ''; });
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
function lines(items) {
  const rows = [];
  for (const {str, transform, width, dir} of items) {
    if (!str?.trim() || !transform || dir !== 'ltr') continue;
    const [a,b,,,x,y] = transform;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(width) || Math.abs(b) > Math.abs(a) * 0.1) continue;
    let row = rows.find(r => Math.abs(r.y - y) <= 2);
    if (!row) { row = {y, pieces: []}; rows.push(row); }
    row.pieces.push({x, width, str});
  }
  return rows.sort((a,b) => b.y-a.y).map(row => {
    let right = -Infinity, s = '';
    for (const r of row.pieces.sort((a,b) => a.x-b.x)) {
      if (s && r.x-right > 1.2 && !/\s$/.test(s) && !/^\s/.test(r.str)) s += ' ';
      s += r.str;
      right = r.x+r.width;
    }
    return s.trim();
  }).join('\n');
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
  message.textContent = 'PDFの文字を読み取っています…';
  let task, timer, expired = false;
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
      const parts = [];
      for (let n=1; n<=pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const text = lines((await page.getTextContent()).items);
        page.cleanup();
        if (text) parts.push(text);
      }
      return {value:parts.join('\n\n'), count:parts.length, pages:pdf.numPages};
    })(), new Promise((_,reject) => { timer = setTimeout(() => { expired=true; reject(new Error('読み取りに時間がかかりすぎました。PDFを分割するか、文字を貼り付けてください。')); },15000); })]);
    if (run !== generation) return;
    if (!result.value || !/[\p{L}\p{N}]/u.test(result.value)) throw new Error('このブラウザーでは文字層を抽出できません。原本に文字層があっても抽出できないPDFがあります。「画像PDFから文字を読み取る」か「1頁目上部だけをOCR」を選んでください。');
    if (result.value.length > maxText) throw new Error('読み取った文字が12,000字を超えました。必要なページだけにするか、文字を貼り付けてください。');
    extracted.value = result.value;
    review.hidden = false;
    message.textContent = `文字を読み取りました（${result.count}/${result.pages}ページ）。原本と照合してから確認欄に追記してください。` + (result.count < result.pages ? ' 文字のないページは対象外です。' : '');
  } catch (e) {
    if (run !== generation) return;
    message.textContent = e?.name === 'PasswordException' ? 'パスワード付きのPDFは読み取れません。解錠後のPDFを選ぶか、文字を貼り付けてください。' :
      expired || /[\p{Script=Hiragana}\p{Script=Han}]/u.test(e?.message || '') ? e.message : 'PDFの文字を読み取れませんでした。文字を貼り付けるか、手入力してください。';
  } finally {
    clearTimeout(timer);
    if (currentTask === task) currentTask = undefined;
    if (task) void task.destroy().catch(() => {});
  }
});
