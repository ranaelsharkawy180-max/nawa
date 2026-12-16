/* NAWA | نواة — views: خطة الـ٣٠ يوم + NAWA Reflection Partner */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA, D = global.NAWA_DERIVE;
  var el = K.el, UI = K.UI;

  var WEEK_SHELL = [
    { focus: 'أول خطوة حقيقية', tasks: ['حددت الهدف في جملة واحدة', 'عملت أصغر خطوة كتبتها', 'كتبت إيه اللي حصل بالظبط'] },
    { focus: 'التكرار', tasks: ['عملت الخطوة ٣ مرات على الأقل', 'جربت حاجة صغيرة جديدة', 'راجعت اللي اشتغل واللي لأ'] },
    { focus: 'العقبة', tasks: ['سمّيت العقبة اللي ظهرت فعلًا', 'جربت حل واحد ليها', 'طلبت مساعدة أو سألت حد'] },
    { focus: 'المراجعة', tasks: ['راجعت اللي اتعمل في الشهر', 'قررت تكمّل أو تغيّر الاتجاه', 'حددت الخطوة الجاية'] }
  ];

  function ensurePlan(force) {
    var s = K.Store.get();
    if (s.plan && !force) return s.plan;
    var skillsIds = (K.answerOf('path', 'g2') || {}).selected || [];
    var obsIds = (K.answerOf('path', 'g3') || {}).selected || [];
    s.plan = {
      createdAt: new Date().toISOString(),
      goal: K.textOf('path', 'g1') || '',
      skills: skillsIds.map(function (id) { return K.labelFrom(C.skills, id); }),
      obstacles: obsIds.map(function (id) { return K.labelFrom(C.obstacles, id); }),
      experiment: K.textOf('path', 'g4') || '',
      weeks: WEEK_SHELL.map(function (w, i) {
        return {
          focus: w.focus,
          activities: '',
          experiment: '',
          reflection: '',
          tasks: w.tasks.map(function (t, j) { return { id: 'w' + i + 't' + j, label: t, done: false }; })
        };
      })
    };
    K.Store.save();
    return s.plan;
  }

  function planProgress(plan) {
    var total = 0, done = 0;
    plan.weeks.forEach(function (w) { (w.tasks || []).forEach(function (t) { total++; if (t.done) done++; }); });
    return { total: total, done: done, pct: total ? Math.round(done / total * 100) : 0 };
  }

  /* ============================ action plan ============================ */

  function plan() {
    var state = K.Store.get();
    var hasGoalAnswer = !!K.textOf('path', 'g1');
    var view = el('div', { class: 'view view--plan' });

    view.appendChild(el('header', { class: 'page-head' },
      el('p', { class: 'eyebrow' }, 'خطة الـ٣٠ يوم'),
      el('h1', { class: 'page-title' }, 'من الكلام للفعل'),
      el('p', { class: 'page-lead' }, 'هدف واحد، أربع أسابيع، وخطوات صغيرة. كل حاجة هنا قابلة للتعديل، وبتتحفظ على جهازك أول بأول.')
    ));

    if (!state.plan && !hasGoalAnswer) {
      view.appendChild(el('div', { class: 'panel' },
        el('div', { class: 'panel__body' },
          el('h2', { class: 'panel__title' }, 'الخطة بتبدأ من هدف'),
          el('p', {}, 'المحطة السابعة («ارسم طريقك») هي اللي بتولد الخطة من إجاباتك: الهدف، المهارات، العقبات، وأصغر خطوة.'),
          el('div', { class: 'panel__actions' },
            UI.btn('روح للمحطة السابعة', { href: '#/module/path', variant: 'primary' }),
            UI.btn('اكتب هدفك هنا على طول', {
              variant: 'quiet',
              onClick: function () { ensurePlan(true); UI.refresh(); }
            })))));
      view.appendChild(el('p', { class: 'hint' }, 'لو اخترت تكتب الهدف هنا، الخطة هتتولد فاضية وتقدر تعدّلها كلها.'));
      return view;
    }

    var p = ensurePlan(false);
    var prog = planProgress(p);

    /* goal */
    var goalInput = el('input', { class: 'input', type: 'text', value: p.goal, placeholder: 'هدف واحد، مكتوب في جملة', 'aria-label': 'هدف الخطة' });
    goalInput.addEventListener('input', K.debounce(function () {
      var s = K.Store.get(); s.plan.goal = goalInput.value; K.Store.save();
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
          (function () {
            var i = el('input', { class: 'input', type: 'text', value: p.experiment, placeholder: 'حاجة تتعمل في أقل من ٢٠ دقيقة', 'aria-label': 'أصغر خطوة' });
            i.addEventListener('input', K.debounce(function () {
              var s = K.Store.get(); s.plan.experiment = i.value; K.Store.save();
            }, 250));
            return i;
          })()),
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
    p.weeks.forEach(function (w, wi) {
      var wEl = el('section', { class: 'week' },
        el('div', { class: 'week__head' },
          el('span', { class: 'week__n' }, 'الأسبوع ' + K.arNum(wi + 1)),
          (function () {
            var i = el('input', { class: 'input input--inline', type: 'text', value: w.focus, 'aria-label': 'تركيز الأسبوع ' + (wi + 1) });
            i.addEventListener('input', K.debounce(function () {
              var s = K.Store.get(); s.plan.weeks[wi].focus = i.value; K.Store.save();
            }, 250));
            return i;
          })()));

      var tasks = el('ul', { class: 'tasks' });
      w.tasks.forEach(function (t, ti) {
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
        var s = K.Store.get(); s.plan.weeks[wi].activities = act.value; K.Store.save();
      }, 250));

      var refl = el('textarea', { class: 'input input--area', rows: '3', placeholder: 'مراجعة آخر الأسبوع: إيه اللي حصل؟ إيه اللي اتعلمته؟', 'aria-label': 'مراجعة الأسبوع ' + (wi + 1) });
      refl.value = w.reflection || '';
      refl.addEventListener('input', K.debounce(function () {
        var s = K.Store.get(); s.plan.weeks[wi].reflection = refl.value; K.Store.save();
      }, 250));

      wEl.appendChild(el('div', { class: 'week__fields' },
        el('div', { class: 'field' }, el('label', { class: 'field-label' }, 'أنشطة الأسبوع'), act),
        el('div', { class: 'field' }, el('label', { class: 'field-label' }, 'مراجعة آخر الأسبوع'), refl)));

      weeks.appendChild(wEl);
    });
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'الأربع أسابيع', 'الخطوات الافتراضية اقتراحات تقدر تعدّلها أو تحذفها.'), weeks));

    view.appendChild(el('div', { class: 'plan-foot no-print' },
      UI.btn('تصدير الخطة PDF', { variant: 'primary', onClick: function () { window.print(); } }),
      UI.btn('افتح خريطتي الداخلية', { href: '#/report', variant: 'quiet' }),
      UI.btn('امسح الخطة وأعيد توليدها', {
        variant: 'ghost', size: 'sm',
        onClick: function () {
          if (window.confirm('هتتمسح الخطة الحالية وتتولد من إجاباتك من الأول. متأكد؟')) {
            ensurePlan(true);
            UI.toast('اتولدت الخطة من جديد');
            UI.refresh();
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

  /* ============================ reflection partner ============================ */

  function reflection() {
    var state = K.Store.get();
    var view = el('div', { class: 'view view--reflection' });

    view.appendChild(el('header', { class: 'page-head' },
      el('div', { class: 'page-head__row' },
        el('div', {},
          el('p', { class: 'eyebrow' }, 'المساعد'),
          el('h1', { class: 'page-title' }, C.brand.partnerName)),
        UI.soon()),
      el('p', { class: 'page-lead' }, 'مساعد يساعدك تفكر أعمق في اللي كتبته. لسه مش مبني، ومش هنقول إنه شغال وهو مش شغال.')
    ));

    view.appendChild(el('div', { class: 'panel' },
      el('div', { class: 'panel__body' },
        el('h2', { class: 'panel__title' }, 'إيه اللي هيعمله لما يتبني'),
        el('ul', { class: 'plain-list' },
          el('li', {}, 'يسألك أسئلة أعمق عن إجاباتك، مش أسئلة عامة.'),
          el('li', {}, 'يساعدك تعكس على اللي كتبته، ويرجّع لك كلامك في سياق.'),
          el('li', {}, 'يلاحظ المواضيع اللي بتتكرر في إجاباتك.'),
          el('li', {}, 'يقترح تجارب صغيرة عملية، مش كلام تحفيزي.')),
        el('p', { class: 'hint' }, 'ولما يتبني، أي حاجة يقولها هتتقدم كملاحظة للتفكير، مش كحقيقة نفسية عنك.'))));

    /* working piece: saved questions notebook */
    view.appendChild(el('section', { class: 'section section--tight' },
      UI.sectionHead(null, 'دفتر الأسئلة', 'ده الجزء الشغال فعلًا: أي سؤال بيجيلك في بالك وإنت بتقرأ خريطتك، اكتبه هنا وارجع له. بيتحفظ على جهازك.'),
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
