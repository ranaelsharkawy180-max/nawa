/* NAWA | نواة — views: landing, onboarding, discovery index */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA;
  var el = K.el, UI = K.UI, art = K.art;

  /* ============================== landing ============================== */

  function landing() {
    var view = el('div', { class: 'view view--landing' });

    /* hero */
    view.appendChild(el('section', { class: 'hero' },
      el('div', { class: 'hero__text' },
        el('p', { class: 'eyebrow' }, 'منصة عربية للاكتشاف الذاتي'),
        el('h1', { class: 'hero__title' }, 'يمكن تكون عارف إنك عايز توصل لفين، لكن لسه مش عارف الطريق المناسب ليك.'),
        el('p', { class: 'hero__lead' }, 'رحلة تساعدك تفهم نفسك، تكتشف نقاط قوتك واهتماماتك، وتبدأ ترسم اتجاهك بخطوات حقيقية.'),
        el('div', { class: 'hero__actions' },
          UI.btn('ابدأ رحلتك', { href: '#/onboarding', variant: 'primary' }),
          UI.btn('اكتشف إزاي الموقع بيشتغل', { variant: 'quiet', onClick: function () {
            var t = document.getElementById('how');
            if (t) t.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
          } })
        ),
        el('p', { class: 'hero__meta' }, C.brand.tagline)
      ),
      el('div', { class: 'hero__art', html: art.hero })
    ));

    /* why */
    var problems = [
      'عندك اهتمامات كتير ومش عارف تبدأ منين.',
      'مش عارف نقاط قوتك الحقيقية.',
      'محتار في اختيار مستقبلك.',
      'بتقارن نفسك بالآخرين.',
      'محتاج تفهم نفسك قبل ما تحدد اتجاهك.'
    ];
    view.appendChild(el('section', { class: 'section section--why' },
      UI.sectionHead('ليه نواة', 'المشكلة مش إنك مش عارف، المشكلة إن مفيش مكان يلمّ اللي إنت عارفه.',
        'الخمس حاجات دي هي اللي بنبدأ منها، وكل واحدة ليها جزء في الرحلة.'),
      el('ul', { class: 'why-list' }, problems.map(function (p, i) {
        return el('li', { class: 'why-item' },
          el('span', { class: 'why-item__num', text: K.arNum(i + 1) }),
          el('p', {}, p));
      }))
    ));

    /* the core: seven rings, one per stage, grown from real answers */
    var D = global.NAWA_DERIVE || { shorten: function (s) { return s; } };
    var stats = K.allStats();
    var mods = C.modules.map(function (m) {
      var s = K.moduleStats(m);
      return { num: m.num, pct: s.pct, complete: s.complete };
    });
    var coreWords = K.textOf('know-yourself', 'k1');
    view.appendChild(el('section', { class: 'section section--core' },
      el('div', { class: 'core-block' },
        el('div', { class: 'core-block__map' },
          UI.growth({
            modules: mods,
            size: 320,
            showLabels: true,
            core: coreWords ? D.shorten(coreWords, 90) : null,
            ariaLabel: 'نواتك: سبع حلقات، مكتمل منها ' + K.arNum(stats.completedModules)
          })),
        el('div', { class: 'core-block__text' },
          el('p', { class: 'eyebrow' }, 'النواة'),
          el('h2', { class: 'section-title' }, 'سبع حلقات، بتبدأ فاضية.'),
          el('p', { class: 'section-lead' },
            'كل محطة بتضيف حلقة على نواتك. الحلقات دي مش زينة: دي إجاباتك إنت، بتكبر حلقة كل ما تجاوب سؤال، ولما تخلص الحلقة بتقفل بلون تاني.'),
          el('p', { class: 'core-block__note' },
            stats.done
              ? 'حلقاتك دلوقتي: ' + K.arNum(stats.done) + ' من ' + K.arNum(stats.total) + ' سؤال. الخريطة دي بتتحدّث مع كل إجابة.'
              : 'لسه الحلقات فاضية. أول إجابة هي أول خط في الخريطة.'),
          el('div', { class: 'core-block__actions' },
            UI.btn(stats.done ? 'كمّل نواتك' : 'ابدأ أول حلقة', { href: stats.done ? '#/journey' : '#/onboarding', variant: 'primary' }))
        )
      )
    ));

    /* journey */
    var stages = C.modules.map(function (m, i) {
      return el('li', { class: 'stage' },
        el('div', { class: 'stage__mark' }, el('span', { text: m.num })),
        el('div', { class: 'stage__body' },
          el('h3', { class: 'stage__title' }, m.ar),
          el('p', { class: 'stage__en' }, m.en),
          el('p', { class: 'stage__objective' }, m.objective)
        )
      );
    });
    view.appendChild(el('section', { class: 'section section--journey' },
      UI.sectionHead('رحلة الاكتشاف', 'سبع محطات، كل واحدة بتضيف حاجة للصورة.', C.brand.journeyName),
      el('ol', { class: 'stages' }, stages),
      el('div', { class: 'section__cta' }, UI.btn('شوف المحطات السبع', { href: '#/discover', variant: 'quiet' }))
    ));

    /* how it works */
    view.appendChild(el('section', { class: 'section section--how', id: 'how' },
      UI.sectionHead('إزاي بيشتغل', 'أربع خطوات، ومن غير أي كلام كبير.', null),
      el('ol', { class: 'steps' }, C.howItWorks.map(function (s) {
        return el('li', { class: 'step' },
          el('span', { class: 'step__n', text: s.n }),
          el('div', {},
            el('h3', { class: 'step__title' }, s.ar),
            el('p', { class: 'step__body' }, s.body)));
      })),
      el('div', { class: 'honesty' },
        el('p', { class: 'honesty__title' }, 'وعلشان نكون واضحين من الأول'),
        el('ul', { class: 'honesty__list' }, C.honestyNotes.map(function (n) { return el('li', {}, n); })))
    ));

    /* final cta */
    view.appendChild(el('section', { class: 'section section--final' },
      el('div', { class: 'final' },
        el('h2', { class: 'final__title' }, 'كل رحلة ليها بداية. خلّي بدايتك تكون مع نفسك.'),
        el('p', { class: 'final__statement' }, C.brand.statement),
        UI.btn('ابدأ اكتشاف نفسك', { href: '#/onboarding', variant: 'primary', size: 'lg' })
      )
    ));

    return view;
  }

  function prefersReduced() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ============================== onboarding ============================== */

  function onboarding() {
    var state = K.Store.get();
    var view = el('div', { class: 'view view--onboarding' });
    var answered = C.onboarding.questions.every(function (q) {
      var a = state.onboarding[q.id];
      return a && a.length;
    });

    view.appendChild(el('header', { class: 'page-head' },
      el('p', { class: 'eyebrow' }, C.onboarding.eyebrow),
      el('h1', { class: 'page-title' }, C.onboarding.title),
      el('p', { class: 'page-lead' }, C.onboarding.lead)
    ));

    var list = el('div', { class: 'onboard-list' });
    C.onboarding.questions.forEach(function (q, qi) {
      var selected = (state.onboarding[q.id] || []).slice();
      var card = el('section', { class: 'onboard-card' },
        el('div', { class: 'onboard-card__head' },
          el('span', { class: 'onboard-card__n', text: K.arNum(qi + 1) }),
          el('div', {},
            el('h2', { class: 'onboard-card__q' }, q.prompt),
            el('p', { class: 'hint' }, q.hint))),
        el('div', { class: 'options options--multi', role: 'group', 'aria-label': q.prompt },
          q.options.map(function (o) {
            var on = selected.indexOf(o.id) !== -1;
            return el('button', {
              class: 'option' + (on ? ' is-selected' : ''),
              type: 'button',
              'aria-pressed': on ? 'true' : 'false',
              onclick: function () {
                var i = selected.indexOf(o.id);
                if (i === -1) {
                  if (selected.length >= q.max) {
                    UI.toast('الحد الأقصى ' + K.arNum(q.max) + ' اختيارات');
                    return;
                  }
                  selected.push(o.id);
                } else {
                  selected.splice(i, 1);
                }
                var s = K.Store.get();
                s.onboarding[q.id] = selected.slice();
                K.Store.save();
                UI.refresh();
              }
            }, el('span', { class: 'option__label' }, o.ar));
          }))
      );
      list.appendChild(card);
    });

    view.appendChild(list);

    view.appendChild(el('div', { class: 'sticky-actions' },
      el('div', { class: 'sticky-actions__inner' },
        el('p', { class: 'sticky-actions__hint' }, answered ? 'تمام، تقدر تبدأ أول محطة.' : 'اختار إجابة واحدة على الأقل في كل سؤال.'),
        UI.btn('ادخل الرحلة', {
          variant: 'primary',
          disabled: !answered,
          onClick: function () {
            if (!answered) return;
            var s = K.Store.get();
            s.onboardingDone = true;
            K.Store.save();
            UI.navigate('#/discover');
          }
        })
      )
    ));

    return view;
  }

  /* ============================== discovery index ============================== */

  function discover() {
    var state = K.Store.get();
    var stats = K.allStats();
    var view = el('div', { class: 'view view--discover' });

    view.appendChild(el('header', { class: 'page-head' },
      el('p', { class: 'eyebrow' }, 'اكتشف نفسك'),
      el('h1', { class: 'page-title' }, 'المحطات السبع'),
      el('p', { class: 'page-lead' }, 'كل محطة ليها هدف واضح وأسئلتها الخاصة. تقدر تخلصها بالترتيب، أو تدخل أي محطة لوحدها.'),
      el('div', { class: 'page-head__meta' },
        el('span', { class: 'pill' }, 'خلصت ' + K.arNum(stats.completedModules) + ' من ' + K.arNum(C.modules.length)),
        el('span', { class: 'pill pill--quiet' }, 'البيانات مكتملة ' + K.arNum(stats.pct) + '٪'))
    ));

    var list = el('ol', { class: 'module-list' });
    C.modules.forEach(function (m) {
      var s = K.moduleStats(m);
      var status = s.complete ? 'مكتمل' : (s.done > 0 ? 'بدأته' : 'لسه مبدأنهوش');
      list.appendChild(el('li', { class: 'module-card' + (s.complete ? ' is-complete' : '') },
        el('div', { class: 'module-card__art', html: art[m.art] || art.seed }),
        el('div', { class: 'module-card__body' },
          el('div', { class: 'module-card__top' },
            el('span', { class: 'module-card__num', text: 'المحطة ' + m.num }),
            el('span', { class: 'status status--' + (s.complete ? 'done' : s.done ? 'progress' : 'idle') }, status)),
          el('h2', { class: 'module-card__title' }, m.ar),
          el('p', { class: 'module-card__en' }, m.en),
          el('p', { class: 'module-card__objective' }, m.objective),
          el('div', { class: 'module-card__progress' },
            UI.bar(s.pct, 'تقدم ' + m.ar),
            el('span', { class: 'module-card__count', text: K.arNum(s.done) + ' من ' + K.arNum(s.total) })),
          el('div', { class: 'module-card__actions' },
            UI.btn(s.complete ? 'راجع المحطة' : (s.done ? 'كمّل المحطة' : 'ابدأ المحطة'), {
              href: '#/module/' + m.id,
              variant: s.complete ? 'quiet' : 'primary'
            }))
        )));
    });
    view.appendChild(list);

    view.appendChild(el('div', { class: 'section__cta' },
      UI.btn('شوف لوحة رحلتي', { href: '#/journey', variant: 'quiet' })));

    return view;
  }

  global.NAWA_VIEWS = global.NAWA_VIEWS || {};
  global.NAWA_VIEWS.landing = landing;
  global.NAWA_VIEWS.onboarding = onboarding;
  global.NAWA_VIEWS.discover = discover;
  global.NAWA_VIEWS.prefersReduced = prefersReduced;
})(window);
