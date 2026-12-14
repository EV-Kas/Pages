/* Куча и K лучших. Источник: статья 6.8.
   Шаги строятся из трассы: куча моделируется на JS (вставка, при переполнении — извлечение минимума), как в листинге C#. */
(function () {
  var D = { a: [], k: 3, ev: [] };
  var HEAD = { tag: "основа", short: "Куча", title: "Куча: минимум всегда в корне",
      p: ["Куча — дерево, уложенное в массив, где родитель не больше потомков (минимальная куча). Минимум доступен за O(1), вставка и извлечение — O(log n).",
          "В .NET это `PriorityQueue<TElement, TPriority>`: первым выходит элемент с наименьшим приоритетом."],
      line: "1-4",
      src: "Статья 6.8" };
  var TAIL = [{ tag: "ответ", short: "Ответ", title: "В куче остались K лучших",
      p: ["Вход закончился. В куче три самых частых запроса. Извлекаем их по одному и разворачиваем список: куча отдаёт от самого редкого.",
          "Время O(n log K), память O(K)."],
      src: "Статья 6.8" },
    { tag: "выбор", short: "Что выбрать", title: "Сортировка, куча или быстрый выбор",
      p: ["Сортировка, O(n log n): когда K сравнимо с n и данных немного. Куча размера K, O(n log K): когда K мало или данные идут потоком. Быстрый выбор, O(n) в среднем: когда нужен только K-й элемент и данные в памяти.",
          "Для потока куча — единственный вариант: вход нельзя отсортировать целиком."],
      src: "Статья 6.8" },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["Куча: минимум за O(1), вставка и извлечение за O(log n).",
            "K лучших — минимальная куча размера K: O(n log K) вместо O(n log n).",
            "В корне — худший из лучших."],
      qa: [
        { q: "Как сделать максимальную кучу в .NET?", a: "Передать обратный компаратор в `PriorityQueue`." },
        { q: "Можно ли изменить приоритет элемента?", a: "Нет: кладут новую запись, а устаревшие пропускают при извлечении. Порядок при равных приоритетах не гарантирован." },
        { q: "Как слить K отсортированных списков?", a: "Куча из текущих голов, не больше K элементов: O(N log K)." },
        { q: "Как считать медиану потока?", a: "Две кучи: максимальная для меньшей половины, минимальная для большей." },
           { q: "Почему куча, а не сортировка?", a: "O(n log K) против O(n log n) и O(K) памяти; на потоке сортировка невозможна." },
           { q: "Как куча хранится?", a: "В массиве: потомки элемента i — по вычисляемым индексам, ссылок нет." },
           { q: "Как удалить произвольный элемент из кучи?", a: "Напрямую — O(n) на поиск; на практике «ленивое удаление»: пометить и пропустить при извлечении." },
           { q: "Как вставить новый интервал в уже слитый отсортированный список?", a: "Один проход: левые без пересечения, слить пересекающиеся, правые — O(n) без сортировки." },
           { q: "Как найти минимум переговорных?", a: "Метод событий или куча концов занятых интервалов." }],
      src: "Статья 6.8" }];
  function run(a, k) {
    var heap = [], ev = [];
    a.forEach(function (x, i) {
      heap.push(x); heap.sort(function (p, q) { return p - q; });
      var out = null; if (heap.length > k) { out = heap.shift(); }
      ev.push({ i: i, x: x, out: out, heap: heap.slice() });
    });
    return ev;
  }
  function makeSteps() {
    var steps = [HEAD], k = D.k, saidFill = false, saidOut = false, saidSelf = false;
    D.ev.forEach(function (e, n) {
      var st = { tag: "элемент " + (e.i + 1), short: String(e.x), line: "6-8", src: "Статья 6.8",
        vars: [["x", e.x], ["heap.Count", e.heap.length], ["минимум", e.heap[0]]] };
      if (e.out === null) {
        st.title = "Кладём: в куче ещё есть место";
        st.p = ["Элемент " + e.x + " кладём в кучу. В ней пока не больше K = " + k + " элементов, извлекать нечего.",
                saidFill ? "В корне всегда наименьший из положенных: сейчас это " + e.heap[0] + "." : "Задача: K наибольших элементов. Сортировать всё — O(n log n). Вместо этого держим минимальную кучу размера K; в корне — наименьший из отобранных."];
        saidFill = true;
      } else if (e.out === e.x) {
        st.title = "Новичок сам оказался минимумом";
        st.p = ["Кладём " + e.x + ": в куче стало K + 1 элементов, извлекаем минимум. Минимум — сам новичок, он сразу уходит.",
                saidSelf ? "Состав кучи не изменился." : "Контринтуитивное место: для K наибольших нужна минимальная куча. В её корне лежит худший из лучших — его и вытесняют."];
        saidSelf = true;
      } else {
        st.title = "Более крупный вытесняет корень";
        st.p = ["Кладём " + e.x + ": стало K + 1 элементов, извлекаем минимум. Уходит прежний корень, " + e.out + "; новый корень — " + e.heap[0] + ".",
                saidOut ? "В куче по-прежнему K лучших из просмотренных." : "Каждая операция с кучей стоит O(log K), а не O(log n): куча не растёт больше K + 1."];
        saidOut = true;
      }
      steps.push(st);
    });
    var first = D.ev.findIndex(function (e) { return e.out !== null; });
    if (first > 0) { steps[first].ask = { q: "В куче уже K = " + k + " элементов, минимум — " + D.ev[first - 1].heap[0] + ". Приходит " + D.ev[first].x + ". Что уйдёт из кучи?",
      opts: ["Наибольший элемент", "Минимум из K + 1 элементов", "Ничего"], ok: 1, why: "После вставки извлекают минимум: в куче остаются K наибольших." }; }
    TAIL.forEach(function (t) { steps.push(t); });
    return steps;
  }
  function ranges(ns) {
    var out = [], a = null, b = null;
    ns.forEach(function (n) { if (b !== null && n === b + 1) { b = n; } else { if (a !== null) { out.push(a === b ? "" + a : a + "-" + b); } a = b = n; } });
    if (a !== null) { out.push(a === b ? "" + a : a + "-" + b); }
    return out.join(",");
  }

  window.PAGE = {
    slug: "heap-topk",
    title: "Куча и K лучших",
    sub: "K наибольших элементов без сортировки всего входа",
    brief: [{"t": "Коротко: Куча, K лучших и интервалы", "text": "— Куча — дерево в массиве, где родитель не больше потомков (минимальная куча): минимум доступен за O(1), вставка и извлечение — O(log n).\n— PriorityQueue<TElement, TPriority> — куча в .NET: первым выходит элемент с наименьшим приоритетом.\n— K лучших — куча размера K вместо сортировки всего входа: O(n log K) вместо O(n log n).\n— Слияние K отсортированных последовательностей — куча из текущих голов: O(N log K).\n— Интервалы — почти всегда начинаются с сортировки по началу; два интервала пересекаются, если начало второго не позже конца первого.\n— Метод событий — разложить интервалы на «+1 в начале» и «−1 в конце», отсортировать, идти со счётчиком."}],
    size: [900, 460],
    code: "var q = new PriorityQueue<string, int>();\nq.Enqueue(\"низкий\", 5);\nq.Enqueue(\"срочный\", 1);\nq.Dequeue(); // \"срочный\"\n\nheap.Enqueue(query, count);\nif (heap.Count > k)\n  heap.Dequeue();",
    css: '#stage #cur{transition:transform .6s cubic-bezier(.45,0,.2,1), opacity .3s}',
    input: {
      fields: [{ key: "arr", label: "Числа (например, частоты запросов)", value: "5, 2, 8, 1, 6", width: 280 }, { key: "k", label: "K", value: "3", width: 90 }],
      hint: "От 4 до 7 целых чисел и K от 1 до 4, меньше количества чисел.",
      apply: function (v) {
        var parts = String(v.arr).split(/[\s,;]+/).filter(function (x) { return x !== ""; }), a = parts.map(Number), k = Number(String(v.k).trim());
        if (parts.length < 4 || parts.length > 7) { return "Нужно от 4 до 7 чисел."; }
        if (a.some(function (x) { return !Number.isInteger(x) || Math.abs(x) > 999; })) { return "Только целые числа от −999 до 999."; }
        if (!Number.isInteger(k) || k < 1 || k > 4 || k >= a.length) { return "K — целое от 1 до 4 и меньше количества чисел."; }
        D = { a: a, k: k, ev: run(a, k) };
        window.PAGE.steps = makeSteps();
        return null;
      }
    },
    scene: function (s) {
      var a = D.a, k = D.k, ev = D.ev, n = a.length, last = n + 4, pitch = Math.min(100, Math.floor(540 / n)), w = pitch - 10;
      s.text(40, 66, "вход, K = " + k, { mono: true, bold: true });
      a.forEach(function (x, i) { s.box(null, 40 + i * pitch, 80, w, 56, { kind: "line", rx: 6, label: String(x), size: 18 }); });
      s.raw('<rect id="cur" x="36" y="76" width="' + (w + 8) + '" height="64" rx="8" fill="none" stroke="var(--core)" stroke-width="3"/>');
      s.frame("h", 40, 190, 560, 150, { title: "минимальная куча размера K: корень слева" });
      var cells = {}, outs = {};
      for (var st = 2; st <= last; st++) {
        var e = ev[Math.min(st - 2, n - 1)];
        e.heap.forEach(function (x, pos) { var key = pos + "|" + x; (cells[key] = cells[key] || []).push(st); });
      }
      Object.keys(cells).forEach(function (key) { var q = key.split("|"); s.box(null, 70 + Number(q[0]) * 128, 240, 112, 60, { kind: q[0] === "0" ? "core" : "line", rx: 30, label: q[1], size: 18, steps: ranges(cells[key]) }); });
      s.text(126, 320, "минимум", { anchor: "middle", tone: "mute", size: 14, steps: "2-" + last });
      ev.forEach(function (e, i) {
        if (e.out === null) { return; }
        s.box(null, 680, 240, 130, 60, { kind: "err", rx: 30, label: String(e.out), size: 18, steps: String(i + 2) });
        s.text(745, 326, e.out === e.x ? "выброшен сразу" : "вытеснен", { anchor: "middle", tone: "err", steps: String(i + 2) });
      });
      function note(stp, lines, tone) { s.text(450, 400, lines, { anchor: "middle", steps: stp, lh: 24, tone: tone, size: 15 }); }
      note("1", ["в корне — наименьший: O(1); вставка и извлечение — O(log n)"]);
      ev.forEach(function (e, i) {
        note(String(i + 2), [e.out === null ? "кладём " + e.x + ": в куче " + e.heap.length + " из " + k : "кладём " + e.x + " → стало K + 1 → извлекаем минимум: " + e.out], e.out === null ? undefined : (e.out === e.x ? "err" : undefined));
      });
      note((n + 2) + "-" + last, ["в куче — K наибольших: " + ev[n - 1].heap.join(", ") + "; корень — худший из лучших"], "ok");
    },
    onStep: function (stage, n) {
      var cur = stage.querySelector("#cur"), N = D.a.length, pitch = Math.min(100, Math.floor(540 / N));
      if (!cur) { return; }
      cur.style.transform = "translate(" + (Math.min(Math.max(n - 2, 0), N - 1) * pitch) + "px,0)";
      cur.style.opacity = (n >= 2 && n <= N + 1) ? 1 : 0;
    },
    steps: [],

  quiz: [
    {"q": "Что напечатает код?", "code": "var q = new PriorityQueue<string, int>();\nq.Enqueue(\"низкий\", 5);\nq.Enqueue(\"срочный\", 1);\nq.Enqueue(\"средний\", 3);\nConsole.Write(q.Dequeue());", "opts": ["Исключение", "`средний`", "`срочный`", "`низкий`"], "ok": 2, "step": 1, "why": "Первым выходит элемент с наименьшим приоритетом. Проверено запуском в .NET 8."},
    {"q": "Какая сложность поиска K лучших кучей размера K?", "opts": ["O(n log n)", "O(n²)", "O(K)", "O(n log K)"], "ok": 3, "step": 5, "why": "Куча не растёт больше K + 1, каждая операция стоит O(log K)."},
    {"q": "Данные идут потоком, вход целиком не помещается в память. Что выбрать для K лучших?", "opts": ["Сортировку", "Быстрый выбор", "Словарь", "Кучу размера K"], "ok": 3, "step": 6, "why": "Сортировке и быстрому выбору нужны все данные в памяти."},
    {"q": "Как изменить приоритет элемента в `PriorityQueue`?", "opts": ["Никак: кладут новую запись, а устаревшие пропускают при извлечении", "Через индексатор", "Удалить и вставить за O(1)", "Методом `Update`"], "ok": 0, "step": 7, "why": "Порядок при равных приоритетах тоже не гарантирован."}
  ]
  };
})();
