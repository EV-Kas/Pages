/* Движок сайта «.NET по шагам», версия 5.
   Точка входа: home.html в корне. Разделы, темы и страницы берутся из window.SITE (assets/pages.js).
   Страница: <раздел>/<тема>/<slug>/index.html (одинаковая оболочка) + page.js рядом, который задаёт window.PAGE:
     { slug, title, sub, size:[w,h], css, scene(s), onStep(stage,n), steps:[...] }
   Сцена описывается помощником Scene (см. ниже), а не координатами стрелок вручную.
   Без сборки: React 18 + MUI 5 через UMD, код через React.createElement. */
(function () {
  "use strict";
  var PAGE = window.PAGE || null;
  var SITE = window.SITE || { title: "", sub: "", sections: [], pages: [] };
  /* Корень сайта вычисляется по адресу самого движка, поэтому глубина папки страницы не важна. */
  var SELF = document.currentScript ? document.currentScript.src : "";
  var ROOT = SELF ? SELF.replace(/assets\/engine\.js.*$/, "") : (PAGE ? "../../../" : "./");
  var fb = document.getElementById("fallback");
  function say(t) { if (fb) { fb.textContent = t; } }
  /* Скрытые страницы (hidden в plan.json): файлы на месте и открываются по прямой ссылке, но их нет в дереве, поиске, списках и тренировке. */
  SITE.all = SITE.pages; SITE.pages = SITE.all.filter(function (p) { return !p.hidden; });
  (function () {
    var live = {}; SITE.pages.forEach(function (p) { live[p.sec + "/" + p.topic] = 1; });
    SITE.sections = SITE.sections.map(function (sec) {
      var c = {}, k; for (k in sec) { c[k] = sec[k]; }
      c.topics = sec.topics.filter(function (t) { return live[sec.id + "/" + t.id]; });
      return c;
    }).filter(function (sec) { return sec.topics.length || !SITE.all.some(function (p) { return p.sec === sec.id; }); });
  })();
  function pageBySlug(slug) {
    for (var i = 0; i < SITE.all.length; i++) { if (SITE.all[i].slug === slug) { return SITE.all[i]; } }
    return null;
  }
  function pageHref(p) { return ROOT + p.path + "/index.html"; }
  var HOME = ROOT + "home.html";
  function secOf(p) { for (var i = 0; i < SITE.sections.length; i++) { if (SITE.sections[i].id === p.sec) { return SITE.sections[i]; } } return null; }
  function topicOf(p) { var s = secOf(p); if (!s) { return null; } for (var i = 0; i < s.topics.length; i++) { if (s.topics[i].id === p.topic) { return s.topics[i]; } } return null; }
  function topicPages(secId, topicId) { return SITE.pages.filter(function (p) { return p.sec === secId && p.topic === topicId; }); }

  /* ───────────── Scene: описание сцены без ручного счёта координат стрелок ─────────────
     s.box(id, x, y, w, h, {kind, label, sub, labelAt, steps, cls, delay, rx, stroke, rectCls})
     s.frame(id, x, y, w, h, {title, titleAt, ...})      контейнер с заголовком
     s.text(x, y, "строка" | ["строки"], {size, bold, tone, anchor, steps, cls, mono, delay})
     s.link(a, b, {tone, flow, dashed, steps, cls, aSide, bSide, aAt, bAt, pad, head})   a, b: id блока или [x, y]
     s.group({steps, cls, delay}, function () { ... })   общий шаг для нескольких элементов
     s.raw("<svg-разметка>")
     kind: ink (обводка), core (главная сущность), line (второстепенное), soft (контейнер), ok (результат), err (сбой)
     tone: mute, onc, err, ok */
  function Scene(w, h, label) {
    var out = [[]], boxes = {};
    var KIND = {
      ink: { fill: "var(--sheet)", stroke: "var(--ink)", sw: 1.8 },
      core: { fill: "var(--core)", stroke: "none", sw: 0, tone: "onc" },
      line: { fill: "var(--sheet)", stroke: "var(--line)", sw: 1.4 },
      soft: { fill: "var(--line)", fo: 0.07, stroke: "var(--line)", sw: 1 },
      ok: { fill: "var(--fresh)", fo: 0.06, stroke: "var(--fresh)", sw: 1.6, dash: "6 4" },
      err: { fill: "var(--sheet)", stroke: "var(--strong)", sw: 1.8 }
    };
    var TONE = { ink: "var(--ink)", err: "var(--strong)", ok: "var(--fresh)", line: "var(--line)", core: "var(--core)" };
    function push(str) { out[out.length - 1].push(str); }
    function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    function common(o) {
      var a = "";
      if (o.id) { a += ' id="' + o.id + '"'; }
      if (o.steps) { a += ' data-steps="' + o.steps + '"'; }
      if (o.cls) { a += ' class="' + o.cls + '"'; }
      if (o.delay) { a += ' style="transition-delay:' + o.delay + 's"'; }
      return a;
    }
    var api = {};
    api.raw = function (str) { push(str); return api; };
    api.group = function (o, fn) {
      out.push([]);
      fn();
      var inner = out.pop().join("");
      push("<g" + common(o || {}) + ">" + inner + "</g>");
      return api;
    };
    api.text = function (x, y, t, o) {
      o = o || {};
      var lines = Array.isArray(t) ? t : [t];
      var cls = [o.tone || "", o.mono ? "mono" : "", o.cls || ""].join(" ").trim();
      var lh = o.lh || 18;
      lines.forEach(function (line, i) {
        push('<text x="' + x + '" y="' + (y + i * lh) + '" font-size="' + (o.size || 14) + '"' +
          (o.bold ? ' font-weight="700"' : (o.medium ? ' font-weight="500"' : "")) +
          (o.anchor ? ' text-anchor="' + o.anchor + '"' : "") +
          (cls ? ' class="' + cls + '"' : "") +
          (o.id && i === 0 ? ' id="' + o.id + '"' : "") +
          (o.steps ? ' data-steps="' + o.steps + '"' : "") +
          (o.delay ? ' style="transition-delay:' + o.delay + 's"' : "") +
          ">" + esc(line) + "</text>");
      });
      return api;
    };
    api.box = function (id, x, y, bw, bh, o) {
      o = o || {};
      var k = KIND[o.kind || "ink"];
      if (id) { boxes[id] = { x: x, y: y, w: bw, h: bh }; }
      var rect = '<rect' + (o.rectId ? ' id="' + o.rectId + '"' : "") + (o.rectCls ? ' class="' + o.rectCls + '"' : "") +
        ' x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="' + (o.rx === undefined ? 8 : o.rx) + '"' +
        ' fill="' + k.fill + '"' + (k.fo ? ' fill-opacity="' + k.fo + '"' : "") +
        ' stroke="' + (o.stroke ? TONE[o.stroke] : k.stroke) + '" stroke-width="' + (o.sw || (o.stroke ? 2.6 : k.sw)) + '"' +
        (k.dash ? ' stroke-dasharray="' + k.dash + '"' : "") + "/>";
      api.group({ steps: o.steps, cls: o.cls, delay: o.delay }, function () {
        push(rect);
        var cx = x + bw / 2, tone = k.tone || "";
        if (o.title) {
          if (o.titleAt === "left") { api.text(x + 16, y + 26, o.title, { size: 15, bold: true }); }
          else { api.text(cx, y + 24, o.title, { size: 15, bold: true, anchor: "middle" }); }
        }
        if (o.label) {
          var size = o.size || 15;
          var ly = o.labelAt === "top" ? y + 21 : (o.sub ? y + bh / 2 - 3 : y + bh / 2 + size * 0.35);
          api.text(cx, ly, o.label, { size: size, bold: o.bold !== false, anchor: "middle", tone: tone });
          if (o.sub) { api.text(cx, ly + 18, o.sub, { size: 14, anchor: "middle", tone: tone || "mute" }); }
        }
      });
      return api;
    };
    api.frame = function (id, x, y, bw, bh, o) {
      o = o || {};
      if (!o.kind) { o.kind = "soft"; }
      return api.box(id, x, y, bw, bh, o);
    };
    function anchor(a, other, side, at, pad) {
      if (Array.isArray(a)) { return a; }
      var r = boxes[a];
      if (!r) { throw new Error("Scene.link: нет блока " + a); }
      var oc = Array.isArray(other) ? other : [boxes[other].x + boxes[other].w / 2, boxes[other].y + boxes[other].h / 2];
      var cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      if (!side) {
        side = Math.abs(oc[1] - cy) >= Math.abs(oc[0] - cx) ? (oc[1] < cy ? "top" : "bottom") : (oc[0] < cx ? "left" : "right");
      }
      if (at === undefined) { at = 0.5; }
      if (side === "top") { return [r.x + r.w * at, r.y - pad]; }
      if (side === "bottom") { return [r.x + r.w * at, r.y + r.h + pad]; }
      if (side === "left") { return [r.x - pad, r.y + r.h * at]; }
      return [r.x + r.w + pad, r.y + r.h * at];
    }
    api.link = function (a, b, o) {
      o = o || {};
      var tone = o.tone || "ink", pad = o.pad === undefined ? 3 : o.pad;
      var p = anchor(a, b, o.aSide, o.aAt, pad), q = anchor(b, a, o.bSide, o.bAt, pad);
      var cls = [o.flow ? "flow" : "", o.cls || ""].join(" ").trim();
      push('<path d="M' + p[0].toFixed(1) + " " + p[1].toFixed(1) + "L" + q[0].toFixed(1) + " " + q[1].toFixed(1) + '" fill="none" stroke="' + TONE[tone] +
        '" stroke-width="' + (o.sw || (tone === "ink" ? 1.6 : 2)) + '"' +
        (o.dashed ? ' stroke-dasharray="5 5"' : "") +
        (o.head === false ? "" : ' marker-end="url(#m-' + tone + ')"') +
        (cls ? ' class="' + cls + '"' : "") +
        (o.steps ? ' data-steps="' + o.steps + '"' : "") + "/>");
      return api;
    };
    api.done = function () {
      var defs = Object.keys(TONE).map(function (t) {
        return '<marker id="m-' + t + '" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="' + TONE[t] + '"/></marker>';
      }).join("");
      return '<svg id="stage" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + esc(label || "") + '" data-step="1"><defs>' + defs + "</defs>" + out[0].join("") + "</svg>";
    };
    return api;
  }
  window.Scene = Scene;

  /* ───────────── Библиотеки: основной источник и запасной ───────────── */
  var LIBS = [
    ["React", ["https://unpkg.com/react@18.3.1/umd/react.production.min.js",
               "https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js"]],
    ["ReactDOM", ["https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js",
                  "https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js"]],
    ["MaterialUI", ["https://unpkg.com/@mui/material@5.15.20/umd/material-ui.production.min.js",
                    "https://cdn.jsdelivr.net/npm/@mui/material@5.15.20/umd/material-ui.production.min.js"]]
  ];
  function loadLib(i) {
    if (i >= LIBS.length) { start(); return; }
    var name = LIBS[i][0], urls = LIBS[i][1].slice();
    (function next() {
      if (window[name]) { loadLib(i + 1); return; }
      var url = urls.shift();
      if (!url) { say("Не получилось загрузить библиотеку Material UI. Проверь интернет и обнови страницу."); return; }
      var s = document.createElement("script");
      s.src = url;
      s.onload = next;
      s.onerror = next;
      document.head.appendChild(s);
    })();
  }
  say("Загружаю библиотеку Material UI…");
  loadLib(0);

  function start() {
    var e = React.createElement;
    var M = MaterialUI;

    var theme = M.createTheme({
      palette: { mode: "light", primary: { main: "#1565c0" }, background: { default: "#f4f5f7", paper: "#ffffff" } }
    });
    var pal = theme.palette;
    /* Палитра сцены: primary = главная сущность, error = сбой, success = результат, серые = фон. */
    var VARS = {
      "--ink": pal.text.primary, "--mute": pal.text.secondary, "--line": "#546e7a",
      "--core": pal.primary.main, "--oncore": pal.primary.contrastText,
      "--strong": pal.error.main, "--fresh": pal.success.main, "--sheet": pal.background.paper
    };

    var PATHS = {
      back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
      fwd: "M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z",
      play: "M8 5v14l11-7z",
      pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
      replay: "M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z",
      expand: "M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z",
      menu: "M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z",
      search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
      mic: "M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
      chevL: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z",
      chevR: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"
    };
    function icon(name, size) { return e(M.SvgIcon, { fontSize: size || "medium" }, e("path", { d: PATHS[name] })); }

    function TopBar(props) {
      return e(M.AppBar, { position: "static", color: "default", elevation: 0, sx: { borderBottom: 1, borderColor: "divider", bgcolor: "background.paper" } },
        e(M.Toolbar, { variant: "dense", sx: { gap: 1 } }, props.children));
    }

    /* Ссылка на другую страницу сайта. Готовая страница кликабельна, страница из плана показана как текст с пометкой. */
    function PageLink(props) {
      var p = pageBySlug(props.slug);
      var label = props.text || (p ? p.title : props.slug);
      if (p && p.ready) { return e(M.Link, { href: pageHref(p), underline: "always" }, label); }
      return e(M.Tooltip, { title: p ? "Страница «" + p.title + "» пока в плане" : "Страницы пока нет" },
        e("span", { style: { borderBottom: "1px dotted currentColor", cursor: "help" } }, label));
    }
    /* Текст карточки: [[slug]] или [[slug|текст]] — ссылка на страницу, `код` — идентификатор. */
    function rich(t) {
      var parts = String(t).split(/(\[\[[^\]]+\]\]|`[^`]+`)/);
      return parts.map(function (part, i) {
        if (part.slice(0, 2) === "[[") {
          var body = part.slice(2, -2).split("|");
          return e(PageLink, { key: i, slug: body[0].trim(), text: body[1] });
        }
        if (part.charAt(0) === "`" && part.length > 2) {
          return e("code", { key: i, className: "eng-inline" }, part.slice(1, -1));
        }
        return part;
      });
    }
    /* Прогресс: отметки «пройдено» и «повторить» хранятся только в этом браузере (localStorage), на сервер ничего не уходит. */
    var PKEY = "dotnet-progress";
    function loadProgress() { try { return JSON.parse(localStorage.getItem(PKEY) || "{}") || {}; } catch (err) { return {}; } }
    function saveMark(slug, mark) {
      var all = loadProgress();
      if (mark) { all[slug] = mark; } else { delete all[slug]; }
      try { localStorage.setItem(PKEY, JSON.stringify(all)); } catch (err) {}
      try { window.dispatchEvent(new Event("dotnet-marks")); } catch (err) {}
      return all;
    }
    function Marks() {
      var s = React.useState(function () { return loadProgress()[PAGE.slug] || ""; }), mark = s[0], setMark = s[1];
      function set(m) { var v = mark === m ? "" : m; saveMark(PAGE.slug, v); setMark(v); }
      return e(M.Tooltip, { title: "Отметка страницы. Хранится только в этом браузере; отметки видны в дереве слева, на главной есть вкладка «Повторить»." },
        e(M.Stack, { direction: "row", sx: { gap: 0.5, flexShrink: 0, display: { xs: "none", md: "flex" } } },
          e(M.Chip, { label: "Пройдено", size: "small", clickable: true, color: mark === "done" ? "success" : "default", variant: mark === "done" ? "filled" : "outlined", onClick: function () { set("done"); } }),
          e(M.Chip, { label: "Повторить", size: "small", clickable: true, color: mark === "again" ? "primary" : "default", variant: mark === "again" ? "filled" : "outlined", onClick: function () { set("again"); } })));
    }
    /* Строка источника: [[ссылки]] на страницы сайта и номера разборов и статей — ссылками на корпус «Разборы вопросов .NET».
       Корпус — закрытый артефакт владельца: ссылка открывается только у него. */
    function srcRich(text) {
      var C = SITE.corpus, out = [];
      rich(text).forEach(function (part, i) {
        if (typeof part !== "string" || !C) { out.push(part); return; }
        part.split(/(\d+\.\d+(?:\.\d+)?)/).forEach(function (x, j) {
          if (C.ids[x]) { out.push(e(M.Link, { key: i + ":" + j, href: C.url + "#" + C.ids[x], target: "_blank", rel: "noopener", color: "inherit", title: "Открыть в «Разборах вопросов .NET»" }, x)); }
          else { out.push(x); }
        });
      });
      return out;
    }
    function PageChip(props) {
      var p = pageBySlug(props.slug);
      if (!p) { return null; }
      if (p.ready) {
        return e(M.Chip, { label: p.title, size: "small", variant: "outlined", color: "primary", component: "a", href: pageHref(p), clickable: true });
      }
      return e(M.Tooltip, { title: "Пока в плане" }, e(M.Chip, { label: p.title, size: "small", variant: "outlined", sx: { borderStyle: "dashed" } }));
    }

    /* ───────────── Каркас: шапка, дерево разделов слева, поиск ───────────── */
    function stepsWord(n) {
      var a = n % 10, b = n % 100;
      if (a === 1 && b !== 11) { return n + " шаг"; }
      if (a >= 2 && a <= 4 && (b < 12 || b > 14)) { return n + " шага"; }
      return n + " шагов";
    }
    function kindLabel(p) {
      if (p.kind === "cards") { return "карточки"; }
      if (p.kind === "sheet") { return "шпаргалка"; }
      if (p.kind === "code") { return "разбор с кодом"; }
      return p.ready && p.steps ? stepsWord(p.steps) : "схема";
    }
    function useMarks() {
      var s = React.useState(loadProgress), marks = s[0], setMarks = s[1];
      React.useEffect(function () {
        function on() { setMarks(loadProgress()); }
        window.addEventListener("dotnet-marks", on);
        return function () { window.removeEventListener("dotnet-marks", on); };
      }, []);
      return marks;
    }
    function doneIn(list, marks) { return list.filter(function (p) { return marks[p.slug] === "done"; }).length; }
    /* сколько вопросов пора повторить: считается по сохранённому расписанию, банк вопросов для этого не нужен */
    function dueCount() { var n = 0, now = Date.now(), k, all; try { all = JSON.parse(localStorage.getItem("dotnet-q") || "{}") || {}; } catch (err) { all = {}; } for (k in all) { if (all[k] && all[k].due && all[k].due <= now) { n++; } } return n; }
    function DueBadge() {
      var s = React.useState(dueCount), n = s[0], setN = s[1];
      React.useEffect(function () { function on() { setN(dueCount()); } window.addEventListener("dotnet-q", on); return function () { window.removeEventListener("dotnet-q", on); }; }, []);
      return n ? e(M.Tooltip, { title: "Пора повторить" }, e(M.Chip, { size: "small", color: "primary", label: n, sx: { height: 20, flexShrink: 0 } })) : null;
    }
    function Dot(props) {
      if (!props.mark) { return null; }
      return e(M.Tooltip, { title: props.mark === "done" ? "Пройдено" : "Повторить" },
        e(M.Box, { component: "span", sx: { width: 8, height: 8, borderRadius: "50%", flexShrink: 0, ml: 1,
          bgcolor: props.mark === "done" ? "success.main" : "primary.main" } }));
    }
    /* Дерево: раздел → тема → страница. Раскрыта ветка текущей страницы, остальное сворачивается по клику. */
    function Nav() {
      var marks = useMarks();
      var s = React.useState(function () {
        var o = {};
        if (ME) { o[ME.sec] = true; o[ME.sec + "/" + ME.topic] = true; }
        else { var h = decodeURIComponent(location.hash.slice(1)); if (h) { o[h.split("/")[0]] = true; o[h] = true; } }
        return o;
      }), open = s[0], setOpen = s[1];
      var here = React.useRef(null);
      React.useEffect(function () { if (here.current && here.current.scrollIntoView) { here.current.scrollIntoView({ block: "center" }); } }, []);
      function flip(k) { setOpen(function (o) { var n = {}, x; for (x in o) { n[x] = o[x]; } n[k] = !o[k]; return n; }); }
      function head(k, label, list, level) {
        return e(M.ListItemButton, { key: k, onClick: function () { flip(k); }, "aria-expanded": !!open[k], sx: { pl: level ? 3.5 : 1.5, pr: 1.5, py: level ? 0.5 : 0.75 } },
          e(M.SvgIcon, { fontSize: "small", sx: { mr: 0.5, color: "text.secondary", transition: "transform .2s", transform: open[k] ? "rotate(90deg)" : "none" } }, e("path", { d: PATHS.chevR })),
          e(M.ListItemText, { primary: label, primaryTypographyProps: { variant: "body2", fontWeight: level ? 400 : 500 }, sx: { my: 0 } }),
          e(M.Typography, { variant: "caption", color: "text.secondary", sx: { flexShrink: 0, ml: 1 } }, doneIn(list, marks) + "/" + list.length));
      }
      return e(M.Box, { component: "nav", id: "eng-nav", "aria-label": "Разделы сайта",
          sx: { width: 304, flexShrink: 0, borderRight: 1, borderColor: "divider", bgcolor: "background.paper", position: "sticky", top: 0, alignSelf: "flex-start", height: "100vh", overflowY: "auto" } },
        e(M.List, { dense: true, disablePadding: true, sx: { py: 1 } },
          e(M.ListItemButton, { component: "a", href: HOME, selected: !PAGE && !window.BANK, sx: { pl: 2, py: 0.75 } },
            e(M.ListItemText, { primary: "Все разделы", primaryTypographyProps: { variant: "body2", fontWeight: 500 }, sx: { my: 0 } })),
          e(M.ListItemButton, { component: "a", href: ROOT + "train.html", selected: !!window.BANK, sx: { pl: 2, py: 0.75 }, id: "eng-nav-train" },
            e(M.ListItemText, { primary: "Тренировка", primaryTypographyProps: { variant: "body2", fontWeight: 500 }, sx: { my: 0 } }),
            e(DueBadge)),
          e(M.Divider, { sx: { my: 0.5 } }),
          SITE.sections.map(function (sec) {
            var all = SITE.pages.filter(function (p) { return p.sec === sec.id; });
            return e(React.Fragment, { key: sec.id },
              head(sec.id, sec.name, all, 0),
              e(M.Collapse, { in: !!open[sec.id], unmountOnExit: true },
                sec.topics.map(function (tp) {
                  var k = sec.id + "/" + tp.id, list = topicPages(sec.id, tp.id);
                  return e(React.Fragment, { key: k },
                    head(k, tp.name, list, 1),
                    e(M.Collapse, { in: !!open[k], unmountOnExit: true },
                      list.map(function (p) {
                        var cur = !!PAGE && p.slug === PAGE.slug;
                        return e(M.ListItemButton, { key: p.slug, component: "a", href: pageHref(p), selected: cur, ref: cur ? here : null,
                            "aria-current": cur ? "page" : undefined, sx: { pl: 7, pr: 1.5, py: 0.375 } },
                          e(M.ListItemText, { primary: p.title, primaryTypographyProps: { variant: "body2", color: cur ? "primary" : "text.primary", fontWeight: cur ? 500 : 400 }, sx: { my: 0 } }),
                          e(Dot, { mark: marks[p.slug] }));
                      })));
                })));
          })));
    }
    /* ───────────── Поиск похожих тем ─────────────
       Не точное совпадение, а похожесть: слова приводятся к основе, сравниваются по началу слова и по парам букв
       (опечатки, другое окончание), русская запись английского термина переводится в латиницу («докер» → docker).
       Страница набирает очки за каждое слово запроса; редкое слово весит больше; слово в названии — больше, чем в описании. */
    var STOP = {}, ALIAS = {
      "асинк": "async", "эвейт": "await", "авейт": "await", "джит": "jit", "гц": "gc", "линк": "linq", "шарп": "c#", "сишарп": "c#", "дотнет": "net",
      "энтити": "ef", "йилд": "yield", "елд": "yield", "тред": "thread", "кэш": "cache", "кеш": "cache", "дженерик": "generic", "таск": "task",
      "апи": "api", "скл": "sql", "сиквел": "sql", "эскюэль": "sql", "джойн": "join", "хип": "heap", "стэк": "stack", "мьютекс": "mutex", "ооп": "oop",
      "солид": "solid", "рест": "rest", "хэш": "hash", "хеш": "hash", "жвт": "jwt", "грпс": "grpc", "корс": "cors", "тлс": "tls", "ди": "di",
      "боксинг": "boxing", "упаковк": "boxing", "сборщик": "gc", "мусор": "gc", "внедрен": "di", "зависимост": "di",
      "тормоз": "медлен", "лагает": "медлен", "долго": "медлен", "падает": "исключен", "упал": "исключен", "течет": "утечк", "утекает": "утечк",
      "завис": "deadlock", "виснет": "deadlock", "рейс": "race", "кондишн": "гонк", "кешир": "cache", "ретра": "retry", "повторн": "retry",
      "очеред": "queue", "брокер": "kafka", "контейнер": "docker", "авторизац": "jwt", "логин": "jwt", "структур": "struct", "класс": "class"
    };
    "и в во на с со по для не чем от к ко у о об из за до при а но или же ли бы то это этот эта что такое как какой какая какие где когда почему зачем мне меня покажи показать найди найти открой открыть расскажи рассказать объясни про тема тему темы страница страницу работает работают устроен устроена нужно нужен хочу можно итог отличается отличаются отличие разница между приложение приложении бывает такой the a an of to in is how what".split(" ").forEach(function (w) { STOP[w] = 1; });
    (function () { var k, n = {}; for (k in ALIAS) { n[k.replace(/э/g, "е")] = ALIAS[k]; } ALIAS = n; })();
    var TR = { "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ж": "zh", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "h", "ц": "c", "ч": "ch", "ш": "sh", "щ": "sch", "ы": "y", "э": "e", "ю": "yu", "я": "ya", "ь": "", "ъ": "" };
    var ENDS = ["иями", "ями", "ами", "ией", "ием", "иях", "ого", "его", "ому", "ему", "ыми", "ими", "ния", "ние", "ий", "ый", "ой", "ая", "яя", "ое", "ее", "ые", "ие", "ов", "ев", "ей", "ам", "ям", "ах", "ях", "ом", "ем", "ую", "юю", "ия", "ья", "а", "я", "ы", "и", "у", "ю", "е", "о", "ь"];
    function sNorm(s) { return String(s).toLowerCase().replace(/ё/g, "е").replace(/э/g, "е").replace(/[^a-zа-я0-9#+]+/g, " ").trim(); }
    function sStem(w) {
      if (/[а-я]/.test(w)) {
        for (var i = 0; i < ENDS.length; i++) {
          var en = ENDS[i];
          if (w.length - en.length >= 3 && w.slice(-en.length) === en) { return w.slice(0, -en.length); }
        }
        return w;
      }
      return w.length > 5 ? w.replace(/(ing|ed|es|s)$/, "") : (w.length > 3 ? w.replace(/s$/, "") : w);
    }
    function sLatin(w) {
      var s = w.replace(/кс/g, "x").replace(/дж/g, "j"), out = "";
      for (var i = 0; i < s.length; i++) { out += TR[s.charAt(i)] !== undefined ? TR[s.charAt(i)] : s.charAt(i); }
      return out;
    }
    /* Костяк латинского слова: согласные без удвоений (deadlock и «дедлок» → ddlk). Ловит русскую запись английского термина. */
    function sBones(w) {
      if (!/^[a-z]+$/.test(w)) { return ""; }
      var s = w.replace(/ck/g, "k").replace(/x/g, "ks").replace(/w/g, "v").replace(/c/g, "k").replace(/ph/g, "f").replace(/[aeiouy]/g, "").replace(/(.)\1+/g, "$1");
      return s.length >= 3 ? s : "";
    }
    function sAlias(raw, w) {
      if (ALIAS[raw] || ALIAS[w]) { return ALIAS[raw] || ALIAS[w]; }
      for (var k in ALIAS) { if (k.length >= 4 && raw.indexOf(k) === 0) { return ALIAS[k]; } }
      return "";
    }
    function sGrams(w) { var g = {}, n = 0; for (var i = 0; i < w.length - 1; i++) { var k = w.substr(i, 2); if (!g[k]) { g[k] = 1; n++; } } return { g: g, n: n }; }
    function sDice(a, b) { var c = 0, k; for (k in a.g) { if (b.g[k]) { c++; } } return a.n + b.n ? 2 * c / (a.n + b.n) : 0; }
    var IDX = null;
    function buildIndex() {
      var vocab = {};
      function add(text, doc, weight) {
        sNorm(text).split(" ").forEach(function (raw) {
          if (!raw || STOP[raw]) { return; }
          var w = sStem(raw), v = vocab[w] || (vocab[w] = { w: w, gr: sGrams(w), bn: sBones(w), docs: {} });
          if (!(v.docs[doc] >= weight)) { v.docs[doc] = weight; }
        });
      }
      SITE.pages.forEach(function (p, i) {
        var sec = secOf(p), tp = topicOf(p);
        add(p.title, i, 3); add(p.slug.replace(/-/g, " "), i, 2.5); add(p.about, i, 1.6); add(p.kw || "", i, 1.3);
        add((tp ? tp.name : "") + " " + (sec ? sec.name : ""), i, 0.8);
      });
      var list = []; for (var k in vocab) { list.push(vocab[k]); }
      return list;
    }
    function findPages(q) {
      if (!IDX) { IDX = buildIndex(); }
      var N = SITE.pages.length, score = [], hits = [], terms = [], i;
      for (i = 0; i < N; i++) { score.push(0); hits.push(0); }
      sNorm(q).split(" ").forEach(function (raw) {
        if (!raw || STOP[raw]) { return; }
        var w = sStem(raw), forms = [w];
        var al = sAlias(raw, w); if (al) { forms.push(sStem(sNorm(al))); }
        if (/[а-я]/.test(raw)) { var lat = sLatin(raw); if (lat.length >= 3) { forms.push(lat); } }
        terms.push(forms);
      });
      if (!terms.length) { return []; }
      terms.forEach(function (forms) {
        var best = {}, n = 0, d;
        forms.forEach(function (f, fi) {
          var fg = sGrams(f), fb = sBones(f), penalty = fi === 0 ? 1 : 0.95;
          IDX.forEach(function (v) {
            var m = 0;
            if (v.w === f) { m = 1; }
            else if (f.length >= 3 && v.w.length >= 3) {
              if (v.w.indexOf(f) === 0 || f.indexOf(v.w) === 0) { m = 0.6 + 0.3 * Math.min(f.length, v.w.length) / Math.max(f.length, v.w.length); }
              else if (fb && fb === v.bn) { m = 0.85; }
              else if (f.length >= 4 && v.w.length >= 4) { var dc = sDice(fg, v.gr); if (dc >= 0.58) { m = dc * 0.75; } }
            }
            if (!m) { return; }
            for (d in v.docs) { var val = m * penalty * v.docs[d]; if (!(best[d] >= val)) { best[d] = val; } }
          });
        });
        for (d in best) { n++; }
        var idf = 1 + Math.log(N / (1 + n)) / 2;
        for (d in best) { score[d] += best[d] * Math.max(0.4, idf); hits[d]++; }
      });
      var out = [];
      for (i = 0; i < N; i++) { if (score[i] > 0) { out.push({ p: SITE.pages[i], score: score[i] * (0.5 + 0.5 * hits[i] / terms.length) }); } }
      out.sort(function (a, b) { return b.score - a.score; });
      var top = out.length ? out[0].score : 0;
      return out.filter(function (r) { return r.score >= top * 0.35 && r.score >= 0.9; }).slice(0, 8);
    }
    /* Голосовой ввод: распознавание речи самого браузера (Web Speech API). Кнопка есть только там, где браузер это умеет. */
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    /* Поле поиска со списком похожих тем. Одно и то же на главной (встроено в страницу) и в окне поиска на странице-схеме.
       props: voice — сразу слушать микрофон; inline — список под полем в рамке; id — id поля ввода. */
    function SearchBox(props) {
      var s1 = React.useState(""), q = s1[0], setQ = s1[1];
      var s2 = React.useState(0), sel = s2[0], setSel = s2[1];
      var s3 = React.useState(false), hearing = s3[0], setHearing = s3[1];
      var s4 = React.useState(""), note = s4[0], setNote = s4[1];
      var rec = React.useRef(null), input = React.useRef(null), live = React.useRef(false);
      function stop() { if (rec.current) { try { rec.current.stop(); } catch (err) {} } }
      function listen() {
        if (input.current) { input.current.focus(); }
        if (!SR) { setNote("Этот браузер не умеет распознавать речь. Голосовой поиск работает в Chrome и Safari."); return; }
        if (live.current) { stop(); return; }
        var r = new SR();
        r.lang = "ru-RU"; r.interimResults = true; r.maxAlternatives = 1;
        r.onresult = function (ev) {
          var s = "";
          for (var i = 0; i < ev.results.length; i++) { s += ev.results[i][0].transcript + " "; }
          setQ(s.replace(/[.,!?;:«»"]+/g, " ").replace(/\s+/g, " ").trim()); setSel(0);
        };
        r.onerror = function (ev) {
          setNote(ev.error === "not-allowed" || ev.error === "service-not-allowed" ? "Браузер не дал доступ к микрофону. Разреши его для этой страницы."
            : ev.error === "no-speech" ? "Ничего не услышал. Нажми на микрофон и скажи, что ищешь."
            : ev.error === "aborted" ? "" : "Голосовой ввод не сработал (" + ev.error + "). Набери запрос с клавиатуры.");
        };
        r.onend = function () { live.current = false; setHearing(false); if (input.current) { input.current.focus(); } };
        rec.current = r; setNote(""); setQ(""); live.current = true; setHearing(true);
        try { r.start(); } catch (err) { live.current = false; setHearing(false); setNote("Голосовой ввод не запустился. Набери запрос с клавиатуры."); }
      }
      React.useEffect(function () {
        /* Поле готово к вводу сразу, без щелчка по нему; с voice сразу включается микрофон. */
        var t = setTimeout(function () { if (input.current) { input.current.focus(); } if (props.voice) { listen(); } }, 60);
        function onVoice() { listen(); }
        window.addEventListener("dotnet-voice", onVoice);
        return function () { clearTimeout(t); stop(); window.removeEventListener("dotnet-voice", onVoice); };
      }, []);
      var found = q.trim() ? findPages(q) : [];
      var top = found.length ? found[0].score : 1;
      function onKey(ev) {
        if (ev.key === "ArrowDown") { ev.preventDefault(); setSel(Math.min(found.length - 1, sel + 1)); }
        else if (ev.key === "ArrowUp") { ev.preventDefault(); setSel(Math.max(0, sel - 1)); }
        else if (ev.key === "Enter" && found[sel]) { location.href = pageHref(found[sel].p); }
        else if (ev.key === "Escape" && props.inline && q) { ev.preventDefault(); setQ(""); }
      }
      var list = found.length ? e(M.List, { dense: true, disablePadding: true, className: "eng-found" }, found.map(function (r, i) {
        var sec = secOf(r.p), tp = topicOf(r.p);
        return e(M.ListItemButton, { key: r.p.slug, component: "a", href: pageHref(r.p), selected: i === sel, divider: i < found.length - 1, sx: { gap: 1.5 } },
          e(M.ListItemText, { primary: r.p.title, secondary: (sec ? sec.name : "") + " › " + (tp ? tp.name : ""), sx: { minWidth: 0 },
            primaryTypographyProps: { noWrap: true }, secondaryTypographyProps: { noWrap: true } }),
          e(M.Tooltip, { title: "Насколько тема похожа на запрос" },
            e(M.LinearProgress, { variant: "determinate", value: Math.round(r.score / top * 100), sx: { width: 56, flexShrink: 0, height: 4, borderRadius: 2, bgcolor: "action.hover" } })));
      })) : null;
      var status = hearing ? e(M.Typography, { variant: "body2", color: "error", sx: { mt: 1 } }, "Слушаю… скажи своими словами, что ищешь")
        : note ? e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 } }, note)
        : q.trim() && !found.length ? e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 } }, "Похожих тем не нашлось. Попробуй другими словами.")
        : null;
      return e(M.Box, null,
        e(M.TextField, { fullWidth: true, size: props.inline ? "medium" : "small", placeholder: "Что ищем? Можно своими словами: «почему тормозит запрос»", value: q, inputRef: input,
          onChange: function (ev) { setQ(ev.target.value); setSel(0); }, onKeyDown: onKey,
          inputProps: { "aria-label": "Поиск похожих тем", id: props.id }, sx: { bgcolor: "background.paper", borderRadius: 1 },
          InputProps: {
            startAdornment: e(M.InputAdornment, { position: "start" }, icon("search", "small")),
            endAdornment: SR ? e(M.InputAdornment, { position: "end" },
              e(M.Tooltip, { title: hearing ? "Остановить запись" : "Сказать голосом · клавиша V или двойной Shift" },
                e(M.IconButton, { onClick: listen, size: "small", edge: "end", color: hearing ? "error" : "default", className: "eng-mic", "aria-label": "Поиск голосом", "aria-pressed": hearing },
                  icon("mic", "small")))) : undefined } }),
        status,
        found.length ? e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 1.5, mb: 0.5 } }, "Похожие темы · ↑ ↓ выбрать, Enter открыть") : null,
        list ? (props.inline ? e(M.Paper, { variant: "outlined" }, list) : list) : null);
    }
    function Search(props) {
      return e(M.Dialog, { open: props.open, onClose: props.onClose, maxWidth: "sm", fullWidth: true, PaperProps: { id: "eng-search", sx: { position: "absolute", top: 72, m: 0 } } },
        e(M.Box, { sx: { p: 2 } }, props.open ? e(SearchBox, { voice: props.voice }) : null));
    }
    var NKEY = "dotnet-nav";
    function navDefault() {
      if (!PAGE) { return true; } /* на главной дерево — единственная навигация */
      try { var v = localStorage.getItem(NKEY); if (v === "1" || v === "0") { return v === "1"; } } catch (err) {}
      return window.innerWidth >= 1500; /* на узком экране дерево на странице-схеме свёрнуто, чтобы не уменьшать схему */
    }
    var MAC = /Mac|iPhone|iPad/.test(navigator.platform || "");
    function Shell(props) {
      var s1 = React.useState(navDefault), nav = s1[0], setNav = s1[1];
      var s2 = React.useState(false), find = s2[0], setFind = s2[1];
      var s3 = React.useState(false), voice = s3[0], setVoice = s3[1];
      function toggleNav() { setNav(function (v) { try { localStorage.setItem(NKEY, v ? "0" : "1"); } catch (err) {} return !v; }); }
      React.useEffect(function () {
        function onKey(ev) {
          var tg = ev.target && ev.target.tagName, typing = tg === "INPUT" || tg === "TEXTAREA";
          var k = ev.key.toLowerCase();
          function openFind() { var box = !PAGE && document.getElementById("eng-find-input"); if (box) { box.focus(); box.select(); } else { setFind(true); } }
          /* Голосовой поиск с клавиатуры: одна клавиша V (вне полей ввода) или двойной Shift (где угодно). Больше нажимать ничего не нужно. */
          function voiceNow() {
            if (document.getElementById("eng-find-input") || document.getElementById("eng-search")) { window.dispatchEvent(new Event("dotnet-voice")); }
            else { setVoice(true); setFind(true); }
          }
          if (ev.key === "Shift") {
            if (ev.repeat) { return; }
            var now = Date.now();
            if (now - (onKey.shift || 0) < 450) { onKey.shift = 0; ev.preventDefault(); voiceNow(); } else { onKey.shift = now; }
            return;
          }
          onKey.shift = 0;
          if ((ev.metaKey || ev.ctrlKey) && (k === "k" || k === "л")) { ev.preventDefault(); openFind(); return; }
          if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) { return; }
          if (ev.code === "KeyV") { ev.preventDefault(); voiceNow(); }
          else if (ev.code === "Slash") { ev.preventDefault(); openFind(); }
          else if (ev.code === "BracketLeft") { toggleNav(); }
        }
        function onFind(ev) { setVoice(ev && ev.detail === "voice"); setFind(true); }
        document.addEventListener("keydown", onKey);
        window.addEventListener("dotnet-find", onFind);
        return function () { document.removeEventListener("keydown", onKey); window.removeEventListener("dotnet-find", onFind); };
      }, []);
      return e(M.ThemeProvider, { theme: theme },
        e(M.CssBaseline),
        e(M.Box, { className: nav ? "eng-navopen" : undefined, sx: { display: "flex", alignItems: "flex-start" } },
          nav ? e(Nav) : null,
          e(M.Box, { sx: { flexGrow: 1, minWidth: 0 } },
            e(TopBar, null,
              e(M.Tooltip, { title: (nav ? "Скрыть" : "Показать") + " дерево разделов · клавиша [" },
                e(M.IconButton, { onClick: toggleNav, size: "small", edge: "start", "aria-label": "Дерево разделов", id: "eng-nav-btn" }, icon("menu", "small"))),
              e(ModeTabs),
              props.bar,
              !PAGE ? null : e(M.Button, { onClick: function () { setFind(true); }, size: "small", color: "inherit", variant: "outlined", startIcon: icon("search", "small"), id: "eng-search-btn",
                title: "Поиск по страницам · " + (MAC ? "⌘K" : "Ctrl+K") + " или /", sx: { flexShrink: 0, textTransform: "none", borderColor: "divider", color: "text.secondary", minWidth: 0 } }, e("span", { className: "eng-opt" }, MAC ? "Поиск  ⌘K" : "Поиск  Ctrl K")),
              PAGE && SR ? e(M.Tooltip, { title: "Поиск голосом: клавиша V или двойной Shift" },
                e(M.IconButton, { onClick: function () { setVoice(true); setFind(true); }, size: "small", id: "eng-voice-btn", "aria-label": "Поиск голосом" }, icon("mic", "small"))) : null),
            props.children)),
        e(Search, { open: find, voice: voice, onClose: function () { setFind(false); setVoice(false); } }));
    }
    /* «Хлебные крошки»: раздел › тема. Ведут на главную, где раскрыт этот раздел. */
    function Crumbs() {
      var sec = secOf(ME), tp = topicOf(ME);
      if (!sec || !tp) { return null; }
      return e(M.Breadcrumbs, { separator: "›", "aria-label": "Где эта страница", sx: { flexShrink: 1000, minWidth: 0, display: ART ? { xs: "none", xl: "block" } : { xs: "none", lg: "block" }, ".eng-navopen &": { display: { xs: "none", xl: "block" } }, "& ol": { flexWrap: "nowrap" }, "& li": { minWidth: 0 } } },
        e(M.Link, { href: HOME + "#" + sec.id, underline: "hover", color: "text.secondary", variant: "body2", noWrap: true, sx: { display: "block" } }, sec.name),
        e(M.Link, { href: HOME + "#" + sec.id + "/" + tp.id, underline: "hover", color: "text.secondary", variant: "body2", noWrap: true, sx: { display: "block" } }, tp.name),
        e("span", null));
    }
    /* Соседние страницы: назад и вперёд по порядку темы, на краю темы — в соседнюю тему. */
    function Neighbors() {
      var i = SITE.pages.indexOf(ME), prev = SITE.pages[i - 1], next = SITE.pages[i + 1];
      var list = topicPages(ME.sec, ME.topic), pos = list.indexOf(ME) + 1;
      function btn(p, name, label) {
        var other = p && (p.topic !== ME.topic || p.sec !== ME.sec), tp = p ? topicOf(p) : null;
        var tip = p ? label + ": «" + p.title + "»" + (other && tp ? " (тема «" + tp.name + "»)" : "") : (name === "chevL" ? "Это первая страница" : "Это последняя страница");
        return e(M.Tooltip, { title: tip }, e("span", null,
          e(M.IconButton, { component: p ? "a" : "button", href: p ? pageHref(p) : undefined, disabled: !p, size: "small", "aria-label": label, className: "eng-nb" }, icon(name, "small"))));
      }
      return e(M.Stack, { direction: "row", alignItems: "center", sx: { flexShrink: 0, display: { xs: "none", md: "flex" } } },
        btn(prev, "chevL", "Предыдущая"),
        e(M.Tooltip, { title: "Страница " + pos + " из " + list.length + " в теме" },
          e(M.Typography, { variant: "caption", color: "text.secondary", sx: { minWidth: 30, textAlign: "center" } }, pos + "/" + list.length)),
        btn(next, "chevR", "Следующая"));
    }

    /* ───────────── Режимы темы: «Схема», «Разбор», «Тренировка» (прототип) ─────────────
       Включаются, когда рядом с page.js лежит article.js (window.ARTICLE — полный текст разборов справочника).
       Отметки и расписание повторения по отдельным вопросам: localStorage "dotnet-q" = { id: { mark, box, due, last } }. */
    var ART = window.ARTICLE || null, QKEY = "dotnet-q", DAY = 86400000, STEPS_D = [1, 3, 7, 14];
    var MAPD = window.MAP || null;   /* вкладка «Схема»: вся картина темы и её проигрывание (map.js рядом с page.js) */
    var modeApi = { mode: "scheme", set: null };
    function artHtml(h) { return String(h || "").replace(/href="@@([a-z0-9-]+)"/g, function (m, slug) { var p = pageBySlug(slug); return p ? 'href="' + pageHref(p) + '#razbor"' : ""; }); }
    function loadQ() { try { return JSON.parse(localStorage.getItem(QKEY) || "{}") || {}; } catch (err) { return {}; } }
    function saveQ(all) { try { localStorage.setItem(QKEY, JSON.stringify(all)); } catch (err) {} try { window.dispatchEvent(new Event("dotnet-q")); } catch (err) {} }
    function useQ() {
      var s = React.useState(loadQ), q = s[0], setQ = s[1];
      React.useEffect(function () { function on() { setQ(loadQ()); } window.addEventListener("dotnet-q", on); return function () { window.removeEventListener("dotnet-q", on); }; }, []);
      return q;
    }
    function setQ1(id, patch) { var all = loadQ(), cur = all[id] || {}, k; for (k in patch) { cur[k] = patch[k]; } all[id] = cur; saveQ(all); }
    function grade(id, res) { /* res: ok | part | miss. Верный ответ отодвигает повтор: через 1, 3, 7, 14 дней; промах возвращает на завтра. */
      var cur = loadQ()[id] || {}, box = res === "ok" ? Math.min((cur.box || 0) + 1, STEPS_D.length) : 0;
      setQ1(id, { box: box, last: res, due: Date.now() + (box ? STEPS_D[box - 1] : 1) * DAY });
    }
    function dueText(st) {
      if (!st || !st.due) { return ""; }
      var d = Math.ceil((st.due - Date.now()) / DAY);
      return d <= 0 ? "повторить сегодня" : d === 1 ? "повтор завтра" : "повтор через " + d + " дн.";
    }
    /* Банк вопросов страницы: главный вопрос разбора, его «что спросят следом» (открытые) и вопросы теста схемы (с вариантами). */
    function bank() {
      var out = [];
      (ART || []).forEach(function (a) {
        if (a.kind !== "st" && a.say) { out.push({ id: a.num + ":0", kind: "open", q: "Расскажи: " + a.title, html: a.say, art: a.num, level: 0 }); }
        a.follow.forEach(function (f, i) { out.push({ id: a.num + ":" + (i + 1), kind: "open", q: f.q, html: f.a, art: a.num, level: 1 }); });
      });
      (PAGE.quiz || []).forEach(function (z, i) { out.push({ id: PAGE.slug + "#" + i, kind: "choice", q: z.q, code: z.code, opts: z.opts, ok: z.ok, why: z.why }); });
      /* блиц по терминам: определения из блока «Коротко» статьи (<li><strong>термин</strong> — определение</li>) */
      var terms = [];
      (ART || []).forEach(function (x) {
        if (x.kind !== "st") { return; }
        var re = /<li><strong>([^<]+)<\/strong>\s*(?:\([^)]*\))?\s*—\s*([\s\S]*?)<\/li>/g, m;
        while ((m = re.exec(x.say || ""))) { terms.push({ t: m[1], d: m[2].replace(/<[^>]+>/g, "") }); }
      });
      if (terms.length >= 3) {
        terms.forEach(function (t, i) {
          var opts = terms.map(function (o) { return o.t; });
          out.push({ id: PAGE.slug + "~" + i, kind: "choice", blitz: 1, q: "Какой это термин? " + t.d.charAt(0).toUpperCase() + t.d.slice(1), opts: opts, ok: i, why: t.t + " — " + t.d });
        });
      }
      ((window.MAP || {}).tasks || []).forEach(function (t, i) { out.push({ id: PAGE.slug + "@" + i, kind: "map", q: t.q, ok: t.ok, why: t.why }); });
      return out;
    }
    function MarkBtn(props) {
      var on = !!(props.st && props.st.mark);
      return e(M.Tooltip, { title: on ? "Снять отметку «повторить»" : "Отметить вопрос «повторить»" },
        e(M.IconButton, { size: "small", color: on ? "primary" : "default", className: "eng-qmark", "aria-pressed": on, "aria-label": "Повторить этот вопрос",
          onClick: function (ev) { ev.stopPropagation(); setQ1(props.id, { mark: on ? 0 : 1 }); } },
          e(M.SvgIcon, { fontSize: "small" }, e("path", { d: on ? "M14.4 6 14 4H5v17h2v-7h5.6l.4 2h7V6z" : "M12.36 6l.4 2H18v6h-3.36l-.4-2H7V6h5.36M14 4H5v17h2v-7h5.6l.4 2h7V6h-5.6L14 4z" }))));
    }
    function ModeTabs() {
      if ((!ART && !MAPD) || !PAGE) { return null; }
      return e(M.ToggleButtonGroup, { value: modeApi.mode, exclusive: true, size: "small", color: "primary", id: "eng-modes", sx: { flexShrink: 0, "& .MuiToggleButton-root": { textTransform: "none", py: 0.25, px: 1.25 } },
          onChange: function (ev, v) { if (v && modeApi.set) { modeApi.set(v); } } },
        MAPD ? e(M.ToggleButton, { value: "map" }, "Схема") : null, e(M.ToggleButton, { value: "scheme" }, "Код"),
        ART ? e(M.ToggleButton, { value: "article" }, "Разбор") : null, ART ? e(M.ToggleButton, { value: "train" }, "Тренировка") : null);
    }
    function QRow(props) {
      var it = props.it, st = props.q[it.id], s = React.useState(false), open = s[0], setOpen = s[1], due = dueText(st);
      return e(M.Box, { className: "eng-qrow", sx: { borderBottom: 1, borderColor: "divider", py: 1, pl: it.level ? 2.5 : 0 } },
        e(M.Stack, { direction: "row", alignItems: "flex-start", sx: { gap: 0.5 } },
          e(M.Box, { sx: { flexGrow: 1, minWidth: 0, cursor: "pointer" }, onClick: function () { setOpen(!open); } },
            e(M.Typography, { variant: "body1", sx: { fontWeight: 500 } }, (it.level ? "↳ " : "") + it.q),
            due || (st && st.last) ? e(M.Typography, { variant: "caption", color: st && st.last === "ok" ? "success.main" : "text.secondary" },
              (st.last === "ok" ? "в прошлый раз верно" : st.last === "part" ? "в прошлый раз частично" : st.last === "miss" ? "в прошлый раз мимо" : "") + (due ? " · " + due : "")) : null),
          e(MarkBtn, { id: it.id, st: st })),
        open ? e(M.Box, { className: "eng-art", sx: { mt: 0.5, color: "text.primary" }, dangerouslySetInnerHTML: { __html: artHtml(it.html) } })
          : e(M.Link, { component: "button", variant: "body2", underline: "hover", onClick: function () { setOpen(true); } }, "показать ответ"));
    }
    function exportMarks() {
      var data = JSON.stringify({ made: new Date().toISOString(), progress: loadProgress(), questions: loadQ() }, null, 1);
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: "application/json" })); a.download = "dotnet-otmetki.json"; a.click();
    }
    function importMarks(file, done) {
      var r = new FileReader();
      r.onload = function () {
        try {
          var d = JSON.parse(r.result), p = loadProgress(), q = loadQ(), k;
          for (k in (d.progress || {})) { p[k] = d.progress[k]; }
          for (k in (d.questions || {})) { q[k] = d.questions[k]; }
          localStorage.setItem(PKEY, JSON.stringify(p)); saveQ(q); window.dispatchEvent(new Event("dotnet-marks")); done("Отметки загружены.");
        } catch (err) { done("Файл не подошёл: это не файл отметок сайта."); }
      };
      r.readAsText(file);
    }
    function ArticleView() {
      var q = useQ(), items = bank().filter(function (x) { return x.kind === "open"; }), s = React.useState(""), msg = s[0], setMsg = s[1];
      var fileRef = React.useRef(null);
      /* диаграммы Mermaid из справочника: библиотека подгружается только на страницах, где они есть */
      React.useEffect(function () {
        var nodes = document.querySelectorAll("#eng-article pre.mermaid:not([data-processed])");
        if (!nodes.length) { return; }
        function run() { try { window.mermaid.initialize({ startOnLoad: false, theme: "neutral", securityLevel: "strict" }); window.mermaid.run({ nodes: nodes }); } catch (err) {} }
        if (window.mermaid) { run(); return; }
        var sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/mermaid/10.9.1/mermaid.min.js"; sc.onload = run; document.head.appendChild(sc);
      }, []);
      return e(M.Box, { sx: { maxWidth: 1400, mx: "auto", p: 2, display: "grid", gridTemplateColumns: { xs: "1fr", lg: "minmax(0,1fr) 380px" }, gap: 2, alignItems: "start" } },
        e(M.Paper, { variant: "outlined", sx: { p: { xs: 2, md: 4 } }, id: "eng-article" },
          ART.length > 1 ? e(M.Box, { sx: { mb: 3, pb: 2, borderBottom: 1, borderColor: "divider" } },
            e(M.Typography, { variant: "overline", color: "text.secondary", component: "div" }, "На этой странице"),
            ART.map(function (a) { return e(M.Link, { key: a.num, component: "button", variant: "body2", underline: "hover", sx: { display: "block", textAlign: "left", py: 0.25 },
              onClick: function () { var el = document.getElementById("art-" + a.num); if (el) { el.scrollIntoView({ block: "start" }); } } }, a.num + " · " + (a.kind === "st" ? "статья: " : "") + a.title); })) : null,
          ART.map(function (a) {
            return e(M.Box, { key: a.num, id: "art-" + a.num, component: "article", sx: { mb: 5 } },
              e(M.Typography, { variant: "overline", color: "text.secondary" }, (a.kind === "st" ? "Статья " : "Разбор ") + a.num + (a.qn ? " · вопрос №" + a.qn + " базы hacksobesov" : "")),
              e(M.Typography, { variant: "h4", component: "h2", sx: { mb: 2, fontSize: 28 } }, a.title),
              a.secs.map(function (sec, i) {
                return e(M.Box, { key: i, component: "section", className: "eng-art " + (sec.cls || ""), sx: { mb: 3 } },
                  e(M.Typography, { variant: "h6", component: "h3", sx: { mb: 1, fontSize: 18 } }, sec.h),
                  sec.follow ? items.filter(function (x) { return x.art === a.num && x.level === 1; }).map(function (it) { return e(QRow, { key: it.id, it: { id: it.id, q: it.q, html: it.html, level: 0 }, q: q }); })
                    : e("div", { dangerouslySetInnerHTML: { __html: artHtml(sec.html) } }));
              }));
          })),
        e(M.Box, { sx: { position: { lg: "sticky" }, top: { lg: 16 }, display: "grid", gap: 2 } },
          ART.map(function (a) {
            return a.prob === null ? null : e(M.Paper, { key: a.num, variant: "outlined", sx: { p: 2 } },
              e(M.Typography, { variant: "overline", color: "text.secondary" }, "Спросят ли это"),
              e(M.Stack, { direction: "row", alignItems: "baseline", sx: { gap: 1 } },
                e(M.Typography, { variant: "h4", component: "div", sx: { fontWeight: 500 } }, a.prob + "%"),
                e(M.Typography, { variant: "body2", color: "text.secondary" }, ART.length > 1 ? a.title : "частота вопроса по базе hacksobesov")),
              e(M.LinearProgress, { variant: "determinate", value: a.prob, sx: { mt: 1, height: 6, borderRadius: 3, bgcolor: "action.hover" } }));
          }),
          e(M.Paper, { variant: "outlined", sx: { p: 2 } },
            e(M.Typography, { variant: "overline", color: "text.secondary" }, "Цепочка: что спросят следом"),
            items.map(function (it) { return e(QRow, { key: it.id, it: it, q: q }); }),
            e(M.Button, { variant: "contained", disableElevation: true, fullWidth: true, sx: { mt: 2, textTransform: "none" }, id: "eng-go-train", onClick: function () { modeApi.set("train"); } }, "Тренировка по этой теме")),
          e(M.Paper, { variant: "outlined", sx: { p: 2 } },
            e(M.Typography, { variant: "overline", color: "text.secondary" }, "Отметки на другом устройстве"),
            e(M.Stack, { direction: "row", sx: { gap: 1, mt: 0.5, flexWrap: "wrap" } },
              e(M.Button, { size: "small", variant: "outlined", sx: { textTransform: "none" }, id: "eng-export", onClick: exportMarks }, "Сохранить в файл"),
              e(M.Button, { size: "small", variant: "outlined", sx: { textTransform: "none" }, onClick: function () { fileRef.current.click(); } }, "Загрузить из файла"),
              e("input", { type: "file", accept: "application/json,.json", ref: fileRef, style: { display: "none" }, id: "eng-import",
                onChange: function (ev) { if (ev.target.files[0]) { importMarks(ev.target.files[0], setMsg); ev.target.value = ""; } } })),
            msg ? e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 } }, msg) : null)));
    }
    /* Тренировка: открытые вопросы (сам ставишь оценку) и вопросы с вариантами вперемешку; в конце итог и промахи. */
    function Train(props) {
      props = props || {};
      var q = useQ();
      var s0 = React.useState(function () {
        if (props.list) { return props.list; }
        var b = bank(), now = Date.now(), st = loadQ();
        /* сначала то, что пора повторить или отмечено, потом остальное; внутри группы порядок случайный */
        return b.map(function (x) { var t = st[x.id] || {}; return { x: x, w: (t.mark || (t.due && t.due <= now) ? 0 : 1) + Math.random() }; })
          .sort(function (a, c) { return a.w - c.w; }).map(function (o) { return o.x; });
      }), list = s0[0];
      var s1 = React.useState(0), i = s1[0], setI = s1[1];
      var s2 = React.useState(false), shown = s2[0], setShown = s2[1];
      var s3 = React.useState(null), pick = s3[0], setPick = s3[1];
      var s4 = React.useState([]), res = s4[0], setRes = s4[1];
      function next(r) { grade(list[i].id, r); setRes(res.concat([r])); setShown(false); setPick(null); setI(i + 1); }
      var wrap = { maxWidth: 760, mx: "auto", p: 2 };
      if (i >= list.length) {
        var ok = res.filter(function (r) { return r === "ok"; }).length, miss = list.filter(function (x, k) { return res[k] !== "ok"; });
        return e(M.Box, { sx: wrap }, e(M.Paper, { variant: "outlined", sx: { p: 3 }, id: "eng-train-done" },
          e(M.Typography, { variant: "overline", color: "text.secondary" }, "Итог: " + (props.title || "тренировка по теме")),
          e(M.Typography, { variant: "h4", component: "div", sx: { fontWeight: 500, mb: 1 } }, ok + " из " + list.length + " верно"),
          miss.length ? e(M.Typography, { variant: "body1", sx: { mb: 1 } }, "Промахи вернутся в тренировку завтра:") : e(M.Typography, { variant: "body1", color: "success.main" }, "Без промахов. Вопросы вернутся позже, по расписанию повторения."),
          miss.map(function (x) { var pg = !PAGE && x.slug ? pageBySlug(x.slug) : null;
            return e(M.Stack, { key: x.id, direction: "row", alignItems: "center", sx: { borderBottom: 1, borderColor: "divider", py: 0.5, gap: 1 } },
              e(M.Typography, { variant: "body2", sx: { flexGrow: 1 } }, rich(x.q)),
              pg ? e(M.Link, { href: pageHref(pg) + "#razbor", target: "_blank", rel: "noopener", variant: "body2", underline: "hover", sx: { flexShrink: 0 } }, "к теме") : null,
              e(MarkBtn, { id: x.id, st: q[x.id] })); }),
          e(M.Stack, { direction: "row", sx: { gap: 1, mt: 2, flexWrap: "wrap" } },
            miss.length ? e(M.Button, { variant: "outlined", sx: { textTransform: "none" }, id: "eng-mark-misses", onClick: function () { miss.forEach(function (x) { setQ1(x.id, { mark: 1 }); }); } }, "Отметить все промахи «повторить»") : null,
            e(M.Button, { variant: "contained", disableElevation: true, sx: { textTransform: "none" }, onClick: function () { if (props.onExit) { props.onExit(); } else { modeApi.set("article"); } } }, props.onExit ? "К тренировкам" : "К разбору"),
            e(M.Button, { sx: { textTransform: "none" }, onClick: function () { setI(0); setRes([]); } }, "Ещё раз"))));
      }
      var it = list[i], body;
      if (it.kind === "open") {
        body = [
          shown ? e(M.Box, { key: "a", className: "eng-art", sx: { mt: 2, p: 2, bgcolor: "action.hover", borderRadius: 1 }, dangerouslySetInnerHTML: { __html: artHtml(it.html) } })
            : e(M.Typography, { key: "h", variant: "body2", color: "text.secondary", sx: { mt: 2 } }, "Ответь вслух, как на собеседовании, потом открой эталон."),
          e(M.Stack, { key: "b", direction: "row", sx: { gap: 1, mt: 2, flexWrap: "wrap" } },
            !shown ? e(M.Button, { variant: "contained", disableElevation: true, sx: { textTransform: "none" }, id: "eng-show", onClick: function () { setShown(true); } }, "Показать эталон")
              : [e(M.Button, { key: 1, variant: "outlined", color: "success", sx: { textTransform: "none" }, className: "eng-g-ok", onClick: function () { next("ok"); } }, "Верно"),
                 e(M.Button, { key: 2, variant: "outlined", sx: { textTransform: "none" }, onClick: function () { next("part"); } }, "Частично"),
                 e(M.Button, { key: 3, variant: "outlined", color: "error", sx: { textTransform: "none" }, className: "eng-g-miss", onClick: function () { next("miss"); } }, "Мимо")])];
      } else if (it.kind === "map") {
        var hit = pick !== null && it.ok.indexOf(pick) >= 0;
        body = [
          e(M.Typography, { key: "h", variant: "body2", color: "text.secondary", sx: { mt: 1 } }, "Щёлкните нужную часть схемы."),
          e(MapPick, { key: "m", pick: pick, ok: it.ok, onPick: function (id) { if (pick === null) { setPick(id); } } }),
          pick !== null ? e(M.Typography, { key: "w", variant: "body2", sx: { mt: 1.5 }, color: hit ? "success.main" : "error.main" }, (hit ? "Верно. " : "Неверно. "), e("span", { style: { color: "rgba(0,0,0,0.87)" } }, rich(it.why))) : null,
          pick !== null ? e(M.Button, { key: "n", variant: "contained", disableElevation: true, sx: { textTransform: "none", mt: 2 }, id: "eng-next", onClick: function () { next(hit ? "ok" : "miss"); } }, "Дальше") : null];
      } else {
        body = [
          it.code ? e("pre", { key: "c", className: "eng-code eng-code-wide", style: { marginTop: 12 } }, it.code) : null,
          e(M.Stack, { key: "o", sx: { gap: 1, mt: 2 } }, it.opts.map(function (o, k) {
            var done = pick !== null, col = !done ? "inherit" : k === it.ok ? "success" : k === pick ? "error" : "inherit";
            return e(M.Button, { key: k, variant: "outlined", color: col, disabled: done && k !== it.ok && k !== pick, className: "eng-opt-btn",
              sx: { textTransform: "none", justifyContent: "flex-start", textAlign: "left" }, onClick: function () { if (!done) { setPick(k); } } }, rich(o)); })),
          pick !== null ? e(M.Typography, { key: "w", variant: "body2", sx: { mt: 1.5 }, color: pick === it.ok ? "success.main" : "error.main" }, (pick === it.ok ? "Верно. " : "Неверно. "), e("span", { style: { color: "inherit" } }, rich(it.why || ""))) : null,
          pick !== null ? e(M.Button, { key: "n", variant: "contained", disableElevation: true, sx: { textTransform: "none", mt: 2 }, id: "eng-next", onClick: function () { next(pick === it.ok ? "ok" : "miss"); } }, "Дальше") : null];
      }
      return e(M.Box, { sx: wrap }, e(M.Paper, { variant: "outlined", sx: { p: 3 }, id: "eng-train" },
        e(M.Stack, { direction: "row", alignItems: "center", sx: { gap: 1, mb: 1 } },
          e(M.Typography, { variant: "overline", color: "text.secondary", sx: { flexGrow: 1 } }, "Вопрос " + (i + 1) + " из " + list.length + " · " + (it.kind === "open" ? "открытый" : it.kind === "map" ? "на схеме" : it.blitz ? "блиц по терминам" : "с вариантами")),
          e(MarkBtn, { id: it.id, st: q[it.id] })),
        e(M.LinearProgress, { variant: "determinate", value: i / list.length * 100, sx: { mb: 2, height: 4, borderRadius: 2, bgcolor: "action.hover" } }),
        e(M.Typography, { variant: "h5", component: "h2", sx: { fontSize: 22 } }, rich(it.q)),
        !PAGE && it.slug && pageBySlug(it.slug) ? e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 0.5 } }, "Тема: ",
          e(M.Link, { href: pageHref(pageBySlug(it.slug)) + (it.kind === "open" ? "#razbor" : ""), target: "_blank", rel: "noopener", underline: "hover" }, pageBySlug(it.slug).title)) : null,
        body));
    }
    /* ───────────── Вкладка «Схема»: вся картина темы на одном экране и её проигрывание ─────────────
       window.MAP = { size: [w, h], lead, src,
         nodes: [{ id, x, y, w, h, kind: "core|ink|soft|ok|frame", label, sub, items: ["текст", "!мусор", "+выжил"], info: { p: [..], step, src } }],
         links: [{ id, a, b, aAt: [x, y], bAt: [x, y], label, dashed, tone: "err|ok" }],
         fails: [{ id, at: id узла, title, p: [..], step, src }],
         plays: [{ id, title, beats: [{ on: [id узлов и связей], move: { link, label }, items: { узел: [..] }, text, step }] }] }
       step — номер шага на вкладке «Код»: кнопка открывает его. */
    var MAPC = { minor: ["#ffffff", "#9aa5b1"], ink: ["#ffffff", "#5f6b7a"], core: ["#e3f2fd", "#1565c0"], soft: ["#f5f7fa", "#b8c2cf"], ok: ["#e8f5e9", "#2e7d32"], frame: ["none", "#b8c2cf"] };
    function mapEdge(n, tx, ty) {
      var cx = n.x + n.w / 2, cy = n.y + n.h / 2, dx = tx - cx, dy = ty - cy;
      if (!dx && !dy) { return [cx, cy]; }
      var k = Math.min(dx ? (n.w / 2) / Math.abs(dx) : 1e9, dy ? (n.h / 2) / Math.abs(dy) : 1e9);
      return [cx + dx * k, cy + dy * k];
    }
    /* узел-таблица (дизайн «память»): { kind: "table", x, y, label, cols: [{ id, title, w, info }], rows: [[значения]], rh }
       значение: "!…" — красное, "+…" — зелёное, "" — пусто. Кадр: rows: { узел: [[..]] }, hot: ["узел:строка", "узел:строка:столбец"] */
    var TB = { idx: 36, _: 0, lab: 26, head: 26 };
    function mapPrep(D) {
      if (D._prep) { return; } D._prep = 1;
      D.nodes.forEach(function (n) {
        if (n.kind === "lanes") {
          var hh = 22; n.lanes.forEach(function (l) { hh += (l.state ? LN.sh : LN.h) + LN.gap + (l.gapBefore ? 14 : 0); }); n.h = hh + 18; return;
        }
        if (n.kind !== "table") { return; }
        n.rh = n.rh || 34; n.w = (n.iw || TB.idx); n.cols.forEach(function (c) { c.x = n.x + n.w; n.w += c.w; });
        n.h = TB.lab + TB.head + n.rows.length * n.rh;
      });
    }
    /* узел-дорожки (дизайн «время»): { kind: "lanes", x, y, w, lab, T, lanes: [{ id, title, sub, state }],
       segs: [{ id, lane, from, to, label, tone: "core|ink|soft|ok|err", info, scene }] }. Кадр: now — положение черты «сейчас». */
    var LN = { h: 50, sh: 34, gap: 6, tone: { core: ["#e3f2fd", "#1565c0", "#0d47a1"], ink: ["#ffffff", "#5f6b7a", "#1f2933"], soft: ["#f5f7fa", "#b8c2cf", "#52606d"], ok: ["#e8f5e9", "#2e7d32", "#1b5e20"], err: ["#fdecea", "#d32f2f", "#b71c1c"] } };
    function lanesGeom(n) {
      var y = n.y + 22, rows = {};
      n.lanes.forEach(function (l) { var h = l.state ? LN.sh : LN.h; if (l.gapBefore) { y += 14; } rows[l.id] = { y: y, h: h }; y += h + LN.gap; });
      return { rows: rows, u: (n.w - n.lab) / n.T, x0: n.x + n.lab };
    }
    function lanesSeg(n, g, sg) { var r = g.rows[sg.lane]; return { x: g.x0 + sg.from * g.u + 2, y: r.y + 5, w: (sg.to - sg.from) * g.u - 4, h: r.h - 10 }; }
    function mapInScene(x, scene) { var sc = x.scene || ""; return sc === "*" || sc === scene || (sc.indexOf && typeof sc !== "string" && sc.indexOf(scene) >= 0); }
    function mapCell(v) { v = String(v); var bad = v.charAt(0) === "!", good = v.charAt(0) === "+"; return { bad: bad, good: good, txt: bad || good ? v.slice(1) : v }; }
    /* задание на схеме: та же картина без содержимого, ответ — щелчок по части. MAP.tasks = [{ q, ok: [id узлов], why }] */
    function MapPick(props) {
      var D = window.MAP, byId = {}, kids = [];
      mapPrep(D);
      D.nodes.forEach(function (n) { byId[n.id] = n; });
      D.links.forEach(function (l) {
        if (!mapInScene(l, "") || (l.dyn && !l.base)) { return; }
        var A = byId[l.a], B = byId[l.b];
        var a = l.aAt || mapEdge(A, B.x + B.w / 2, B.y + B.h / 2), b = l.bAt || mapEdge(B, A.x + A.w / 2, A.y + A.h / 2);
        var d = "M" + [a].concat(l.via || []).concat([b]).map(function (q) { return q[0] + " " + q[1]; }).join(" L");
        kids.push(e("path", { key: l.id, d: d, fill: "none", stroke: "#9aa5b1", strokeWidth: 1.4, strokeDasharray: l.dashed ? "6 5" : undefined, markerEnd: "url(#pick-arrow)" }));
      });
      var isDone = props.pick !== null;
      function spot(id, x, y, w, h, label, kidsIn, key) {   /* кликабельная область таблицы */
        var right = isDone && props.ok.indexOf(id) >= 0, wrong = isDone && props.pick === id && !right;
        return e("g", { key: key, id: "pick-" + id.replace(/[:#]/g, "-"), className: isDone ? undefined : "eng-pick-node", tabIndex: isDone ? undefined : 0, role: "button", "aria-label": label,
            onClick: function () { props.onPick(id); }, onKeyDown: function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); props.onPick(id); } } },
          e("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: right ? "#e8f5e9" : wrong ? "#ffebee" : "#ffffff", stroke: right ? "#2e7d32" : wrong ? "#d32f2f" : "#9aa5b1", strokeWidth: right || wrong ? 2.6 : 1 }), kidsIn);
      }
      D.nodes.forEach(function (n) {
        if (!mapInScene(n, "")) { return; }
        if (n.kind === "lanes") {
          var pg = lanesGeom(n);
          n.lanes.forEach(function (l) {
            var r = pg.rows[l.id];
            kids.push(e("rect", { key: n.id + "b" + l.id, x: pg.x0, y: r.y, width: n.w - n.lab, height: r.h, rx: 4, fill: "#f5f7fa" }));
            kids.push(e("text", { key: n.id + "t" + l.id, x: n.x, y: r.y + r.h / 2 + 5, className: l.state ? "eng-map-sub" : "eng-map-label" }, l.title));
          });
          n.segs.forEach(function (sg) {
            if (!mapInScene(sg, "")) { return; }
            var q = lanesSeg(n, pg, sg);
            kids.push(spot(n.id + ":" + sg.id, q.x, q.y, q.w, q.h, sg.label, e("text", { x: q.x + q.w / 2, y: q.y + q.h / 2 + 5, textAnchor: "middle", className: "eng-map-sub", fill: "#1f2933" }, sg.label), n.id + "s" + sg.id));
          });
          return;
        }
        if (n.kind === "table") {
          kids.push(e("text", { key: n.id + "l", x: n.x, y: n.y + 17, className: "eng-map-label" }, n.label));
          n.cols.forEach(function (c) {
            kids.push(spot(n.id + ":#" + c.id, c.x + 2, n.y + TB.lab + 1, c.w - 4, TB.head - 3, n.label + ", поле " + c.title,
              e("text", { x: c.x + c.w / 2, y: n.y + TB.lab + 17, textAnchor: "middle", className: "eng-map-sub" }, c.title), n.id + "h" + c.id));
          });
          n.rows.forEach(function (row, r) {
            var ry = n.y + TB.lab + TB.head + r * n.rh;
            kids.push(spot(n.id + ":" + r, n.x, ry, n.w, n.rh, n.label + ", строка " + r, [
              e("text", { key: "i", x: n.x + (n.iw || TB.idx) / 2, y: ry + n.rh / 2 + 5, textAnchor: "middle", className: "eng-map-sub" }, r)].concat(
              n.cols.map(function (c, k) { return e("text", { key: k, x: c.x + c.w / 2, y: ry + n.rh / 2 + 5, textAnchor: "middle", className: "eng-map-chip", fill: "#1f2933" }, mapCell(row[k] === undefined ? "" : row[k]).txt); })), n.id + "r" + r));
          });
          return;
        }
        var frame = n.kind === "frame", done = props.pick !== null, right = done && props.ok.indexOf(n.id) >= 0, wrong = done && props.pick === n.id && !right;
        var stroke = right ? "#2e7d32" : wrong ? "#d32f2f" : frame ? "#b8c2cf" : "#5f6b7a", fill = frame ? "none" : right ? "#e8f5e9" : wrong ? "#ffebee" : "#ffffff";
        kids.push(e("g", { key: n.id, id: "pick-" + n.id, className: frame || done ? undefined : "eng-pick-node", tabIndex: frame || done ? undefined : 0, role: frame ? undefined : "button", "aria-label": n.label,
            onClick: frame ? undefined : function () { props.onPick(n.id); },
            onKeyDown: frame ? undefined : function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); props.onPick(n.id); } } },
          e("rect", { x: n.x, y: n.y, width: n.w, height: n.h, rx: 8, fill: fill, stroke: stroke, strokeWidth: right || wrong ? 2.6 : frame ? 1 : 1.6, strokeDasharray: frame ? "6 5" : undefined }),
          frame ? e("text", { x: n.x + 16, y: n.y + 24, className: "eng-map-sub" }, n.label)
            : e("text", { x: n.x + n.w / 2, y: n.y + n.h / 2 + 6, textAnchor: "middle", className: "eng-map-label" }, n.label)));
      });
      return e("svg", { viewBox: "0 0 " + D.size[0] + " " + D.size[1], id: "eng-pick", style: { width: "100%", height: "auto", display: "block", marginTop: 8 } },
        e("defs", null, e("marker", { id: "pick-arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, e("path", { d: "M0 0 L10 5 L0 10 z", fill: "#9aa5b1" }))),
        kids);
    }
    /* место на схеме для шага кода: первый кадр, у которого step равен номеру шага */
    function mapSpot(n) {
      if (!MAPD) { return null; }
      for (var i = 0; i < MAPD.plays.length; i++) { for (var j = 0; j < MAPD.plays[i].beats.length; j++) { if (MAPD.plays[i].beats[j].step === n) { return { play: i, beat: j }; } } }
      return null;
    }
    function MapView() {
      var D = MAPD, W = D.size[0], H = D.size[1], byId = {};
      mapPrep(D);
      D.nodes.forEach(function (n) { byId[n.id] = n; });
      var s1 = React.useState(0), pi = s1[0], setPi = s1[1];
      var s2 = React.useState(-1), bi = s2[0], setBi = s2[1];          /* -1 — вся картина */
      var s3 = React.useState(false), run = s3[0], setRun = s3[1];
      var s4 = React.useState(null), sel = s4[0], setSel = s4[1];      /* { t: "node" | "fail", id } */
      var s5 = React.useState("how"), vmode = s5[0], setVmode = s5[1];  /* режим всей схемы: how — как работает, fail — где ломается */
      var s6 = React.useState(false), briefOn = s6[0], setBriefOn = s6[1];
      var hasFails = (D.fails || []).length > 0;
      React.useEffect(function () {   /* пришли по ссылке «на схеме» с шага кода */
        var f = modeApi.focus; modeApi.focus = null;
        if (f) { setPi(f.play); setBi(f.beat); setVmode(D.plays[f.play].fail ? "fail" : "how"); }
      }, []);
      var play = D.plays[pi], beats = play.beats, beat = bi >= 0 ? beats[bi] : null;
      var scene = beat ? (play.scene || "") : "";       /* сцена: набор узлов и связей; без проигрывания — основная */
      function vis(x) { return mapInScene(x, scene); }
      function isHot(id) { return !!beat && (beat.hot || []).indexOf(id) >= 0; }
      var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      React.useEffect(function () {
        if (!run) { return undefined; }
        var t = setTimeout(function () { if (bi >= beats.length - 1) { setRun(false); } else { setBi(bi + 1); } }, 5200);
        return function () { clearTimeout(t); };
      }, [run, bi, pi]);
      function step(d) { setRun(false); setBi(Math.max(-1, Math.min(beats.length - 1, bi + d))); }
      function toggle() { if (run) { setRun(false); return; } if (bi >= beats.length - 1) { setBi(0); } else if (bi < 0) { setBi(0); } setRun(true); }
      function pickPlay(i) { setPi(i); setBi(0); setRun(!calm); setSel(null); }
      function firstPlay(m) { for (var i = 0; i < D.plays.length; i++) { if (!!D.plays[i].fail === (m === "fail")) { return i; } } return 0; }
      function pickMode(m) { setVmode(m); setRun(false); setBi(-1); setSel(null); setPi(firstPlay(m)); }
      var failAt = {}; (D.fails || []).forEach(function (f) { failAt[f.at] = 1; });
      React.useEffect(function () {
        function onKey(ev) {
          var tg = ev.target && ev.target.tagName;
          if (tg === "INPUT" || tg === "TEXTAREA" || ev.metaKey || ev.ctrlKey || ev.altKey) { return; }
          if (document.getElementById("eng-search")) { return; }
          if (ev.code === "ArrowRight") { ev.preventDefault(); step(1); }
          else if (ev.code === "ArrowLeft") { ev.preventDefault(); step(-1); }
          else if (ev.code === "Space") { ev.preventDefault(); toggle(); }
          else if (ev.code === "Escape") { setSel(null); }
        }
        document.addEventListener("keydown", onKey);
        return function () { document.removeEventListener("keydown", onKey); };
      });
      function lit(id) { if (!beat) { return vmode !== "fail" || !!failAt[id]; } return (beat.on || []).indexOf(id) >= 0; }
      function ends(l) {
        var a = byId[l.a], b = byId[l.b];
        var pa = l.aAt || mapEdge(a, (l.bAt || [b.x + b.w / 2])[0], l.bAt ? l.bAt[1] : b.y + b.h / 2);
        var pb = l.bAt || mapEdge(b, pa[0], pa[1]);
        if (!l.aAt) { pa = mapEdge(a, pb[0], pb[1]); }
        return [pa, pb];
      }
      function linkPath(l) { var pe = ends(l); return "M" + [pe[0]].concat(l.via || []).concat([pe[1]]).map(function (q) { return q[0] + " " + q[1]; }).join(" L"); }
      function goCode(n) { modeApi.set("scheme", n); }
      function codeBtn(n, small) {
        if (!n) { return null; }
        var st = STEPS[n - 1];
        return e(M.Button, { size: "small", variant: small ? "text" : "outlined", className: "eng-map-code", sx: { textTransform: "none", mt: small ? 0 : 1.5, flexShrink: 0 }, onClick: function () { goCode(n); } },
          "В коде: шаг " + n + (st && st.short && !small ? " · " + st.short : ""));
      }
      /* ── картина ── */
      var kids = [];
      D.nodes.forEach(function (n) {
        if (!vis(n)) { return; }
        if (n.kind === "lanes") {
          var lg = lanesGeom(n), now = beat && beat.now !== undefined ? beat.now : null, lk = [];
          n.lanes.forEach(function (l) {
            var r = lg.rows[l.id];
            lk.push(e("rect", { key: "b" + l.id, x: lg.x0, y: r.y, width: n.w - n.lab, height: r.h, rx: 4, fill: "#f5f7fa" }));
            lk.push(e("text", { key: "t" + l.id, x: n.x, y: r.y + (l.sub ? r.h / 2 - 2 : r.h / 2 + 5), className: l.state ? "eng-map-sub" : "eng-map-label" }, l.title));
            if (l.sub) { lk.push(e("text", { key: "s" + l.id, x: n.x, y: r.y + r.h / 2 + 16, className: "eng-map-sub", style: { fontSize: 13 } }, l.sub)); }
          });
          n.segs.forEach(function (sg) {
            if (!vis(sg)) { return; }
            var q = lanesSeg(n, lg, sg), tn = LN.tone[sg.tone || "ink"], future = now !== null && sg.from >= now, cur = now !== null && sg.from < now && sg.to >= now;
            var pk = sel && sel.t === "seg" && sel.id === n.id + ":" + sg.id;
            lk.push(e("g", { key: "g" + sg.id, id: "map-" + n.id + "-" + sg.id, className: sg.info ? "eng-map-node" : undefined, opacity: future ? 0.22 : 1, tabIndex: sg.info ? 0 : undefined, role: sg.info ? "button" : undefined, "aria-label": sg.label,
                onClick: sg.info ? function () { setRun(false); setSel({ t: "seg", id: n.id + ":" + sg.id }); } : undefined,
                onKeyDown: sg.info ? function (ev) { if (ev.key === "Enter") { setSel({ t: "seg", id: n.id + ":" + sg.id }); } } : undefined },
              e("rect", { x: q.x, y: q.y, width: q.w, height: q.h, rx: 6, fill: tn[0], stroke: tn[1], strokeWidth: pk ? 3 : cur ? 2.4 : 1.3, strokeDasharray: sg.tone === "soft" ? "5 4" : undefined }),
              e("text", { x: q.x + q.w / 2, y: q.y + q.h / 2 + 5, textAnchor: "middle", className: "eng-map-sub", fill: tn[2], style: { fontWeight: cur ? 600 : 400 } }, sg.label)));
          });
          lk.push(e("text", { key: "ax", x: n.x + n.w, y: n.y + n.h - 2, textAnchor: "end", className: "eng-map-sub", style: { fontSize: 13 } }, n.axis || "время →"));
          if (now !== null) {
            var nx = lg.x0 + now * lg.u;
            lk.push(e("g", { key: "now", className: "eng-map-now", style: { transform: "translateX(" + nx + "px)" } },
              e("line", { x1: 0, x2: 0, y1: n.y + 14, y2: n.y + n.h - 18, stroke: "#1565c0", strokeWidth: 2 }),
              e("text", { x: 0, y: n.y + 10, textAnchor: "middle", className: "eng-map-sub", fill: "#1565c0", style: { fontWeight: 600, fontSize: 13 } }, "сейчас")));
          }
          kids.push(e("g", { key: n.id, id: "map-" + n.id }, lk));
          return;
        }
        if (n.kind === "table") {
          var tOn = lit(n.id), tHot = vmode === "fail" && failAt[n.id] && !beat, rows = (beat && beat.rows && beat.rows[n.id]) || n.rows, ty = n.y + TB.lab + TB.head, tk = [];
          tk.push(e("text", { key: "l", x: n.x, y: n.y + 17, className: "eng-map-label" + (n.info ? " eng-map-click" : ""), tabIndex: n.info ? 0 : undefined, role: n.info ? "button" : undefined,
            onClick: n.info ? function () { setRun(false); setSel({ t: "node", id: n.id }); } : undefined,
            onKeyDown: n.info ? function (ev) { if (ev.key === "Enter") { setSel({ t: "node", id: n.id }); } } : undefined }, n.label));
          n.cols.forEach(function (c) {
            tk.push(e("text", { key: "h" + c.id, id: "map-" + n.id + "-" + c.id, x: c.x + c.w / 2, y: n.y + TB.lab + 17, textAnchor: "middle", className: "eng-map-sub" + (c.info ? " eng-map-click" : ""),
              tabIndex: c.info ? 0 : undefined, role: c.info ? "button" : undefined,
              onClick: c.info ? function () { setRun(false); setSel({ t: "col", id: n.id + ":" + c.id }); } : undefined,
              onKeyDown: c.info ? function (ev) { if (ev.key === "Enter") { setSel({ t: "col", id: n.id + ":" + c.id }); } } : undefined }, c.title));
          });
          tk.push(e("rect", { key: "box", x: n.x, y: ty, width: n.w, height: rows.length * n.rh, rx: 6, fill: "#ffffff", stroke: tHot ? "#d32f2f" : "#5f6b7a", strokeWidth: tHot ? 2.4 : 1.4 }));
          rows.forEach(function (row, r) {
            var ry = ty + r * n.rh, rHot = isHot(n.id + ":" + r);
            if (rHot) { tk.push(e("rect", { key: "rh" + r, x: n.x + 1, y: ry + 1, width: n.w - 2, height: n.rh - 2, rx: 5, fill: "#e3f2fd" })); }
            if (r > 0) { tk.push(e("line", { key: "rl" + r, x1: n.x, x2: n.x + n.w, y1: ry, y2: ry, stroke: "#cbd2d9", strokeWidth: 1 })); }
            tk.push(e("text", { key: "ri" + r, x: n.x + (n.iw || TB.idx) / 2, y: ry + n.rh / 2 + 5, textAnchor: "middle", className: "eng-map-sub" }, n.idx ? n.idx[r] : r));
            n.cols.forEach(function (c, k) {
              var v = mapCell(row[k] === undefined ? "" : row[k]), cHot = isHot(n.id + ":" + r + ":" + k);
              if (v.bad || v.good || cHot) { tk.push(e("rect", { key: "c" + r + "-" + k + (row[k] || ""), className: "eng-map-item", x: c.x + 3, y: ry + 4, width: c.w - 6, height: n.rh - 8, rx: 5,
                fill: v.bad ? "#fdecea" : v.good ? "#e8f5e9" : "#bbdefb", stroke: v.bad ? "#d32f2f" : v.good ? "#2e7d32" : "#1565c0", strokeWidth: 1.2 })); }
              tk.push(e("text", { key: "t" + r + "-" + k, x: c.x + c.w / 2, y: ry + n.rh / 2 + 5, textAnchor: "middle", className: "eng-map-chip", fill: v.bad ? "#b71c1c" : v.good ? "#1b5e20" : "#1f2933" }, v.txt));
            });
          });
          tk.push(e("line", { key: "vl", x1: n.x + (n.iw || TB.idx), x2: n.x + (n.iw || TB.idx), y1: ty, y2: ty + rows.length * n.rh, stroke: "#cbd2d9", strokeWidth: 1 }));
          kids.push(e("g", { key: n.id, id: "map-" + n.id, className: "eng-map-table", opacity: tOn ? 1 : 0.5 }, tk));
          return;
        }
        var c = MAPC[n.kind || "ink"], on = lit(n.id), picked = sel && sel.t === "node" && sel.id === n.id, frame = n.kind === "frame", minor = n.kind === "minor";
        var hot = vmode === "fail" && failAt[n.id] && !beat;
        var items = (beat && beat.items && beat.items[n.id]) || n.items || [], inner = [];
        inner.push(e("rect", { key: "r", x: n.x, y: n.y, width: n.w, height: n.h, rx: 10, fill: c[0], stroke: hot ? "#d32f2f" : c[1], strokeWidth: picked ? 3 : hot ? 2.4 : frame || minor ? 1 : 1.6, strokeDasharray: frame ? "6 5" : undefined }));
        if (frame) { inner.push(e("text", { key: "t", x: n.x + 14, y: n.y + 22, className: "eng-map-sub" }, n.label)); }
        else {
          inner.push(e("text", { key: "t", x: n.x + n.w / 2, y: n.y + 24, textAnchor: "middle", className: minor ? "eng-map-label minor" : "eng-map-label" }, n.label));
          (n.foot || []).forEach(function (ft, i) {
            var fy = n.y + n.h - 12 - ((n.foot.length - 1 - i) * 20);
            inner.push(e("text", { key: "f" + i, x: n.x + n.w / 2, y: fy, textAnchor: "middle", className: "eng-map-foot" }, ft));
          });
          if (n.foot) { inner.push(e("line", { key: "fl", x1: n.x + 12, x2: n.x + n.w - 12, y1: n.y + n.h - 12 - n.foot.length * 20 + 2, y2: n.y + n.h - 12 - n.foot.length * 20 + 2, stroke: c[1], strokeWidth: 0.8, opacity: 0.45 })); }
          if (n.sub) { inner.push(e("text", { key: "s", x: n.x + n.w / 2, y: n.y + 44, textAnchor: "middle", className: "eng-map-sub" }, n.sub)); }
          items.forEach(function (it, i) {
            var bad = it.charAt(0) === "!", good = it.charAt(0) === "+", txt = bad || good ? it.slice(1) : it, iy = n.y + 58 + i * 28;
            inner.push(e("g", { key: "i" + i + it, className: "eng-map-item" },
              e("rect", { x: n.x + 12, y: iy, width: n.w - 24, height: 23, rx: 5, fill: bad ? "#fdecea" : good ? "#e8f5e9" : "#ffffff", stroke: bad ? "#d32f2f" : good ? "#2e7d32" : "#9aa5b1", strokeWidth: 1.2 }),
              e("text", { x: n.x + n.w / 2, y: iy + 16.5, textAnchor: "middle", className: "eng-map-chip", fill: bad ? "#b71c1c" : good ? "#1b5e20" : "#1f2933", textDecoration: bad ? "line-through" : undefined }, txt)));
          });
        }
        kids.push(e("g", { key: n.id, id: "map-" + n.id, className: "eng-map-node" + (frame ? " frame" : ""), opacity: on || frame ? 1 : 0.5, tabIndex: frame || !n.info ? undefined : 0, role: frame || !n.info ? undefined : "button", "aria-label": n.label,
          onClick: frame || !n.info ? undefined : function () { setRun(false); setSel({ t: "node", id: n.id }); },
          onKeyDown: frame || !n.info ? undefined : function (ev) { if (ev.key === "Enter") { setSel({ t: "node", id: n.id }); } } }, inner));
      });
      D.links.forEach(function (l) {
        if (!vis(l)) { return; }
        if (l.dyn && !(beat ? (beat.on || []).indexOf(l.id) >= 0 : l.base)) { return; }
        var pe = ends(l), a = pe[0], b = pe[1], on = l.dyn && !beat ? vmode !== "fail" : lit(l.id), col = l.tone === "err" ? "#d32f2f" : l.tone === "ok" ? "#2e7d32" : beat && on ? "#1565c0" : "#5f6b7a";
        var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, lw = l.label ? l.label.length * 7.4 + 12 : 0;
        kids.push(e("g", { key: l.id, opacity: on ? 1 : 0.35, className: "eng-map-link" },
          e("path", { d: linkPath(l), fill: "none", stroke: col, strokeWidth: beat && on ? 2.6 : 1.6, strokeDasharray: l.dashed ? "6 5" : undefined, markerEnd: "url(#map-arrow-" + (l.tone === "err" ? "e" : l.tone === "ok" ? "o" : beat && on ? "p" : "n") + ")" }),
          l.label ? e("rect", { x: mx - lw / 2 + (l.dx || 0), y: my - 11 + (l.dy || 0), width: lw, height: 21, rx: 4, fill: "#ffffff" }) : null,
          l.label ? e("text", { x: mx + (l.dx || 0), y: my + 4.5 + (l.dy || 0), textAnchor: "middle", className: "eng-map-sub", fill: col }, l.label) : null));
      });
      if (beat && beat.move) {
        var ml = D.links.filter(function (l) { return l.id === beat.move.link; })[0], tw = beat.move.label.length * 7.6 + 16;
        var path = linkPath(ml);
        kids.push(e("g", { key: "tok" + pi + "-" + bi, className: "eng-map-token", opacity: calm ? 0 : undefined },
          calm ? null : e("animateMotion", { dur: "1.8s", begin: "0s", fill: "freeze", path: path, calcMode: "spline", keyTimes: "0;1", keySplines: "0.4 0 0.2 1" }),
          calm ? null : e("animate", { attributeName: "opacity", values: "1;1;0", keyTimes: "0;0.8;1", dur: "2.4s", begin: "0s", fill: "freeze" }),
          e("rect", { x: -tw / 2, y: -13, width: tw, height: 26, rx: 13, fill: "#1565c0" }),
          e("text", { x: 0, y: 5, textAnchor: "middle", className: "eng-map-chip", fill: "#ffffff" }, beat.move.label)));
      }
      (D.fails || []).forEach(function (f) {
        if (!vis(byId[f.at]) || ((f.xy || f.lane) && beat)) { return; }
        var n = byId[f.at], fx = f.xy ? f.xy[0] : n.x + n.w - 6, fy = f.xy ? f.xy[1] : n.y + (n.kind === "table" ? TB.lab + TB.head : 6);
        if (f.lane) { var fg = lanesGeom(n), fr = fg.rows[f.lane]; fx = fg.x0 - 18; fy = fr.y + fr.h / 2; }
        var picked = sel && sel.t === "fail" && sel.id === f.id;
        kids.push(e("g", { key: f.id, id: "map-" + f.id, className: "eng-map-fail", tabIndex: 0, role: "button", "aria-label": "Где ломается: " + f.title,
          onClick: function () { setRun(false); setSel({ t: "fail", id: f.id }); }, onKeyDown: function (ev) { if (ev.key === "Enter") { setSel({ t: "fail", id: f.id }); } } },
          e("circle", { cx: fx, cy: fy, r: picked ? 14 : 12, fill: "#d32f2f", stroke: "#ffffff", strokeWidth: 2 }),
          e("text", { x: fx, y: fy + 5.5, textAnchor: "middle", fill: "#ffffff", style: { fontSize: 16, fontWeight: 700 } }, "!")));
      });
      function marker(id, col) { return e("marker", { key: id, id: "map-arrow-" + id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, e("path", { d: "M0 0 L10 5 L0 10 z", fill: col })); }
      var svg = e("svg", { viewBox: "0 0 " + W + " " + H, id: "eng-map", role: "img", "aria-label": "Схема: " + PAGE.title, style: { width: "100%", height: "auto", display: "block", maxHeight: "calc(100vh - 330px)" } },
        e("defs", null, marker("n", "#5f6b7a"), marker("p", "#1565c0"), marker("e", "#d32f2f"), marker("o", "#2e7d32")), kids);
      /* ── правая карточка ── */
      var info = null, node = sel && sel.t === "node" ? byId[sel.id] : null;
      if (sel && sel.t === "col") {
        var cp = sel.id.split(":"), cc = byId[cp[0]].cols.filter(function (c) { return c.id === cp[1]; })[0];
        node = { id: "", label: cc.title, info: cc.info };
      }
      if (sel && sel.t === "seg") {
        var sp = sel.id.split(":"), sgn = byId[sp[0]].segs.filter(function (x) { return x.id === sp[1]; })[0];
        node = { id: "", label: sgn.label, info: sgn.info };
      }
      var fail = sel && sel.t === "fail" ? (D.fails || []).filter(function (f) { return f.id === sel.id; })[0] : null;
      function paras(list) { return (list || []).map(function (t, i) { return e(M.Typography, { key: i, variant: "body1", sx: { mt: 1, lineHeight: 1.55 } }, rich(t)); }); }
      function back() { return e(M.Link, { component: "button", variant: "body2", underline: "hover", id: "eng-map-back", onClick: function () { setSel(null); } }, "← вся схема"); }
      if (node) {
        var nf = (D.fails || []).filter(function (f) { return f.at === node.id; });
        info = e(React.Fragment, null, back(),
          e(M.Typography, { variant: "overline", color: "primary", component: "div", sx: { mt: 1, lineHeight: 1.4 } }, "Часть схемы"),
          e(M.Typography, { variant: "h6", component: "h2", sx: { fontSize: 20 } }, node.info.title || node.label), paras(node.info.p),
          nf.map(function (f) { return e(M.Alert, { key: f.id, severity: "error", variant: "outlined", sx: { mt: 1.5, cursor: "pointer" }, onClick: function () { setSel({ t: "fail", id: f.id }); } }, "Где ломается: " + f.title); }),
          codeBtn(node.info.step),
          node.info.src ? e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 1.5 } }, rich(node.info.src)) : null);
      } else if (fail) {
        info = e(React.Fragment, null, back(),
          e(M.Typography, { variant: "overline", color: "error", component: "div", sx: { mt: 1, lineHeight: 1.4 } }, "Где ломается"),
          e(M.Typography, { variant: "h6", component: "h2", sx: { fontSize: 20 } }, fail.title), paras(fail.p), codeBtn(fail.step),
          fail.src ? e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 1.5 } }, rich(fail.src)) : null);
      } else {
        var failList = (D.fails || []).map(function (f, k) {
          return e(M.Box, { key: f.id, className: "eng-map-failrow", onClick: function () { setRun(false); setSel({ t: "fail", id: f.id }); } },
            e("span", { className: "eng-map-bang" }, "!"),
            e(M.Box, null, e(M.Typography, { variant: "body1", component: "div", sx: { fontWeight: 500 } }, f.title),
              f.main ? e(M.Typography, { variant: "caption", color: "text.secondary", component: "div" }, "главный сбой: есть проигрывание") : null)); });
        info = vmode === "fail" ? e(React.Fragment, null,
          e(M.Typography, { variant: "overline", color: "error", component: "div", sx: { lineHeight: 1.4 } }, "Где ломается"),
          e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 0.5, mb: 1 } }, "Места сбоев подсвечены на схеме. Щёлкните сбой, чтобы увидеть причину, признаки и что делать."),
          failList,
          D.src ? e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 2 } }, rich(D.src)) : null)
        : e(React.Fragment, null,
          e(M.Typography, { variant: "overline", color: "primary", component: "div", sx: { lineHeight: 1.4 } }, "Коротко"),
          e(M.Typography, { variant: "body1", sx: { mt: 0.5, lineHeight: 1.55, fontWeight: 500 } }, rich(D.lead)),
          (D.rules || []).length ? e(M.Box, { component: "ol", id: "eng-map-rules", sx: { pl: 2.5, mt: 1.5, mb: 0, "& li": { mb: 1, lineHeight: 1.5 } } },
            D.rules.map(function (r, k) { return e("li", { key: k }, e(M.Typography, { variant: "body1", component: "span" }, rich(r))); })) : null,
          PAGE.brief && PAGE.brief.length ? e(M.Link, { component: "button", variant: "body2", underline: "hover", id: "eng-map-brief", sx: { mt: 1 }, onClick: function () { setBriefOn(!briefOn); } }, briefOn ? "Скрыть ответ за 30 секунд" : "Ответ за 30 секунд") : null,
          briefOn ? PAGE.brief.map(function (b, k) { return e(M.Typography, { key: k, variant: "body2", sx: { mt: 1, lineHeight: 1.55 } }, rich(b.text)); }) : null,
          e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 2 } }, "Определение части — по щелчку на схеме. Пробел — проиграть, ← → — по кадрам."),
          D.src ? e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 1 } }, rich(D.src)) : null);
      }
      /* ── соседние темы ── */
      var needs = (ME.needs || []).filter(pageBySlug), next = SITE.pages.filter(function (p) { return (p.needs || []).indexOf(ME.slug) >= 0; }).map(function (p) { return p.slug; });
      function side(title, list, right) {
        if (!list.length) { return e(M.Box, null); }
        return e(M.Box, { sx: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.75, justifyContent: right ? "flex-end" : "flex-start", minWidth: 0 } },
          e(M.Typography, { variant: "body2", color: "text.secondary" }, title),
          list.slice(0, 4).map(function (sl) { var p = pageBySlug(sl); return e(M.Chip, { key: sl, component: "a", href: pageHref(p), clickable: true, size: "small", variant: "outlined", color: "primary", label: (right ? "" : "← ") + p.title + (right ? " →" : "") }); }));
      }
      return e(M.Box, { id: "eng-mapview", sx: { display: "flex", gap: 2, p: 2, alignItems: "stretch" } },
        e(M.Paper, { variant: "outlined", sx: { flexGrow: 1, minWidth: 0, p: 2, display: "flex", flexDirection: "column" } },
          e(M.Stack, { direction: "row", alignItems: "center", sx: { gap: 1, flexWrap: "wrap", mb: 1 } },
            hasFails ? e(M.ToggleButtonGroup, { value: vmode, exclusive: true, size: "small", id: "eng-map-mode", sx: { "& .MuiToggleButton-root": { textTransform: "none", py: 0.25, px: 1.25 } },
                onChange: function (ev, v) { if (v) { pickMode(v); } } },
              e(M.ToggleButton, { value: "how", color: "primary" }, "Как работает"), e(M.ToggleButton, { value: "fail", color: "error" }, "Где ломается")) : null,
            e(M.Typography, { variant: "body2", color: "text.secondary", sx: { ml: hasFails ? 1 : 0 } }, "Проиграть:"),
            e(M.ToggleButtonGroup, { value: bi >= 0 ? pi : null, exclusive: true, size: "small", color: vmode === "fail" ? "error" : "primary", id: "eng-map-plays", sx: { "& .MuiToggleButton-root": { textTransform: "none", py: 0.25, px: 1.25 } },
                onChange: function (ev, v) { if (v !== null) { pickPlay(v); } else { pickPlay(pi); } } },
              D.plays.map(function (p, i) { return !!p.fail === (vmode === "fail") ? e(M.ToggleButton, { key: p.id, value: i }, p.title) : null; })),
            e(M.Box, { sx: { flexGrow: 1 } }),
            e(M.Button, { size: "small", id: "eng-map-all", disabled: bi < 0, sx: { textTransform: "none" }, onClick: function () { setRun(false); setBi(-1); } }, "Вся картина")),
          svg,
          e(M.Box, { id: "eng-map-cap", sx: { mt: 1, minHeight: 92, borderTop: 1, borderColor: "divider", pt: 1.25 } },
            beat ? e(React.Fragment, null,
              e(M.Stack, { direction: "row", alignItems: "center", sx: { gap: 1 } },
                e(M.IconButton, { size: "small", "aria-label": "Предыдущий кадр", onClick: function () { step(-1); } }, e(M.SvgIcon, { fontSize: "small" }, e("path", { d: "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" }))),
                e(M.Button, { size: "small", variant: "contained", disableElevation: true, id: "eng-map-play", sx: { textTransform: "none", minWidth: 96 }, onClick: toggle }, run ? "Пауза" : bi >= beats.length - 1 ? "Сначала" : "Играть"),
                e(M.IconButton, { size: "small", "aria-label": "Следующий кадр", disabled: bi >= beats.length - 1, onClick: function () { step(1); } }, e(M.SvgIcon, { fontSize: "small" }, e("path", { d: "M10 6 8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z" }))),
                e(M.Typography, { variant: "body2", color: "text.secondary", id: "eng-map-count" }, play.title + " · кадр " + (bi + 1) + " из " + beats.length),
                e(M.Box, { sx: { flexGrow: 1 } }), codeBtn(beat.step, true)),
              e(M.Typography, { variant: "body1", sx: { mt: 0.75, lineHeight: 1.5, maxWidth: "95ch" } }, rich(beat.text)))
            : e(M.Stack, { direction: "row", alignItems: "center", sx: { gap: 1.5 } },
                e(M.Button, { variant: "contained", disableElevation: true, id: "eng-map-play", sx: { textTransform: "none" }, onClick: function () { pickPlay(pi); } }, "Проиграть: " + play.title),
                e(M.Typography, { variant: "body2", color: "text.secondary" }, vmode === "fail" ? "Подсвечены места, где механизм ломается." : "Вся картина целиком. Проигрывание покажет по кадрам, что куда идёт."))),
          e(M.Box, { id: "eng-map-near", sx: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mt: 1, pt: 1, borderTop: 1, borderColor: "divider" } }, side("Опирается на", needs, false), side("Дальше", next, true))),
        e(M.Paper, { variant: "outlined", id: "eng-map-info", sx: { width: 360, flexShrink: 0, p: 2.5, alignSelf: "flex-start", maxHeight: "calc(100vh - 100px)", overflowY: "auto" } }, info,
          e(M.Button, { fullWidth: true, variant: "outlined", sx: { textTransform: "none", mt: 2.5 }, id: "eng-map-tocode", onClick: function () { goCode(1); } }, "Разобрать по коду, шаг за шагом")));
    }

    function Topic() {
      var s = React.useState(function () {
        var h = location.hash.slice(1);
        return h === "razbor" ? "article" : h === "trenirovka" ? "train" : h === "kod" || /^\d+$/.test(h) ? "scheme" : MAPD ? "map" : "scheme";
      }), mode = s[0], setM = s[1];
      modeApi.mode = mode;
      modeApi.set = function (m, step) {
        if (m === "map") { modeApi.focus = step && typeof step === "object" ? step : null; }
        var tail = m === "article" ? "#razbor" : m === "train" ? "#trenirovka" : m === "scheme" ? (step ? "#" + step : MAPD ? "#kod" : "") : "";
        try { history.replaceState(null, "", location.pathname + location.search + tail); } catch (err) {}
        window.scrollTo(0, 0); setM(m);
      };
      if (mode === "scheme") { return e(Lesson); }
      return e(Shell, { bar: e(React.Fragment, null, e(Crumbs),
          e(M.Typography, { variant: "h6", component: "h1", noWrap: true, sx: { fontSize: 18, minWidth: 0 } }, PAGE.title),
          e(M.Box, { sx: { flexGrow: 1 } }), e(Neighbors), e(Marks)) },
        mode === "map" ? e(MapView) : mode === "article" ? e(ArticleView) : e(Train, { key: "t" }));
    }

    /* ───────────── Страница «Тренировка» (train.html): экзамен, повторение по расписанию, слабые места, «что спросят» ─────────────
       Данные — window.BANK из assets/bank.js. Состояние вопросов то же, что на страницах тем: localStorage "dotnet-q". */
    var TRAIN_URL = ROOT + "train.html";
    function bankAll() {
      return (window.BANK ? window.BANK.items : []).filter(function (x) { var pg = pageBySlug(x.s); return !pg || !pg.hidden; }).map(function (x) {
        return x.k === "o" ? { id: x.id, kind: "open", q: x.q, html: x.a, art: x.art, level: x.lv, slug: x.s }
          : { id: x.id, kind: "choice", q: x.q, code: x.code, opts: x.opts, ok: x.ok, why: x.why, slug: x.s };
      });
    }
    function shuffled(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    /* Экзамен: случайные разборы; с «цепочками» за главным вопросом сразу идут его уточнения; примерно каждый третий вопрос — с вариантами. */
    function makeExam(pool, n, chain) {
      var open = pool.filter(function (x) { return x.kind === "open"; }), choice = shuffled(pool.filter(function (x) { return x.kind === "choice"; })), out = [], used = {};
      function add(x) { if (x && !used[x.id] && out.length < n) { used[x.id] = 1; out.push(x); } }
      var arts = {}; open.forEach(function (x) { (arts[x.art] = arts[x.art] || []).push(x); });
      var order = shuffled(Object.keys(arts)), singles = shuffled(open), ci = 0, k = 0;
      while (out.length < n && (chain ? k < order.length : k < singles.length)) {
        if (chain) { arts[order[k]].slice(0, 3).forEach(add); } else { add(singles[k]); }
        k++;
        if (out.length % 3 === 2 && ci < choice.length) { add(choice[ci++]); }
      }
      while (out.length < n && ci < choice.length) { add(choice[ci++]); }
      return out;
    }
    function Trainer() {
      var q = useQ(), all = React.useMemo(bankAll, []), B = window.BANK;
      var s1 = React.useState(null), run = s1[0], setRun = s1[1];
      var s2 = React.useState(0), tab = s2[0], setTab = s2[1];
      var s3 = React.useState({}), off = s3[0], setOff = s3[1];           /* выключенные разделы */
      var s4 = React.useState(20), count = s4[0], setCount = s4[1];
      var s5 = React.useState(true), chain = s5[0], setChain = s5[1];
      var s6 = React.useState(false), more = s6[0], setMore = s6[1];
      var now = Date.now(), weakSet = {}; B.weak.forEach(function (s) { weakSet[s] = 1; });
      function secId(x) { var p = pageBySlug(x.slug || x.s); return p ? p.sec : ""; }
      var due = all.filter(function (x) { var t = q[x.id]; return t && t.due && t.due <= now; });
      var marked = all.filter(function (x) { var t = q[x.id]; return t && t.mark; });
      var weak = all.filter(function (x) { var t = q[x.id] || {}; return t.mark || t.last === "miss" || t.last === "part" || (weakSet[x.slug] && x.kind === "open" && x.level === 0); });
      var pool = all.filter(function (x) { return !off[secId(x)]; });
      function start(title, list) { if (list.length) { window.scrollTo(0, 0); setRun({ title: title, list: list, key: Date.now() }); } }
      var bar = e(React.Fragment, null,
        e(M.Typography, { variant: "h6", component: "h1", noWrap: true, sx: { mr: 1, fontSize: 18 } }, "Тренировка"),
        e(M.Box, { sx: { flexGrow: 1 } }),
        run ? e(M.Button, { size: "small", color: "inherit", sx: { textTransform: "none" }, onClick: function () { setRun(null); } }, "Выйти из прогона") : null);
      if (run) { return e(Shell, { bar: bar }, e(Train, { key: run.key, list: run.list, title: run.title, onExit: function () { setRun(null); } })); }
      function card(id, title, n, text, btn, onClick, tone) {
        return e(M.Paper, { variant: "outlined", sx: { p: 2.5, display: "flex", flexDirection: "column" }, id: id },
          e(M.Typography, { variant: "overline", color: "text.secondary" }, title),
          e(M.Typography, { variant: "h3", component: "div", sx: { fontWeight: 500, lineHeight: 1.1, color: n && tone ? tone : "text.primary" } }, n),
          e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 0.5, mb: 2, flexGrow: 1 } }, text),
          e(M.Button, { variant: n ? "contained" : "outlined", disabled: !n, disableElevation: true, sx: { textTransform: "none", alignSelf: "flex-start" }, onClick: onClick }, btn));
      }
      var top = B.top.filter(function (t) { return !off[secId(t)]; });
      return e(Shell, { bar: bar },
        e(M.Container, { maxWidth: "md", sx: { py: 3 } },
          e(M.Tabs, { value: tab, onChange: function (ev, v) { setTab(v); }, sx: { mb: 2, minHeight: 40 } },
            e(M.Tab, { label: "Тренировка", sx: { minHeight: 40, textTransform: "none" } }),
            e(M.Tab, { label: "Что скорее всего спросят", sx: { minHeight: 40, textTransform: "none" }, id: "eng-tab-top" })),
          e(M.Stack, { direction: "row", sx: { gap: 0.75, flexWrap: "wrap", mb: 2 } },
            SITE.sections.filter(function (s) { return s.id !== "routes"; }).map(function (s) {
              var on = !off[s.id];
              return e(M.Chip, { key: s.id, label: s.name, size: "small", color: on ? "primary" : "default", variant: on ? "filled" : "outlined", className: "eng-sec-chip",
                onClick: function () { setOff(function (o) { var n = {}, x; for (x in o) { n[x] = o[x]; } n[s.id] = !o[s.id]; return n; }); } });
            })),
          tab === 0 ? e(React.Fragment, null,
            e(M.Box, { sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" }, gap: 2, mb: 2 } },
              card("eng-due", "Повторить сегодня", due.length, "Вопросы, у которых подошёл срок: промахи возвращаются назавтра, верные ответы — через 1, 3, 7 и 14 дней.", "Повторить", function () { start("Повторение", shuffled(due).slice(0, 40)); }, "primary.main"),
              card("eng-weak", "Слабые места", weak.length, "Отмеченные флажком, отвеченные неверно или частично и главные вопросы тем из списка «Мои ошибки».", "Тренировать", function () { start("Слабые места", shuffled(weak).slice(0, count)); }, "error.main"),
              card("eng-marked", "Отмечено «повторить»", marked.length, "Вопросы с флажком. Флажок ставится на вопросе в разборе, в тренировке или на итоге прогона.", "Пройти отмеченные", function () { start("Отмеченные", shuffled(marked).slice(0, 40)); })),
            e(M.Paper, { variant: "outlined", sx: { p: 2.5 }, id: "eng-exam" },
              e(M.Typography, { variant: "overline", color: "text.secondary" }, "Экзамен из случайных вопросов"),
              e(M.Typography, { variant: "body1", sx: { mb: 1.5 } }, "В выбранных разделах " + pool.length + " вопросов: открытые из справочника и с вариантами из тестов схем. Разделы выбираются чипами выше."),
              e(M.Stack, { direction: "row", alignItems: "center", sx: { gap: 2, flexWrap: "wrap" } },
                e(M.ToggleButtonGroup, { value: count, exclusive: true, size: "small", onChange: function (ev, v) { if (v) { setCount(v); } } },
                  [10, 20, 30, 50].map(function (n) { return e(M.ToggleButton, { key: n, value: n, sx: { textTransform: "none", px: 1.5 } }, n + " вопросов"); })),
                e(M.FormControlLabel, { control: e(M.Switch, { checked: chain, size: "small", onChange: function (ev) { setChain(ev.target.checked); } }), label: "цепочками: вопрос и его уточнения подряд" }),
                e(M.Button, { variant: "contained", disableElevation: true, sx: { textTransform: "none" }, id: "eng-exam-go", disabled: !pool.length, onClick: function () { start("Экзамен", makeExam(pool, count, chain)); } }, "Начать экзамен"))),
            e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 2 } }, "Оценки и расписание хранятся в этом браузере. Перенести на другое устройство: на любой странице темы, вкладка «Разбор», блок «Отметки на другом устройстве»."))
          : e(React.Fragment, null,
            e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mb: 1.5 } }, "Частота вопроса по базе hacksobesov, как она записана в справочнике. Это не предсказание, а статистика: чем выше процент, тем чаще вопрос встречается на собеседованиях. Число справа — сколько уточняющих вопросов идёт следом."),
            e(M.Paper, { variant: "outlined" }, e(M.List, { disablePadding: true }, (more ? top : top.slice(0, 40)).map(function (t, i, arr) {
              var p = pageBySlug(t.s), st = q[t.num + ":0"], sec = p ? secOf(p) : null;
              return e(M.ListItem, { key: t.num, divider: i < arr.length - 1, sx: { gap: 1.5, py: 0.75 }, className: "eng-top-row" },
                e(M.Box, { sx: { width: 52, flexShrink: 0 } },
                  e(M.Typography, { variant: "body1", sx: { fontWeight: 500 } }, t.p + "%"),
                  e(M.LinearProgress, { variant: "determinate", value: t.p, sx: { height: 4, borderRadius: 2, bgcolor: "action.hover" } })),
                e(M.ListItemText, { sx: { minWidth: 0, m: 0 }, primary: p ? e(M.Link, { href: pageHref(p) + "#razbor", underline: "hover" }, t.t) : t.t,
                  secondary: (sec ? sec.name : "") + (st && st.last ? " · в прошлый раз " + (st.last === "ok" ? "верно" : st.last === "part" ? "частично" : "мимо") : "") }),
                e(M.Tooltip, { title: "Уточняющих вопросов следом" }, e(M.Chip, { size: "small", variant: "outlined", label: "+" + t.f })),
                e(MarkBtn, { id: t.num + ":0", st: st }));
            }))),
            top.length > 40 && !more ? e(M.Button, { sx: { mt: 1.5, textTransform: "none" }, onClick: function () { setMore(true); } }, "Показать все " + top.length) : null)));
    }

    /* ───────────── Главная: разделы → темы → страницы ───────────── */
    function Keycap(props) {
      return e(M.Box, { component: "kbd", sx: { fontFamily: "inherit", fontSize: 12, lineHeight: "20px", px: 0.75, minWidth: 22, textAlign: "center", display: "inline-block",
        border: 1, borderColor: "divider", borderBottomWidth: 2, borderRadius: 1, bgcolor: "background.paper", color: "text.primary" } }, props.children);
    }
    function Index() {
      var marks = useMarks();
      var doneCount = doneIn(SITE.pages, marks), total = SITE.pages.length;
      var again = SITE.pages.filter(function (p) { return marks[p.slug] === "again"; });
      var recent = [];
      try { recent = (JSON.parse(localStorage.getItem("dotnet-recent") || "[]") || []).map(pageBySlug).filter(Boolean); } catch (err) {}
      var last = recent[0] || null, first = SITE.pages[0];
      var lastTopic = last ? topicOf(last) : null;
      function small(list, showMark) {
        return e(M.Paper, { variant: "outlined" }, e(M.List, { disablePadding: true }, list.map(function (p, i) {
          var sec = secOf(p), tp = topicOf(p);
          return e(M.ListItemButton, { key: p.slug, component: "a", href: pageHref(p), divider: i < list.length - 1, sx: { py: 1 } },
            e(M.ListItemText, { primary: p.title, secondary: (sec ? sec.name : "") + " › " + (tp ? tp.name : ""), sx: { m: 0, minWidth: 0 },
              primaryTypographyProps: { noWrap: true }, secondaryTypographyProps: { noWrap: true } }),
            showMark ? e(Dot, { mark: marks[p.slug] }) : null);
        })));
      }
      function block(title, hint, list, empty, showMark) {
        return e(M.Box, { component: "section", sx: { minWidth: 0 } },
          e(M.Stack, { direction: "row", alignItems: "baseline", sx: { gap: 1, mb: 1 } },
            e(M.Typography, { variant: "subtitle1", component: "h2", sx: { fontWeight: 500 } }, title),
            list.length ? e(M.Typography, { variant: "body2", color: "text.secondary" }, hint) : null),
          list.length ? small(list, showMark)
            : e(M.Paper, { variant: "outlined", sx: { p: 2, borderStyle: "dashed", bgcolor: "transparent" } }, e(M.Typography, { variant: "body2", color: "text.secondary" }, empty)));
      }
      return e(Shell, { bar: e(React.Fragment, null,
          e(M.Typography, { variant: "h6", component: "h1", noWrap: true, sx: { mr: 1, fontSize: 18 } }, SITE.title),
          e(M.Box, { sx: { flexGrow: 1 } })) },
        e(M.Container, { maxWidth: "md", sx: { py: 4 } },
          e(M.Paper, { variant: "outlined", sx: { p: 3, mb: 2 } },
            e(M.Stack, { direction: { xs: "column", sm: "row" }, alignItems: { sm: "center" }, sx: { gap: 3 } },
              e(M.Box, { sx: { flexGrow: 1, minWidth: 0 } },
                e(M.Typography, { variant: "body2", color: "text.secondary" }, SITE.sub),
                e(M.Stack, { direction: "row", alignItems: "baseline", sx: { gap: 1, mt: 1 } },
                  e(M.Typography, { variant: "h3", component: "div", sx: { fontWeight: 500, lineHeight: 1 } }, doneCount),
                  e(M.Typography, { variant: "body1", color: "text.secondary" }, "из " + total + " страниц пройдено")),
                e(M.LinearProgress, { variant: "determinate", value: total ? doneCount / total * 100 : 0, color: "success", sx: { mt: 1.5, height: 8, borderRadius: 4, bgcolor: "action.hover" } })),
              e(M.Box, { sx: { flexShrink: 0, maxWidth: { sm: 300 }, textAlign: { sm: "right" } } },
                e(M.Button, { component: "a", href: pageHref(last || first), variant: "contained", disableElevation: true, size: "large", endIcon: icon("fwd"), id: "eng-continue",
                  sx: { textTransform: "none" } }, last ? "Продолжить" : "Начать"),
                e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 } }, (last || first).title + (lastTopic ? " · " + lastTopic.name : ""))))),
          e(M.Box, { sx: { mb: 2 } }, e(SearchBox, { inline: true, id: "eng-find-input" })),
          e(M.Paper, { variant: "outlined", sx: { p: 2, mb: 4, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }, id: "eng-home-train" },
            e(M.Box, { sx: { flexGrow: 1, minWidth: 240 } },
              e(M.Typography, { variant: "body1", sx: { fontWeight: 500 } }, "Тренировка"),
              e(M.Typography, { variant: "body2", color: "text.secondary" }, dueCount() ? "Пора повторить вопросов: " + dueCount() + ". Экзамен, слабые места и рейтинг «что спросят»." : "Экзамен из случайных вопросов, повторение по расписанию, слабые места, рейтинг «что скорее всего спросят».")),
            e(M.Button, { component: "a", href: ROOT + "train.html", variant: "outlined", endIcon: icon("fwd"), sx: { textTransform: "none", flexShrink: 0 } }, "Открыть")),
          e(M.Box, { sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: 3, alignItems: "start" } },
            block("Повторить", String(again.length), again, "Здесь собираются страницы с отметкой «Повторить». Отметка ставится в шапке страницы."),
            block("Недавние", "", recent.slice(0, 5), "Здесь появятся последние открытые страницы.", true)),
          e(M.Stack, { direction: "row", sx: { gap: 2.5, mt: 4, flexWrap: "wrap", color: "text.secondary" } },
            [["←", "→", "шаги"], ["P", "автопоказ"], ["R", "повторить шаг"], ["[", "дерево разделов"], ["/", "поиск"], ["V", "поиск голосом"], ["Shift", "Shift", "то же из любого места"]].map(function (k, i) {
              return e(M.Stack, { key: i, direction: "row", alignItems: "center", sx: { gap: 0.5 } },
                k.slice(0, -1).map(function (c) { return e(Keycap, { key: c }, c); }),
                e(M.Typography, { variant: "body2", sx: { ml: 0.5 } }, k[k.length - 1]));
            }))));
    }

    /* ───────────── Страница-сцена ───────────── */
    var STEPS, LAST, PLAYLAST;
    function refreshSteps() {
      if (PAGE && PAGE.quiz && PAGE.quiz.length && !PAGE.steps.some(function (x) { return x.quiz; })) {
        PAGE.steps.push({ tag: "тест", short: "Тест", title: "Проверь себя", quiz: true });
      }
      STEPS = PAGE ? PAGE.steps : [];
      LAST = STEPS.length - 1;
      PLAYLAST = (PAGE && PAGE.quiz && PAGE.quiz.length) ? LAST - 1 : LAST; /* автопоказ не заходит в тест */
    }
    /* ───────────── Схема «от кода»: PAGE.trace ─────────────
       Страница описывает не рисунок, а данные: код и что происходит с объектами на каждом шаге. Движок сам рисует
       слева код с подсветкой строк и указателем ▶, справа объекты с полями; изменившееся на шаге выделяет.
       PAGE.trace = { toggle?: { key, title, options: [{ value, label }] }, build: function (v) { return {
         codeTitle?, code: ["строка", …] (до 18 строк по 46 символов), bad?: [номера строк красным],
         objects: [{ id, title, fields: ["поле", …] }],            // порядок = порядок на схеме
         steps: [{ tag, short, title, p, hl?: [строки], ptr?: строка, set?: { "объект.поле": "значение" }, note?, ask?, web?, unverified?, src, sum?, qa? }]
       }; } }
       Значение держится до следующего set; "!текст" — красным, "+текст" — зелёным, null — убрать строку. */
    function expandTrace(P) {
      var T = P.trace, B = null, ST = [];
      function rebuild(v) {
        B = T.build(v || {}); ST = []; var cur = {};
        B.steps.forEach(function (st) {
          var n = {}, k; for (k in cur) { n[k] = cur[k]; }
          for (k in (st.set || {})) { if (st.set[k] === null) { delete n[k]; } else { n[k] = st.set[k]; } }
          cur = n; ST.push(n);
        });
        P.steps = B.steps.map(function (st) {
          var o = {}, k; for (k in st) { if (k !== "hl" && k !== "ptr" && k !== "set" && k !== "note") { o[k] = st[k]; } } return o;
        });
      }
      P.size = [900, 492];
      P.scene = function (s) {
        var N = B.steps.length, CX = 16, CY = 62, LH = 21, RX = 446, RW = 446, n;
        s.frame("tr-code", 8, 8, 424, 440, { title: B.codeTitle || "код" });
        for (n = 1; n <= N; n++) {
          (function (n) {
            var st = B.steps[n - 1];
            s.group({ steps: String(n) }, function () {
              (st.hl || []).forEach(function (ln) {
                var bad = (B.bad || []).indexOf(ln) >= 0;
                s.raw('<rect x="' + (CX - 4) + '" y="' + (CY + (ln - 1) * LH - 15) + '" width="412" height="' + (LH - 1) + '" rx="3" fill="' + (bad ? "#fdecea" : "#e3f2fd") + '"/>');
              });
              if (st.ptr) { s.text(CX - 2, CY + (st.ptr - 1) * LH, "▶", { size: 14, tone: "core" }); }
            });
          })(n);
        }
        B.code.forEach(function (l, i) {
          var bad = (B.bad || []).indexOf(i + 1) >= 0, cm = /^\s*(\/\/|--)/.test(l);
          s.text(CX + 16, CY + i * LH, l.replace(/^ +/, function (m) { return m.replace(/ /g, "\u00A0"); }), { size: 14, mono: true, tone: bad ? "err" : cm ? "mute" : undefined, bold: bad });
        });
        function first(key) { for (var i = 0; i < N; i++) { if (ST[i][key] !== undefined) { return i + 1; } } return 0; }
        function live(keys) { /* шаги, на которых хоть одно из полей имеет значение, в виде "2-4,6" */
          var out = [], a = 0, n;
          for (n = 1; n <= N + 1; n++) {
            var on = n <= N && keys.some(function (k) { return ST[n - 1][k] !== undefined; });
            if (on && !a) { a = n; } else if (!on && a) { out.push(a === n - 1 ? String(a) : a + "-" + (n - 1)); a = 0; }
          }
          return out.join(",");
        }
        var y = 8;
        B.objects.forEach(function (ob) {
          var rows = ob.fields.map(function (f) { return { f: f, key: ob.id + "." + f, from: first(ob.id + "." + f) }; }).filter(function (r) { return r.from; });
          if (!rows.length) { return; }
          var from = Math.min.apply(null, rows.map(function (r) { return r.from; })), h = 34 + rows.length * 25;
          s.frame("tr-" + ob.id, RX, y, RW, h, { title: ob.title, steps: live(rows.map(function (r) { return r.key; })) });
          rows.forEach(function (r, i) {
            var ry = y + 50 + i * 25;
            s.text(RX + 14, ry, r.f, { size: 14, tone: "mute", steps: live([r.key]) });
            for (var n = r.from; n <= N; n++) {
              var val = ST[n - 1][r.key]; if (val === undefined) { continue; }
              var prev = n > 1 ? ST[n - 2][r.key] : val, ch = val !== prev || n === r.from && n > 1;
              var tone = val.charAt(0) === "!" ? "err" : val.charAt(0) === "+" ? "ok" : ch ? "core" : undefined;
              s.text(RX + RW - 14, ry, val.replace(/^[!+]/, ""), { size: 14, anchor: "end", steps: String(n), tone: tone, bold: ch || val.charAt(0) === "!" });
            }
          });
          y += h + 10;
        });
        B.steps.forEach(function (st, i) { if (st.note) { s.text(450, 478, st.note, { anchor: "middle", steps: String(i + 1), size: 15, tone: st.noteTone }); } });
      };
      if (T.toggle) {
        P.input = { title: T.toggle.title, keepStep: true,
          fields: [{ key: T.toggle.key, type: "toggle", value: T.toggle.options[0].value, options: T.toggle.options }],
          apply: function (v) { rebuild(v); return null; } };
      } else { rebuild({}); }
    }
    if (PAGE && PAGE.trace) { expandTrace(PAGE); }

    /* Страница со своими входными данными строит шаги функцией: PAGE.input.apply(значения) → текст ошибки или null. */
    if (PAGE && PAGE.input) {
      var init = {};
      PAGE.input.fields.forEach(function (f) { init[f.key] = f.value; });
      PAGE.input.apply(init);
    }
    refreshSteps();
    var ME = PAGE ? pageBySlug(PAGE.slug) : null;
    var SIZE = PAGE ? (PAGE.size || [900, 500]) : null;
    var BOARD = !!(PAGE && (PAGE.kind === "cards" || PAGE.kind === "sheet"));

    function inSteps(spec, n) {
      var parts = spec.split(",");
      for (var i = 0; i < parts.length; i++) {
        var r = parts[i].split("-");
        var a = Number(r[0]);
        var b = r.length > 1 ? Number(r[1]) : a;
        if (n >= a && n <= b) { return true; }
      }
      return false;
    }
    function applyStage(n) {
      var stage = document.getElementById("stage");
      if (!stage) { return; }
      stage.setAttribute("data-step", n);
      var list = stage.querySelectorAll("[data-steps]"), fresh = 0, kept = 0;
      for (var i = 0; i < list.length; i++) {
        var was = list[i].classList.contains("on"), now = inSteps(list[i].getAttribute("data-steps"), n);
        list[i].classList.toggle("on", now);
        list[i].classList.toggle("just", now && !was);
        if (now && !was) { fresh++; } else if (now) { kept++; }
      }
      /* Что изменилось: новое остаётся ярким, уже знакомое на секунду приглушается. Только когда есть и то и другое. */
      clearTimeout(applyStage.timer);
      stage.classList.remove("dimold");
      if (fresh && kept && !stage.classList.contains("notrans")) {
        stage.classList.add("dimold");
        applyStage.timer = setTimeout(function () { stage.classList.remove("dimold"); }, 1100);
      }
      if (PAGE.onStep) { PAGE.onStep(stage, n); }
    }
    /* Повтор шага: мгновенно откатиться на предыдущий и проиграть переход заново. */
    function replayStage(n) {
      var stage = document.getElementById("stage");
      if (!stage) { return; }
      stage.classList.add("notrans");
      applyStage(Math.max(1, n - 1));
      stage.setAttribute("data-step", "0");
      stage.getBoundingClientRect();
      stage.classList.remove("notrans");
      applyStage(n);
    }

    /* Доска: страницы-карточки и шпаргалки. Вместо схемы слева таблица шага.
       step.board = { title, note, head: [..], rows: [[..]], list: [..], code, mono: [номера столбцов] } */
    function Board(props) {
      var b = props.step.board || {};
      var out = [];
      /* b.reveal — номер столбца, скрытого до нажатия: сначала ответить самому, потом открыть. Состояние живёт до ухода со страницы. */
      var rs = React.useState({}), shown = rs[0], setShown = rs[1];
      var hasReveal = typeof b.reveal === "number", sid = props.step.title + "|";
      function show(k, v) { setShown(function (o) { var n = {}, x; for (x in o) { n[x] = o[x]; } n[k] = v; return n; }); }
      var allShown = hasReveal && b.rows && b.rows.every(function (r, i) { return shown[sid + i]; });
      if (hasReveal && b.rows) {
        out.push(e(M.Button, { key: "rv", size: "small", variant: "outlined", className: "eng-reveal-all", sx: { float: "right", textTransform: "none" },
          onClick: function () { b.rows.forEach(function (r, i) { show(sid + i, !allShown); }); } }, allShown ? "Скрыть ответы" : "Показать все ответы"));
      }
      if (b.title) { out.push(e(M.Typography, { key: "t", variant: "h6", component: "div", sx: { mb: 1.5 } }, b.title)); }
      if (b.rows) {
        out.push(e(M.Table, { key: "tb", size: "small", sx: { mb: 2, "& td, & th": { fontSize: 15, lineHeight: 1.45, verticalAlign: "top", py: 1 } } },
          b.head ? e(M.TableHead, null, e(M.TableRow, null, b.head.map(function (h, i) {
            return e(M.TableCell, { key: i, sx: { fontWeight: 700, color: "text.secondary" } }, h); }))) : null,
          e(M.TableBody, null, b.rows.map(function (r, i) {
            return e(M.TableRow, { key: i }, r.map(function (c, j) {
              /* b.wrap — первый столбец переносится и ячейки понимают перевод строки; b.widths — ширины столбцов; b.refs — столбцы, где номера разборов становятся ссылками на корпус */
              return e(M.TableCell, { key: j, sx: { fontWeight: j === 0 ? 500 : 400, whiteSpace: b.wrap ? "pre-line" : (j === 0 ? "nowrap" : "normal"),
                width: b.widths ? b.widths[j] : undefined,
                fontFamily: (b.mono || []).indexOf(j) >= 0 ? "ui-monospace,Menlo,Consolas,monospace" : undefined } }, hasReveal && j === b.reveal && !shown[sid + i]
                  ? e(M.Button, { size: "small", className: "eng-reveal", sx: { textTransform: "none" }, onClick: function () { show(sid + i, true); } }, "Сначала ответь сам · показать ответ")
                  : (b.refs || []).indexOf(j) >= 0 ? srcRich(c) : rich(c)); })); }))));
      }
      if (b.list) {
        out.push(e(M.Box, { key: "l", component: "ul", sx: { pl: 2.5, mt: 0, mb: 2 } }, b.list.map(function (x, i) {
          return e(M.Typography, { key: i, component: "li", variant: "body1", sx: { mb: 0.75, lineHeight: 1.55 } }, rich(x)); })));
      }
      if (b.code) { out.push(e("pre", { key: "c", className: "eng-code eng-code-wide" }, b.code)); }
      if (b.note) { out.push(e(M.Typography, { key: "n", variant: "body2", color: "text.secondary" }, rich(b.note))); }
      var see = props.step.see && pageBySlug(props.step.see);
      if (see && see.ready) {
        out.push(e(M.Button, { key: "see", component: "a", href: pageHref(see), variant: "outlined", size: "small", endIcon: icon("fwd", "small"),
          sx: { textTransform: "none", mt: 2 } }, "Схема по шагам: " + see.title));
      }
      return e("div", { id: "stage", style: { minHeight: 460, padding: "12px 16px" } }, out);
    }

    function Diagram(props) {
      var ref = React.useRef(null);
      React.useEffect(function () {
        var box = ref.current, svg;
        if (PAGE.scene) {
          var s = Scene(SIZE[0], SIZE[1], PAGE.title);
          PAGE.scene(s);
          svg = s.done();
        } else { svg = PAGE.svg; }
        box.innerHTML = svg;
        var stage = box.querySelector("#stage");
        stage.classList.add("notrans");
        applyStage(props.step);
        stage.getBoundingClientRect();
        stage.classList.remove("notrans");
      }, []);
      React.useEffect(function () { applyStage(props.step); }, [props.step]);
      React.useEffect(function () { if (props.replayTick > 0) { replayStage(props.step); } }, [props.replayTick]);
      return e("div", { ref: ref, style: VARS });
    }

    /* Тест в конце страницы: вопрос, варианты, после выбора — разбор и ссылка на шаг. */
    function Quiz(props) {
      var ans = props.answers;
      return e("div", { id: "stage", className: "eng-quiz", style: { minHeight: 460, padding: "12px 16px", maxWidth: 760 } },
        PAGE.quiz.map(function (x, i) {
          var picked = ans[i];
          var done = picked !== undefined;
          return e(M.Box, { key: i, sx: { mb: 3 } },
            e(M.Typography, { variant: "subtitle1", component: "div", sx: { fontWeight: 500, mb: 1 } }, (i + 1) + ". ", rich(x.q)),
            x.code ? e("pre", { className: "eng-code eng-code-wide" + (x.numbered ? " eng-trace" : "") }, x.numbered
              ? x.code.split("\n").map(function (ln, k) { return e("span", { key: k, className: "ln" }, e("i", null, k + 1), ln || " ", "\n"); })
              : x.code) : null,
            e(M.Stack, { sx: { gap: 0.75 } }, x.opts.map(function (o, j) {
              var right = done && j === x.ok, wrong = done && j === picked && j !== x.ok;
              return e(M.Button, { key: j, variant: "outlined", disabled: done && !right && !wrong,
                color: right ? "success" : wrong ? "error" : "inherit",
                onClick: function () { if (!done) { props.onPick(i, j); } },
                sx: { justifyContent: "flex-start", textAlign: "left", textTransform: "none", fontWeight: 400, fontSize: 15, lineHeight: 1.4, py: 0.9,
                  borderWidth: right || wrong ? 2 : 1, pointerEvents: done ? "none" : "auto",
                  bgcolor: right ? "rgba(46,125,50,.08)" : wrong ? "rgba(211,47,47,.06)" : "transparent" } },
                e("span", null, rich(o), right ? " — верно" : wrong ? " — неверно" : ""));
            })),
            done ? e(M.Typography, { variant: "body2", color: "text.secondary", component: "div", sx: { mt: 1, lineHeight: 1.6 } },
              rich(x.why || ""),
              x.step ? e(M.Link, { component: "button", type: "button", onClick: function () { props.go(x.step - 1); }, sx: { ml: 1, verticalAlign: "baseline" } }, "к шагу " + x.step) : null) : null);
        }));
    }
    function QuizSide(props) {
      var n = PAGE.quiz.length, ans = props.answers, got = 0, ok = 0;
      for (var i = 0; i < n; i++) { if (ans[i] !== undefined) { got++; if (ans[i] === PAGE.quiz[i].ok) { ok++; } } }
      var out = [];
      if (got < n) {
        out.push(e(M.Typography, { key: "a", variant: "body1", sx: { mb: 1.5, lineHeight: 1.65 } },
          "Ответь на вопросы слева. После выбора появится разбор и ссылка на шаг, где это объяснялось."));
        out.push(e(M.Typography, { key: "b", variant: "body2", color: "text.secondary", sx: { mb: 2 } }, "Отвечено: " + got + " из " + n));
      } else {
        out.push(e(M.Typography, { key: "a", variant: "h4", component: "div", sx: { mb: 1 }, color: ok === n ? "success.main" : "text.primary" }, ok + " из " + n));
        out.push(e(M.Typography, { key: "b", variant: "body1", sx: { mb: 2, lineHeight: 1.65 } },
          ok === n ? "Все ответы верные." : "Открой шаги по ссылкам под вопросами с ошибкой и пройди тест ещё раз."));
      }
      if (got > 0) { out.push(e(M.Button, { key: "r", variant: "outlined", size: "small", onClick: props.onReset, sx: { mb: 2, textTransform: "none" } }, "Пройти заново")); }
      out.push(e(Related, { key: "rel" }));
      return out;
    }

    /* Листинг, общий для всей страницы: на каждом шаге подсвечены выполняемые строки и показаны переменные. */
    function CodeTrace(props) {
      var step = props.step, prev = props.prev, out = [];
      var before = {};
      ((prev && prev.vars) || []).forEach(function (v) { before[v[0]] = String(v[1]); });
      if (step.vars && step.vars.length) {
        out.push(e(M.Stack, { key: "v", direction: "row", flexWrap: "wrap", sx: { gap: 0.75, mb: 1 } }, step.vars.map(function (v, i) {
          var changed = prev && prev.vars && before[v[0]] !== String(v[1]);
          return e(M.Chip, { key: i, size: "small", variant: changed ? "filled" : "outlined", color: changed ? "primary" : "default",
            label: v[0] + " = " + v[1], className: "eng-var" });
        })));
      }
      var lines = PAGE.code.split("\n");
      var any = !!step.line;
      /* Если карточка не помещается по высоте, листинг сворачивается до блоков с подсвеченными строками. */
      var fs = React.useState(null), folded = fs[0], setFolded = fs[1];
      var ref = React.useRef(null);
      var sig = String(step.line) + "|" + step.title;
      var fold = any && folded === sig;
      React.useLayoutEffect(function () {
        if (!any || folded === sig || !ref.current) { return; }
        var card = ref.current.closest(".MuiCardContent-root");
        if (card && card.scrollHeight - card.clientHeight > 12) { setFolded(sig); }
      });
      var keep = null;
      if (fold) {
        keep = lines.map(function () { return false; });
        var blocks = [], cur = [];
        lines.forEach(function (ln, i) { if (ln.trim() === "") { if (cur.length) { blocks.push(cur); } cur = []; } else { cur.push(i); } });
        if (cur.length) { blocks.push(cur); }
        blocks.forEach(function (b) {
          var hit = b.filter(function (i) { return inSteps(String(step.line), i + 1); });
          if (!hit.length) { return; }
          if (blocks.length > 1 && b.length <= 8) { b.forEach(function (i) { keep[i] = true; }); return; }
          hit.forEach(function (h) { for (var i = Math.max(b[0], h - 1); i <= Math.min(b[b.length - 1], h + 1); i++) { keep[i] = true; } });
        });
      }
      var rows = [], gap = false;
      lines.forEach(function (ln, i) {
        if (keep && !keep[i]) { if (!gap && ln.trim() !== "") { rows.push(e("span", { key: "g" + i, className: "ln gap" }, e("i", null, ""), "⋯\n")); gap = true; } return; }
        if (keep && ln.trim() === "") { return; }
        gap = false;
        rows.push(e("span", { key: i, className: "ln" + (any && inSteps(String(step.line), i + 1) ? " on" : "") }, e("i", null, i + 1), ln || " ", "\n"));
      });
      out.push(e("pre", { key: "c", ref: ref, className: "eng-code eng-trace" + (any ? " has" : "") }, rows));
      return out;
    }

    /* Вопрос-прогноз на шаге: сначала попытка, потом следующий шаг показывает ответ. */
    function Ask(props) {
      var a = props.ask;
      var s = React.useState(-1), picked = s[0], setPicked = s[1];
      var done = picked >= 0;
      return e(M.Paper, { variant: "outlined", className: "eng-ask", sx: { p: 1.5, mt: 1.5, borderColor: "primary.main" } },
        e(M.Typography, { variant: "overline", color: "primary", component: "div", sx: { lineHeight: 1.4, mb: 0.5 } }, "Прогноз"),
        e(M.Typography, { variant: "body2", sx: { fontWeight: 500, mb: 1 } }, rich(a.q)),
        e(M.Stack, { direction: "row", flexWrap: "wrap", sx: { gap: 1 } }, a.opts.map(function (o, j) {
          var right = done && j === a.ok, wrong = done && j === picked && j !== a.ok;
          return e(M.Button, { key: j, size: "small", variant: "outlined", color: right ? "success" : wrong ? "error" : "inherit",
            disabled: done && !right && !wrong, onClick: function () { if (!done) { setPicked(j); } },
            sx: { justifyContent: "flex-start", textAlign: "left", textTransform: "none", fontWeight: 400, pointerEvents: done ? "none" : "auto",
              borderWidth: right || wrong ? 2 : 1 } }, e("span", null, rich(o)));
        })),
        done ? e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 } },
          (picked === a.ok ? "Верно. " : "Не так. "), rich(a.why || ""), " Жми «Дальше»: схема покажет это.") : null);
    }

    function InputBar(props) {
      var F = PAGE.input.fields, TEXTY = F.some(function (f) { return f.type !== "range" && f.type !== "toggle"; });
      var s = React.useState(function () { var v = {}; F.forEach(function (f) { v[f.key] = f.value; }); return v; }), vals = s[0], setVals = s[1];
      var s2 = React.useState(""), err = s2[0], setErr = s2[1];
      function submit(v) {
        var msg = PAGE.input.apply(v);
        if (msg) { setErr(msg); return; }
        setErr(""); props.onApplied();
      }
      function reset() { var v = {}; F.forEach(function (f) { v[f.key] = f.value; }); setVals(v); submit(v); }
      return e(M.Box, { className: "eng-input", component: "form", onSubmit: function (ev) { ev.preventDefault(); submit(vals); },
          sx: { display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: 1, mb: 1, pb: 1.5, borderBottom: 1, borderColor: "divider" } },
        e(M.Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1, mr: 0.5 } }, PAGE.input.title || "Свои данные:"),
        F.map(function (f) {
          function setNow(val) { var v = {}, k; for (k in vals) { v[k] = vals[k]; } v[f.key] = val; setVals(v); submit(v); }
          if (f.type === "range") {   /* ползунок: пересчёт сразу */
            return e(M.Box, { key: f.key, sx: { width: f.width || 240, px: 1 } },
              e(M.Typography, { variant: "caption", color: "text.secondary", component: "div" }, f.label + ": " + vals[f.key] + (f.unit ? " " + f.unit : "")),
              e(M.Slider, { size: "small", min: f.min, max: f.max, step: f.step || 1, marks: f.marks === false ? false : true, value: Number(vals[f.key]),
                onKeyDown: function (ev) { ev.stopPropagation(); },
                onChange: function (ev, val) { if (val !== Number(vals[f.key])) { setNow(val); } } }));
          }
          if (f.type === "toggle") {  /* переключатель вариантов: пересчёт сразу */
            return e(M.ToggleButtonGroup, { key: f.key, size: "small", exclusive: true, color: "primary", value: vals[f.key],
                onChange: function (ev, val) { if (val !== null) { setNow(val); } }, sx: { height: 40 } },
              f.options.map(function (o) { return e(M.ToggleButton, { key: o.value, value: o.value, sx: { textTransform: "none", px: 1.5 } }, o.label); }));
          }
          return e(M.TextField, { key: f.key, size: "small", label: f.label, value: vals[f.key],
            onChange: function (ev) { var v = {}, k; for (k in vals) { v[k] = vals[k]; } v[f.key] = ev.target.value; setVals(v); },
            onKeyDown: function (ev) { ev.stopPropagation(); },
            sx: { width: f.width || 160 }, inputProps: { style: { fontFamily: "ui-monospace,Menlo,Consolas,monospace", fontSize: 14 } } });
        }),
        TEXTY ? e(M.Button, { type: "submit", variant: "outlined", sx: { textTransform: "none", height: 40 } }, "Пересчитать") : null,
        TEXTY ? e(M.Button, { type: "button", onClick: reset, color: "inherit", sx: { textTransform: "none", height: 40 } }, "Сбросить") : null,
        err ? e(M.Typography, { variant: "body2", color: "error", sx: { width: "100%" } }, err)
          : PAGE.input.hint ? e(M.Typography, { variant: "caption", color: "text.secondary", sx: { width: "100%" } }, PAGE.input.hint) : null);
    }

    function Related(props) {
      if (!ME) { return null; }
      var needs = (ME.needs || []).filter(pageBySlug);
      var next = SITE.pages.filter(function (p) { return (p.needs || []).indexOf(ME.slug) >= 0; }).map(function (p) { return p.slug; });
      function row(title, list) {
        if (!list.length) { return null; }
        return e(M.Box, { sx: { mb: 1 } },
          e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mb: 0.5 } }, title),
          e(M.Stack, { direction: "row", flexWrap: "wrap", sx: { gap: 0.75 } },
            list.map(function (slug) { return e(PageChip, { key: slug, slug: slug }); })));
      }
      var mix = (ME.confuse || []).filter(pageBySlug);
      if (props.only === "needs") { return row("Опирается на темы", needs); }
      if (!needs.length && !next.length && !mix.length) { return null; }
      return e(M.Box, { sx: { mb: 1.5 } },
        e(M.Typography, { variant: "overline", color: "text.secondary", component: "div" }, "Связанные темы"),
        row("Сначала", needs), row("Дальше", next), row("Часто путают с", mix));
    }

    function StepBody(props) {
      var step = props.step, out = [];
      /* Если карточка не помещается по высоте, списки вопросов сворачиваются в одну строку. */
      var st0 = React.useState(false), tight = st0[0], setTight = st0[1];
      /* Самопроверка: «знал / не знал» под ответом. Живёт до ухода со страницы, нигде не хранится. */
      var st1 = React.useState({}), known = st1[0], setKnown = st1[1];
      function mark(i, v) { setKnown(function (k) { var n = {}, x; for (x in k) { n[x] = k[x]; } n[i] = v; return n; }); }
      React.useLayoutEffect(function () {
        var c = document.querySelector(".MuiCardContent-root");
        if (!tight && c && c.scrollHeight - c.clientHeight > 12) { setTight(true); }
      });
      if (step.quiz) { return e(QuizSide, { answers: props.answers, onReset: props.onReset }); }
      /* Карточка-оглавление: у темы есть отдельная страница со схемой. */
      if (!BOARD && step.see && pageBySlug(step.see) && pageBySlug(step.see).ready) {
        out.push(e(M.Button, { key: "see", component: "a", href: pageHref(pageBySlug(step.see)), variant: "outlined", size: "small", endIcon: icon("fwd", "small"),
          sx: { textTransform: "none", mb: 1.5, textAlign: "left" } }, "Схема по шагам: " + pageBySlug(step.see).title));
      }
      if (PAGE.code && step.line !== undefined) { out.push(e(CodeTrace, { key: "trace", step: step, prev: props.prev })); }
      (step.p || []).forEach(function (t, i) {
        out.push(e(M.Typography, { key: "p" + i, variant: "body1", sx: { mb: 1.5, lineHeight: 1.65 } }, rich(t)));
      });
      if (step.code) { out.push(e("pre", { key: "code", className: "eng-code" }, step.code)); }
      if (step.sum) {
        out.push(e(M.Box, { key: "sum", component: "ul", sx: { pl: 2.5, mt: 0, mb: 2 } },
          step.sum.map(function (t, i) {
            return e(M.Typography, { key: i, component: "li", variant: "body1", sx: { mb: 0.75, lineHeight: 1.55 } }, rich(t));
          })));
      }
      if (step.qa) {
        /* Пункты «На пальцах» и «Чего не говорить» — из разборов корпуса; показываются отдельной группой. */
        var isNote = function (x) { return /^(На пальцах|Чего не говорить|Где ломается|Ключевые факты)/.test(x.q); };
        var groups = [["Что спросят на собеседовании", step.qa.filter(function (x) { return !isNote(x); })],
                      ["Из разбора", step.qa.filter(isNote)]];
        groups.forEach(function (g, gi) {
          if (!g[1].length) { return; }
          var marked = gi === 0 ? g[1].filter(function (x, i) { return known[i] !== undefined; }).length : 0;
          var knew = gi === 0 ? g[1].filter(function (x, i) { return known[i] === true; }).length : 0;
          out.push(e(M.Typography, { key: "qh" + gi, variant: "overline", color: "text.secondary", component: "div", sx: { mb: 0.5 } },
            g[0] + (marked ? " · знал " + knew + " из " + marked : "")));
          var items = g[1].map(function (x, i) {
              return e(M.Accordion, { key: i, disableGutters: true, elevation: 0, square: true, variant: "outlined",
                  sx: { "&:not(:first-of-type)": { borderTop: 0 }, "&:before": { display: "none" } } },
                e(M.AccordionSummary, { expandIcon: icon("expand", "small"), sx: { minHeight: 40, "& .MuiAccordionSummary-content": { my: 1 } } },
                  e(M.Typography, { variant: "body2", sx: { fontWeight: 500, color: gi === 0 && known[i] === true ? "success.main" : gi === 0 && known[i] === false ? "error.main" : undefined } }, x.q)),
                e(M.AccordionDetails, { sx: { pt: 0 } },
                  e(M.Typography, { variant: "body2", color: "text.secondary" }, rich(x.a)),
                  gi === 0 ? e(M.Stack, { direction: "row", sx: { gap: 1, mt: 1 } },
                    e(M.Chip, { label: "Знал", size: "small", clickable: true, color: known[i] === true ? "success" : "default", variant: known[i] === true ? "filled" : "outlined", onClick: function () { mark(i, true); } }),
                    e(M.Chip, { label: "Не знал", size: "small", clickable: true, color: known[i] === false ? "error" : "default", variant: known[i] === false ? "filled" : "outlined", onClick: function () { mark(i, false); } })) : null));
            });
          /* Длинный список из разборов сворачивается в одну строку, чтобы карточка не прокручивалась. */
          if ((gi === 1 && items.length > (tight ? 1 : 4)) || (gi === 0 && items.length > (tight ? 2 : 6))) {
            out.push(e(M.Accordion, { key: "qa" + gi, disableGutters: true, elevation: 0, square: true, variant: "outlined", sx: { mb: 2, "&:before": { display: "none" } } },
              e(M.AccordionSummary, { expandIcon: icon("expand", "small"), sx: { minHeight: 40, "& .MuiAccordionSummary-content": { my: 1 } } },
                e(M.Typography, { variant: "body2", sx: { fontWeight: 500 } }, (gi === 0 ? "Вопросы и ответы: " : "Из разборов корпуса: ") + items.length)),
              e(M.AccordionDetails, { sx: { p: 0 } }, items)));
          } else { out.push(e(M.Box, { key: "qa" + gi, sx: { mb: 2 } }, items)); }
        });
      }
      if (props.first) { out.push(e(Related, { key: "needs", only: "needs" })); }
      if (props.last) {
        /* В тесной карточке связанные темы тоже уходят под одну строку. */
        if (tight) {
          out.push(e(M.Accordion, { key: "rel", disableGutters: true, elevation: 0, square: true, variant: "outlined", sx: { mb: 1.5, "&:before": { display: "none" } } },
            e(M.AccordionSummary, { expandIcon: icon("expand", "small"), sx: { minHeight: 40, "& .MuiAccordionSummary-content": { my: 1 } } },
              e(M.Typography, { variant: "body2", sx: { fontWeight: 500 } }, "Связанные темы")),
            e(M.AccordionDetails, { sx: { pt: 0 } }, e(Related, null))));
        } else { out.push(e(Related, { key: "rel" })); }
      }
      if (step.src || step.web || step.unverified) {
        out.push(e(M.Typography, { key: "src", variant: "caption", color: "text.secondary", component: "div", sx: { mt: 0.5, lineHeight: 1.7 } },
          step.src ? srcRich(step.src) : null,
          (step.web || []).map(function (wsrc, i) {
            return e("span", { key: i }, (step.src || i > 0) ? " · " : "",
              e(M.Link, { href: wsrc.u, target: "_blank", rel: "noopener", color: "inherit" }, wsrc.t + " ↗"));
          }),
          step.unverified ? e(M.Tooltip, { title: step.unverified, enterTouchDelay: 0 },
            e(M.Chip, { label: "не сверено", size: "small", variant: "outlined", color: "warning", tabIndex: 0, sx: { ml: 1 } })) : null));
      }
      return out;
    }

    /* Ответ за 30 секунд: PAGE.brief = [{ t: "название разбора", text: "…" }] — дословный раздел разбора корпуса. */
    function Brief(props) {
      return e(M.Dialog, { open: props.open, onClose: props.onClose, maxWidth: "sm", fullWidth: true },
        e(M.DialogTitle, null, "Ответ за 30 секунд"),
        e(M.DialogContent, { dividers: true },
          PAGE.brief.map(function (b, i) {
            return e(M.Box, { key: i, sx: { mb: i < PAGE.brief.length - 1 ? 2.5 : 0 } },
              PAGE.brief.length > 1 || b.t ? e(M.Typography, { variant: "overline", color: "text.secondary", component: "div" }, b.t) : null,
              e(M.Typography, { variant: "body1", sx: { lineHeight: 1.6, whiteSpace: "pre-line" } }, b.text));
          }),
          e(M.Typography, { variant: "caption", color: "text.secondary", component: "div", sx: { mt: 2 } }, "Текст из корпуса: раздел «Ответ за 30 секунд» разбора или «Коротко» статьи. Попробуйте сначала произнести ответ вслух.")),
        e(M.DialogActions, null, e(M.Button, { onClick: props.onClose }, "Закрыть")));
    }
    function Lesson() {
      var s7 = React.useState(false), briefOpen = s7[0], setBriefOpen = s7[1];
      /* Сравнение на одной сцене: step.flip = { to: номер шага, here: "подпись этого шага", there: "подпись другого" } */
      var s8 = React.useState(false), peek = s8[0], setPeek = s8[1];
      var s1 = React.useState(function () {
        var n = parseInt((location.hash || "").slice(1), 10);
        return n >= 1 && n <= STEPS.length ? n - 1 : 0;
      }), cur = s1[0], setCur = s1[1];
      var s3 = React.useState(false), playing = s3[0], setPlaying = s3[1];
      var s4 = React.useState(0), tick = s4[0], setTick = s4[1];
      var s5 = React.useState({}), answers = s5[0], setAnswers = s5[1];
      var s6 = React.useState(0), gen = s6[0], setGen = s6[1];
      function applied() { refreshSteps(); setPlaying(false); setAnswers({}); setCur(function (c) { return PAGE.input.keepStep ? Math.min(c, STEPS.length - 1) : 0; }); setGen(function (g) { return g + 1; }); }
      function pick(i, j) {
        setAnswers(function (a) {
          var b = {}, k; for (k in a) { b[k] = a[k]; } b[i] = j;
          return b;
        });
      }

      React.useEffect(function () {
        setPeek(false);
        try { history.replaceState(null, "", "#" + (cur + 1)); } catch (err) {}
      }, [cur]);
      React.useEffect(function () {
        if (!playing) { return undefined; }
        var t = setInterval(function () { setCur(function (c) { return Math.min(c + 1, PLAYLAST); }); }, 7000);
        return function () { clearInterval(t); };
      }, [playing]);
      React.useEffect(function () { if (playing && cur >= PLAYLAST) { setPlaying(false); } }, [playing, cur]);

      function go(i) { setPlaying(false); setCur(Math.max(0, Math.min(LAST, i))); }
      function togglePlay() {
        if (playing) { setPlaying(false); return; }
        if (cur >= PLAYLAST) { setCur(0); }
        setPlaying(true);
      }
      function replay() { setTick(function (t) { return t + 1; }); }

      React.useEffect(function () {
        function onKey(ev) {
          if (ev.metaKey || ev.ctrlKey || ev.altKey) { return; }
          var tg = ev.target && ev.target.tagName;
          if (tg === "INPUT" || tg === "TEXTAREA") { return; }
          var k = ev.key.toLowerCase();
          if (ev.key === "ArrowRight") { go(cur + 1); }
          else if (ev.key === "ArrowLeft") { go(cur - 1); }
          else if (k === "p" || k === "з") { togglePlay(); }
          else if (k === "r" || k === "к") { replay(); }
        }
        document.addEventListener("keydown", onKey);
        return function () { document.removeEventListener("keydown", onKey); };
      }, [cur, playing]);

      React.useEffect(function () {
        try {
          var r = (JSON.parse(localStorage.getItem("dotnet-recent") || "[]") || []).filter(function (x) { return x !== PAGE.slug; });
          r.unshift(PAGE.slug);
          localStorage.setItem("dotnet-recent", JSON.stringify(r.slice(0, 6)));
        } catch (err) {}
      }, []);
      var step = STEPS[cur];
      var isLast = cur === LAST;
      var isQuiz = !!step.quiz;
      var WIDE = BOARD || isQuiz;
      var lastContent = cur === PLAYLAST;
      /* «Следующая тема»: следующая готовая страница по порядку манифеста. */
      var nextPage = null, seen = false;
      SITE.pages.forEach(function (p) {
        if (p.slug === PAGE.slug) { seen = true; return; }
        if (seen && !nextPage && p.ready) { nextPage = p; }
      });
      var nextHref = nextPage ? pageHref(nextPage) : HOME;
      var nextLabel = nextPage ? (nextPage.topic === ME.topic && nextPage.sec === ME.sec ? "Следующая страница" : "Следующая тема") : "На главную";

      return e(Shell, { bar: e(React.Fragment, null,
          e(Crumbs),
          e(M.Tooltip, { title: PAGE.sub || "" },
            e(M.Typography, { variant: "h6", component: "h1", noWrap: true, sx: { fontSize: 18, minWidth: 0 } }, PAGE.title)),
          e(M.Box, { sx: { flexGrow: 1 } }),
          e(Neighbors),
          e(Marks),
          PAGE.brief && PAGE.brief.length ? e(M.Button, { onClick: function () { setBriefOpen(true); }, size: "small", color: "inherit",
            sx: { flexShrink: 0, textTransform: "none" } }, "Ответ за 30 секунд") : null,
          PAGE.brief && PAGE.brief.length ? e(Brief, { open: briefOpen, onClose: function () { setBriefOpen(false); } }) : null,
          e(M.Button, { onClick: togglePlay, size: "small", color: playing ? "primary" : "inherit", startIcon: icon(playing ? "pause" : "play", "small"),
            title: "Автопоказ · клавиша P", sx: { flexShrink: 0, textTransform: "none", minWidth: 0 } }, e("span", { className: "eng-opt" }, playing ? "Остановить" : "Автопоказ")),
          e(M.Button, { onClick: replay, size: "small", color: "inherit", startIcon: icon("replay", "small"),
            title: "Повторить шаг · клавиша R", sx: { flexShrink: 0, textTransform: "none", minWidth: 0 } }, e("span", { className: "eng-opt" }, "Повторить шаг"))
        ) },
        e(M.Box, { sx: { maxWidth: 1400, mx: "auto", p: 2 } },
          e(M.Box, { sx: { display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) 400px" }, gap: 2, alignItems: "stretch" } },
            e(M.Paper, { variant: "outlined", sx: { p: 1.5, display: "flex", alignItems: WIDE ? "flex-start" : "center", maxHeight: WIDE ? { md: "calc(100vh - 184px)" } : undefined, overflowY: WIDE ? "auto" : undefined } },
              e(M.Box, { sx: { width: "100%" } },
                PAGE.input && !isQuiz ? e(InputBar, { onApplied: applied }) : null,
                isQuiz ? e(Quiz, { answers: answers, onPick: pick, go: go })
                : BOARD ? e(Board, { step: step })
                : e(M.Box, { sx: { mx: "auto", transition: "max-width .3s", maxWidth: step.ask && !PAGE.trace ? "calc((100vh - " + (PAGE.input ? 520 : 420) + "px) * " + (SIZE[0] / SIZE[1]).toFixed(3) + ")" : "100%" } },
                    e(Diagram, { key: gen, step: peek && step.flip ? step.flip.to : cur + 1, replayTick: tick }),
                    step.flip ? e(M.Stack, { direction: "row", alignItems: "center", justifyContent: "center", sx: { gap: 1, mt: 0.5 } },
                      e(M.Typography, { variant: "body2", color: "text.secondary" }, "Сравнить на схеме:"),
                      e(M.ToggleButtonGroup, { size: "small", exclusive: true, color: "primary", value: peek ? "b" : "a", className: "eng-flip",
                          onChange: function (ev, val) { if (val !== null) { setPeek(val === "b"); } } },
                        e(M.ToggleButton, { value: "a", sx: { textTransform: "none", py: 0.25, px: 1.5 } }, step.flip.here),
                        e(M.ToggleButton, { value: "b", sx: { textTransform: "none", py: 0.25, px: 1.5 } }, step.flip.there))) : null),
                step.ask && !PAGE.trace ? e(Ask, { key: gen + ":" + cur, ask: step.ask }) : null)),
            e(M.Card, { variant: "outlined", sx: { display: "flex", flexDirection: "column", maxHeight: { md: "calc(100vh - 184px)" }, minHeight: { md: 344 } } },
              e(M.LinearProgress, { variant: "determinate", value: (cur + 1) / STEPS.length * 100, sx: { flexShrink: 0 } }),
              e(M.CardContent, { sx: { flexGrow: 1, p: 3, overflowY: "auto" } },
                e(M.Stack, { direction: "row", justifyContent: "space-between", alignItems: "center", sx: { mb: 2 } },
                  e(M.Box, null, e(M.Typography, { variant: "body2", color: "text.secondary", component: "span" }, "Шаг " + (cur + 1) + " из " + STEPS.length),
                    mapSpot(cur + 1) ? e(M.Link, { component: "button", variant: "body2", underline: "hover", id: "eng-to-map", sx: { ml: 1.5, verticalAlign: "baseline" }, onClick: function () { modeApi.set("map", mapSpot(cur + 1)); } }, "на схеме") : null),
                  e(M.Chip, { label: step.tag, size: "small", color: "primary", variant: "outlined" })),
                e(M.Typography, { variant: "h5", component: "h2", sx: { mb: 2 } }, step.title),
                e(StepBody, { key: gen + ":" + cur, step: step, prev: cur > 0 ? STEPS[cur - 1] : null, first: cur === 0, last: lastContent && !isQuiz,
                  answers: answers, onReset: function () { setAnswers({}); } }),
                step.ask && PAGE.trace ? e(Ask, { key: "a" + gen + ":" + cur, ask: step.ask }) : null
              ),
              e(M.CardActions, { sx: { p: 2, pt: 1, flexShrink: 0 } },
                e(M.Button, { onClick: function () { go(cur - 1); }, disabled: cur === 0, startIcon: icon("back") }, "Назад"),
                e(M.Box, { sx: { flexGrow: 1 } }),
                isLast
                  ? e(M.Button, { variant: "contained", disableElevation: true, component: "a", href: nextHref, endIcon: icon("fwd") }, nextLabel)
                  : e(M.Button, { variant: "contained", disableElevation: true, onClick: function () { go(cur + 1); }, endIcon: icon("fwd") },
                      cur === LAST - 1 && STEPS[LAST].quiz ? "К тесту" : "Дальше"))
            )
          ),
          e(M.Paper, { variant: "outlined", sx: { mt: 2, py: 1.5, overflowX: "auto" } },
            e(M.Stepper, { nonLinear: true, activeStep: cur, alternativeLabel: true, sx: { minWidth: STEPS.length * 98 } },
              STEPS.map(function (st, i) {
                return e(M.Step, { key: i, completed: i < cur },
                  e(M.StepButton, { onClick: function () { go(i); } }, st.short));
              })))
        )
      );
    }

    if (PAGE && PAGE.css) {
      var st = document.createElement("style");
      st.textContent = PAGE.css;
      document.head.appendChild(st);
    }
    ReactDOM.createRoot(document.getElementById("root")).render(e(PAGE ? ((ART || MAPD) ? Topic : Lesson) : (window.BANK ? Trainer : Index)));
  }
})();
