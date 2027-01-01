/* 图库：一行一个链接，自动排成瀑布流，按 cat 分类筛选 */
(function () {
  'use strict';

  var host = document.getElementById('glGrid');
  if (!host) return;

  var raw = window.GALLERY;
  var list = Object.prototype.toString.call(raw) === '[object Array]' ? raw : [];
  list = list.filter(function (it) {
    return it && typeof it.src === 'string' && it.src;
  });

  var bar = document.getElementById('glFilter');
  var empty = document.getElementById('glEmpty');
  var light = document.getElementById('glLight');
  var active = '全部';

  function cats() {
    var out = ['全部'];
    for (var i = 0; i < list.length; i++) {
      var c = list[i].cat;
      if (c && out.indexOf(c) < 0) out.push(c);
    }
    return out;
  }

  function paintBar() {
    if (!bar) return;
    bar.innerHTML = '';
    if (!list.length) {
      bar.style.display = 'none';
      return;
    }
    bar.style.display = 'flex';
    cats().forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gl-chip' + (c === active ? ' is-active' : '');
      b.textContent = c === '全部' ? c + ' ' + list.length : c;
      b.addEventListener('click', function () {
        if (active === c) return;
        active = c;
        paintBar();
        paintGrid();
      });
      bar.appendChild(b);
    });
  }

  function close() {
    if (!light) return;
    light.classList.remove('is-open');
    light.innerHTML = '';
    document.documentElement.style.overflow = '';
  }

  function open(it) {
    if (!light) return;
    light.innerHTML = '';
    var im = document.createElement('img');
    im.src = it.src;
    im.alt = it.title || it.cat || '';
    light.appendChild(im);
    if (it.title) {
      var p = document.createElement('p');
      p.textContent = it.title;
      light.appendChild(p);
    }
    light.classList.add('is-open');
    document.documentElement.style.overflow = 'hidden';
  }

  function paintGrid() {
    host.innerHTML = '';

    var shown = list.filter(function (it) {
      return active === '全部' || it.cat === active;
    });

    if (empty) empty.style.display = shown.length ? 'none' : 'block';

    shown.forEach(function (it) {
      var fig = document.createElement('figure');
      fig.className = 'gl-item';
      fig.title = it.title || it.cat || '';

      var img = document.createElement('img');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = it.title || it.cat || '';
      img.src = it.src;
      img.addEventListener('error', function () {
        fig.classList.add('is-broken');
      });

      fig.appendChild(img);

      if (it.title) {
        var cap = document.createElement('figcaption');
        cap.textContent = it.title;
        fig.appendChild(cap);
      }

      fig.addEventListener('click', function () {
        if (!fig.classList.contains('is-broken')) open(it);
      });

      host.appendChild(fig);
    });
  }

  if (light) {
    light.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  paintBar();
  paintGrid();
})();
