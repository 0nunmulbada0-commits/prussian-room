// Prussian Room — backend (runs in Lumiverse's Spindle worker; `spindle` is a global).
// 1) Applies the Prussian / ultramarine / silver theme.
// 2) Builds a KRW receipt for each assistant reply from the usage Lumiverse saves
//    on the message (extra.usage, extra.generationMetrics) and sends it to the frontend.

/* global spindle */

const FX_KRW_PER_USD = 1350;

// USD per 1M tokens: [input, cache read, output]. Longest/most specific keys first.
// Sources: OpenRouter list (Gemini 4, 2026-12-16), ai.google.dev pricing,
// platform.claude.com pricing, api-docs.deepseek.com pricing (peak rates).
const PRICES = [
  ['gemini-3.8-flash', [1.5, 0.15, 7.5], [[0.75, 0.075, 3.75], '2026-12-31']],
  ['gemini-3.7-flash', [1.5, 0.15, 7.5], [[0.75, 0.075, 3.75], '2026-12-31']],
  ['opus-4-7', [5.0, 0.5, 25.0]],
  ['opus-4.7', [5.0, 0.5, 25.0]],
  ['gemini-4-carbon', [4.0, 0.2, 20.0]],
  ['gemini-4-argon', [4.0, 0.2, 20.0]],
  ['gemini-4-neon', [3.0, 0.15, 15.0]],
  ['gemini-4-hydrogen', [1.5, 0.075, 7.5]],
  ['gemini-3.1-flash-lite', [0.25, 0.025, 1.5]],
  ['gemini-3.1-pro', [2.0, 0.2, 12.0]],
  ['gemini-3.5-flash', [1.5, 0.15, 9.0]],
  ['gemini-3-flash', [0.5, 0.05, 3.0]],
  ['gemini-2.5-flash-lite', [0.1, 0.01, 0.4]],
  ['gemini-2.5-flash', [0.3, 0.03, 2.5]],
  ['gemini-2.5-pro', [1.25, 0.125, 10.0]],
  ['fable-5-2', [8.0, 0.2, 40.0]],
  ['fable-5.2', [8.0, 0.2, 40.0]],
  ['opus-5-5', [4.0, 0.2, 20.0]],
  ['opus-5.5', [4.0, 0.2, 20.0]],
  ['sonnet-5-5', [2.0, 0.1, 10.0]],
  ['sonnet-5.5', [2.0, 0.1, 10.0]],
  ['haiku-5-5', [0.1, 0.01, 0.5]],
  ['haiku-5.5', [0.1, 0.01, 0.5]],
  ['deepseek-v4-pro', [1.32, 0.044, 3.96]],
  ['deepseek-v4.1-flash', [0.3, 0.006, 1.2]],
  ['deepseek-flash', [0.3, 0.006, 1.2]],
];

function priceFor(model) {
  if (!model) return null;
  const m = String(model).toLowerCase();
  for (const [key, p, promo] of PRICES) {
    if (!m.includes(key)) continue;
    if (promo && new Date().toISOString().slice(0, 10) <= promo[1]) return promo[0];
    return p;
  }
  return null;
}

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

// Normalise provider-specific usage fields into one shape.
function readUsage(extra) {
  const u = extra && extra.usage;
  if (!u) return null;
  const raw = u.provider_raw || {};
  const input = num(u.prompt_tokens);
  const output = num(u.completion_tokens);
  const cached = num(
    (raw.prompt_tokens_details && raw.prompt_tokens_details.cached_tokens) ||
    (raw.input_tokens_details && raw.input_tokens_details.cached_tokens) ||
    raw.cache_read_input_tokens ||
    raw.cachedContentTokenCount ||
    raw.prompt_cache_hit_tokens ||
    0
  );
  // Gemini reports thinking separately from candidatesTokenCount; it is billed as output.
  const extraThinking = num(raw.thoughtsTokenCount);
  const reasoning = num(
    (raw.completion_tokens_details && raw.completion_tokens_details.reasoning_tokens) ||
    (raw.output_tokens_details && raw.output_tokens_details.reasoning_tokens) ||
    extraThinking
  );
  const providerCostUsd = typeof raw.cost === 'number' ? raw.cost : null; // OpenRouter
  return { input, output: output + extraThinking, cached: Math.min(cached, input), reasoning, providerCostUsd };
}

function buildReceipt(msg) {
  if (!msg || msg.is_user) return null;
  const extra = msg.extra || {};
  const usage = readUsage(extra);
  if (!usage) return null;
  const gm = extra.generationMetrics || {};
  const model = gm.model || extra.model || '';
  const p = priceFor(model);
  let costUsd = null;
  let fullUsd = null;
  let source = 'none';
  if (usage.providerCostUsd !== null) {
    costUsd = usage.providerCostUsd;
    source = 'provider';
  }
  if (p) {
    const est = ((usage.input - usage.cached) * p[0] + usage.cached * p[1] + usage.output * p[2]) / 1e6;
    fullUsd = (usage.input * p[0] + usage.output * p[2]) / 1e6;
    if (costUsd === null) { costUsd = est; source = 'table'; }
  }
  return {
    messageId: msg.id,
    model,
    provider: gm.provider || '',
    inputTokens: usage.input,
    cachedTokens: usage.cached,
    outputTokens: usage.output,
    reasoningTokens: usage.reasoning,
    durationMs: num(gm.durationMs),
    ttftMs: num(gm.ttft),
    costKrw: costUsd === null ? null : costUsd * FX_KRW_PER_USD,
    fullKrw: fullUsd === null ? null : fullUsd * FX_KRW_PER_USD,
    source,
    fx: FX_KRW_PER_USD,
  };
}

async function sendReceipts(chatId, userId, onlyMessageId) {
  if (!chatId) return;
  try {
    const messages = await spindle.chat.getMessages(chatId);
    const receipts = [];
    for (const m of messages) {
      if (onlyMessageId && m.id !== onlyMessageId) continue;
      const r = buildReceipt(m);
      if (r) receipts.push(r);
    }
    spindle.sendToFrontend({ type: 'receipts', chatId, receipts, replace: !onlyMessageId }, userId);
  } catch (err) {
    spindle.log.warn('receipt read failed: ' + (err && err.message ? err.message : String(err)));
  }
}

let themeVars = null;
async function applyTheme(userId) {
  try {
    if (themeVars) { await spindle.theme.apply({ variables: themeVars }, userId); return; }
    let vars = {};
    try {
      vars = await spindle.theme.generateVariables({ accent: { h: 224, s: 53, l: 40 }, mode: 'dark' });
    } catch (e) {
      vars = {};
    }
    themeVars = Object.assign({}, vars, {
        '--lumiverse-primary': '#304D9C',
        '--lumiverse-bg': '#0A101B',
        '--lumiverse-card-bg': '#111D2D',
        '--lumiverse-text': '#E6EBF3',
        '--lumiverse-prose-dialogue': '#E6EBF3',
        '--lumiverse-prose-italic': '#B9C5D6',
        '--lumiverse-danger': '#E8A3A3',
        '--lumiverse-primary-deep': '#1C2D46',
        '--lumiverse-primary-deep-hover': '#22365A',
        '--lumiverse-primary-deep-contrast': '#E6EBF3',
    });
    await spindle.theme.apply({ variables: themeVars }, userId);
  } catch (err) {
    spindle.log.warn('theme apply failed: ' + (err && err.message ? err.message : String(err)));
  }
}

applyTheme();

// Usage and metrics are written just after GENERATION_ENDED; read a moment later.
spindle.on('GENERATION_ENDED', (payload, userId) => {
  if (!payload || payload.error || !payload.chatId) return;
  const chatId = payload.chatId;
  const messageId = payload.messageId;
  setTimeout(() => sendReceipts(chatId, userId, messageId), 1500);
  setTimeout(() => sendReceipts(chatId, userId, messageId), 5000);
});

spindle.on('CHAT_SWITCHED', (payload, userId) => {
  if (payload && payload.chatId) sendReceipts(payload.chatId, userId);
});

spindle.on('MESSAGE_SWIPED', (payload, userId) => {
  if (payload && payload.chatId && payload.message) sendReceipts(payload.chatId, userId, payload.message.id);
});

spindle.onFrontendMessage(async (payload, userId) => {
  if (!payload || typeof payload !== 'object') return;
  if (payload.type === 'draw') {
    try {
      if (!spindle.imageGen || typeof spindle.imageGen.generateNative !== 'function') throw new Error('이 루미버스 버전은 확장에서 그림 그리기를 지원하지 않아요.');
      let chatId = typeof payload.chatId === 'string' && payload.chatId ? payload.chatId : null;
      if (!chatId) { const active = await spindle.chats.getActive(userId); chatId = active && active.id; }
      if (!chatId) throw new Error('열려 있는 채팅을 찾지 못했어요.');
      const res = await spindle.imageGen.generateNative({ chat_id: chatId, promptMode: 'scene', includeDataUrl: false, userId });
      if (!res || !res.generated) throw new Error(res && res.reason ? '그리지 못했어요: ' + res.reason : '그리지 못했어요.');
      spindle.sendToFrontend({ type: 'drawn', url: res.mediaUrl || res.imageUrl, prompt: res.prompt }, userId);
    } catch (err) {
      const m = String(err && err.message || err);
      let msg = m;
      if (m.includes('PERMISSION')) msg = '확장 권한에서 "image_gen"을 허용해 주세요.';
      else if (/No image generation connection/i.test(m)) msg = '그림 연결이 아직 없어요. 설정 → 그림 생성 연결(Image Gen Connections)에서 NovelAI 연결을 만들고 선택해 주세요.';
      spindle.sendToFrontend({ type: 'drawn', error: msg }, userId);
    }
    return;
  }
  if (payload.type === 'need_receipts') {
    // The host does not replay theme overrides to a freshly loaded screen, so re-apply on every load.
    applyTheme(userId);
    let chatId = payload.chatId;
    if (!chatId) {
      try { const active = await spindle.chats.getActive(userId); chatId = active && active.id; } catch (e) { chatId = null; }
    }
    sendReceipts(chatId, userId);
  }
});

spindle.log.info('Prussian Room backend loaded');
