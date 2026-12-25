/* Вкладка «Схема»: «ACID и уровни изоляции». Дизайн 3 «Время». Источник текста: шаги страницы, варианты. Основная сцена — Repeatable Read (по итогу страницы: прочитанное не меняется). Масштаб времени условный. */
(function () {
  function S(sc, a) { return a.map(function (s) { if (sc) s.scene = sc; return s; }); }
  var rr = S(null, [
    { id: "r1", lane: "t1", from: 0.5, to: 2.5, label: "читает: 100", tone: "core" }, { id: "r2", lane: "t1", from: 6.5, to: 8.5, label: "читает: 100", tone: "ok" }, { id: "c1", lane: "t1", from: 9.5, to: 11, label: "COMMIT", tone: "core" },
    { id: "u", lane: "t2", from: 3, to: 5, label: "UPDATE: 20", tone: "ink" }, { id: "c2", lane: "t2", from: 5, to: 6.2, label: "COMMIT", tone: "ink" },
    { id: "s1", lane: "row", from: 0, to: 6.2, label: "зафиксировано: 100", tone: "soft" }, { id: "s2", lane: "row", from: 6.2, to: 12, label: "зафиксировано: 20", tone: "soft" }
  ]);
  var rc = S("rc", [
    { id: "cr1", lane: "t1", from: 0.5, to: 2.5, label: "читает: 100", tone: "core" }, { id: "cr2", lane: "t1", from: 6.5, to: 8.5, label: "читает: 20", tone: "err" }, { id: "cc1", lane: "t1", from: 9.5, to: 11, label: "COMMIT", tone: "core" },
    { id: "cu", lane: "t2", from: 3, to: 5, label: "UPDATE: 20", tone: "ink" }, { id: "cc2", lane: "t2", from: 5, to: 6.2, label: "COMMIT", tone: "ink" },
    { id: "cs1", lane: "row", from: 0, to: 6.2, label: "зафиксировано: 100", tone: "soft" }, { id: "cs2", lane: "row", from: 6.2, to: 12, label: "зафиксировано: 20", tone: "soft" }
  ]);
  var ru = S("ru", [
    { id: "ur1", lane: "t1", from: 0.5, to: 2.5, label: "читает: 100", tone: "core" }, { id: "ur2", lane: "t1", from: 5.2, to: 7.2, label: "читает: 20", tone: "err" }, { id: "uc1", lane: "t1", from: 9.5, to: 11, label: "COMMIT", tone: "core" },
    { id: "uu", lane: "t2", from: 3, to: 5, label: "UPDATE: 20", tone: "ink" }, { id: "urb", lane: "t2", from: 7.4, to: 9, label: "ROLLBACK", tone: "ink" },
    { id: "us1", lane: "row", from: 0, to: 12, label: "зафиксировано: 100 — значения 20 в базе не было", tone: "soft" }
  ]);
  window.MAP = {
    size: [900, 250],
    lead: "Уровень изоляции задаёт, какие чужие изменения видит транзакция и какие аномалии возможны.",
    rules: [
      "Read Committed: нет грязных чтений. Repeatable Read: прочитанное не меняется. Serializable: как будто по очереди, ценой отказов.",
      "Чем выше уровень, тем меньше аномалий и тем больше ожиданий или отказов с повтором.",
      "Обычно остаются на Read Committed, а опасные места защищают точечно."
    ],
    src: "Две транзакции над строкой `acc` — из примера на вкладке «Код». Основная картина — уровень Repeatable Read. Масштаб времени условный.",
    nodes: [
      { id: "tl", scene: "*", kind: "lanes", x: 20, y: 6, w: 860, lab: 190, T: 12, axis: "время → (масштаб условный)", lanes: [
        { id: "t1", title: "Транзакция 1", sub: "читает баланс дважды" }, { id: "t2", title: "Транзакция 2", sub: "меняет баланс" },
        { id: "row", title: "Строка acc, id = 1", state: true, gapBefore: true }
      ], segs: rr.concat(rc, ru) }
    ],
    links: [],
    fails: [
      { id: "f-dirty", at: "tl", lane: "t1", main: true, title: "Грязное чтение", step: 4, p: ["Транзакция 1 прочитала 20. Затем вторая откатилась: значения 20 в базе никогда не было, а первая уже на него опирается.", "Это грязное чтение — его допускает только самый слабый уровень."] },
      { id: "f-silent", at: "tl", lane: "row", title: "Аномалия — не исключение", step: 5, p: ["Фиксация проходит без ошибок: база не знает, что приложение приняло решение на основании устаревшего или несуществующего значения.", "Аномалия остаётся ошибкой в данных, а не исключением."] }
    ],
    tasks: [
      { q: "Уровень Repeatable Read. Транзакция 2 уже зафиксировала 20. Покажите второе чтение транзакции 1.", ok: ["tl:r2"], why: "Оно вернёт 100: на Repeatable Read прочитанное не меняется до конца транзакции." }
    ],
    plays: [
      { id: "rr", title: "Repeatable Read", beats: [
        { now: 2, step: 2, text: "Транзакция 1 читает баланс: первое чтение на любом уровне видит зафиксированные 100." },
        { now: 6.3, step: 3, text: "Транзакция 2 записала 20 и зафиксировала. Для всех новых транзакций баланс теперь 20." },
        { now: 8.6, step: 7, text: "Repeatable Read: прочитанное не меняется. Второе чтение транзакции 1 снова даёт 100." }
      ] },
      { id: "rc", scene: "rc", fail: true, title: "Read Committed", beats: [
        { now: 6.3, step: 3, text: "Транзакция 2 записала 20 и зафиксировала." },
        { now: 8.6, step: 4, text: "Транзакция видит только зафиксированное, но прочитала баланс дважды и получила 100, потом 20. Это неповторяемое чтение." }
      ] },
      { id: "ru", scene: "ru", fail: true, title: "Read Uncommitted", beats: [
        { now: 5.1, step: 3, text: "Транзакция 2 записала 20, но `COMMIT` ещё не было. В базе зафиксировано по-прежнему 100." },
        { now: 7.3, step: 4, text: "Транзакция 1 прочитала 20 — незафиксированное значение." },
        { now: 9.2, step: 4, text: "Вторая откатилась: значения 20 в базе никогда не было, а первая уже на него опирается." }
      ] }
    ]
  };
})();
