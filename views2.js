/* NAWA | نواة — views: the module runner (one question per screen) */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA;
  var el = K.el, UI = K.UI, art = K.art;

  /* which way the journey is moving — the transition follows it */
  var navDirection = 'forward';

  function cursorOf(modId) {
    var c = K.Store.get().cursors[modId];
    return typeof c === 'number' ? c : -1;
  }
  function setCursor(modId, i) {
    var s = K.Store.get();
    s.cursors[modId] = i;
    K.Store.save();
  }

  function runner(modId) {
    var mod = K.moduleById(modId);
    if (!mod) return notFound('المحطة مش موجودة');
    var cursor = cursorOf(mod.id);
    var view = el('div', { class: 'view view--module' });
    var idx = K.moduleIndex(mod.id);
    var prevMod = idx > 0 ? C.modules[idx - 1] : null;
    var nextMod = idx < C.modules.length - 1 ? C.modules[idx + 1] : null;

    view.appendChild(el('nav', { class: 'crumbs', 'aria-label': 'مسار الرحلة' },
      el('a', { href: '#/discover' }, 'المحطات السبع'),
      el('span', { class: 'crumbs__sep', 'aria-hidden': 'true' }, '/'),
      el('span', { class: 'crumbs__now' }, 'المحطة ' + mod.num + ' — ' + mod.ar)
    ));

    if (cursor < 0) {
      view.appendChild(introScreen(mod, prevMod));
    } else if (cursor >= mod.questions.length) {
      view.appendChild(closingScreen(mod, nextMod));
    } else {
      view.appendChild(questionScreen(mod, mod.questions[cursor], cursor));
    }
    return view;
  }

  /* ---------------------------- intro ---------------------------- */

  function introScreen(mod, prevMod) {
    var s = K.moduleStats(mod);
    return el('section', { class: 'module-intro' },
      el('div', { class: 'module-intro__art', html: art[mod.art] || art.seed }),
      el('p', { class: 'eyebrow' }, 'المحطة ' + mod.num + ' — ' + mod.en),
      el('h1', { class: 'page-title' }, mod.ar),
      el('div', { class: 'objective' },
        el('p', { class: 'objective__label' }, 'هدف المحطة'),
        el('p', { class: 'objective__text' }, mod.objective)),
      el('div', { class: 'prose' }, mod.intro.map(function (p) { return el('p', {}, p); })),
      el('div', { class: 'module-intro__meta' },
        el('span', { class: 'pill pill--quiet' }, K.arNum(mod.questions.length) + ' أسئلة'),
        el('span', { class: 'pill pill--quiet' }, 'حوالي ' + K.arNum(Math.max(3, Math.round(mod.questions.length * 1.5))) + ' دقايق'),
        s.done > 0 ? el('span', { class: 'pill' }, 'جاوبت ' + K.arNum(s.done) + ' قبل كده') : null),
      el('div', { class: 'module-intro__actions' },
        UI.btn(s.done > 0 ? 'كمل من أول سؤال' : 'ابدأ الأسئلة', {
          variant: 'primary', size: 'lg',
          onClick: function () { setCursor(mod.id, 0); UI.refresh(); }
        }),
        prevMod ? UI.btn('المحطة السابقة: ' + prevMod.ar, { href: '#/module/' + prevMod.id, variant: 'quiet' }) : null
      )
    );
  }

  /* ---------------------------- closing ---------------------------- */

  function closingScreen(mod, nextMod) {
    var s = K.moduleStats(mod);
    var stats = K.allStats();
    var wrap = el('section', { class: 'module-closing' },
      el('div', { class: 'module-closing__art', html: art[mod.art] || art.seed }),
      el('p', { class: 'eyebrow' }, 'خلصت المحطة ' + mod.num),
      el('h1', { class: 'page-title' }, mod.ar),
      el('p', { class: 'module-closing__text' }, mod.closing),
      el('div', { class: 'module-closing__summary' },
        el('div', { class: 'stat' }, el('strong', { text: K.arNum(s.done) + '/' + K.arNum(s.total) }), el('span', {}, 'أسئلة اتجاوبت')),
        el('div', { class: 'stat' }, el('strong', { text: K.arNum(stats.completedModules) + '/' + K.arNum(C.modules.length) }), el('span', {}, 'محطات مكتملة')),
        el('div', { class: 'stat' }, el('strong', { text: K.arNum(stats.pct) + '٪' }), el('span', {}, 'اكتمال البيانات')))
    );

    var actions = el('div', { class: 'module-closing__actions' });
    if (nextMod) {
      actions.appendChild(UI.btn('المحطة اللي بعدها: ' + nextMod.ar, {
        variant: 'primary',
        onClick: function () { setCursor(nextMod.id, -1); UI.navigate('#/module/' + nextMod.id); }
      }));
    } else {
      actions.appendChild(UI.btn('افتح خطتك', { href: '#/plan', variant: 'primary' }));
      actions.appendChild(UI.btn('شوف خريطتك الداخلية', { href: '#/report', variant: 'quiet' }));
    }
    actions.appendChild(UI.btn('شوف لوحة رحلتي', { href: '#/journey', variant: 'quiet' }));
    actions.appendChild(UI.btn('ارجع للمحطات', { href: '#/discover', variant: 'ghost' }));
    wrap.appendChild(actions);
    wrap.appendChild(el('p', { class: 'module-closing__note' }, 'إجاباتك اتحفظت على جهازك. تقدر ترجع تعدل أي إجابة في أي وقت.'));
    return wrap;
  }

  /* ---------------------------- question ---------------------------- */

  function questionScreen(mod, q, index) {
    var total = mod.questions.length;
    var ans = K.answerOf(mod.id, q.id);
    var answered = K.isAnswered(q, ans);
    q._modId = mod.id;

    var wrap = el('section', { class: 'question enter-' + navDirection });

    /* progress */
    wrap.appendChild(el('div', { class: 'question__progress' },
      el('div', { class: 'question__progress-top' },
        el('span', { class: 'question__count' }, 'السؤال ' + K.arNum(index + 1) + ' من ' + K.arNum(total)),
        el('span', { class: 'question__module' }, mod.ar)),
      UI.bar(Math.round(index / total * 100), 'تقدم المحطة')));

    wrap.appendChild(el('h1', { class: 'question__prompt', tabindex: '-1', id: 'question-title' }, q.prompt));
    if (q.hint) wrap.appendChild(el('p', { class: 'hint' }, q.hint));

    /* body by type */
    var body = el('div', { class: 'question__body' });
    var disabled = !!(ans && ans.unsure);
    if (disabled) {
      body.appendChild(el('div', { class: 'unsure-note' },
        el('p', {}, 'قلت إنك مش متأكد في السؤال ده. تقدر ترجع له في أي وقت.'),
        UI.btn('أرجع وأجاوب', {
          variant: 'quiet', size: 'sm',
          'data-fk': 'unsure-off',
          onClick: function () {
            var a = K.answerOf(mod.id, q.id) || {};
            a.unsure = false;
            K.setAnswer(mod.id, q.id, a);
            UI.refresh();
          }
        })));
    } else {
      body.appendChild(inputFor(mod, q, ans));
    }
    wrap.appendChild(body);

    /* re-read: some inputs (ranking) establish a default answer as they render */
    answered = K.isAnswered(q, K.answerOf(mod.id, q.id));

    /* actions */
    var canNext = answered;
    var actions = el('div', { class: 'question__actions' },
      el('div', { class: 'question__actions-main' },
        UI.btn('التالي', {
          variant: 'primary',
          disabled: !canNext,
          onClick: function () {
            navDirection = 'forward';
            setCursor(mod.id, index + 1);
            K.scrollTop();
            UI.refresh();
          }
        }),
        index > 0 ? UI.btn('السابق', {
          variant: 'quiet',
          onClick: function () { navDirection = 'back'; setCursor(mod.id, index - 1); K.scrollTop(); UI.refresh(); }
        }) : UI.btn('السابق', {
          variant: 'quiet',
          onClick: function () { navDirection = 'back'; setCursor(mod.id, -1); K.scrollTop(); UI.refresh(); }
        })
      ),
      el('div', { class: 'question__actions-side' },
        !answered ? el('p', { class: 'question__need' }, 'جاوب، أو اضغط «مش متأكد».') : null,
        !disabled ? UI.btn('مش متأكد', {
          variant: 'ghost', size: 'sm',
          'data-fk': 'unsure-on',
          onClick: function () {
            var a = K.answerOf(mod.id, q.id) || {};
            a.unsure = true;
            K.setAnswer(mod.id, q.id, a);
            UI.refresh();
          }
        }) : null,
        UI.btn('حفظ والعودة لاحقا', {
          variant: 'ghost', size: 'sm',
          onClick: function () {
            K.Store.save();
            UI.toast('إجاباتك اتحفظت. تقدر ترجع تكمل من نفس المكان.');
            UI.navigate('#/discover');
          }
        })
      )
    );
    wrap.appendChild(actions);

    wrap.appendChild(el('div', { class: 'question__foot' },
      el('span', { class: 'save-status', 'aria-live': 'polite', dataset: { state: 'idle' }, text: 'بيتحفظ على الجهاز أول بأول' }),
      el('a', { href: '#/discover', class: 'link-quiet' }, 'خروج للمحطات')));

    return wrap;
  }

  function inputFor(mod, q, ans) {
    var save = function (value) { K.setAnswer(mod.id, q.id, value); };

    /* enable/disable «التالي» without re-rendering the whole screen */
    function refreshNext() {
      var btn = document.querySelector('.question__actions-main .btn--primary');
      var need = document.querySelector('.question__need');
      var ok = K.isAnswered(q, K.answerOf(mod.id, q.id));
      if (btn) btn.disabled = !ok;
      if (need) need.style.visibility = ok ? 'hidden' : 'visible';
    }

    if (q.type === 'open') {
      var ta = el('textarea', {
        class: 'input input--area',
        rows: '6',
        placeholder: q.placeholder || 'اكتب هنا…',
        'aria-labelledby': 'question-title'
      });
      ta.value = (ans && ans.text) || '';
      var count = el('span', { class: 'field-count' }, '');
      var updateCount = function () {
        var n = ta.value.trim().length;
        count.textContent = n ? K.arNum(n) + ' حرف' : 'لسه فاضي';
      };
      updateCount();
      var persist = K.debounce(function () {
        var a = K.answerOf(mod.id, q.id) || {};
        a.text = ta.value;
        a.unsure = false;
        save(a);
        updateCount();
        refreshNext();
      }, 250);
      ta.addEventListener('input', persist);
      return el('div', { class: 'field' }, ta, el('div', { class: 'field-foot' }, count));
    }

    if (q.type === 'multi') {
      var selected = (ans && ans.selected ? ans.selected.slice() : []);
      var grid = el('div', { class: 'options options--multi', role: 'group', 'aria-labelledby': 'question-title' });
      var counter = el('p', { class: 'field-count' });
      var renderCount = function () {
        counter.textContent = K.arNum(selected.length) + (q.max ? ' من ' + K.arNum(q.max) : '') + ' مختار';
      };
      q.options.forEach(function (o) {
        var on = selected.indexOf(o.id) !== -1;
        var btn = el('button', {
          class: 'option' + (on ? ' is-selected' : ''),
          type: 'button',
          'aria-pressed': on ? 'true' : 'false',
          onclick: function () {
            var i = selected.indexOf(o.id);
            if (i === -1) {
              if (q.max && selected.length >= q.max) { UI.toast('الحد الأقصى ' + K.arNum(q.max) + ' اختيارات'); return; }
              selected.push(o.id);
            } else selected.splice(i, 1);
            var nowOn = selected.indexOf(o.id) !== -1;
            btn.classList.toggle('is-selected', nowOn);
            btn.setAttribute('aria-pressed', nowOn ? 'true' : 'false');
            renderCount();
            save({ selected: selected.slice() });
            refreshNext();
          }
        }, el('span', { class: 'option__check', 'aria-hidden': 'true' }),
           el('span', { class: 'option__label' }, o.ar));
        grid.appendChild(btn);
      });
      renderCount();
      return el('div', { class: 'field' }, grid, counter);
    }

    if (q.type === 'single') {
      var picked = ans ? ans.selected : null;
      var list = el('div', { class: 'options options--single', role: 'radiogroup', 'aria-labelledby': 'question-title' });
      var buttons = [];
      q.options.forEach(function (o) {
        var on = picked === o.id;
        var btn = el('button', {
          class: 'option option--radio' + (on ? ' is-selected' : ''),
          type: 'button',
          role: 'radio',
          'aria-checked': on ? 'true' : 'false',
          onclick: function () {
            picked = o.id;
            buttons.forEach(function (b) {
              var sel = b.dataset.opt === o.id;
              b.classList.toggle('is-selected', sel);
              b.setAttribute('aria-checked', sel ? 'true' : 'false');
            });
            save({ selected: o.id });
            refreshNext();
          }
        }, el('span', { class: 'option__dot', 'aria-hidden': 'true' }),
           el('span', { class: 'option__label' }, o.ar));
        btn.dataset.opt = o.id;
        buttons.push(btn);
        list.appendChild(btn);
      });
      return el('div', { class: 'field' }, list);
    }

    if (q.type === 'rating') {
      var val = ans && typeof ans.value === 'number' ? ans.value : null;
      var row = el('div', { class: 'scale', role: 'radiogroup', 'aria-labelledby': 'question-title' });
      var count = el('p', { class: 'field-count' }, val ? 'اخترت ' + K.arNum(val) + ' من ٥' : '');
      var scaleBtns = [];
      [1, 2, 3, 4, 5].forEach(function (n) {
        var on = val === n;
        var btn = el('button', {
          class: 'scale__btn' + (on ? ' is-selected' : ''),
          type: 'button',
          role: 'radio',
          'aria-checked': on ? 'true' : 'false',
          'aria-label': K.arNum(n) + ' من ٥',
          onclick: function () {
            val = n;
            scaleBtns.forEach(function (b) {
              var sel = b.dataset.n === String(n);
              b.classList.toggle('is-selected', sel);
              b.setAttribute('aria-checked', sel ? 'true' : 'false');
            });
            count.textContent = 'اخترت ' + K.arNum(n) + ' من ٥';
            save({ value: n });
            refreshNext();
          }
        }, K.arNum(n));
        btn.dataset.n = String(n);
        scaleBtns.push(btn);
        row.appendChild(btn);
      });
      return el('div', { class: 'field field--scale' },
        el('div', { class: 'scale__labels' },
          el('span', {}, q.low || 'قليل'),
          el('span', {}, q.high || 'كتير')),
        row,
        count);
    }

    if (q.type === 'scalegroup') {
      var values = (ans && ans.values) ? Object.assign({}, ans.values) : {};
      var group = el('div', { class: 'scale-group' });
      q.statements.forEach(function (st) {
        var line = el('div', { class: 'scale-row' },
          el('p', { class: 'scale-row__label' }, st.ar),
          el('div', { class: 'scale scale--compact', role: 'radiogroup', 'aria-label': st.ar }));
        var rowBtns = [];
        [1, 2, 3, 4, 5].forEach(function (n) {
          var on = values[st.id] === n;
          var btn = el('button', {
            class: 'scale__btn' + (on ? ' is-selected' : ''),
            type: 'button', role: 'radio', 'aria-checked': on ? 'true' : 'false',
            'aria-label': st.ar + ': ' + K.arNum(n) + ' من ٥',
            onclick: function () {
              values[st.id] = n;
              rowBtns.forEach(function (b) {
                var sel = b.dataset.n === String(n);
                b.classList.toggle('is-selected', sel);
                b.setAttribute('aria-checked', sel ? 'true' : 'false');
              });
              save({ values: Object.assign({}, values) });
              refreshNext();
            }
          }, K.arNum(n));
          btn.dataset.n = String(n);
          rowBtns.push(btn);
          line.lastChild.appendChild(btn);
        });
        group.appendChild(line);
      });
      return el('div', { class: 'field' }, group);
    }

    if (q.type === 'rank') {
      var opts = K.optionList(q);
      var order = (ans && ans.order && ans.order.length) ? ans.order.slice() : opts.map(function (o) { return o.id; });
      order = order.filter(function (id) { return opts.some(function (o) { return o.id === id; }); });
      opts.forEach(function (o) { if (order.indexOf(o.id) === -1) order.push(o.id); });

      if (!opts.length) {
        return el('div', { class: 'empty empty--inline' },
          el('p', { class: 'empty__title' }, 'لسه مختارتش حاجة ترتبها'),
          el('p', { class: 'empty__body' }, 'السؤال اللي قبله هو اللي بيديك الاختيارات. ارجع له، اختار، وبعدين ارجع هنا.'),
          UI.btn('ارجع للسؤال اللي قبله', {
            variant: 'quiet', size: 'sm',
            onClick: function () {
              var i = mod.questions.indexOf(q);
              setCursor(mod.id, Math.max(0, i - 1));
              K.scrollTop();
              UI.refresh();
            }
          }));
      }

      if (!ans || !ans.order || !ans.order.length) save({ order: order.slice() });

      var rankList = el('ol', { class: 'rank' });
      order.forEach(function (id, i) {
        var label = K.labelFrom(opts, id);
        var item = el('li', { class: 'rank__item' },
          el('span', { class: 'rank__pos', text: K.arNum(i + 1) }),
          el('span', { class: 'rank__label' }, label),
          el('span', { class: 'rank__controls' },
            el('button', {
              class: 'icon-btn', type: 'button', 'aria-label': 'ارفع ' + label, disabled: i === 0,
              'data-fk': 'rank-up-' + id,
              onclick: function () { move(order, i, -1); }
            }, '▲'),
            el('button', {
              class: 'icon-btn', type: 'button', 'aria-label': 'نزل ' + label, disabled: i === order.length - 1,
              'data-fk': 'rank-down-' + id,
              onclick: function () { move(order, i, 1); }
            }, '▼')));
        rankList.appendChild(item);
      });

      function move(arr, from, to) {
        if (to < 0 || to >= arr.length) return;
        var copy = arr.slice();
        var item = copy.splice(from, 1)[0];
        copy.splice(to, 0, item);
        save({ order: copy });
        UI.refresh();
      }

      return el('div', { class: 'field' }, rankList);
    }

    return el('p', {}, 'نوع سؤال غير معروف.');
  }

  function notFound(msg) {
    return el('div', { class: 'view view--empty' },
      el('h1', { class: 'page-title' }, msg || 'الصفحة مش موجودة'),
      el('p', { class: 'page-lead' }, 'يمكن اللينك قديم، أو الصفحة اتغيرت.'),
      UI.btn('ارجع للرئيسية', { href: '#/', variant: 'primary' }));
  }

  global.NAWA_VIEWS = global.NAWA_VIEWS || {};
  global.NAWA_VIEWS.runner = runner;
  global.NAWA_VIEWS.notFound = notFound;
})(window);
