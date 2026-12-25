/* Вкладка «Схема»: «Конечный автомат». Дизайн 1 «Механизм»: состояния и переходы. Источник текста: шаги страницы. */
(function () {
  function s(id, x, y, kind) { return { id: id, kind: kind || "ink", x: x, y: y, w: 160, h: 64, label: id }; }
  window.MAP = {
    size: [900, 340],
    lead: "Конечный автомат: объект в каждый момент находится ровно в одном состоянии, а переходы — только те, что разрешены явно.",
    rules: [
      "Одно состояние в каждый момент; переходы — только из таблицы.",
      "Правила собраны в одном месте: новое правило — строка в таблице.",
      "В базе переход — `UPDATE` с условием на текущий статус."
    ],
    src: "Таблица переходов `T` заказа — из примера на вкладке «Код».",
    nodes: [
      s("New", 30, 40, "core"), s("Paid", 260, 40), s("Shipped", 490, 40), s("Delivered", 720, 40, "ok"), s("Cancelled", 260, 230, "minor")
    ],
    links: [
      { id: "pay", a: "New", b: "Paid", label: "Pay" }, { id: "ship", a: "Paid", b: "Shipped", label: "Ship" }, { id: "del", a: "Shipped", b: "Delivered", label: "Deliver" },
      { id: "c1", a: "New", b: "Cancelled", label: "Cancel" }, { id: "c2", a: "Paid", b: "Cancelled", label: "Cancel" }
    ],
    fails: [
      { id: "f-no", at: "Delivered", main: true, title: "Всё, чего нет в таблице, запрещено", step: 5, p: ["Отменить доставленный заказ нельзя: такой пары в таблице нет. Отказ происходит в одном месте, а не в проверках вида `if (status == …)`, разбросанных по сервисам."] },
      { id: "f-db", at: "Paid", title: "В базе: обновление с условием на статус", step: 6, p: ["В базе состояние — столбец статуса, а переход — обновление с условием на текущий статус.", "Если изменено ноль строк, статус уже другой: параллельный запрос успел раньше."] }
    ],
    tasks: [
      { q: "Заказ в состоянии `Paid`, пришло событие `Ship`. В какое состояние он перейдёт?", ok: ["Shipped"], why: "В `Shipped`: в таблице есть пара (Paid, Ship)." },
      { q: "У какого состояния на схеме нет исходящих переходов после доставки?", ok: ["Delivered"], why: "`Delivered` — конечное состояние: по таблице сразу видно, что исходящих переходов у него нет." }
    ],
    plays: [
      { id: "path", title: "От New до Delivered", beats: [
        { on: ["New", "pay", "Paid"], step: 2, move: { link: "pay", label: "Pay" }, text: "Пришло событие `Pay`. В таблице есть пара (New, Pay), значит, переход разрешён и новое состояние — `Paid`." },
        { on: ["Paid", "ship", "Shipped", "c2", "Cancelled"], step: 3, move: { link: "ship", label: "Ship" }, text: "Из `Paid` по событию `Ship` — в `Shipped`. Из `Paid` можно ещё и отменить: в таблице есть (Paid, Cancel)." },
        { on: ["Shipped", "del", "Delivered"], step: 4, move: { link: "del", label: "Deliver" }, text: "Из `Shipped` по `Deliver` — в `Delivered`. Исходящих переходов у этого состояния нет." }
      ] },
      { id: "deny", fail: true, title: "Cancel после доставки", beats: [
        { on: ["Delivered", "Cancelled"], step: 5, text: "Отменить доставленный заказ нельзя: пары (Delivered, Cancel) в таблице нет. Что делать с отказом, решает вызывающий код." }
      ] }
    ]
  };
})();
