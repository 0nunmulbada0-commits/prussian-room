// Prussian Room — frontend (runs in the Lumiverse page).
// Shows a KRW price chip under each assistant reply; tapping it opens a receipt sheet.


// Fonts from the design: Noto Sans KR for the app, Noto Serif KR for character prose.
// @import must sit alone at the top of its own stylesheet.
const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&family=Noto+Serif+KR:wght@400;500;600&display=swap');`;
const FONT_STYLE = `
:root{--lumiverse-font-family:'Noto Sans KR',-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo',sans-serif !important;}
body{font-family:var(--lumiverse-font-family);}
[class*="_contentChar_"],[class*="_contentChar_"] p{font-family:'Noto Serif KR','AppleMyungjo',serif !important;font-weight:500;word-break:keep-all;overflow-wrap:break-word;}
[data-message-id]{-webkit-tap-highlight-color:transparent;}
[data-message-id][class*="_card_"]:hover,[data-message-id] [class*="_card_"]:hover{background:linear-gradient(145deg,rgba(255,255,255,.022) 0%,rgba(255,255,255,.007) 40%,rgba(255,255,255,.013) 100%),var(--lcs-bubble-bg) !important;}
[class*="_contentUser_"]{word-break:keep-all;overflow-wrap:break-word;}
[class*="_contentChar_"] code,[class*="_contentChar_"] pre{font-family:var(--lumiverse-font-mono,monospace) !important;}
`;

const STYLE = `
.pr-confirm .pr-sheet{padding-bottom:calc(20px + env(safe-area-inset-bottom));}
.pr-btns{display:flex;gap:10px;margin-top:14px;}
.pr-btns button{flex:1;min-height:48px;border:0;border-radius:12px;font:inherit;font-size:16px;font-weight:600;}
.pr-no{background:#1C2D46;color:#E6EBF3;}
.pr-yes{background:#304D9C;color:#fff;}
.pr-confirm-msg{margin:6px 0 0;color:#B9C5D6;font-size:15px;line-height:1.6;}

.pr-chip{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:8px;min-height:36px;padding:0 6px 0 8px;margin:2px 0 0 auto;
  color:#B9C5D6;font:500 15px/1 system-ui,-apple-system,'Noto Sans KR',sans-serif;font-variant-numeric:tabular-nums;cursor:pointer;border-radius:18px}
.pr-chip:focus-visible{outline:2px solid #B9C5D6;outline-offset:2px}
.pr-chip svg{flex:none}
.pr-chip-row{display:flex;justify-content:flex-end;width:100%}
.pr-sheet-wrap{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;justify-content:flex-end;background:rgba(4,7,13,.72)}
.pr-sheet-close{flex:1;min-height:60px;border:0;background:transparent}
.pr-sheet{max-height:80vh;overflow-y:auto;background:#152338;color:#E6EBF3;border-radius:24px 24px 0 0;
  padding:10px 18px calc(24px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;
  font:400 16px/1.5 system-ui,-apple-system,'Noto Sans KR',sans-serif;font-variant-numeric:tabular-nums;max-width:560px;width:100%;margin:0 auto;box-sizing:border-box}
.pr-handle{width:40px;height:4px;border-radius:2px;background:#2A3F63;margin:0 auto 10px}
.pr-top{display:flex;flex-direction:column;align-items:center;gap:8px;padding:4px 0 2px}
.pr-title{font-size:14px;letter-spacing:.2em;color:#899AAF}
.pr-model{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:6px 12px;border-radius:999px;background:#1C2D46;font-size:14px;color:#B9C5D6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pr-model i{font-style:normal;color:#899AAF}
.pr-amount{display:flex;align-items:baseline;justify-content:center;gap:4px;margin:8px 0 0;font-family:'Noto Serif KR',serif;color:#E6EBF3}
.pr-amount b{font-size:46px;font-weight:600;letter-spacing:-1px;line-height:1.1}
.pr-amount span{font-size:20px;color:#B9C5D6}
.pr-full{text-align:center;font-size:14px;color:#899AAF}.pr-full s{color:#899AAF}
.pr-meter{display:flex;flex-direction:column;gap:8px;padding:16px 20px;background:#1C2D46;border-radius:18px}
.pr-meter-h{display:flex;justify-content:space-between;align-items:baseline;font-size:15px;color:#B9C5D6}
.pr-meter-h b{color:#E6EBF3;font-weight:600}
.pr-track{display:flex;height:8px;border-radius:4px;background:#0F1A2B;overflow:hidden}
.pr-track em{display:block;height:100%;background:#304D9C}
.pr-track em.s{background:#B9C5D6}
.pr-legend{display:flex;justify-content:space-between;font-size:13px;color:#899AAF}
.pr-legend i{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px;background:#304D9C;vertical-align:0}
.pr-legend i.s{background:#B9C5D6}
.pr-card{background:#1C2D46;border-radius:18px;padding:6px 20px;display:flex;flex-direction:column}
.pr-row{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0;font-size:16px;color:#E6EBF3}
.pr-row b{font-size:18px;font-weight:600}
.pr-row.sub{padding:0 0 12px 14px;font-size:14px;color:#899AAF}
.pr-gap{height:1px;background:#22365A;margin:2px 0}
.pr-muted{color:#899AAF;font-size:15px}
.pr-note{margin:6px 0 0;text-align:center;font-size:13px;line-height:1.7;color:#899AAF}
.pr-note b{display:block;font-weight:500;color:#B9C5D6;font-size:14px}
`;

const RECEIPT_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path></svg>';

function won(v) {
  if (v === null || v === undefined) return '—';
  if (v < 10) return v.toFixed(2) + '원';
  if (v < 1000) return v.toFixed(1) + '원';
  return Math.round(v).toLocaleString('ko-KR') + '원';
}
function n(v) { return Math.round(v || 0).toLocaleString('ko-KR'); }
function sec(ms) { return ms ? (ms / 1000).toFixed(1) + '초' : '—'; }
function esc(s) { return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

export function setup(ctx) {
  const receipts = new Map(); // messageId -> receipt
  const chips = new Map(); // messageId -> injected wrapper
  let sheet = null;
  let observer = null;
  let scanQueued = false;

  const removeFontImport = ctx.dom.addStyle(FONT_IMPORT);
  const removeFontStyle = ctx.dom.addStyle(FONT_STYLE);
  const removeStyle = ctx.dom.addStyle(STYLE);

  function footerFor(messageId) {
    const safe = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(messageId) : messageId;
    return document.querySelector(`[data-spindle-mount="message_footer"][data-spindle-scope^="message:${safe}:"]`);
  }

  function chipHtml(r) {
    const label = r.costKrw === null ? n(r.outputTokens) + '토큰' : won(r.costKrw);
    return `<div class="pr-chip-row"><button type="button" class="pr-chip" aria-label="영수증 보기">${esc(label)}${RECEIPT_ICON}</button></div>`;
  }

  function placeChip(messageId) {
    const r = receipts.get(messageId);
    if (!r) return;
    const old = chips.get(messageId);
    if (old && old.isConnected) {
      const btn = old.querySelector('.pr-chip');
      if (btn && btn.getAttribute('data-v') === String(r.costKrw)) return;
      ctx.dom.uninject(old);
    }
    const footer = footerFor(messageId);
    if (!footer) return;
    try {
      const wrap = ctx.dom.inject(footer, chipHtml(r), 'beforeend');
      const btn = wrap.querySelector('.pr-chip');
      if (btn) {
        btn.setAttribute('data-v', String(r.costKrw));
        btn.addEventListener('click', (e) => { e.stopPropagation(); openSheet(messageId); });
      }
      chips.set(messageId, wrap);
    } catch (err) {
      // footer vanished between query and inject; next scan will retry
    }
  }

  function scan() {
    scanQueued = false;
    for (const id of receipts.keys()) {
      const w = chips.get(id);
      if (!w || !w.isConnected) placeChip(id);
    }
  }
  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    requestAnimationFrame(scan);
  }

  function closeSheet() {
    if (!sheet) return;
    ctx.dom.uninject(sheet);
    sheet = null;
  }

  function openSheet(messageId) {
    const r = receipts.get(messageId);
    if (!r) return;
    closeSheet();
    const hit = r.inputTokens ? Math.round((r.cachedTokens / r.inputTokens) * 100) : 0;
    const saved = r.fullKrw !== null && r.costKrw !== null ? Math.max(0, r.fullKrw - r.costKrw) : null;
    const gen = r.durationMs && r.ttftMs ? Math.max(0, r.durationMs - r.ttftMs) : 0;
    const srcNote = r.source === 'provider'
      ? 'OpenRouter가 알려 준 실제 청구 금액'
      : r.source === 'table'
        ? '공식 단가표로 계산한 예상 금액'
        : '단가표에 없는 모델이라 금액 계산 불가';
    const modelFull = r.model || '모델 정보 없음';
    const slash = modelFull.indexOf('/');
    const vendor = slash > 0 ? modelFull.slice(0, slash) : '';
    const modelName = slash > 0 ? modelFull.slice(slash + 1) : modelFull;
    const amt = r.costKrw === null ? '—' : won(r.costKrw).replace(/원$/, '');
    const ttftPct = r.durationMs && r.ttftMs ? Math.min(100, Math.round((r.ttftMs / r.durationMs) * 100)) : 0;
    const html = `
<div class="pr-sheet-wrap" role="dialog" aria-modal="true" aria-label="영수증">
  <button type="button" class="pr-sheet-close" aria-label="영수증 닫기"></button>
  <div class="pr-sheet">
    <div class="pr-handle"></div>
    <div class="pr-top">
      <span class="pr-title">영수증</span>
      <span class="pr-model">${vendor ? `<i>${esc(vendor)}</i>` : ''}${esc(modelName)}</span>
    </div>
    <div class="pr-amount"><b>${esc(amt)}</b>${r.costKrw === null ? '' : '<span>원</span>'}</div>
    ${saved ? `<div class="pr-full">정가 <s>${won(r.fullKrw)}</s> · ${won(saved)} 아낌</div>` : ''}
    <div class="pr-meter">
      <div class="pr-meter-h"><span>캐시 적중</span><b>${hit}%</b></div>
      <div class="pr-track"><em style="width:${hit}%"></em></div>
      <div class="pr-legend"><span>캐시 ${n(r.cachedTokens)}</span><span>새로 읽음 ${n(Math.max(0, r.inputTokens - r.cachedTokens))}</span></div>
    </div>
    <div class="pr-card">
      <div class="pr-row"><span>입력 토큰</span><b>${n(r.inputTokens)}</b></div>
      <div class="pr-row sub"><span>그중 캐시</span><span>${n(r.cachedTokens)}</span></div>
      <div class="pr-gap"></div>
      <div class="pr-row"><span>출력 토큰</span><b>${n(r.outputTokens)}</b></div>
      ${r.reasoningTokens ? `<div class="pr-row sub"><span>그중 추론</span><span>${n(r.reasoningTokens)}</span></div>` : ''}
    </div>
    <div class="pr-meter">
      <div class="pr-meter-h"><span>생성 시간</span><b>${sec(r.durationMs)}</b></div>
      ${ttftPct ? `<div class="pr-track"><em class="s" style="width:${ttftPct}%"></em><em style="flex:1"></em></div>
      <div class="pr-legend"><span><i class="s"></i>첫 글자까지 ${sec(r.ttftMs)}</span><span><i></i>본문 ${sec(gen)}</span></div>` : ''}
    </div>
    <p class="pr-note"><b>${srcNote}</b>1달러 = ${n(r.fx)}원 기준</p>
  </div>
</div>`;
    sheet = ctx.dom.inject(document.body, html, 'beforeend');
    const closeBtn = sheet.querySelector('.pr-sheet-close');
    const panel = sheet.querySelector('.pr-sheet');
    const backdrop = sheet.querySelector('.pr-sheet-wrap');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeSheet);
      closeBtn.addEventListener('wheel', closeSheet, { passive: true });
      closeBtn.addEventListener('touchmove', closeSheet, { passive: true });
    }
    if (backdrop) backdrop.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
    if (panel) {
      // Pull down to dismiss (only when the sheet is scrolled to the top).
      let y0 = 0; let dy = 0;
      panel.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; panel.style.transition = 'none'; }, { passive: true });
      panel.addEventListener('touchmove', (e) => {
        dy = e.touches[0].clientY - y0;
        if (dy > 0 && panel.scrollTop <= 0) panel.style.transform = `translateY(${dy}px)`;
      }, { passive: true });
      panel.addEventListener('touchend', () => {
        panel.style.transition = 'transform .18s ease-out';
        if (dy > 80 && panel.scrollTop <= 0) { panel.style.transform = 'translateY(100%)'; setTimeout(closeSheet, 170); }
        else panel.style.transform = '';
      });
      panel.addEventListener('wheel', (e) => { if (e.deltaY < -30 && panel.scrollTop <= 0) closeSheet(); }, { passive: true });
    }
    if (closeBtn) closeBtn.focus();
  }


  // ── Reroll guard ──
  // The › arrow on the newest reply (and a long press on it) starts a paid generation.
  // Catch it before Lumiverse sees it and ask first. Plain swipe browsing is untouched.
  let bypass = false;
  let confirmEl = null;
  function swipeNext(target) {
    const btn = target && target.closest && target.closest('button[class*="_next_"]');
    if (!btn) return null;
    const box = btn.parentElement;
    const counter = box && box.querySelector('[class*="_counter_"]');
    if (!counter) return null;
    const m = (counter.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
    return { btn, atLast: m ? m[1] === m[2] : false };
  }
  function closeConfirm() { if (confirmEl) { ctx.dom.uninject(confirmEl); confirmEl = null; } }
  function askReroll(btn) {
    closeConfirm();
    const msgEl = btn.closest('[data-message-id]');
    const r = msgEl ? receipts.get(msgEl.getAttribute('data-message-id')) : null;
    const est = r && r.costKrw !== null ? `직전 답변 기준 약 ${won(r.costKrw)} 들어요.` : '요금이 청구돼요.';
    confirmEl = ctx.dom.inject(document.body, `
<div class="pr-sheet-wrap pr-confirm" role="dialog" aria-modal="true" aria-label="새 답변 확인">
  <button type="button" class="pr-sheet-close" aria-label="취소"></button>
  <div class="pr-sheet">
    <div class="pr-handle"></div>
    <div class="pr-head"><b>새 답변을 만들까요?</b></div>
    <p class="pr-confirm-msg">${esc(est)} 지금 답변은 그대로 남아요.</p>
    <div class="pr-btns"><button type="button" class="pr-no">취소</button><button type="button" class="pr-yes">새로 만들기</button></div>
  </div>
</div>`, 'beforeend');
    const no = () => closeConfirm();
    confirmEl.querySelector('.pr-sheet-close').addEventListener('click', no);
    confirmEl.querySelector('.pr-no').addEventListener('click', no);
    confirmEl.querySelector('.pr-yes').addEventListener('click', () => {
      closeConfirm();
      if (!btn.isConnected) return;
      bypass = true;
      try { btn.click(); } finally { bypass = false; }
    });
  }
  const onPointerDown = (e) => {
    // Long press on › makes a background reply; turn that off entirely.
    if (swipeNext(e.target)) { e.stopPropagation(); }
  };
  const onClick = (e) => {
    if (bypass) return;
    const hit = swipeNext(e.target);
    if (!hit || !hit.atLast || hit.btn.disabled) return;
    e.preventDefault();
    e.stopPropagation();
    askReroll(hit.btn);
  };
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('click', onClick, true);

  const unsub = ctx.onBackendMessage((payload) => {
    if (!payload || payload.type !== 'receipts') return;
    if (payload.replace) {
      for (const w of chips.values()) { if (w && w.isConnected) ctx.dom.uninject(w); }
      chips.clear();
      receipts.clear();
    }
    for (const r of payload.receipts || []) receipts.set(r.messageId, r);
    for (const r of payload.receipts || []) placeChip(r.messageId);
  });

  // Messages mount and unmount as the list scrolls; re-attach chips when they come back.
  observer = new MutationObserver(queueScan);
  observer.observe(document.body, { childList: true, subtree: true });

  ctx.sendToBackend({ type: 'need_receipts' });

  return () => {
    unsub();
    if (observer) observer.disconnect();
    closeSheet();
    closeConfirm();
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('click', onClick, true);
    removeStyle(); removeFontStyle(); removeFontImport();
    ctx.dom.cleanup();
  };
}
