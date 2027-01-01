/* 影视页：读取 /movies/list.json（豆瓣豆列同步），海报墙 + 类型筛选 + 灯箱 */
(function () {
  'use strict';

  var grid = document.getElementById('mvGrid');
  if (!grid) return;

  var bar = document.getElementById('mvFilter');
  var countEl = document.getElementById('mvCount');
  var emptyEl = document.getElementById('mvEmpty');
  var signEl = document.getElementById('mvSign');
  var light = document.getElementById('mvLight');

  var all = [];
  var cur = '全部';

  function hd(s) {
    var t = document.createElement('textarea');
    t.innerHTML = String(s == null ? '' : s);
    return t.value;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function score(m) {
    var r = Number(m.r) || 0;
    return r > 0 ? '★ ' + r.toFixed(1) : '';
  }

  function openLight(m) {
    light.innerHTML = '';

    var card = el('div', 'mv-light-card');

    var shot = el('div', 'mv-light-shot');
    if (m.p) {
      var img = el('img');
      img.src = m.p;
      img.alt = hd(m.t);
      img.referrerPolicy = 'no-referrer';
      shot.appendChild(img);
    }
    card.appendChild(shot);

    var body = el('div', 'mv-light-body');
    body.appendChild(el('h3', null, hd(m.t)));

    var meta = [m.y, m.ty, score(m)].filter(Boolean).join(' · ');
    if (meta) body.appendChild(el('p', null, meta));
    if (m.g) body.appendChild(el('p', null, hd(m.g)));
    if (m.c) body.appendChild(el('p', null, '「' + hd(m.c) + '」'));

    var a = el('a', null, '在豆瓣查看 →');
    a.href = m.u || 'https://www.douban.com/';
    a.target = '_blank';
    a.rel = 'noopener';
    body.appendChild(a);

    card.appendChild(body);
    light.appendChild(card);
    light.classList.add('is-open');
  }

  function closeLight() {
    light.classList.remove('is-open');
    light.innerHTML = '';
  }

  function card(m) {
    var c = el('div', 'mv-card');
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');

    var shot = el('div', 'mv-shot');
    if (m.p) {
      var img = el('img');
      img.src = m.p;
      img.alt = hd(m.t);
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', function () {
        img.style.display = 'none';
      });
      shot.appendChild(img);
    }
    var badge = m.y || m.ty;
    if (badge) shot.appendChild(el('span', 'mv-badge', badge));
    if (score(m)) shot.appendChild(el('span', 'mv-star', score(m)));
    c.appendChild(shot);

    var body = el('div', 'mv-body');
    body.appendChild(el('div', 'mv-name', hd(m.t)));
    var note = m.c || m.g;
    if (note) body.appendChild(el('div', 'mv-note', hd(note)));
    c.appendChild(body);

    c.addEventListener('click', function () {
      openLight(m);
    });
    c.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLight(m);
      }
    });
    return c;
  }

  function render() {
    grid.innerHTML = '';
    var list = cur === '全部' ? all : all.filter(function (m) {
      return m.ty === cur;
    });
    list.forEach(function (m) {
      grid.appendChild(card(m));
    });

    var has = list.length > 0;
    grid.hidden = !has;
    emptyEl.hidden = has;

    if (!has) {
      emptyEl.innerHTML = all.length
        ? '这个分类下暂时没有片子。'
        : '还没同步到片单。<br>检查 <b>.env</b> 里的 <b>DOUBAN_DOULIST</b>，再跑一次 <b>hexo g</b>。';
    }
  }

  function buildChips() {
    if (!bar) return;
    bar.innerHTML = '';
    var cats = ['全部'].concat(
      all
        .map(function (m) {
          return m.ty;
        })
        .filter(function (v, i, a) {
          return v && a.indexOf(v) === i;
        })
    );
    if (cats.length <= 1) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    cats.forEach(function (name) {
      var b = el('button', 'mv-chip' + (name === cur ? ' is-on' : ''), name);
      b.type = 'button';
      b.addEventListener('click', function () {
        cur = name;
        Array.prototype.forEach.call(bar.children, function (x) {
          x.classList.toggle('is-on', x === b);
        });
        render();
      });
      bar.appendChild(b);
    });
  }

  light.addEventListener('click', function (e) {
    if (e.target === light) closeLight();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeLight();
  });

  fetch('/movies/list.json?t=' + Date.now(), { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then(function (data) {
      all = (data && data.movies) || [];
      if (countEl) countEl.textContent = all.length ? all.length + ' 部' : '';
      if (signEl) {
        signEl.textContent = '';
        signEl.hidden = true;
      }
      buildChips();
      render();
    })
    .catch(function () {
      if (signEl) {
        signEl.hidden = false;
        signEl.textContent = '数据读取失败，刷新页面再试。';
      }
      emptyEl.hidden = false;
      emptyEl.textContent = '片单读取失败，刷新页面再试一次。';
    });
})();
