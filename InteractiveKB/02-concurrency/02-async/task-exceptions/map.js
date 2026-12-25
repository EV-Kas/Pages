/* Вкладка «Схема»: «Исключения в задачах». Дизайн 3 «Время». Источник текста: шаги страницы. Масштаб времени условный. */
(function () {
  var BOTH = ["", "one"];
  var segs = [
    { id: "a1", scene: BOTH, lane: "a", from: 0.5, to: 4, label: "выполняется", tone: "ink" },
    { id: "a2", scene: BOTH, lane: "a", from: 4, to: 12, label: "Faulted: TimeoutException", tone: "err" },
    { id: "b1", scene: BOTH, lane: "b", from: 0.8, to: 7, label: "выполняется: никто не отменял", tone: "ink",
      info: { title: "Остальные задачи продолжают работать", step: 3, p: [
        "Первая задача упала, но общая при этом не завершается: `WhenAll` ждёт все задачи. Остальные никто не отменяет, они доработают до конца.",
        "Чтобы остановить остальных при первой ошибке, им передают общий `CancellationTokenSource` и отменяют его в обработчике: [[cancellation]]."] } },
    { id: "b2", scene: BOTH, lane: "b", from: 7, to: 12, label: "Faulted: SqlException", tone: "err" },
    { id: "c1", scene: BOTH, lane: "c", from: 1.1, to: 6, label: "выполняется", tone: "ink" },
    { id: "c2", scene: BOTH, lane: "c", from: 6, to: 12, label: "RanToCompletion", tone: "ok" },
    { id: "w1", scene: BOTH, lane: "all", from: 1.5, to: 7, label: "ждёт все три задачи", tone: "soft",
      info: { title: "WhenAll", step: 2, p: [
        "`Task.WhenAll` принимает несколько задач и возвращает одну. Она завершится, когда завершатся все переданные, успешно или нет.",
        "`WhenAll` ничего не запускает: задачи запускает вызов метода. К моменту вызова `WhenAll` все три запроса уже идут одновременно."] } },
    { id: "w2", scene: BOTH, lane: "all", from: 7, to: 12, label: "Faulted: 2 исключения внутри", tone: "err" },
    { id: "log", lane: "log", from: 7.6, to: 12, label: "InnerExceptions: Timeout и Sql", tone: "ok" },
    { id: "log1", scene: "one", lane: "log", from: 7.6, to: 12, label: "только e: один Timeout", tone: "err" }
  ];
  window.MAP = {
    size: [900, 330],
    lead: "`await` на задаче `WhenAll` бросает одно исключение. Все лежат в самой задаче.",
    rules: [
      "`WhenAll` ждёт все задачи: первая ошибка остальных не отменяет.",
      "В свойстве `Exception` общей задачи — `AggregateException` со всеми исключениями.",
      "Задачу от `WhenAll` сохраняют в переменную и после `await` читают `Exception.InnerExceptions`."
    ],
    src: "Три задачи и их исключения — из примера на вкладке «Код». Масштаб времени условный.",
    nodes: [
      { id: "tl", scene: "*", kind: "lanes", x: 20, y: 6, w: 860, lab: 190, T: 12, axis: "время → (масштаб условный)", lanes: [
        { id: "a", title: "a: LoadUserAsync" }, { id: "b", title: "b: LoadOrdersAsync" }, { id: "c", title: "c: LoadPricesAsync" },
        { id: "all", title: "all = WhenAll(a, b, c)", state: true, gapBefore: true }, { id: "log", title: "В журнал попало", state: true }
      ], segs: segs }
    ],
    links: [],
    fails: [
      { id: "f-one", at: "tl", lane: "log", main: true, title: "В журнале одна причина из двух", step: 5, p: [
        "`await` разворачивает задачу и бросает одно исключение из сохранённых — первое. В `catch` приходит `TimeoutException`, про `SqlException` блок ничего не знает.",
        "Если записать в журнал только `e`, останется одна причина из двух. Вторую потом будут искать заново."] },
      { id: "f-res", at: "tl", lane: "all", title: ".Result вместо await", step: 7, p: [
        "`.Result` вместо `await` меняет две вещи. Поток не освобождается, а стоит до завершения задачи. И исключение приходит завёрнутым в `AggregateException`, а не исходным.",
        "`GetAwaiter().GetResult()` не заворачивает исключение, но поток блокирует так же. Чем это кончается под нагрузкой: [[pool-starvation]]."] }
    ],
    tasks: [
      { q: "Задача `a` упала первой. Покажите задачу, которую при этом никто не отменил.", ok: ["tl:b1", "tl:c1"], why: "`WhenAll` ждёт все задачи. Остальные никто не отменяет, они доработают до конца." },
      { q: "Покажите, где после завершения лежат оба исключения.", ok: ["tl:w2"], why: "В свойстве `Exception` общей задачи: там `AggregateException`, внутри которого оба исключения." }
    ],
    plays: [
      { id: "ok", title: "Все исключения", beats: [
        { now: 1.3, step: 2, text: "Каждый вызов сразу начинает работу и возвращает незавершённую задачу. `WhenAll` ничего не запускает: он только ждёт уже идущие задачи." },
        { now: 4.6, step: 3, text: "`a` завершилась с ошибкой. Общая задача при этом не завершается. `b` и `c` никто не отменяет." },
        { now: 7.2, step: 4, text: "`b` тоже упала, `c` успела. Общая задача завершена в состоянии `Faulted`: в её `Exception` лежит `AggregateException` с обоими исключениями." },
        { now: 10, step: 6, text: "Задачу от `WhenAll` сохранили в переменную. После `await` у неё читают `Exception.InnerExceptions` — там все исключения." }
      ] },
      { id: "one", scene: "one", fail: true, title: "В журнале одно", beats: [
        { now: 7.2, step: 4, text: "Упали две задачи из трёх. Ни одно исключение не потеряно: оба сохранены в общей задаче." },
        { now: 10, step: 5, text: "`await` бросает только одно исключение — первое. В `catch` приходит `TimeoutException`. Если записать в журнал только `e`, про `SqlException` никто не узнает." }
      ] }
    ]
  };
})();
