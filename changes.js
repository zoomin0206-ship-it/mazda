/* 車款頁「配備與規格 → 改款資訊」（2026-12-18 士倫）。
 * 資料：data/changes/<車款>.json（原檔在 16-改款資訊/網頁資料/）；沒有資料的車款不顯示這個小分頁。
 * 只列有改的地方；最新一次改款在最上面，更早的收在「更早的改款」裡。 */
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cache = {};

  async function load(carId) {
    if (carId in cache) return cache[carId];
    try {
      const v = window.SITE.改款資料版本 ? "?v=" + window.SITE.改款資料版本 : "";
      const r = await fetch(encodeURI((window.SITE.改款資料 || "data/changes/") + carId + ".json") + v);
      cache[carId] = r.ok ? await r.json() : null;
    } catch (e) { cache[carId] = null; }
    return cache[carId];
  }

  const list = (cls, items) => items && items.length ? `<ul class="chg-list ${cls}">${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "";

  function one(c, carName) {
    const price = c.價格 && c.價格.length ? `<h3>版本和建議售價</h3>
      <div class="chg-price">${c.價格.map(([o, op, n, np, d]) => `<div class="chg-row${n.includes("取消") ? " gone" : ""}">
        <span class="old">${esc(o)}${op ? `<small>${esc(op)}</small>` : ""}</span><span class="arr" aria-hidden="true">→</span>
        <span class="new">${esc(n)}${np ? `<small>${esc(np)}</small>` : ""}</span><span class="diff">${esc(d || "")}</span></div>`).join("")}</div>
      ${c.價格附註 ? `<p class="chg-note">${esc(c.價格附註)}</p>` : ""}` : "";
    const all = c.全車系 ? `<h3>${esc(c.全車系.標題)}</h3><ul class="chg-list plus">${c.全車系.項目.map((x) =>
      `<li><b>${esc(x.名稱)}</b>：${esc(x.說明)}${x.作用 ? `<span class="chg-tag">${esc(x.作用)}</span>` : ""}</li>`).join("")}</ul>` : "";
    const trims = (c.版本 || []).map((t) => `<section class="chg-trim"><h3>${esc(t.標題)}</h3>
      ${t.文字 ? `<p>${esc(t.文字)}</p>` : ""}
      ${t.多了 && t.多了.length ? `${t.少了 ? `<p class="chg-k plus">多了</p>` : ""}${list("plus", t.多了)}` : ""}
      ${t.少了 && t.少了.length ? `<p class="chg-k minus">少了</p>${list("minus", t.少了)}` : ""}</section>`).join("");
    // 換代用（12-18 CX-5）：比較＝[{標題, 文字?, 列:[[項目, 上一代, 新一代] 或 [項目, 說明] 或 "文字"]}]
    const row = (r) => typeof r === "string" ? `<li>${esc(r)}</li>` : r.length >= 3
      ? `<li><b>${esc(r[0])}</b>：${esc(r[1])}<span class="arr" aria-label="變成"> → </span>${esc(r[2])}</li>`
      : `<li><b>${esc(r[0])}</b>：${esc(r[1])}</li>`;
    const cmp = (c.比較 || []).map((b) => `<h3>${esc(b.標題)}</h3>${b.文字 ? `<p class="chg-lead">${esc(b.文字)}</p>` : ""}<ul class="chg-list chg-cmp">${b.列.map(row).join("")}</ul>`).join("");
    return `<ul class="chg-meta">
        <li><b>目前版本</b>：${esc(c.年式)}（${esc(c.公布)}公布）</li>
        <li><b>${esc(c.上一版.標籤 || "上一版")}</b>：${esc(c.上一版.年式)}（${esc(c.上一版.公布)}公布）</li></ul>
      ${c.換代說明 ? `<p class="chg-gen"><span class="chg-tag">換代</span>${esc(c.換代說明)}</p>` : ""}
      ${c.士倫怎麼說 ? `<div class="voice"><div class="voice-head"><img src="img/brand/headshot.jpg" alt="" width="40" height="40"><div><b>士倫怎麼說</b><span>${esc(window.SITE.顧問職稱)} ${esc(window.SITE.顧問名稱)}</span></div></div><p class="chg-voice">${esc(c.士倫怎麼說)}</p></div>` : ""}
      ${price}${cmp}${all}${trims}`;
  }

  // el：要畫在哪裡；onSpec：點「完整規格表」時要做的事。回傳有沒有資料。
  async function render(el, carId, onSpec) {
    const D = await load(carId);
    if (!D || !D.改款 || !D.改款.length) { el.innerHTML = ""; return false; }
    const [now, ...older] = D.改款;
    el.innerHTML = `<p class="eq-hint">這頁只列出<b>有改的地方</b>；每個版本完整的配備，看 <button type="button" class="next-link chg-spec">完整規格表 →</button></p>
      <div class="chg">${one(now)}</div>
      ${older.length ? `<details class="chg-older"><summary>更早的改款</summary>${older.map((c) => `<div class="chg">${one(c)}</div>`).join("")}</details>` : ""}`;
    for (const b of el.querySelectorAll(".chg-spec")) b.addEventListener("click", () => onSpec && onSpec());
    return true;
  }

  window.Changes = { render };
})();
