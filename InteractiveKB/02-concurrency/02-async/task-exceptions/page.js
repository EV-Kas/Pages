/* Исключения в задачах: WhenAll, .Result, TaskCompletionSource. Источник: статья 1.14. Поведение проверено запуском в .NET 8. */
window.PAGE = {
  slug: "task-exceptions",
  title: "Исключения в задачах",
  sub: "Что бросит await Task.WhenAll, чем плох .Result и где выполняется продолжение",
  brief: [{"t": "Коротко: Ошибки async и пул потоков", "text": "— Пул потоков — общий набор потоков, на которых выполняются задачи, продолжения после await , таймеры и завершения ввода-вывода. Рассчитан на короткую работу.\n— Блокировка на асинхронном вызове — синхронное ожидание задачи через .Result , .Wait() или GetAwaiter().GetResult() . Поток стоит и ничего не делает.\n— Голодание пула потоков — все потоки пула заняты ожиданием, и некому выполнять продолжения, которые их разблокируют.\n— Взаимная блокировка на контексте — поток с однопоточным контекстом ждёт задачу, а продолжение этой задачи ждёт этот поток."}],
  size: [900, 440],
  code: "var all = Task.WhenAll(A(), B());\ntry { await all; }\ncatch (Exception e)\n{\n  // e — только одно исключение\n  foreach (var x in\n      all.Exception!.InnerExceptions)\n    Log(x);            // здесь оба\n}\n\nvar tcs = new TaskCompletionSource<int>(\n  TaskCreationOptions\n    .RunContinuationsAsynchronously);",

  scene: function (s) {
    function note(st, lines, tone) { s.text(450, 384, lines, { anchor: "middle", steps: st, lh: 26, tone: tone, size: 15 }); }
    s.group({ steps: "1-3" }, function () {
      s.box("a", 60, 70, 220, 60, { kind: "err", label: "A()", sub: "InvalidOperationException" });
      s.box("b", 60, 190, 220, 60, { kind: "err", label: "B()", sub: "ArgumentException" });
      s.box("all", 370, 130, 200, 60, { kind: "core", label: "Task.WhenAll", sub: "Faulted" });
      s.link("a", "all"); s.link("b", "all");
    });
    s.text(720, 166, "ждёт обе задачи", { anchor: "middle", steps: "1", tone: "mute", size: 14 });
    note("1", ["WhenAll дожидается всех задач, даже если одна уже упала"]);
    s.box(null, 640, 130, 220, 60, { kind: "err", label: "await all", sub: "бросает одно исключение", steps: "2" });
    s.link("all", [640, 160], { steps: "2", tone: "err" });
    note("2", ["await бросит только одно исключение;", "о втором в блоке catch ничего не видно"], "err");
    s.box(null, 640, 130, 220, 60, { kind: "ok", label: "all.Exception", sub: "InnerExceptions: 2", steps: "3" });
    s.link("all", [640, 160], { steps: "3", tone: "ok" });
    note("3", ["все исключения лежат в свойстве Exception задачи,", "которую вернул WhenAll: её сохраняют в переменную"], "ok");
    s.group({ steps: "4" }, function () {
      s.box(null, 60, 90, 240, 80, { kind: "err", label: "task.Result", sub: "AggregateException; поток стоит" });
      s.box(null, 330, 90, 240, 80, { kind: "line", label: "GetAwaiter().GetResult()", sub: "исходное; поток стоит", size: 15 });
      s.box(null, 600, 90, 240, 80, { kind: "ok", label: "await task", sub: "исходное; поток свободен" });
    });
    note("4", [".Result блокирует поток и оборачивает исключение;", "GetAwaiter().GetResult() лучше только тем, что не оборачивает"]);
    s.group({ steps: "5-6" }, function () {
      s.box("set", 60, 110, 240, 64, { kind: "ink", label: "поток, вызвавший SetResult" });
      s.box("tcs", 350, 110, 200, 64, { kind: "core", label: "TaskCompletionSource" });
      s.link("set", "tcs");
    });
    s.box(null, 620, 110, 240, 64, { kind: "err", label: "продолжение", sub: "внутри SetResult", steps: "5", size: 15 });
    s.link([550, 142], [620, 142], { steps: "5", tone: "err" });
    note("5", ["без флага продолжения выполняются на потоке, вызвавшем SetResult:", "зависания и неожиданная реентерабельность"], "err");
    s.box(null, 620, 110, 240, 64, { kind: "ok", label: "продолжение", sub: "уходит в пул потоков", steps: "6", size: 15 });
    s.link([550, 142], [620, 142], { steps: "6", tone: "ok", flow: true });
    note("6", ["RunContinuationsAsynchronously: SetResult возвращается сразу"], "ok");
    s.group({ steps: "7-8" }, function () {
      s.box(null, 120, 100, 300, 80, { kind: "err", label: "async void", sub: "исключение не поймать" });
      s.box(null, 480, 100, 300, 80, { kind: "err", label: "запуск без await", sub: "исключение теряется" });
    });
    note("7-8", ["исключение задачи видит только тот, кто её дождался"]);
  },

  steps: [
    { tag: "WhenAll", short: "WhenAll", title: "WhenAll ждёт все задачи", line: "1",
      p: ["`Task.WhenAll` возвращает задачу, которая завершится, когда завершатся все переданные. Если упали две, итоговая задача будет в состоянии `Faulted`.",
          "Что такое задача и её состояния: [[task]]."],
      ask: { q: "Обе задачи в `Task.WhenAll(A(), B())` упали с разными исключениями. Сколько исключений поймает `catch` вокруг `await`?", opts: ["Оба, в `AggregateException`", "Одно", "Ни одного"], ok: 1,
        why: "`await` разворачивает задачу и бросает только одно исключение." },
      src: "Статья 1.14" },
    { tag: "WhenAll", short: "Одно", title: "await бросит только одно исключение", web: [{ t: "Microsoft Learn: Consuming the Task-based Asynchronous Pattern", u: "https://learn.microsoft.com/dotnet/standard/asynchronous-programming-patterns/consuming-the-task-based-asynchronous-pattern" }], line: "2-5",
      p: ["`await Task.WhenAll(a, b, c)` бросит только одно исключение: `await` разворачивает задачу и показывает одно из сохранённых в ней. Остальные в блоке `catch` не видны: в лог попадёт одна причина из нескольких.",
          "В проверочном запуске `catch` получил одно исключение из двух, а задача хранила оба."],
      src: "Статья 1.14" },
    { tag: "WhenAll", short: "Все", title: "Все исключения — в свойстве Exception", line: "1,6-8",
      p: ["Задачу, которую вернул `WhenAll`, сохраняют в переменную. После `await` у неё разбирают `Exception.InnerExceptions`: там лежат все исключения.",
          "Ограничить число одновременных вызовов при этом — отдельная задача: [[throttled-parallel]]."],
      src: "Статья 1.14" },
    { tag: ".Result", short: ".Result", title: ".Result, GetResult и await",
      p: ["`.Result` блокирует поток и оборачивает исключение в `AggregateException`. `await` освобождает поток и бросает исходное исключение.",
          "`GetAwaiter().GetResult()` лучше `.Result` только тем, что не оборачивает исключение: поток блокируется так же. Чем это кончается под нагрузкой: [[pool-starvation]], [[sync-context]]."],
      ask: { q: "`TaskCompletionSource` создан без флагов. Один поток ждёт `await tcs.Task`, другой вызывает `tcs.SetResult(1)`. На каком потоке выполнится код после `await`?", opts: ["На потоке пула", "На потоке, вызвавшем `SetResult`, прямо внутри вызова", "На главном потоке"], ok: 1,
        why: "По умолчанию продолжение запускается синхронно." },
      src: "Статья 1.14" },
    { tag: "TCS", short: "TCS", title: "TaskCompletionSource: продолжение внутри SetResult",
      p: ["`TaskCompletionSource` — задача, которую завершают вручную. Без флага продолжения выполняются на потоке, вызвавшем `SetResult`: отсюда зависания и неожиданная реентерабельность.",
          "В проверочном запуске `SetResult` не возвращался 200 мс — всё время, пока работал чужой код после `await`."],
      src: "Статья 1.14",
      unverified: "Определение «задача, которую завершают вручную» — моё; в статье 1.14 описана только ошибка с флагом." },
    { tag: "TCS", short: "Флаг", title: "RunContinuationsAsynchronously", line: "11-13",
      p: ["С флагом `RunContinuationsAsynchronously` продолжения уходят в пул потоков, а `SetResult` возвращается сразу.",
          "Правило из статьи: создавать `TaskCompletionSource` с этим флагом."],
      src: "Статья 1.14" },
    { tag: "потери", short: "Потери", title: "Где исключение теряется совсем",
      p: ["`async void`: исключение нельзя поймать, метод нельзя дождаться; необработанное исключение завершает процесс ([[async-void]]).",
          "Запуск без `await`: исключение теряется, работа обрывается при остановке сервиса. Для фоновой работы есть очередь и фоновый сервис: [[background-service]]."],
      src: "Статья 1.14" },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["`await WhenAll` бросает одно исключение; все — в `Exception.InnerExceptions` итоговой задачи.",
            "`.Result` блокирует поток и оборачивает в `AggregateException`.",
            "`TaskCompletionSource` — с флагом `RunContinuationsAsynchronously`."],
      qa: [{ q: "В WhenAll упали две задачи из пяти. Что с остальными и какое исключение придёт?", a: "Остальные не отменяются и доработают. `await` бросит только первое исключение; все лежат в свойстве `Exception` (это `AggregateException`) у задачи, которую вернул `WhenAll`: её сохраняют в переменную и читают `Exception.InnerExceptions`. Чтобы остановить остальных при первой ошибке, им передают общий `CancellationTokenSource`." }, { q: "WhenAll запускает задачи?", a: "Нет. Задачу запускает вызов метода, `WhenAll` только ждёт уже идущие. Для HTTP-вызовов потоки во время ожидания не заняты." }, 
        { q: "Чем `.Result` отличается от `await`?", a: "`.Result` блокирует поток и оборачивает исключение в `AggregateException`; `await` освобождает поток и бросает исходное." },
        { q: "`GetAwaiter().GetResult()` лучше, чем `.Result`?", a: "Только тем, что не оборачивает исключение. Поток блокируется так же." },
        { q: "Что с `await` в цикле по независимым вызовам?", a: "Вызовы идут последовательно; нужен `Task.WhenAll` с ограничением параллелизма." },
           { q: "Ваши действия?", a: "Счётчики пула → стеки потоков → найти блокирующий вызов → временно поднять минимум потоков → исправить код." },
           { q: "Почему пул не создаёт сразу столько потоков, сколько нужно?", a: "Он оптимизирует пропускную способность: лишние потоки — это память и переключения." },
           { q: "Как вызвать асинхронный метод из синхронного кода, если иначе нельзя?", a: "Честно — никак без риска. Наименьшее зло — блокироваться на границе, в одном месте, вне пути запросов." },
           { q: "Как закрепить для команды?", a: "Wait() и async void ; оповещение на длину очереди пула; нагрузочный тест в конвейере." }],
      src: "Статья 1.14" }
  ],

  quiz: [
    { q: "Две задачи упали. Что напечатает код?", code: "var all = Task.WhenAll(A(), B());\ntry { await all; }\ncatch { }\nConsole.Write(\n  all.Exception!.InnerExceptions.Count);", opts: ["`1`", "`2`", "`0`", "Исключение"], ok: 1,
      why: "Задача хранит все исключения, хотя `await` бросил одно. Проверено запуском в .NET 8." },
    { q: "Какое исключение поймает `catch`?", code: "try { var r = FailAsync().Result; }\ncatch (Exception e)\n{ Console.Write(e.GetType().Name); }", opts: ["Исходное", "`AggregateException`", "`TaskCanceledException`", "Никакое"], ok: 1,
      why: "`.Result` оборачивает исключение. Проверено запуском." },
    { q: "Чем `GetAwaiter().GetResult()` отличается от `.Result`?", opts: ["Не блокирует поток", "Не оборачивает исключение в `AggregateException`", "Работает быстрее", "Ничем"], ok: 1, why: "Поток блокируется в обоих случаях." },
    { q: "Зачем `TaskCompletionSource` создают с `RunContinuationsAsynchronously`?", opts: ["Чтобы задача завершалась быстрее", "Чтобы продолжения не выполнялись на потоке, вызвавшем `SetResult`", "Чтобы поддержать отмену", "Чтобы не было исключений"], ok: 1,
      why: "Иначе `SetResult` не вернётся, пока не отработает чужой код после `await`." },
    { q: "Метод объявлен `async void` и бросил исключение. Что произойдёт?", opts: ["Его поймает вызывающий `try/catch`", "Необработанное исключение завершит процесс", "Оно попадёт в `Task.Exception`", "Ничего"], ok: 1,
      why: "У `async void` нет задачи, в которой исключение могло бы сохраниться." }
  ]
};
