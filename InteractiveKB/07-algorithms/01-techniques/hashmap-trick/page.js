/* Словарь вместо вложенного цикла. Источник: статья 6.2.
   Шаги строятся из трассы: алгоритм на JS повторяет листинг C# построчно; листинг проверен запуском в .NET 8. */
(function () {
  var CODE = [
    "var seen = new Dictionary<int, int>();",
    "for (int i = 0; i < nums.Length; i++)",
    "{",
    "  int need = target - nums[i];",
    "  if (seen.TryGetValue(need, out int j))",
    "    return [j, i];",
    "  seen[nums[i]] = i;",
    "}",
    "return [];"
  ].join("\n");
  var D = { a: [], target: 0, trace: [], found: null };

  function run(a, T) {
    var seen = {}, order = [], tr = [];
    for (var i = 0; i < a.length; i++) {
      var need = T - a[i], it = { i: i, need: need };
      if (Object.prototype.hasOwnProperty.call(seen, need)) { it.hit = seen[need]; it.dict = order.map(function (k) { return [k, seen[k]]; }); tr.push(it); return { trace: tr, found: [seen[need], i] }; }
      if (!Object.prototype.hasOwnProperty.call(seen, a[i])) { order.push(a[i]); } else { it.over = seen[a[i]]; }
      seen[a[i]] = i;
      it.dict = order.map(function (k) { return [k, seen[k]]; });
      tr.push(it);
    }
    return { trace: tr, found: null };
  }
  function ranges(ns) {
    var out = [], a = null, b = null;
    ns.forEach(function (n) { if (b !== null && n === b + 1) { b = n; } else { if (a !== null) { out.push(a === b ? "" + a : a + "-" + b); } a = b = n; } });
    if (a !== null) { out.push(a === b ? "" + a : a + "-" + b); }
    return out.join(",");
  }

  function makeSteps() {
    var a = D.a, T = D.target, tr = D.trace, steps = [];
    steps.push({ tag: "задача", short: "Задача", title: "Найти два числа с заданной суммой",
      p: ["Дан массив и число `target`. Нужно вернуть индексы двух элементов, которые в сумме дают `target`.",
          "Решение в лоб — вложенный цикл: для каждого элемента перебрать все остальные. Это O(n²). Шкала сложности: [[collections-cheatsheet]]."],
      src: "Статья 6.2, задача E-01" });
    steps.push({ tag: "идея", short: "Идея", title: "Для каждого элемента известен парный", line: "1,4", vars: [["target", T]],
      ask: { q: "Идём по массиву и ищем пару с суммой `target`. Что делать сначала: положить текущий элемент в словарь или поискать парный?",
        opts: ["Сначала положить", "Сначала поискать парный, потом положить", "Порядок не важен"], ok: 1,
        why: "Иначе при `target = 2 * x` элемент спарится сам с собой." },
      p: ["Если текущее число `x`, то парное ему — `target − x`. Вопрос только в том, встречалось ли оно раньше.",
          "На вопрос «встречалось ли» словарь отвечает за O(1) ([[dictionary]]). Идём по массиву и запоминаем: значение → индекс."],
      src: "Статья 6.2" });
    var extra = [
      "Порядок важен: сначала проверка, потом запись. Он закрывает случай `target = 2 * x` с одним `x` — элемент не спарится сам с собой.",
      "Перед каждой итерацией в словаре лежат все элементы левее текущего. Это инвариант цикла; его произносят вслух: он же доказывает правильность.",
      "Словарь растёт с каждым шагом: за скорость платим памятью, O(n)."
    ];
    tr.forEach(function (it, k) {
      var x = a[it.i], st = { tag: "проход", short: "i = " + it.i, src: "Статья 6.2",
        vars: [["i", it.i], ["nums[i]", x], ["need", it.need], ["seen.Count", it.dict.length]] };
      if (it.hit !== undefined) {
        st.title = "Парный найден"; st.line = "4-6"; st.vars.push(["j", it.hit]);
        st.p = ["Для числа " + x + " парное — `" + T + " − " + x + " = " + it.need + "`, и оно уже в словаре с индексом " + it.hit + ". Ответ: `[" + it.hit + ", " + it.i + "]`.",
                "Понадобился один проход: время O(n), память O(n). Вопрос, который задают всегда: что служит ключом? Для пары с суммой — само число; для анаграмм — отсортированные буквы или массив частот."];
      } else {
        st.title = k === 0 ? "Сначала проверка, потом запись" : it.over !== undefined ? "Значение повторилось" : "Парного нет — запоминаем"; st.line = "4-5,7";
        st.p = ["Для числа " + x + " нужно `" + T + " − " + x + " = " + it.need + "`. В словаре его нет, поэтому " +
                  (it.over !== undefined ? "записываем " + x + " заново: индекс " + it.over + " заменяется на " + it.i + "." : "запоминаем: `" + x + " → " + it.i + "`."),
                extra[Math.min(k, extra.length - 1)]];
      }
      steps.push(st);
    });
    if (!D.found) {
      steps.push({ tag: "ответ", short: "Пары нет", title: "Массив кончился: пары нет", line: "9", vars: [["seen.Count", tr.length ? tr[tr.length - 1].dict.length : 0]],
        p: ["Ни для одного элемента парный не встретился. Метод возвращает пустой массив.",
            "Что возвращать, когда ответа нет, уточняют до кода: пустой массив, `null` или исключение."],
        src: "Статья 6.2" });
    }
    steps.push({ tag: "итог", short: "Итог", title: "Итог",
      sum: ["Словарь заменяет вложенный цикл: «найти парный» за O(1) вместо O(n).",
            "Сначала проверка, потом запись.",
            "Называй инвариант, ключ словаря, время и память."],
      qa: [
        { q: "Что такое подсчёт частот?", a: "Словарь «значение → сколько раз»: основа задач на анаграммы, дубликаты, «самый частый»." },
        { q: "Что такое префиксные суммы?", a: "Массив сумм от начала; сумма любого отрезка за O(1). Отрезок с суммой K заканчивается здесь, если раньше встречался префикс `sum − K`." },
        { q: "Когда вместо словаря берут массив?", a: "Когда алфавит мал и известен: `int[26]` для строчных латинских букв." },
           { q: "Чем плохо решение через два вложенных цикла?", a: "O(n²); словарь снижает до O(n) ценой O(n) памяти." },
           { q: "А если память O(1)?", a: "Отсортировать и идти двумя указателями — O(n log n); индексы при этом теряются." },
           { q: "Почему в задаче на сумму отрезка нельзя окно?", a: "При отрицательных числах сумма окна не монотонна: сужение может её увеличить." },
           { q: "Чем HashSet отличается от Dictionary ?", a: "Множество хранит только ключи; нужен счётчик или индекс — словарь." },
           { q: "Что будет при коллизиях?", a: "Операции деградируют до O(n); для чисел и строк стандартный хеш это практически исключает." },
           { q: "Как изменится решение, если данные приходят потоком?", a: "Словарь частот и накопленная сумма уже потоковые; сортировку всего входа заменить кучей." }],
      src: "Статья 6.2" });
    return steps;
  }

  function geom() { var n = D.a.length, pitch = Math.min(90, Math.floor(490 / n)); return { pitch: pitch, w: pitch - 10, x0: 40 }; }

  window.PAGE = {
    slug: "hashmap-trick",
    title: "Словарь вместо вложенного цикла",
    sub: "Две суммы за один проход",
    brief: [{"t": "Коротко: Массивы, строки и хеш-таблицы", "text": "— Один проход с накоплением — идём по массиву и держим состояние (сумма, максимум, счётчик); большинство простых задач решается так.\n— Инвариант цикла — что верно перед каждой итерацией; его произносят вслух, он же доказывает правильность.\n— Словарь вместо вложенного цикла — «для каждого элемента найти парный» за O(1) вместо O(n).\n— Подсчёт частот — словарь «значение → сколько раз»; основа задач на анаграммы, дубликаты, «самый частый».\n— Префиксные суммы — массив сумм от начала; сумма любого отрезка за O(1)."}],
    size: [900, 500],
    code: CODE,
    css: '#stage #cur{transition:transform .6s cubic-bezier(.45,0,.2,1), opacity .3s}#stage .cell.hit rect{stroke:var(--fresh);stroke-width:3.4}',
    input: {
      fields: [{ key: "arr", label: "Массив nums", value: "2, 7, 11, 15, 4", width: 260 },
               { key: "target", label: "target", value: "15", width: 100 }],
      hint: "От 2 до 7 целых чисел в любом порядке; схема, шаги и словарь пересчитаются.",
      apply: function (v) {
        var parts = String(v.arr).split(/[\s,;]+/).filter(function (x) { return x !== ""; });
        var a = parts.map(Number), t = Number(String(v.target).trim());
        if (parts.length < 2 || parts.length > 7) { return "Нужно от 2 до 7 чисел."; }
        if (a.some(function (x) { return !Number.isInteger(x) || Math.abs(x) > 999; }) || !Number.isInteger(t) || String(v.target).trim() === "") { return "Только целые числа от −999 до 999."; }
        var r = run(a, t);
        D = { a: a, target: t, trace: r.trace, found: r.found };
        window.PAGE.steps = makeSteps();
        return null;
      }
    },

    scene: function (s) {
      var g = geom(), a = D.a, T = D.target, tr = D.trace, last = tr.length + 2 + (D.found ? 0 : 1) + 1;
      s.text(g.x0, 56, "nums, target = " + T, { mono: true, bold: true });
      a.forEach(function (v, i) {
        var x = g.x0 + i * g.pitch;
        s.raw('<g class="cell" data-i="' + i + '"><rect x="' + x + '" y="70" width="' + g.w + '" height="60" rx="6" fill="#fff" stroke="var(--line)" stroke-width="1.6"/>' +
          '<text x="' + (x + g.w / 2) + '" y="108" text-anchor="middle" font-size="18" font-weight="500" fill="var(--ink)">' + v + '</text>' +
          '<text x="' + (x + g.w / 2) + '" y="152" text-anchor="middle" font-size="14" fill="rgba(0,0,0,.5)">i=' + i + '</text></g>');
      });
      s.raw('<rect id="cur" x="' + (g.x0 - 4) + '" y="66" width="' + (g.w + 8) + '" height="68" rx="8" fill="none" stroke="var(--core)" stroke-width="3"/>');
      s.group({ steps: "1" }, function () {
        var x1 = g.x0 + g.w / 2, x2 = g.x0 + (a.length - 1) * g.pitch + g.w / 2;
        s.raw('<path d="M' + x1 + ' 176C' + (x1 + 60) + ' 220 ' + (x2 - 60) + ' 220 ' + x2 + ' 176" fill="none" stroke="var(--strong)" stroke-width="2" marker-end="url(#m-err)"/>');
        s.text(40, 262, ["вложенный цикл: каждую пару", "проверяем отдельно — O(n²)"], { tone: "err", lh: 24 });
      });
      s.frame("d", 560, 60, 300, 400, { title: "seen: значение → индекс", steps: "2-" + last });
      var rows = {};
      for (var n = 3; n <= last; n++) {
        var it = tr[Math.min(n - 3, tr.length - 1)];
        (it ? it.dict : []).forEach(function (kv, row) { var key = row + "|" + kv[0] + " → " + kv[1]; (rows[key] = rows[key] || []).push(n); });
      }
      Object.keys(rows).forEach(function (key) {
        var p = key.split("|");
        s.box(null, 590, 104 + Number(p[0]) * 48, 240, 38, { kind: "line", rx: 6, label: p[1], size: 15, steps: ranges(rows[key]) });
      });
      s.text(40, 250, ["нужно target − x;", "встречалось ли оно — спросим у словаря"], { steps: "2", lh: 24, mono: true });
      tr.forEach(function (it, k) {
        var x = a[it.i], l1 = "нужно " + T + " − " + x + " = " + it.need;
        if (it.hit !== undefined) { s.text(40, 250, [l1, it.need + " есть: индекс " + it.hit + " → ответ [" + it.hit + ", " + it.i + "]"], { steps: String(k + 3), lh: 24, tone: "ok", mono: true }); }
        else { s.text(40, 250, [l1, it.need + " в словаре нет → запомнить " + x], { steps: String(k + 3), lh: 24, mono: true }); }
      });
      if (!D.found) { s.text(40, 250, ["массив кончился: пары нет", "ответ: []"], { steps: String(tr.length + 3), lh: 24, tone: "err", mono: true }); }
      s.text(40, 360, "один проход: время O(n), память O(n)", { steps: (tr.length + 2) + "-" + last, medium: true });
    },

    onStep: function (stage, n) {
      var g = geom(), tr = D.trace, cur = stage.querySelector("#cur");
      var k = Math.min(Math.max(n - 3, 0), tr.length - 1), it = tr[k];
      if (cur) { cur.style.transform = "translate(" + ((it ? it.i : 0) * g.pitch) + "px,0)"; cur.style.opacity = (n >= 3 && n <= tr.length + 2) ? 1 : 0; }
      var cells = stage.querySelectorAll(".cell"), show = D.found && n >= tr.length + 2;
      for (var i = 0; i < cells.length; i++) { cells[i].classList.toggle("hit", !!show && (i === D.found[0] || i === D.found[1])); }
    },

    steps: [],

  quiz: [
    {"q": "Что вернёт метод?", "code": "// TwoSum: сначала проверка, потом запись\nTwoSum(new[] { 3, 5, 3 }, 6)", "opts": ["`[0, 0]`", "`[1, 2]`", "Пустой результат", "`[0, 2]`"], "ok": 3, "step": 3, "why": "Первая тройка записана в словарь; вторая находит её как парную. Проверено запуском в .NET 8."},
    {"q": "В этом варианте ошибка. Что вернёт вызов `TwoSum(new[] { 3, 5 }, 6)`?", "numbered": true, "code": "for (int i = 0; i < nums.Length; i++)\n{\n  seen[nums[i]] = i;\n  if (seen.TryGetValue(target - nums[i], out int j))\n    return [j, i];\n}\nreturn [];", "opts": ["Пустой результат", "`[0, 0]`: элемент спарился сам с собой", "`[0, 1]`", "Исключение"], "ok": 1, "step": 3, "why": "Запись стоит раньше проверки: тройка находит в словаре саму себя. Проверено запуском в .NET 8."},
    {"q": "Какая сложность решения со словарём?", "opts": ["Время O(n²), память O(1)", "Время O(n log n), память O(1)", "Время O(n), память O(n)", "Время O(1), память O(n)"], "ok": 2, "step": 6, "why": "За скорость платим памятью."},
    {"q": "Что такое инвариант цикла в этом решении?", "opts": ["Сумма не меняется", "Массив отсортирован", "Словарь пуст", "Перед каждой итерацией в словаре лежат все элементы левее текущего"], "ok": 3, "step": 4, "why": "Его произносят вслух: он же доказывает правильность."}
  ]
};
})();
