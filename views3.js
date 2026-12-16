/* NAWA | نواة — derived readings + the journey dashboard */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA;
  var el = K.el, UI = K.UI;

  /* ======================= derived readings =======================
     Everything here reads the user's own answers. No scoring,
     no type labels, no psychological classification.            */

  function picked(modId, qId, list) {
    var a = K.answerOf(modId, qId);
    if (!a || !a.selected) return [];
    return a.selected.map(function (id) { return { id: id, ar: K.labelFrom(list, id) }; });
  }

  function ranked(modId, qId, list) {
    var a = K.answerOf(modId, qId);
    if (!a || !a.order) return [];
    return a.order.map(function (id) { return { id: id, ar: K.labelFrom(list, id) }; });
  }

  function rating(modId, qId) {
    var a = K.answerOf(modId, qId);
    return a && typeof a.value === 'number' ? a.value : null;
  }

  function unsureQuestions() {
    var out = [];
    C.modules.forEach(function (m) {
      m.questions.forEach(function (q) {
        var a = K.answerOf(m.id, q.id);
        if (a && a.unsure) out.push({ module: m.ar, moduleId: m.id, prompt: q.prompt });
      });
    });
    return out;
  }

  function patternTops() {
    var a = K.answerOf('patterns', 'p2');
    if (!a || !a.values) return [];
    var mod = K.moduleById('patterns');
    var q = mod.questions[1];
    var out = [];
    q.statements.forEach(function (st) {
      var v = a.values[st.id];
      if (typeof v === 'number') out.push({ ar: st.ar, value: v });
    });
    out.sort(function (x, y) { return y.value - x.value; });
    return out;
  }

  function insights() {
    var out = [];
    var k2 = picked('know-yourself', 'k2', K.moduleById('know-yourself').questions[1].options);
    if (k2.length) out.push({ text: 'أقرب وصف للي إنت فيه دلوقتي: ' + K.joinAr(k2.map(function (x) { return x.ar; })) + '.', source: 'اعرف نفسك' });

    var vr = ranked('values', 'v2', C.values);
    if (vr.length) out.push({ text: 'أهم قيمة في ترتيبك: ' + vr[0].ar + (vr[1] ? '، وبعدها ' + vr[1].ar : '') + '.', source: 'قيمك' });

    var st = picked('strengths', 's1', C.strengths);
    if (st.length) out.push({ text: 'نقاط القوة اللي سمّيتها: ' + K.joinAr(st.map(function (x) { return x.ar; })) + '.', source: 'نقاط قوتك' });

    var ints = picked('interests', 'i1', C.interests);
    if (ints.length) out.push({ text: 'المجالات اللي بتشدك: ' + K.joinAr(ints.map(function (x) { return x.ar; })) + '.', source: 'اهتماماتك' });

    var tops = patternTops();
    if (tops.length && tops[0].value >= 4) out.push({ text: 'أقرب جملة ليك في الأنماط: «' + tops[0].ar + '» (' + K.arNum(tops[0].value) + ' من ٥).', source: 'أنماطك' });

    var dirs = ranked('directions', 'd2', C.directions);
    if (dirs.length) out.push({ text: 'أول اتجاه في ترتيبك: ' + dirs[0].ar + '.', source: 'اتجاهك' });

    var goal = K.textOf('path', 'g1');
    if (goal) out.push({ text: 'الهدف اللي حددته للـ٣٠ يوم: ' + shorten(goal, 120), source: 'ارسم طريقك' });

    var ready = rating('path', 'g5');
    if (ready !== null && ready <= 2) out.push({ text: 'قيّمت جاهزيتك ' + K.arNum(ready) + ' من ٥. ده مش حكم عليك، ده بيقول إن الخطة محتاجة خطوة أصغر تبدأ بيها.', source: 'ارسم طريقك' });

    var uns = unsureQuestions();
    if (uns.length) out.push({ text: 'علّمت ' + K.arNum(uns.length) + ' سؤال «مش متأكد». دي أول حاجات تستحق ترجع لها.', source: 'كل المحطات' });

    return out;
  }

  function shorten(s, n) {
    s = String(s).replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n) + '…' : s;
  }

  function gaps() {
    var out = [];
    C.modules.forEach(function (m) {
      var s = K.moduleStats(m);
      if (!s.complete) out.push({ module: m, stats: s });
    });
    return out;
  }

  /* ======================= dashboard ======================= */

  function journey() {
    var stats = K.allStats();
    var view = el('div', { class: 'view view--journey' });

    view.appendChild(el('header', { class: 'page-head' },
      el('p', { class: 'eyebrow' }, 'رحلتي'),
      el('h1', { class: 'page-title' }, 'لوحة رحلتك'),
      el('p', { class: 'page-lead' }, 'كل حاجة هنا مبنية على إجاباتك إنت. مفيش درجات، ومفيش تصنيفات نفسية.')
    ));

    /* completeness — the core map replaces the plain ring: same number, more meaning */
    var modsForMap = C.modules.map(function (m) {
      var s = K.moduleStats(m);
      return { num: m.num, pct: s.pct, complete: s.complete };
    });
    var coreWords = K.textOf('know-yourself', 'k1');
    view.appendChild(el('section', { class: 'panel panel--progress' },
      el('div', { class: 'panel__ring' },
        UI.growth({
          modules: modsForMap,
          size: 260,
          showLabels: true,
          core: coreWords ? shorten(coreWords, 70) : null,
          ariaLabel: 'اكتمال البيانات ' + stats.pct + '٪'
        }),
        el('p', { class: 'panel__ring-caption' }, K.arNum(stats.pct) + '٪ مكتمل')),
      el('div', { class: 'panel__body' },
        el('h2', { class: 'panel__title' }, 'قد إيه الصورة مكتملة؟'),
        el('p', {}, 'كل حلقة من الحلقات السبعة هي محطة. الحلقة بتقفل لما تجاوب أسئلتها. النسبة دي بتقيس حاجة واحدة: قد إيه جاوبت على أسئلة الرحلة، مش شخصيتك ولا مستواك.'),
        el('div', { class: 'stat-row' },
          el('div', { class: 'stat' }, el('strong', { text: K.arNum(stats.done) + '/' + K.arNum(stats.total) }), el('span', {}, 'أسئلة اتجاوبت')),
          el('div', { class: 'stat' }, el('strong', { text: K.arNum(stats.completedModules) }), el('span', {}, 'محطات مكتملة')),
          el('div', { class: 'stat' }, el('strong', { text: K.arNum(stats.remainingModules) }), el('span', {}, 'محطات فاضلة'))),
        el('div', { class: 'panel__actions' },
          UI.btn(stats.completedModules ? 'كمّل المحطات' : 'ابدأ أول محطة', { href: '#/discover', variant: 'primary' }),
          UI.btn('خريطتي الداخلية', { href: '#/report', variant: 'quiet' }),
          UI.btn('خطة الـ٣٠ يوم', { href: '#/plan', variant: 'quiet' })))
    ));

    /* modules */
    var rows = el('div', { class: 'rows' });
    C.modules.forEach(function (m) {
      var s = K.moduleStats(m);
      rows.appendChild(el('div', { class: 'row' + (s.complete ? ' is-complete' : '') },
        el('div', { class: 'row__main' },
          el('span', { class: 'row__num', text: m.num }),
          el('div', { class: 'row__text' },
            el('strong', { class: 'row__title' }, m.ar),
            el('span', { class: 'row__sub' }, s.complete ? 'مكتمل' : (s.done ? K.arNum(s.done) + ' من ' + K.arNum(s.total) : 'لسه مبدأنهوش')))),
        el('div', { class: 'row__side' },
          el('div', { class: 'row__bar' }, UI.bar(s.pct, 'تقدم ' + m.ar)),
          el('a', { class: 'link-quiet', href: '#/module/' + m.id }, s.complete ? 'راجع' : (s.done ? 'كمّل' : 'ابدأ')))));
    });
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'المحطات', null), rows));

    /* insights */
    var ins = insights();
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'ملاحظات من إجاباتك', 'جُمل مأخوذة من اللي اخترته وكتبته، مش استنتاجات عن شخصيتك.'),
      ins.length
        ? el('ul', { class: 'insights' }, ins.map(function (i) {
            return el('li', { class: 'insight' },
              el('p', { class: 'insight__text' }, i.text),
              el('span', { class: 'insight__source' }, 'من: ' + i.source));
          }))
        : UI.empty('لسه مفيش حاجة نعرضها', 'أول ما تبدأ تجاوب، هتلاقي هنا اللي إجاباتك بتقوله.', 'ابدأ أول محطة', '#/discover')));

    /* answer chips by area */
    var groups = [
      { title: 'قيمك', list: ranked('values', 'v2', C.values), modId: 'values' },
      { title: 'نقاط قوتك', list: picked('strengths', 's1', C.strengths), modId: 'strengths' },
      { title: 'اهتماماتك', list: picked('interests', 'i1', C.interests), modId: 'interests' },
      { title: 'اتجاهاتك', list: ranked('directions', 'd2', C.directions), modId: 'directions' }
    ];
    var grid = el('div', { class: 'answer-grid' });
    groups.forEach(function (g) {
      grid.appendChild(el('div', { class: 'answer-card' },
        el('h3', { class: 'answer-card__title' }, g.title),
        g.list.length
          ? el('ul', { class: 'chips' }, g.list.map(function (x) { return el('li', {}, UI.chip(x.ar)); }))
          : el('div', {},
              el('p', { class: 'answer-card__empty' }, 'لسه فاضي'),
              el('a', { class: 'link-quiet', href: '#/module/' + g.modId }, 'روح للمحطة'))
      ));
    });
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'اللي اخترته، في مكان واحد', null), grid));

    /* plan summary */
    var goal = K.textOf('path', 'g1');
    view.appendChild(el('section', { class: 'section section--tight' },
      el('div', { class: 'panel panel--plan' },
        el('div', { class: 'panel__body' },
          el('h2', { class: 'panel__title' }, 'خطة الـ٣٠ يوم'),
          goal
            ? el('p', {}, 'هدفك الحالي: ' + shorten(goal, 160))
            : el('p', {}, 'لسه محددتش هدف. المحطة السابعة هي اللي بتولد الخطة.'),
          el('div', { class: 'panel__actions' },
            UI.btn(goal ? 'افتح الخطة' : 'روح للمحطة السابعة', { href: goal ? '#/plan' : '#/module/path', variant: 'primary' })))
      )));

    /* honesty + data */
    view.appendChild(el('section', { class: 'section section--tight' },
      el('div', { class: 'honesty' },
        el('p', { class: 'honesty__title' }, 'وضوح عن البيانات'),
        el('ul', { class: 'honesty__list' }, C.honestyNotes.map(function (n) { return el('li', {}, n); }))),
      el('div', { class: 'data-tools' },
        el('p', { class: 'data-tools__title' }, 'بياناتك'),
        el('p', { class: 'data-tools__body' }, 'تقدر تنزّل نسخة من كل إجاباتك، أو تمسح كل حاجة وتبدأ من الأول.'),
        el('div', { class: 'data-tools__actions' },
          UI.btn('نزّل نسخة من إجاباتي', {
            variant: 'quiet', size: 'sm',
            onClick: function () { download(); }
          }),
          UI.btn('امسح كل بياناتي', {
            variant: 'ghost', size: 'sm',
            onClick: function () {
              if (window.confirm('هتمسح كل إجاباتك من الجهاز ده. مفيش رجوع. متأكد؟')) {
                K.Store.reset();
                UI.toast('اتمسحت كل البيانات من الجهاز ده');
                UI.navigate('#/');
                UI.refresh();
              }
            }
          })))));
    return view;
  }

  function download() {
    var blob = new Blob([K.Store.exportJson()], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'nawa-answers.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  global.NAWA_DERIVE = {
    picked: picked, ranked: ranked, rating: rating, insights: insights,
    unsureQuestions: unsureQuestions, patternTops: patternTops, gaps: gaps, shorten: shorten
  };
  global.NAWA_VIEWS = global.NAWA_VIEWS || {};
  global.NAWA_VIEWS.journey = journey;
})(window);
