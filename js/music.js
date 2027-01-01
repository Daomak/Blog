/* 音乐页：读取 /music/playlist.json（脚本每天从酷狗同步），点单曲跳酷狗播放 */
(function () {
  'use strict';

  var host = document.getElementById('kgList');
  if (!host) return;

  var countEl = document.getElementById('kgCount');
  var noteEl = document.getElementById('kgNote');

  // 酷狗返回的歌名里偶尔带 HTML 实体（如 &#039;），先还原成普通字符
  function hd(s) {
    var t = document.createElement('textarea');
    t.innerHTML = String(s == null ? '' : s);
    return t.value;
  }

  function mmss(sec) {
    var s = Math.round(Number(sec) || 0);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : r);
  }

  function render(list) {
    list.forEach(function (it, i) {
      if (!it || !it.s) return;

      var row = document.createElement('a');
      row.className = 'kg-row';
      row.target = '_blank';
      row.rel = 'noopener';
      row.href = it.u || (it.h && it.al
        ? 'https://www.kugou.com/song/#hash=' + it.h + '&album_id=' + it.al
        : 'https://www.kugou.com/');

      var idx = document.createElement('span');
      idx.className = 'kg-idx';
      idx.textContent = (i + 1 < 10 ? '0' : '') + (i + 1);

      var name = document.createElement('span');
      name.className = 'kg-name';
      name.textContent = hd(it.s);

      var artist = document.createElement('span');
      artist.className = 'kg-artist';
      artist.textContent = hd(it.a || '');

      var time = document.createElement('span');
      time.className = 'kg-time';
      time.textContent = mmss(it.t);

      row.appendChild(idx);
      row.appendChild(name);
      row.appendChild(artist);
      row.appendChild(time);
      host.appendChild(row);
    });
  }

  fetch('/music/playlist.json?t=' + Date.now(), { cache: 'no-cache' })
    .then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then(function (data) {
      var list = (data && data.songs) || [];
      if (countEl) countEl.textContent = list.length + ' 首';
      if (noteEl) {
        noteEl.textContent = '';
        noteEl.hidden = true;
      }
      if (list.length) render(list);
    })
    .catch(function () {
      if (noteEl) {
        noteEl.hidden = false;
        noteEl.textContent = '歌单读取失败，刷新页面再试一次。';
      }
    });
})();
