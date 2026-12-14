/* LRU-кэш. Источник: статья 7.2.
   Шаги строятся из трассы операций: кэш моделируется на JS по тем же правилам, что класс из статьи. */
(function () {
  var D = { cap: 3, ev: [] };
  var HEAD = { tag: "задача", short: "Требования", title: "Кэш, который вытесняет давно не использованное",
      p: ["Формат секции: «реализуйте класс с такими операциями». Сначала уточняют операции и их сложность: чтение и запись за O(1)?",
          "Поиск по ключу за O(1) даёт словарь ([[dictionary]]). Порядок использования с перемещением из середины за O(1) — двусвязный список ([[linked-list]]). Словарь хранит ссылки на узлы списка."],
      line: "1-4",
      src: "Статья 7.2, задача F-01" };
  var TAIL = [{ tag: "проверка", short: "Тесты", title: "Что проверяют и какие тесты назвать",
      p: ["Проверяют: чтение обновляет порядок; перезапись не увеличивает размер; ёмкость один; ключ в узле списка.",
          "Тесты: вытеснение при переполнении; чтение спасает от вытеснения; перезапись ключа; ёмкость один; неверная ёмкость — конструктор бросает исключение."],
      src: "Статья 7.2" },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["Словарь + двусвязный список: поиск и перестановка за O(1).",
            "Чтение — тоже использование: узел переезжает в голову.",
            "Ключ хранится в узле, чтобы при вытеснении удалить запись из словаря."],
      qa: [
        { q: "В каком порядке решать задачу на класс?", a: "Операции и сложность → открытые методы без тел → структуры данных и почему → граничные случаи → код и прогон сценария." },
        { q: "Потокобезопасен ли этот класс?", a: "Нет. По умолчанию класс однопоточный, и это говорят вслух. См. [[thread-safe-class]]." },
        { q: "Как быть со временем в таких классах?", a: "Время — зависимость: класс получает `TimeProvider`, а не зовёт `DateTime.UtcNow`. Иначе его не протестировать." },
           { q: "Почему словарь и список, а не одна структура?", a: "Словарь не хранит порядок использования, список не умеет искать по ключу." },
           { q: "Как сделать потокобезопасным?", a: "Одна блокировка на обе операции; чтение тоже под ней — оно меняет порядок." },
           { q: "Как добавить срок жизни записи?", a: "Хранить время истечения, проверять при чтении; фоновая очистка — отдельным шагом." },
           { q: "Как ограничивать частоту на нескольких экземплярах сервиса?", a: "Состояние — в общем хранилище (Redis), пополнение и списание — одной атомарной операцией." },
           { q: "Что возвращать вместе с отказом?", a: "Через сколько повторить — клиенту в заголовке Retry-After ." }],
      src: "Статья 7.2. Кэширование в сервисе: [[caching]]" }];
  function run(ops, cap) {
    var order = [], ev = [];
    ops.forEach(function (op) {
      var key = op.toUpperCase(), put = op === key, idx = order.indexOf(key), e = { op: put ? "Put" : "TryGet", key: key, hit: idx >= 0, out: null };
      if (idx >= 0) { order.splice(idx, 1); order.unshift(key); }
      else if (put) { if (order.length >= cap) { e.out = order.pop(); } order.unshift(key); }
      e.order = order.slice(); ev.push(e);
    });
    return ev;
  }
  function makeSteps() {
    var steps = [HEAD], said = {};
    D.ev.forEach(function (e) {
      var st = { tag: e.op, short: e.op === "Put" ? "Put " + e.key : "Get " + e.key, src: "Статья 7.2", vars: [["ключ", e.key], ["Count", e.order.length], ["ёмкость", D.cap]] };
      if (e.op === "TryGet" && e.hit) {
        st.title = "Чтение: узел переезжает в голову"; st.line = "9-15";
        st.p = ["`TryGet(" + e.key + ")` находит узел через словарь, вынимает его из списка и ставит в голову. Обе операции O(1): узел уже известен, искать его в списке не надо.",
                said.get ? "Теперь в хвосте — " + e.order[e.order.length - 1] + "." : "Это первое, что проверяют: чтение должно спасать запись от вытеснения."]; said.get = 1;
      } else if (e.op === "TryGet") {
        st.title = "Чтение: ключа нет"; st.line = "9";
        st.p = ["`TryGet(" + e.key + ")`: в словаре такого ключа нет, метод возвращает `false`.", "Порядок в списке не меняется."];
      } else if (e.hit) {
        st.title = "Перезапись: размер не растёт"; st.line = "9-12";
        st.p = ["`Put(" + e.key + ")`: ключ уже есть. Значение перезаписывается, а узел переезжает в голову.", "Размер при этом не растёт, никто не вытесняется."];
      } else if (e.out) {
        st.title = "Кэш полон: уходит хвост"; st.line = "17-19,6-7";
        st.p = ["`Put(" + e.key + ")` в полный кэш: удаляется хвост списка, " + e.out + " — его дольше всех не трогали. Новый узел встаёт в голову.",
                said.out ? "Вытеснение — тоже O(1): хвост известен." : "Хвост надо убрать и из словаря. Для этого ключ хранится в самом узле: иначе при вытеснении его нечем удалить из словаря."]; said.out = 1;
      } else {
        st.title = "Запись: новый узел в голову"; st.line = "6-7";
        st.p = ["`Put(" + e.key + ")` добавляет узел в голову списка и запоминает ссылку на него в словаре.", said.put ? "Место ещё есть: никто не вытеснен." : "Словарь даёт поиск по ключу за O(1), список — порядок использования."]; said.put = 1;
      }
      steps.push(st);
    });
    var first = D.ev.findIndex(function (e) { return e.out; });
    if (first > 0) { var prev = D.ev[first - 1].order; steps[first].ask = { q: "Кэш полон: от свежего к старому " + prev.join(", ") + ". Следующая операция — Put(" + D.ev[first].key + "). Кто будет вытеснен?",
      opts: prev.length > 1 ? prev : [prev[0], "Никто"], ok: prev.length > 1 ? prev.length - 1 : 0, why: "Уходит хвост списка: его дольше всех не читали и не писали." }; }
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
    slug: "lru-cache",
    title: "LRU-кэш",
    sub: "Словарь и двусвязный список: чтение и запись за O(1)",
    brief: [{"t": "Коротко: Задачи на проектирование класса", "text": "— Формат: «реализуйте класс с такими операциями» — кэш с вытеснением, ограничитель частоты, счётчик за окно, хранилище с транзакциями.\n— Сначала интерфейс и договор, потом структуры данных, потом код: что принимает, что возвращает, что делает при неверном аргументе.\n— Структуры подбирают под требуемую сложность операций: обычно это сочетание словаря с чем-то упорядоченным.\n— Время — зависимость: класс получает TimeProvider , а не зовёт DateTime.UtcNow . Иначе его не протестировать.\n— Потокобезопасность — отдельный вопрос; по умолчанию класс однопоточный, и это говорят вслух."}],
    size: [900, 440],
    code: "Dictionary<TKey, LinkedListNode<\n  (TKey Key, TValue Value)>> _map;\nLinkedList<(TKey Key, TValue Value)>\n  _order; // голова — самая свежая\n\n_map[key] =\n  _order.AddFirst((key, value));\n\nif (_map.TryGetValue(key, out var node))\n{\n  _order.Remove(node);\n  _order.AddFirst(node);\n  value = node.Value.Value;\n  return true;\n}\n\nvar oldest = _order.Last!;\n_order.RemoveLast();\n_map.Remove(oldest.Value.Key);",
    input: {
      fields: [{ key: "ops", label: "Операции: буква — Put, строчная — TryGet", value: "A B C a D", width: 300 }, { key: "cap", label: "Ёмкость", value: "3", width: 100 }],
      hint: "До 8 операций через пробел: «A» — записать ключ A, «a» — прочитать его. Ёмкость от 1 до 4.",
      apply: function (v) {
        var ops = String(v.ops).trim().split(/[\s,;]+/).filter(function (x) { return x !== ""; }), cap = Number(String(v.cap).trim());
        if (ops.length < 2 || ops.length > 8) { return "Нужно от 2 до 8 операций."; }
        if (ops.some(function (x) { return !/^[A-Za-z]$/.test(x); })) { return "Каждая операция — одна латинская буква: прописная — Put, строчная — TryGet."; }
        if (!Number.isInteger(cap) || cap < 1 || cap > 4) { return "Ёмкость — целое от 1 до 4."; }
        D = { cap: cap, ev: run(ops, cap) };
        window.PAGE.steps = makeSteps();
        return null;
      }
    },
    scene: function (s) {
      var ev = D.ev, n = ev.length, last = n + 3;
      s.frame("map", 40, 50, 200, 290, { title: "словарь: ключ → узел" });
      s.frame("lst", 290, 50, 570, 170, { title: "двусвязный список: порядок использования" });
      s.text(350, 204, "голова: свежий", { anchor: "middle", tone: "mute" }); s.text(790, 204, "хвост: старый", { anchor: "middle", tone: "mute" });
      var cells = {}, keys = {};
      for (var st = 2; st <= last; st++) {
        var e = ev[Math.min(st - 2, n - 1)], act = st <= n + 1;
        e.order.forEach(function (k, pos) {
          var kind = act && pos === 0 && (e.hit || e.op === "Put") ? "core" : "line", key = pos + "|" + k + "|" + kind; (cells[key] = cells[key] || []).push(st);
        });
        e.order.slice().sort().forEach(function (k, row) { var kk = row + "|" + k; (keys[kk] = keys[kk] || []).push(st); });
      }
      Object.keys(cells).forEach(function (key) { var q = key.split("|"); s.box(null, 315 + Number(q[0]) * 136, 100, 100, 60, { kind: q[2], rx: 6, label: q[1], size: 20, steps: ranges(cells[key]) }); });
      Object.keys(keys).forEach(function (key) { var q = key.split("|"); s.box(null, 65, 96 + Number(q[0]) * 56, 150, 44, { kind: "line", rx: 6, label: q[1] + " → узел", size: 15, steps: ranges(keys[key]) }); });
      ev.forEach(function (e, i) {
        if (e.out) { s.box(null, 600, 250, 240, 54, { kind: "err", rx: 6, label: e.out + " вытеснен", sub: "удалён из списка и из словаря", steps: String(i + 2), size: 15 }); }
      });
      function note(stp, lines, tone) { s.text(290, 268, lines, { steps: stp, lh: 26, tone: tone, size: 15 }); }
      note("1", ["ёмкость " + D.cap, "словарь даёт поиск, список — порядок"]);
      ev.forEach(function (e, i) {
        var t = e.op === "Put" ? (e.hit ? "ключ уже есть: узел в голову" : e.out ? "кэш полон → вытесняем хвост" : "новый узел встаёт в голову") : (e.hit ? "узел найден и переставлен в голову" : "ключа нет: false");
        note(String(i + 2), [e.op + "(" + e.key + ")", t], e.out ? "err" : undefined);
      });
      note((n + 2) + "-" + last, ["все операции — O(1)"], "ok");
    },
    steps: [],

  quiz: [
    {"q": "Что напечатает код?", "code": "var cache = new LruCache<string, int>(capacity: 2);\ncache.Put(\"a\", 1);\ncache.Put(\"b\", 2);\ncache.TryGet(\"a\", out _);\ncache.Put(\"c\", 3);\nConsole.Write($\"{cache.TryGet(\"a\", out _)} {cache.TryGet(\"b\", out _)}\");", "opts": ["`True False`", "`False False`", "`False True`", "`True True`"], "ok": 0, "step": 5, "why": "Чтение спасло `a` от вытеснения; ушёл `b`. Проверено запуском в .NET 8."},
    {"q": "Зачем ключ хранится в узле списка?", "opts": ["Для сортировки", "Он там не нужен", "Чтобы при вытеснении хвоста удалить запись из словаря", "Для отладки"], "ok": 2, "step": 4, "why": "Иначе по узлу не узнать, какую запись словаря убирать."},
    {"q": "Почему недостаточно одного словаря?", "opts": ["Он не поддерживает строки", "Словарь не хранит порядок использования", "Достаточно", "Он медленный"], "ok": 1, "step": 1, "why": "А список не умеет искать по ключу: нужны оба."},
    {"q": "Ключ уже есть в кэше, вызвали `Put` с новым значением. Что должно произойти с размером?", "opts": ["Уменьшиться", "Вырасти на один", "Не измениться: значение перезаписано, узел переехал в голову", "Сброситься"], "ok": 2, "step": 2, "why": "Это один из случаев, которые проверяют."}
  ]
  };
})();
