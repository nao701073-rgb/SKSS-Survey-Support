(function (root, build) {
  "use strict";
  const api = build();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SSCDraftGuard = api;
})(globalThis, () => {
  "use strict";
  const facts = Object.freeze({
    caseId:"案件番号", reportDate:"報告日", inspectionDate:"調査日", place:"調査場所",
    cargo:"貨物・対象物", quantity:"数量・単位"
  });
  const maritime = Object.freeze({vessel:"船名",voyage:"航海番号",bl:"B/L番号",port:"港名"});
  const groups = Object.freeze({
    observed:"調査で確認した事実", reported:"関係者からの申告・聴取",
    pending:"未確認事項", attachments:"添付資料"
  });
  const lead = Object.freeze({
    plain:"",
    formal:"記録した内容は以下のとおりです。",
    outline:"以下、区分ごとに記載します。"
  });
  const types = Object.freeze({marine:"マリン",nonmarine:"ノンマリン"});
  const stages = Object.freeze({interim:"中間",final:"最終"});
  const entries = Object.entries;
  const has = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const record = o => o !== null && typeof o === "object" && !Array.isArray(o) &&
     (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
  function value(x, key, max=4000) {
    if (x === undefined || x === null) return "";
    if (typeof x !== "string" || x.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x)) {
      throw new TypeError(key + " must be text within its allowed length");
    }
    return x;
  }
  function normalize(src) {
    if (!record(src) || !has(types,src.type) || !has(stages,src.stage)) throw new TypeError("報告書種別と段階が必要です");
    const hdr = Object.fromEntries(entries({...facts, ...(src.type==="marine" ? maritime : {})}).map(([k,label]) =>
      [k,{label,value:value(has(src,k) ? src[k] : undefined,k,400)}]));
    const lists = {};
    for (const [g,label] of entries(groups)) {
      const input = has(src,g) ? src[g] : [];
      if (!Array.isArray(input) || input.length > 50) throw new TypeError(g + " must be an array of up to 50 entries");
      lists[g] = {label, rows: Array.from(input, (item,i) => {
        if (!record(item)) throw new TypeError(g + " entry must be an object");
        return { id:g+":"+(i+1), text:value(item.text,g), source:value(item.source,g+" source",200) };
      }).filter(o=>o.text.trim())};
    }
    return {type:src.type,stage:src.stage,hdr,lists};
  }
  const canonical = c => ({lead:"plain", order:Object.fromEntries(entries(c.lists).map(([g,o])=>[g,o.rows.map(r=>r.id)]))});
  function validate(raw,c) {
    const fallback = canonical(c);
    try {
      if (typeof raw === "string") { if(raw.length>16000) return null; raw = JSON.parse(raw); }
      if (!record(raw) || Object.keys(raw).length!==2 || !has(raw,"lead") || !has(raw,"order") ||
          typeof raw.lead!=="string" || !has(lead,raw.lead) || !record(raw.order) ||
          Object.keys(raw.order).length !== Object.keys(groups).length) return null;
      const order = {};
      for(const [g,ids] of entries(fallback.order)) {
        const seq=raw.order[g];
        if(!has(raw.order,g) || !Array.isArray(seq) || seq.length!==ids.length ||
           new Set(seq).size!==ids.length || seq.some(id=>typeof id!=="string" || !ids.includes(id))) return null;
        order[g]=seq.slice();
      }
      return {lead:raw.lead,order};
    } catch (_) { return null; }
  }
  function shapeForModel(src) {
    const c=normalize(src);
    return {task:"文体の候補と欄内の並べ順のみ選択。JSONのみ出力。行IDの追加・削除・欄移動や自由文は禁止。",
      allowedLead:Object.keys(lead), exactKeys:["lead","order"],
      reportType:types[c.type], reportStage:stages[c.stage],
      facts:c.hdr, sections:Object.fromEntries(entries(c.lists).map(([g,o])=>[g,o.rows])),
      schemaExample:canonical(c)};
  }
  const missing = x => !x.trim();
  function compose(src, plan) {
    const c=normalize(src), checked=validate(plan,c), out=checked||canonical(c);
    const reportTitle=types[c.type]+stages[c.stage]+"調査報告書（下書き）";
    const blocks=[reportTitle, "確認・承認前の下書き", "1. 案件情報"];
    for (const {label,value:v} of Object.values(c.hdr)) blocks.push(label+"："+(missing(v)?"未確認":v));
    if (out.lead!=="plain") blocks.push("",lead[out.lead]);
    const warnings=[];
    for (const [i,[group,section]] of entries(c.lists).entries()) {
      blocks.push("",(2+i)+". "+section.label);
      if (!section.rows.length) blocks.push(group==="pending"?"記載なし（確認済みとは限らない）": "記載なし");
      for (const id of out.order[group]) {
        const row=section.rows.find(x=>x.id===id);
        const source=missing(row.source)?"出典未入力":row.source;
        if (missing(row.source) && group!=="pending") warnings.push(id+": 出典未入力");
        if (group==="reported") blocks.push("申告・聴取［"+source+"］："+row.text);
        else if (group==="pending") blocks.push("未確認："+row.text);
        else blocks.push("［"+source+"］："+row.text);
      }
    }
    blocks.push("", "事故原因・補償範囲・支払可否：自動判定しない。担当者の確認が必要。");
    return {title:reportTitle,text:blocks.join("\n"),planStatus:checked?"accepted":(plan==null?"not_requested":"rejected"),warnings};
  }
  return Object.freeze({compose,shapeForModel});
});
