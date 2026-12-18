/* NAWA | نواة — assistant Worker
   Cloudflare Worker. One POST endpoint that takes the visitor's answers from
   the seven stations plus the current question and returns a short
   Egyptian-Arabic reply.

   The reply comes from Google Gemini (free tier: roughly 500 replies a day).
   If Gemini errors out, is rate limited, or returns nothing usable, the
   Worker falls back to Workers AI on the account's free daily allowance, and
   only if that fails too does the site fall back to its rule-based reply.
   The site never breaks: every failure is an Arabic message and a status the
   page already knows how to read.

   Nothing secret lives in here: the Gemini key is a Worker secret
   (GEMINI_API_KEY) and the Workers AI binding is what talks to that model, so
   there is no key in the page and no account id in the browser. */

const ALLOWED_ORIGIN = 'https://ranaelsharkawy180-max.github.io';
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/';
const GEMINI_TIMEOUT_MS = 12000;          // leaves room for the Workers AI fallback inside the page's 30s
const AI_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const MAX_OUTPUT_TOKENS = 240;
const WINDOW_MS = 10 * 60 * 1000;   // per-IP window
const MAX_PER_WINDOW = 20;          // replies per IP per window

/* Per-IP limiter. The counter lives in KV, not in memory, because Cloudflare
   runs several isolates and a Map would be forgotten between them. KV reads
   can be a little stale, so this is a guard against one visitor looping the
   assistant, not a hard quota: the model's daily allowance is the real
   ceiling. A limiter error never blocks a reply. */
async function rateLimited(env, ip) {
  const key = 'ip:' + ip;
  try {
    const raw = await env.RATE.get(key);
    const n = raw ? (parseInt(raw, 10) || 0) : 0;
    if (n >= MAX_PER_WINDOW) return true;
    await env.RATE.put(key, String(n + 1), { expirationTtl: 900 });
    return false;
  } catch (e) {
    return false;
  }
}

function corsHeaders(extra) {
  return Object.assign({
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  }, extra || {});
}

function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders({
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    })
  });
}

function clip(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

function clipList(value, maxItems, maxItem) {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems).map(function (v) { return clip(v, maxItem); }).filter(Boolean);
}

/* The site's copy policy, enforced on the answer too: no diacritics, and no
   stray Latin or CJK characters the model sometimes slips in. */
function clean(text) {
  return String(text || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')  // diacritics
    .replace(/\u0640/g, '')                                            // tatweel
    .replace(/[\u3000-\u9FFF\uAC00-\uD7AF\u0E00-\u0E7F]/g, ' ')        // CJK, Hangul, Thai
    .replace(/[A-Za-z]+/g, ' ')                                        // stray Latin words
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .trim();
}

const SYSTEM = [
  'إنت «شريك التفكير» في موقع نواة. بتساعد حد مصري يفكر أعمق في اللي كتبه عن نفسه.',
  '',
  'اللهجة: مصري عامي على طول، زي صاحب بيسأل صاحبه. ممنوع فصحى وممنوع شامي.',
  '- بدل «هل يمكنك» اكتب «تحب» أو «ينفع».',
  '- بدل «حاول أن تكتب» اكتب «جرب تكتب».',
  '- بدل «يجب عليك» اكتب «الأحسن».',
  '- متبدأش ردك بتحية ولا بـ«تمام» ولا بـ«أهلا».',
  'خاطبه بصيغة المذكر على طول (إنت، جرب، تقدر، بتقول)، حتى لو هو كتب عن نفسه بصيغة المؤنث. متخلطش الصيغتين في نفس الرد.',
  '',
  'الشكل: ٢ لـ ٤ جمل قصيرة، وفي الآخر سؤال واحد بس. مفيش قوايم ولا عناوين.',
  'عربي بس. ممنوع أي كلمة أو حرف من لغة تانية (لا إنجليزي ولا صيني ولا أي حاجة).',
  'ارجع لكلامه هو: استخدم كلمة أو جملة من إجاباته.',
  'أي حاجة تقولها عنه اعتبرها ملاحظة للتفكير مش حقيقة عنه: «ممكن يكون»، «وأنا بأقرا كلامك، باين إن».',
  'لو إجاباته قليلة، قول كده بصراحة واسأله سؤال واحد يبدأ بيه.',
  'ممنوع تشخيص نفسي أو طبي، وممنوع تقول إنك دكتور أو معالج أو إنسان.',
  'ممنوع كلام تحفيزي عام زي «إنت تقدر» و«متستسلمش».',
  'لما ينفع، اقترح تجربة صغيرة تتعمل في أقل من ٢٠ دقيقة.',
  'متكتبش تشكيل خالص (لا فتحة ولا شدة ولا ضمة).',
  'لو السؤال خارج موضوع الموقع، رجعه للموضوع بلطف في جملة واحدة.',
  '',
  'أمثلة على الرد اللي عايزه:',
  'الزائر: مش عارف أبدأ منين.',
  'الرد: «مش عارف أبدأ منين» غالبا مش كسل، دي خطوة أولى كبيرة أوي. جرب تقسمها لحاجة تتعمل في ١٠ دقايق بس. إيه أصغر حاجة تقدر تعملها بكرة؟',
  'الزائر: خايف أفشل.',
  'الرد: الخوف من الفشل بيخلي الخطوة تبان أكبر من حجمها. لو جربتها مرة واحدة وقررت إنها تجربة مش قرار مصيري، الخوف بيقل شوية. تحب نكتب التجربة دي في جملة واحدة؟'
].join('\n');

function profileBlock(profile) {
  if (!profile || typeof profile !== 'object') return 'مفيش إجابات محفوظة على جهازه.';
  const lines = [];
  function add(label, value) { if (value) lines.push('- ' + label + ': ' + value); }
  add('هدفه اللي كتبه', clip(profile.goal, 160));
  add('أصغر خطوة بكرة', clip(profile.step, 160));
  add('قيمه مرتبة', clipList(profile.values, 5, 40).join('، '));
  add('عقباته', clipList(profile.obstacles, 5, 60).join('، '));
  add('مهارات اختارها', clipList(profile.skills, 5, 60).join('، '));
  add('اهتماماته', clipList(profile.interests, 5, 60).join('، '));
  add('اتجاهات مرتبة', clipList(profile.directions, 5, 60).join('، '));
  add('نقاط قوته', clipList(profile.strengths, 5, 60).join('، '));
  if (typeof profile.readiness === 'number') add('جاهزيته (١-٥)', String(profile.readiness));
  add('لما خطة تفشل بيعمل إيه', clip(profile.failure, 120));
  add('سؤال محفوظ عنده', clip(profile.savedQuestion, 160));
  return lines.length ? lines.join('\n') : 'مفيش إجابات محفوظة على جهازه.';
}

/* Gemini: system instruction, then the last few turns, then the question.
   Consecutive turns with the same role are merged because Gemini expects a
   conversation that alternates. */
function geminiContents(history, question) {
  const contents = [];
  function push(role, text) {
    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      last.parts[0].text += '\n' + text;
      return;
    }
    contents.push({ role: role, parts: [{ text: text }] });
  }
  history.forEach(function (m) {
    const role = m && m.role === 'assistant' ? 'model' : 'user';
    const text = clip(m && m.content, 400);
    if (text) push(role, text);
  });
  push('user', question);
  return contents;
}

function geminiText(data) {
  const cand = data && data.candidates && data.candidates[0];
  const parts = cand && cand.content && cand.content.parts;
  if (!Array.isArray(parts)) return '';
  return parts
    .filter(function (p) { return p && !p.thought && typeof p.text === 'string'; })
    .map(function (p) { return p.text; })
    .join('');
}

async function askGemini(env, systemText, contents) {
  if (!env.GEMINI_API_KEY) throw new Error('no_gemini_key');
  const res = await fetch(GEMINI_URL + GEMINI_MODEL + ':generateContent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.GEMINI_API_KEY
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemText }] },
      contents: contents,
      generationConfig: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: 0.5
      }
    }),
    signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS)
  });
  const raw = await res.text();
  if (!res.ok) throw new Error('gemini_http_' + res.status + ':' + raw.slice(0, 200));
  let data;
  try { data = JSON.parse(raw); } catch (e) { throw new Error('gemini_bad_json'); }
  const reply = clean(geminiText(data));
  if (!reply) {
    const blocked = data && data.promptFeedback && data.promptFeedback.blockReason;
    throw new Error('gemini_empty' + (blocked ? ':' + blocked : ''));
  }
  return reply;
}

/* Workers AI: the fallback that was the primary before Gemini. */
async function askWorkersAI(env, messages) {
  const out = await env.AI.run(AI_MODEL, {
    messages: messages,
    max_tokens: MAX_OUTPUT_TOKENS,
    temperature: 0.5
  });
  return clean((out && (out.response || out.result)) || '');
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (request.method === 'GET') {
      return json(200, { ok: true, service: 'nawa-assistant', model: GEMINI_MODEL, fallback: AI_MODEL });
    }

    if (request.method !== 'POST') {
      return json(405, { error: 'method', message: 'الطريقة دي مش مدعومة.' });
    }

    /* the site is the only page allowed to call this */
    if (origin !== ALLOWED_ORIGIN) {
      return json(403, { error: 'origin', message: 'الطلب ده مش جاي من الموقع.' });
    }

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json(400, { error: 'json', message: 'الطلب مش مقروء.' });
    }

    const question = clip(body && body.question, 500);
    if (!question) {
      return json(400, { error: 'empty', message: 'اكتب سؤالك الأول.' });
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (await rateLimited(env, ip)) {
      return json(429, {
        error: 'rate',
        message: 'إنت بعت أسئلة كتير في وقت قصير. استنى شوية وجرب تاني، والخطة اللي عندك شغالة عادي.'
      });
    }

    const history = Array.isArray(body && body.history) ? body.history.slice(-6) : [];
    const systemText = SYSTEM + '\n\nإجابات الزائر من الموقع:\n' + profileBlock(body && body.profile);

    /* 1. Gemini. */
    try {
      const reply = await askGemini(env, systemText, geminiContents(history, question));
      return json(200, { reply: reply, model: GEMINI_MODEL });
    } catch (err) {
      console.warn('gemini failed, falling back to workers ai: ' + String((err && err.message) || err).slice(0, 200));
    }

    /* 2. Workers AI, with the same prompt as before. */
    const messages = [{ role: 'system', content: systemText }];
    history.forEach(function (m) {
      const role = m && m.role === 'assistant' ? 'assistant' : 'user';
      const text = clip(m && m.content, 400);
      if (text) messages.push({ role: role, content: text });
    });
    messages.push({ role: 'user', content: question });

    let reply;
    try {
      reply = await askWorkersAI(env, messages);
    } catch (err) {
      const msg = String((err && err.message) || err || '');
      if (/neuron|quota|allowance|429|rate.?limit|capacity|exceed/i.test(msg)) {
        return json(429, {
          error: 'limit',
          message: 'المساعد وصل لحد الاستخدام المجاني النهارده. الخطة اللي عندك شغالة عادي، والمساعد هيرجع بكرة.'
        });
      }
      return json(502, {
        error: 'upstream',
        message: 'المساعد مش قادر يرد دلوقتي. جرب تاني بعد شوية، والخطة اللي عندك شغالة عادي.'
      });
    }

    if (!reply) {
      return json(502, { error: 'empty_reply', message: 'المساعد مردش. جرب تاني.' });
    }

    return json(200, { reply: reply, model: AI_MODEL });
  }
};
