/* NAWA | نواة — shell, navigation, router */
(function (global) {
  'use strict';
  var K = global.NAWA_CORE, C = global.NAWA, UI = K.UI, V = global.NAWA_VIEWS;
  var el = K.el;

  var NAV = [
    { href: '#/', label: 'الرئيسية', match: ['/'] },
    { href: '#/discover', label: 'اكتشف نفسك', match: ['/discover', '/module'] },
    { href: '#/journey', label: 'رحلتي', match: ['/journey'] },
    { href: '#/report', label: 'تقريري', match: ['/report'] }
  ];

  var app = document.getElementById('app');
  var navHost = document.getElementById('nav-host');
  var currentPath = null;

  /* ---------------------------- navigation ---------------------------- */

  function buildNav(path) {
    var active = NAV.filter(function (n) {
      return n.match.some(function (m) { return path === m || path.indexOf(m + '/') === 0; });
    })[0];

    var links = el('ul', { class: 'nav__links', id: 'nav-links' }, NAV.map(function (n) {
      return el('li', {},
        el('a', {
          class: 'nav__link' + (active === n ? ' is-active' : ''),
          href: n.href,
          'aria-current': active === n ? 'page' : null
        }, n.label));
    }));

    var panel = el('div', { class: 'nav__panel', hidden: true, id: 'nav-panel' },
      el('ul', { class: 'nav__panel-links' }, NAV.map(function (n) {
        return el('li', {}, el('a', { class: 'nav__panel-link' + (active === n ? ' is-active' : ''), href: n.href }, n.label));
      }).concat([
        el('li', {}, el('a', { class: 'nav__panel-link', href: '#/plan' }, 'خطة الـ٣٠ يوم')),
        el('li', {}, el('a', { class: 'nav__panel-link', href: '#/reflection' }, 'المساعد'))
      ])));

    var toggle = el('button', {
      class: 'nav__toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'nav-panel',
      'aria-label': 'القائمة',
      onclick: function () {
        var open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
        panel.hidden = open;
        toggle.classList.toggle('is-open', !open);
      }
    }, el('span', { class: 'nav__toggle-bars', 'aria-hidden': 'true' }));

    var node = el('div', { class: 'nav' },
      el('div', { class: 'nav__inner' },
        el('a', { class: 'nav__brand', href: '#/', 'aria-label': 'نواة — الرئيسية' },
          el('span', { class: 'nav__mark', html: K.art.mark }),
          el('span', { class: 'nav__brand-text' },
            el('span', { class: 'nav__brand-en' }, 'NAWA'),
            el('span', { class: 'nav__brand-ar' }, C.brand.ar))),
        links,
        el('div', { class: 'nav__actions' },
          UI.btn('ابدأ رحلتك', { href: '#/onboarding', variant: 'primary', size: 'sm' }),
          toggle)),
      panel);

    navHost.innerHTML = '';
    navHost.appendChild(node);
  }

  function buildFooter() {
    var host = document.getElementById('footer-host');
    host.innerHTML = '';
    host.appendChild(el('footer', { class: 'footer' },
      el('div', { class: 'footer__inner' },
        el('div', { class: 'footer__brand' },
          el('span', { class: 'nav__mark', html: K.art.mark }),
          el('div', {},
            el('p', { class: 'footer__name' }, C.brand.full),
            el('p', { class: 'footer__tagline' }, C.brand.tagline))),
        el('nav', { class: 'footer__nav', 'aria-label': 'روابط' },
          el('ul', {},
            el('li', {}, el('a', { href: '#/discover' }, 'المحطات السبع')),
            el('li', {}, el('a', { href: '#/journey' }, 'لوحة رحلتي')),
            el('li', {}, el('a', { href: '#/report' }, 'خريطتي الداخلية')),
            el('li', {}, el('a', { href: '#/plan' }, 'خطة الـ٣٠ يوم')),
            el('li', {}, el('a', { href: '#/reflection' }, 'المساعد')))),
        el('p', { class: 'footer__note' }, 'الموقع بيشتغل على جهازك: الإجابات بتتحفظ في المتصفح، ومفيش حساب. المساعد لوحده بيبعت سؤالك وإجاباتك علشان يرد.')))
    );
  }

  /* ---------------------------- router ---------------------------- */

  function parse(hash) {
    var h = (hash || '').replace(/^#/, '');
    if (!h || h === '/') return { name: 'landing', path: '/' };
    var parts = h.split('/').filter(Boolean);
    if (parts[0] === 'module' && parts[1]) return { name: 'runner', path: '/module/' + parts[1], arg: parts[1] };
    var simple = ['onboarding', 'discover', 'journey', 'report', 'plan', 'reflection'];
    if (simple.indexOf(parts[0]) !== -1) return { name: parts[0], path: '/' + parts[0] };
    return { name: 'notFound', path: h };
  }

  function render(preserveScroll) {
    var route = parse(window.location.hash);
    var active = document.activeElement;
    var focusKey = active && active.getAttribute ? active.getAttribute('data-fk') : null;
    var view;
    switch (route.name) {
      case 'landing': view = V.landing(); break;
      case 'onboarding': view = V.onboarding(); break;
      case 'discover': view = V.discover(); break;
      case 'runner': view = V.runner(route.arg); break;
      case 'journey': view = V.journey(); break;
      case 'report': view = V.report(); break;
      case 'plan': view = V.plan(); break;
      case 'reflection': view = V.reflection(); break;
      default: view = V.notFound('الصفحة مش موجودة');
    }

    var y = window.scrollY;
    app.innerHTML = '';
    app.appendChild(view);
    buildNav(route.path);

    if (!preserveScroll || route.path !== currentPath) {
      K.scrollTop();
    } else {
      window.scrollTo({ top: y, behavior: 'auto' });
    }
    currentPath = route.path;

    if (focusKey) {
      var again = app.querySelector('[data-fk="' + focusKey + '"]');
      if (again) again.focus({ preventScroll: true });
    }

    var h1 = app.querySelector('h1');
    if (h1 && !preserveScroll && !focusKey) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
  }

  UI.refresh = function () { render(true); };

  window.addEventListener('hashchange', function () {
    render(false);
    var panel = document.getElementById('nav-panel');
    var toggle = document.querySelector('.nav__toggle');
    if (panel && !panel.hidden) {
      panel.hidden = true;
      if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.classList.remove('is-open'); }
    }
  });

  /* ---------------------------- boot ---------------------------- */

  function boot() {
    buildFooter();
    if (!K.Store.storageWorks()) {
      var warn = el('div', { class: 'storage-warning', role: 'status' },
        'المتصفح ده مش بيسمح بالحفظ المحلي، فإجاباتك مش هتتحفظ بعد ما تقفل الصفحة. جرب متصفح تاني أو اطلع من التصفح الخاص.');
      document.body.insertBefore(warn, document.body.firstChild);
    }
    if (!window.location.hash) window.location.replace('#/');
    render(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
