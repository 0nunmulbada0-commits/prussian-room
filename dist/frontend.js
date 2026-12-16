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
.pr-models .pr-sheet{gap:8px}
.pr-mlist{display:flex;flex-direction:column;gap:8px;margin-top:4px}
.pr-m{all:unset;box-sizing:border-box;display:flex;gap:12px;align-items:flex-start;width:100%;padding:16px;border-radius:16px;background:#1C2D46;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pr-m:active{background:#22365A}
.pr-m.on{background:#22365A}
.pr-m .ck{flex:none;width:22px;height:22px;border-radius:11px;margin-top:2px;background:#0F1A2B;display:flex;align-items:center;justify-content:center}
.pr-m.on .ck{background:#304D9C}
.pr-m .bd{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.pr-m .t{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:600;color:#E6EBF3}
.pr-m .t span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pr-m .tag{flex:none;font-size:12px;font-weight:500;padding:3px 8px;border-radius:999px;background:#0F1A2B;color:#B9C5D6}
.pr-m .sub{font-size:13px;color:#899AAF;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pr-m .d{font-size:14px;line-height:1.6;color:#B9C5D6;word-break:keep-all}
.pr-m .pr{flex:none;text-align:right;font-variant-numeric:tabular-nums}
.pr-m .pr b{display:block;font-size:16px;font-weight:600;color:#E6EBF3}
.pr-m .pr small{font-size:12px;color:#899AAF}

/* Composer toolbar: fewer, bigger, easier-to-hit icons */
[class*="_actionBar_"]{gap:6px !important;align-items:center}
[class*="_actionBar_"] [class*="_actionBtn_"]{width:44px !important;height:44px !important;flex:0 0 44px !important;border-radius:12px !important}
[class*="_actionBar_"] [class*="_actionBtn_"] svg{width:22px !important;height:22px !important}
[class*="_actionBar_"] [class*="_actionDivider_"]{height:20px !important;margin:0 4px !important}
.pr-send-preview{margin:10px 0 0;padding:12px 14px;border-radius:12px;background:#0F1A2B;color:#E6EBF3;font-size:15px;line-height:1.6;max-height:30vh;overflow:auto;white-space:pre-wrap;word-break:keep-all;overflow-wrap:break-word}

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
.pr-chip-row{display:flex;align-items:center;justify-content:flex-end;gap:4px;width:100%;margin-top:4px}
.pr-act{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;color:#B9C5D6;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pr-act:active{background:#1C2D46}
.pr-act[disabled]{opacity:.35;pointer-events:none}
.pr-act:focus-visible{outline:2px solid #B9C5D6;outline-offset:-2px}
.pr-act.stop{width:auto;padding:0 14px;gap:6px;background:#1C2D46;color:#E6EBF3;font:500 14px/1 'Noto Sans KR',system-ui,sans-serif}
.pr-acts{display:flex;align-items:center;gap:2px;margin-right:auto}
.pr-busy{font-size:13px;color:#899AAF;margin-left:6px}
.pr-toast{position:fixed;left:50%;bottom:calc(110px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483001;background:#1C2D46;color:#E6EBF3;padding:12px 18px;border-radius:14px;font:500 14px/1.4 'Noto Sans KR',system-ui,sans-serif;max-width:86vw;text-align:center}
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

const ICON = {
  regen: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"></path><path d="M20 4v4h-4"></path></svg>',
  cont: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h12"></path><path d="M13 7l5 5-5 5"></path></svg>',
  copy: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h8"></path></svg>',
  stop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>',
};

// Model notes for the picker. Matched against the connection's model id.
// r = USD per 1M tokens [input, cache read, output].
const MODEL_INFO = [
  ['gemini-4-carbon', 'Gemini 4 Carbon', '최상위', [4, 0.2, 20], '가장 깊이 생각해서 복잡한 설정과 긴 복선까지 짚어요. 가장 느리고 비싸요.'],
  ['gemini-4-argon', 'Gemini 4 Argon', '종료 중', [4, 0.2, 20], 'Carbon으로 넘어가는 중인 모델이라 새로 고를 이유는 적어요.'],
  ['gemini-4-neon', 'Gemini 4 Neon', '추천', [3, 0.15, 15], 'Carbon에 가까운 성능에 더 빠르고 저렴해요. 장편 RP 기본값으로 좋아요.'],
  ['gemini-4-hydrogen', 'Gemini 4 Hydrogen', '경량', [1.5, 0.075, 7.5], '빠르고 저렴해요. 일상 RP나 요약 같은 보조 작업에 맞아요.'],
  ['gemini-3.5-flash', 'Gemini 3.5 Flash', '주력', [1.5, 0.15, 9], '빠르고 긴 대화에서도 설정을 잘 붙잡아요. 무난한 기본값.'],
  ['gemini-3.1-pro', 'Gemini 3.1 Pro', '미리보기', [2, 0.2, 12], '복잡한 설정·다인물 장면에 강해요. 동작이 바뀔 수 있어요.'],
  ['gemini-3.1-flash-lite', 'Gemini 3.1 Flash-Lite', '최저가', [0.25, 0.025, 1.5], '가장 저렴해요. 기억 요약·정리용으로 좋아요.'],
  ['gemini-3-flash', 'Gemini 3 Flash', '저렴', [0.5, 0.05, 3], '가볍고 빠른 모델. 일상 대화형 RP나 테스트용.'],
  ['gemini-2.5-pro', 'Gemini 2.5 Pro', '이전 세대', [1.25, 0.125, 10], '안정판이라 결과가 일정해요.'],
  ['gemini-2.5-flash', 'Gemini 2.5 Flash', '이전 세대', [0.3, 0.03, 2.5], '저렴한 이전 세대 경량 모델.'],
  ['fable-5', 'Claude Fable 5.2', '최상위', [8, 0.2, 40], '서사의 깊이와 몰입이 가장 뛰어나지만 출력 단가가 가장 높아요.'],
  ['opus-5', 'Claude Opus 5.5', '고성능', [4, 0.2, 20], '캐릭터 해석과 긴 대화 몰입이 강해요. 캐시 할인 폭이 커요.'],
  ['sonnet-5', 'Claude Sonnet 5.5', '균형', [2, 0.1, 10], '품질과 가격의 균형. 매일 쓰는 장편 RP 주력으로 무난해요.'],
  ['haiku-5', 'Claude Haiku 5.5', '보조', [0.1, 0.01, 0.5], '아주 저렴하고 빨라요. 요약·상태창 갱신 같은 보조용.'],
  ['deepseek-v4-pro', 'DeepSeek V4 Pro', '가성비', [1.32, 0.044, 3.96], '캐시가 맞으면 입력이 아주 싸요. 피크 외 시간엔 절반 가격.'],
  ['flash', 'DeepSeek V4.1 Flash', '초저가', [0.3, 0.006, 1.2], '가볍게 많이 돌리는 RP나 보조 작업용.'],
];
function modelInfo(model, provider) {
  const m = String(model || '').toLowerCase();
  for (const row of MODEL_INFO) {
    if (row[0] === 'flash' && !/deepseek/.test(m + String(provider || '').toLowerCase())) continue;
    if (m.includes(row[0])) return { name: row[1], tag: row[2], r: row[3], desc: row[4] };
  }
  return null;
}
const CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg>';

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

  // ── Generation state ──
  // Lumiverse shows its own stop button while a reply is being written; that is the
  // most reliable "busy" signal on every version. Our own lock covers the gap
  // between a tap and the moment generation actually starts.
  let lockUntil = 0;
  let lastStopSeen = false;
  function hostStopButton() { return document.querySelector('button[class*="_sendBtnStop_"]'); }
  function busy() { return !!hostStopButton() || Date.now() < lockUntil; }
  function lock(ms) { lockUntil = Date.now() + ms; queueScan(); setTimeout(queueScan, ms + 50); }

  let toastEl = null; let toastTimer = 0;
  function toast(text) {
    if (toastEl) { ctx.dom.uninject(toastEl); toastEl = null; }
    clearTimeout(toastTimer);
    toastEl = ctx.dom.inject(document.body, `<div class="pr-toast" role="status">${esc(text)}</div>`, 'beforeend');
    toastTimer = setTimeout(() => { if (toastEl) { ctx.dom.uninject(toastEl); toastEl = null; } }, 2400);
  }

  function runCommand(id) {
    if (busy()) { toast('이미 답변을 만드는 중이에요.'); return; }
    lock(8000); // released early when generation starts and ends
    const surfaces = ctx.host && ctx.host.surfaces;
    if (!surfaces || typeof surfaces.invoke !== 'function') {
      lockUntil = 0; toast('이 루미버스 버전에서는 지원되지 않아요.'); return;
    }
    Promise.resolve()
      .then(() => surfaces.invoke({ kind: 'command', id }))
      .catch((err) => {
        lockUntil = 0; queueScan();
        const m = String(err && err.message || err);
        toast(m.includes('PERMISSION') ? '확장 권한에서 "generation"을 허용해 주세요.' : '실행하지 못했어요. 잠시 후 다시 해 주세요.');
      });
  }

  function lastMessageInfo() {
    const all = document.querySelectorAll('[data-message-id]');
    const el = all.length ? all[all.length - 1] : null;
    if (!el) return null;
    const part = el.getAttribute('data-part');
    const isUser = part ? part === 'user' : /(^|\s)_user_/.test(el.className || '');
    return { id: el.getAttribute('data-message-id'), el, isUser };
  }

  function copyMessage(messageId) {
    const el = ctx.dom.findMessageElement ? ctx.dom.findMessageElement(messageId) : null;
    const body = el && (el.querySelector('[class*="_contentChar_"]') || el.querySelector('[class*="_content_"]'));
    const text = body ? String(body.innerText || body.textContent || '').trim() : '';
    if (!text) { toast('복사할 내용이 없어요.'); return; }
    const done = () => toast('복사했어요.');
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => toast('복사하지 못했어요.'));
    else toast('이 기기에서는 복사가 지원되지 않아요.');
  }

  // One row per message: actions on the left (newest reply only), price on the right.
  function rowHtml(messageId, isLast, isBusy) {
    const r = receipts.get(messageId);
    let left = '';
    if (isLast) {
      left = isBusy
        ? (hostStopButton()
          ? `<div class="pr-acts"><button type="button" class="pr-act stop" data-act="stop" aria-label="생성 멈추기">${ICON.stop}멈추기</button><span class="pr-busy">쓰는 중…</span></div>`
          : `<div class="pr-acts"><span class="pr-busy">요청 보내는 중…</span></div>`)
        : `<div class="pr-acts">
            <button type="button" class="pr-act" data-act="regen" aria-label="다시 생성">${ICON.regen}</button>
            <button type="button" class="pr-act" data-act="cont" aria-label="이어쓰기">${ICON.cont}</button>
            <button type="button" class="pr-act" data-act="copy" aria-label="복사">${ICON.copy}</button>
          </div>`;
    }
    const chip = r ? `<button type="button" class="pr-chip" data-act="receipt" aria-label="영수증 보기">${esc(r.costKrw === null ? n(r.outputTokens) + '토큰' : won(r.costKrw))}${RECEIPT_ICON}</button>` : '';
    if (!left && !chip) return '';
    return `<div class="pr-chip-row">${left}${chip}</div>`;
  }

  function placeRow(messageId, isLast, isBusy) {
    const r = receipts.get(messageId);
    const sig = `${r ? r.costKrw : 'x'}|${isLast ? 1 : 0}|${isLast && isBusy ? (hostStopButton() ? 2 : 1) : 0}`;
    const old = chips.get(messageId);
    if (old && old.isConnected && old.getAttribute('data-sig') === sig) return;
    if (old) { try { ctx.dom.uninject(old); } catch (e) {} chips.delete(messageId); }
    const html = rowHtml(messageId, isLast, isBusy);
    if (!html) return;
    const footer = footerFor(messageId);
    if (!footer) return;
    try {
      const wrap = ctx.dom.inject(footer, html, 'beforeend');
      wrap.setAttribute('data-sig', sig);
      wrap.addEventListener('click', (e) => {
        const btn = e.target.closest && e.target.closest('[data-act]');
        if (!btn) return;
        e.stopPropagation();
        const act = btn.getAttribute('data-act');
        if (act === 'receipt') openSheet(messageId);
        else if (act === 'copy') copyMessage(messageId);
        else if (act === 'regen') confirmThen(messageId, '다시 생성할까요?', '지금 답변 옆에 새 답변이 하나 더 생겨요.', '다시 생성', () => runCommand('action-regenerate'));
        else if (act === 'cont') confirmThen(messageId, '이어서 쓸까요?', '지금 답변 뒤에 내용을 더 붙여요.', '이어쓰기', () => runCommand('action-continue'));
        else if (act === 'stop') askStop();
      });
      chips.set(messageId, wrap);
    } catch (err) {
      // footer vanished between query and inject; next scan will retry
    }
  }

  function scan() {
    scanQueued = false;
    const last = lastMessageInfo();
    const lastId = last && !last.isUser ? last.id : null;
    // Generation finished: release our lock right away.
    if (lastStopSeen && !hostStopButton()) lockUntil = 0;
    lastStopSeen = !!hostStopButton();
    const isBusy = busy();
    for (const [id, w] of chips) {
      if (!w.isConnected || (id !== lastId && !receipts.has(id))) { try { ctx.dom.uninject(w); } catch (e) {} chips.delete(id); }
    }
    for (const id of receipts.keys()) placeRow(id, id === lastId, isBusy);
    if (lastId) placeRow(lastId, true, isBusy);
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



  // ── Model picker (replaces Lumiverse's connection popup) ──
  let modelsEl = null;
  function closeModels() { if (modelsEl) { ctx.dom.uninject(modelsEl); modelsEl = null; } }
  function typicalTokens() {
    // Use the most recent real reply as the yardstick; fall back to 10k in / 2k out.
    let best = null;
    for (const r of receipts.values()) if (r.inputTokens) best = r;
    return best ? { inp: best.inputTokens, out: best.outputTokens, real: true } : { inp: 10000, out: 2000, real: false };
  }
  function openModels() {
    const api = ctx.connections;
    if (!api || typeof api.list !== 'function') return false;
    let list = [];
    let activeId = null;
    try { list = api.list() || []; } catch (e) { return false; }
    try { const a = api.getActive && api.getActive(); activeId = a && a.activeProfileId; } catch (e) {}
    if (!list.length) return false;
    closeModels();
    const tk = typicalTokens();
    const fx = 1350;
    const rows = list.map((p) => {
      const info = modelInfo(p.model, p.provider);
      const krw = info ? ((tk.inp * info.r[0] + tk.out * info.r[2]) / 1e6) * fx : null;
      return `<button type="button" class="pr-m${p.id === activeId ? ' on' : ''}" data-id="${esc(p.id)}">
        <span class="ck">${p.id === activeId ? CHECK : ''}</span>
        <span class="bd">
          <span class="t"><span>${esc(p.name || (info && info.name) || p.model)}</span>${info && info.tag ? `<em class="tag" style="font-style:normal">${esc(info.tag)}</em>` : ''}</span>
          <span class="sub">${esc(info ? info.name : (p.model || p.provider || ''))}</span>
          <span class="d">${esc(info ? info.desc : '단가표에 없는 모델이라 설명과 가격을 몰라요.')}</span>
        </span>
        <span class="pr"><b>${krw === null ? '—' : '약 ' + won(krw)}</b><small>답변 1번</small></span>
      </button>`;
    }).join('');
    modelsEl = ctx.dom.inject(document.body, `
<div class="pr-sheet-wrap pr-models" role="dialog" aria-modal="true" aria-label="모델 선택">
  <button type="button" class="pr-sheet-close" aria-label="닫기"></button>
  <div class="pr-sheet">
    <div class="pr-handle"></div>
    <div class="pr-top"><span class="pr-title">모델</span></div>
    <div class="pr-mlist">${rows}</div>
    <p class="pr-note"><b>${tk.real ? '직전 답변 크기 기준 예상 금액' : '입력 1만 · 출력 2천 토큰 기준 예상 금액'}</b>캐시 할인 전 · 1달러 = 1,350원</p>
  </div>
</div>`, 'beforeend');
    const closeBtn = modelsEl.querySelector('.pr-sheet-close');
    closeBtn.addEventListener('click', closeModels);
    closeBtn.addEventListener('touchmove', closeModels, { passive: true });
    closeBtn.addEventListener('wheel', closeModels, { passive: true });
    const panel = modelsEl.querySelector('.pr-sheet');
    let y0 = 0, dy = 0;
    panel.addEventListener('touchstart', (e) => { y0 = e.touches[0].clientY; dy = 0; }, { passive: true });
    panel.addEventListener('touchmove', (e) => { dy = e.touches[0].clientY - y0; if (dy > 0 && panel.scrollTop <= 0) panel.style.transform = `translateY(${dy}px)`; }, { passive: true });
    panel.addEventListener('touchend', () => { if (dy > 80 && panel.scrollTop <= 0) closeModels(); else panel.style.transform = ''; });
    modelsEl.querySelector('.pr-mlist').addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('.pr-m');
      if (!b) return;
      const id = b.getAttribute('data-id');
      if (id === activeId) { closeModels(); return; }
      if (busy()) { toast('답변을 쓰는 중에는 바꿀 수 없어요.'); return; }
      const name = (b.querySelector('.t span') || {}).textContent || '';
      closeModels();
      Promise.resolve()
        .then(() => (api.setActiveAcknowledged ? api.setActiveAcknowledged(id) : api.setActive(id)))
        .then(() => toast(`${name}(으)로 바꿨어요.`))
        .catch((err) => toast(String(err && err.message || err).includes('PERMISSION') ? '확장 권한에서 "generation"을 허용해 주세요.' : '바꾸지 못했어요.'));
    });
    return true;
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
  function estimate(messageId) {
    const r = messageId ? receipts.get(messageId) : null;
    return r && r.costKrw !== null ? `직전 답변 기준 약 ${won(r.costKrw)} 들어요.` : '요금이 청구돼요.';
  }
  function confirmThen(messageId, title, body, yesLabel, onYes, plain) {
    if (busy() && !plain) { toast('이미 답변을 만드는 중이에요.'); return; }
    closeConfirm();
    const msg = plain ? body : `${estimate(messageId)} ${body}`;
    confirmEl = ctx.dom.inject(document.body, `
<div class="pr-sheet-wrap pr-confirm" role="dialog" aria-modal="true" aria-label="${esc(title)}">
  <button type="button" class="pr-sheet-close" aria-label="취소"></button>
  <div class="pr-sheet">
    <div class="pr-handle"></div>
    <div class="pr-head"><b>${esc(title)}</b></div>
    <p class="pr-confirm-msg">${esc(msg)}</p>
    <div class="pr-btns"><button type="button" class="pr-no">취소</button><button type="button" class="pr-yes">${esc(yesLabel)}</button></div>
  </div>
</div>`, 'beforeend');
    const no = () => closeConfirm();
    const closeBtn = confirmEl.querySelector('.pr-sheet-close');
    closeBtn.addEventListener('click', no);
    closeBtn.addEventListener('touchmove', no, { passive: true });
    closeBtn.addEventListener('wheel', no, { passive: true });
    confirmEl.querySelector('.pr-no').addEventListener('click', no);
    let fired = false; // a double tap on "yes" must not run twice
    confirmEl.querySelector('.pr-yes').addEventListener('click', () => {
      if (fired) return; fired = true;
      closeConfirm();
      onYes();
    });
  }
  function clickHost(btn) {
    if (!btn || !btn.isConnected) return;
    bypass = true;
    try { btn.click(); } finally { bypass = false; }
  }
  function askStop() {
    const stopBtn = hostStopButton();
    if (!stopBtn) { queueScan(); return; }
    confirmThen(null, '여기서 멈출까요?', '지금까지 쓴 부분은 남고, 그만큼의 요금은 이미 나갔어요.', '멈추기', () => clickHost(hostStopButton()), true);
  }
  function askReroll(btn) {
    const msgEl = btn.closest('[data-message-id]');
    const id = msgEl ? msgEl.getAttribute('data-message-id') : null;
    confirmThen(id, '새 답변을 만들까요?', '지금 답변은 그대로 남아요.', '새로 만들기', () => { lock(8000); clickHost(btn); });
  }
  function isSendButton(btn) {
    return /(^|\s)_sendBtn_/.test(btn.className || '') && !/_sendBtnStop_/.test(btn.className || '');
  }
  function askSend(btn) {
    const box = btn.closest('form') || btn.closest('[class*="_container_"]') || document;
    const ta = box.querySelector('textarea') || document.querySelector('textarea');
    const text = ta ? String(ta.value || '').trim() : '';
    const last = lastMessageInfo();
    const lastId = last && !last.isUser ? last.id : null;
    confirmThen(lastId, '보낼까요?', text ? '보내면 바로 답변을 만들기 시작해요.' : '빈 메시지라 바로 다음 답변을 만들어요.', '보내기', () => { lock(8000); clickHost(btn); });
    if (text && confirmEl) {
      const p = confirmEl.querySelector('.pr-confirm-msg');
      if (p) p.insertAdjacentHTML('afterend', `<div class="pr-send-preview">${esc(text.length > 400 ? text.slice(0, 400) + '…' : text)}</div>`);
    }
  }
  // Lumiverse's own composer buttons (↻ regenerate, ↵ continue, ■ stop, send) get the same confirm.
  function hostComposerAction(target) {
    const btn = target && target.closest && target.closest('button');
    if (!btn) return null;
    if (/_sendBtnStop_/.test(btn.className)) return { btn, kind: 'stop' };
    if (isSendButton(btn)) return { btn, kind: 'send' };
    if (!/_actionBtn_/.test(btn.className)) return null;
    if (btn.querySelector('svg.lucide-rotate-cw')) return { btn, kind: 'regen' };
    if (btn.querySelector('svg.lucide-corner-down-left')) return { btn, kind: 'cont' };
    if (btn.querySelector('svg.lucide-link-2, svg.lucide-link2')) return { btn, kind: 'models' };
    return null;
  }
  const onPointerDown = (e) => {
    // Long press on › makes a background reply; turn that off entirely.
    if (swipeNext(e.target)) { e.stopPropagation(); return; }
    const b = e.target && e.target.closest && e.target.closest('button');
    if (b && isSendButton(b)) e.stopPropagation();
  };
  const onClick = (e) => {
    if (bypass) return;
    const host = hostComposerAction(e.target);
    if (host) {
      e.preventDefault();
      e.stopPropagation();
      const last = lastMessageInfo();
      const lastId = last && !last.isUser ? last.id : null;
      if (host.kind === 'models') { if (!openModels()) clickHost(host.btn); return; }
      if (host.kind === 'stop') askStop();
      else if (host.kind === 'send') askSend(host.btn);
      else if (host.kind === 'regen') confirmThen(lastId, '다시 생성할까요?', '지금 답변 옆에 새 답변이 하나 더 생겨요.', '다시 생성', () => { lock(8000); clickHost(host.btn); });
      else confirmThen(lastId, '이어서 쓸까요?', '지금 답변 뒤에 내용을 더 붙여요.', '이어쓰기', () => { lock(8000); clickHost(host.btn); });
      return;
    }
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
    queueScan();
  });

  // Messages mount and unmount as the list scrolls; re-attach chips when they come back.
  observer = new MutationObserver(queueScan);
  observer.observe(document.body, { childList: true, subtree: true });

  const evUnsubs = [];
  if (ctx.events && typeof ctx.events.on === 'function') {
    for (const ev of ['GENERATION_STARTED', 'GENERATION_ENDED', 'GENERATION_STOPPED']) {
      try { evUnsubs.push(ctx.events.on(ev, () => { if (ev !== 'GENERATION_STARTED') lockUntil = 0; queueScan(); setTimeout(queueScan, 300); })); } catch (e) {}
    }
  }

  ctx.sendToBackend({ type: 'need_receipts' });
  queueScan();

  return () => {
    unsub();
    for (const u of evUnsubs) { try { u(); } catch (e) {} }
    for (const w of chips.values()) { try { ctx.dom.uninject(w); } catch (e) {} }
    chips.clear();
    if (toastEl) { try { ctx.dom.uninject(toastEl); } catch (e) {} }
    if (observer) observer.disconnect();
    closeSheet();
    closeConfirm();
    closeModels();
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('click', onClick, true);
    removeStyle(); removeFontStyle(); removeFontImport();
    ctx.dom.cleanup();
  };
}
