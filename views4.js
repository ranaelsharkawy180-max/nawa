/* NAWA | نواة — views: خريطتك الداخلية | MY INNER MAP */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA, D = global.NAWA_DERIVE;
  var el = K.el, UI = K.UI;

  function arDate(d) {
    try {
      return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    } catch (e) { return d.toISOString().slice(0, 10); }
  }

  function qOf(modId, qId) {
    var m = K.moduleById(modId);
    if (!m) return null;
    for (var i = 0; i < m.questions.length; i++) if (m.questions[i].id === qId) return m.questions[i];
    return null;
  }

  function quoteOf(modId, qId, max) {
    var t = K.textOf(modId, qId);
    if (!t) return null;
    return D.shorten(t, max || 260);
  }

  function choiceText(modId, qId) {
    var q = qOf(modId, qId);
    var a = K.answerOf(modId, qId);
    if (!q || !a) return null;
    if (a.unsure) return null;
    if (q.type === 'single' && a.selected) return K.labelFrom(q.options || [], a.selected);
    return null;
  }

  /* -------- section builders: each returns {paras, quotes, explore, prompt} -------- */

  function sectionWho() {
    var paras = [], quotes = [], explore = [];
    var k2 = D.picked('know-yourself', 'k2', qOf('know-yourself', 'k2').options);
    var r = D.rating('know-yourself', 'k3');
    var k4 = choiceText('know-yourself', 'k4');
    if (k2.length) paras.push('أقرب وصف للي إنت فيه دلوقتي، بالكلمات اللي اخترتها: ' + K.joinAr(k2.map(function (x) { return x.ar; })) + '.');
    if (r !== null) paras.push('قيّمت فهمك لنفسك دلوقتي بـ ' + K.arNum(r) + ' من ٥. الرقم ده مش درجة، هو إحساسك في اللحظة دي.');
    if (k4) paras.push('لما بيكون عندك يوم فاضي من غير التزامات، أول حاجة بتعملها: «' + k4 + '».');
    if (quoteOf('know-yourself', 'k1')) quotes.push({ text: quoteOf('know-yourself', 'k1', 320), label: 'وصفك لنفسك' });
    if (quoteOf('know-yourself', 'k5')) quotes.push({ text: quoteOf('know-yourself', 'k5'), label: 'حاجة الناس بتلاحظها' });
    if (r !== null && r <= 2) explore.push('قيّمت فهمك لنفسك بـ ' + K.arNum(r) + ' من ٥. ده مش مشكلة، ده بيقول إن المحطة دي محتاجة وقت أكتر، وأن الأسئلة المفتوحة فيها هي اللي تستحق ترجع لها.');
    if (!K.textOf('know-yourself', 'k5')) explore.push('سؤال «الناس بتلاحظ إيه فيك» لسه من غير إجابة، وهو من أسهل الطرق تشوف حاجة مش شايفها.');
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'جملة واحدة تصف بيها نفسك دلوقتي، من غير ما تفكر كتير.' };
  }

  function sectionMatters() {
    var paras = [], quotes = [], explore = [];
    var vr = D.ranked('values', 'v2', C.values);
    var v3 = choiceText('values', 'v3');
    if (vr.length) {
      paras.push('ترتيب قيمك من الأهم: ' + vr.map(function (x, i) { return K.arNum(i + 1) + ') ' + x.ar; }).join('، ') + '.');
      paras.push('القيم دي مش كلام بتقوله، هي اللي بتفسر ليه قرار معيّن بيريحك وقرار تاني بيزعّجك.');
    }
    if (v3) paras.push('في موقف «فلوس أكتر مقابل وقت أقل لحاجة بتحبها»، اخترت: «' + v3 + '». الاختيار ده بيقول حاجة عن ترتيبك، حتى لو مش نهائي.');
    if (quoteOf('values', 'v4')) quotes.push({ text: quoteOf('values', 'v4', 320), label: 'موقف حسّيت فيه إنك عملت حاجة صح' });
    var v1 = D.picked('values', 'v1', C.values);
    if (v1.length && !vr.length) explore.push('اختارت ' + K.arNum(v1.length) + ' قيم بس مرتبتهاش. الترتيب هو اللي بيبان بيه إيه الأهم لما القيم تتصادم.');
    if (!v3) explore.push('سؤال الفلوس مقابل الوقت لسه من غير إجابة، وهو سؤال بيوضّح أولوية عملية.');
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'إيه القيمة اللي لو خالفتها هتحس إنك مش مرتاح، مهما كانت النتيجة؟' };
  }

  function sectionBring() {
    var paras = [], quotes = [], explore = [];
    var st = D.picked('strengths', 's1', C.strengths);
    var r = D.rating('strengths', 's2');
    var s4 = choiceText('strengths', 's4');
    if (st.length) paras.push('نقاط القوة اللي سمّيتها: ' + K.joinAr(st.map(function (x) { return x.ar; })) + '.');
    if (r !== null) paras.push('وثوقك في إن دي قوة حقيقية: ' + K.arNum(r) + ' من ٥.');
    if (s4) paras.push('في موقف المشروع اللي محتاج يتعمل في يومين، دورك الطبيعي: «' + s4 + '».');
    if (quoteOf('strengths', 's3')) quotes.push({ text: quoteOf('strengths', 's3', 320), label: 'حاجة الناس قالوها عنك' });
    if (r !== null && r <= 3 && st.length) explore.push('وثوقك في نقاط قوتك كان ' + K.arNum(r) + ' من ٥. جرّب تختار أقوى نقطة واحدة وتكتب موقف حصل فيه فعلًا إنك استخدمتها.');
    if (!st.length) explore.push('لسه مسمّيتش أي نقطة قوة. مش لازم تختار كتير، اختار واحدة عندك عليها دليل من حياتك.');
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'إيه الدليل، من آخر سنة، إن نقطة القوة دي حقيقية؟' };
  }

  function sectionInterests() {
    var paras = [], quotes = [], explore = [];
    var ints = D.picked('interests', 'i1', C.interests);
    var i2 = choiceText('interests', 'i2');
    var blocks = D.picked('interests', 'i4', qOf('interests', 'i4').options);
    if (ints.length) paras.push('المجالات اللي بتشدك: ' + K.joinAr(ints.map(function (x) { return x.ar; })) + '.');
    if (i2) paras.push('لما بيكون عندك وقت فاضي، بتعمل: «' + i2 + '». ده مؤشر أقرب للاهتمام الحقيقي من أي قائمة.');
    if (quoteOf('interests', 'i3')) quotes.push({ text: quoteOf('interests', 'i3', 320), label: 'الموضوع اللي بتنسى الوقت فيه' });
    if (blocks.length) paras.push('اللي بيمنعك تجرب: ' + K.joinAr(blocks.map(function (x) { return x.ar; })) + '.');
    if (blocks.length && blocks.every(function (b) { return b.id === 'nothing'; })) explore.push('قلت إن مفيش حاجة بتمنعك. يبقى السؤال بقى: إيه أول حاجة هتجربها، وامتى؟');
    else if (blocks.length) explore.push('المانع اللي اخترته هو أول حاجة تستحق خطة صغيرة، مش قرار كبير.');
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'إيه أصغر تجربة تقدر تعملها في مجال من دول، في يوم واحد؟' };
  }

  function sectionOperate() {
    var paras = [], quotes = [], explore = [];
    var p1 = D.picked('patterns', 'p1', qOf('patterns', 'p1').options);
    var tops = D.patternTops();
    var p3 = choiceText('patterns', 'p3');
    if (p1.length) paras.push('بتاخد قراراتك الكبيرة كده: ' + K.joinAr(p1.map(function (x) { return x.ar; })) + '.');
    if (tops.length) {
      var high = tops.filter(function (t) { return t.value >= 4; });
      if (high.length) paras.push('الجُمل اللي قريبة منك: ' + high.map(function (t) { return '«' + t.ar + '» (' + K.arNum(t.value) + '/٥)'; }).join('، ') + '.');
      var low = tops.filter(function (t) { return t.value <= 2; });
      if (low.length) paras.push('والجُمل اللي بعيدة عنك: ' + low.map(function (t) { return '«' + t.ar + '» (' + K.arNum(t.value) + '/٥)'; }).join('، ') + '.');
    }
    if (p3) paras.push('لما خطة بتفشل، أول حاجة بتعملها: «' + p3 + '».');
    if (quoteOf('patterns', 'p4')) quotes.push({ text: quoteOf('patterns', 'p4', 320), label: 'حاجة بتعملها بنفس الطريقة كل مرة' });
    if (tops.length) {
      var cmp = tops.filter(function (t) { return t.ar.indexOf('بقارن') === 0 && t.value >= 4; });
      if (cmp.length) explore.push('قلت إنك بتقارن نفسك باللي حواليك. جرّب تلاحظ المقارنة دي بتحصل امتى، وبتخليك تعمل إيه بعدها.');
    }
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'إيه النمط اللي لو اتغير، هيفرق معاك أكتر من غيره؟' };
  }

  function sectionGo() {
    var paras = [], quotes = [], explore = [];
    var dirs = D.ranked('directions', 'd2', C.directions);
    if (dirs.length) paras.push('ترتيب الاتجاهات اللي بتفكر فيها: ' + dirs.map(function (x, i) { return K.arNum(i + 1) + ') ' + x.ar; }).join('، ') + '.');
    if (quoteOf('directions', 'd3')) quotes.push({ text: quoteOf('directions', 'd3', 320), label: 'لو معاك ٦ شهور تجرب أي حاجة' });
    if (quoteOf('directions', 'd4')) quotes.push({ text: quoteOf('directions', 'd4', 320), label: 'الحاجة اللي تخلي السنة تستاهل' });
    if (dirs.length) explore.push('خد أول اتجاه في ترتيبك، واكتب خطوة واحدة صغيرة تقدر تجربه بيها الشهر ده من غير ما تلتزم بيه سنين.');
    if (!dirs.length) explore.push('لسه مرتّبتش اتجاهاتك. الترتيب مش قرار نهائي، هو بس بيوضّح إيه اللي في دماغك فعلًا.');
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'إيه التجربة الصغيرة اللي هتقولك إن الاتجاه ده يستاهل أو لأ؟' };
  }

  function sectionNext() {
    var paras = [], quotes = [], explore = [];
    var goal = K.textOf('path', 'g1');
    var step = K.textOf('path', 'g4');
    var skillsSel = D.picked('path', 'g2', C.skills);
    var obs = D.picked('path', 'g3', C.obstacles);
    var ready = D.rating('path', 'g5');
    if (goal) paras.push('هدفك للـ٣٠ يوم: ' + goal);
    if (skillsSel.length) paras.push('المهارات اللي هتشتغل عليها: ' + K.joinAr(skillsSel.map(function (x) { return x.ar; })) + '.');
    if (obs.length) paras.push('العقبات اللي متوقعها: ' + K.joinAr(obs.map(function (x) { return x.ar; })) + '.');
    if (step) quotes.push({ text: step, label: 'أصغر خطوة ناوية تبدأ بيها' });
    if (ready !== null) paras.push('جاهزيتك للبداية: ' + K.arNum(ready) + ' من ٥.');
    var plan = K.Store.get().plan;
    if (plan && plan.weeks) {
      var total = 0, done = 0;
      plan.weeks.forEach(function (w) {
        (w.tasks || []).forEach(function (t) { total++; if (t.done) done++; });
      });
      if (total) paras.push('خطتك فيها ' + K.arNum(total) + ' خطوة، اتعمل منها ' + K.arNum(done) + '.');
    }
    if (!goal) explore.push('لسه محددتش هدف. المحطة السابعة هي اللي بتولد الخطة، وأول سؤال فيها هو الهدف.');
    return { paras: paras, quotes: quotes, explore: explore, prompt: 'إيه أصغر خطوة، أقل من ٢٠ دقيقة، تقدر تعملها بكرة؟' };
  }

  var builders = {
    who: sectionWho, matters: sectionMatters, bring: sectionBring,
    interests: sectionInterests, operate: sectionOperate, go: sectionGo, next: sectionNext
  };

  /* ============================ report view ============================ */

  function report() {
    var stats = K.allStats();
    var state = K.Store.get();
    var view = el('div', { class: 'view view--report' });

    /* cover */
    var coverMods = C.modules.map(function (m) {
      var s = K.moduleStats(m);
      return { num: m.num, pct: s.pct, complete: s.complete };
    });
    var coverWords = K.textOf('know-yourself', 'k1');

    view.appendChild(el('header', { class: 'report-cover' },
      el('div', { class: 'report-cover__grid' },
        el('div', { class: 'report-cover__text' },
          el('p', { class: 'eyebrow' }, C.brand.reportNameEn),
          el('h1', { class: 'report-cover__title' }, C.brand.reportName),
          el('p', { class: 'report-cover__meta' },
            'صفحة من ' + arDate(new Date(state.createdAt)) + ' · اكتمال البيانات ' + K.arNum(stats.pct) + '٪'),
          el('p', { class: 'report-cover__note' },
            'الخريطة دي مبنية على إجاباتك إنت، وكل قسم فيها بيرجّع لك كلامك. مفيش هنا تقييم نفسي ولا تصنيف، ومفيش حكم عليك.'),
          el('div', { class: 'report-cover__actions no-print' },
            UI.btn('تصدير PDF', { variant: 'primary', onClick: function () { window.print(); } }),
            UI.btn('افتح خطة الـ٣٠ يوم', { href: '#/plan', variant: 'quiet' }),
            UI.btn('رجّعني للمحطات', { href: '#/discover', variant: 'ghost' })),
          el('p', { class: 'report-cover__print-hint no-print' },
            'زرار التصدير بيفتح نافذة الطباعة: اختار «حفظ كـ PDF» أو «Save as PDF» من قائمة الطابعة، وهتطلع نسخة بنفس التصميم.')),
        el('div', { class: 'report-cover__map' },
          UI.growth({
            modules: coverMods,
            size: 300,
            showLabels: true,
            core: coverWords ? D.shorten(coverWords, 78) : null,
            ariaLabel: 'خريطة نواتك: ' + stats.completedModules + ' من ٧ محطات مكتملة'
          }),
          el('p', { class: 'report-cover__map-caption' },
            'خريطة نواتك · ' + K.arNum(stats.completedModules) + ' من ٧ محطات')))
    ));

    /* sections */
    C.reportSections.forEach(function (sec, i) {
      var mod = K.moduleById(sec.moduleId);
      var ms = K.moduleStats(mod);
      var data = builders[sec.id]();
      var note = state.reportNotes[sec.id] || '';
      var hasContent = data.paras.length || data.quotes.length;

      var secEl = el('section', { class: 'report-section' + (hasContent ? '' : ' is-empty') },
        el('div', { class: 'report-section__head' },
          el('span', { class: 'report-section__n', text: K.arNum(i + 1) }),
          el('div', {},
            el('h2', { class: 'report-section__title' }, sec.ar),
            el('p', { class: 'report-section__en' }, sec.en))),
        el('p', { class: 'report-section__status' },
          ms.complete ? 'المحطة مكتملة' : (ms.done ? 'المحطة مبدوءة (' + K.arNum(ms.done) + '/' + K.arNum(ms.total) + ')' : 'المحطة لسه مبدوءة')));
      secEl.lastChild.className = 'report-section__status' + (ms.complete ? ' is-done' : '');

      if (hasContent) {
        var prose = el('div', { class: 'prose' });
        data.paras.forEach(function (p) { prose.appendChild(el('p', {}, p)); });
        secEl.appendChild(prose);

        if (data.quotes.length) {
          secEl.appendChild(el('div', { class: 'quotes' }, data.quotes.map(function (q) {
            return el('blockquote', { class: 'quote' },
              el('p', { class: 'quote__text' }, '«' + q.text + '»'),
              el('cite', { class: 'quote__cite' }, q.label));
          })));
        }
      } else {
        secEl.appendChild(el('div', { class: 'report-section__empty no-print' },
          el('p', {}, 'القسم ده لسه محتاج إجابات من محطة «' + mod.ar + '».'),
          UI.btn('روح للمحطة', { href: '#/module/' + mod.id, variant: 'quiet', size: 'sm' })));
        secEl.appendChild(el('p', { class: 'report-section__empty-print' }, 'لسه محتاج إجابات من محطة «' + mod.ar + '».'));
      }

      if (data.explore.length) {
        secEl.appendChild(el('div', { class: 'explore' },
          el('p', { class: 'explore__title' }, 'مناطق محتاجة استكشاف'),
          el('ul', { class: 'explore__list' }, data.explore.map(function (t) { return el('li', {}, t); }))));
      }

      /* editable insight */
      var ta = el('textarea', {
        class: 'input input--area input--note',
        rows: '3',
        placeholder: data.prompt,
        'aria-label': 'ملاحظتك على قسم ' + sec.ar
      });
      ta.value = note;
      ta.addEventListener('input', K.debounce(function () {
        var s = K.Store.get();
        s.reportNotes[sec.id] = ta.value;
        K.Store.save();
        var mirror = secEl.querySelector('.note-print');
        if (mirror) mirror.textContent = ta.value;
      }, 250));
      secEl.appendChild(el('div', { class: 'field field--note' },
        el('label', { class: 'field-label' }, 'ملاحظتك إنت على القسم ده'),
        ta,
        el('p', { class: 'note-print' }, note),
        el('p', { class: 'hint' }, 'الملاحظة دي بتتحفظ على جهازك، وبتطلع معاك في نسخة الـPDF.')));

      view.appendChild(secEl);
    });

    /* reflection partner teaser + print footer */
    view.appendChild(el('section', { class: 'section section--tight no-print' },
      el('div', { class: 'panel panel--soon' },
        el('div', { class: 'panel__body' },
          el('div', { class: 'panel__title-row' }, el('h2', { class: 'panel__title' }, C.brand.partnerName), UI.soon()),
          el('p', {}, 'مساعد يساعدك تفكر أعمق في اللي كتبته. لسه مش مبني، وصفحته بتقول ده بصراحة.'),
          UI.btn('شوف صفحته', { href: '#/reflection', variant: 'quiet' })))));

    view.appendChild(el('p', { class: 'report-foot' }, C.brand.statement + ' — ' + C.brand.full));
    return view;
  }

  global.NAWA_VIEWS = global.NAWA_VIEWS || {};
  global.NAWA_VIEWS.report = report;
})(window);
