/* NAWA | نواة — views: خطة الـ٣٠ يوم + NAWA Reflection Partner */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA, D = global.NAWA_DERIVE;
  var el = K.el, UI = K.UI;

  function planProgress(plan) {
    var total = 0, done = 0;
    (plan.weeks || []).forEach(function (w) { (w.tasks || []).forEach(function (t) { total++; if (t.done) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }

  /* ============================ action plan ============================
     The plan is built by rules from the answers in station 7 (plus values,
     interests and patterns), in plan-gen.js. Nothing is random and nothing
     comes from a server: the same answers always give the same plan.    */

  function plan() {
    var state = K.Store.get();
    var G = global.NAWA_PLAN;
    var view = el('div', { class: 'view view--plan' });

    view.appendChild(el('header', { class: 'page-head' },
      el('p', { class: 'eyebrow' }, 'خطة الـ٣٠ يوم'),
      el('h1', { class: 'page-title' }, 'من الكلام للفعل'),
      el('p', { class: 'page-lead' }, 'دي الخطة اللي طلعت من إجاباتك في المحطة السابعة. هدف واحد، أربع أسابيع، وخطوات صغيرة. كل حاجة قابلة للتعديل وبتتحفظ على جهازك.')
    ));

    var obstaclesPicked = (K.answerOf('path', 'g3') || {}).selected || [];
    var hasAnything = !!K.textOf('path', 'g1') || !!K.textOf('path', 'g4') || obstaclesPicked.length > 0;

    if (!state.plan && !hasAnything) {
      view.appendChild(el('div', { class: 'panel' },
        el('div', { class: 'panel__body' },
          el('h2', { class: 'panel__title' }, 'الخطة بتبدأ من هدف'),
          el('p', {}, 'الخطة بتتبني من إجاباتك في المحطة السابعة («ارسم طريقك»): الهدف، المهارات، العقبات، وأصغر خطوة.'),
          el('div', { class: 'panel__actions' },
            UI.btn('روح للمحطة السابعة', { href: '#/module/path', variant: 'primary' }),
            UI.btn('اكتب هدفك هنا على طول', {
              variant: 'quiet',
              onClick: function () {
                var s = K.Store.get();
                s.plan = G.build(s.plan);
                K.Store.save();
                UI.refresh();
              }
            })))));
      view.appendChild(el('p', { class: 'hint' }, 'لو كتبت الهدف هنا، الخطة هتتولد فاضية من باقي الحاجات، وهتقولك إيه الناقص.'));
      return view;
    }

    if (!state.plan || state.plan.version !== 2) {
      state.plan = G.build(state.plan);
      K.Store.save();
    }

    var p = state.plan;
    var prog = planProgress(p);
    var stale = p.fingerprint !== G.fingerprint();

    function regenerate(msg) {
      var s = K.Store.get();
      s.plan = G.build(s.plan);
      K.Store.save();
      UI.toast(msg || 'اتولدت الخطة من إجاباتك');
      UI.refresh();
    }

    /* the plan is stale: answers changed after it was built */
    if (stale) {
      view.appendChild(el('div', { class: 'panel panel--soon' },
        el('div', { class: 'panel__body' },
          el('h2', { class: 'panel__title' }, 'إجاباتك اتغيرت بعد آخر توليد'),
          el('p', {}, 'الخطة اللي تحت متولدة من إجابات قديمة. لو حدثتها، الخطة هتتبني من إجاباتك الحالية، وعلامات الإنجاز اللي عليها نفس الجملة هتفضل متعلمة.'),
          el('div', { class: 'panel__actions' },
            UI.btn('حدث الخطة من إجاباتي', { variant: 'primary', onClick: function () { regenerate('اتحدثت الخطة من إجاباتك'); } }),
            UI.btn('سيبها زي ما هي', { variant: 'quiet', onClick: function () {
              var s = K.Store.get();
              s.plan.fingerprint = G.fingerprint();
              K.Store.save();
              UI.refresh();
            } })))));
    }

    /* what the plan could not use, said plainly instead of guessed */
    if (p.missing && p.missing.length) {
      view.appendChild(el('div', { class: 'honesty' },
        el('p', { class: 'honesty__title' }, 'الخطة ناقصة'),
        el('p', { class: 'hint' }, 'الأجزاء دي محتاجة إجابة، ومش هخمنها لك.'),
        el('ul', { class: 'honesty__list' }, p.missing.map(function (m) {
          return el('li', {},
            'محتاج: ' + m.what + ' — ' + m.where + ' ',
            el('a', { class: 'link-quiet', href: m.href }, 'روح للسؤال'));
        }))));
    }

    /* where the plan came from */
    if (p.basis && p.basis.length) {
      view.appendChild(el('div', { class: 'panel panel--plan' },
        el('div', { class: 'panel__body' },
          el('h2', { class: 'panel__title' }, 'الخطة دي جاية من إيه'),
          el('p', {}, 'مفيش هنا ذكاء اصطناعي ولا سيرفر. الخطة بتتبني بقواعد ثابتة من إجاباتك، وكل أسبوع مكتوب جنبه إجابتك اللي جاله منها.'),
          el('ul', { class: 'plain-list' }, p.basis.map(function (b) { return el('li', {}, b); })))));
    }

    /* goal */
    var goalInput = el('input', { class: 'input', type: 'text', value: p.goal, placeholder: 'هدف واحد، مكتوب في جملة', 'aria-label': 'هدف الخطة' });
    goalInput.addEventListener('input', K.debounce(function () {
      var s = K.Store.get();
      s.plan.goal = goalInput.value;
      s.plan.goalEdited = true;
      K.Store.save();
    }, 250));

    var stepInput = el('input', { class: 'input', type: 'text', value: p.step, placeholder: 'حاجة تتعمل في أقل من ٢٠ دقيقة', 'aria-label': 'أصغر خطوة' });
    stepInput.addEventListener('input', K.debounce(function () {
      var s = K.Store.get();
      s.plan.step = stepInput.value;
      s.plan.stepEdited = true;
      K.Store.save();
    }, 250));

    view.appendChild(el('section', { class: 'panel panel--goal' },
      el('div', { class: 'panel__body' },
        el('div', { class: 'panel__title-row' },
          el('h2', { class: 'panel__title' }, 'الهدف'),
          el('span', { class: 'pill pill--quiet' }, 'اكتمال الخطوات ' + K.arNum(prog.pct) + '٪')),
        el('div', { class: 'field' },
          el('label', { class: 'field-label' }, 'هدفي في الـ٣٠ يوم'),
          goalInput),
        el('div', { class: 'field' },
          el('label', { class: 'field-label' }, 'أصغر خطوة بكرة'),
          stepInput),
        el('div', { class: 'plan-progress' }, UI.bar(prog.pct, 'تقدم الخطة'),
          el('span', { class: 'field-count' }, K.arNum(prog.done) + ' من ' + K.arNum(prog.total) + ' خطوات')))
    ));

    /* skills + obstacles */
    var side = el('div', { class: 'plan-side' });
    side.appendChild(chipEditor('المهارات اللي هتشتغل عليها', 'plan.skills', p.skills, 'مهارة'));
    side.appendChild(chipEditor('العقبات المتوقعة', 'plan.obstacles', p.obstacles, 'عقبة'));
    view.appendChild(el('section', { class: 'section section--tight' }, side));

    /* weeks */
    var weeks = el('div', { class: 'weeks' });
    (p.weeks || []).forEach(function (w, wi) {
      var wEl = el('section', { class: 'week' },
        el('div', { class: 'week__head' },
          el('span', { class: 'week__n' }, 'الأسبوع ' + K.arNum(wi + 1)),
          (function () {
            var i = el('input', { class: 'input input--inline', type: 'text', value: w.focus || '', placeholder: 'تركيز الأسبوع', 'aria-label': 'تركيز الأسبوع ' + (wi + 1) });
            i.addEventListener('input', K.debounce(function () {
              var s = K.Store.get();
              s.plan.weeks[wi].focus = i.value;
              K.Store.save();
            }, 250));
            return i;
          })()));

      if (w.why) wEl.appendChild(el('p', { class: 'hint' }, w.why));
      if (w.gap) {
        wEl.appendChild(el('p', { class: 'hint' }, w.gap));
        wEl.appendChild(el('div', { class: 'panel__actions' },
          UI.btn('روح للمحطة السابعة', { href: '#/module/path', variant: 'quiet', size: 'sm' })));
      }

      var tasks = el('ul', { class: 'tasks' });
      (w.tasks || []).forEach(function (t, ti) {
        var cb = el('input', { type: 'checkbox', class: 'task__box', id: 'task-' + wi + '-' + ti });
        cb.checked = !!t.done;
        cb.addEventListener('change', function () {
          var s = K.Store.get();
          s.plan.weeks[wi].tasks[ti].done = cb.checked;
          K.Store.save();
          UI.refresh();
        });
        tasks.appendChild(el('li', { class: 'task' + (t.done ? ' is-done' : '') },
          cb,
          el('label', { class: 'task__label', for: 'task-' + wi + '-' + ti }, t.label)));
      });
      wEl.appendChild(tasks);

      var addTask = el('div', { class: 'add-row' },
        el('input', { class: 'input input--sm', type: 'text', placeholder: 'أضف خطوة للأسبوع ده', 'aria-label': 'خطوة جديدة للأسبوع ' + (wi + 1) }),
        UI.btn('أضف', {
          variant: 'quiet', size: 'sm',
          onClick: function () {
            var input = addTask.firstChild;
            var v = input.value.trim();
            if (!v) return;
            var s = K.Store.get();
            s.plan.weeks[wi].tasks.push({ id: 'w' + wi + 'c' + Date.now(), label: v, done: false });
            K.Store.save();
            UI.refresh();
          }
        }));
      wEl.appendChild(addTask);

      var act = el('textarea', { class: 'input input--area', rows: '3', placeholder: 'أنشطة الأسبوع: إيه اللي هتعمله بالظبط؟', 'aria-label': 'أنشطة الأسبوع ' + (wi + 1) });
      act.value = w.activities || '';
      act.addEventListener('input', K.debounce(function () {
        var s = K.Store.get();
        s.plan.weeks[wi].activities = act.value;
        K.Store.save();
      }, 250));

      var refl = el('textarea', { class: 'input input--area', rows: '3', placeholder: 'مراجعة آخر الأسبوع: إيه اللي حصل؟ إيه اللي اتعلمته؟', 'aria-label': 'مراجعة الأسبوع ' + (wi + 1) });
      refl.value = w.reflection || '';
      refl.addEventListener('input', K.debounce(function () {
        var s = K.Store.get();
        s.plan.weeks[wi].reflection = refl.value;
        K.Store.save();
      }, 250));

      wEl.appendChild(el('div', { class: 'week__fields' },
        el('div', { class: 'field' }, el('label', { class: 'field-label' }, 'أنشطة الأسبوع'), act),
        el('div', { class: 'field' }, el('label', { class: 'field-label' }, 'مراجعة آخر الأسبوع'), refl)));

      weeks.appendChild(wEl);
    });
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'الأربع أسابيع', 'كل أسبوع متولد من إجابة معينة. تقدر تعدل أي حاجة فيه.'), weeks));

    view.appendChild(el('div', { class: 'plan-foot no-print' },
      UI.btn('تصدير الخطة PDF', { variant: 'primary', onClick: function () { window.print(); } }),
      UI.btn('افتح خريطتي الداخلية', { href: '#/report', variant: 'quiet' }),
      UI.btn('أعد توليد الخطة من إجاباتي', {
        variant: 'ghost', size: 'sm',
        onClick: function () {
          if (window.confirm('هتتبني الخطة من إجاباتك الحالية من الأول. اللي كتبته بنفسك في الهدف والخطوة هيفضل، وعلامات الإنجاز اللي عليها نفس الجملة هتفضل متعلمة. نكمل؟')) {
            regenerate('اتولدت الخطة من إجاباتك');
          }
        }
      })));

    return view;
  }

  function chipEditor(title, path, items, placeholder) {
    var box = el('div', { class: 'chip-editor' },
      el('h3', { class: 'chip-editor__title' }, title));
    var list = el('ul', { class: 'chips' });
    items.forEach(function (v, i) {
      list.appendChild(el('li', {},
        el('span', { class: 'chip chip--editable' }, v,
          el('button', {
            class: 'chip__x', type: 'button', 'aria-label': 'امسح ' + v,
            onclick: function () {
              var s = K.Store.get();
              var arr = path === 'plan.skills' ? s.plan.skills : s.plan.obstacles;
              arr.splice(i, 1);
              K.Store.save();
              UI.refresh();
            }
          }, '×'))));
    });
    if (!items.length) list.appendChild(el('li', {}, el('span', { class: 'answer-card__empty' }, 'لسه فاضي')));
    box.appendChild(list);
    var input = el('input', { class: 'input input--sm', type: 'text', placeholder: 'أضف ' + placeholder, 'aria-label': 'أضف ' + placeholder });
    box.appendChild(el('div', { class: 'add-row' }, input, UI.btn('أضف', {
      variant: 'quiet', size: 'sm',
      onClick: function () {
        var v = input.value.trim();
        if (!v) return;
        var s = K.Store.get();
        if (path === 'plan.skills') s.plan.skills.push(v); else s.plan.obstacles.push(v);
        K.Store.save();
        UI.refresh();
      }
    })));
    return box;
  }

  /* ============================ reflection partner ============================
     The assistant runs on a Cloudflare Worker with Workers AI. When the Worker
     is down or the free daily allowance is spent, the page answers from fixed
     rules over the same answers the plan uses, and says which one answered.  */

  function reflection() {
    var state = K.Store.get();
    var A = global.NAWA_ASSISTANT;
    var view = el('div', { class: 'view view--reflection' });

    if (!Array.isArray(state.chat)) state.chat = [];
    var chat = state.chat;
    var busy = false;

    view.appendChild(el('header', { class: 'page-head' },
      el('div', { class: 'page-head__row' },
        el('div', {},
          el('p', { class: 'eyebrow' }, 'المساعد'),
          el('h1', { class: 'page-title' }, C.brand.partnerName)),
        el('span', { class: 'pill asst-badge' }, 'شغال')),
      el('p', { class: 'page-lead' }, 'مساعد بيقرا إجاباتك ويسألك أسئلة أعمق. شغال على Cloudflare، والاستخدام محدود يوميا.')
    ));

    view.appendChild(el('div', { class: 'panel' },
      el('div', { class: 'panel__body' },
        el('h2', { class: 'panel__title' }, 'إزاي بيشتغل'),
        el('ul', { class: 'plain-list' },
          el('li', {}, 'المساعد شغال على Cloudflare (Workers AI)، والحد المجاني اليومي محدود.'),
          el('li', {}, 'لو وقف أو خلص الحد، بيرجع لرد بقواعد ثابتة من إجاباتك، مش من الموديل، وبيقولك إن ده اللي حصل.'),
          el('li', {}, 'إجاباتك بتتبعت مع سؤالك علشان يرد عليك، مش بتتحفظ على أي سيرفر.'),
          el('li', {}, 'أي حاجة يقولها ملاحظة للتفكير، مش حقيقة نفسية عنك.')))));

    var log = el('div', { class: 'asst__log', role: 'log', 'aria-live': 'polite', 'aria-label': 'المحادثة' });
    var status = el('span', { class: 'asst__status' });
    var input = el('textarea', { class: 'input input--area', rows: '3', placeholder: 'اكتب سؤالك...', 'aria-label': 'سؤالك للمساعد' });
    var sendBtn = UI.btn('ابعت', { variant: 'primary', size: 'sm', onClick: function () { send(); } });
    var chips = el('div', { class: 'asst__chips' }, A.suggestions.map(function (t) {
      return el('button', { class: 'asst__chip', type: 'button', onclick: function () { send(t); } }, t);
    }));

    function trim() {
      if (chat.length > A.maxTurns) chat.splice(0, chat.length - A.maxTurns);
    }

    function bubble(m) {
      var mine = m.role === 'user';
      var tag = null;
      if (!mine) {
        tag = m.source === 'rules'
          ? el('p', { class: 'asst-msg__tag' }, 'رد بقواعد ثابتة من إجاباتك، من غير الموديل' + (m.note ? ' — ' + m.note : ''))
          : el('p', { class: 'asst-msg__tag asst-msg__tag--ai' }, 'من المساعد');
      }
      return el('div', { class: 'asst-msg' + (mine ? ' asst-msg--me' : ' asst-msg--bot') },
        el('p', { class: 'asst-msg__text' }, m.content), tag);
    }

    function renderLog() {
      log.innerHTML = '';
      if (!chat.length) {
        log.appendChild(el('div', { class: 'asst__empty' },
          el('p', { class: 'asst__empty-title' }, 'ابدأ بسؤال'),
          el('p', { class: 'hint' }, A.hasAnswers()
            ? 'المساعد شايف إجاباتك من المحطات، فهيسألك على أساسها.'
            : 'لسه مفيش إجابات محفوظة. المساعد هيشتغل، بس هيسألك من غير ما يرجع لكلامك، والخطة محتاجة المحطة السابعة.')));
        chips.hidden = false;
        return;
      }
      chips.hidden = true;
      chat.forEach(function (m) { log.appendChild(bubble(m)); });
      log.scrollTop = log.scrollHeight;
    }

    function send(text) {
      var value = (typeof text === 'string' ? text : input.value).trim();
      if (!value || busy) return;
      busy = true;
      input.value = '';
      chat.push({ role: 'user', content: value, at: new Date().toISOString() });
      trim();
      K.Store.save();
      renderLog();
      status.textContent = 'بيفكر...';
      sendBtn.disabled = true;

      var history = chat.slice(0, -1).slice(-6).map(function (m) {
        return { role: m.role, content: m.content };
      });

      A.ask(value, history).then(function (reply) {
        chat.push({ role: 'assistant', content: reply, source: 'ai', at: new Date().toISOString() });
      }, function (err) {
        chat.push({
          role: 'assistant',
          content: A.fallbackReply(),
          source: 'rules',
          note: A.reason(err),
          at: new Date().toISOString()
        });
      }).then(function () {
        busy = false;
        sendBtn.disabled = false;
        status.textContent = '';
        trim();
        K.Store.save();
        renderLog();
      });
    }

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });

    view.appendChild(el('div', { class: 'panel asst' },
      el('div', { class: 'panel__body' },
        log,
        el('form', { class: 'asst__form', onsubmit: function (e) { e.preventDefault(); send(); } },
          input,
          el('div', { class: 'asst__actions' }, sendBtn, status),
          chips,
          el('div', { class: 'asst__foot' },
            el('p', { class: 'hint' }, 'Enter يبعت، Shift+Enter سطر جديد.'),
            chat.length ? el('button', {
              class: 'asst__clear', type: 'button',
              onclick: function () {
                var s = K.Store.get();
                s.chat = [];
                K.Store.save();
                UI.refresh();
              }
            }, 'امسح المحادثة') : null)))));

    renderLog();

    /* working piece: saved questions notebook */
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'دفتر الأسئلة', 'ده الجزء الشغال فعلا: أي سؤال بيجيلك في بالك وإنت بتقرأ خريطتك، اكتبه هنا وارجع له. بيتحفظ على جهازك.'),
      (function () {
        var input = el('textarea', { class: 'input input--area', rows: '3', placeholder: 'مثال: إيه اللي بيخليني أخاف أبدأ؟', 'aria-label': 'سؤال جديد' });
        var box = el('div', { class: 'field' }, input, el('div', { class: 'add-row' },
          UI.btn('احفظ السؤال', {
            variant: 'primary', size: 'sm',
            onClick: function () {
              var v = input.value.trim();
              if (!v) return;
              var s = K.Store.get();
              s.savedQuestions.push({ id: 'q' + Date.now(), text: v, at: new Date().toISOString() });
              K.Store.save();
              UI.toast('اتحفظ السؤال');
              UI.refresh();
            }
          })));
        return box;
      })(),
      state.savedQuestions.length
        ? el('ul', { class: 'saved-questions' }, state.savedQuestions.map(function (q) {
            return el('li', { class: 'saved-question' },
              el('p', { class: 'saved-question__text' }, q.text),
              el('button', {
                class: 'link-quiet', type: 'button',
                onclick: function () {
                  var s = K.Store.get();
                  s.savedQuestions = s.savedQuestions.filter(function (x) { return x.id !== q.id; });
                  K.Store.save();
                  UI.refresh();
                }
              }, 'امسح'));
          }))
        : el('p', { class: 'hint' }, 'لسه مفيش أسئلة محفوظة.')));

    return view;
  }

  global.NAWA_VIEWS = global.NAWA_VIEWS || {};
  global.NAWA_VIEWS.plan = plan;
  global.NAWA_VIEWS.reflection = reflection;
})(window);
