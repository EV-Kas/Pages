/* Сравнение строк и культура. Источник: статья 1.4. Значения проверены запуском в .NET 8 (культура tr-TR). */
window.PAGE = {
  slug: "string-compare",
  title: "Сравнение строк и культура",
  sub: "Порядковое или по культуре — вид сравнения указывают явно",
  brief: [{"t": "Коротко: Строки и память без аллокаций", "text": "— Строка — неизменяемый ссылочный тип: любая «правка» создаёт новый объект в куче.\n— StringBuilder — изменяемый буфер символов: склейка в цикле без копирования всей строки на каждом шаге.\n— Интернирование — один общий экземпляр для одинаковых строк; литералы интернируются сами, строки времени выполнения — только через String.Intern .\n— Сравнение строк — по умолчанию у разных методов разное: == и Equals порядковые, Compare , StartsWith(string) и IndexOf(string) учитывают культуру. Вид сравнения указывают явно.\n— Span<T> — «окно» в чужую память без копирования; живёт только на стеке.\n— ArrayPool<T> — аренда массивов вместо выделения новых."}],
  size: [900, 440],
  code: "var tr = new CultureInfo(\"tr-TR\");\nbool a = \"file\".StartsWith(\n  \"FILE\", true, tr);       // False\nbool b = \"file\".StartsWith(\"FILE\",\n  StringComparison\n    .OrdinalIgnoreCase);    // True\n\nvar map = new Dictionary<string, int>(\n  StringComparer.OrdinalIgnoreCase);\nmap[\"Key\"] = 1;\nbool has = map.ContainsKey(\"KEY\");",

  scene: function (s) {
    function note(st, lines, tone) { s.text(450, 384, lines, { anchor: "middle", steps: st, lh: 26, tone: tone, size: 15 }); }
    s.group({ steps: "1-2" }, function () {
      s.frame("o", 60, 50, 370, 250, { title: "порядковое: по кодам символов" });
      s.frame("c", 470, 50, 370, 250, { title: "по текущей культуре" });
      s.text(245, 120, ["==, Equals, Contains", "методы с char"], { anchor: "middle", mono: true, lh: 30, size: 15 });
      s.text(655, 110, ["Compare, CompareTo", "StartsWith, EndsWith, IndexOf", "ToUpper, ToLower", "List.Sort, Array.Sort"], { anchor: "middle", mono: true, lh: 30, size: 15 });
    });
    note("1", ["по умолчанию у разных методов сравнение разное"]);
    note("2", ["результат методов справа зависит от настроек машины,", "на которой выполняется код"], "err");
    s.group({ steps: "3-4" }, function () {
      s.box(null, 110, 90, 300, 70, { kind: "line", label: "i  →  I", sub: "большинство культур" });
      s.box(null, 490, 90, 300, 70, { kind: "err", label: "i  →  İ", sub: "турецкая культура" });
      s.text(450, 220, "\"file\".ToUpper(tr)  →  \"FİLE\"", { anchor: "middle", mono: true, bold: true, size: 16 });
    });
    note("3", ["в турецкой локали прописная от i — это İ с точкой"]);
    s.text(450, 264, "\"file\".StartsWith(\"FILE\", true, tr)  →  False", { anchor: "middle", mono: true, bold: true, steps: "4", tone: "err", size: 16 });
    note("4", ["проверка схемы или расширения без OrdinalIgnoreCase — дыра:", "на турецкой системе она не срабатывает"], "err");
    s.group({ steps: "5-7" }, function () {
      s.box(null, 80, 100, 350, 90, { kind: "ok", label: "Ordinal / OrdinalIgnoreCase", sub: "ключи, пути, заголовки, проверки", size: 15 });
      s.box(null, 470, 100, 350, 90, { kind: "line", label: "CurrentCulture", sub: "текст для пользователя", size: 15 });
    });
    note("5", ["вид сравнения указывают явно, всегда"], "ok");
    s.text(450, 250, "new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)", { anchor: "middle", mono: true, steps: "6", size: 14, bold: true });
    note("6", ["словарю без учёта регистра передают компаратор,", "а не приводят ключи к одному регистру"]);
    note("7", ["== и Equals порядковые; Compare и StartsWith(string) — по культуре"]);
  },

  steps: [
    { tag: "обзор", short: "Два вида", title: "У разных методов сравнение по умолчанию разное",
      p: ["`==`, `Equals` и `Contains` сравнивают порядково, по кодам символов. `Compare`, `CompareTo`, `StartsWith`, `EndsWith` и `IndexOf` со строкой учитывают текущую культуру.",
          "Те же методы с параметром `char` — порядковые. `ToUpper`, `ToLower` и сортировка без компаратора работают по текущей культуре. Как устроены строки: [[strings]]."],
      src: "Статья 1.4" },
    { tag: "проблема", short: "Культура", title: "Сравнение по культуре зависит от машины",
      p: ["Текущая культура берётся из настроек системы или потока. Один и тот же код на сервере с другой локалью даёт другой результат.",
          "Для текста, который читает человек, это правильно. Для идентификаторов и проверок — источник ошибок."],
      ask: { q: "На машине с турецкой культурой выполняется `\"file\".StartsWith(\"FILE\", true, null)` — сравнение без учёта регистра по текущей культуре. Что вернёт?", opts: ["`True`", "`False`", "Исключение"], ok: 1,
        why: "В турецком прописная от `i` — `İ`, а не `I`." },
      src: "Статья 1.4",
      unverified: "Первая фраза (откуда берётся текущая культура) — моё пояснение; в статье 1.4 дана только таблица методов." },
    { tag: "ловушка", short: "Турецкая i", title: "Ловушка турецкой локали",
      p: ["В турецком алфавите две пары букв: `i`–`İ` и `ı`–`I`. Прописная от `i` там — `İ` с точкой.",
          "В проверочном запуске `\"file\".ToUpper` с турецкой культурой дал `FİLE`, а `\"FILE\".ToLower` — `fıle`."],
      src: "Статья 1.4" },
    { tag: "ловушка", short: "Дыра", title: "Проверка без OrdinalIgnoreCase", line: "1-6", vars: [["a", "False"], ["b", "True"]],
      p: ["`\"file\".StartsWith(\"FILE\", true, …)` на турецкой системе вернёт `false`. Проверка схемы адреса или расширения файла, написанная так, перестаёт срабатывать.",
          "Тот же вызов с `StringComparison.OrdinalIgnoreCase` даёт `true` на любой машине."],
      src: "Статья 1.4" },
    { tag: "правило", short: "Правило", title: "Вид сравнения указывают явно",
      p: ["Идентификаторы, ключи, пути, заголовки, проверки безопасности — `StringComparison.Ordinal` или `OrdinalIgnoreCase`, и всегда явно.",
          "Текст для пользователя — `CurrentCulture`."],
      src: "Статья 1.4" },
    { tag: "словарь", short: "Словарь", title: "Словарь без учёта регистра", line: "8-11", vars: [["has", "True"]],
      p: ["Словарю со строковым ключом без учёта регистра передают `StringComparer.OrdinalIgnoreCase`, а не приводят ключи к одному регистру.",
          "Компаратор задаёт и равенство, и хеш: [[dictionary]], [[equals-hashcode]]."],
      src: "Статья 1.4" },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["`==`, `Equals`, `Contains` — порядковые; `Compare`, `StartsWith(string)`, `ToUpper` — по культуре.",
            "Ключи, пути, заголовки, проверки — `Ordinal` или `OrdinalIgnoreCase`, явно.",
            "Словарю без учёта регистра — `StringComparer.OrdinalIgnoreCase`."],
      qa: [
        { q: "Чем `==` отличается от `Compare` для строк?", a: "`==` сравнивает порядково, `Compare` по умолчанию учитывает текущую культуру." },
        { q: "Как сравнивать расширение файла?", a: "С `StringComparison.OrdinalIgnoreCase`." },
        { q: "Что с интернированием?", a: "Литералы интернируются сами; строка, собранная при выполнении, в пул не попадает: `ReferenceEquals` с литералом вернёт `false`, хотя `==` — `true`." },
           { q: "Сколько строк создаст a + b + c ?", a: "Concat(a, b, c) . В цикле — по строке на итерацию." },
           { q: "Когда StringBuilder хуже?", a: "На паре склеек: сам буфер — лишний объект." },
           { q: "Равны ли две одинаковые строки по ссылке?", a: "Литералы — да; собранные во время выполнения — нет, пока не вызван Intern ." },
           { q: "Почему Span нельзя использовать в асинхронном методе?", a: "Состояние метода между await хранится в куче, а Span в кучу попасть не может." },
           { q: "Что вернёт Rent(100) ?", a: "Массив длиной не меньше 100, возможно 128, с мусором внутри." },
           { q: "Как сравнить строки без учёта регистра?", a: "OrdinalIgnoreCase) ; не ToLower() == — это лишние строки и зависимость от культуры." }],
      src: "Статья 1.4" }
  ],

  quiz: [
    { q: "Что напечатает код?", code: "var tr = new CultureInfo(\"tr-TR\");\nConsole.Write(\n  \"file\".StartsWith(\"FILE\", true, tr));", opts: ["`True`", "`False`", "Исключение", "Зависит от ОС"], ok: 1, why: "Прописная от `i` в турецком — `İ`. Проверено запуском в .NET 8." },
    { q: "Каким сравнением проверять схему адреса или расширение файла?", opts: ["`CurrentCulture`", "`OrdinalIgnoreCase`", "`InvariantCulture`", "`ToLower()` и `==`"], ok: 1, why: "Порядковое сравнение не зависит от локали машины." },
    { q: "Что напечатает код?", code: "var d = new Dictionary<string, int>(\n  StringComparer.OrdinalIgnoreCase);\nd[\"Key\"] = 1;\nConsole.Write(d.ContainsKey(\"KEY\"));", opts: ["`True`", "`False`", "Исключение", "Ошибка компиляции"], ok: 0,
      why: "Компаратор задаёт равенство и хеш без учёта регистра. Проверено запуском." },
    { q: "Какое сравнение у оператора `==` для строк?", opts: ["По текущей культуре", "Порядковое, по кодам символов", "Без учёта регистра", "По ссылке"], ok: 1, why: "`==` и `Equals` порядковые; по культуре сравнивают `Compare` и `StartsWith(string)`." },
    { q: "Что напечатает код?", code: "var s1 = \"ab\";\nvar s3 = new string(new[] { 'a', 'b' });\nConsole.Write(s1 == s3);\nConsole.Write(ReferenceEquals(s1, s3));", opts: ["`TrueTrue`", "`TrueFalse`", "`FalseFalse`", "`FalseTrue`"], ok: 1,
      why: "Значения равны, но строка, собранная при выполнении, — другой объект. Проверено запуском." }
  ]
};
