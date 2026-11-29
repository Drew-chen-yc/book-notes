/* deals.js — 首頁「今日特價」（資料在 data/deals.js）。只在首頁載入，放在 app.js 前面。
 * 依讀者當天的台北日期挑資料，所以排程幾天沒更新也不會顯示過期的特價。點擊送 click_buy_book。 */
(function () {
  'use strict';
  var D = window.DEALS, sec = document.getElementById('home-deals-sec'), box = document.getElementById('home-deals');
  if (!D || !sec || !box) return;
  var AP = window.AP_ID || 'd51uoemg12qw5';
  var today;
  try { today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei' }).format(new Date()); }
  catch (e) { var t = new Date(Date.now() + 8 * 3600e3); today = t.toISOString().slice(0, 10); }
  var WD = '日一二三四五六';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function md(d) { var p = d.split('-'); return +p[1] + '/' + p[2].replace(/^0/, '') + '（' + WD[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()] + '）'; }
  function href(pid) {
    return 'https://www.books.com.tw/exep/assp.php/' + AP + '/products/' + pid +
      '?utm_source=' + AP + '&utm_medium=ap-books&utm_content=recommend&utm_campaign=ap-202611';
  }
  function cover(pid) {
    var path = 'https://www.books.com.tw/img/' + pid.slice(0, 3) + '/' + pid.slice(3, 6) + '/' + pid.slice(6, 8) + '/' + pid + '.jpg';
    var e = pid.charAt(0) === 'E';
    return 'https://im2.book.com.tw/image/getImage?i=' + path + '&w=192&h=' + (e ? 272 : 192);
  }
  function attrs(b, list) {
    return ' target="_blank" rel="sponsored nofollow noopener" href="' + esc(href(b.pid)) + '" data-deal-pid="' + esc(b.pid) +
      '" data-deal-title="' + esc(b.title) + '" data-deal-list="' + list + '"';
  }
  var CLOCK = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';
  function card(b, kind, list) {
    var off = Math.round(b.price / b.list * 100);
    var tag = off === 66 ? '66 折' : off <= 30 ? '省 ' + (b.list - b.price) + ' 元' : (off % 10 ? off : off / 10) + ' 折';
    return '<a class="deal"' + attrs(b, list) + '>' +
      '<img class="deal-cover" src="' + esc(cover(b.pid)) + '" alt="《' + esc(b.short || b.title) + '》書封" width="96" height="' + (b.pid.charAt(0) === 'E' ? 136 : 96) + '" decoding="async" referrerpolicy="no-referrer">' +
      '<span class="deal-body"><span class="deal-kind">' + kind + '</span><b class="deal-title">' + esc(b.title) + '</b>' +
      (b.author ? '<span class="deal-sub">' + esc(b.author) + '</span>' : '') +
      '<span class="deal-price"><b>' + b.price + '</b> 元<s>' + b.list + ' 元</s><em>' + tag + '</em></span>' +
      '<span class="deal-end">' + CLOCK + '今天 23:59 截止</span></span></a>';
  }
  function pick(arr) { return (arr || []).filter(function (b) { return b && b.date === today && b.pid; })[0]; }
  var p = pick(D.daily66), e = pick(D.ebook);
  var next = (D.daily66 || []).filter(function (b) { return b && b.date > today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 6);
  if (!p && !e) return;   // 今天沒有資料：整個區塊維持隱藏
  var cards = (p ? card(p, '紙本書・每日一書', 'home_deals') : '') + (e ? card(e, '電子書・每日 e 書', 'home_deals_ebook') : '');
  var nextHtml = next.length ? '<div class="deal-next"><h3>接下來的 66 折</h3><ol>' + next.map(function (b) {
    return '<li><time datetime="' + b.date + '">' + md(b.date) + '</time><a' + attrs(b, 'home_deals_next') + '>' + esc(b.short || b.title) + '</a><b>' + b.price + ' 元</b></li>';
  }).join('') + '</ol></div>' : '';
  /* 兩張卡：預告清單放在下面；只有一張卡（沒有今天的電子書）：預告清單放在卡片右邊，不留空位 */
  var html = p && e ? '<div class="deal-grid">' + cards + '</div>' + nextHtml : '<div class="deal-grid one">' + cards + nextHtml + '</div>';
  box.innerHTML = html;
  var note = document.getElementById('deals-note');
  if (note) note.textContent = md(today) + '・博客來';
  sec.hidden = false;
  box.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-deal-pid]');
    if (!a || !window.BN) return;
    window.BN.track('click_buy_book', { book_title: a.dataset.dealTitle, product_id: a.dataset.dealPid, store: 'books_com_tw',
      link_url: a.href, affiliate: 'ap', list_name: a.dataset.dealList });
  });
})();
