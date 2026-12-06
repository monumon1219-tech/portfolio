(function () {
  var S = window.SITE;
  var $ = function (id) { return document.getElementById(id); };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // 画像があれば <img>、なければ仮の枠を返す
  function media(src, alt, label, n) {
    if (src) return '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async">';
    return '<div class="ph ph-' + ((n % 4) + 1) + '"><span class="mono">' + esc(label) + '</span></div>';
  }

  /* ---- Hero ---- */
  $("logo").textContent = S.profile.name;
  /* ---- オープニング：スクロールで、散らばった図形が並び、図形の部品に入れ替わって言葉に組み上がり、ファーストビューへ ---- */
  (function () {
    var hero = $("hero"), sticky = hero.querySelector(".hero-sticky");
    var grid = $("intro-grid"), stage = $("intro-stage"), wordEl = $("intro-word"), hint = $("scroll-hint");
    var hint2 = null;
    var labelEl = $("hero-label"), leadEl = $("hero-lead"), wordTop = 0, wordBottom = 0;
    labelEl.textContent = S.hero.label; leadEl.innerHTML = [].concat(S.hero.lead).map(function (l) { return "<span>" + esc(l).replace(/\|/g, '<br class="sp">') + "</span>"; }).join("");
    var header = document.querySelector(".header"), root = document.documentElement;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var chars = Array.from(S.hero.introWord || "アイデアを形にする");
    var INK = "#17171c", RED = "#e4391b", BLUE = "#2743ff", YEL = "#f6dc1c", MINT = "#6fe9d8";

    // 1文字ぶん（10×10マス）に置く図形の組み合わせ。[x, y, 幅, 高さ, 色, 丸かどうか]
    var COMPS = [
      [[0, 1, 10, 1.6, INK], [5.4, 1, 1.6, 9, RED], [1, 5, 3, 3, YEL, 1]],
      [[5, 2, 1.6, 8, INK], [1.4, 1, 3.4, 3.4, BLUE, 1], [7, 0, 3, 3, MINT]],
      [[0, 1, 8, 1.6, INK], [1, 4.6, 8, 1.6, BLUE], [4, 4.6, 1.6, 5.4, INK], [8.4, 0, 1.6, 1.6, RED, 1]],
      [[0, 1, 10, 1.6, RED], [4.2, 1, 1.6, 9, INK], [6.4, 5, 3, 3, MINT, 1]],
      [[1, 1, 5, 5, YEL, 1], [0, 6.6, 10, 1.6, INK], [6.6, 0, 3, 3, BLUE]],
      [[1, 0, 1.6, 10, INK], [5, 0, 1.6, 10, INK], [0, 2, 7.6, 1.6, RED], [8, 1, 2, 2, BLUE, 1], [8, 4.4, 2, 2, YEL, 1], [8, 7.8, 2, 2, MINT, 1]],
      [[0.6, 0, 1.6, 10, INK], [4, 2, 6, 1.6, BLUE], [4, 7.4, 6, 1.6, RED]],
      [[0, 2, 10, 1.6, INK], [5, 0, 1.6, 10, INK], [2.4, 4.8, 4, 4, RED, 1]],
      [[1, 0.6, 8, 1.6, INK], [2, 3.6, 6, 6, BLUE, 1], [4.2, 5.8, 1.6, 1.6, YEL, 1]]
    ];
    var seed = 23;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

    var pieces = [], html = "";
    chars.forEach(function (ch, si) {
      COMPS[si % COMPS.length].forEach(function (q) {
        pieces.push({ slot: si, x: q[0], y: q[1], w: q[2], h: q[3], sx: (rnd() - 0.5) * 0.92, sy: (rnd() - 0.5) * 0.78,
          rot: q[5] ? 0 : (rnd() - 0.5) * 220, sc: 0.8 + rnd() * 1.1, ph: rnd() * 6.28 });
        html += '<i style="background:' + q[4] + (q[5] ? ';border-radius:50%' : '') + '"></i>';
      });
    });
    stage.innerHTML = html;
    wordEl.innerHTML = chars.map(function (ch) { return "<span>" + esc(ch) + "</span>"; }).join("");
    wordEl.setAttribute("aria-label", chars.join(""));
    var els = stage.children, spans = wordEl.children;

    /* 言葉の組み上がり：大きな1文字が縮み、マス目の上に図形の部品（四角・丸・棒・点）が左から順に置かれ、
       部品が入れ替わりながら文字の形に近づいて、最後にくっきりした文字になる */
    var fx = $("intro-fx"), fctx = fx.getContext("2d"), dpr = 1, mods = [], M = 5, F = 10;
    var MCOL = ["#4a3df0", "#eef25f", "#e2575c", "#bdf0e2", "#b9f3a6", "#4a3df0", "#eef25f"];
    function hash(a, b, c) { var n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); }
    function sample() {
      // 各文字を小さなキャンバスに描き、粗いマス（部品を置く場所）と細かいマス（仕上げの形）の両方で、文字のある場所を調べる
      var c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true }), R = 100;
      c.width = c.height = R;
      var fam = getComputedStyle(wordEl).fontFamily, next = [];
      chars.forEach(function (ch, si) {
        x.clearRect(0, 0, R, R);
        x.font = "900 " + (R * 0.97) + "px " + fam;
        x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#000";
        var m = x.measureText(ch), fa = m.fontBoundingBoxAscent || R * 0.8, fd = m.fontBoundingBoxDescent || R * 0.2;
        x.fillText(ch, R / 2, R / 2 + (fa - fd) / 2);
        var d = x.getImageData(0, 0, R, R).data, fine = [];
        for (var fy = 0; fy < F; fy++) for (var fx2 = 0; fx2 < F; fx2++) {
          var hit = 0;
          for (var sy = 0; sy < 4; sy++) for (var sx = 0; sx < 4; sx++) {
            var px = Math.floor((fx2 + (sx + .5) / 4) / F * R), py = Math.floor((fy + (sy + .5) / 4) / F * R);
            if (d[(py * R + px) * 4 + 3] > 120) hit++;
          }
          fine.push(hit / 16);
        }
        for (var gy = 0; gy < M; gy++) for (var gx = 0; gx < M; gx++) {
          var k = F / M, sum = 0, sub = [];
          for (var yy = 0; yy < k; yy++) for (var xx = 0; xx < k; xx++) { var v = fine[(gy * k + yy) * F + gx * k + xx]; sum += v; sub.push(v); }
          var cov = sum / (k * k);
          if (cov < 0.14) continue;
          next.push({ slot: si, gx: gx, gy: gy, cov: cov, sub: sub, k: k, r: hash(si + 1, gx + 3, gy + 7), r2: hash(si + 9, gx + 1, gy + 5) });
        }
      });
      mods = next;
    }
    sample();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sample);   // フォントが届いたら取り直す
    // 文字 si が組み上がる進み具合（0：まだ → 1：できあがり）。左の文字から順に始まる
    function localOf(p, si) { return clamp((p - 0.21 - si * (0.2 / Math.max(1, chars.length - 1))) / 0.15); }   // 散らばった図形が並び終わるころに、左の文字から始まる
    function drawParts(p) {
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, vw, vh);
      if (p <= 0.2 || p >= 0.62) return;
      var size = cell * 10, u = size / M;
      for (var i = 0; i < mods.length; i++) {
        var q = mods[i], s = slots[q.slot], l = localOf(p, q.slot);
        if (l <= q.r * 0.22 || l >= 1) continue;
        var x = s.x + q.gx * u, y = s.y + q.gy * u, cx = x + u / 2, cy = y + u / 2;
        var step = Math.floor(l * 8 + q.r2 * 3), h = hash(i + 1, step + 1, q.slot + 2), h2 = hash(i + 5, step + 3, 11);
        var fade = 1 - clamp((l - 0.84) / 0.16), pop = clamp((l - q.r * 0.22) / 0.08);
        fctx.globalAlpha = fade * pop;
        if (l > 0.66) {                               // 仕上げ：細かいマスで、文字の形に近づける
          fctx.fillStyle = INK;
          var w = u / q.k;
          for (var n = 0; n < q.sub.length; n++) if (q.sub[n] > 0.42) fctx.fillRect(x + (n % q.k) * w - .3, y + Math.floor(n / q.k) * w - .3, w + .6, w + .6);
          if (h < 0.16) { fctx.fillStyle = MCOL[Math.floor(h2 * MCOL.length)]; fctx.beginPath(); fctx.arc(cx, cy, u * 0.22, 0, 6.2832); fctx.fill(); }
          continue;
        }
        if (h < 0.4) {                                // 黒い四角
          fctx.fillStyle = INK; fctx.fillRect(x - .3, y - .3, u + .6, u + .6);
        } else if (h < 0.64) {                        // 色の丸（ときどき大きい）
          fctx.fillStyle = MCOL[Math.floor(h2 * MCOL.length)];
          fctx.beginPath(); fctx.arc(cx, cy, u * (h2 > 0.8 ? 0.82 : 0.5), 0, 6.2832); fctx.fill();
        } else if (h < 0.78) {                        // 黒い棒（縦か横）
          fctx.fillStyle = INK;
          if (h2 > 0.5) fctx.fillRect(x, y + u * .3, u, u * .4); else fctx.fillRect(x + u * .3, y, u * .4, u);
        } else if (h < 0.88) {                        // 斜めの棒
          fctx.strokeStyle = h2 > 0.6 ? MCOL[2] : INK; fctx.lineWidth = u * 0.36; fctx.lineCap = "butt";
          fctx.beginPath(); if (h2 > 0.5) { fctx.moveTo(x, y); fctx.lineTo(x + u, y + u); } else { fctx.moveTo(x + u, y); fctx.lineTo(x, y + u); } fctx.stroke();
        } else {                                      // 黒い丸と、角の小さな色の点
          fctx.fillStyle = INK; fctx.beginPath(); fctx.arc(cx, cy, u * 0.5, 0, 6.2832); fctx.fill();
          fctx.fillStyle = MCOL[Math.floor(h2 * MCOL.length)]; fctx.beginPath(); fctx.arc(x, y, u * 0.16, 0, 6.2832); fctx.fill();
        }
      }
      fctx.globalAlpha = 1;
    }

    var vw = 0, vh = 0, cell = 0, slots = [], visible = true;
    function layout() {
      root.style.setProperty("--hh", header.offsetHeight + "px");
      var w = sticky.clientWidth, h = sticky.clientHeight;
      if (w === vw && h === vh) return;
      vw = w; vh = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2); fx.width = Math.round(w * dpr); fx.height = Math.round(h * dpr);
      var n = chars.length, perRow = w <= 700 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / perRow);
      var W = Math.min(w * 0.86, perRow * 104);
      cell = W / (perRow * 10 + (perRow - 1) * 2);
      var rowH = cell * 13, top = h / 2 - (rows * rowH - cell * 3) / 2;
      slots = chars.map(function (ch, i) {
        var r = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, n - r * perRow);
        var rowW = cell * (inRow * 10 + (inRow - 1) * 2);
        return { x: w / 2 - rowW / 2 + col * cell * 12, y: top + r * rowH };
      });
      for (var i = 0; i < els.length; i++) { els[i].style.width = (pieces[i].w * cell).toFixed(1) + "px"; els[i].style.height = (pieces[i].h * cell).toFixed(1) + "px"; }
      for (var k = 0; k < spans.length; k++) {
        var st = spans[k].style;
        st.left = slots[k].x.toFixed(1) + "px"; st.top = slots[k].y.toFixed(1) + "px";
        st.width = st.height = st.lineHeight = (cell * 10).toFixed(1) + "px"; st.fontSize = (cell * 9.7).toFixed(1) + "px";
      }
      wordTop = slots[0].y; wordBottom = slots[slots.length - 1].y + cell * 10;
      grid.style.backgroundSize = (cell * 4).toFixed(2) + "px " + (cell * 4).toFixed(2) + "px";
    }

    function draw(t) {
      layout();
      var total = hero.offsetHeight - sticky.offsetHeight;
      var p = total > 0 ? clamp((header.offsetHeight - hero.getBoundingClientRect().top) / total) : 1;
      var time = reduce ? 0 : t / 1000;

      // ① 散らばった図形が、それぞれの文字の場所に集まって並ぶ
      for (var i = 0; i < els.length; i++) {
        var q = pieces[i], s = slots[q.slot], a = ease(clamp((p - 0.02 - q.slot * 0.008) / 0.2)), k = 1 - a;
        var x = s.x + q.x * cell + (q.sx * vw + Math.sin(time * 0.6 + q.ph) * 10) * k + (vw / 2 - s.x - 5 * cell) * k;
        var y = s.y + q.y * cell + (q.sy * vh + Math.cos(time * 0.5 + q.ph) * 10) * k + (vh / 2 - s.y - 5 * cell) * k;
        els[i].style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + (q.rot * k).toFixed(1) + "deg) scale(" + (1 + (q.sc - 1) * k).toFixed(3) + ")";
        // ② 並んだ図形は、その文字の部品が置かれはじめると入れ替わって消える（左の文字から順に）
        els[i].style.opacity = (1 - clamp(localOf(p, q.slot) / 0.22)).toFixed(3);
      }
      // ③ 部品が入れ替わりながら文字になる。できあがりは薄い色から濃くなる
      for (var n = 0; n < spans.length; n++) {
        spans[n].style.transform = "none";
        spans[n].style.opacity = clamp((localOf(p, n) - 0.8) / 0.2).toFixed(3);
      }
      stage.style.display = ""; stage.style.opacity = "1";
      drawParts(p);
      wordEl.style.opacity = "1";
      grid.style.opacity = (1 - clamp((p - 0.54) / 0.09)).toFixed(3);
      // ④ 言葉が少し上がり、上に肩書き、下に説明が添えられる
      var out = ease(clamp((p - 0.64) / 0.22)), out2 = ease(clamp((p - 0.72) / 0.2));
      var shift = -out * Math.min(vh * 0.11, leadEl.offsetHeight * 0.55);
      wordEl.style.transform = "translateY(" + shift.toFixed(1) + "px)";
      labelEl.style.top = (wordTop + shift - cell * 2.6).toFixed(1) + "px";
      labelEl.style.opacity = out.toFixed(3);
      leadEl.style.top = (wordBottom + shift + cell * 4.2 + (1 - out2) * 22).toFixed(1) + "px";
      leadEl.style.opacity = out2.toFixed(3);
      // 説明文が出そろったら、その下に「SCROLL」の案内をもう一度出す
      if (!hint2) { hint2 = hint.cloneNode(true); hint2.id = "scroll-hint-2"; hint2.classList.add("below"); hint.parentNode.appendChild(hint2); }
      hint2.style.top = Math.min(wordBottom + shift + cell * 4.2 + leadEl.offsetHeight + Math.max(44, cell * 3.6),
        hint2.parentNode.clientHeight - hint2.offsetHeight - 10).toFixed(1) + "px";   // 画面の下で切れないよう、枠の内側に収める
      hint2.style.opacity = clamp((out2 - .5) * 2).toFixed(3);
      hint.style.opacity = clamp(1 - p * 14).toFixed(2);
    }
    function loop(t) { if (visible) draw(t); requestAnimationFrame(loop); }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(hero);
    }
    draw(0);
    requestAnimationFrame(loop);
  })();

  /* ---- Showcase：左に作品の一覧、右に選んだ作品の中身（スクロールで2枚目・3枚目…を見る） ---- */
  (function () {
    var items = S.showcase.items, sec = $("showcase"), n = items.length;
    $("showcase-title").textContent = S.showcase.title;
    // 枠の中身がずれたら、すぐ元の位置に戻す（overflow: clip が効かない古いブラウザ向けの保険）
    sec.addEventListener("scroll", function () { if (this.scrollTop || this.scrollLeft) { this.scrollTop = 0; this.scrollLeft = 0; } });
    var extra = S.showcase.placeholderSlides == null ? 3 : S.showcase.placeholderSlides;     // 2枚目以降がまだ無い作品に置く、仮の枠の数
    var split = document.createElement("div"); split.className = "sc-split";
    split.innerHTML =
      '<div class="sc-left"><div class="sc-grid" id="sc-grid" role="listbox" aria-label="作品の一覧"><div class="sc-grid-in">' +
        items.map(function (it, i) {
          return '<button type="button" class="sc-thumb" role="option" data-i="' + i + '" aria-label="' + esc(it.title) + '">' +
            media(it.image, it.title, it.tag || "WORK", i) + '<span class="sc-no">' + String(i + 1).padStart(2, "0") + '</span></button>';
        }).join("") + '</div></div></div>' +
      // 右：SNSの投稿のような白い枠。上に作品名、中に画像（ここをスクロール）、下に位置の点と操作アイコン
      '<div class="sc-right"><div class="sc-phone">' +
        '<header class="sc-top" id="sc-top" aria-live="polite"></header>' +
        '<div class="sc-body"><div class="sc-view" id="sc-view" tabindex="0"></div>' +
          '<button type="button" class="sc-nav prev" id="sc-prev" aria-label="前の画像"><i></i></button><button type="button" class="sc-nav next" id="sc-next" aria-label="次の画像"><i></i></button></div>' +
        '<footer class="sc-foot" aria-hidden="true"><span class="sc-dots" id="sc-dots"></span>' +
          '<span class="sc-acts"><svg viewBox="0 0 30 28"><path class="heart" d="M15 26 C4 18 1.500 12.500 1.500 8.500 A6.800 6.800 0 0 1 15 6.200 A6.800 6.800 0 0 1 28.500 8.500 C28.500 12.500 26 18 15 26 Z"/></svg>' +
          '<svg viewBox="0 0 28 28"><path d="M25.500 13.500 a11.500 11.500 0 1 0 -5.200 9.600 l5.600 1.700 -1.700 -5.300 A11.400 11.400 0 0 0 25.500 13.500 Z"/></svg>' +
          '<svg viewBox="0 0 28 28"><path d="M4 12 v-2.500 a3.500 3.500 0 0 1 3.500 -3.500 h14 l-4 -4 M21.500 6 l-4 4 M24 16 v2.500 a3.500 3.500 0 0 1 -3.500 3.500 h-14 l4 4 M6.500 22 l4 -4"/></svg>' +
          '<svg viewBox="0 0 28 28"><path d="M2.500 3.500 h23 l-9.500 21.500 -3.800 -12.300 Z M12.200 12.700 L25.500 3.500"/></svg></span>' +
          '<svg class="sc-save" viewBox="0 0 24 28"><path d="M3 2.500 h18 v23 l-9 -7.300 -9 7.300 Z"/></svg></footer>' +
      '</div></div>';
    // 見出しは左の列の上に置く。前の帯・矢印・下の作品名は使わない
    var head = sec.querySelector(".showcase-head");
    sec.appendChild(split);
    split.firstChild.insertBefore(head, split.firstChild.firstChild);
    ["strip", "showcase-prev", "showcase-next", "showcase-count"].forEach(function (id) { var el = $(id); if (el) el.style.display = "none"; });
    var cap = sec.querySelector(".showcase-caption"); if (cap) cap.style.display = "none";

    var grid = $("sc-grid"), view = $("sc-view"), thumbs = Array.prototype.slice.call(grid.querySelectorAll(".sc-thumb")), active = -1;
    // 一覧の小さい画像：作品の場所が近づいたら、横に隠れている分もまとめて読み込む（横に送ったときにすぐ見えるように）
    (function () {
      function loadAll() { Array.prototype.forEach.call(grid.querySelectorAll("img"), function (m) { m.loading = "eager"; m.decoding = "auto"; }); }
      if (!("IntersectionObserver" in window)) { loadAll(); return; }
      var tio = new IntersectionObserver(function (en) { if (en.some(function (e) { return e.isIntersecting; })) { loadAll(); tio.disconnect(); } }, { rootMargin: "1500px 0px" });
      tio.observe(sec);
    })();
    function slidesOf(it) {
      var list = [it.video || it.image].concat(it.slides || []);       // video：1枚目を動画にする作品（image は一覧用の静止画）                 // slides：2枚目以降の画像（content.js で追加）
      var out = list.map(function (src) { return { src: src }; });
      if (!(it.slides && it.slides.length) && !it.video) for (var k = 0; k < extra; k++) out.push({ src: "" });   // 動画1本の作品には仮の枠を足さない
      return out;
    }
    function show(i, user) {
      if (i === active) return;
      active = i;
      var it = items[i], sl = slidesOf(it);
      thumbs.forEach(function (t, q) { t.classList.toggle("is-active", q === i); t.setAttribute("aria-selected", q === i ? "true" : "false"); });
      sec.style.setProperty("--hue", (it.hue != null ? it.hue : (i * 47) % 360) + "deg");
      view.classList.remove("in"); void view.offsetWidth;
      // 上の帯：左に丸いアイコン、その右に小さなラベルと作品名、右端にメニューの線（SNSの投稿の上の部分のように）
      $("sc-top").innerHTML = '<span class="sc-ava">' + (S.showcase.avatar ? '<img src="' + esc(S.showcase.avatar) + '" alt="">' : '') + '</span>' +
        '<span class="sc-ttl"><span class="sc-tag">' + esc(it.tag || "") + '</span><h3>' + esc(it.title || "") + '</h3></span>' +
        '<span class="sc-menu" aria-hidden="true"><i></i><i></i></span>';
      $("sc-dots").innerHTML = sl.map(function (s, k) { return '<i' + (k === 0 ? ' class="on"' : '') + '></i>'; }).join("");
      view.innerHTML =
        sl.map(function (s, k) {
          return '<figure class="sc-slide' + (it.fit === "contain" ? " fit-contain" : "") + (s.src ? "" : " is-empty") + '">' +
            '<span class="sc-badge">' + (k + 1) + '</span>' +
            (s.src ? (/\.(mp4|webm)$/i.test(s.src)    // 動画のスライド：音なしでくり返す。見えているときだけ再生する（同じ名前の .jpg を最初の1コマとして使う）
                       ? '<video src="' + esc(s.src) + '" poster="' + esc(s.src.replace(/\.(mp4|webm)$/i, ".jpg")) + '" muted loop playsinline preload="metadata" aria-label="' + esc(it.title) + "（" + (k + 1) + '枚目・動画）"></video>' + (it.sound ? '<button type="button" class="sc-snd" aria-pressed="false">音を出す</button>' : '')
                       : (it.link && k === 0    // リンクつきの作品：絵を押すと元の投稿を新しいタブで開く
                           ? '<a class="sc-link" href="' + esc(it.link) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(s.src) + '" alt="' + esc(it.title) + '" loading="eager"><span class="sc-link-btn">' + esc(it.linkLabel || "見る") + '</span></a>'
                           : '<img src="' + esc(s.src) + '" alt="' + esc(it.title) + "（" + (k + 1) + '枚目）" loading="eager">'))
                   : '<span class="sc-empty">' + (k + 1) + ' 枚目<small>あとで追加</small></span>') + '</figure>';
        }).join("") +
        '<p class="sc-end">' + sl.length + ' 枚</p>';
      view.scrollTop = 0; view.scrollLeft = 0;
      view.classList.add("in");
      syncSlide(); syncBand();
      if (user && window.matchMedia("(max-width: 900px)").matches) split.querySelector(".sc-right").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    grid.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".sc-thumb") : null;
      if (b) show(+b.getAttribute("data-i"), true);
    });
    // 右の中をスクロールしはじめたら、「SCROLL」の案内を消す
    // 右の中は、横にスワイプして1枚ずつ送る（矢印ボタンと左右キーでも送れる）
    function cur() { return Math.round(view.scrollLeft / Math.max(1, view.clientWidth)); }
    function goSlide(k) {
      var n2 = view.querySelectorAll(".sc-slide").length; k = Math.max(0, Math.min(n2 - 1, k));
      view.scrollTo({ left: k * view.clientWidth, behavior: "smooth" });
    }
    function syncSlide() {
      var k = cur(), n2 = view.querySelectorAll(".sc-slide").length;
      Array.prototype.forEach.call($("sc-dots").children, function (dEl, q) { dEl.className = q === k ? "on" : ""; });
      $("sc-prev").hidden = k <= 0; $("sc-next").hidden = k >= n2 - 1;
      Array.prototype.forEach.call(view.querySelectorAll(".sc-slide"), function (sl2, q) {   // 動画は、いま見えているスライドだけ流す
        var v = sl2.querySelector("video"); if (!v) return;
        if (q === k) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
      });
    }
    view.addEventListener("scroll", syncSlide, { passive: true });
    view.addEventListener("click", function (e) {                              // 音つきの動画：ボタンで音を出す／消す
      var b = e.target.closest(".sc-snd"); if (!b) return;
      var v = b.parentNode.querySelector("video"); if (!v) return;
      v.muted = !v.muted; b.textContent = v.muted ? "音を出す" : "音を消す"; b.setAttribute("aria-pressed", String(!v.muted));
      if (!v.muted) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    $("sc-prev").addEventListener("click", function () { goSlide(cur() - 1); });
    $("sc-next").addEventListener("click", function () { goSlide(cur() + 1); });
    view.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); goSlide(cur() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goSlide(cur() - 1); }
    });
    window.addEventListener("resize", function () { syncSlide(); syncBand(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncBand);
    // 上の帯（タグと作品名）と下の帯（点とアイコン）を、いつも同じ高さにする（作品名が2行になったら下も合わせる）
    // 作品名は1行に収める：入りきらないときは文字を少しずつ小さくし、それでも入らなければ末尾を「…」にする
    function fitTitle() {
      var h3 = $("sc-top").querySelector("h3"); if (!h3) return;
      h3.style.fontSize = "";
      var size = parseFloat(getComputedStyle(h3).fontSize), min = 10.5;
      while (h3.scrollWidth > h3.clientWidth + 0.5 && size > min) { size -= 0.5; h3.style.fontSize = size + "px"; }
    }
    function syncBand() {
      fitTitle();
      var top = $("sc-top"), foot = sec.querySelector(".sc-foot"); if (!top || !foot) return;
      foot.style.height = ""; var h = Math.max(top.offsetHeight, 64);
      foot.style.height = h + "px";
    }
    // 一覧の端で絵がぶつ切りにならないよう、ドラム（円筒）のように回り込ませる：
    // 中央の段は正面、上下の端へ行くほど奥へ傾いて小さく・薄くなる（スマホの横1列では左右に同じ動き）
    var rollTick = false;
    function roll() {
      rollTick = false;
      var horiz = window.matchMedia("(max-width: 900px)").matches, g = grid.getBoundingClientRect();
      // 端まで来ているときは、その側のぼかしを外す（最初の作品や最後の作品が欠けて見えないように）
      var pos = horiz ? grid.scrollLeft : grid.scrollTop, max = horiz ? grid.scrollWidth - grid.clientWidth : grid.scrollHeight - grid.clientHeight;
      if (!grid._prog) {                                                          // スマホ用：いま一覧のどのあたりかを示す細い線
        grid._prog = document.createElement("div"); grid._prog.className = "sc-prog"; grid._prog.setAttribute("aria-hidden", "true");
        grid._prog.innerHTML = "<i></i>"; grid.parentNode.insertBefore(grid._prog, grid.nextSibling);
      }
      var vis = grid.clientWidth / Math.max(1, grid.scrollWidth);
      grid._prog.style.setProperty("--w", (Math.min(1, vis) * 100).toFixed(2) + "%");
      grid._prog.style.setProperty("--x", (max > 0 ? Math.min(1, Math.max(0, pos / max)) * (1 - vis) * 100 : 0).toFixed(2) + "%");
      grid.classList.toggle("at-start", pos <= 12); grid.classList.toggle("at-end", pos >= max - 12);
      var mid = horiz ? g.left + g.width / 2 : g.top + g.height / 2, half = (horiz ? g.width : g.height) / 2;
      for (var i = 0; i < thumbs.length; i++) {
        var r = thumbs[i].getBoundingClientRect(), c = horiz ? r.left + r.width / 2 : r.top + r.height / 2;
        var t = (c - mid) / half; t = t < -1.35 ? -1.35 : t > 1.35 ? 1.35 : t;
        var a = Math.abs(t), e = a < .78 ? 0 : (a - .78) / .5;                       // 見えている3段は正面のまま。その外へ出るところで回り込ませる
        if (horiz) e = 0;                                                         // スマホの横1列は、傾けたり薄くしたりせず、そのまま端で切る
        var st = thumbs[i].style;
        st.setProperty("--rx", (horiz ? 0 : -t * e * 62).toFixed(1) + "deg");
        st.setProperty("--ry", (horiz ? t * e * 62 : 0).toFixed(1) + "deg");
        st.setProperty("--sc", (1 - e * e * .2).toFixed(3));
        st.setProperty("--op", (1 - e * e * .85).toFixed(3));
      }
    }
    var reqRoll = function () { if (!rollTick) { rollTick = true; requestAnimationFrame(roll); } };
    // 一覧は、ちょうど3段ぶんが見える高さにする（PC幅）
    function fitRows() {
      if (window.matchMedia("(max-width: 900px)").matches) { grid.style.height = ""; if (grid.firstChild) grid.firstChild.style.maxWidth = ""; return; }
      var t0 = thumbs[0], inner = grid.firstChild, gap = parseFloat(getComputedStyle(inner).rowGap) || 0, cs = getComputedStyle(grid);
      // 画像の大きさ：4列3段のまま、3段目の下が右の白い枠の下とそろう大きさにする（ウィンドウの幅や高さが変わっても、同じつり合いで見えるように）
      var pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), card = split.querySelector(".sc-phone");
      inner.style.maxWidth = "";
      if (card) {
        var colGap = parseFloat(getComputedStyle(inner).columnGap) || 0;
        var room = card.getBoundingClientRect().bottom - grid.getBoundingClientRect().top - pad - gap * 2;      // 3段ぶんに使える高さ
        var want = (room / 3) * 0.8 * 4 + colGap * 3;                                                          // そのときの4列ぶんの幅（画像は 4:5）
        var avail = grid.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        if (want > 120) inner.style.maxWidth = Math.floor(Math.min(want, avail)) + "px";
      }
      grid.style.height = Math.round(t0.offsetHeight * 3 + gap * 2 + pad) + "px";
      reqRoll();
    }
    window.addEventListener("resize", fitRows);
    window.addEventListener("load", fitRows);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRows);
    grid.addEventListener("scroll", reqRoll, { passive: true });
    window.addEventListener("scroll", reqRoll, { passive: true });
    window.addEventListener("resize", reqRoll);
    window.addEventListener("load", reqRoll);
    show(0, false);
    fitRows();
    // 一覧は、必ず先頭（01 が左端まで全部見える位置）から始める
    var toStart = function () { grid.scrollLeft = 0; grid.scrollTop = 0; reqRoll(); };
    toStart(); window.addEventListener("load", toStart); setTimeout(toStart, 400);
    roll();
  })();

  /* ---- Strength ---- */
  var ST = S.strength;
  var rowsHTML = function (rows) {
    return '<dl class="rows">' + (rows || []).map(function (r) { return '<div><dt>' + esc(r.label) + '</dt><dd>' + esc(r.text) + '</dd></div>'; }).join("") + '</dl>';
  };
  var linesHTML = function (list) { return [].concat(list || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join(""); };
  // 見出し用：文の中の「｜」は「スマホではここで改行する」という目印（パソコンでは改行しない。画面には出ない）
  var headHTML = function (list) { return [].concat(list || []).map(function (t) { return '<span>' + String(t).split("｜").map(esc).join('<br class="sp-br">') + '</span>'; }).join(""); };

  // 最初に「強みは2つ」と言い切り、それぞれの詳しい説明へ飛べるようにする
  // 写真がないタイル用の絵：一段ずつ積み上がる階段と、のぼっていく点
  var stepsArt = '<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    '<rect width="640" height="400" fill="#17171c"/>' +
    [0, 1, 2, 3, 4, 5].map(function (n) {
      var colors = ["#3a3a46", "#4a4a58", "#2743ff", "#6fe9d8", "#f6dc1c", "#e4391b"];
      return '<rect x="' + (60 + n * 88) + '" y="' + (330 - n * 46) + '" width="80" height="' + (70 + n * 46) + '" rx="6" fill="' + colors[n] + '"/>';
    }).join("") +
    '<circle cx="540" cy="62" r="26" fill="#fff"/>' +
    '<path d="M100 300 L188 254 L276 208 L364 162 L452 116 L530 76" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round" opacity=".7"/></svg>';
  // 大きな画像の左下に英字、その下の白い帯に日本語の見出しと丸い矢印
  // 「Strength」の見出しと2枚のカードを、ベージュの面にまとめて載せる
  (function () {
    var ov = $("strength-overview"), head = ov.parentNode.querySelector(".section-head"), panel = document.createElement("div");
    panel.className = "ov-panel";
    ov.parentNode.insertBefore(panel, head || ov);
    if (head) panel.appendChild(head);
    panel.appendChild(ov);
  })();
  $("strength-overview").innerHTML = (ST.overviewLead ? '<p class="overview-lead">' + esc(ST.overviewLead) + '</p>' : '') + '<div class="cards2">' +
    ST.overview.map(function (o) {
      return '<a class="card2 reveal" href="' + esc(o.link) + '">' +
        '<span class="card2-img">' + (o.image ? '<img src="' + esc(o.image) + '" alt="" loading="lazy" style="object-position:' + esc(o.pos || "center") + '">' : stepsArt) +
          '<strong class="en">' + esc(o.en) + '</strong></span>' +
        '<span class="card2-bar"><span class="card2-name">' + esc(o.name) + '<small>' + esc(o.text) + '</small></span><i class="card2-btn"></i></span></a>';
    }).join("") + '</div>';

  // Strength 01：左に見出しと文章、右に「つながった3つの円」の図
  $("s1").classList.add("blob-layout");
  $("s1").innerHTML =
    '<div class="bl-head"><h3>' + headHTML(ST.title) + '</h3><p class="en">' + esc("Strength 01 — " + (ST.en || "")) + '</p></div>' +
    '<div class="bl-grid"><div class="bl-text">' + (ST.paragraphs || [ST.body]).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join("") + '</div>' +
      '<div class="blob2 reveal" id="blob2"></div></div>' +
    '<div class="mind reveal" id="strength-mind"></div>';
  /* つながった3つの円：最初は3つとも離れていて、画面に入ると近づいて水滴のようにくっつく。PCは横、スマホは縦の並び */
  (function () {
    var box = $("blob2"), data = ST.blobs || [];
    if (!box || !data.length) return;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, mq = matchMedia("(max-width: 900px)");
    // 円の位置と大きさ（1つ目・2つ目・3つ目＝一番大きい円）と、つなぐ組み合わせ
    var LAYOUT = {
      wide: { w: 1000, h: 800, c: [{ x: 240, y: 200, r: 178 }, { x: 818, y: 262, r: 178 }, { x: 520, y: 525, r: 255 }], links: [[0, 2], [2, 1]], amp: 7, apart: 92 },
      tall: { w: 600, h: 1180, c: [{ x: 215, y: 205, r: 190 }, { x: 400, y: 562, r: 190 }, { x: 300, y: 918, r: 258 }], links: [[0, 1], [1, 2]], amp: 5, apart: 78 }
    };
    var L, circles, lines, gA, gC, gB, items, visible = false, startAt = -1, now = 0;

    function build() {
      L = mq.matches ? LAYOUT.tall : LAYOUT.wide;
      box.classList.toggle("tall", mq.matches);
      box.style.aspectRatio = L.w + " / " + L.h;
      box.innerHTML = '<svg viewBox="0 0 ' + L.w + ' ' + L.h + '" aria-hidden="true"><defs>' +
        '<filter id="goo" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur in="SourceGraphic" stdDeviation="26" result="b"/>' +
          '<feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 30 -13"/></filter>' +
        '<mask id="blobMask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="' + (L.w + 200) + '" height="' + (L.h + 200) + '"><g filter="url(#goo)" fill="#fff" stroke="#fff" stroke-linecap="round">' +
          L.c.map(function () { return '<circle class="bc"/>'; }).join("") +
          L.links.map(function () { return '<line class="bl" stroke-width="112"/>'; }).join("") + '</g></mask>' +
        '<linearGradient id="gB" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffc2a6"/><stop offset=".5" stop-color="#ff7a55"/><stop offset="1" stop-color="#ee3d1e"/></linearGradient>' +
        '<radialGradient id="gA" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3fe6cf"/><stop offset=".52" stop-color="#3fe6cf"/><stop offset="1" stop-color="#3fe6cf" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="gC" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffe23d"/><stop offset=".5" stop-color="#ffe23d"/><stop offset="1" stop-color="#ffe23d" stop-opacity="0"/></radialGradient>' +
        '</defs><g mask="url(#blobMask)"><rect x="-100" y="-100" width="' + (L.w + 200) + '" height="' + (L.h + 200) + '" fill="url(#gB)"/>' +
        '<rect x="-100" y="-100" width="' + (L.w + 200) + '" height="' + (L.h + 200) + '" fill="url(#gA)"/><rect x="-100" y="-100" width="' + (L.w + 200) + '" height="' + (L.h + 200) + '" fill="url(#gC)"/></g></svg>' +
        data.map(function (b, n) {
          return '<div class="bi bi' + (n + 1) + '"><span class="pill">' + esc(b.label) + '</span><strong>' + esc(b.title) + '</strong><p>' + esc(b.text).replace(/\|/g, "<br>") + '</p></div>';
        }).join("");
      circles = box.querySelectorAll(".bc"); lines = box.querySelectorAll(".bl"); items = box.querySelectorAll(".bi");
      gA = box.querySelector("#gA"); gB = box.querySelector("#gB"); gC = box.querySelector("#gC");
      draw(now);
    }
    // 3つの円は、最初はばらばらに離れている。画面に入ると近づいてきて、水滴のようにくっつく
    function merge(delay) {
      if (reduce) return 1;
      if (startAt < 0) return 0;
      var u = Math.min(1, Math.max(0, (now - startAt - 300 - delay) / 2400));
      return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    }
    function away(from, to) {          // to から見て from がある方向（長さ1）
      var x = from.x - to.x, y = from.y - to.y, l = Math.sqrt(x * x + y * y) || 1;
      return { x: x / l, y: y / l };
    }
    function draw(t) {
      now = t;
      var s = reduce ? 0 : t / 1000, p = [], C = L.c;
      var m = [merge(0), merge(380)];                 // 1つ目、2つ目の円がどこまで近づいたか（0〜1）
      var off = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }], d;
      if (L === LAYOUT.wide) {
        d = away(C[0], C[2]); off[0] = { x: d.x * (1 - m[0]) * L.apart, y: d.y * (1 - m[0]) * L.apart };
        d = away(C[1], C[2]); off[1] = { x: d.x * (1 - m[1]) * L.apart * 0.85, y: d.y * (1 - m[1]) * L.apart * 0.85 };
      } else {
        // 縦の並び：まん中の円はそのまま、上の円は上へ、下の大きい円は下へ離しておく
        d = away(C[0], C[1]); off[0] = { x: d.x * (1 - m[0]) * L.apart, y: d.y * (1 - m[0]) * L.apart };
        d = away(C[2], C[1]); off[2] = { x: d.x * (1 - m[1]) * L.apart * 1.45, y: d.y * (1 - m[1]) * L.apart * 1.45 };
      }
      var settled = Math.min(m[0], m[1]);
      for (var i = 0; i < C.length; i++) {
        var c = C[i], k = (i === 2 ? 0.5 : 1) * (0.3 + 0.7 * settled);    // くっついたあとは、ごく小さく漂うだけ
        p.push({
          x: c.x + off[i].x + Math.sin(s * (0.55 + i * 0.13) + i * 2.1) * L.amp * k + Math.sin(s * 0.23 + i) * L.amp * 0.5 * k,
          y: c.y + off[i].y + Math.cos(s * (0.47 + i * 0.11) + i * 1.3) * L.amp * k + Math.cos(s * 0.19 + i * 2) * L.amp * 0.5 * k,
          r: c.r + Math.sin(s * 0.8 + i * 1.7) * 3
        });
        circles[i].setAttribute("cx", p[i].x.toFixed(1)); circles[i].setAttribute("cy", p[i].y.toFixed(1)); circles[i].setAttribute("r", p[i].r.toFixed(1));
        if (items[i]) {
          // 文字は円の真ん中ではなく、つなぎ目から離れる側へ少し寄せる（つながった形の中で釣り合う位置）
          var sx = 0, sy = 0, wide = L === LAYOUT.wide, dd;
          // 離れているあいだは円の真ん中、くっつくにつれて寄せていく
          var q = i === 2 ? settled : m[i];
          if (i === 2) { sy = -c.r * (wide ? 0.13 : 0.07) * q; }
          else if (wide) { dd = away(C[i], C[2]); sx = dd.x * c.r * 0.12 * q; sy = dd.y * c.r * 0.12 * q; }
          else if (i === 0) { dd = away(C[0], C[1]); sx = dd.x * c.r * 0.1 * q; sy = dd.y * c.r * 0.1 * q; }
          items[i].style.left = ((p[i].x + sx) / L.w * 100).toFixed(2) + "%"; items[i].style.top = ((p[i].y + sy) / L.h * 100).toFixed(2) + "%";
          items[i].style.width = (c.r * 1.62 / L.w * 100).toFixed(1) + "%";
        }
      }
      L.links.forEach(function (lk, n) {
        var a = p[lk[0]], b = p[lk[1]];
        lines[n].setAttribute("x1", a.x.toFixed(1)); lines[n].setAttribute("y1", a.y.toFixed(1));
        lines[n].setAttribute("x2", b.x.toFixed(1)); lines[n].setAttribute("y2", b.y.toFixed(1));
        // つなぎ目は、触れてからだんだん太くなる
        var g = Math.min(1, Math.max(0, (m[n] - 0.42) / 0.58));
        lines[n].setAttribute("stroke-width", (112 * g * g * (3 - 2 * g)).toFixed(1));
      });
      // 色も円といっしょに動かす
      gA.setAttribute("cx", p[0].x.toFixed(1)); gA.setAttribute("cy", p[0].y.toFixed(1)); gA.setAttribute("r", (p[0].r * 2.15).toFixed(1));
      gC.setAttribute("cx", p[1].x.toFixed(1)); gC.setAttribute("cy", p[1].y.toFixed(1)); gC.setAttribute("r", (p[1].r * 2.2).toFixed(1));
      gB.setAttribute("x1", p[2].x.toFixed(1)); gB.setAttribute("x2", p[2].x.toFixed(1));
      gB.setAttribute("y1", (p[2].y - p[2].r).toFixed(1)); gB.setAttribute("y2", (p[2].y + p[2].r).toFixed(1));
    }
    var odd = false;
    function loop(t) {
      // くっつき終わったあとは、ごくゆっくり漂うだけなので1コマおきに描く（見た目は同じで、負荷は半分）
      odd = !odd;
      if (visible && !reduce && (odd || startAt < 0 || t - startAt < 3300)) draw(t);
      requestAnimationFrame(loop);
    }
    // 図が画面に入るたびに、離れた状態からもう一度くっつく
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        var on = en[0].isIntersecting;
        if (on && !visible) startAt = performance.now();
        if (!on) { startAt = -1; draw(now); }
        visible = on;
      }, { threshold: 0.3 }).observe(box);
    } else { visible = true; startAt = 0; }
    if (mq.addEventListener) mq.addEventListener("change", build); else if (mq.addListener) mq.addListener(build);
    build();
    requestAnimationFrame(loop);
  })();

  // 形にするとき、意識していること：課題 → 行動 → 結果 を波打つ帯でつなぎ、文字は帯の内側に収める
  var M = ST.mind && !ST.mind.hidden ? ST.mind : null;
  if (M) {
    var RM = { R: 88, T: 44, W: 572, H: 220, cy: 110 };            // 帯の半径・太さ、図の幅と高さ（図の中の単位）
    var rmColors = ["#6fd8c6", "#f8d45a", "#e05c3c"], rmText = ["#3f9f8f", "#c79a1e", "#d8452a"];
    var rmIcons = [
      '<circle cx="-4" cy="-4" r="12"/><path d="M5 5 L16 16"/><path d="M-9 -3 h4 l3 -5 l4 9 l2 -4 h3" stroke-width="2"/>',                // 虫めがね：課題を見つける
      '<path d="M-15 -4 a15 15 0 0 1 26 -8"/><path d="M11 -19 v8 h-8"/><path d="M15 4 a15 15 0 0 1 -26 8"/><path d="M-11 19 v-8 h8"/>',   // まわる矢印：すり合わせと修正
      '<circle r="16"/><path d="M-7 0 l5 6 l10 -11"/>'                                                                                      // 丸にチェック：結果
    ];
    var P = M.points && M.points.length ? M.points : M.rows;          // 図に入れる3つ（意識していること）
    var arcs = P.map(function (r, n) {
      var cx = 110 + n * RM.R * 2, up = n % 2 === 0;
      return '<path d="M' + (cx - RM.R) + ' ' + RM.cy + ' A' + RM.R + ' ' + RM.R + ' 0 0 ' + (up ? 1 : 0) + ' ' + (cx + RM.R) + ' ' + RM.cy +
        '" fill="none" stroke="' + rmColors[n % 3] + '" stroke-width="' + RM.T + '"/>' +
        '<g transform="translate(' + cx + ' ' + (RM.cy + (up ? -30 : 34)) + ')" fill="none" stroke="' + rmText[n % 3] + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + rmIcons[n % 3] + '</g>';
    }).join("");
    $("strength-mind").classList.add("is-creed", "has-roadmap");
    $("strength-mind").innerHTML =
      (M.label || (M.title && M.title.length) ? '<div class="creed-head">' + (M.label ? '<p class="creed-label">' + esc(M.label) + '</p>' : '') +
        (M.title && M.title.length ? '<h4>' + linesHTML(M.title) + '</h4>' : '') + '</div>' : '') +
      '<div class="roadmap" id="roadmap"><div class="rm-wave"><svg viewBox="0 0 ' + RM.W + ' ' + RM.H + '" aria-hidden="true">' + arcs +
          '<line x1="0" y1="' + RM.cy + '" x2="' + RM.W + '" y2="' + RM.cy + '" stroke="var(--bg)" stroke-width="2.5"/></svg>' +
        P.map(function (r, n) {
          return '<div class="rm-item ' + (n % 2 === 0 ? "below" : "above") + '" style="left:' + ((110 + n * RM.R * 2) / RM.W * 100).toFixed(2) + '%">' +
            '<strong style="color:' + rmText[n % 3] + '">' + esc(r.label) + '</strong><p>' + esc(r.text) + '</p></div>';
        }).join("") + '</div></div>' +
      // 幅が狭いときは、大きな番号と見出しを左右交互に置き、反対側に波打つ色の面を流す
      '<div class="wv"><svg class="wv-bg" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true"><defs>' +
          '<linearGradient id="wv-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9f1e9"/><stop offset="1" stop-color="#6fd8c6"/></linearGradient>' +
          '<linearGradient id="wv-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf0bb"/><stop offset="1" stop-color="#f8d45a"/></linearGradient>' +
          '<linearGradient id="wv-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9c9b8"/><stop offset="1" stop-color="#e05c3c"/></linearGradient></defs>' +
          '<path fill="url(#wv-a)" d="M0 0 H46 C36 26 44 52 26 70 C16 80 6 86 0 90 Z"/>' +
          '<path fill="url(#wv-b)" d="M100 98 C76 102 54 116 58 146 C61 170 82 188 100 198 Z"/>' +
          '<path fill="url(#wv-c)" d="M0 206 C20 212 44 226 42 254 C40 278 20 292 0 300 Z"/></svg>' +
        P.map(function (r, n) {
          return '<div class="wv-step ' + (n % 2 === 0 ? "r" : "l") + '" style="--t:' + rmText[n % 3] + '">' +
            '<svg class="wv-icon" viewBox="-22 -22 44 44" aria-hidden="true" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + rmIcons[n % 3] + '</svg>' +
            '<div class="wv-text"><span class="wv-no">' + (n < 9 ? "0" : "") + (n + 1) + '</span><strong>' + esc(r.label) + '</strong><p>' + esc(r.text) + '</p></div></div>';
        }).join("") + '</div>' +
      // 実例：上の3つを実際の案件でどうやったか（課題 → 行動 → 結果）
      (M.points && M.points.length ? '<div class="eg">' + (M.example ? '<p class="eg-title">' + esc(M.example) + '</p>' : '') +
        '<div class="creed-cols">' + M.rows.map(function (r) {
          return '<div class="creed-col"><strong>' + esc(r.label) + '</strong><p>' + esc(r.text) + '</p></div>';
        }).join("") + '</div></div>' : '');
    // 文字の高さに合わせて、図の上下に必要な余白を取る
    var fitRoadmap = function () {
      var box = $("roadmap"), svg = box.querySelector("svg"), half = svg.getBoundingClientRect().height / 2, top = 0, bottom = 0;
      if (!half) return;
      Array.prototype.forEach.call(box.querySelectorAll(".rm-item"), function (el) {
        var need = el.offsetHeight + 6 - half;
        if (el.classList.contains("above")) top = Math.max(top, need); else bottom = Math.max(bottom, need);
      });
      box.style.paddingTop = Math.max(0, top) + "px"; box.style.paddingBottom = Math.max(0, bottom) + "px";
    };
    fitRoadmap();
    window.addEventListener("resize", fitRoadmap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitRoadmap);
  } else { $("strength-mind").remove(); }

  // Strength 02：大きな見出しと、1文ずつ並べた文章
  var S2 = ST.second;
  if (S2) {
    $("s2").classList.add("manifesto-layout");
    // 見出しまわりは Strength 01 と同じ形（朱色の丸・見出し・下に英字のラベル）
    $("s2").innerHTML = '<div class="bl-head"><h3>' + headHTML(S2.title) + '</h3><p class="en">' + esc("Strength 02 — " + (S2.en || "")) + '</p></div>' +
      '<div class="mf-lines">' + (S2.lines || []).map(function (t) { return '<p class="reveal">' + esc(t) + '</p>'; }).join("") + '</div>';
  }

  /* ---- Origin ---- */
  var O = S.origin;
  $("origin-content").innerHTML =
    '<div class="strength-intro"><h3><span class="og-band">' + esc(O.title) + '</span></h3><div class="strength-text">' +
      // 文章は1文ずつ改行して並べる（「。」で区切る。言葉は content.js のまま）
      O.paragraphs.map(function (t) { return (t.match(/[^。]+。?/g) || [t]).map(function (s) {
        // 「｜」は改行してよい場所の目印。区切りごとにひとかたまりにして、言葉の途中では折り返さないようにする
        return '<p><span class="og-band">' + s.trim().split("｜").map(function (c) { return '<span class="og-ck">' + esc(c) + '</span>'; }).join("") + '</span></p>';
      }).join(""); }).join("") + '</div></div>' +
    '<div class="gallery">' + O.artworks.map(function (a, n) {
      return '<figure class="reveal">' + media(a.image, a.title || "牛山 門の絵", "ARTWORK " + String(n + 1).padStart(2, "0"), n) +
        (a.title ? '<figcaption>' + esc(a.title) + '</figcaption>' : '') + '</figure>';
    }).join("") + '</div>';

  /* ---- 原点の文字のバグ：文字がときどき別の書体に化けて、すぐ元に戻る ---- */
  (function () {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var og = document.getElementById("origin"), h3 = og && og.querySelector(".strength-intro h3"); if (!h3) return;
    var FONTS = ['"DotGothic16"', '"Shippori Mincho"', '"Rampart One"', '"Yuji Syuku"', '"Hachi Maru Pop"', '"Dela Gothic One"'];
    var head = [], body = [], seen = {};
    // 1文字ずつ包む。幅の変わらない全角の文字だけを対象にして、行の折り返しが動かないようにする
    Array.prototype.forEach.call(og.querySelectorAll(".strength-intro h3, .strength-text p"), function (el) {
      var list = el === h3 ? head : body, nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nd;
      while ((nd = w.nextNode())) nodes.push(nd);
      nodes.forEach(function (node) {                                          // かたまり（og-ck）の中身はそのままに、文字だけを包む
        var t = node.nodeValue, frag = document.createDocumentFragment();
        for (var i = 0; i < t.length; i++) {
          var ch = t.charAt(i);
          if (ch.charCodeAt(0) >= 0x3040) { var s = document.createElement("span"); s.className = "og-fx"; s.textContent = ch; frag.appendChild(s); list.push(s); seen[ch] = 1; }
          else frag.appendChild(document.createTextNode(ch));
        }
        node.parentNode.replaceChild(frag, node);
      });
    });
    // 使う文字だけを入れた小さな書体ファイルを読み込む
    var link = document.createElement("link"); link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=DotGothic16&family=Rampart+One&family=Yuji+Syuku&family=Hachi+Maru+Pop&family=Dela+Gothic+One&display=swap&text=" + encodeURIComponent(Object.keys(seen).sort().join(""));
    document.head.appendChild(link);
    var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var flip = function (s, ms) { s.style.fontFamily = pick(FONTS) + ', "Zen Kaku Gothic New", sans-serif'; s.classList.add("is-fx"); clearTimeout(s._t); s._t = setTimeout(function () { s.style.fontFamily = ""; s.classList.remove("is-fx"); }, ms); };
    var on = false, timer = 0, count = 0;
    var tick = function () {
      if (!on) return;
      count++;
      if (count % 9 === 0) {                                                   // ときどき、見出し全体がばらばらの書体に化ける
        var n = 0, burst = setInterval(function () { head.forEach(function (s) { flip(s, 140); }); if (++n > 4) clearInterval(burst); }, 95);
      } else {
        flip(pick(head), 160 + Math.random() * 520);
        var k = 2 + Math.floor(Math.random() * 4); while (k--) flip(pick(body), 140 + Math.random() * 480);
      }
      timer = setTimeout(tick, 260 + Math.random() * 620);
    };
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { on = es[0].isIntersecting; clearTimeout(timer); if (on) tick(); }).observe(og.querySelector(".strength-intro"));
    else { on = true; tick(); }
  })();

  /* ---- パソコン：右側で、絵が上から下へゆっくり流れ続ける（2列。途切れずにくり返す）。スマホは今までどおり4枚を並べる ---- */
  (function () {
    var oc = document.getElementById("origin-content"), gal = oc && oc.querySelector(".gallery"); if (!gal || !O.artworks || !O.artworks.length) return;
    var arts = O.artworks.filter(function (a) { return a.image; }); if (arts.length < 2) return;
    var col = function (order, cls) {
      var one = order.map(function (k) { return '<button type="button" class="og-mi" data-k="' + k + '" aria-label="絵を大きく見る"><img src="' + esc(arts[k].image) + '" alt="' + esc(arts[k].title || "牛山 門の絵") + '" loading="eager" decoding="async"></button>'; }).join("");
      return '<div class="og-col ' + cls + '"><div class="og-track">' + one + one + '</div></div>';   // 同じ並びを2回入れて、つなぎ目なく回す
    };
    var idx = arts.map(function (_, i) { return i; }), half = Math.ceil(idx.length / 2);
    var m = document.createElement("div"); m.className = "og-marquee"; m.setAttribute("aria-label", "絵の一覧");
    m.innerHTML = col(idx, "c1") + col(idx.slice(half).concat(idx.slice(0, half)), "c2");
    oc.appendChild(m);
    m.addEventListener("click", function (e) {                                 // 押したら、元の絵と同じ「大きく見る」を開く
      var b = e.target.closest(".og-mi"); if (!b) return;
      var f = gal.querySelectorAll("figure")[+b.getAttribute("data-k")]; if (f) f.click();
    });
  })();

  /* ---- パソコンの横並び：右の絵（2×2）の高さが、左の文章の高さとぴったり同じになるように絵の幅を決める ---- */
  (function () {
    var og = document.getElementById("origin"), intro = og && og.querySelector(".strength-intro"), gal = og && og.querySelector(".gallery"); if (!intro || !gal) return;
    var fit = function () {
      if (!window.matchMedia("(min-width: 901px)").matches) { gal.style.removeProperty("--og-gw"); return; }
      // 文章の列の幅は CSS で固定してあるので、文章の高さは絵の幅に左右されない。1回の計算で決まる
      var h = intro.getBoundingClientRect().height, gap = 14, box = intro.parentNode.getBoundingClientRect().width, cg = parseFloat(getComputedStyle(intro.parentNode).columnGap) || 40;
      var want = Math.round(((h - gap) / 2) * .8 * 2 + gap), room = Math.floor(box - intro.getBoundingClientRect().width - cg);
      gal.style.setProperty("--og-gw", Math.max(260, Math.min(want, room)) + "px");
    };
    fit(); window.addEventListener("resize", fit); window.addEventListener("load", fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    setTimeout(fit, 600);
  })();

  /* ---- 絵に触ると反応する：カーソルに合わせて傾く・浮く。クリックで大きく見る ---- */
  (function () {
    var figs = document.querySelectorAll("#origin .gallery figure");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 大きく見るための重ね画面
    var box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = '<button type="button" aria-label="閉じる"></button><img alt="">';
    document.body.appendChild(box);
    var big = box.querySelector("img");
    function close() { box.classList.remove("open"); document.body.style.overflow = ""; }
    box.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

    Array.prototype.forEach.call(figs, function (f) {
      var img = f.querySelector("img"), inner = img || f.querySelector(".ph");
      var shine = document.createElement("span");
      shine.className = "shine";
      f.appendChild(shine);
      if (img) {
        f.classList.add("zoomable");
        f.tabIndex = 0;
        f.setAttribute("role", "button");
        f.setAttribute("aria-label", "絵を大きく見る");
        var open = function () { big.src = img.currentSrc || img.src; big.alt = img.alt; box.classList.add("open"); document.body.style.overflow = "hidden"; };
        f.addEventListener("click", open);
        f.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      }
      if (reduce) return;
      f.addEventListener("pointermove", function (e) {
        if (e.pointerType && e.pointerType !== "mouse") return;   // 指でのスクロール中は傾けない
        var r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        f.classList.add("tilting");
        f.style.transform = "perspective(900px) rotateX(" + (-y * 9).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-6px) scale(1.02)";
        if (inner) inner.style.transform = "scale(1.09) translate(" + (-x * 3.2).toFixed(2) + "%," + (-y * 3.2).toFixed(2) + "%)";
        shine.style.background = "radial-gradient(circle at " + ((x + 0.5) * 100).toFixed(1) + "% " + ((y + 0.5) * 100).toFixed(1) + "%, rgba(255,255,255,.34), rgba(255,255,255,0) 55%)";
      });
      f.addEventListener("pointerleave", function () {
        f.classList.remove("tilting");
        f.style.transform = "";
        if (inner) inner.style.transform = "";
      });
    });
  })();

  /* ---- Profile ---- */
  var P = S.profile;
  var links = (P.links || []).map(function (l) {
    return '<a class="more" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + '<i></i></a>';
  }).join("");
  // 上：大きな「Profile」の文字が、右の大きな写真に重なる。下：名前・一文と経歴
  var pfSec = $("profile"), pfHead = pfSec.querySelector(".section-head"), pfHero = document.createElement("div");
  pfHero.className = "pf-hero";
  pfSec.insertBefore(pfHero, pfHead);
  pfHero.appendChild(pfHead);
  if (P.image) {
    var pfPhoto = document.createElement("div");
    pfPhoto.className = "pf-photo";
    pfPhoto.innerHTML = '<img src="' + esc(P.image) + '" alt="' + esc(P.name) + '" style="object-position:' + esc(P.imagePos || "50% 30%") + '">';
    pfHero.appendChild(pfPhoto);
  }
  // スクロールに合わせて動かす：写真は右から幕が開くように現れ、中の写真はゆっくり流れる。英字は左からすべり込む
  (function () {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var en = pfHead.querySelector(".en"), ja = pfHead.querySelector(".ja"), ph = pfHero.querySelector(".pf-photo"), img = ph && ph.querySelector("img"), tick = false;
    var cl = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, ease = function (t) { return 1 - Math.pow(1 - t, 3); };
    pfHero.classList.add("pf-anim");
    var upd = function () {
      tick = false;
      var r = pfHero.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -80 || r.top > vh + 80) return;
      var p = cl((vh - r.top) / (vh + r.height));            // 0：下から入ってくる → 1：上へ抜ける
      var open = ease(cl((p - .06) / .34)), word = ease(cl((p - .1) / .34));
      if (ph) ph.style.clipPath = "inset(0 0 0 " + ((1 - open) * 100).toFixed(2) + "%)";
      if (img) img.style.transform = "translate3d(0," + ((p - .5) * -9).toFixed(2) + "%,0) scale(" + (1.22 - open * .1).toFixed(3) + ")";
      if (en) { en.style.transform = "translate3d(" + ((1 - word) * -90).toFixed(1) + "px,0,0)"; en.style.opacity = word.toFixed(3); }
      pfHead.style.setProperty("--pfx", ((1 - word) * -90).toFixed(1) + "px"); pfHead.style.setProperty("--pfo", word.toFixed(3));   // 丸も文字と一緒に動かす
      if (ja) { ja.style.transform = "translate3d(0," + ((1 - word) * 24).toFixed(1) + "px,0)"; ja.style.opacity = ease(cl((p - .18) / .3)).toFixed(3); }
    };
    var req = function () { if (!tick) { tick = true; requestAnimationFrame(upd); } };
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    upd();
  })();
  $("profile-body").classList.add("pf-body");
  $("profile-body").innerHTML =
    '<div class="pf-name">' +
      '<h3>' + esc(P.name) + (P.nameEn ? '<span class="en">' + esc(P.nameEn) + '</span>' : "") + '</h3>' +
      (P.affiliation ? '<p class="affiliation">' + esc(P.affiliation) + '</p>' : "") +
      (P.lead ? '<p class="profile-lead">' + esc(P.lead) + '</p>' : "") +
    '</div>' +
    '<div class="profile-main">' +
      rowsHTML(P.facts) +
      (P.note ? '<p class="profile-note">' + esc(P.note) + '</p>' : "") +
      (links ? '<div class="profile-links">' + links + '</div>' : "") +
    '</div>';
  $("footer-text").textContent = "© " + new Date().getFullYear() + " " + P.name;

  /* ---- スクロールでふわっと表示 ---- */
  // 見出しの左端を、下の英字や本文の左端とそろえる。
  // 文字ごとに左の余白がちがう（「目」は広く、「ス」は狭い）ので、行ごとに先頭の文字の余白を測って、その分だけ左に寄せる
  var alignHeads = function () {
    var cx = document.createElement("canvas").getContext("2d");
    Array.prototype.forEach.call(document.querySelectorAll(".bl-head h3"), function (h3) {
      var cs = getComputedStyle(h3), fs = parseFloat(cs.fontSize), lines = h3.querySelectorAll("span");
      cx.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
      h3.style.marginLeft = "0";
      Array.prototype.forEach.call(lines.length ? lines : [h3], function (ln) {
        var ch = (ln.textContent || "").charAt(0); if (!ch) return;
        var gap = -cx.measureText(ch).actualBoundingBoxLeft;            // 先頭の文字の、左の余白
        ln.style.display = "block"; ln.style.marginLeft = (-gap / fs).toFixed(4) + "em";
      });
    });
    // 原点：とても大きな見出しは、文字の左の余白のぶんだけ内側に見える。下の文章の左端と目でそろうように寄せる
    var oh = document.querySelector("#origin .strength-intro h3"), op = document.querySelector("#origin .strength-text p");
    if (oh && op) {
      var bearing = function (el) { var c = getComputedStyle(el); cx.font = c.fontWeight + " " + c.fontSize + " " + c.fontFamily; return -cx.measureText((el.textContent || "").charAt(0)).actualBoundingBoxLeft; };
      oh.style.marginLeft = (-(bearing(oh) - bearing(op))).toFixed(2) + "px";
    }
  };
  alignHeads();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignHeads);
  window.addEventListener("resize", alignHeads);

  // 動きの付いていなかった文字（各見出し・本文・名前など）にも、同じ「下からふわっと出る」動きを付ける
  var targets = document.querySelectorAll(".reveal, .section-head, .steps li, .rows > div, .bl-head h3, .bl-head .en, .bl-text p, #origin .strength-intro h3, #origin .strength-text p, .pf-name h3, .pf-name p, .showcase-caption");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    targets.forEach(function (t) { t.classList.add("pre"); io.observe(t); });
  }
  // 背景：カーソル（指）の通ったところに、細い線の図形がうっすら現れて消える
  (function () {
    var cv = document.createElement("canvas");
    cv.className = "bg-trace"; cv.setAttribute("aria-hidden", "true");
    document.body.insertBefore(cv, document.body.firstChild);
    var ctx = cv.getContext("2d"), G = 68, R = 96, LIFE = 1700, pts = [], running = false, W = 0, H = 0, dirty = null;
    var mask = document.createElement("canvas"), mx = mask.getContext("2d");     // なぞった跡（光の当たっている範囲）
    var resize = function () {
      var d = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      mask.width = Math.ceil(W / 2); mask.height = Math.ceil(H / 2); mx.setTransform(.5, 0, 0, .5, 0, 0);
    };
    var hash = function (x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
    // マス (c.x, c.y) の図形を描く。位置は画面基準（ox, oy は描き先のずれ）
    var motif = function (ctx, c, ox, oy) {
      var x = c.x * G - ox, y = c.y * G - oy, h = hash(c.x, c.y), e = G * 0.28, r = G / 2;
      ctx.beginPath();
      if (h < 0.34) {                 // 円
        ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
      } else if (h < 0.68) {          // 四隅からの弧（星のような形）
        ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI / 2);
        ctx.moveTo(x + G, y + r); ctx.arc(x + G, y, r, Math.PI / 2, Math.PI);
        ctx.moveTo(x + r, y + G); ctx.arc(x + G, y + G, r, Math.PI, Math.PI * 1.5);
        ctx.moveTo(x, y + r); ctx.arc(x, y + G, r, Math.PI * 1.5, Math.PI * 2);
      } else {                        // 円と、中心を通る十字
        ctx.arc(x + r, y + r, r, 0, Math.PI * 2);
        ctx.moveTo(x + r, y - e); ctx.lineTo(x + r, y + G + e);
        ctx.moveTo(x - e, y + r); ctx.lineTo(x + G + e, y + r);
      }
      // マスの枠線。端を少しはみ出させて、製図の下書きのように見せる
      ctx.moveTo(x - e, y); ctx.lineTo(x + G + e, y);
      ctx.moveTo(x, y - e); ctx.lineTo(x, y + G + e);
      if (h > 0.5) { ctx.moveTo(x - e, y + G); ctx.lineTo(x + G + e, y + G); ctx.moveTo(x + G, y - e); ctx.lineTo(x + G, y + G + e); }
      ctx.stroke();
    };
    // 図形そのものはページ全体に隠れていて、なぞった跡のまわりだけが浮かび上がる
    var loop = function (now) {
      var sx = 0, sy = 0, seen = {}, i, p, life;
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      ctx.globalCompositeOperation = "source-over";
      // 軽くするため、画面全体ではなく「なぞった跡のまわり」だけを消して描き直す（見た目は同じ）
      if (dirty) { ctx.clearRect(dirty[0], dirty[1], dirty[2], dirty[3]); mx.clearRect(dirty[0], dirty[1], dirty[2], dirty[3]); dirty = null; }
      if (!pts.length) { running = false; return; }
      var PAD = R + G * 1.4, bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
      for (i = 0; i < pts.length; i++) { p = pts[i]; if (p.x - PAD < bx0) bx0 = p.x - PAD; if (p.y - PAD < by0) by0 = p.y - PAD; if (p.x + PAD > bx1) bx1 = p.x + PAD; if (p.y + PAD > by1) by1 = p.y + PAD; }
      bx0 = Math.max(0, Math.floor(bx0 / 2) * 2); by0 = Math.max(0, Math.floor(by0 / 2) * 2); bx1 = Math.min(W, Math.ceil(bx1 / 2) * 2); by1 = Math.min(H, Math.ceil(by1 / 2) * 2);
      if (bx1 <= bx0 || by1 <= by0) { requestAnimationFrame(loop); return; }
      dirty = [bx0, by0, bx1 - bx0, by1 - by0];
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(23,23,28,.7)";
      for (i = 0; i < pts.length; i++) {
        p = pts[i]; life = (now - p.t) / LIFE;
        var x = p.x - sx, y = p.y - sy;
        if (y < -R || y > H + R) continue;
        var al = Math.min(1, (now - p.t) / 320) * (1 - life) * (1 - life) * .5;      // ふわっと出て、ゆっくり消える
        var g = mx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, "rgba(0,0,0," + al.toFixed(3) + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
        mx.fillStyle = g; mx.fillRect(x - R, y - R, R * 2, R * 2);
        for (var cx = Math.floor((p.x - R) / G); cx <= Math.floor((p.x + R) / G); cx++)
          for (var cy = Math.floor((p.y - R) / G); cy <= Math.floor((p.y + R) / G); cy++) {
            var k = cx + "," + cy;
            if (!seen[k]) { seen[k] = 1; motif(ctx, { x: cx, y: cy }, 0, 0); }
          }
      }
      // 線を虹色に染める（色はゆっくり流れる）
      var rb = ctx.createLinearGradient(-sx % 1200 - 1200, 0, -sx % 1200 + W + 1200, H * .6), off = now / 9000;
      for (i = 0; i <= 12; i++) rb.addColorStop(i / 12, "hsl(" + Math.round(((i / 12 * 3 + off) % 1) * 360) + ",92%,56%)");
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = rb; ctx.fillRect(dirty[0], dirty[1], dirty[2], dirty[3]);
      ctx.globalCompositeOperation = "destination-in";
      ctx.save(); ctx.beginPath(); ctx.rect(dirty[0], dirty[1], dirty[2], dirty[3]); ctx.clip();
      ctx.drawImage(mask, dirty[0] / 2, dirty[1] / 2, dirty[2] / 2, dirty[3] / 2, dirty[0], dirty[1], dirty[2], dirty[3]);
      ctx.restore();
      requestAnimationFrame(loop);
    };
    var at = function (px, py) {
      var x = px, y = py, l = pts[pts.length - 1];
      if (l && Math.abs(l.x - x) + Math.abs(l.y - y) < 18) return;
      pts.push({ x: x, y: y, t: performance.now() });
      if (pts.length > 160) pts.shift();
      if (!running) { running = true; requestAnimationFrame(loop); }
    };
    // 最初の画面の格子も、同じ図形で最初から薄く描いておく（なぞると、その上に虹色が重なる）
    var base = document.createElement("canvas"), bx = base.getContext("2d"), gridEl = $("intro-grid"), sticky = document.querySelector(".hero-sticky");
    var drawBase = function () {
      if (!gridEl || !sticky) return;
      var d = Math.min(window.devicePixelRatio || 1, 2), w = gridEl.clientWidth, h = gridEl.clientHeight;
      var ox = sticky.getBoundingClientRect().left, oy = parseFloat(getComputedStyle(sticky).top) || 0;   // 画面に固定されているときの左上の位置
      base.width = w * d; base.height = h * d; bx.setTransform(d, 0, 0, d, 0, 0);
      bx.lineWidth = 1; bx.strokeStyle = "rgba(23,23,28,.09)";
      for (var cx = Math.floor(ox / G) - 1; cx <= Math.floor((ox + w) / G) + 1; cx++)
        for (var cy = Math.floor(oy / G) - 1; cy <= Math.floor((oy + h) / G) + 1; cy++) motif(bx, { x: cx, y: cy }, ox, oy);
    };
    if (gridEl) { base.className = "intro-base"; gridEl.classList.add("has-motif"); gridEl.appendChild(base); }
    resize(); drawBase();
    window.addEventListener("resize", function () { resize(); drawBase(); });
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.addEventListener("pointermove", function (e) { at(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener("touchmove", function (e) { var t = e.touches[0]; if (t) at(t.clientX, t.clientY); }, { passive: true });
    window.addEventListener("touchstart", function (e) { var t = e.touches[0]; if (t) at(t.clientX, t.clientY); }, { passive: true });
  })();
  // 原点の背景：マス目の上で、四角・丸・棒などの部品がちらついて入れ替わる（最初の画面の、文字になる途中と同じ部品）
  (function () {
    var og = $("origin"); if (!og) return;
    var cv = document.createElement("canvas"); cv.className = "og-glitch"; cv.setAttribute("aria-hidden", "true");
    og.insertBefore(cv, og.firstChild);
    var ctx = cv.getContext("2d"), W = 0, H = 0, d = 1, u = 44, keep = [], visible = false, last = 0;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var COL = ["#4a3df0", "#eef25f", "#e2575c", "#bdf0e2", "#b9f3a6", "#4a3df0", "#ff8a3c"], GREY = "#6b6f79", INK2 = "#17171c";
    var hash = function (a, b, c) { var n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return n - Math.floor(n); };
    var resize = function () {
      d = Math.min(window.devicePixelRatio || 1, 1.5); W = og.clientWidth;
      // パソコン：グレーの箱の下を、図形のいちばん下の段のすぐ下で切る（半端に余る高さを、下の余白から引く）
      og.style.removeProperty("--ogb");
      if (W > 900) {
        var u0 = Math.max(30, Math.min(52, W / 26)), rem = og.clientHeight % u0, pb = parseFloat(getComputedStyle(og).paddingBottom) || 0;
        if (rem > 1 && pb - rem > 0) og.style.setProperty("--ogb", (pb - rem) + "px");
      }
      H = og.clientHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      u = Math.max(30, Math.min(52, W / 26));
      // 文字や絵のある場所は避ける（読みやすさを守る）
      var r0 = og.getBoundingClientRect(); keep = [];
      Array.prototype.forEach.call(og.querySelectorAll(".section-head, .strength-intro h3, .strength-text p, .gallery figure"), function (el) {
        var r = el.getBoundingClientRect(), pad = u * (el.matches(".strength-intro h3") ? .15 : .6);   // 見出しのすぐ上にも1段ぶん図形が出せるよう、見出しのまわりだけ空きを小さくする
        // 見出し（「Origin」と「原点は、絵。」）の行は、横いっぱいに部品を出さない。文字の横に図形が並ぶと読みづらいため
        var row = el.matches(".section-head, .strength-intro h3, .strength-text p, .gallery figure");   // 流れる絵（.og-marquee）は、その場所だけ図形を出さない   // 絵の左右にも図形を出さない
        keep.push([row ? -u : r.left - r0.left - pad, r.top - r0.top - pad, row ? W + u : r.right - r0.left + pad, r.bottom - r0.top + pad]);
      });
    };
    var blocked = function (x, y) {
      for (var i = 0; i < keep.length; i++) { var k = keep[i]; if (x + u > k[0] && x < k[2] && y + u > k[1] && y < k[3]) return true; }
      return false;
    };
    var lastY = window.scrollY, vel = 0, inten = 0.15, tacc = 0, prevNow = 0;
    // 図形をひとつ描く。乱れが強いときは、赤と水色に少しずれた像を先に重ねる（色ずれ）
    function shape(kind, x, y, w, h, col, split) {
      var pass = split > 0 ? [[-split, "#ff3b6b", .55], [split, "#3be0ff", .55], [0, col, 1]] : [[0, col, 1]], a0 = ctx.globalAlpha;
      for (var i = 0; i < pass.length; i++) {
        var ox = pass[i][0]; ctx.globalAlpha = a0 * pass[i][2];
        if (kind === 0) { ctx.fillStyle = pass[i][1]; ctx.fillRect(x + ox, y, w, h); }
        else if (kind === 1) { ctx.fillStyle = pass[i][1]; ctx.beginPath(); ctx.arc(x + ox + w / 2, y + h / 2, w / 2, 0, 6.2832); ctx.fill(); }
        else { ctx.strokeStyle = pass[i][1]; ctx.lineWidth = u * .36; ctx.beginPath(); if (kind === 2) { ctx.moveTo(x + ox, y); ctx.lineTo(x + ox + w, y + h); } else { ctx.moveTo(x + ox + w, y); ctx.lineTo(x + ox, y + h); } ctx.stroke(); }
      }
      ctx.globalAlpha = a0;
    }
    function draw(now) {
      var r = og.getBoundingClientRect(), vh = window.innerHeight;
      // 激しさ：セクションを下へ進むほど強くなり、スクロールしている最中はさらに強まる
      var prog = Math.max(0, Math.min(1, (vh * .6 - r.top) / Math.max(1, r.height - vh * .5)));
      var dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
      vel = vel * .78 + Math.min(1, dy / 28) * .22;
      var target = Math.min(.7, .12 + prog * .52 + vel * .3); inten += (target - inten) * .25;
      var I = inten, dt = prevNow ? Math.min(.2, (now - prevNow) / 1000) : 0; prevNow = now;
      tacc += dt * (1 + I * 2.2 + vel * 2.2);                                  // 時間の進みも速くなる
      var t = tacc;
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
      var y0 = Math.max(0, Math.floor((-r.top - u) / u)), y1 = Math.min(W > 900 ? Math.floor((H + 1) / u) : Math.ceil(H / u), Math.ceil((vh - r.top + u) / u)), cols = Math.ceil(W / u);
      var split = I > .35 ? u * .1 * (I - .35) / .65 * (1 + vel) : 0;
      for (var cy = y0; cy < y1; cy++) for (var cx = 0; cx < cols; cx++) {
        var x = cx * u, y = cy * u;
        if (blocked(x, y)) continue;
        var zone = hash(cx >> 2, cy >> 2, Math.floor(t / 1.1 + hash(cx >> 2, cy >> 2, 5) * 3)), busy = zone > .7 - .5 * I;
        var sp = .16 + hash(cx, cy, 9) * .5, step = Math.floor(t / sp), h = hash(cx + 1, cy + 1, step), h2 = hash(cx + 7, cy + 3, step + 11);
        var lim = busy ? .3 + .42 * I : .03 + .2 * I;
        if (W <= 900 && H - y < u * 5.5) lim = Math.min(.9, lim + .36);          // スマホ：絵の下の帯は図形を多めに出す
        if (W > 900 && H - y < u * 3.7) lim = Math.min(.9, lim + (H - y < u * 1.6 ? .5 : .3));   // パソコン：文章の下の帯も図形を多めに。いちばん下の段は特に埋める
        if (h > lim) continue;
        var k = h / lim, big = h2 > 1 - .1 * I ? 2 : 1; if (big > 1 && (blocked(x + u, y) || blocked(x, y + u) || blocked(x + u, y + u) || blocked(x + u * 2, y) || blocked(x + u * 2, y + u))) big = 1; var w = u * big;         // ときどき2マスぶんの大きな部品
        ctx.globalAlpha = (busy ? .9 : .55) + .1 * I;
        if (k < .3) shape(0, x, y, w, w, h2 > .8 ? INK2 : GREY, split);
        else if (k < .56) shape(1, x - (h2 > .85 ? u * .3 : 0), y - (h2 > .85 ? u * .3 : 0), w * (h2 > .85 ? 1.6 : 1), w * (h2 > .85 ? 1.6 : 1), COL[Math.floor(h2 * COL.length)], split * .6);
        else if (k < .72) { var c2 = h2 > .5 ? GREY : COL[Math.floor(h2 * 2 * COL.length) % COL.length]; if (h2 > .25 && h2 < .75) shape(0, x, y + u * .3, w, u * .4, c2, split); else shape(0, x + u * .3, y, u * .4, w, c2, split); }
        else if (k < .84) shape(h2 > .5 ? 2 : 3, x, y, w, w, h2 > .5 ? COL[2] : GREY, split);
        else if (k < .94) shape(0, x, y, w, w, COL[Math.floor(h2 * COL.length)], split);
        else { shape(1, x, y, w, w, GREY, split * .6); ctx.fillStyle = COL[Math.floor(h2 * COL.length)]; ctx.beginPath(); ctx.arc(x, y, u * .17, 0, 6.2832); ctx.fill(); }
      }
      // 横に走る色の帯：激しくなるほど本数が増え、太さもばらつく
      var gs = Math.floor(t / .22), nLine = 1 + Math.floor(I * 7);
      for (var n = 0; n < nLine; n++) {
        if (hash(gs, n, 1) < .55 - .35 * I) continue;
        var gy = (y0 + hash(gs, n, 2) * (y1 - y0)) * u, gx = hash(gs, n, 3) * W * .8, gw = (2 + hash(gs, n, 4) * (6 + 14 * I)) * u, gh = u * (.08 + hash(gs, n, 6) * .22 * (1 + I));
        var hit = false;                                                  // 文字や絵にかかる帯は出さない
        for (var q = 0; q < keep.length; q++) { var kk = keep[q]; if (gx + gw > kk[0] && gx < kk[2] && gy + gh > kk[1] && gy < kk[3]) { hit = true; break; } }
        if (hit) continue;
        ctx.globalAlpha = .55 + .35 * I; ctx.fillStyle = hash(gs, n, 5) > .7 ? INK2 : COL[Math.floor(hash(gs, n, 7) * COL.length)]; ctx.fillRect(gx, gy, gw, gh);
      }
      // 画面のずれ：描いた絵の一部を横に切ってずらす（強いときだけ）
      if (I > .45) {
        var ts = Math.floor(t / .16), nTear = Math.floor((I - .45) * 7 + vel * 4);
        ctx.globalAlpha = 1;
        for (var m = 0; m < nTear; m++) {
          if (hash(ts, m, 21) < .45) continue;
          var sy = (y0 * u) + hash(ts, m, 22) * (y1 - y0) * u, sh = u * (.3 + hash(ts, m, 23) * 1.6), dx = (hash(ts, m, 24) - .5) * u * 3 * I;
          try { ctx.drawImage(cv, 0, Math.round(sy * d), cv.width, Math.round(sh * d), dx, sy, W, sh); } catch (e) {}
        }
      }
      ctx.globalAlpha = 1;
    }
    function loop(now) {
      if (visible && now - last > 70 - 38 * inten) { last = now; draw(now); }       // 少し間引いて、かくかくした動きにする（激しいときは細かく）
      requestAnimationFrame(loop);
    }
    // 文字にも少しだけ乱れを入れる：見出しはときどき色がずれて横に切れ、本文は一瞬だけ色ずれする（読めなくならない程度）
    (function () {
      if (reduce) return;
      var heads = og.querySelectorAll(".section-head .en, .strength-intro h3"), paras = og.querySelectorAll(".strength-text p");
      Array.prototype.forEach.call(heads, function (el) { el.classList.add("og-gl"); el.setAttribute("data-text", el.textContent); });
      var fire = function () {
        var wait = 900 + Math.random() * 2200;
        if (visible) {
          var pool = Math.random() < .55 ? heads : paras, el = pool[Math.floor(Math.random() * pool.length)];
          if (el) {
            el.style.setProperty("--gx", ((Math.random() - .5) * 10).toFixed(1) + "px");
            el.style.setProperty("--gy", (10 + Math.random() * 60).toFixed(0) + "%");
            el.classList.add("gl-on");
            setTimeout(function () { el.classList.remove("gl-on"); }, 140 + Math.random() * 200);
          }
        }
        setTimeout(fire, wait);
      };
      setTimeout(fire, 1200);
    })();
    resize(); draw(0);
    window.addEventListener("resize", function () { resize(); draw(performance.now()); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { resize(); });
    window.addEventListener("load", function () { resize(); });
    setTimeout(resize, 1500);
    if (reduce) return;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) resize(); }).observe(og); else visible = true;
    requestAnimationFrame(loop);
  })();
})();
