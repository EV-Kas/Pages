/* DateTime и DateTimeOffset. Источник: разбор 10.12. Значения проверены запуском в .NET 8. */
window.PAGE = {
  slug: "datetime",
  title: "DateTime и DateTimeOffset",
  sub: "Момент события однозначно задаёт только тип со смещением",
  brief: [{"t": "10.12", "text": "DateTime — структура, то есть значимый тип. Он хранит число тиков по сто наносекунд и признак Kind: местное время, UTC или неизвестно. Смещения часового пояса в нём нет, поэтому легко получить сдвиг на несколько часов. Для моментов времени берут DateTimeOffset или хранят UTC. Для даты без времени и времени без даты есть DateOnly и TimeOnly. Интервал — TimeSpan, замер длительности — Stopwatch."}],
  size: [900, 440],
  code: "var a = new DateTime(2026, 1, 1, 12, 0, 0,\n  DateTimeKind.Utc);\nvar b = new DateTime(2026, 1, 1, 12, 0, 0,\n  DateTimeKind.Local);\nbool eq = a == b;            // True\n\nvar x = new DateTimeOffset(\n  2026, 1, 1, 12, 0, 0,\n  TimeSpan.FromHours(3));\nvar y = new DateTimeOffset(\n  2026, 1, 1, 9, 0, 0, TimeSpan.Zero);\nbool same = x == y;          // True",

  scene: function (s) {
    function note(st, lines, tone) { s.text(450, 384, lines, { anchor: "middle", steps: st, lh: 26, tone: tone, size: 15 }); }
    s.group({ steps: "1-3" }, function () {
      s.text(90, 76, "DateTime — структура", { bold: true });
      s.box(null, 90, 92, 480, 60, { kind: "core", rx: 4, label: "тики по 100 наносекунд", size: 14 });
      s.box(null, 576, 92, 234, 60, { kind: "line", rx: 4, label: "Kind", sub: "Local / Utc / Unspecified", size: 14 });
    });
    note("1", ["число тиков и признак Kind;", "смещения часового пояса в нём нет"]);
    s.text(450, 220, "12:00  — чьё это время?", { anchor: "middle", steps: "2", size: 18, bold: true, tone: "err" });
    s.text(450, 262, "Москва → 09:00 UTC     Лондон → 12:00 UTC", { anchor: "middle", mono: true, steps: "2", size: 15 });
    note("2", ["часы на стене без подписи города:", "легко получить сдвиг на несколько часов"], "err");
    s.text(450, 220, "12:00 Utc  ==  12:00 Local   →   True", { anchor: "middle", mono: true, steps: "3", size: 16, bold: true, tone: "err" });
    note("3", ["сравнение смотрит только на тики и не замечает разный Kind:", "два разных момента считаются равными"], "err");
    s.group({ steps: "4-5" }, function () {
      s.text(90, 76, "DateTimeOffset", { bold: true });
      s.box(null, 90, 92, 480, 60, { kind: "core", rx: 4, label: "дата и время", size: 14 });
      s.box(null, 576, 92, 234, 60, { kind: "ok", rx: 4, label: "смещение", sub: "UTC+3", size: 14 });
    });
    s.text(450, 220, "12:00 +03:00  ==  09:00 +00:00   →   True", { anchor: "middle", mono: true, steps: "4", size: 16, bold: true, tone: "ok" });
    note("4", ["те же часы с табличкой «UTC+3»:", "сравниваются моменты, а не цифры на циферблате"], "ok");
    s.text(450, 220, ["DateTime.Now     — зависит от пояса сервера", "DateTime.UtcNow  — одинаково везде"], { anchor: "middle", mono: true, steps: "5", lh: 30, size: 15 });
    note("5", ["для моментов времени берут DateTimeOffset или хранят UTC"]);
    s.group({ steps: "6-7" }, function () {
      [["DateOnly", "дата без времени"], ["TimeOnly", "время без даты"], ["TimeSpan", "интервал"], ["Stopwatch", "замер длительности"], ["TimeProvider", "время в тестах"]].forEach(function (r, i) {
        s.box(null, 44 + i * 166, 120, 150, 80, { kind: i === 4 ? "ok" : "line", label: r[0], sub: r[1], size: 15 });
      });
    });
    note("6-7", ["длительность меряют Stopwatch, а не разностью двух DateTime;", "текущее время в тестируемом коде получают через TimeProvider"]);
  },

  steps: [
    { tag: "устройство", short: "DateTime", title: "DateTime: тики и Kind",
      p: ["`DateTime` — структура, то есть значимый тип ([[value-vs-reference]]). Он хранит число тиков по сто наносекунд и признак `Kind`: местное время, UTC или неизвестно.",
          "Чего не говорить: «DateTime — это класс». `null` в нём может быть только как `DateTime?`: [[nullable]]."],
      src: "Разбор 10.12" },
    { tag: "проблема", short: "Чьё время", title: "Смещения в DateTime нет",
      p: ["Часы на стене без подписи города. Время показывают, а чьё оно — московское или лондонское — непонятно.",
          "Значение, созданное без указания вида, получает `Kind = Unspecified`: дальше каждый слой волен трактовать его по-своему."],
      ask: { q: "Два значения `DateTime` с одинаковыми цифрами 12:00, но у одного `Kind = Utc`, у другого `Local`. Что вернёт `a == b`?", opts: ["`False`: это разные моменты", "`True`: сравниваются только тики", "Исключение"], ok: 1,
        why: "Оператор сравнения `DateTime` не учитывает `Kind`." },
      src: "Разбор 10.12",
      web: [{ t: "Microsoft Learn: конструкторы DateTime (Kind = Unspecified)", u: "https://learn.microsoft.com/dotnet/api/System.DateTime.-ctor" }], },
    { tag: "ловушка", short: "Сравнение", title: "Сравнение значений с разным Kind", line: "1-5", vars: [["eq", "True"]],
      p: ["Сравнение смотрит только на тики. 12:00 UTC и 12:00 местного времени считаются равными, хотя в Москве это моменты с разницей в три часа.",
          "Отсюда правило: внутри системы — только UTC, преобразование в местное время — на границе, при показе пользователю."],
      src: "Разбор 10.12",
      unverified: "Правило «преобразование на границе» сформулировано мной; в разборе сказано: «берут DateTimeOffset или хранят UTC»." },
    { tag: "решение", short: "Offset", title: "DateTimeOffset: время со смещением", line: "7-12", vars: [["same", "True"]],
      p: ["`DateTimeOffset` хранит дату, время и смещение от UTC. 12:00 +03:00 и 09:00 +00:00 — один и тот же момент, и сравнение это видит.",
          "Момент события однозначно задаёт только тип со смещением."],
      src: "Разбор 10.12" },
    { tag: "практика", short: "UtcNow", title: "DateTime.Now на сервере",
      p: ["`DateTime.Now` на сервере зависит от часового пояса машины: тот же код в другом дата-центре даст другое значение. Берут `DateTime.UtcNow` или `DateTimeOffset.UtcNow`.",
          "Ещё одна ловушка местного времени — переход на летнее время: час, которого нет, и час, который случается дважды."],
      src: "Разбор 10.12" },
    { tag: "соседи", short: "Соседи", title: "Остальные типы времени",
      p: ["`DateOnly` и `TimeOnly` — дата без времени и время без даты. `TimeSpan` — интервал. `Stopwatch` — замер длительности: разность двух `DateTime` для этого не годится.",
          "Код, зависящий от текущего времени, получает его через `TimeProvider`: в тесте его подменяют ([[tests]])."],
      src: "Разбор 10.12" },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["`DateTime` — структура без смещения; `Kind` при сравнении не учитывается.",
            "Моменты времени — `DateTimeOffset` или UTC; `DateTime.Now` на сервере не используют.",
            "Длительность — `Stopwatch`; время в тестах — `TimeProvider`."],
      qa: [
        { q: "DateTime — значимый или ссылочный тип?", a: "Значимый: это структура." },
        { q: "Может ли DateTime быть null?", a: "Только как `DateTime?`." },
        { q: "Как тестировать код, зависящий от времени?", a: "Получать время через `TimeProvider` и подменять его в тесте." }
      ],
      src: "Разбор 10.12. Карточки: [[misc-cards|DateTime, Git, Linux]]" }
  ],

  quiz: [
    { q: "Что напечатает код?", code: "var a = new DateTime(2026, 1, 1, 12, 0, 0,\n  DateTimeKind.Utc);\nvar b = new DateTime(2026, 1, 1, 12, 0, 0,\n  DateTimeKind.Local);\nConsole.Write(a == b);", opts: ["`True`", "`False`", "Исключение", "Зависит от пояса"], ok: 0,
      why: "Сравниваются тики, `Kind` не учитывается. Проверено запуском в .NET 8." },
    { q: "Что напечатает код?", code: "var x = new DateTimeOffset(2026, 1, 1,\n  12, 0, 0, TimeSpan.FromHours(3));\nvar y = new DateTimeOffset(2026, 1, 1,\n  9, 0, 0, TimeSpan.Zero);\nConsole.Write(x == y);", opts: ["`True`", "`False`", "Исключение", "Ошибка компиляции"], ok: 0,
      why: "Это один и тот же момент: 12:00 +03:00 равно 09:00 UTC. Проверено запуском." },
    { q: "Какой `Kind` у `new DateTime(2026, 1, 1)`?", opts: ["`Utc`", "`Local`", "`Unspecified`", "Зависит от сервера"], ok: 2, why: "Вид не указан. Проверено запуском." },
    { q: "Чем замерять время работы метода?", opts: ["Разностью двух `DateTime.Now`", "`Stopwatch`", "`TimeOnly`", "`DateOnly`"], ok: 1, why: "`Stopwatch` предназначен для длительностей и не зависит от перевода часов." },
    { q: "Как сделать тестируемым код, который вызывает «текущее время»?", opts: ["Вызывать `DateTime.Now` напрямую", "Получать время через `TimeProvider` и подменять его в тесте", "Отключить тесты ночью", "Использовать `Thread.Sleep`"], ok: 1,
      why: "Зависимость от времени становится явной и управляемой." }
  ]
};
