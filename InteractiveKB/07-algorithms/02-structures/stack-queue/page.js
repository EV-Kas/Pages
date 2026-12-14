/* Стек, очередь, монотонный стек. Источник: статья 6.4.
   Шаги строятся из трассы: алгоритм на JS повторяет листинг C# построчно; листинг проверен запуском в .NET 8. */
(function () {
  var CODE = [
    "var result = new int[prices.Length];",
    "var stack = new Stack<int>();",
    "for (int i = 0; i < prices.Length; i++)",
    "{",
    "  while (stack.Count > 0 &&",
    "    prices[stack.Peek()] < prices[i])",
    "  {",
    "    int j = stack.Pop();",
    "    result[j] = i - j;",
    "  }",
    "  stack.Push(i);",
    "}",
    "return result;"
  ].join("\n");
  var D = { p: [], tr: [] };

  function run(p) {
    var stack = [], res = p.map(function () { return null; }), tr = [];
    for (var i = 0; i < p.length; i++) {
      var popped = [], before = stack.slice();
      while (stack.length && p[stack[stack.length - 1]] < p[i]) { var j = stack.pop(); res[j] = i - j; popped.push(j); }
      stack.push(i);
      tr.push({ i: i, popped: popped, before: before, stack: stack.slice(), res: res.slice() });
    }
    return tr;
  }
  function ranges(ns) {
    var out = [], a = null, b = null;
    ns.forEach(function (n) { if (b !== null && n === b + 1) { b = n; } else { if (a !== null) { out.push(a === b ? "" + a : a + "-" + b); } a = b = n; } });
    if (a !== null) { out.push(a === b ? "" + a : a + "-" + b); }
    return out.join(",");
  }
  function days(js) { return js.length === 1 ? "день " + js[0] : "дни " + js.slice(0, -1).join(", ") + " и " + js[js.length - 1]; }

  function makeSteps() {
    var p = D.p, tr = D.tr, steps = [];
    steps.push({ tag: "основа", short: "Стек", title: "Стек: последним пришёл — первым ушёл", line: "1-2",
      p: ["`Stack<T>` — динамический массив внутри, `Push` и `Pop` за O(1) в среднем. Стек нужен там, где есть вложенность или «вернуться к предыдущему»: скобки, обход без рекурсии.",
          "Задача для этой страницы: для каждого дня найти, через сколько дней цена станет выше. В лоб — вложенный цикл, O(n²)."],
      src: "Статья 6.4, задача E-14" });
    var saidWait = false, saidPop = false, asked = false;
    tr.forEach(function (it, k) {
      var st = { tag: "день " + it.i, short: "День " + it.i, src: "Статья 6.4",
        vars: [["i", it.i], ["prices[i]", p[it.i]], ["stack.Count", it.stack.length]] };
      if (it.popped.length) {
        st.line = "5-11";
        st.title = it.popped.length > 1 ? "Один день закрывает несколько ожиданий" : "Новая цена выше — снимаем со стека";
        st.p = ["Цена дня " + it.i + " (" + p[it.i] + ") выше, чем у вершины стека. " + (it.popped.length > 1 ? "Ответ получают " : "Ответ получает ") + days(it.popped) +
                  ": " + it.popped.map(function (j) { return "`" + it.i + " − " + j + " = " + (it.i - j) + "`"; }).join(", ") + ". Снимаем, пока вершина меньше текущей цены.",
                saidPop ? "Признак задачи на монотонный стек: «ближайший справа больший», «сколько дней ждать», «площадь под гистограммой»."
                        : "Потом текущий день сам встаёт в стек: теперь ждёт он."];
        saidPop = true;
      } else {
        st.line = "5-6,11";
        st.title = k === 0 ? "В стеке лежат дни, которые ждут" : "Цена не выше — просто кладём";
        st.p = [k === 0 ? "Идём по дням слева направо. Стек пуст, снимать некого: день 0 встаёт в стек и ждёт цену выше " + p[0] + "."
                        : "Цена дня " + it.i + " (" + p[it.i] + ") не выше вершины стека: никто не дождался. День " + it.i + " кладётся поверх.",
                saidWait ? "Порядок в стеке сохраняется: снизу вверх цены не растут."
                         : "В стеке — индексы дней, для которых более высокая цена ещё не встретилась. Индексы, а не цены: по индексу получают и цену, и расстояние. Значения снизу вверх не растут: это монотонный стек."];
        saidWait = true;
      }
      var next = tr[k + 1];
      if (!asked && next && next.popped.length) {
        asked = true;
        var c = next.popped.length;
        st.ask = { q: "В стеке ждут " + days(it.stack) + " (цены: " + it.stack.map(function (j) { return p[j]; }).join(", ") + "). Приходит день " + next.i + " с ценой " + p[next.i] + ". Сколько дней получат ответ?",
          opts: ["Ни одного", "Один", "Два", "Три или больше"], ok: Math.min(c, 3), why: "Снимаем со стека, пока цена на вершине меньше текущей." };
      }
      steps.push(st);
    });
    var left = tr.length ? tr[tr.length - 1].stack : [];
    steps.push({ tag: "сложность", short: "Почему O(n)", title: "Цикл в цикле, но O(n)", line: "13", vars: [["stack.Count", left.length]],
      p: ["В стеке " + (left.length > 1 ? "остались " : "остался ") + days(left) + ": для " + (left.length > 1 ? "них" : "него") + " цена выше не станет, ответ 0. Массив результатов изначально заполнен нулями.",
          "Почему O(n): каждый индекс кладётся в стек один раз и снимается не больше одного раза. Всего не больше 2n операций. Тот же довод, что у [[sliding-window]]."],
      src: "Статья 6.4" });
    steps.push({ tag: "итог", short: "Итог", title: "Итог",
      sum: ["Стек — для вложенности и возврата к предыдущему; очередь `Queue<T>` — основа обхода в ширину ([[tree-traversal]]).",
            "Монотонный стек находит «ближайший больший» для каждого элемента за O(n).",
            "В стеке хранят индексы: нужны расстояния."],
      qa: [
        { q: "Три ошибки в задаче на скобки?", a: "Закрывающая при пустом стеке, незакрытые в конце, пересечение `([)]`." },
        { q: "Как сделать очередь на двух стеках?", a: "Один на запись, второй на чтение; перекладывать, когда стек чтения пуст. O(1) в среднем." },
        { q: "Как получить минимум стека за O(1)?", a: "Второй стек с текущими минимумами." },
           { q: "Чем Stack<T> реализован внутри?", a: "Динамический массив; Push — O(1) в среднем." },
           { q: "Как найти начало цикла в списке?", a: "После встречи вернуть один указатель в голову и двигать оба по шагу — встретятся в начале цикла." },
           { q: "Как удалить k-й узел с конца за один проход?", a: "Два указателя с отрывом в k узлов." },
           { q: "Почему в монотонном стеке индексы?", a: "Нужны расстояния; значение достаётся по индексу." }],
      src: "Статья 6.4. Связный список: [[linked-list]]. Дальше: [[command-memento|отмена действия на двух стеках]]" });
    return steps;
  }

  function geom() { var n = D.p.length, pitch = Math.min(100, Math.floor(570 / n)); return { pitch: pitch, w: pitch - 10, x0: 50 }; }

  window.PAGE = {
    slug: "stack-queue",
    title: "Стек и монотонный стек",
    sub: "Через сколько дней цена станет выше — за O(n)",
    brief: [{"t": "Коротко: Стек, очередь и связные списки", "text": "— Стек — «последним пришёл, первым ушёл»: Stack<T> , операции O(1). Нужен там, где есть вложенность или «вернуться к предыдущему».\n— Очередь — «первым пришёл, первым ушёл»: Queue<T> ; основа обхода в ширину.\n— Монотонный стек — стек, в котором значения только убывают (или только растут); находит «ближайший больший» для каждого элемента за O(n).\n— Связный список — узлы со ссылкой на следующий: вставка и удаление по известному узлу O(1), доступ по номеру O(n).\n— Фиктивный головной узел — узел перед настоящей головой: убирает особые случаи при вставке и удалении первого элемента.\n— Быстрый и медленный указатели — середина списка и поиск цикла без дополнительной памяти."}],
    size: [900, 500],
    code: CODE,
    css: '#stage #cur{transition:transform .6s cubic-bezier(.45,0,.2,1), opacity .3s}',
    input: {
      fields: [{ key: "arr", label: "Цены по дням", value: "3, 1, 4, 2, 5", width: 260 }],
      hint: "От 3 до 7 целых чисел; схема, стек и результат пересчитаются.",
      apply: function (v) {
        var parts = String(v.arr).split(/[\s,;]+/).filter(function (x) { return x !== ""; });
        var p = parts.map(Number);
        if (parts.length < 3 || parts.length > 7) { return "Нужно от 3 до 7 чисел."; }
        if (p.some(function (x) { return !Number.isInteger(x) || Math.abs(x) > 999; })) { return "Только целые числа от −999 до 999."; }
        D = { p: p, tr: run(p) };
        window.PAGE.steps = makeSteps();
        return null;
      }
    },

    scene: function (s) {
      var g = geom(), p = D.p, tr = D.tr, n = p.length, fin = n + 2, last = n + 3;
      s.text(g.x0, 66, "prices", { mono: true, bold: true });
      p.forEach(function (v, i) {
        s.box("c" + i, g.x0 + i * g.pitch, 80, g.w, 60, { kind: "line", rx: 6, label: String(v), size: 20 });
        s.text(g.x0 + i * g.pitch + g.w / 2, 160, (g.pitch < 80 ? "д. " : "день ") + i, { anchor: "middle", tone: "mute" });
      });
      s.raw('<rect id="cur" x="' + (g.x0 - 4) + '" y="76" width="' + (g.w + 8) + '" height="68" rx="8" fill="none" stroke="var(--core)" stroke-width="3"/>');
      s.text(g.x0, 226, "result", { mono: true, bold: true, steps: "2-" + last });
      var wait = {}, done = {}, items = {};
      for (var st = 2; st <= last; st++) {
        var it = tr[Math.min(st - 2, n - 1)], end = st >= fin;
        it.res.forEach(function (v, i) {
          if (i > it.i) { return; }
          if (v !== null) { (done[i + "|" + v] = done[i + "|" + v] || []).push(st); }
          else if (end) { (done[i + "|0"] = done[i + "|0"] || []).push(st); }
          else { (wait[i] = wait[i] || []).push(st); }
        });
        it.stack.forEach(function (j, row) { var key = row + "|" + j; (items[key] = items[key] || []).push(st); });
      }
      Object.keys(wait).forEach(function (i) { s.box(null, g.x0 + i * g.pitch, 240, g.w, 54, { kind: "soft", rx: 6, label: "?", size: 18, steps: ranges(wait[i]) }); });
      Object.keys(done).forEach(function (key) { var q = key.split("|"); s.box(null, g.x0 + q[0] * g.pitch, 240, g.w, 54, { kind: "ok", rx: 6, label: q[1], size: 18, steps: ranges(done[key]) }); });
      s.frame("st", 650, 40, 210, 430, { title: "стек: индексы дней", steps: "1-" + last });
      Object.keys(items).forEach(function (key) {
        var q = key.split("|"), j = Number(q[1]);
        s.box(null, 670, 416 - Number(q[0]) * 52, 170, 44, { kind: "core", rx: 6, label: "день " + j + " (цена " + p[j] + ")", size: 14, steps: ranges(items[key]) });
      });
      function note(stp, lines, tone) { s.text(g.x0, 350, lines, { steps: stp, lh: 26, tone: tone, size: 15 }); }
      note("1", ["стек: последним пришёл — первым ушёл", "Push и Pop за O(1)"]);
      tr.forEach(function (it, k) {
        if (it.popped.length) { note(String(k + 2), ["цена " + p[it.i] + " выше вершины: " + days(it.popped) + " — дождались", "расстояния: " + it.popped.map(function (j) { return it.i + " − " + j + " = " + (it.i - j); }).join(", ")], "ok"); }
        else if (k === 0) { note("2", ["стек пуст: день 0 встаёт в стек", "и ждёт цену выше " + p[0]]); }
        else { note(String(k + 2), ["цена " + p[it.i] + " не выше вершины (" + p[it.before[it.before.length - 1]] + ")", "день " + it.i + " встаёт в стек"]); }
      });
      note(fin + "-" + last, ["кто остался в стеке: выше не станет → 0", "каждый индекс кладётся и снимается один раз: O(n)"]);
    },

    onStep: function (stage, n) {
      var g = geom(), cur = stage.querySelector("#cur"), N = D.p.length;
      if (!cur) { return; }
      var i = Math.min(Math.max(n - 2, 0), N - 1);
      cur.style.transform = "translate(" + (i * g.pitch) + "px,0)";
      cur.style.opacity = (n >= 2 && n <= N + 1) ? 1 : 0;
    },

    steps: [],

  quiz: [
    {"q": "Что вернёт метод для цен `[3, 1, 4, 2, 5]`?", "code": "// через сколько дней цена станет выше; 0 — не станет\nDaysUntilHigher(new[] { 3, 1, 4, 2, 5 })", "opts": ["`[2, 1, 2, 1, 0]`", "`[2, 1, 0, 1, 0]`", "`[1, 1, 1, 1, 0]`", "`[4, 3, 2, 1, 0]`"], "ok": 0, "step": 5, "why": "Проверено запуском в .NET 8."},
    {"q": "Почему в монотонном стеке хранят индексы, а не значения?", "opts": ["Так короче", "По индексу получают и значение, и расстояние", "Значения нельзя сравнивать", "Индексы уникальны"], "ok": 1, "step": 2, "why": "Ответ — разность индексов."},
    {"q": "Почему решение работает за O(n), хотя в нём цикл в цикле?", "opts": ["Массив отсортирован", "Это не O(n)", "Внутренний цикл короткий", "Каждый индекс кладётся в стек один раз и снимается не больше одного раза"], "ok": 3, "step": 6, "why": "Всего не больше 2n операций."},
    {"q": "По какому признаку узнать задачу на монотонный стек?", "opts": ["«Найти пару с суммой»", "«Ближайший справа больший», «сколько дней ждать»", "«Отсортировать»", "«Найти дубликаты»"], "ok": 1, "step": 5, "why": "Ещё один пример — площадь под гистограммой."}
  ]
};
})();
