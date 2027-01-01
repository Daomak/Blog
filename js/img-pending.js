/* 图片占位：未加载完成时给 img 挂 .img-pending（淡底 + 微光扫过），
   加载完成后换成 .img-ready 停掉动画。配合 custom.css 里的 imgShimmer 使用。
   顺带补齐两件小事：新窗口打开的外链补 rel；惰性图片补 decoding。 */
(function () {
  var SELECTOR = [
    '#recent-posts .post_cover img',
    '#article-container img',
    '.flink-item-icon img',
    '#aside-content img',
    '#footer img'
  ].join(',');

  var markDone = function (img) {
    img.classList.remove('img-pending');
    img.classList.add('img-ready');
  };

  var watch = function (img) {
    if (img.dataset.pendingBound) return;
    img.dataset.pendingBound = '1';

    if (img.complete && img.naturalWidth > 0) {
      markDone(img);
      return;
    }

    img.classList.add('img-pending');

    img.addEventListener('load', function () {
      markDone(img);
    }, { once: true });

    img.addEventListener('error', function () {
      /* onerror 里已经换成兜底图了，等它真正画出来再撤占位 */
      window.setTimeout(function () {
        markDone(img);
      }, 90);
    }, { once: true });
  };

  var scan = function () {
    var list = document.querySelectorAll(SELECTOR);
    for (var i = 0; i < list.length; i++) watch(list[i]);
  };

  /* 新窗口打开的外链补 rel，避免老浏览器把 opener 交出去 */
  var hardenLinks = function () {
    var links = document.querySelectorAll('a[target="_blank"]');
    for (var i = 0; i < links.length; i++) {
      var rel = links[i].getAttribute('rel') || '';
      if (rel.indexOf('noopener') === -1) {
        links[i].setAttribute('rel', (rel ? rel + ' ' : '') + 'noopener noreferrer');
      }
    }
  };

  var boot = function () {
    scan();
    hardenLinks();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  window.addEventListener('load', boot);
})();
