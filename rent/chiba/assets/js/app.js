/* 〇〇県レントオール 共通スクリプト
 * window.SITE（assets/js/site-config.js：build.py が prefectures/*.json から生成）を元に描画する。
 */
(function () {
  var S = window.SITE, P = window.PRODUCTS, C = window.CATEGORIES;
  var $ = function (q, el) { return (el || document).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var yen = function (n) { return '¥' + Math.round(n).toLocaleString('ja-JP'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var byId = function (id) { return P.find(function (p) { return p.id === id; }); };
  var catName = function (id) { var c = C.find(function (x) { return x.id === id; }); return c ? c.name : ''; };
  var qs = new URLSearchParams(location.search);
  var TAX = 0.10, BASE_DAYS = 3;

  /* ---------- 見積カート（localStorage） ---------- */
  var KEY = 'rentall-quote-' + S.slug;
  var cart = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    set: function (o) { localStorage.setItem(KEY, JSON.stringify(o)); updateBadge(); },
    add: function (id, n) { var o = cart.get(); o[id] = Math.min((o[id] || 0) + (n || 1), 999); cart.set(o); },
    qty: function (id, n) { var o = cart.get(); if (n > 0) o[id] = n; else delete o[id]; cart.set(o); },
    count: function () { var o = cart.get(); return Object.keys(o).reduce(function (a, k) { return a + o[k]; }, 0); },
    clear: function () { localStorage.removeItem(KEY); updateBadge(); }
  };
  function updateBadge() { $$('.qcount').forEach(function (el) { el.textContent = cart.count(); }); }
  function itemTotal(p, qty, days) { return (p.price + Math.max(0, days - BASE_DAYS) * p.extra) * qty; }

  var toastT;
  function toast(msg) {
    var t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
    t.innerHTML = msg + ' <a href="quote.html">見積リストを見る →</a>';
    t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 3200);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    var qInput = b.getAttribute('data-qty-from') ? $(b.getAttribute('data-qty-from')) : null;
    var n = qInput ? Math.max(1, parseInt(qInput.value, 10) || 1) : 1;
    cart.add(b.getAttribute('data-add'), n);
    toast('「' + esc(byId(b.getAttribute('data-add')).name) + '」を' + n + '点追加しました');
  });

  /* ---------- 共通パーツ ---------- */
  function bindText() {
    $$('[data-s]').forEach(function (el) {
      var v = el.getAttribute('data-s').split('.').reduce(function (o, k) { return o && o[k]; }, S);
      if (v != null) el.textContent = v;
    });
    $$('[data-href-tel]').forEach(function (el) { el.href = 'tel:' + S.tel.replace(/[^0-9+]/g, ''); });
    $$('[data-href-mail]').forEach(function (el) { el.href = 'mailto:' + S.email; });
  }
  function header() {
    var h = $('#site-header'); if (!h) return;
    h.innerHTML =
      '<div class="topbar"><div class="wrap"><span>' + esc(S.pref) + '全域対応のイベント備品レンタル</span>' +
      '<span class="hide-sp">お電話 <a data-href-tel href="#">' + esc(S.tel) + '</a>　' + esc(S.telNote) + '</span></div></div>' +
      '<header class="hd"><div class="wrap in">' +
      '<a class="brand" href="index.html"><img class="slogo" src="' + esc(S.logo) + '" alt="' + esc(S.siteName) + '"><small class="by">by Pavilitas</small></a>' +
      '<form class="hsearch" action="products.html" role="search"><input name="q" placeholder="商品名で探す（例：テント、発電機）" aria-label="商品検索"><button aria-label="検索">' + icon('search') + '</button></form>' +
      '<nav class="gnav" id="gnav"><a href="products.html">商品一覧</a><a href="index.html#packs">おすすめパック</a><a href="guide.html">ご利用ガイド</a><a href="areas.html">地域から探す</a><a href="company.html">会社案内</a></nav>' +
      '<a class="qbtn" href="quote.html">' + icon('doc') + '<span class="lbl">見積リスト</span><span class="cnt qcount">0</span></a>' +
      '<button class="menu-btn" aria-label="メニュー" onclick="document.getElementById(\'gnav\').classList.toggle(\'open\')">☰</button>' +
      '</div></header>';
  }
  function footer() {
    var f = $('#site-footer'); if (!f) return;
    var cats = C.map(function (c) { return '<li><a href="products.html?cat=' + c.id + '">' + esc(c.name) + '</a></li>'; }).join('');
    f.innerHTML =
      '<footer class="ft"><div class="wrap"><div class="cols">' +
      '<div><a class="fplate" href="index.html"><img src="' + esc(S.logo) + '" alt="' + esc(S.siteName) + '"></a>' +
      '<p style="margin-top:14px">' + esc(S.office.name) + '<br>' + esc(S.office.address) + '<br>TEL ' + esc(S.tel) + '<br>' + esc(S.email) + '</p></div>' +
      '<div><h4>商品カテゴリ</h4><ul>' + cats + '</ul></div>' +
      '<div><h4>ご利用案内</h4><ul><li><a href="areas.html">地域から探す</a></li><li><a href="guide.html#flow">ご利用の流れ</a></li><li><a href="guide.html#price">料金・期間</a></li><li><a href="guide.html#delivery">配送・設営</a></li><li><a href="guide.html#cancel">キャンセル</a></li><li><a href="guide.html#faq">よくある質問</a></li><li><a href="guide.html#terms">レンタル約款</a></li></ul></div>' +
      '<div><h4>会社情報</h4><ul><li><a href="company.html">会社案内</a></li><li><a href="contact.html">お問い合わせ</a></li><li><a href="company.html#privacy">個人情報の取り扱い</a></li><li><a href="tokushoho.html">特定商取引法に基づく表記</a></li><li><a href="' + esc(S.company.url) + '" target="_blank" rel="noopener">Pavilitas 公式サイト</a></li></ul></div>' +
      '</div><div class="copy"><span>© ' + new Date().getFullYear() + ' ' + esc(S.siteName) + ' / 運営：' + esc(S.company.name) + '</span><img src="assets/img/logo-h-white.png" alt="Pavilitas"></div></div></footer>' +
      '<div class="mbar"><a class="t" data-href-tel href="#">電話で相談</a><a class="q" href="quote.html">見積リスト（<span class="qcount">0</span>）</a></div>';
  }

  function card(p) {
    var low = p.stock <= 2;
    return '<article class="pc"><a class="ph" href="product.html?id=' + p.id + '">' + icon(p.icon) + (p.popular ? '<span class="badge">人気</span>' : '') + '</a>' +
      '<div class="bd"><span class="code">' + p.id + '｜' + esc(catName(p.cat)) + '</span><h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<span class="stock' + (low ? ' low' : '') + '">在庫 ' + p.stock + (low ? '（残りわずか）' : '') + '</span>' +
      '<div class="price">' + yen(p.price) + '<small>税別／3日まで</small></div>' +
      '<div class="act"><a class="more" href="product.html?id=' + p.id + '">詳細</a><button class="add" data-add="' + p.id + '">見積に追加</button></div></div></article>';
  }
  function packTotal(pk) { return pk.items.reduce(function (a, it) { return a + byId(it[0]).price * it[1]; }, 0); }

  /* ---------- ページ別 ---------- */
  var pages = {
    home: function () {
      $('#cats').innerHTML = C.map(function (c) {
        var n = P.filter(function (p) { return p.cat === c.id; }).length;
        return '<a class="cat" href="products.html?cat=' + c.id + '"><span class="ic">' + icon(c.icon) + '</span><span class="en">' + c.en + '</span><b>' + esc(c.name) + '</b><small>' + esc(c.desc) + '（' + n + '点）</small></a>';
      }).join('');
      $('#popular').innerHTML = P.filter(function (p) { return p.popular; }).slice(0, 8).map(card).join('');
      $('#packs-list').innerHTML = window.PACKS.map(function (pk) {
        return '<div class="pack"><h3>' + esc(pk.name) + '</h3><p class="note">' + esc(pk.note) + '</p><ul>' +
          pk.items.map(function (it) { return '<li><span>' + esc(byId(it[0]).name) + '</span><span>×' + it[1] + '</span></li>'; }).join('') +
          '</ul><div class="tot">' + yen(packTotal(pk)) + ' <small>税別／3日まで・配送別</small></div>' +
          '<button class="btn btn-navy" data-pack="' + pk.id + '">このパックで見積</button></div>';
      }).join('');
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-pack]'); if (!b) return;
        var pk = window.PACKS.find(function (x) { return x.id === b.getAttribute('data-pack'); });
        pk.items.forEach(function (it) { cart.add(it[0], it[1]); });
        toast('「' + esc(pk.name) + '」を見積リストに追加しました');
      });
      $('#zones').innerHTML = zonesHtml();
      $('#venues').innerHTML = '主な対応実績・対応予定会場：' + S.venues.map(function (v) { return '<span>' + esc(v) + '</span>'; }).join('');
    },
    products: function () {
      var cat = qs.get('cat') || '', q = (qs.get('q') || '').trim();
      $('#side-cats').innerHTML = '<li><a href="products.html" class="' + (!cat ? 'on' : '') + '">すべて <small>' + P.length + '</small></a></li>' +
        C.map(function (c) { return '<li><a href="products.html?cat=' + c.id + '" class="' + (cat === c.id ? 'on' : '') + '">' + esc(c.name) + ' <small>' + P.filter(function (p) { return p.cat === c.id; }).length + '</small></a></li>'; }).join('');
      var title = cat ? catName(cat) : (q ? '「' + q + '」の検索結果' : '商品一覧');
      $('#ptitle').textContent = title; document.title = title + '｜' + S.siteName;
      $('#crumb-cur').textContent = title;
      var kw = $('#kw'); kw.value = q;
      function draw() {
        var k = kw.value.trim().toLowerCase(), sort = $('#sort').value, setupOnly = $('#setup').checked;
        var list = P.filter(function (p) {
          return (!cat || p.cat === cat) && (!setupOnly || p.setup) &&
            (!k || (p.name + p.desc + catName(p.cat) + p.id).toLowerCase().indexOf(k) > -1);
        });
        if (sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
        if (sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
        if (sort === 'pop') list.sort(function (a, b) { return (b.popular ? 1 : 0) - (a.popular ? 1 : 0); });
        $('#count').textContent = list.length + '件';
        $('#plist').innerHTML = list.length ? list.map(card).join('') : '<div class="empty">該当する商品が見つかりませんでした。<br>掲載していない備品も手配できますので、<a href="contact.html" style="color:var(--navy);text-decoration:underline">お問い合わせ</a>ください。</div>';
      }
      ['input', 'change'].forEach(function (ev) { $('.toolbar').addEventListener(ev, draw); });
      draw();
    },
    product: function () {
      var p = byId(qs.get('id')) || P[0];
      document.title = p.name + '｜' + S.siteName;
      $('#crumb-cat').innerHTML = '<a href="products.html?cat=' + p.cat + '">' + esc(catName(p.cat)) + '</a>';
      $('#crumb-cur').textContent = p.name;
      var specRows = Object.keys(p.spec).map(function (k) { return '<tr><th>' + esc(k) + '</th><td>' + esc(p.spec[k]) + '</td></tr>'; }).join('');
      $('#pd').innerHTML =
        '<div><div class="ph">' + icon(p.icon) + '</div><p class="ph-note">※商品写真は準備中です（イメージ）</p></div>' +
        '<div><span class="code">商品コード ' + p.id + '</span><h1>' + esc(p.name) + '</h1>' +
        '<div class="tagset"><span class="tag">' + esc(catName(p.cat)) + '</span>' + (p.popular ? '<span class="tag gold">人気</span>' : '') + (p.setup ? '<span class="tag gold">設営スタッフ対応可</span>' : '') + '</div>' +
        '<p class="desc">' + esc(p.desc) + '</p>' +
        '<div class="pricebox"><div class="main">' + yen(p.price) + ' <small>税別（税込 ' + yen(p.price * (1 + TAX)) + '）／1点・3日間まで</small></div>' +
        '<div class="sub">4日目以降は1日ごとに +' + yen(p.extra) + '（税別）｜在庫 ' + p.stock + '点</div>' +
        '<div class="qty"><button type="button" onclick="var i=document.getElementById(\'q\');i.value=Math.max(1,(+i.value||1)-1)">−</button><input id="q" type="number" min="1" max="' + p.stock + '" value="1" aria-label="数量"><button type="button" onclick="var i=document.getElementById(\'q\');i.value=(+i.value||0)+1">＋</button></div>' +
        '<button class="btn btn-navy" style="width:100%" data-add="' + p.id + '" data-qty-from="#q">見積リストに追加する</button>' +
        '<p style="font-size:12px;color:var(--gray);margin-top:8px">在庫を超える数量や同日の複数会場もご相談ください。提携先から手配します。</p></div>' +
        '<table class="spec"><tbody>' + specRows + '<tr><th>料金体系</th><td>基本料金（3日間）＋延長日数×延長料金</td></tr><tr><th>配送</th><td>' + esc(S.pref) + '全域（エリア別料金）／店頭引取は' + Math.round(S.pickupDiscount * 100) + '%割引</td></tr></tbody></table></div>';
      var rel = P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 4);
      $('#related').innerHTML = rel.map(card).join('');
    },
    quote: function () {
      var zoneSel = $('#zone');
      zoneSel.innerHTML = '<option value="">選択してください</option>' + S.deliveryZones.map(function (z) { return '<option value="' + z.id + '">' + esc(z.label) + '（' + yen(z.fee) + '）</option>'; }).join('') + '<option value="pickup">店頭引取（' + Math.round(S.pickupDiscount * 100) + '%割引）</option>';
      var cityList = $('#cities'); cityList.innerHTML = S.deliveryZones.map(function (z) { return z.cities.map(function (c) { return '<option value="' + esc(c) + '">'; }).join(''); }).join('');
      $('#city').addEventListener('change', function () {
        var v = this.value; var z = S.deliveryZones.find(function (z) { return z.cities.some(function (c) { return v.indexOf(c) === 0 || c.indexOf(v) === 0 && v.length > 1; }); });
        if (z) { zoneSel.value = z.id; draw(); }
      });
      var today = new Date(); today.setDate(today.getDate() + 3);
      var iso = function (d) { return d.toISOString().slice(0, 10); };
      $('#start').min = iso(new Date());
      if (!$('#start').value) { $('#start').value = iso(today); var e = new Date(today); e.setDate(e.getDate() + 1); $('#end').value = iso(e); }
      function days() {
        var s = new Date($('#start').value), e = new Date($('#end').value);
        if (isNaN(s) || isNaN(e) || e < s) return 1;
        return Math.round((e - s) / 864e5) + 1;
      }
      function draw() {
        var o = cart.get(), ids = Object.keys(o), d = days();
        $('#days').textContent = d + '日間' + (d > BASE_DAYS ? '（延長' + (d - BASE_DAYS) + '日）' : '（基本料金内）');
        if (!ids.length) {
          $('#qbody').innerHTML = '<tr><td colspan="5"><div class="empty">見積リストは空です。<br><a class="btn btn-ghost" style="margin-top:14px" href="products.html">商品を探す</a></div></td></tr>';
        } else {
          $('#qbody').innerHTML = ids.map(function (id) {
            var p = byId(id); if (!p) return '';
            return '<tr><td><div class="nm">' + icon(p.icon) + '<div><a href="product.html?id=' + p.id + '"><b>' + esc(p.name) + '</b></a><br><small style="color:var(--gray)">' + p.id + '｜' + yen(p.price) + '／3日' + (p.stock < o[id] ? '<span style="color:#c2410c">　※在庫' + p.stock + '点を超えています（要相談）</span>' : '') + '</small></div></div></td>' +
              '<td class="num"><input type="number" min="0" value="' + o[id] + '" data-q="' + id + '" aria-label="数量"></td>' +
              '<td class="num">' + yen(itemTotal(p, o[id], d)) + '</td><td><button class="rm" data-rm="' + id + '">削除</button></td></tr>';
          }).join('');
        }
        var sub = ids.reduce(function (a, id) { var p = byId(id); return a + (p ? itemTotal(p, o[id], d) : 0); }, 0);
        var zv = zoneSel.value, z = S.deliveryZones.find(function (x) { return x.id === zv; });
        var ship = 0, disc = 0, shipLabel = '未選択';
        if (zv === 'pickup') { disc = sub * S.pickupDiscount; shipLabel = '店頭引取'; }
        else if (z) { ship = sub >= S.freeShippingThreshold ? 0 : z.fee * 2; shipLabel = ship ? yen(ship) + '（往復）' : '無料'; }
        var setup = $('#setupReq').checked;
        var tax = (sub + ship - disc) * TAX, total = sub + ship - disc + tax;
        $('#sum').innerHTML = '<div><span>レンタル料（' + d + '日）</span><span>' + yen(sub) + '</span></div>' +
          '<div><span>配送・回収</span><span>' + shipLabel + '</span></div>' +
          (disc ? '<div><span>店頭引取割引</span><span>−' + yen(disc) + '</span></div>' : '') +
          (setup ? '<div><span>設営・撤去スタッフ</span><span>別途お見積</span></div>' : '') +
          '<div><span>消費税（10%）</span><span>' + yen(tax) + '</span></div>' +
          '<div class="total"><span>概算合計</span><span>' + yen(total) + '</span></div>' +
          '<span class="note">※概算です。正式なお見積は担当者よりご連絡します。税別' + yen(S.freeShippingThreshold) + '以上で配送料無料。</span>';
        $('#submit').disabled = !ids.length;
        var pb = $('#pay'); if (pb) { pb.style.display = S.checkoutEndpoint ? '' : 'none'; $('#payNote').style.display = S.checkoutEndpoint ? '' : 'none'; pb.disabled = !ids.length || setup; pb.textContent = setup ? 'カード払いは見積後にご案内します' : 'カードで支払って予約する（' + yen(total) + '）'; }
        window.__quote = { ids: ids, o: o, d: d, sub: sub, ship: ship, disc: disc, tax: tax, total: total, shipLabel: shipLabel, setup: setup };
      }
      document.addEventListener('input', function (e) { if (e.target.matches('[data-q]')) { cart.qty(e.target.getAttribute('data-q'), parseInt(e.target.value, 10) || 0); if (!(parseInt(e.target.value, 10) > 0)) draw(); else drawSoft(); } });
      function drawSoft() { var a = document.activeElement, id = a && a.getAttribute('data-q'); draw(); if (id) { var n = $('[data-q="' + id + '"]'); if (n) { n.focus(); var l = n.value.length; try { n.setSelectionRange(l, l); } catch (x) {} } } }
      document.addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (b) { cart.qty(b.getAttribute('data-rm'), 0); draw(); } });
      ['#start', '#end', '#zone', '#setupReq'].forEach(function (s) { $(s).addEventListener('change', draw); });
      $('#clear').addEventListener('click', function () { if (cart.count()) { cart.clear(); draw(); } });
      $('#print').addEventListener('click', function () { window.print(); });
      $('#qform').addEventListener('submit', function (e) { e.preventDefault(); send(this, '見積依頼'); });
      $('#pay').addEventListener('click', function () { pay($('#qform'), this); });
      draw();
    },
    contact: function () {
      $('#cform').addEventListener('submit', function (e) { e.preventDefault(); send(this, 'お問い合わせ'); });
    },
    guide: function () { var z = $('#zones'); if (z) z.innerHTML = zonesHtml(); var f = $('#fs'); if (f) f.textContent = yen(S.freeShippingThreshold); },
    company: function () {},
    legal: function () {
      var L = S.legal || {}, tbd = '<span style="color:#b91c1c">（確認中）</span>', f = function (v) { return v ? esc(v) : tbd; };
      var rows = [['販売事業者', L.seller], ['運営統括責任者', L.representative], ['所在地', L.address], ['電話番号', L.tel || S.tel], ['メールアドレス', L.email || S.email],
        ['販売価格', L.price], ['商品代金以外の必要料金', L.extra], ['支払方法', L.payment], ['支払時期', L.timing], ['商品の引渡し時期', L.delivery], ['キャンセル・返金', L.cancel], ['不良品の対応', L.defect]];
      $('#legal').innerHTML = rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + f(r[1]) + '</td></tr>'; }).join('');
    },
    thanks: function () { if (qs.get('paid')) { cart.clear(); $('#paidMsg').style.display = 'block'; $('#thx').textContent = 'ご予約ありがとうございました'; } },
    area: function () { var g = $('#area-items'); if (g) g.innerHTML = g.getAttribute('data-ids').split(',').map(byId).filter(Boolean).map(card).join(''); }
  };

  function zonesHtml() {
    return S.deliveryZones.map(function (z) {
      return '<div class="zone"><h3>' + esc(z.label) + '<span>' + yen(z.fee) + '<small style="font-size:11px;color:var(--gray)">／片道</small></span></h3><p>' + z.cities.map(esc).join('・') + '</p></div>';
    }).join('');
  }

  /* カード決済：金額はサーバー（rent-checkout）で再計算し、KOMOJUの決済画面へ移動する */
  function pay(form, btn) {
    if (!form.reportValidity()) return;
    var q = window.__quote, fd = new FormData(form), v = function (k) { return (fd.get(k) || '').toString().trim(); };
    var label = btn.textContent; btn.disabled = true; btn.textContent = '決済画面へ移動しています…';
    var ret = location.href.replace(/quote\.html.*$/, 'thanks.html?paid=1');
    fetch(S.checkoutEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ site: S.slug, items: q.o, start: v('start'), end: v('end'), zone: v('zone'), email: v('email'), name: v('name'), org: v('org'), tel: v('tel'), city: v('city'), venue: v('venue'), message: v('message'), returnUrl: ret }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.url) throw j; location.href = j.url; }); })
      .catch(function (j) {
        btn.disabled = false; btn.textContent = label;
        var msg = j && j.error === 'not_configured' ? 'カード決済は準備中です。お手数ですが見積依頼でお申し込みください。' : 'カード決済を開始できませんでした。時間をおいて再度お試しいただくか、お電話（' + S.tel + '）でご連絡ください。';
        $('#payNote').textContent = msg; $('#payNote').style.color = '#b91c1c';
      });
  }

  /* 送信：SITE.formEndpoint があれば POST（Formspree / Google Apps Script など）、なければメールソフトを起動 */
  function send(form, kind) {
    var fd = new FormData(form), v = function (k) { return (fd.get(k) || '').toString().trim(); };
    var lines = ['【' + S.siteName + '】' + kind, '', 'お名前：' + v('name'), '団体・会社名：' + v('org'), 'メール：' + v('email'), '電話：' + v('tel')];
    if (kind === '見積依頼') {
      var q = window.__quote;
      lines.push('利用期間：' + v('start') + ' 〜 ' + v('end') + '（' + q.d + '日間）', '会場・届け先：' + v('city') + ' ' + v('venue'), '配送：' + q.shipLabel, '設営スタッフ希望：' + (q.setup ? 'あり' : 'なし'), '', '■ 見積品目');
      q.ids.forEach(function (id) { var p = byId(id); lines.push('・' + p.id + ' ' + p.name + ' ×' + q.o[id] + '　' + yen(itemTotal(p, q.o[id], q.d))); });
      lines.push('', '概算合計（税込）：' + yen(q.total));
    }
    lines.push('', 'ご要望：', v('message'));
    var body = lines.join('\n');
    var done = function () { if (kind === '見積依頼') cart.clear(); location.href = 'thanks.html'; };
    if (S.formEndpoint) {
      fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify({ kind: kind, site: S.slug, email: v('email'), message: body }) })
        .then(function (r) { if (!r.ok) throw 0; done(); })
        .catch(function () { alert('送信に失敗しました。お手数ですがお電話（' + S.tel + '）でご連絡ください。'); });
    } else {
      location.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('【' + S.siteName + '】' + kind + '（' + v('name') + '様）') + '&body=' + encodeURIComponent(body);
      setTimeout(done, 800);
    }
  }

  header(); footer(); bindText(); updateBadge();
  var pg = document.body.getAttribute('data-page'); if (pages[pg]) pages[pg]();
  bindText();
})();
