/* NAWA | نواة — assistant client
   Talks to the Cloudflare Worker that runs the Reflection Partner, and falls
   back to a reply built by fixed rules from the same answers the 30-day plan
   uses when the Worker is down or the daily free allowance is spent. The page
   never pretends a rule-based reply came from the model. */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE;

  var ENDPOINT = 'https://nawa-assistant.rana-nawa.workers.dev/';
  var MAX_TURNS = 30;

  var SUGGESTIONS = [
    'إيه أول حاجة أعملها؟',
    'إزاي أعرف إني بختار صح؟',
    'خايف أفشل، أعمل إيه؟'
  ];

  function answers() {
    try {
      return (global.NAWA_PLAN && global.NAWA_PLAN.readAnswers()) || {};
    } catch (e) {
      return {};
    }
  }

  function optionLabel(modId, qId, id) {
    if (!id) return '';
    var mod = K.moduleById(modId);
    if (!mod) return '';
    var q = null;
    (mod.questions || []).forEach(function (x) { if (x.id === qId) q = x; });
    if (!q) return '';
    var list = K.optionList(q) || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i].ar || list[i].label || '';
    }
    return '';
  }

  /* everything the assistant is allowed to know: the answers already stored in
     this browser, nothing else. It is sent with the question and not kept. */
  function profile() {
    var a = answers();
    var s = K.Store.get();
    var saved = (s.savedQuestions && s.savedQuestions[0]) ? s.savedQuestions[0].text : '';
    return {
      goal: a.goal || '',
      step: a.step || '',
      values: a.valueLabels || [],
      obstacles: a.obstacleLabels || [],
      skills: a.skillLabels || [],
      interests: a.interests || [],
      directions: a.dirLabels || [],
      strengths: a.strengths || [],
      readiness: typeof a.readiness === 'number' ? a.readiness : null,
      failure: optionLabel('patterns', 'p3', a.failure),
      savedQuestion: saved
    };
  }

  function hasAnswers() {
    var p = profile();
    return !!(p.goal || p.step || p.values.length || p.obstacles.length ||
      p.skills.length || p.interests.length || p.directions.length);
  }

  function ask(question, history) {
    var controller = global.AbortController ? new global.AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, 30000) : null;
    function done() { if (timer) clearTimeout(timer); }

    return fetch(ENDPOINT, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: question,
        history: history || [],
        profile: profile()
      }),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok || !data || !data.reply) {
          var err = new Error((data && data.message) || 'المساعد مش راد دلوقتي.');
          err.code = (data && data.error) || ('http_' + res.status);
          throw err;
        }
        return data.reply;
      });
    }).then(function (reply) {
      done();
      return reply;
    }, function (err) {
      done();
      throw err;
    });
  }

  /* why the model did not answer, in the visitor's words */
  function reason(err) {
    var code = err && err.code;
    if (code === 'limit') return 'المساعد وصل لحد الاستخدام المجاني النهارده.';
    if (code === 'rate') return 'بعثت أسئلة كتير في وقت قصير.';
    if (code === 'origin') return 'المساعد رفض الطلب.';
    if (code === 'empty') return 'مفيش سؤال.';
    return 'المساعد مش راد دلوقتي.';
  }

  /* the same answers, read by fixed rules. No model, no server, no guessing:
     if an answer is missing it says so instead of inventing one. */
  function fallbackReply() {
    var p = profile();
    var bits = [];

    if (p.goal) bits.push('هدفك اللي كتبته: «' + p.goal + '».');
    else bits.push('لسه مفيش هدف مكتوب في المحطة السابعة، وده أول حاجة تنفع تبدأ بيها.');

    if (p.values.length) {
      bits.push('وأول قيمة عندك «' + p.values[0] + '»، فاسأل نفسك: الخطوة دي بتخدمها ولا لأ؟');
    }
    if (p.obstacles.length) {
      bits.push('وأول عقبة اخترتها «' + p.obstacles[0] + '»، فخلي الخطوة أصغر من إن العقبة دي توقفها.');
    }
    if (p.step) bits.push('وأصغر خطوة كتبتها: «' + p.step + '».');

    bits.push('السؤال: إيه أصغر نسخة من الخطوة دي تقدر تعملها في ٢٠ دقيقة؟');
    return bits.join(' ');
  }

  global.NAWA_ASSISTANT = {
    endpoint: ENDPOINT,
    maxTurns: MAX_TURNS,
    suggestions: SUGGESTIONS,
    profile: profile,
    hasAnswers: hasAnswers,
    ask: ask,
    reason: reason,
    fallbackReply: fallbackReply
  };
})(window);
