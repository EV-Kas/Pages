/* Вкладка «Схема»: «Сигналы между потоками». Дизайн 3 «Время». Источник текста: шаги страницы, оба варианта. Масштаб времени условный. */
(function () {
  var segs = [
    { id: "w1", lane: "t1", from: 0, to: 4, label: "ждёт на WaitOne", tone: "soft" }, { id: "r1", lane: "t1", from: 4, to: 7, label: "DoWork", tone: "core" },
    { id: "w2", lane: "t2", from: 0, to: 7.5, label: "ждёт на WaitOne", tone: "soft" }, { id: "r2", lane: "t2", from: 7.5, to: 10.5, label: "DoWork", tone: "core" },
    { id: "w3", lane: "t3", from: 0, to: 12, label: "ждёт следующего сигнала", tone: "soft",
      info: { title: "У события нет счётчика", step: 4, p: [
        "Если вызвать `Set` дважды, пока никто не ждёт, запомнится только один сигнал, и второй ждущий не пройдёт.",
        "Оба события блокируют поток, поэтому для асинхронного кода не подходят: там берут `TaskCompletionSource` или `SemaphoreSlim`."] } },
    { id: "s1", lane: "t4", from: 3.2, to: 4.4, label: "Set", tone: "ok" }, { id: "s2", lane: "t4", from: 6.7, to: 7.9, label: "Set", tone: "ok" },
    { id: "e1", lane: "ev", from: 0, to: 12, label: "закрыто: после каждого Set закрывается само", tone: "ink" },

    { id: "m1", scene: "man", lane: "t1", from: 0, to: 4, label: "ждёт на WaitOne", tone: "soft" }, { id: "mr1", scene: "man", lane: "t1", from: 4, to: 7, label: "DoWork", tone: "core" },
    { id: "m2", scene: "man", lane: "t2", from: 0, to: 4, label: "ждёт на WaitOne", tone: "soft" }, { id: "mr2", scene: "man", lane: "t2", from: 4, to: 7, label: "DoWork", tone: "core" },
    { id: "m3", scene: "man", lane: "t3", from: 0, to: 4, label: "ждёт на WaitOne", tone: "soft" }, { id: "mr3", scene: "man", lane: "t3", from: 4, to: 7, label: "DoWork", tone: "core" },
    { id: "ms", scene: "man", lane: "t4", from: 3.2, to: 4.4, label: "Set", tone: "ok" }, { id: "mrs", scene: "man", lane: "t4", from: 8.6, to: 10, label: "Reset", tone: "ink" },
    { id: "me1", scene: "man", lane: "ev", from: 0, to: 4, label: "закрыто", tone: "ink" }, { id: "me2", scene: "man", lane: "ev", from: 4, to: 9.3, label: "открыто для всех", tone: "ok" }, { id: "me3", scene: "man", lane: "ev", from: 9.3, to: 12, label: "закрыто", tone: "ink" }
  ];
  window.MAP = {
    size: [900, 330],
    lead: "Событие — сигнал между потоками: ждущие не защищают данные, они ждут, пока другой поток скажет «можно».",
    rules: [
      "`AutoResetEvent` пропускает одного ждущего и сам закрывается.",
      "`ManualResetEvent` после `Set` открыт для всех, пока его не закроют через `Reset`.",
      "У события нет счётчика, и оно блокирует поток: в асинхронном коде берут `TaskCompletionSource` или `SemaphoreSlim`."
    ],
    src: "Три ждущих потока и поток с `Set` — из примера на вкладке «Код». Масштаб времени условный.",
    nodes: [
      { id: "tl", scene: "*", kind: "lanes", x: 20, y: 6, w: 860, lab: 170, T: 12, axis: "время → (масштаб условный)", lanes: [
        { id: "t1", title: "Поток 1" }, { id: "t2", title: "Поток 2" }, { id: "t3", title: "Поток 3" }, { id: "t4", title: "Поток 4", sub: "подаёт сигнал" },
        { id: "ev", title: "Событие signal", state: true, gapBefore: true }
      ], segs: segs }
    ],
    links: [],
    fails: [
      { id: "f-async", at: "tl", lane: "t3", main: true, title: "Событие в асинхронном коде", step: 4, p: [
        "Оба события блокируют поток, поэтому для асинхронного кода не подходят. Блокирующие примитивы в асинхронном коде занимают потоки пула.",
        "Там берут `TaskCompletionSource` или `SemaphoreSlim`. В новом синхронном коде чаще используют `ManualResetEventSlim`."] },
      { id: "f-map", at: "tl", lane: "ev", title: "Какой примитив для чего", step: 5, p: [
        "Примитивы перечисляют группами: взаимное исключение, ограничение числа, сигналы, работа без блокировок.",
        "Внутри процесса и коротко — `lock`; в асинхронном коде — `SemaphoreSlim`; счётчик — `Interlocked`; много чтений и редкая запись — `ReaderWriterLockSlim`; между процессами — именованный `Mutex`."] }
    ],
    tasks: [
      { q: "`AutoResetEvent`, два вызова `Set`. Покажите поток, который так и не прошёл.", ok: ["tl:w3"], why: "Каждый `Set` пропускает ровно одного ждущего, и событие само закрывается. Третий ждёт следующего сигнала." }
    ],
    plays: [
      { id: "auto", title: "AutoResetEvent", beats: [
        { now: 2, step: 1, text: "Три потока вызвали `WaitOne` и ждут у закрытого события. Они ждут, пока другой поток скажет «можно»." },
        { now: 5, step: 2, text: "Другой поток вызвал `Set`. Прошёл ровно один ждущий, и событие само закрылось. Это турникет: один жетон — один человек." },
        { now: 9, step: 3, text: "Второй `Set` пропускает следующего. Третий поток ждёт следующего сигнала." }
      ] },
      { id: "man", scene: "man", title: "ManualResetEvent", beats: [
        { now: 2, step: 1, text: "Три потока ждут у закрытого события." },
        { now: 5.5, step: 2, text: "`ManualResetEvent` после `Set` остаётся открытым: прошли все ждущие, и пройдёт любой, кто придёт позже. Это ворота: открыли, и идут все." },
        { now: 10.5, step: 3, text: "`Reset` закрывает событие вручную. После него новые потоки снова ждут." }
      ] },
      { id: "lost", fail: true, title: "Поток занят ожиданием", beats: [
        { now: 9, step: 4, text: "Поток 3 всё это время стоит на `WaitOne`: событие блокирует поток. В асинхронном коде так занимаются потоки пула." },
        { now: 11.5, step: 4, text: "Для асинхронного кода берут `TaskCompletionSource` или `SemaphoreSlim`: ждать можно без потока." }
      ] }
    ]
  };
})();
