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
/* Floating edge tabs move into the header (only once our header buttons exist) */
/* keep their layout space (the drawer is positioned against its tab), just hide them */
html.pr-hdr [class*="_drawerTab_"],html.pr-hdr [class*="_portraitTab_"]{visibility:hidden !important;pointer-events:none !important}
.pr-hbtn{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;width:32px;height:32px;border-radius:8px;color:#899AAF;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pr-hbtn:active{background:#1C2D46}

[data-message-id] [class*="_controls_"]:has(> [class*="_counter_"]){display:none !important}
.pr-pager{display:inline-flex;align-items:center;gap:0;margin-left:4px}
.pr-pager button{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:28px;height:44px;color:#B9C5D6;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pr-pager button[disabled]{opacity:.3;pointer-events:none}
.pr-pager span{min-width:28px;text-align:center;font:500 13px/1 'Noto Sans KR',system-ui,sans-serif;color:#899AAF;font-variant-numeric:tabular-nums}
.pr-act{width:38px !important}
.pr-chip{white-space:nowrap !important;flex:none !important}
.pr-acts{min-width:0;flex-wrap:nowrap}
.pr-draw-img{display:block;width:100%;border-radius:14px;margin-top:6px;background:#0F1A2B}
.pr-drawing{display:flex;align-items:center;justify-content:center;height:220px;border-radius:14px;background:#0F1A2B;color:#899AAF;font-size:14px}

/* Dock the composer to the bottom edge so nothing shows behind or around it */
[data-component="InputArea"]{left:0 !important;right:0 !important;bottom:calc(var(--app-keyboard-inset-bottom, 0px) / var(--lumiverse-ui-scale, 1)) !important;border-radius:20px 20px 0 0 !important;padding-bottom:calc(8px + max(0px, env(safe-area-inset-bottom, 0px) - var(--app-keyboard-inset-bottom, 0px)) / var(--lumiverse-ui-scale, 1)) !important}
[data-component="ScrollToBottom"]{background:#1C2D46 !important;border:0 !important;color:#B9C5D6 !important;box-shadow:none !important}
/* Entry splash */
.pr-splash{position:fixed;inset:0;z-index:2147483600;background:#0A101B;overflow:hidden;transition:opacity .6s ease;animation:prfadein .18s ease-out}
@keyframes prfadein{from{opacity:0}to{opacity:1}}
.pr-splash.out{opacity:0}
.pr-sea{position:absolute;left:0;right:0;top:56%;bottom:0;animation:prrise 3.4s cubic-bezier(.33,0,.2,1) forwards;opacity:0}
.pr-lw{position:absolute;left:0;right:0;bottom:-40px;overflow:hidden;opacity:0;animation:prlayer 3.4s cubic-bezier(.33,0,.2,1) forwards}
.pr-lw svg{position:absolute;left:0;top:0;height:100%;animation:prdrift linear infinite}
@keyframes prdrift{from{transform:translateX(0)}to{transform:translateX(var(--p))}}
@keyframes prrise{0%{opacity:0;transform:translateY(60px)}24%{opacity:1;transform:translateY(0)}62%{opacity:1;transform:translateY(-6px)}100%{opacity:0;transform:translateY(-14px)}}
@keyframes prlayer{0%{opacity:0}26%{opacity:1}62%{opacity:1}100%{opacity:0}}
@media (prefers-reduced-motion: reduce){.pr-lw svg{animation:none !important}}

.pr-models .pr-sheet{height:62vh;max-height:none;padding-top:0;gap:0;transition:height .22s ease}
.pr-models .pr-sheet.full{height:92vh}
.pr-drag{flex:none;padding:12px 0 10px;cursor:grab;touch-action:none}
.pr-drag .pr-handle{margin:0 auto 12px}
.pr-mscroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;margin:0 -4px;padding:0 4px}
.pr-mg{margin:14px 4px 4px;font-size:12px;letter-spacing:.14em;color:#899AAF;font-weight:600}
.pr-m{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;padding:12px 12px;border-radius:14px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pr-m:active{background:#1C2D46}
.pr-m.on{background:#1C2D46}
.pr-m .bd{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.pr-m .t{font-size:15px;line-height:1.4;color:#E6EBF3}
.pr-m .t b{font-weight:600}
.pr-m .t .p{color:#B9C5D6;font-variant-numeric:tabular-nums}
.pr-m .t .off{color:#8FA8EA;margin-left:4px;font-size:13px}
.pr-m .d{font-size:13px;line-height:1.55;color:#899AAF;word-break:keep-all}
.pr-m .ck{flex:none;width:22px;height:22px;display:flex;align-items:center;justify-content:center;color:#8FA8EA}

/* Composer: calm, flat; text line on top, small tools + model chip underneath */
[data-component="InputArea"]{background:#111D2D !important;border:0 !important;box-shadow:none !important;gap:4px !important;padding-top:8px !important;padding-left:14px !important;padding-right:10px !important}
[data-component="InputArea"] [class*="_attachBtn_"]{display:none !important}
[data-component="InputArea"] [class*="_inputRow_"]{align-items:center !important;gap:6px !important}
[data-component="InputArea"] [class*="_inputWrapper_"]{background:transparent !important;box-shadow:none !important;min-height:44px !important;border-radius:0 !important}
[data-component="InputArea"] [class*="_textarea_"],[data-component="InputArea"] [class*="_textareaMirror_"]{font-size:16px !important;line-height:1.5 !important;padding:10px 2px !important;background:transparent !important;color:#E6EBF3 !important;-webkit-text-fill-color:#E6EBF3 !important}
[data-component="InputArea"] [class*="_textarea_"]::placeholder{color:#5F7189 !important}
[data-component="InputArea"] [class*="_sendBtn_"]:not([class*="_sendBtnStop_"]){width:40px !important;height:40px !important;border-radius:12px !important;background:#304D9C !important;box-shadow:none !important}
[data-component="InputArea"]:has(textarea:placeholder-shown) [class*="_sendBtn_"]:not([class*="_sendBtnStop_"]){background:#1C2D46 !important;color:#899AAF !important}
[data-component="InputArea"] [class*="_sendBtnStop_"]{width:40px !important;height:40px !important;border-radius:12px !important;background:#1C2D46 !important}
[data-component="InputArea"] [class*="_actionBar_"]{order:2;gap:0 !important;align-items:center;margin-left:-8px}
[data-component="InputArea"] [class*="_extensionToolbar_"]{order:3}
[data-component="InputArea"] [class*="_actionBar_"] [class*="_actionBtn_"]{width:38px !important;height:38px !important;flex:0 0 38px !important;border-radius:10px !important;color:#899AAF !important;background:transparent}
[data-component="InputArea"] [class*="_actionBar_"] [class*="_actionBtn_"] svg{width:19px !important;height:19px !important;stroke-width:1.6}
[data-component="InputArea"] [class*="_actionBar_"] [class*="_actionDivider_"]{display:none !important}
[data-component="InputArea"] [class*="_actionBar_"] button:has(svg.lucide-link-2),[data-component="InputArea"] [class*="_actionBar_"] button:has(svg.lucide-link2){display:none !important}
.pr-plus{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;flex:0 0 38px;width:38px;height:38px;border-radius:10px;color:#899AAF;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pr-plus:active,.pr-mchip:active{background:#1C2D46}
.pr-mchip{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;flex:none;height:32px;margin-left:auto;padding:0 8px 0 12px;border-radius:16px;background:#162539;color:#B9C5D6;font:500 13px/1 'Noto Sans KR',system-ui,sans-serif;cursor:pointer;max-width:44vw;-webkit-tap-highlight-color:transparent}
.pr-mchip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pr-mchip i{display:flex;align-items:center;color:#6F82A0}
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
  draw: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.5"></rect><circle cx="9" cy="10" r="1.8"></circle><path d="M21 16l-5-5-9 9"></path></svg>',
  prev: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg>',
  next: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg>',
  stop: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>',
};

// Model notes for the picker. Matched against the connection's model id (first match wins).
// r = USD per 1M tokens [input, cache read, output]; promo = [rates, 'YYYY-MM-DD' last day].
const MODEL_INFO = [
  { k: 'gemini-4-carbon', g: 'GEMINI', n: 'Gemini 4 Carbon', r: [4, 0.2, 20], d: '깊이 있는 추론과 뛰어난 맥락 이해가 돋보여요. 복잡한 세계관과 긴 호흡의 이야기에 추천해요.' },
  { k: 'gemini-4-argon', g: 'GEMINI', n: 'Gemini 4 Argon', r: [4, 0.2, 20], d: '복잡한 설정과 다양한 인물 관계를 함께 고려해요. 여러 사건이 얽힌 이야기를 즐기기에 좋아요.' },
  { k: 'gemini-4-neon', g: 'GEMINI', n: 'Gemini 4 Neon', r: [3, 0.15, 15], d: '뛰어난 이해력과 빠른 응답 속도를 고루 갖췄어요. 몰입감 있는 장편 대화를 즐기고 싶을 때 추천해요.' },
  { k: 'gemini-4-hydrogen', g: 'GEMINI', n: 'Gemini 4 Hydrogen', r: [1.5, 0.075, 7.5], d: '가볍고 빠른 Gemini 4예요. 일상 대화나 기억 요약 같은 보조 작업에 잘 어울려요.' },
  { k: 'gemini-3.8-flash', g: 'GEMINI', n: 'Gemini 3.8 Flash', r: [1.5, 0.15, 7.5], promo: [[0.75, 0.075, 3.75], '2026-12-31'], d: '한층 향상된 추론 능력과 빠른 반응 속도를 갖췄어요. 복잡한 상황에서도 경쾌한 전개를 즐기기 좋아요.' },
  { k: 'gemini-3.7-flash', g: 'GEMINI', n: 'Gemini 3.7 Flash', r: [1.5, 0.15, 7.5], promo: [[0.75, 0.075, 3.75], '2026-12-31'], d: '빠른 응답과 다단계 추론을 함께 갖춘 Flash 모델이에요.' },
  { k: 'gemini-3.5-flash', g: 'GEMINI', n: 'Gemini 3.5 Flash', r: [1.5, 0.15, 9], d: '빠른 응답과 자연스러운 이야기 전개가 매력적이에요. 일상부터 다양한 상황극까지 두루 어울려요.' },
  { k: 'gemini-3.1-pro', g: 'GEMINI', n: 'Gemini 3.1 Pro', r: [2, 0.2, 12], d: '여러 인물이 얽힌 장면과 촘촘한 설정에 강해요.' },
  { k: 'gemini-3.1-flash-lite', g: 'GEMINI', n: 'Gemini 3.1 Flash-Lite', r: [0.25, 0.025, 1.5], d: '가볍고 경제적인 모델이에요. 간단한 대화나 번역, 기억 요약과 정리에 추천해요.' },
  { k: 'gemini-3-flash', g: 'GEMINI', n: 'Gemini 3 Flash', r: [0.5, 0.05, 3], d: '빠른 처리에 중점을 둔 경량 모델이에요.' },
  { k: 'gemini-2.5-pro', g: 'GEMINI', n: 'Gemini 2.5 Pro', r: [1.25, 0.125, 10], d: '이전 세대 안정판이라 결과가 고르게 나와요.' },
  { k: 'gemini-2.5-flash', g: 'GEMINI', n: 'Gemini 2.5 Flash', r: [0.3, 0.03, 2.5], d: '저렴한 이전 세대 경량 모델이에요.' },
  { k: 'fable-5', g: 'CLAUDE', n: 'Claude Fable 5.2', r: [8, 0.2, 40], d: '서사의 깊이와 몰입이 가장 뛰어나요. 대신 가장 비싸요.' },
  { k: 'opus-5', g: 'CLAUDE', n: 'Claude Opus 5.5', r: [4, 0.2, 20], d: '섬세한 감정선과 입체적인 인물 표현을 즐기기에 좋아요. 캐릭터와의 깊은 교감과 몰입감을 원할 때 추천해요.' },
  { k: 'opus-4', g: 'CLAUDE', n: 'Claude Opus 4.7', r: [5, 0.5, 25], d: '긴 글의 흐름과 세부적인 설정을 이어가는 데 강해요. 풍부한 묘사와 차분한 서사를 즐기고 싶을 때 추천해요.' },
  { k: 'sonnet-5', g: 'CLAUDE', n: 'Claude Sonnet 5.5', r: [2, 0.1, 10], d: '품질과 가격의 균형이 좋아요. 매일 쓰는 장편 대화에 무난해요.' },
  { k: 'haiku-5', g: 'CLAUDE', n: 'Claude Haiku 5.5', r: [0.1, 0.01, 0.5], d: '아주 저렴하고 빨라요. 요약 같은 보조 작업용이에요.' },
  { k: 'deepseek-v4-pro', g: 'DEEPSEEK', n: 'DeepSeek V4 Pro', r: [1.32, 0.044, 3.96], d: '캐시가 맞으면 입력이 아주 싸요. 긴 대화를 저렴하게 이어가기 좋아요.' },
  { k: 'deepseek', g: 'DEEPSEEK', n: 'DeepSeek V4.1 Flash', r: [0.3, 0.006, 1.2], d: '빠른 응답과 저렴한 비용이 매력적이에요. 부담 없이 많은 대화를 나누거나 보조 작업에 활용하기 좋아요.' },
];
function modelInfo(model, provider) {
  const m = (String(model || '') + ' ' + String(provider || '')).toLowerCase().replace(/(\d)-(\d)/g, '$1.$2');
  const raw = String(model || '').toLowerCase();
  for (const row of MODEL_INFO) {
    if (row.k === 'deepseek' && !/flash/.test(m)) continue;
    if (m.includes(row.k) || raw.includes(row.k)) {
      let r = row.r; let off = 0;
      if (row.promo && new Date().toISOString().slice(0, 10) <= row.promo[1]) {
        r = row.promo[0];
        off = Math.round((1 - r[2] / row.r[2]) * 100);
      }
      return { group: row.g, name: row.n, r, off, desc: row.d };
    }
  }
  return null;
}
const CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"></path></svg>';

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

  function nativeSwipe(messageId) {
    const el = ctx.dom.findMessageElement ? ctx.dom.findMessageElement(messageId) : null;
    const counter = el && el.querySelector('[class*="_controls_"] > [class*="_counter_"]');
    if (!counter) return null;
    const box = counter.parentElement;
    const buttons = box.querySelectorAll(':scope > button');
    const m = (counter.textContent || '').match(/(\d+)\s*\/\s*(\d+)/);
    if (!m || buttons.length < 2) return null;
    return { cur: +m[1], total: +m[2], prev: buttons[0], next: buttons[buttons.length - 1] };
  }
  // One row per message: actions on the left (newest reply only), price on the right.
  function rowHtml(messageId, isLast, isBusy) {
    const r = receipts.get(messageId);
    let left = '';
    const sw = nativeSwipe(messageId);
    const pager = sw && sw.total > 1
      ? `<span class="pr-pager"><button type="button" data-act="prev" aria-label="이전 답변"${sw.prev.disabled ? ' disabled' : ''}>${ICON.prev}</button><span>${sw.cur}/${sw.total}</span><button type="button" data-act="next" aria-label="다음 답변"${sw.next.disabled ? ' disabled' : ''}>${ICON.next}</button></span>`
      : '';
    if (isLast) {
      left = isBusy
        ? (hostStopButton()
          ? `<div class="pr-acts"><button type="button" class="pr-act stop" data-act="stop" aria-label="생성 멈추기">${ICON.stop}멈추기</button><span class="pr-busy">쓰는 중…</span></div>`
          : `<div class="pr-acts"><span class="pr-busy">요청 보내는 중…</span></div>`)
        : `<div class="pr-acts">
            <button type="button" class="pr-act" data-act="regen" aria-label="다시 생성">${ICON.regen}</button>
            <button type="button" class="pr-act" data-act="cont" aria-label="이어쓰기">${ICON.cont}</button>
            <button type="button" class="pr-act" data-act="copy" aria-label="복사">${ICON.copy}</button>
            <button type="button" class="pr-act" data-act="draw" aria-label="삽화 그리기">${ICON.draw}</button>
            ${pager}
          </div>`;
    } else if (pager) {
      left = `<div class="pr-acts">${pager}</div>`;
    }
    const chip = r ? `<button type="button" class="pr-chip" data-act="receipt" aria-label="영수증 보기">${esc(r.costKrw === null ? n(r.outputTokens) + '토큰' : won(r.costKrw))}${RECEIPT_ICON}</button>` : '';
    if (!left && !chip) return '';
    return `<div class="pr-chip-row">${left}${chip}</div>`;
  }

  function placeRow(messageId, isLast, isBusy) {
    const r = receipts.get(messageId);
    const swp = nativeSwipe(messageId);
    const sig = `${swp ? swp.cur + '/' + swp.total + (swp.next.disabled ? 'd' : '') : '-'}|${r ? r.costKrw : 'x'}|${isLast ? 1 : 0}|${isLast && isBusy ? (hostStopButton() ? 2 : 1) : 0}`;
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
        else if (act === 'prev' || act === 'next') {
          const sw = nativeSwipe(messageId);
          const b = sw && (act === 'prev' ? sw.prev : sw.next);
          // Goes through the same click guard as Lumiverse's own arrows (asks before a paid reply).
          if (b && !b.disabled) b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
        else if (act === 'draw') askDraw();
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
      if (!w.isConnected || (id !== lastId && !receipts.has(id) && !nativeSwipe(id))) { try { ctx.dom.uninject(w); } catch (e) {} chips.delete(id); }
    }
    for (const id of receipts.keys()) placeRow(id, id === lastId, isBusy);
    for (const c of document.querySelectorAll('[data-message-id] [class*="_controls_"] > [class*="_counter_"]')) {
      const host = c.closest('[data-message-id]');
      const id = host && host.getAttribute('data-message-id');
      if (id && id !== lastId && !receipts.has(id)) placeRow(id, false, false);
    }
    if (lastId) placeRow(lastId, true, isBusy);
  }
  function queueScan() {
    if (typeof updateChip === 'function') { try { updateChip(); updatePlus(); updateHeader(); } catch (e) {} }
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




  // ── Illustration via the image connection set up in Lumiverse (e.g. NovelAI) ──
  let drawing = false;
  let drawEl = null;
  function closeDraw() { if (drawEl) { ctx.dom.uninject(drawEl); drawEl = null; } }
  function drawSheet(inner) {
    closeDraw();
    drawEl = ctx.dom.inject(document.body, `
<div class="pr-sheet-wrap" role="dialog" aria-modal="true" aria-label="삽화">
  <button type="button" class="pr-sheet-close" aria-label="닫기"></button>
  <div class="pr-sheet">
    <div class="pr-handle"></div>
    <div class="pr-top"><span class="pr-title">삽화</span></div>
    ${inner}
  </div>
</div>`, 'beforeend');
    const c = drawEl.querySelector('.pr-sheet-close');
    c.addEventListener('click', closeDraw);
    c.addEventListener('touchmove', closeDraw, { passive: true });
  }
  function askDraw() {
    if (drawing) { toast('이미 그리는 중이에요.'); return; }
    confirmThen(null, '지금 장면을 그릴까요?', '루미버스에 연결한 그림 모델(NovelAI 등)로 그려요. Anlas 같은 그림 이용료가 쓰일 수 있어요.', '그리기', () => {
      drawing = true;
      drawSheet('<div class="pr-drawing">그리는 중… 창을 닫아도 계속 그려요</div>');
      const m = (location.pathname || '').match(/\/chat\/([^/?#]+)/);
      ctx.sendToBackend({ type: 'draw', chatId: m ? decodeURIComponent(m[1]) : null });
    }, true);
  }
  // ── Entry splash: waves rise and fade, once per app launch. Tap to skip. ──
  function playSplash() {
    if (window.__prSplashPlayed) return;
    window.__prSplashPlayed = true;
    // Extensions load after the app draws. If we're late, a splash would cover a
    // screen the user is already using, so skip it.
    if (typeof performance !== 'undefined' && performance.now() > 4000) return;
    const vw = Math.max(320, window.innerWidth || 390);
    const vh = Math.max(480, window.innerHeight || 844);
    const layers = [
      { top: 0, period: 200, a: 6, fill: '#0E1B2E', stroke: '#3E5878', speed: 18, delay: 0.05 },
      { top: 30, period: 260, a: 8, fill: '#12253D', stroke: '#5B7BC9', speed: 24, delay: 0.2 },
      { top: 64, period: 320, a: 10, fill: '#152D4B', stroke: '#8FA3C4', speed: 30, delay: 0.35 },
      { top: 102, period: 380, a: 12, fill: '#183457', stroke: '#B9C5D6', speed: 38, delay: 0.5 },
    ];
    const H = vh; // tall enough to reach the bottom edge
    const svgs = layers.map((L) => {
      const w = Math.ceil((vw + L.period * 2) / L.period) * L.period; // whole periods => seamless drift
      const base = 14;
      let d = '';
      const step = L.period / 24;
      for (let x = 0; x <= w + 0.01; x += step) {
        const y = base - Math.sin((x / L.period) * Math.PI * 2) * (L.a / 2);
        d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      const dur = (L.period / L.speed).toFixed(2);
      return `<div class="pr-lw" style="top:${L.top}px;animation-delay:${L.delay}s"><svg aria-hidden="true" width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" preserveAspectRatio="none" style="width:${w}px;animation-duration:${dur}s;--p:-${L.period}px"><path d="${d} L${w} ${H} L0 ${H} Z" fill="${L.fill}"></path><path d="${d}" fill="none" stroke="${L.stroke}" stroke-width="1.3" stroke-linecap="round" opacity="0.8"></path></svg></div>`;
    }).join('');
    let el;
    try { el = ctx.dom.inject(document.body, `<div class="pr-splash" aria-hidden="true"><div class="pr-sea">${svgs}</div></div>`, 'beforeend'); } catch (e) { return; }
    const box = el.querySelector('.pr-splash');
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      if (box) box.classList.add('out');
      setTimeout(() => { try { ctx.dom.uninject(el); } catch (e) {} }, 650);
    };
    if (box) box.addEventListener('click', finish);
    setTimeout(finish, 3200);
  }
  playSplash();

  // ── Block the sideways finger swipe that makes a new reply ──
  // Swiping left on the newest reply's last version asks Lumiverse for a fresh (paid) reply.
  // We let ordinary browsing between versions through and stop only that case.
  let sw = null;
  const swStart = (e) => {
    if (e.touches.length !== 1) { sw = null; return; }
    const card = e.target.closest && e.target.closest('[data-message-id]');
    sw = card ? { card, x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, dy: 0 } : null;
  };
  const swMove = (e) => {
    if (!sw || e.touches.length !== 1) return;
    sw.dx = e.touches[0].clientX - sw.x;
    sw.dy = e.touches[0].clientY - sw.y;
  };
  const swEnd = (e) => {
    const g = sw; sw = null;
    if (!g) return;
    if (!(Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) >= 10 && g.dx < 0)) return;
    const counter = g.card.querySelector('[class*="_counter_"]');
    const m = counter ? (counter.textContent || '').match(/(\d+)\s*\/\s*(\d+)/) : null;
    const atLast = !m || m[1] === m[2];
    if (!atLast) return;
    e.stopPropagation();
    toast('새 답변은 ↻ 버튼으로 만들어요.');
  };
  document.addEventListener('touchstart', swStart, { capture: true, passive: true });
  document.addEventListener('touchmove', swMove, { capture: true, passive: true });
  document.addEventListener('touchend', swEnd, { capture: true, passive: true });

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
    const groups = new Map();
    for (const p of list) {
      const info = modelInfo(p.model, p.provider);
      const g = info ? info.group : '기타';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push({ p, info });
    }
    const order = ['GEMINI', 'CLAUDE', 'DEEPSEEK', '기타'];
    let html = '';
    for (const g of order) {
      const items = groups.get(g);
      if (!items) continue;
      html += `<div class="pr-mg">${esc(g)}</div>`;
      for (const { p, info } of items) {
        const krw = info ? ((tk.inp * info.r[0] + tk.out * info.r[2]) / 1e6) * fx : null;
        const title = info ? info.name : (p.name || p.model);
        html += `<button type="button" class="pr-m${p.id === activeId ? ' on' : ''}" data-id="${esc(p.id)}" data-name="${esc(title)}">
          <span class="bd">
            <span class="t"><b>${esc(title)}</b>${krw === null ? '' : ` <span class="p">· 약 ${won(krw)}</span>`}${info && info.off ? `<span class="off">${info.off}% 할인</span>` : ''}</span>
            <span class="d">${esc(info ? info.desc : (p.model || '') + ' · 단가 정보가 없어요.')}</span>
          </span>
          <span class="ck">${p.id === activeId ? CHECK : ''}</span>
        </button>`;
      }
    }
    modelsEl = ctx.dom.inject(document.body, `
<div class="pr-sheet-wrap pr-models" role="dialog" aria-modal="true" aria-label="모델 선택">
  <button type="button" class="pr-sheet-close" aria-label="닫기"></button>
  <div class="pr-sheet">
    <div class="pr-drag"><div class="pr-handle"></div><div class="pr-top"><span class="pr-title">모델</span></div></div>
    <div class="pr-mscroll">${html}
      <p class="pr-note" style="margin:14px 0 6px">${tk.real ? '직전 답변 크기로 계산한 예상 금액' : '입력 1만 · 출력 2천 토큰 기준 예상 금액'} · 캐시 할인 전</p>
    </div>
  </div>
</div>`, 'beforeend');
    const closeBtn = modelsEl.querySelector('.pr-sheet-close');
    closeBtn.addEventListener('click', closeModels);
    closeBtn.addEventListener('touchmove', closeModels, { passive: true });
    closeBtn.addEventListener('wheel', closeModels, { passive: true });
    const panel = modelsEl.querySelector('.pr-sheet');
    const scroller = modelsEl.querySelector('.pr-mscroll');
    // Drag the sheet: up to expand, down to shrink or close. Works from the handle,
    // or from the list when it is scrolled to the top.
    let y0 = 0, h0 = 0, dragging = false, moved = 0;
    const start = (y) => { y0 = y; h0 = panel.getBoundingClientRect().height; dragging = true; moved = 0; panel.style.transition = 'none'; };
    const move = (y) => {
      if (!dragging) return;
      moved = y - y0;
      const vh = window.innerHeight;
      panel.style.height = Math.max(120, Math.min(vh * 0.94, h0 - moved)) + 'px';
    };
    const end = () => {
      if (!dragging) return;
      dragging = false;
      panel.style.transition = '';
      const vh = window.innerHeight;
      const h = panel.getBoundingClientRect().height;
      panel.style.height = '';
      if (h < vh * 0.35 || moved > 160) { closeModels(); return; }
      panel.classList.toggle('full', h > vh * 0.75);
    };
    const drag = modelsEl.querySelector('.pr-drag');
    drag.addEventListener('touchstart', (e) => start(e.touches[0].clientY), { passive: true });
    drag.addEventListener('touchmove', (e) => move(e.touches[0].clientY), { passive: true });
    drag.addEventListener('touchend', end);
    drag.addEventListener('mousedown', (e) => { start(e.clientY); const mm = (ev) => move(ev.clientY); const mu = () => { end(); window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', mu); }; window.addEventListener('mousemove', mm); window.addEventListener('mouseup', mu); });
    let ly = 0, fromTop = false;
    scroller.addEventListener('touchstart', (e) => { ly = e.touches[0].clientY; fromTop = scroller.scrollTop <= 0; }, { passive: true });
    scroller.addEventListener('touchmove', (e) => {
      const y = e.touches[0].clientY;
      if (!dragging && fromTop && y - ly > 8 && scroller.scrollTop <= 0) start(ly);
      if (dragging) move(y);
    }, { passive: true });
    scroller.addEventListener('touchend', end);
    scroller.addEventListener('click', (e) => {
      if (Math.abs(moved) > 8) { moved = 0; return; }
      const b = e.target.closest && e.target.closest('.pr-m');
      if (!b) return;
      const id = b.getAttribute('data-id');
      if (id === activeId) { closeModels(); return; }
      if (busy()) { toast('답변을 쓰는 중에는 바꿀 수 없어요.'); return; }
      const name = b.getAttribute('data-name') || '';
      closeModels();
      Promise.resolve()
        .then(() => (api.setActiveAcknowledged ? api.setActiveAcknowledged(id) : api.setActive(id)))
        .then(() => { toast(`${name}(으)로 바꿨어요.`); updateChip(); })
        .catch((err) => toast(String(err && err.message || err).includes('PERMISSION') ? '확장 권한에서 "generation"을 허용해 주세요.' : '바꾸지 못했어요.'));
    });
    return true;
  }

  // Model chip at the right end of the composer icon row.
  const SWAP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h14l-3-3M20 16H6l3 3"></path></svg>';
  let chipEl = null;
  function activeLabel() {
    const api = ctx.connections;
    if (!api || typeof api.list !== 'function') return null;
    try {
      const a = api.getActive && api.getActive();
      const p = (api.list() || []).find((x) => x.id === (a && a.activeProfileId));
      if (!p) return null;
      const info = modelInfo(p.model, p.provider);
      return info ? info.name.replace(/^(Gemini|Claude|DeepSeek)\s+/, '') : (p.name || p.model);
    } catch (e) { return null; }
  }
  function updateChip() {
    const label = activeLabel();
    const mount = document.querySelector('[data-component="InputArea"] [data-spindle-mount="chat_actions"]');
    if (!label || !mount) { if (chipEl && !chipEl.isConnected) chipEl = null; return; }
    if (chipEl && chipEl.isConnected && chipEl.parentElement === mount) {
      const sp = chipEl.querySelector('.pr-mchip span');
      if (sp && sp.textContent !== label) sp.textContent = label;
      return;
    }
    if (chipEl) { try { ctx.dom.uninject(chipEl); } catch (e) {} }
    chipEl = ctx.dom.inject(mount, `<button type="button" class="pr-mchip" aria-label="모델 바꾸기"><span>${esc(label)}</span><i>${SWAP}</i></button>`, 'beforeend');
    chipEl.style.display = 'contents';
    chipEl.addEventListener('click', (e) => { e.stopPropagation(); openModels(); });
  }
  const PLUS = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>';
  let plusEl = null;
  function updatePlus() {
    const bar = document.querySelector('[data-component="InputArea"] [class*="_actionBar_"]');
    const attach = document.querySelector('[data-component="InputArea"] [class*="_attachBtn_"]:not([class*="_sttBtn_"])');
    if (!bar || !attach) return;
    if (plusEl && plusEl.isConnected && plusEl.parentElement === bar) return;
    if (plusEl) { try { ctx.dom.uninject(plusEl); } catch (e) {} }
    plusEl = ctx.dom.inject(bar, `<button type="button" class="pr-plus" aria-label="사진·파일 첨부">${PLUS}</button>`, 'afterbegin');
    plusEl.style.display = 'contents';
    plusEl.addEventListener('click', (e) => {
      e.stopPropagation();
      const a = document.querySelector('[data-component="InputArea"] [class*="_attachBtn_"]:not([class*="_sttBtn_"])');
      if (a) a.click(); // opens Lumiverse's own file picker
    });
  }
  // Header buttons that stand in for the floating edge tabs.
  const HDR_DRAWER = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"></path><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"></path></svg>';
  const HDR_PORTRAIT = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4.5 21a7.5 7.5 0 0 1 15 0"></path></svg>';
  let hdrEl = null;
  function updateHeader() {
    // Sit next to Lumiverse's own header icons (select / jump to top / list).
    const mount = document.querySelector('[class*="_nativeDockActions_"]');
    const drawerTab = document.querySelector('[class*="_drawerTab_"]');
    const portraitTab = document.querySelector('[class*="_portraitTab_"]');
    if (!mount || (!drawerTab && !portraitTab)) { document.documentElement.classList.remove('pr-hdr'); return; }
    const want = (drawerTab ? 'd' : '') + (portraitTab ? 'p' : '');
    if (hdrEl && hdrEl.isConnected && hdrEl.parentElement === mount && hdrEl.getAttribute('data-want') === want) return;
    if (hdrEl) { try { ctx.dom.uninject(hdrEl); } catch (e) {} }
    hdrEl = ctx.dom.inject(mount, `${portraitTab ? `<button type="button" class="pr-hbtn" data-h="portrait" aria-label="캐릭터 초상화">${HDR_PORTRAIT}</button>` : ''}${drawerTab ? `<button type="button" class="pr-hbtn" data-h="drawer" aria-label="메뉴 열기">${HDR_DRAWER}</button>` : ''}`, 'beforeend');
    hdrEl.style.display = 'contents';
    hdrEl.setAttribute('data-want', want);
    hdrEl.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-h]');
      if (!b) return;
      e.stopPropagation();
      const t = document.querySelector(b.getAttribute('data-h') === 'drawer' ? '[class*="_drawerTab_"]' : '[class*="_portraitTab_"]');
      if (t) t.click();
    });
    document.documentElement.classList.add('pr-hdr');
  }
  let connUnsub = null;
  try { if (ctx.connections && ctx.connections.subscribe) connUnsub = ctx.connections.subscribe(() => updateChip()); } catch (e) {}

  // ── Reroll guard ──
  // The › arrow on the newest reply (and a long press on it) starts a paid generation.
  // Catch it before Lumiverse sees it and ask first. Plain swipe browsing is untouched.
  let bypass = false;
  let confirmEl = null;
  function swipeNext(target) {
    const btn = target && target.closest && target.closest('button');
    if (!btn) return null;
    const box = btn.parentElement;
    const counter = box && box.querySelector(':scope > [class*="_counter_"]');
    if (!counter) return null;
    const buttons = box.querySelectorAll(':scope > button');
    if (buttons[buttons.length - 1] !== btn) return null; // only the › button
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
    if (payload && payload.type === 'drawn') {
      drawing = false;
      if (payload.error) {
        drawSheet(`<p class="pr-confirm-msg" style="text-align:center">${esc(payload.error)}</p>`);
      } else if (payload.url) {
        drawSheet(`<img class="pr-draw-img" src="${esc(payload.url)}" alt="삽화"><p class="pr-note">길게 누르면 사진에 저장할 수 있어요.</p>`);
      }
      return;
    }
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

  const cm = (location.pathname || '').match(/\/chat\/([^/?#]+)/);
  ctx.sendToBackend({ type: 'need_receipts', chatId: cm ? decodeURIComponent(cm[1]) : undefined });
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
    closeDraw();
    if (connUnsub) { try { connUnsub(); } catch (e) {} }
    if (chipEl) { try { ctx.dom.uninject(chipEl); } catch (e) {} }
    if (plusEl) { try { ctx.dom.uninject(plusEl); } catch (e) {} }
    if (hdrEl) { try { ctx.dom.uninject(hdrEl); } catch (e) {} }
    document.documentElement.classList.remove('pr-hdr');
    document.removeEventListener('pointerdown', onPointerDown, true);
    document.removeEventListener('touchstart', swStart, true);
    document.removeEventListener('touchmove', swMove, true);
    document.removeEventListener('touchend', swEnd, true);
    document.removeEventListener('click', onClick, true);
    removeStyle(); removeFontStyle(); removeFontImport();
    ctx.dom.cleanup();
  };
}
