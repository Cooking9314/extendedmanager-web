/* ExtendedManager, интерактив сайта: меню, прокрутка, документация, анимации. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- Источник прокрутки: окно или центр документации ----- */
  var docsMain = $('.docs-main');
  function appMode() { return !!docsMain && window.matchMedia('(min-width: 901px)').matches; }
  function getScroll() { return appMode() ? docsMain.scrollTop : window.scrollY; }
  function getMax() {
    if (appMode()) return docsMain.scrollHeight - docsMain.clientHeight;
    var doc = document.documentElement;
    return doc.scrollHeight - doc.clientHeight;
  }
  function scrollToTop() {
    var behavior = reduced ? 'auto' : 'smooth';
    if (appMode()) docsMain.scrollTo({ top: 0, behavior: behavior });
    else window.scrollTo({ top: 0, behavior: behavior });
  }

  /* ----- Прогресс прокрутки ----- */
  var progress = document.createElement('div');
  progress.className = 'scroll-progress';
  document.body.appendChild(progress);
  var markRail = function () {};
  var markToc = function () {};
  var markTimeline = function () {};

  /* ----- Мобильное меню ----- */
  var toggle = $('.nav-toggle');
  var nav = $('#site-nav');

  function closeMenu() {
    if (nav) nav.classList.remove('is-open');
    if (toggle) {
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });
  }

  /* ----- Шапка, кнопка наверх, прогресс ----- */
  var header = $('.site-header');
  var toTop = $('.to-top');

  toTop.addEventListener('click', scrollToTop);

  function onScroll() {
    var y = getScroll();
    header.classList.toggle('is-scrolled', y > 8);
    toTop.classList.toggle('is-visible', y > (appMode() ? 300 : 600));
    var max = getMax();
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    markToc();
    markRail();
    markTimeline();
  }

  var ticking = false;
  function requestScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { onScroll(); ticking = false; });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  if (docsMain) docsMain.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);

  /* ----- Появление блоков и счётчики ----- */
  function revealNow(el) {
    el.classList.add('is-in');
  }

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      revealNow(entry.target);
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  var tallRevealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      revealNow(entry.target);
      tallRevealObserver.unobserve(entry.target);
    });
  }, { threshold: 0 });

  $$('.reveal').forEach(function (el) {
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      revealNow(el);
    } else if (rect.height > window.innerHeight * 0.5 || el.classList.contains('docs-shell')) {
      tallRevealObserver.observe(el);
    } else {
      revealObserver.observe(el);
    }
  });

  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (reduced) { el.textContent = String(target); return; }
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / 900, 1);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      countUp(entry.target);
      countObserver.unobserve(entry.target);
    });
  }, { threshold: .6 });

  $$('[data-count]').forEach(function (el) { countObserver.observe(el); });

  /* ----- Документация ----- */
  var COMMANDS = [
    ['afk', 'cmd-afk', '', 'Режим AFK с таймером и сообщением.'],
    ['ban', 'cmd-ban', '', 'Бан игрока по нику или адресу.'],
    ['banlist', 'cmd-banlist', '', 'Список активных банов.'],
    ['bansid', 'cmd-bansid', '', 'Бан по идентификатору аккаунта (SID).'],
    ['clearchat', 'cmd-clearchat', '', 'Очистка чата пустыми строками с указанием причины.'],
    ['cloak', 'cmd-cloak', '', 'Скрыть игрока от других.'],
    ['damage', 'cmd-damage', '', 'Нанести игроку урон.'],
    ['do', 'cmd-do', '', 'Ролевое действие от третьего лица.'],
    ['em', 'cmd-em', '', 'Ядро плагина: справка, модули, перезагрузка.'],
    ['endersee', 'cmd-endersee', '', 'Открыть эндер-сундук игрока.'],
    ['feed', 'cmd-feed', '', 'Восстановить сытость игрока.'],
    ['fly', 'cmd-fly', '', 'Включить или выключить полёт.'],
    ['freeze', 'cmd-freeze', '', 'Заморозить игрока на месте.'],
    ['gag', 'cmd-gag', '', 'Запретить голосовой чат (гаг).'],
    ['gaglist', 'cmd-gaglist', '', 'Список активных гагов.'],
    ['gamemode', 'cmd-gamemode', '', 'Сменить игровой режим.'],
    ['geolocate', 'cmd-geolocate', '', 'Геолокация адреса игрока.'],
    ['givedonate', 'cmd-givedonate', '', 'Выдать донат-привилегию.'],
    ['god', 'cmd-god', '', 'Режим бессмертия.'],
    ['heal', 'cmd-heal', '', 'Вылечить игрока.'],
    ['hp', 'cmd-hp', '', 'Установить или посмотреть здоровье.'],
    ['hub', 'cmd-hub', '', 'Перенести игрока на HUB.'],
    ['ignite', 'cmd-ignite', '', 'Поджечь игрока.'],
    ['invsee', 'cmd-invsee', '', 'Открыть инвентарь игрока.'],
    ['kick', 'cmd-kick', '', 'Кикнуть игрока с сервера.'],
    ['kickall', 'cmd-kickall', '', 'Кикнуть всех игроков.'],
    ['kill', 'cmd-kill', '', 'Убить игрока.'],
    ['link', 'cmd-link', '', 'Привязать аккаунт к адресу.'],
    ['login', 'cmd-login', '', 'Войти в аккаунт.'],
    ['me', 'cmd-me', '', 'Ролевое действие от первого лица.'],
    ['mute', 'cmd-mute', '', 'Запретить игроку писать в чат.'],
    ['mutelist', 'cmd-mutelist', '', 'Список активных мьютов.'],
    ['npc', 'cmd-npc', '', 'Управление NPC.'],
    ['register', 'cmd-register', '', 'Зарегистрировать аккаунт.'],
    ['respawn', 'cmd-respawn', '', 'Вернуть игрока на точку возрождения.'],
    ['roll', 'cmd-roll', '', 'Случайное число в заданном диапазоне.'],
    ['say', 'cmd-say', '', 'Сообщение в чат или админ-чат.'],
    ['scale', 'cmd-scale', '', 'Изменить размер игрока.'],
    ['setrank', 'cmd-setrank', '', 'Назначить группу привилегий.'],
    ['setspawn', 'cmd-setspawn', '', 'Установить точку спавна.'],
    ['spawn', 'cmd-spawn', '', 'Телепорт на спавн.'],
    ['speed', 'cmd-speed', '', 'Изменить скорость игрока.'],
    ['sprite', 'cmd-sprite', '', 'Спрайты игры в тексте.'],
    ['symbol', 'cmd-symbol', '', 'Поиск unicode-символа по названию.'],
    ['toponline', 'cmd-toponline', '', 'Топ игроков по наигранному времени.'],
    ['tp', 'cmd-tp', '', 'Телепортироваться к игроку.'],
    ['tphere', 'cmd-tphere', '', 'Телепортировать игрока к себе.'],
    ['tpsend', 'cmd-tpsend', '', 'Перенести игрока на другой сервер.'],
    ['trade', 'cmd-trade', '', 'Обмен предметами между игроками.'],
    ['try', 'cmd-try', '', 'Случайный исход ролевого действия.'],
    ['unban', 'cmd-unban', '', 'Снять бан.'],
    ['uncloak', 'cmd-uncloak', '', 'Вернуть видимость игрока.'],
    ['unfreeze', 'cmd-unfreeze', '', 'Разморозить игрока.'],
    ['ungag', 'cmd-ungag', '', 'Снять гаг.'],
    ['unignite', 'cmd-unignite', '', 'Потушить игрока.'],
    ['unmute', 'cmd-unmute', '', 'Снять мьют.'],
    ['unwarn', 'cmd-unwarn', '', 'Снять предупреждение.'],
    ['vanish', 'cmd-vanish', '', 'Полная невидимость: TAB и команды.'],
    ['warn', 'cmd-warn', '', 'Выдать предупреждение.'],
    ['warnlist', 'cmd-warnlist', '', 'Список предупреждений.'],
    ['whitelist', 'cmd-whitelist', '', 'Управление белым списком.'],
    ['world', 'cmd-world', '', 'Управление мирами.']
  ];  var CHEVRON = '<svg class="cat-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var CAT_ICONS = {
    'FAQs': '<circle cx="12" cy="12" r="9"/><path d="M9.2 9.3a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.4-2.8 4"/><path d="M12 17.4h.01"/>',
    'Конфигурация': '<path d="M4 7h9"/><path d="M17 7h3"/><path d="M4 17h3"/><path d="M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    'Модули': '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    'Команды': '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
    'Интеграции': '<path d="M10 13.6a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M14 10.4a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    'Сообщения': '<path d="M20 14a3 3 0 0 1-3 3H9l-5 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/>',
    'Основы': '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    'Справочник': '<path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13 6-2 12"/>',
    'Принцип работы': '<path d="M8 4H6a2 2 0 0 0-2 2v3a2 2 0 0 1-2 2 2 2 0 0 1 2 2v3a2 2 0 0 0 2 2h2"/><path d="M16 4h2a2 2 0 0 1 2 2v3a2 2 0 0 0 2 2 2 2 0 0 0-2 2v3a2 2 0 0 1-2 2h-2"/>',
    'Ключи реестра': '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 10h4"/><path d="M15 10h2"/><path d="M7 14h10"/>',
    'Токены сообщений': '<path d="M4 6h16"/><path d="M4 12h11"/><path d="M4 18h8"/><circle cx="18.5" cy="15.5" r="2.5"/>'
  };
  var CAT_FALLBACK = '<path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19"/>';

  function catIcon(label) {
    return '<svg class="cat-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (CAT_ICONS[label] || CAT_FALLBACK) + '</svg>';
  }

  function initDocs() {
    var shell = $('.docs-shell');
    var docsSide = $('#docs-side');
    var sideNav = $('.docs-nav');
    var scopeBox = $('#docs-scope');
    var scopeTrigger = $('#docs-scope-trigger');
    var scopeCurIco = $('#docs-scope-current-ico');
    var scopeCurTitle = $('#docs-scope-current-title');
    var scopeCurDesc = $('#docs-scope-current-desc');
    var scopeBtns = $$('.docs-scope-btn');
    var tocList = $('#docs-toc-list');
    var sideTocBox = $('#docs-side-toc');
    var sideTocList = $('#docs-side-toc-list');
    var drawerOpenBtn = $('#docs-drawer-open');
    var drawerCloseBtn = $('#docs-drawer-close');
    var drawerBackdrop = $('#docs-backdrop');
    var drawerCurrent = $('#docs-drawer-current');
    var prevBtn = $('#doc-prev');
    var nextBtn = $('#doc-next');
    var search = $('#docs-search');
    var emptyNote = $('.docs-empty');
    var foundNote = $('#docs-found');
    var docs = $$('.doc');
    if (!sideNav || !docs.length) return;
    var activeDoc = docs[0];
    var activeScope = 'minecraft';

    function openDrawer() {
      if (!docsSide) return;
      docsSide.classList.add('is-open');
      if (drawerBackdrop) drawerBackdrop.hidden = false;
      document.body.classList.add('is-drawer-open');
      if (drawerOpenBtn) drawerOpenBtn.setAttribute('aria-expanded', 'true');
    }

    function closeDrawer() {
      if (!docsSide) return;
      docsSide.classList.remove('is-open');
      if (drawerBackdrop) drawerBackdrop.hidden = true;
      document.body.classList.remove('is-drawer-open');
      if (drawerOpenBtn) drawerOpenBtn.setAttribute('aria-expanded', 'false');
    }

    if (drawerOpenBtn) drawerOpenBtn.addEventListener('click', openDrawer);
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
    window.addEventListener('resize', function () {
      if (appMode()) closeDrawer();
    });

    /* Собираем отдельные пункты и категории из исходной разметки. */
    var entries = [];
    var cur = null;
    Array.prototype.slice.call(sideNav.children).forEach(function (el) {
      if (el.classList.contains('docs-group')) {
        cur = { type: 'group', label: el.textContent.trim(), scope: el.getAttribute('data-scope') || 'minecraft', items: [] };
        entries.push(cur);
        return;
      }
      if (el.classList.contains('docs-link')) {
        var item = {
          doc: el.getAttribute('data-doc'),
          anchor: el.getAttribute('data-anchor') || '',
          scope: el.getAttribute('data-scope') || (cur ? cur.scope : 'minecraft'),
          title: el.textContent.trim(),
          keywords: el.getAttribute('data-keywords') || '',
          solo: el.classList.contains('docs-link-solo') || !cur
        };
        if (item.solo) {
          cur = null;
          entries.push({ type: 'solo', item: item });
        } else {
          cur.items.push(item);
        }
      }
    });
    entries.forEach(function (entry) {
      if (entry.type === 'group' && entry.label === 'Команды') entry.commands = true;
    });

    sideNav.textContent = '';
    entries.forEach(function (entry) {
      if (entry.type === 'solo') {
        var solo = document.createElement('button');
        solo.type = 'button';
        solo.className = 'docs-link docs-link-solo';
        solo.setAttribute('data-doc', entry.item.doc);
        solo.setAttribute('data-scope', entry.item.scope);
        if (entry.item.anchor) solo.setAttribute('data-anchor', entry.item.anchor);
        if (entry.item.keywords) solo.setAttribute('data-keywords', entry.item.keywords);
        solo.innerHTML = catIcon(entry.item.title) + '<span>' + entry.item.title + '</span>';
        sideNav.appendChild(solo);
        return;
      }

      var g = entry;
      var cat = document.createElement('div');
      cat.className = 'docs-cat';
      cat.setAttribute('data-scope', g.scope);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'docs-cat-toggle';
      btn.setAttribute('aria-expanded', 'true');
      var count = g.items.length + (g.commands ? COMMANDS.length : 0);
      btn.innerHTML = catIcon(g.label) + '<span>' + g.label + '</span><span class="cat-count">' + count + '</span>' + CHEVRON;
      var body = document.createElement('div');
      body.className = 'docs-cat-body';
      var inner = document.createElement('div');
      inner.className = 'docs-cat-inner';

      g.items.forEach(function (it) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'docs-link';
        b.setAttribute('data-doc', it.doc);
        b.setAttribute('data-scope', it.scope);
        if (it.anchor) b.setAttribute('data-anchor', it.anchor);
        if (it.keywords) b.setAttribute('data-keywords', it.keywords);
        b.innerHTML = '<span>' + it.title + '</span>';
        inner.appendChild(b);
      });
      if (g.commands) {
        COMMANDS.forEach(function (c) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'docs-link docs-cmd';
          b.setAttribute('data-doc', c[1]);
          b.setAttribute('data-scope', g.scope);
          if (c[2]) b.setAttribute('data-anchor', c[2]);
          b.title = c[3];
          b.innerHTML = '<span>/' + c[0] + '</span>';
          inner.appendChild(b);
        });
      }

      body.appendChild(inner);
      btn.addEventListener('click', function () {
        var collapsed = cat.classList.toggle('is-collapsed');
        btn.setAttribute('aria-expanded', String(!collapsed));
      });
      cat.appendChild(btn);
      cat.appendChild(body);
      sideNav.appendChild(cat);
    });

    var docLinks = $$('.docs-link', sideNav);
    var docScopeMap = {};
    var scopeFirstDoc = {};
    docLinks.forEach(function (l) {
      var d = l.getAttribute('data-doc');
      var s = l.getAttribute('data-scope') || 'minecraft';
      if (!docScopeMap[d]) docScopeMap[d] = s;
      if (!scopeFirstDoc[s]) scopeFirstDoc[s] = d;
    });
    if ($('#doc-start')) scopeFirstDoc.minecraft = 'start';
    if ($('#doc-placeholders')) scopeFirstDoc.placeholders = 'placeholders';
    if ($('#doc-api')) scopeFirstDoc.api = 'api';
    docs.forEach(function (doc) {
      var d = doc.id.slice(4);
      var s = doc.getAttribute('data-scope') || docScopeMap[d] || 'minecraft';
      docScopeMap[d] = s;
    });

    function getPagerOrder(scope) {
      var order = [];
      docLinks.forEach(function (l) {
        if ((l.getAttribute('data-scope') || 'minecraft') !== scope) return;
        var d = l.getAttribute('data-doc');
        if (order.indexOf(d) === -1) order.push(d);
      });
      return order;
    }

    function pageTop(el) {
      var top = 0;
      while (el) { top += el.offsetTop; el = el.offsetParent; }
      return top;
    }

    function scrollToHeading(el, behavior) {
      var b = reduced ? 'auto' : behavior;
      if (appMode()) {
        var top = el.getBoundingClientRect().top - docsMain.getBoundingClientRect().top + docsMain.scrollTop - 18;
        docsMain.scrollTo({ top: top, behavior: b });
      } else {
        window.scrollTo({ top: pageTop(el) - 138, behavior: b });
      }
    }

    function buildToc() {
      tocList.textContent = '';
      if (sideTocList) sideTocList.textContent = '';
      $$('h3[id]', activeDoc).forEach(function (heading) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + heading.id;
        a.textContent = heading.textContent;
        li.appendChild(a);
        tocList.appendChild(li);
        if (sideTocList) sideTocList.appendChild(li.cloneNode(true));
      });
      markToc();
      /* У командных разделов нет подразделов: панель остаётся без заголовка списка. */
      var tocBox = $('.docs-toc');
      if (tocBox) tocBox.classList.toggle('no-headings', !tocList.children.length);
      if (sideTocBox) sideTocBox.hidden = !tocList.children.length;
    }

    markToc = function () {
      var links = $$('a', tocList).concat(sideTocList ? $$('a', sideTocList) : []);
      if (!links.length) return;
      var base = appMode() ? docsMain.getBoundingClientRect().top : 0;
      var threshold = appMode() ? 24 : 160;
      var currentId = links[0].getAttribute('href').slice(1);
      $$('h3[id]', activeDoc).forEach(function (heading) {
        if (heading.getBoundingClientRect().top - base <= threshold) currentId = heading.id;
      });
      links.forEach(function (link) {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + currentId);
      });
    };

    function onTocClick(event) {
      var a = event.target.closest('a');
      if (!a) return;
      event.preventDefault();
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (!el) return;
      closeDrawer();
      scrollToHeading(el, 'smooth');
      history.replaceState(null, '', a.getAttribute('href'));
    }

    tocList.addEventListener('click', onTocClick);
    if (sideTocList) sideTocList.addEventListener('click', onTocClick);

    function setPager(btn, docId) {
      var title = $('.pager-title', btn);
      var desc = $('.pager-desc', btn);
      if (!docId) { btn.disabled = true; title.textContent = ''; desc.textContent = ''; return; }
      btn.disabled = false;
      var art = $('#doc-' + docId);
      var h2 = art && $('h2', art);
      var lead = art && $('.doc-lead', art);
      title.textContent = h2 ? h2.textContent : docId;
      var d = lead ? lead.textContent.trim() : '';
      desc.textContent = d.length > 110 ? d.slice(0, 107).trim() + '…' : d;
    }

    function setScopeOpen(open) {
      if (!scopeBox || !scopeTrigger) return;
      scopeBox.classList.toggle('is-open', open);
      scopeTrigger.setAttribute('aria-expanded', String(open));
    }

    function applyScopeUi(scope) {
      activeScope = scope;
      var activeBtn = null;
      scopeBtns.forEach(function (btn) {
        var on = btn.getAttribute('data-scope') === scope;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-pressed', String(on));
        if (on) activeBtn = btn;
      });
      if (activeBtn) {
        var btnIco = $('.docs-scope-ico', activeBtn);
        var btnTitle = $('.docs-scope-text strong', activeBtn);
        var btnDesc = $('.docs-scope-text span', activeBtn);
        if (scopeCurIco && btnIco) scopeCurIco.innerHTML = btnIco.innerHTML;
        if (scopeCurTitle && btnTitle) scopeCurTitle.textContent = btnTitle.textContent;
        if (scopeCurDesc && btnDesc) scopeCurDesc.textContent = btnDesc.textContent;
      }
      if (search && search.placeholder !== undefined) {
        search.placeholder = 'Поиск';
      }
      filterDocs();
    }

    function openDoc(id, anchorId, push) {
      var doc = $('#doc-' + id);
      if (!doc) return;
      var targetScope = docScopeMap[id] || 'minecraft';
      if (targetScope !== activeScope) applyScopeUi(targetScope);
      activeDoc = doc;
      docs.forEach(function (item) { item.classList.toggle('is-active', item === doc); });
      var h2 = $('h2', doc);
      if (drawerCurrent) drawerCurrent.textContent = h2 ? h2.textContent : id;
      var link = null;
      if (anchorId) link = docLinks.filter(function (l) { return l.getAttribute('data-doc') === id && l.getAttribute('data-anchor') === anchorId; })[0];
      if (!link) link = docLinks.filter(function (l) { return l.getAttribute('data-doc') === id; })[0];
      docLinks.forEach(function (l) { l.classList.toggle('is-active', l === link); });
      if (link) {
        var cat = link.closest('.docs-cat');
        if (cat) {
          cat.classList.remove('is-collapsed');
          var t = $('.docs-cat-toggle', cat);
          if (t) t.setAttribute('aria-expanded', 'true');
        }
        if (appMode()) link.scrollIntoView({ block: 'nearest' });
      }
      var pagerOrder = getPagerOrder(activeScope);
      var idx = pagerOrder.indexOf(id);
      setPager(prevBtn, idx > 0 ? pagerOrder[idx - 1] : null);
      setPager(nextBtn, idx > -1 && idx < pagerOrder.length - 1 ? pagerOrder[idx + 1] : null);
      buildToc();
      if (push) history.replaceState(null, '', anchorId ? '#' + anchorId : '#doc-' + id);
    }

    function goDoc(id, anchorId) {
      openDoc(id, anchorId, true);
      closeDrawer();
      var anchorEl = anchorId ? document.getElementById(anchorId) : null;
      if (appMode()) {
        if (anchorEl) scrollToHeading(anchorEl, 'smooth');
        else docsMain.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      } else if (anchorEl) {
        scrollToHeading(anchorEl, 'smooth');
      } else {
        var top = pageTop(docsMain) - 134;
        if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
      }
    }

    if (scopeTrigger && scopeBox) {
      scopeTrigger.addEventListener('click', function () {
        setScopeOpen(!scopeBox.classList.contains('is-open'));
      });
      document.addEventListener('click', function (event) {
        if (scopeBox.classList.contains('is-open') && !scopeBox.contains(event.target)) {
          setScopeOpen(false);
        }
      });
    }

    scopeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextScope = btn.getAttribute('data-scope') || 'minecraft';
        setScopeOpen(false);
        if (nextScope === activeScope) return;
        if (search && search.value) search.value = '';
        applyScopeUi(nextScope);
        var currentId = activeDoc.id.slice(4);
        if ((docScopeMap[currentId] || 'minecraft') !== nextScope) {
          var firstId = scopeFirstDoc[nextScope] || getPagerOrder(nextScope)[0];
          if (firstId) {
            openDoc(firstId, null, true);
            if (appMode()) docsMain.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
          }
        }
      });
    });

    docLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        goDoc(link.getAttribute('data-doc'), link.getAttribute('data-anchor') || null);
      });
    });

    /* Ссылки на другой раздел прямо в тексте статьи. */
    docsMain.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target) return;
      var owner = target.closest('.doc');
      if (!owner) return;
      event.preventDefault();
      goDoc(owner.id.slice(4), target === owner ? null : target.id);
    });

    prevBtn.addEventListener('click', function () {
      var pagerOrder = getPagerOrder(activeScope);
      var idx = pagerOrder.indexOf(activeDoc.id.slice(4));
      if (idx > 0) goDoc(pagerOrder[idx - 1], null);
    });
    nextBtn.addEventListener('click', function () {
      var pagerOrder = getPagerOrder(activeScope);
      var idx = pagerOrder.indexOf(activeDoc.id.slice(4));
      if (idx > -1 && idx < pagerOrder.length - 1) goDoc(pagerOrder[idx + 1], null);
    });

    function filterDocs() {
      var query = search.value.trim().toLowerCase();
      var visible = 0;

      $$('.docs-link-solo', sideNav).forEach(function (l) {
        var inScope = (l.getAttribute('data-scope') || 'minecraft') === activeScope;
        var hay = (l.textContent + ' ' + (l.title || '') + ' ' + (l.getAttribute('data-keywords') || '')).toLowerCase();
        var show = inScope && (!query || hay.indexOf(query) !== -1);
        l.hidden = !show;
        if (show) visible++;
      });

      $$('.docs-cat', sideNav).forEach(function (cat) {
        var inScope = (cat.getAttribute('data-scope') || 'minecraft') === activeScope;
        if (!inScope) { cat.hidden = true; return; }
        var links = $$('.docs-link', cat);
        var vis = 0;
        links.forEach(function (l) {
          var hay = (l.textContent + ' ' + (l.title || '') + ' ' + (l.getAttribute('data-keywords') || '')).toLowerCase();
          var show = !query || hay.indexOf(query) !== -1;
          l.hidden = !show;
          if (show) vis++;
        });
        var t = $('.docs-cat-toggle', cat);
        if (query) { cat.classList.remove('is-collapsed'); if (t) t.setAttribute('aria-expanded', 'true'); }
        cat.hidden = vis === 0;
        var badge = $('.cat-count', cat);
        if (badge) badge.textContent = query ? vis : links.length;
        visible += vis;
      });
      emptyNote.hidden = visible !== 0;
      if (foundNote) {
        foundNote.hidden = !query;
        if (query) foundNote.textContent = 'Разделов по запросу: ' + visible;
      }
    }

    search.addEventListener('input', filterDocs);
    search.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') {
        var first = docLinks.filter(function (link) {
          return !link.hidden && (link.getAttribute('data-scope') || 'minecraft') === activeScope;
        })[0];
        if (first) goDoc(first.getAttribute('data-doc'), first.getAttribute('data-anchor') || null);
      }
      if (event.key === 'Escape') { search.value = ''; filterDocs(); search.blur(); }
    });

    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        if (!appMode()) openDrawer();
        search.focus();
        search.select();
      }
      if (event.key === 'Escape') { closeMenu(); closeDrawer(); setScopeOpen(false); }
    });

    applyScopeUi(activeScope);

    var hash = window.location.hash;
    var defaultId = scopeFirstDoc[activeScope] || getPagerOrder(activeScope)[0];
    /* Старые ссылки вида #cmd-ban (без doc-) тоже открывают раздел о команде. */
    if (hash.length > 1 && hash.indexOf('#doc-') !== 0
        && !document.getElementById(hash.slice(1)) && $('#doc-' + hash.slice(1))) {
      hash = '#doc-' + hash.slice(1);
    }
    if (hash.indexOf('#doc-') === 0) {
      var id = hash.slice(5);
      if ($('#doc-' + id)) {
        openDoc(id, null, false);
        if (appMode()) docsMain.scrollTo({ top: 0, behavior: 'instant' });
        else window.scrollTo({ top: pageTop(shell) - 84, behavior: 'instant' });
      } else openDoc(defaultId, null, false);
    } else if (hash.length > 1) {
      var target = document.getElementById(hash.slice(1));
      var owner = target && target.closest('.doc');
      if (owner) {
        openDoc(owner.id.slice(4), target.id, false);
        var land = function () { scrollToHeading(target, 'instant'); };
        land();
        var settled = false;
        ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (ev) {
          window.addEventListener(ev, function () { settled = true; }, { once: true, passive: true });
        });
        var reland = function () { if (!settled) land(); };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(reland);
        window.addEventListener('load', reland);
      } else openDoc(defaultId, null, false);
    } else {
      openDoc(defaultId, null, false);
    }
  }

  if ($('.docs-link')) initDocs();

  /* ----- Обновления: панель версий, фильтр, мета, прогресс ----- */
  var KIND_LABEL = { add: 'добавлено', change: 'изменено', fix: 'исправлено', sec: 'безопасность', net: 'сеть', remove: 'удалено', other: 'прочее' };
  var KIND_ORDER = ['add', 'change', 'fix', 'sec', 'net', 'remove', 'other'];
  var CAT_LABEL = { major: 'Крупное обновление', minor: 'Обновление', patch: 'Патч' };
  var MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  function initUpdates() {
    var rail = $('#release-rail');
    var sideBox = $('#updates-side');
    var drawerOpenBtn = $('#updates-drawer-open');
    var drawerCloseBtn = $('#updates-drawer-close');
    var drawerBackdrop = $('#updates-backdrop');
    var drawerCurrent = $('#updates-drawer-current');
    var releases = $$('.release');
    if (!releases.length) return;

    var kindBtns = $$('.kind-btn');
    var catBtns = $$('.cat-btn');
    var statusRow = $('#updates-status');
    var note = $('#updates-filter-note');
    var empty = $('#updates-empty');
    var search = $('#updates-search');
    var clearBtn = $('#updates-clear');
    var resetBtn = $('#updates-reset');
    var resetInlineBtn = $('#updates-reset-inline');
    var toggleAllBtn = $('#updates-toggle-all');
    var KEEP_OPEN = 5;
    var FOLD_ITEMS = 6;
    var expanded = false;
    var openCards = {};

    function openUpdatesDrawer() {
      if (!sideBox) return;
      sideBox.classList.add('is-open');
      if (drawerBackdrop) drawerBackdrop.hidden = false;
      document.body.classList.add('is-drawer-open');
      if (drawerOpenBtn) drawerOpenBtn.setAttribute('aria-expanded', 'true');
    }

    function closeUpdatesDrawer() {
      if (!sideBox) return;
      sideBox.classList.remove('is-open');
      if (drawerBackdrop) drawerBackdrop.hidden = true;
      document.body.classList.remove('is-drawer-open');
      if (drawerOpenBtn) drawerOpenBtn.setAttribute('aria-expanded', 'false');
    }

    if (drawerOpenBtn) drawerOpenBtn.addEventListener('click', openUpdatesDrawer);
    if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', closeUpdatesDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeUpdatesDrawer);
    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) closeUpdatesDrawer();
    });

    function plural(n, one, few, many) {
      var m10 = n % 10, m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return one;
      if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
      return many;
    }

    /* Категория берётся из номера версии: x.0.0 крупная, x.y.0 обновление, остальное патч; класс release-minor задаёт обновление вручную */
    function catOf(r) {
      if (r.classList.contains('release-first')) return 'major';
      if (r.classList.contains('release-major')) return 'major';
      if (r.classList.contains('release-minor')) return 'minor';
      var el = $('.release-version', r);
      var p = el ? el.textContent.trim().split('.').map(Number) : [];
      if (p.length < 3 || p.some(function (n) { return isNaN(n); })) return 'patch';
      if (!p[1] && !p[2]) return 'major';
      return p[2] ? 'patch' : 'minor';
    }

    var catTotals = { major: 0, minor: 0, patch: 0 };
    var kindTotals = {};
    var totalItems = 0;

    releases.forEach(function (r) {
      var cat = catOf(r);
      var card = $('.release-card', r);
      var head = $('.release-head', r);
      var list = $('.release-list', r);
      var items = list ? $$('.release-list li', list) : [];
      var time = head ? $('time', head) : null;
      var nameEl = head ? $('.release-name', head) : null;
      var nameText = nameEl ? nameEl.textContent.trim() : '';

      r.setAttribute('data-cat', cat);
      if (cat === 'major') r.classList.add('release-major');
      if (nameText) r.classList.add('release-named');
      catTotals[cat]++;
      totalItems += items.length;
      if (time && time.getAttribute('datetime')) r.setAttribute('data-period', time.getAttribute('datetime').slice(0, 7));

      var counts = {};
      items.forEach(function (li) {
        KIND_ORDER.forEach(function (k) {
          if (!li.classList.contains('k-' + k)) return;
          counts[k] = (counts[k] || 0) + 1;
          kindTotals[k] = (kindTotals[k] || 0) + 1;
        });
      });

      var ver = head ? $('.release-version', head) : null;
      var verText = ver ? ver.textContent.trim() : '';
      var link = rail ? $('.rail-link[href="#' + r.id + '"]', rail) : null;
      if (link) {
        link.setAttribute('data-cat', cat);
        if (nameText) link.setAttribute('data-name', nameText);
        if (time) link.title = time.textContent.trim() + ' · ' + CAT_LABEL[cat] + (nameText ? ' · «' + nameText + '»' : '');
        link.innerHTML = '<span class="rl-ver">' + verText + '</span>' +
          (nameText ? '<span class="rl-name">' + nameText + '</span>' : (time ? '<span class="rl-date">' + time.textContent.trim().replace(' 2026', '') + '</span>' : ''));
      }

      if (!head || !card || !list || !ver) return;

      /* Чистая шапка карточки без пилюль и водяных знаков */
      var badge = $('.release-badge', head);
      var tags = $('.release-tags', card);
      var noteEl = $('.release-note', card);

      var meta = document.createElement('div');
      meta.className = 'release-meta';
      KIND_ORDER.forEach(function (k) {
        if (!counts[k]) return;
        var s = document.createElement('span');
        s.title = KIND_LABEL[k] + ': ' + counts[k];
        s.innerHTML = '<i class="k-' + k + '"></i>' + counts[k];
        meta.appendChild(s);
      });

      var infoLine = document.createElement('div');
      infoLine.className = 'release-subline';
      var chip = document.createElement('span');
      chip.className = 'rel-cat cat-' + cat;
      chip.textContent = CAT_LABEL[cat];
      infoLine.appendChild(chip);
      if (time) {
        var sep = document.createElement('span');
        sep.className = 'rel-sep';
        sep.setAttribute('aria-hidden', 'true');
        sep.textContent = '·';
        infoLine.appendChild(sep);
        infoLine.appendChild(time);
      }
      if (badge) infoLine.appendChild(badge);

      var top = document.createElement('div');
      top.className = 'release-top';
      var left = document.createElement('div');
      left.className = 'release-id';
      var right = document.createElement('div');
      right.className = 'release-side';

      left.appendChild(ver);
      left.appendChild(infoLine);
      right.appendChild(meta);
      top.appendChild(left);
      top.appendChild(right);

      card.textContent = '';
      card.appendChild(top);
      if (nameEl) card.appendChild(nameEl);
      if (noteEl) card.appendChild(noteEl);
      card.appendChild(list);
      if (tags) {
        tags.classList.add('is-foot');
        card.appendChild(tags);
      }

      /* Длинные списки показываем по частям */
      if (items.length > FOLD_ITEMS) {
        var more = document.createElement('button');
        more.type = 'button';
        more.className = 'rel-more';
        more.addEventListener('click', function () {
          openCards[r.id] = !openCards[r.id];
          applyFilter();
        });
        card.appendChild(more);
        r._more = more;
      }
    });

    /* Маркеры периодов на шкале времени */
    var lastPeriod = null;
    releases.forEach(function (r) {
      var d = r.getAttribute('data-period');
      if (!d || d === lastPeriod) return;
      lastPeriod = d;
      var m = document.createElement('div');
      m.className = 'tl-period';
      m.setAttribute('data-period', d);
      var parts = d.split('-');
      m.innerHTML = '<span class="tl-period-name">' + (MONTHS[parseInt(parts[1], 10) - 1] || d) + ' ' + parts[0] + '</span>' +
        '<span class="tl-period-count"></span>';
      r.parentNode.insertBefore(m, r);
    });
    var periods = $$('.tl-period');
    periods.forEach(function (p) {
      var d = p.getAttribute('data-period');
      var n = releases.filter(function (r) { return r.getAttribute('data-period') === d; }).length;
      p.querySelector('.tl-period-count').textContent = n + ' ' + plural(n, 'релиз', 'релиза', 'релизов');
    });

    var expandBtn = null;
    if (releases.length > KEEP_OPEN) {
      expandBtn = document.createElement('button');
      expandBtn.type = 'button';
      expandBtn.className = 'updates-expand';
      expandBtn.addEventListener('click', function () {
        expanded = !expanded;
        applyFilter();
      });
      $('.timeline').appendChild(expandBtn);
    }

    function applyFilter() {
      var kind = 'all', cat = 'all';
      kindBtns.forEach(function (b) { if (b.classList.contains('is-active')) kind = b.getAttribute('data-kind'); });
      catBtns.forEach(function (b) { if (b.classList.contains('is-active')) cat = b.getAttribute('data-cat'); });
      var query = search ? search.value.trim().toLowerCase() : '';
      var plain = !query && kind === 'all' && cat === 'all';
      var shownReleases = 0, shownItems = 0, oldTotal = releases.length - KEEP_OPEN;

      releases.forEach(function (r, idx) {
        var items = $$('.release-list li', r);
        var match = 0;
        items.forEach(function (li) {
          var okKind = kind === 'all' || li.classList.contains('k-' + kind);
          var okText = !query || li.textContent.toLowerCase().indexOf(query) !== -1;
          li.classList.toggle('is-out', !okText);
          li.classList.toggle('is-dimmed', okText && !okKind);
          if (okKind && okText) match++;
        });

        var folded = !!r._more && plain && !openCards[r.id];
        items.forEach(function (li, i) { li.classList.toggle('is-cut', folded && i >= FOLD_ITEMS); });
        if (r._more) {
          r._more.hidden = !plain;
          r._more.classList.toggle('is-open', !folded);
          r._more.textContent = folded
            ? 'Показать все ' + items.length + ' ' + plural(items.length, 'изменение', 'изменения', 'изменений')
            : 'Свернуть список';
        }

        var foldedOld = idx >= KEEP_OPEN && !expanded && plain;
        var wrongCat = cat !== 'all' && r.getAttribute('data-cat') !== cat;
        var hidden = foldedOld || wrongCat || (!!query && match === 0);
        r.classList.toggle('is-out', hidden);
        r.classList.toggle('is-dimmed', !hidden && kind !== 'all' && match === 0);
        if (!hidden) { shownReleases++; shownItems += match; }
      });

      periods.forEach(function (p) {
        var d = p.getAttribute('data-period');
        var any = releases.some(function (r) {
          return r.getAttribute('data-period') === d && !r.classList.contains('is-out');
        });
        p.classList.toggle('is-out', !any);
      });

      if (expandBtn) {
        expandBtn.hidden = !plain;
        expandBtn.classList.toggle('is-open', expanded);
        expandBtn.textContent = expanded ? 'Свернуть старые версии' : 'Показать старые версии (' + oldTotal + ')';
      }
      if (toggleAllBtn) {
        toggleAllBtn.hidden = !plain || releases.length <= KEEP_OPEN;
        toggleAllBtn.classList.toggle('is-open', expanded);
        toggleAllBtn.textContent = expanded ? 'Свернуть к свежим' : 'Показать все ' + releases.length;
      }
      if (clearBtn) clearBtn.hidden = !query;
      if (empty) empty.hidden = shownReleases !== 0;
      if (statusRow) statusRow.hidden = plain;
      if (note) {
        if (plain) note.textContent = '';
        else {
          var where = shownReleases + ' ' + plural(shownReleases, 'релизе', 'релизах', 'релизах');
          note.textContent = (query
            ? 'Совпадений: ' + shownItems + ' в ' + where + '.'
            : 'Показано изменений: ' + shownItems + ' в ' + where + '.') +
            (cat === 'all' ? '' : ' Категория: ' + CAT_LABEL[cat].toLowerCase() + '.');
        }
      }
      if (markRail) markRail();
    }

    function resetFilters() {
      if (search) search.value = '';
      kindBtns.forEach(function (o, i) { o.classList.toggle('is-active', i === 0); });
      catBtns.forEach(function (o, i) { o.classList.toggle('is-active', i === 0); });
      expanded = false;
      openCards = {};
      applyFilter();
    }

    catBtns.forEach(function (b) {
      var c = b.getAttribute('data-cat');
      var n = c === 'all' ? releases.length : catTotals[c];
      b.insertAdjacentHTML('beforeend', '<em class="uc-count">' + n + '</em>');
      b.addEventListener('click', function () {
        catBtns.forEach(function (o) { o.classList.toggle('is-active', o === b); });
        applyFilter();
      });
    });
    kindBtns.forEach(function (b) {
      var k = b.getAttribute('data-kind');
      var n = k === 'all' ? totalItems : (kindTotals[k] || 0);
      b.insertAdjacentHTML('beforeend', '<em class="uc-count">' + n + '</em>');
      b.addEventListener('click', function () {
        kindBtns.forEach(function (o) { o.classList.toggle('is-active', o === b); });
        applyFilter();
      });
    });

    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', function () {
        expanded = !expanded;
        applyFilter();
      });
    }
    if (search) {
      search.addEventListener('input', applyFilter);
      search.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        search.value = '';
        applyFilter();
        search.blur();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (!search) return;
        search.value = '';
        search.focus();
        applyFilter();
      });
    }
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (resetInlineBtn) resetInlineBtn.addEventListener('click', resetFilters);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeUpdatesDrawer();
      if (!search || !(event.ctrlKey || event.metaKey)) return;
      if (event.key.toLowerCase() !== 'f') return;
      event.preventDefault();
      search.focus();
      search.select();
    });

    applyFilter();
    /* Ссылка на свёрнутую версию должна раскрыть список. */
    if (window.location.hash) {
      var land = document.getElementById(window.location.hash.slice(1));
      if (land && land.classList.contains('release')) {
        if (!land.offsetParent) expanded = true;
        openCards[land.id] = true;
        applyFilter();
      }
    }

    /* Прогресс чтения: по шкале релизов и по боковой панели версий */
    var fill = $('.timeline-progress i');
    var railFill = $('.rail-progress i');
    var timeline = $('.timeline');
    markTimeline = function () {
      if (fill && timeline) {
        var rect = timeline.getBoundingClientRect();
        var passed = Math.min(Math.max(window.innerHeight * .5 - rect.top, 0), rect.height);
        fill.style.height = (rect.height > 0 ? (passed / rect.height) * 100 : 0) + '%';
      }
      if (railFill) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - doc.clientHeight;
        railFill.style.width = (max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0) + '%';
      }
    };

    if (!rail) { markTimeline(); return; }
    var links = $$('.rail-link', rail);
    var readout = $('#rail-current');
    var lastActive = null;

    links.forEach(function (a) {
      a.addEventListener('click', function (event) {
        var el = document.getElementById(a.getAttribute('href').slice(1));
        if (!el) return;
        event.preventDefault();
        closeUpdatesDrawer();
        if (!el.offsetParent && !expanded) expanded = true;
        openCards[el.id] = true;
        applyFilter();
        var offset = window.innerWidth <= 960 ? 132 : 84;
        var top = el.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
        history.replaceState(null, '', a.getAttribute('href'));
      });
    });

    markRail = function () {
      var shown = releases.filter(function (r) { return !!r.offsetParent; });
      if (!shown.length) return;
      var current = shown[0];
      shown.forEach(function (r) { if (r.getBoundingClientRect().top <= 160) current = r; });
      var doc = document.documentElement;
      if (window.scrollY + doc.clientHeight >= doc.scrollHeight - 4) current = shown[shown.length - 1];
      if (current === lastActive) return;
      lastActive = current;
      links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + current.id); });
      var v = $('.release-version', current);
      var t = $('time', current);
      var vText = v ? v.textContent.trim() : '';
      var tText = t ? t.textContent.trim() : '';
      if (readout) {
        var b = readout.querySelector('b');
        var em = readout.querySelector('em');
        if (b && vText) b.textContent = vText;
        if (em && tText) em.textContent = tText;
      }
      if (drawerCurrent && vText) {
        drawerCurrent.textContent = vText + (tText ? ' · ' + tText : '');
      }
      var act = $('.rail-link.is-active', rail);
      if (act && window.innerWidth > 960) {
        var ar = act.getBoundingClientRect(), rr = rail.getBoundingClientRect();
        if (ar.top < rr.top || ar.bottom > rr.bottom) {
          act.scrollIntoView({ block: 'nearest' });
        }
      }
    };

    markRail();
    markTimeline();
  }

  if ($('.release')) initUpdates();

  /* ----- Карусели: возможности и модули ----- */
  function initCarousel() {
    $$('.carousel').forEach(function (root) {
    var track = $('.carousel-track', root);
    var cards = track ? Array.prototype.slice.call(track.children) : [];
    var prev = $('[data-car-prev]', root);
    var next = $('[data-car-next]', root);
    var dotsBox = $('[data-car-dots]', root);
    if (!track || !prev || !next || !dotsBox || !cards.length) return;

    function step() {
      var gap = parseFloat(getComputedStyle(track).gap) || 16;
      return cards[0].getBoundingClientRect().width + gap;
    }
    function perView() { return Math.max(1, Math.round(track.clientWidth / step())); }
    function maxIndex() { return Math.max(0, cards.length - perView()); }
    function currentIndex() { return Math.min(maxIndex(), Math.round(track.scrollLeft / step())); }

    var dots = [];
    function buildDots() {
      dotsBox.textContent = '';
      dots = [];
      for (var i = 0; i <= maxIndex(); i++) {
        var d = document.createElement('button');
        d.type = 'button';
        d.className = 'car-dot';
        d.setAttribute('aria-label', 'Карточка ' + (i + 1));
        (function (idx) { d.addEventListener('click', function () { track.scrollTo({ left: idx * step(), behavior: reduced ? 'auto' : 'smooth' }); }); })(i);
        dotsBox.appendChild(d);
        dots.push(d);
      }
    }
    function update() {
      var i = currentIndex();
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    }

    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });

    var scrollTick = false;
    track.addEventListener('scroll', function () {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(function () { update(); scrollTick = false; });
    }, { passive: true });

    track.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); next.click(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); prev.click(); }
    });

    /* Перетаскивание мышью/пальцем без случайного перехода по ссылке */
    var down = false, startX = 0, startScroll = 0, moved = false, suppress = false;
    track.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      down = true; moved = false;
      startX = event.clientX; startScroll = track.scrollLeft;
    });
    track.addEventListener('pointermove', function (event) {
      if (!down) return;
      var dx = event.clientX - startX;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        /* Захват только после начала перетаскивания: иначе клик по ссылке
           достаётся треку, а не карточке, и переход не происходит. */
        try { track.setPointerCapture(event.pointerId); } catch (e) {}
      }
      if (moved) { track.scrollLeft = startScroll - dx; event.preventDefault(); }
    });
    function endDrag(event) {
      if (!down) return;
      down = false;
      if (track.hasPointerCapture && track.hasPointerCapture(event.pointerId)) {
        try { track.releasePointerCapture(event.pointerId); } catch (e) {}
      }
      if (moved) { suppress = true; window.setTimeout(function () { suppress = false; }, 60); }
    }
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', function (event) {
      if (suppress) { event.preventDefault(); event.stopPropagation(); }
    }, true);

    window.addEventListener('resize', function () { buildDots(); update(); });
    buildDots();
    update();
    });
  }
  initCarousel();

  /* ----- Настройки сайта (тема, лигатуры, Nerd Font в localStorage) ----- */
  var SETTINGS_KEY = 'em-settings';
  var SETTINGS_DEFAULT = { theme: 'dark', ligatures: true, nerdfont: false };

  function normalizeTheme(value) {
    return value === 'light' || value === 'amoled' ? value : 'dark';
  }

  function readSettings() {
    try {
      var raw = window.localStorage ? window.localStorage.getItem(SETTINGS_KEY) : null;
      var parsed = raw ? JSON.parse(raw) : {};
      return {
        theme: normalizeTheme(parsed && parsed.theme),
        ligatures: parsed && parsed.ligatures === false ? false : true,
        nerdfont: Boolean(parsed && parsed.nerdfont === true)
      };
    } catch (e) {
      return { theme: SETTINGS_DEFAULT.theme, ligatures: SETTINGS_DEFAULT.ligatures, nerdfont: SETTINGS_DEFAULT.nerdfont };
    }
  }

  function saveSettings(state) {
    try {
      if (window.localStorage) window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function applySettings(state) {
    var root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-ligatures', state.ligatures ? 'on' : 'off');
    root.setAttribute('data-nerdfont', state.nerdfont ? 'on' : 'off');
    var themeMeta = $('meta[name="theme-color"]');
    if (themeMeta) {
      var metaColor = state.theme === 'light' ? '#f6f7fb' : (state.theme === 'amoled' ? '#000000' : '#0b0d12');
      themeMeta.setAttribute('content', metaColor);
    }
  }

  function initSettings() {
    var triggers = $$('[data-settings-open]');
    var state = readSettings();
    applySettings(state);
    if (!triggers.length) return;

    var dialog = document.createElement('dialog');
    dialog.className = 'settings-dialog';
    dialog.id = 'settings-dialog';
    dialog.setAttribute('aria-labelledby', 'settings-title');
    dialog.innerHTML =
      '<div class="settings-panel">' +
        '<div class="settings-head">' +
          '<h2 id="settings-title">Настройки</h2>' +
          '<button class="settings-close" type="button" aria-label="Закрыть настройки">' +
            '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="callout callout-warning settings-notice" role="alert">' +
          '<p class="callout-head">' +
            '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>' +
            'Предупреждение' +
          '</p>' +
          '<p>Настройки хранятся локально в кэше браузера (<code>localStorage</code>) и действуют только на этом устройстве. При очистке данных сайта они сбросятся к стандартным.</p>' +
        '</div>' +
        '<div class="settings-body">' +
          '<div class="settings-row settings-row-theme">' +
            '<div class="settings-row-info">' +
              '<span class="settings-label" id="settings-theme-label">Тема оформления</span>' +
              '<span class="settings-desc">Светлая, тёмная или чистая чёрная AMOLED-палитра</span>' +
            '</div>' +
            '<div class="settings-segmented" role="radiogroup" aria-labelledby="settings-theme-label">' +
              '<button type="button" class="settings-seg-btn" data-theme-opt="dark" role="radio" aria-checked="true">' +
                '<span class="settings-seg-main">' +
                  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>' +
                  '<span>Тёмная</span>' +
                '</span>' +
              '</button>' +
              '<button type="button" class="settings-seg-btn" data-theme-opt="amoled" role="radio" aria-checked="false">' +
                '<span class="settings-seg-main">' +
                  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/></svg>' +
                  '<span>AMOLED</span>' +
                '</span>' +
                '<span class="settings-seg-badge">Экспериментально</span>' +
              '</button>' +
              '<button type="button" class="settings-seg-btn" data-theme-opt="light" role="radio" aria-checked="false">' +
                '<span class="settings-seg-main">' +
                  '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>' +
                  '<span>Светлая</span>' +
                '</span>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="settings-row">' +
            '<div class="settings-row-info">' +
              '<label class="settings-label" for="opt-ligatures">Лигатуры шрифта</label>' +
              '<span class="settings-desc">Соединять символы вроде <code>-&gt;</code>, <code>!==</code> и <code>&gt;=</code> в коде и интерфейсе</span>' +
            '</div>' +
            '<button class="settings-switch" id="opt-ligatures" type="button" role="switch" aria-checked="true">' +
              '<span class="settings-switch-thumb" aria-hidden="true"></span>' +
            '</button>' +
          '</div>' +
          '<div class="settings-row">' +
            '<div class="settings-row-info">' +
              '<label class="settings-label" for="opt-nerdfont">Nerd Font</label>' +
              '<span class="settings-desc">Использовать JetBrainsMono Nerd Font для кода, команд и меток</span>' +
            '</div>' +
            '<button class="settings-switch" id="opt-nerdfont" type="button" role="switch" aria-checked="false">' +
              '<span class="settings-switch-thumb" aria-hidden="true"></span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="settings-foot">' +
          '<button class="settings-reset" type="button">Сбросить настройки</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(dialog);

    var closeBtn = $('.settings-close', dialog);
    var resetBtn = $('.settings-reset', dialog);
    var themeBtns = $$('[data-theme-opt]', dialog);
    var ligSwitch = $('#opt-ligatures', dialog);
    var nerdSwitch = $('#opt-nerdfont', dialog);
    var lastTrigger = null;

    function syncControls() {
      themeBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-theme-opt') === state.theme;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      });
      if (ligSwitch) {
        ligSwitch.classList.toggle('is-on', state.ligatures);
        ligSwitch.setAttribute('aria-checked', String(state.ligatures));
      }
      if (nerdSwitch) {
        nerdSwitch.classList.toggle('is-on', state.nerdfont);
        nerdSwitch.setAttribute('aria-checked', String(state.nerdfont));
      }
      if (resetBtn) {
        var isDefault = state.theme === SETTINGS_DEFAULT.theme &&
          state.ligatures === SETTINGS_DEFAULT.ligatures &&
          state.nerdfont === SETTINGS_DEFAULT.nerdfont;
        resetBtn.disabled = isDefault;
      }
    }

    function commit(next) {
      state = next;
      applySettings(state);
      saveSettings(state);
      syncControls();
    }

    function openSettings(trigger) {
      lastTrigger = trigger || null;
      syncControls();
      triggers.forEach(function (t) { t.classList.add('is-active'); });
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      if (closeBtn) closeBtn.focus();
    }

    function closeSettings() {
      triggers.forEach(function (t) { t.classList.remove('is-active'); });
      if (typeof dialog.close === 'function') {
        if (dialog.open) dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (dialog.open) closeSettings();
        else openSettings(btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeSettings);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeSettings();
    });
    dialog.addEventListener('close', function () {
      triggers.forEach(function (t) { t.classList.remove('is-active'); });
    });

    themeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextTheme = normalizeTheme(btn.getAttribute('data-theme-opt'));
        commit({ theme: nextTheme, ligatures: state.ligatures, nerdfont: state.nerdfont });
      });
    });

    if (ligSwitch) {
      ligSwitch.addEventListener('click', function () {
        commit({ theme: state.theme, ligatures: !state.ligatures, nerdfont: state.nerdfont });
      });
    }

    if (nerdSwitch) {
      nerdSwitch.addEventListener('click', function () {
        commit({ theme: state.theme, ligatures: state.ligatures, nerdfont: !state.nerdfont });
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        commit({
          theme: SETTINGS_DEFAULT.theme,
          ligatures: SETTINGS_DEFAULT.ligatures,
          nerdfont: SETTINGS_DEFAULT.nerdfont
        });
      });
    }

    syncControls();
  }
  initSettings();

  /* ----- Discord-виджет ----- */
  function initDiscord() {
    var widget = $('#discord-widget');
    if (!widget) return;
    var nameEl = $('#discord-name');
    var onlineEl = $('#discord-online');
    var membersEl = $('#discord-members');
    var icon = $('#discord-icon');
    var avatar = $('.discord-avatar', widget);
    var copyBtn = $('#discord-copy-invite', widget);
    var FALLBACK_ICON_URL = 'https://cdn.discordapp.com/icons/1567738200682668113/7ede47107504a44de4344b35b71c6245.png?size=256';

    function loadGuildIcon(url) {
      if (!icon || !avatar || !url) return;
      avatar.classList.add('is-loading');
      icon.onload = function () {
        avatar.classList.remove('is-loading', 'is-fallback');
      };
      icon.onerror = function () {
        avatar.classList.remove('is-loading');
        avatar.classList.add('is-fallback');
      };
      icon.src = url;
      if (icon.complete && icon.naturalWidth > 0) {
        avatar.classList.remove('is-loading', 'is-fallback');
      }
    }

    if (copyBtn) {
      var copyLabel = $('span', copyBtn);
      var originalLabel = copyLabel ? copyLabel.textContent : '';
      var copyTimer = null;
      copyBtn.addEventListener('click', function () {
        var invite = copyBtn.getAttribute('data-invite') || 'https://discord.gg/3KHgzWhAN9';
        copyText(invite).then(function () {
          if (copyTimer) window.clearTimeout(copyTimer);
          copyBtn.classList.add('is-copied');
          if (copyLabel) copyLabel.textContent = 'Инвайт скопирован';
          copyTimer = window.setTimeout(function () {
            copyBtn.classList.remove('is-copied');
            if (copyLabel) copyLabel.textContent = originalLabel;
          }, 1600);
        }).catch(function () {});
      });
    }

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { controller.abort(); }, 7000) : null;
    fetch('https://discord.com/api/v10/invites/3KHgzWhAN9?with_counts=true', controller ? { signal: controller.signal } : {})
      .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('http')); })
      .then(function (j) {
        if (timer) window.clearTimeout(timer);
        if (j.guild && j.guild.name && nameEl) nameEl.textContent = j.guild.name;
        if (typeof j.approximate_presence_count === 'number' && onlineEl) onlineEl.textContent = String(j.approximate_presence_count);
        if (typeof j.approximate_member_count === 'number' && membersEl) membersEl.textContent = String(j.approximate_member_count);
        if (j.guild && j.guild.icon && j.guild.id) {
          /* Анимированный аватар отдаётся только как gif, png для него 404. */
          var ext = j.guild.icon.indexOf('a_') === 0 ? 'gif' : 'png';
          loadGuildIcon('https://cdn.discordapp.com/icons/' + j.guild.id + '/' + j.guild.icon + '.' + ext + '?size=256');
        } else if (avatar) {
          avatar.classList.remove('is-loading');
          avatar.classList.add('is-fallback');
        }
        widget.classList.add('is-live');
      })
      .catch(function () {
        if (timer) window.clearTimeout(timer);
        loadGuildIcon(FALLBACK_ICON_URL);
        widget.classList.add('is-fallback');
      });
  }
  initDiscord();

  /* ----- Подсветка синтаксиса YAML ----- */
  var YAML_VALUE = /("[^"]*"|'[^']*')|((?:^|\s)#.*)|(\b(?:true|false|null|yes|no|on|off)\b)|(-?\d+(?:\.\d+)?)/g;
  var YAML_INNER = /(%[a-z_]+%|<\/?[a-z_][a-z_0-9:#-]*>)/gi;

  function tok(cls, text) {
    var el = document.createElement('span');
    el.className = cls;
    el.textContent = text;
    return el;
  }

  function plain(text) { return document.createTextNode(text); }

  function stringValue(text) {
    var node = tok('tok-str', '');
    var body = text.slice(1, -1);
    node.appendChild(plain(text.charAt(0)));
    var last = 0;
    var m;
    YAML_INNER.lastIndex = 0;
    while ((m = YAML_INNER.exec(body))) {
      if (m.index > last) node.appendChild(plain(body.slice(last, m.index)));
      node.appendChild(tok(m[0].charAt(0) === '%' ? 'tok-ph' : 'tok-tag', m[0]));
      last = m.index + m[0].length;
    }
    if (last < body.length) node.appendChild(plain(body.slice(last)));
    node.appendChild(plain(text.charAt(text.length - 1)));
    return node;
  }

  function valueNodes(text) {
    var out = [];
    var last = 0;
    var m;
    YAML_VALUE.lastIndex = 0;
    while ((m = YAML_VALUE.exec(text))) {
      if (m.index > last) out.push(plain(text.slice(last, m.index)));
      if (m[1]) out.push(stringValue(m[1]));
      else if (m[2]) {
        var sharp = m[2].indexOf('#');
        if (sharp > 0) out.push(plain(m[2].slice(0, sharp)));
        out.push(tok('tok-com', m[2].slice(sharp)));
      } else if (m[3]) out.push(tok('tok-bool', m[3]));
      else out.push(tok('tok-num', m[4]));
      last = m.index + m[0].length;
    }
    if (last < text.length) out.push(plain(text.slice(last)));
    return out;
  }

  function highlightYaml(code) {
    var lines = code.textContent.split('\n');
    code.textContent = '';
    lines.forEach(function (line, i) {
      if (i) code.appendChild(plain('\n'));
      var head = /^(\s*)(-\s+)?/.exec(line);
      var rest = line.slice(head[0].length);
      if (head[1]) code.appendChild(plain(head[1]));
      if (head[2]) code.appendChild(tok('tok-punc', head[2]));
      var key = /^([A-Za-z0-9_.-]+):(?=\s|$)/.exec(rest);
      if (key) {
        code.appendChild(tok('tok-key', key[1]));
        code.appendChild(tok('tok-punc', ':'));
        rest = rest.slice(key[0].length);
      }
      valueNodes(rest).forEach(function (node) { code.appendChild(node); });
    });
  }

  /* ----- Подсветка синтаксиса Java и XML (код в разделе «API для аддонов») ----- */
  var JAVA_KEYWORDS = 'abstract assert break case catch class continue default do else enum extends final finally for goto if implements import instanceof interface native new package private protected public return static strictfp super switch synchronized this throw throws transient try var void while yield record sealed non-sealed perm';
  var JAVA_TYPES = 'Boolean Byte Character Double Float Integer Long Short String Object Class List Map Set Optional Record Component Listener Runnable Supplier Function Predicate Consumer Extension Event Handler Info Board Target Api Plugin CommandSender Player ItemStack Location World UUID File';
  var JAVA_KW_RE = null; // собирается ниже из JAVA_KEYWORDS
  var JAVA_TYPE_RE = null;
  var JAVA_TOKEN = new RegExp(
    '(\\/\\*[\\s\\S]*?\\*\\/' +                                   /* блочный комментарий */
    '|\\/\\/[^\\n]*' +                                           /* строчный комментарий */
    '|"(?:\\\\.|[^"\\\\\n])*"?' +                                  /* строка */
    "|'(?:\\\\(?:u[0-9a-fA-F]{4}|.)|[^'\\\\\n])'" +               /* символьный литерал */
    '|@\\w+' +                                                   /* аннотация */
    '|\\b(?:' + JAVA_KEYWORDS + ')\\b' +                        /* ключевые слова */
    '|\\b(?:' + JAVA_TYPES + ')\\b' +                           /* известные типы */
    '|\\b(?:0[xX][0-9a-fA-F_]+|\\d[\\d_]*(?:\\.\\d+)?[lLfFdD]?)\\b' + /* числа */
    '|[A-Za-z_$][\\w$]*(?=\\s*\\()' +                           /* вызов метода */
    ')', 'g');

  JAVA_KW_RE = new RegExp('^(?:' + JAVA_KEYWORDS.split(' ').join('|') + ')$');
  JAVA_TYPE_RE = new RegExp('^(?:' + JAVA_TYPES.split(' ').join('|') + ')$');

  function javaNodes(text) {
    var out = [];
    var last = 0;
    var m;
    JAVA_TOKEN.lastIndex = 0;
    while ((m = JAVA_TOKEN.exec(text))) {
      if (m.index > last) out.push(plain(text.slice(last, m.index)));
      var t = m[0];
      var cls;
      if (t.charAt(0) === '/') cls = 'tok-com';
      else if (t.charAt(0) === '"' || t.charAt(0) === "'") cls = 'tok-str';
      else if (t.charAt(0) === '@') cls = 'tok-ann';
      else if (JAVA_KW_RE.test(t)) cls = 'tok-key';
      else if (JAVA_TYPE_RE.test(t)) cls = 'tok-type';
      else if (/^0[xX]/.test(t) || /^\d/.test(t)) cls = 'tok-num';
      else if (/^\w+$/.test(t)) cls = text.charAt(m.index + t.length) === '<' ? 'tok-type' : 'tok-fnc';
      else cls = 'tok-punc';
      out.push(tok(cls, t));
      last = m.index + t.length;
    }
    if (last < text.length) out.push(plain(text.slice(last)));
    return out;
  }

  function highlightJava(code) {
    var text = code.textContent;
    code.textContent = '';
    javaNodes(text).forEach(function (node) { code.appendChild(node); });
  }

  var XML_TOKEN = /(<!--[\s\S]*?-->|<\/?[A-Za-z_][\w.:.-]*|\/?>|[A-Za-z_][\w.:.-]*(?==)|"[^"]*"|'[^']*')/g;

  function highlightXml(code) {
    var text = code.textContent;
    code.textContent = '';
    var last = 0;
    var m;
    XML_TOKEN.lastIndex = 0;
    while ((m = XML_TOKEN.exec(text))) {
      if (m.index > last) code.appendChild(plain(text.slice(last, m.index)));
      var t = m[0];
      var cls;
      if (t.indexOf('<!--') === 0) cls = 'tok-com';
      else if (t.charAt(0) === '"' || t.charAt(0) === "'") cls = 'tok-str';
      else if (t.charAt(0) === '<') cls = 'tok-tag';
      else if (t === '>' || t === '/>') cls = 'tok-punc';
      else cls = 'tok-key';
      code.appendChild(tok(cls, t));
      last = m.index + t.length;
    }
    if (last < text.length) code.appendChild(plain(text.slice(last)));
  }

  /* Блоки кода: YAML по умолчанию, Java и XML помечаются классом code-java / code-xml на .code-block или <code>. */
  $$('.code-block:not(.code-cmd)').forEach(function (block) {
    var code = $('code', block);
    if (!code) return;
    if (block.classList.contains('code-xml') || code.classList.contains('code-xml')) highlightXml(code);
    else if (block.classList.contains('code-java') || code.classList.contains('code-java')) highlightJava(code);
    else highlightYaml(code);
  });

  /* ----- Копирование примеров ----- */
  function copyFallback(text) {
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy') ? resolve() : reject(new Error('copy'));
      } catch (error) {
        reject(error);
      }
      document.body.removeChild(area);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return copyFallback(text);
      });
    }
    return copyFallback(text);
  }

  $$('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = $('code', btn.parentElement);
      copyText(code.innerText).then(function () {
        btn.classList.add('is-copied');
        btn.textContent = 'Скопировано';
        window.setTimeout(function () {
          btn.classList.remove('is-copied');
          btn.textContent = 'Копировать';
        }, 1400);
      }).catch(function () {
        btn.textContent = 'Не вышло';
        window.setTimeout(function () { btn.textContent = 'Копировать'; }, 1400);
      });
    });
  });

  /* ----- Дорожная карта: фильтр и переходы по этапам ----- */
  function initRoadmap() {
    var toolbar = $('.rm-toolbar');
    if (!toolbar) return;

    var filterBtns = $$('.rm-filter-btn', toolbar);
    var items = $$('[data-rm-item]');
    var milestones = $$('.rm-milestone');
    var jumpLinks = $$('.rm-jump-link', toolbar);

    function applyFilter(kind) {
      filterBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-rm-filter') === kind;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      items.forEach(function (item) {
        var itemKind = item.getAttribute('data-rm-kind');
        item.hidden = kind !== 'all' && itemKind !== kind;
      });

      milestones.forEach(function (ms) {
        var msItems = $$('[data-rm-item]', ms);
        var anyVisible = msItems.some(function (el) { return !el.hidden; });
        ms.hidden = !anyVisible;
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-rm-filter') || 'all');
      });
    });

    jumpLinks.forEach(function (link) {
      link.addEventListener('click', function (e) {
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) !== '#') return;
        var target = document.getElementById(href.slice(1));
        if (!target) return;
        e.preventDefault();
        if (target.hidden) applyFilter('all');
        target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        var stage = $('.rm-stage', target);
        if (stage) {
          stage.classList.remove('is-flash');
          void stage.offsetWidth;
          stage.classList.add('is-flash');
          window.setTimeout(function () { stage.classList.remove('is-flash'); }, 1100);
        }
      });
    });
  }

  initRoadmap();

  onScroll();
})();