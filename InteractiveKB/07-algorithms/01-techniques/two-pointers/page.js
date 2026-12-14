/* Два указателя. Источники: статья 6.3, разбор 6.4.2.
   Шаги строятся из трассы: алгоритм на JS повторяет листинг C# построчно; листинг проверен запуском в .NET 8. */
(function () {
  var CODE = [
    "int left = 0;",
    "int right = a.Length - 1;",
    "while (left < right)",
    "{",
    "  int sum = a[left] + a[right];",
    "  if (sum == target)",
    "    return (left, right);",
    "  if (sum < target) left++;",
    "  else right--;",
    "}",
    "return (-1, -1);"
  ].join("\n");
  var D = { a: [], target: 0, trace: [], found: false };

  function run(a, target) {
    var left = 0, right = a.length - 1, tr = [];
    while (left < right) {
      var sum = a[left] + a[right];
      var it = { left: left, right: right, sum: sum };
      if (sum === target) { it.act = "hit"; tr.push(it); return { trace: tr, found: true }; }
      if (sum < target) { it.act = "left"; left++; } else { it.act = "right"; right--; }
      tr.push(it);
    }
    return { trace: tr, found: false, left: left, right: right };
  }

  function makeSteps() {
    var a = D.a, T = D.target, tr = D.trace, steps = [];
    var first = tr[0];
    var init = { tag: "старт", short: "Старт", title: "Указатели на концах массива",
      line: "1-2", vars: [["left", 0], ["right", a.length - 1], ["target", T]],
      p: ["Массив `a` отсортирован: это и есть подсказка. Нужно найти два элемента с суммой `target`. Словарь ([[hashmap-trick]]) тоже решит, но сортировка позволяет обойтись без дополнительной памяти.",
          "Два индекса ставят на концы и двигают навстречу. В листинге подсвечены строки, которые выполняются на этом шаге."],
      src: "Статья 6.3" };
    if (first && first.act !== "hit") {
      init.ask = { q: "Сумма крайних элементов: " + a[first.left] + " + " + a[first.right] + " = " + first.sum + ", а нужно " + T + ". Какой указатель сдвинуть?",
        opts: ["`left` вправо", "`right` влево", "Оба сразу"], ok: first.act === "left" ? 0 : 1,
        why: first.act === "left" ? "Сумма мала: увеличить её можно, только взяв слева число побольше." : "Сумма велика: уменьшить её можно, только взяв справа число поменьше." };
    }
    steps.push(init);
    var saidLeft = false, saidRight = false;
    tr.forEach(function (it, i) {
      var st = { tag: "итерация " + (i + 1), src: "Статья 6.3",
        vars: [["left", it.left], ["right", it.right], ["sum", it.sum], ["target", T]] };
      var expr = "`" + a[it.left] + " + " + a[it.right] + " = " + it.sum + "`";
      if (it.act === "hit") {
        st.short = "Найдено"; st.title = "Сумма совпала: пара найдена"; st.line = "5-7";
        st.p = [expr + " — это `target`. Метод возвращает индексы `(" + it.left + ", " + it.right + ")`.",
                "Понадобилось итераций: " + tr.length + " при длине массива " + a.length + ". Каждый шаг сдвигает один указатель, поэтому шагов не больше n: время O(n), память O(1)."];
      } else if (it.act === "right") {
        st.short = "right влево"; st.title = "Сумма больше нужной — двигаем правый"; st.line = "5,9";
        st.p = [expr + " больше " + T + ". Чтобы уменьшить сумму, сдвигаем `right` влево: к меньшему числу.",
                saidRight ? "Элемент " + a[it.right] + " больше не рассматривается."
                  : "Почему `" + a[it.right] + "` можно отбросить навсегда: он не даст нужной суммы ни с одним элементом правее `left` — все они ещё больше."];
        saidRight = true;
      } else {
        st.short = "left вправо"; st.title = "Сумма меньше нужной — двигаем левый"; st.line = "5,8";
        st.p = [expr + " меньше " + T + ". Чтобы увеличить сумму, сдвигаем `left` вправо: к большему числу.",
                saidLeft ? "Элемент " + a[it.left] + " больше не рассматривается."
                  : "Почему `" + a[it.left] + "` можно отбросить навсегда: он не даст нужной суммы ни с одним элементом левее `right` — все они ещё меньше."];
        saidLeft = true;
      }
      steps.push(st);
    });
    if (!D.found) {
      steps.push({ tag: "ответ", short: "Пары нет", title: "Указатели встретились: пары нет", line: "3,11",
        vars: [["left", D.end[0]], ["right", D.end[1]], ["target", T]],
        p: ["Условие `left < right` перестало выполняться. Все пары, которые могли дать " + T + ", отброшены по дороге.",
            "Метод возвращает `(-1, -1)`. Что возвращать, когда ответа нет, уточняют до кода."],
        src: "Статья 6.3" });
    }
    steps.push({ tag: "итог", short: "Итог", title: "Итог",
      sum: ["Два указателя идут согласованно и заменяют вложенный цикл: O(n) вместо O(n²), без словаря.",
            "Навстречу — с двух концов отсортированного массива: пара с суммой, палиндром, разворот.",
            "Признак задачи: отсортированные данные или непрерывный отрезок."],
      qa: [
        { q: "Какие ещё бывают два указателя?", a: "В одну сторону: «чтение и запись», слияние двух отсортированных последовательностей, «быстрый и медленный»." },
        { q: "Что забывают при слиянии двух списков?", a: "Хвосты после основного цикла." },
        { q: "Что дальше?", a: "Скользящее окно: [[sliding-window]]." },
        { q: "На пальцах: разбор 6.4.2", a: "Двое идут по тёмному коридору, связанные верёвкой длиной k шагов. Когда первый упрётся в стену, второй стоит ровно в k шагах от неё." },
        { q: "Чего не говорить: разбор 6.4.2", a: "«Сначала развернуть список». «Нужно два прохода, иначе никак»." },
           { q: "Почему два указателя дают O(n)?", a: "Каждый указатель движется только в одну сторону и проходит массив не больше одного раза." },
           { q: "Как найти все пары, а не одну?", a: "После найденной пары сдвинуть оба указателя и пропустить дубликаты." },
           { q: "Как решить «тройку с суммой»?", a: "Отсортировать, зафиксировать первый элемент, для остальных — два указателя: O(n²)." },
           { q: "Чем окно отличается от двух указателей?", a: "Окно — частный случай: оба идут вправо, а между ними поддерживается состояние." },
           { q: "Как найти максимум в окне за O(1)?", a: "Монотонная очередь: хранит индексы в порядке убывания значений." },
           { q: "Что изменится для потока данных?", a: "Окно уже потоковое: нужен только буфер на его длину." },
           { q: "Где ломается: разбор 6.4.2", a: "Не проверили, что в списке меньше k узлов: обращение к пустой ссылке на первом же цикле. Сложили все узлы в массив и взяли по индексу: работает, но память O(n), а просили O(1)." }],
      src: "Статья 6.3, разбор 6.4.2" });
    return steps;
  }

  function geom() { var n = D.a.length, w = Math.min(100, Math.floor(800 / n) - 10); return { w: w, pitch: w + 10, x0: Math.round((900 - (n * (w + 10) - 10)) / 2) }; }

  window.PAGE = {
    slug: "two-pointers",
    title: "Два указателя",
    sub: "Пара с суммой в отсортированном массиве за O(n)",
    brief: [{"t": "K-й элемент с конца списка за один проход", "text": "В односвязном списке нельзя идти назад и заранее неизвестна длина. Простое решение в два прохода: посчитать длину, затем дойти до нужного места. За один проход задача решается двумя указателями. Первый указатель уходит вперёд на k узлов. После этого оба идут одновременно, по шагу за раз. Расстояние между ними всё время равно k, поэтому, когда первый выйдет за конец списка, второй будет стоять на k-м узле с конца. Время O(n), дополнительная память O(1). Отдельно нужно обработать случай, когда в списке меньше k узлов."}],
    size: [900, 420],
    code: CODE,
    css: '#stage .ptr{transition:transform .7s cubic-bezier(.45,0,.2,1)}#stage .cell{transition:opacity .4s}#stage .cell.out{opacity:.3}' +
         '#stage .cell.hit rect{stroke:var(--fresh);stroke-width:3.4}',
    input: {
      fields: [{ key: "arr", label: "Отсортированный массив", value: "1, 3, 4, 6, 8, 11, 13", width: 280 },
               { key: "target", label: "target", value: "10", width: 100 }],
      hint: "От 3 до 9 целых чисел по возрастанию; схема, шаги и значения переменных пересчитаются.",
      apply: function (v) {
        var parts = String(v.arr).split(/[\s,;]+/).filter(function (x) { return x !== ""; });
        var a = parts.map(Number), t = Number(String(v.target).trim());
        if (parts.length < 3 || parts.length > 9) { return "Нужно от 3 до 9 чисел."; }
        if (a.some(function (x) { return !Number.isInteger(x) || Math.abs(x) > 999; }) || !Number.isInteger(t) || String(v.target).trim() === "") { return "Только целые числа от −999 до 999."; }
        for (var i = 1; i < a.length; i++) { if (a[i] < a[i - 1]) { return "Массив должен быть отсортирован по возрастанию: алгоритм на это опирается."; } }
        var r = run(a, t);
        D = { a: a, target: t, trace: r.trace, found: r.found, end: [r.left, r.right] };
        window.PAGE.steps = makeSteps();
        return null;
      }
    },

    scene: function (s) {
      var g = geom(), a = D.a, T = D.target, tr = D.trace;
      s.text(g.x0, 56, "a, target = " + T, { mono: true, bold: true });
      a.forEach(function (v, i) {
        var x = g.x0 + i * g.pitch;
        s.raw('<g class="cell" data-i="' + i + '"><rect x="' + x + '" y="80" width="' + g.w + '" height="70" rx="6" fill="#fff" stroke="var(--line)" stroke-width="1.6"/>' +
          '<text x="' + (x + g.w / 2) + '" y="123" text-anchor="middle" font-size="20" font-weight="500" fill="var(--ink)">' + v + '</text>' +
          '<text x="' + (x + g.w / 2) + '" y="172" text-anchor="middle" font-size="14" fill="rgba(0,0,0,.5)">' + i + '</text></g>');
      });
      var cx = g.x0 + g.w / 2;
      s.raw('<g id="pl" class="ptr"><path d="M' + cx + ' 236V190" stroke="var(--core)" stroke-width="3" marker-end="url(#m-core)" fill="none"/><text x="' + cx + '" y="258" text-anchor="middle" font-size="15" font-weight="700" fill="var(--core)">left</text></g>');
      s.raw('<g id="pr" class="ptr"><path d="M' + cx + ' 286V190" stroke="var(--core)" stroke-width="3" marker-end="url(#m-core)" fill="none"/><text x="' + cx + '" y="308" text-anchor="middle" font-size="15" font-weight="700" fill="var(--core)">right</text></g>');
      function note(k, lines, tone) { s.text(450, 356, lines, { anchor: "middle", steps: String(k), lh: 26, tone: tone, size: 15 }); }
      note(1, ["указатели стоят на концах массива"]);
      tr.forEach(function (it, i) {
        var e = a[it.left] + " + " + a[it.right] + " = " + it.sum;
        if (it.act === "hit") { note(i + 2, [e + ": пара найдена"], "ok"); }
        else if (it.act === "right") { note(i + 2, [e + " > " + T + "  →  right влево"], "err"); }
        else { note(i + 2, [e + " < " + T + "  →  left вправо"]); }
      });
      var last = tr.length + 2;
      if (!D.found) { note(last, ["left и right встретились: пары нет"], "err"); last++; }
      note(last, [D.found ? "время O(n), память O(1)" : "время O(n), память O(1); ответ: (-1, -1)"], D.found ? "ok" : undefined);
    },

    onStep: function (stage, n) {
      var g = geom(), tr = D.trace, l, r, hit = false;
      if (n <= 1) { l = 0; r = D.a.length - 1; }
      else if (n - 2 < tr.length) { l = tr[n - 2].left; r = tr[n - 2].right; hit = tr[n - 2].act === "hit"; }
      else if (D.found) { var h = tr[tr.length - 1]; l = h.left; r = h.right; hit = true; }
      else { l = D.end[0]; r = D.end[1]; }
      var pl = stage.querySelector("#pl"), pr = stage.querySelector("#pr");
      if (pl) { pl.style.transform = "translate(" + (l * g.pitch) + "px,0)"; }
      if (pr) { pr.style.transform = "translate(" + (r * g.pitch) + "px,0)"; }
      var cells = stage.querySelectorAll(".cell");
      for (var i = 0; i < cells.length; i++) {
        cells[i].classList.toggle("out", i < l || i > r);
        cells[i].classList.toggle("hit", hit && (i === l || i === r));
      }
    },

    steps: [],

    quiz: [
      { q: "Сумма `a[left] + a[right]` оказалась меньше `target`. Что делает алгоритм?",
        opts: ["Сдвигает `left` вправо", "Сдвигает `right` влево", "Сдвигает оба указателя", "Возвращает `(-1, -1)`"], ok: 0,
        why: "Сумму нужно увеличить, а большее число в отсортированном массиве лежит правее `left`." },
      { q: "Почему `a[left]` можно отбросить навсегда, когда сумма меньше `target`?",
        opts: ["Он уже участвовал в сравнении", "С любым элементом левее `right` сумма будет ещё меньше", "Он меньше `target`", "Так требует условие цикла"], ok: 1,
        why: "Все элементы левее `right` не больше `a[right]`, значит, нужной суммы с `a[left]` уже не получить." },
      { q: "Что вернёт вызов?", code: "PairWithSum(new[] { 2, 5, 9, 14 }, 11)",
        opts: ["`(0, 2)`", "`(1, 2)`", "`(0, 3)`", "`(-1, -1)`"], ok: 0,
        why: "2 + 14 = 16 > 11 → `right` влево; 2 + 9 = 11 → найдено: индексы 0 и 2. Проверено запуском в .NET 8." },
      { q: "В этом варианте есть ошибка. В какой строке?", numbered: true,
        code: "int left = 0, right = a.Length - 1;\nwhile (left <= right)\n{\n  int sum = a[left] + a[right];\n  if (sum == target) return (left, right);\n  if (sum < target) left++;\n  else right--;\n}\nreturn (-1, -1);",
        opts: ["Строка 1", "Строка 2", "Строка 6", "Строка 9"], ok: 1,
        why: "При `left <= right` указатели могут встать на один элемент, и он сложится сам с собой: для `{ 1, 5, 8 }` и 10 метод вернёт `(1, 1)`. Проверено запуском." },
      { q: "Массив не отсортирован, а вернуть нужно исходные индексы. Что выгоднее?",
        opts: ["Отсортировать и взять два указателя", "Словарь «значение → индекс» за один проход", "Вложенный цикл", "Бинарный поиск"], ok: 1,
        why: "Сортировка добавит O(n log n) и потеряет исходные индексы; словарь даёт O(n) по времени ценой O(n) памяти." }
    ]
  };
})();
