/* Бинарный поиск. Источник: статья 6.5.
   Шаги строятся из трассы: алгоритм на JS повторяет листинг C# построчно; листинг проверен запуском в .NET 8. */
(function () {
  var CODE = [
    "int left = 0, right = a.Length;",
    "while (left < right)",
    "{",
    "  int mid = left",
    "          + (right - left) / 2;",
    "  if (a[mid] < target)",
    "    left = mid + 1;",
    "  else",
    "    right = mid;",
    "}",
    "return left;"
  ].join("\n");
  var D = { a: [], target: 0, trace: [], res: 0 };

  function run(a, target) {
    var left = 0, right = a.length, tr = [];
    while (left < right) {
      var mid = left + Math.floor((right - left) / 2);
      var it = { left: left, right: right, mid: mid, less: a[mid] < target };
      if (it.less) { left = mid + 1; } else { right = mid; }
      tr.push(it);
    }
    return { trace: tr, res: left };
  }

  function makeSteps() {
    var a = D.a, T = D.target, tr = D.trace, steps = [];
    var init = { tag: "старт", short: "Интервал", title: "Ищем границу, а не элемент",
      line: "1", vars: [["left", 0], ["right", a.length], ["target", T]],
      p: ["Массив отсортирован. Ищем левую границу (lower bound): первый индекс, для которого `a[i] >= target`. Если такого нет, ответ — длина массива.",
          "Работаем с полуинтервалом `[left, right)`: ответ всегда внутри, цикл идёт, пока интервал не пуст."],
      src: "Статья 6.5" };
    if (tr.length) {
      var f = tr[0];
      init.ask = { q: "Середина интервала — индекс " + f.mid + ", там лежит " + a[f.mid] + ". Ищем " + T + ". Какую границу сдвинуть?",
        opts: ["`left = mid + 1`", "`right = mid`", "`right = mid - 1`"], ok: f.less ? 0 : 1,
        why: f.less ? "Значение меньше искомого: `mid` точно не ответ, как и всё левее." : "Значение не меньше искомого: `mid` может быть ответом, поэтому он остаётся в интервале." };
    }
    steps.push(init);
    var saidLess = false, saidGe = false;
    tr.forEach(function (it, i) {
      var st = { tag: "итерация " + (i + 1), src: "Статья 6.5",
        vars: [["left", it.left], ["right", it.right], ["mid", it.mid], ["a[mid]", a[it.mid]]] };
      if (it.less) {
        st.short = "left = mid + 1"; st.title = "Значение меньше — отбрасываем левую часть"; st.line = "4-7";
        st.p = ["`a[" + it.mid + "] = " + a[it.mid] + "` меньше " + T + ". `mid` точно не ответ, как и всё левее него: `left = mid + 1`.",
                saidLess ? "Интервал сократился до `[" + (it.mid + 1) + ", " + it.right + ")`."
                  : "Асимметрия не случайна: `left = mid + 1`, но `right = mid`. Перепутать — значит получить зацикливание."];
        saidLess = true;
      } else {
        st.short = "right = mid"; st.title = "Значение не меньше — mid остаётся кандидатом"; st.line = "4-6,8-9";
        st.p = ["`a[" + it.mid + "] = " + a[it.mid] + "` не меньше " + T + ". `mid` может быть ответом, а всё правее точно не первое: `right = mid`.",
                saidGe ? "Интервал сократился до `[" + it.left + ", " + it.mid + ")`."
                  : "Середину считают как `left + (right - left) / 2`, а не `(left + right) / 2`: сумма может переполниться."];
        saidGe = true;
      }
      steps.push(st);
    });
    var r = D.res, none = r === a.length;
    steps.push({ tag: "ответ", short: "Ответ", title: "Интервал пуст: left — ответ", line: "2,11",
      vars: [["left", r], ["right", r]],
      p: ["`left` и `right` сошлись на " + r + ". Инвариант, который произносят вслух: всё левее `left` меньше `target`, всё начиная с `right` — не меньше.",
          none ? "Ответ равен длине массива: элементов, не меньших " + T + ", нет."
               : (a[r] === T ? "На индексе " + r + " лежит " + T + ": это первое вхождение, даже если значение повторяется."
                             : "Числа " + T + " в массиве нет: на индексе " + r + " лежит " + a[r] + " — первый элемент, не меньший искомого. Сюда его можно вставить.")],
      src: "Статья 6.5" });
    steps.push({ tag: "итог", short: "Итог", title: "Итог",
      sum: ["На каждом шаге отбрасывается половина вариантов: O(log n). Здесь итераций: " + tr.length + " при длине " + a.length + ".",
            "Один шаблон: полуинтервал `[left, right)`, `left = mid + 1`, `right = mid`.",
            "Остальное выражается через левую границу: есть ли элемент — `i < a.Length && a[i] == x`; число вхождений — разность двух границ."],
      qa: [
        { q: "Что возвращает Array.BinarySearch, если элемента нет?", a: "Отрицательное число, побитовое дополнение которого — место вставки. При дубликатах — любой из равных, а не первый." },
        { q: "Когда применим бинарный поиск по ответу?", a: "Если условие выполнимо при X, то выполнимо и при любом большем: ищут минимальное X." },
        { q: "Где бинарный поиск внутри базы?", a: "В узлах B-дерева: [[btree-index]]." },
           { q: "Отчего поиск зацикливается?", a: "Сдвиг left = mid при делении с округлением вниз: на двух элементах mid == left и интервал не меняется." },
           { q: "Можно ли искать в связном списке?", a: "Формально да, но доступ к середине O(n) — выигрыша нет." }],
      src: "Статья 6.5. Дальше: [[big-o|рост O(…)]], [[two-pointers|два указателя]]" });
    return steps;
  }

  function geom() { var n = D.a.length, w = Math.min(100, Math.floor(800 / n) - 10); return { w: w, pitch: w + 10, x0: Math.round((900 - (n * (w + 10) - 10)) / 2) }; }

  window.PAGE = {
    slug: "binary-search",
    title: "Бинарный поиск",
    sub: "Левая граница: один шаблон на всё",
    brief: [{"t": "Коротко: Бинарный поиск", "text": "— Бинарный поиск — на каждом шаге отбрасывается половина вариантов: O(log n).\n— Нужна монотонность, а не обязательно отсортированный массив: условие сначала ложно, с какого-то места истинно — ищем границу.\n— Левая граница (lower bound) — первый элемент, не меньший искомого; на ней строятся все остальные варианты.\n— Бинарный поиск по ответу — перебирают не позицию, а само значение ответа, проверяя «достижимо ли».\n— Главные ошибки: зацикливание из-за неверного сдвига границ и переполнение при вычислении середины."}],
    size: [900, 420],
    code: CODE,
    css: '#stage #rng{transition:x .6s cubic-bezier(.45,0,.2,1),width .6s cubic-bezier(.45,0,.2,1),opacity .3s}' +
         '#stage #pm{transition:transform .6s cubic-bezier(.45,0,.2,1),opacity .3s}#stage .cell{transition:opacity .4s}#stage .cell.out{opacity:.3}' +
         '#stage .cell.hit rect{stroke:var(--fresh);stroke-width:3.4}',
    input: {
      fields: [{ key: "arr", label: "Отсортированный массив", value: "1, 3, 3, 5, 8, 9, 12", width: 280 },
               { key: "target", label: "target", value: "5", width: 100 }],
      hint: "От 3 до 9 целых чисел по возрастанию, можно с повторами; попробуй число, которого в массиве нет.",
      apply: function (v) {
        var parts = String(v.arr).split(/[\s,;]+/).filter(function (x) { return x !== ""; });
        var a = parts.map(Number), t = Number(String(v.target).trim());
        if (parts.length < 3 || parts.length > 9) { return "Нужно от 3 до 9 чисел."; }
        if (a.some(function (x) { return !Number.isInteger(x) || Math.abs(x) > 999; }) || !Number.isInteger(t) || String(v.target).trim() === "") { return "Только целые числа от −999 до 999."; }
        for (var i = 1; i < a.length; i++) { if (a[i] < a[i - 1]) { return "Массив должен быть отсортирован по возрастанию: без этого бинарный поиск неприменим."; } }
        var r = run(a, t);
        D = { a: a, target: t, trace: r.trace, res: r.res };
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
          '<text x="' + (x + g.w / 2) + '" y="176" text-anchor="middle" font-size="14" fill="rgba(0,0,0,.5)">' + i + '</text></g>');
      });
      s.raw('<rect id="rng" x="' + (g.x0 - 5) + '" y="74" width="10" height="82" rx="10" fill="none" stroke="var(--core)" stroke-width="3"/>');
      var cx = g.x0 + g.w / 2;
      s.raw('<g id="pm"><path d="M' + cx + ' 240V192" stroke="var(--ink)" stroke-width="2.4" marker-end="url(#m-ink)" fill="none"/><text x="' + cx + '" y="262" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">mid</text></g>');
      function note(k, lines, tone) { s.text(450, 330, lines, { anchor: "middle", steps: String(k), lh: 26, tone: tone, size: 15 }); }
      note(1, ["полуинтервал [0, " + a.length + "): ответ всегда внутри"]);
      tr.forEach(function (it, i) {
        if (it.less) { note(i + 2, ["a[" + it.mid + "] = " + a[it.mid] + " < " + T, "left = mid + 1 = " + (it.mid + 1)]); }
        else { note(i + 2, ["a[" + it.mid + "] = " + a[it.mid] + " ≥ " + T, "right = mid = " + it.mid]); }
      });
      var k = tr.length + 2, r = D.res;
      note(k, ["left == right == " + r + ": интервал пуст", r === a.length ? "ответ — длина массива: такого элемента нет" : "первый элемент, не меньший " + T + ", — на индексе " + r], r === a.length ? "err" : "ok");
      note(k + 1, ["итераций: " + tr.length + ", элементов: " + a.length, "каждый шаг отбрасывает половину вариантов"]);
    },

    onStep: function (stage, n) {
      var g = geom(), tr = D.trace, l, r, mid = -1, done = false;
      if (n <= 1) { l = 0; r = D.a.length; }
      else if (n - 2 < tr.length) { l = tr[n - 2].left; r = tr[n - 2].right; mid = tr[n - 2].mid; }
      else { l = D.res; r = D.res; done = true; }
      var rng = stage.querySelector("#rng"), pm = stage.querySelector("#pm");
      if (rng) {
        rng.setAttribute("x", g.x0 + l * g.pitch - 5);
        rng.setAttribute("width", Math.max(0, (r - l) * g.pitch));
        rng.style.opacity = r > l ? 1 : 0;
      }
      if (pm) { pm.style.opacity = mid >= 0 ? 1 : 0; if (mid >= 0) { pm.style.transform = "translate(" + (mid * g.pitch) + "px,0)"; } }
      var cells = stage.querySelectorAll(".cell");
      for (var i = 0; i < cells.length; i++) {
        cells[i].classList.toggle("out", !done && (i < l || i >= r));
        cells[i].classList.toggle("hit", done && i === D.res);
      }
    },

    steps: [],

    quiz: [
      { q: "Почему середину считают как `left + (right - left) / 2`, а не `(left + right) / 2`?",
        opts: ["Так быстрее", "Сумма `left + right` может переполнить `int`", "Иначе результат округлится вверх", "Разницы нет, дело вкуса"], ok: 1,
        why: "На больших индексах сумма выходит за пределы `int`; разность `right - left` всегда помещается." },
      { q: "Что вернёт вызов?", code: "LowerBound(new[] { 1, 3, 3, 5, 8 }, 9)",
        opts: ["`-1`", "`4`", "`5`", "Исключение"], ok: 2,
        why: "Элементов, не меньших 9, нет: ответ — длина массива, 5. Проверено запуском в .NET 8." },
      { q: "Что вернёт вызов?", code: "LowerBound(new[] { 1, 3, 3, 5, 8 }, 3)",
        opts: ["`1`", "`2`", "`1` или `2` — как повезёт"], ok: 0,
        why: "Левая граница всегда указывает на первое вхождение: индекс 1. Проверено запуском в .NET 8." },
      { q: "В этом варианте есть ошибка. Что произойдёт?", numbered: true,
        code: "int left = 0, right = a.Length;\nwhile (left < right)\n{\n  int mid = left + (right - left) / 2;\n  if (a[mid] < target) left = mid;\n  else right = mid;\n}\nreturn left;",
        opts: ["Вернётся индекс на единицу меньше", "Цикл может не закончиться", "Выход за границы массива", "Ошибки нет"], ok: 1,
        why: "В строке 5 должно быть `left = mid + 1`. При интервале из одного элемента `mid == left`, интервал не сокращается, и цикл зацикливается." },
      { q: "Что возвращает `Array.BinarySearch`, если элемента в массиве нет?",
        opts: ["`-1`", "Отрицательное число: побитовое дополнение места вставки", "Длину массива", "Бросает исключение"], ok: 1,
        why: "Место вставки получают как `~result`. А при дубликатах метод возвращает любой из равных, не обязательно первый." }
    ]
  };
})();
