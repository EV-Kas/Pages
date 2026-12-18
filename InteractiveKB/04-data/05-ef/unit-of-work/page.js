/* Единица работы. Источники: Microsoft Learn (транзакции EF Core), описание паттерна у М. Фаулера. Код не запускался; параметры CancellationToken убраны для краткости. */
window.PAGE = {
  slug: "unit-of-work",
  title: "Единица работы (Unit of Work)",
  sub: "Копим изменения и записываем их разом, одной транзакцией",
  brief: [{"t": "Паттерн Unit of Work и EF Core", "text": "Единица работы ведёт список объектов, изменённых в ходе одной бизнес-операции, и записывает все изменения в базу разом, одной транзакцией: либо всё, либо ничего. В EF Core эту роль играет DbContext: ChangeTracker копит изменения, SaveChanges отправляет их одной транзакцией. Граница единицы работы — время жизни контекста, в ASP.NET Core это один HTTP-запрос. Если SaveChanges нужно вызвать несколько раз и получить общую атомарность, открывают явную транзакцию: BeginTransaction, вызовы SaveChanges, Commit."}],
  size: [900, 440],
  code: "db.Orders.Add(order);\nstock.Quantity -= 1;\nawait db.SaveChangesAsync();\n\nawait using var tx = await\n  db.Database.BeginTransactionAsync();\nawait db.SaveChangesAsync();\naudit.OrderId = order.Id;\nawait db.SaveChangesAsync();\nawait tx.CommitAsync();",

  scene: function (s) {
    function note(st, lines, tone) { s.text(450, 385, lines, { anchor: "middle", steps: st, lh: 26, tone: tone, size: 15 }); }
    s.box("db", 730, 150, 130, 80, { kind: "ink", label: "База", steps: "1-5" });
    // 1: каждый сохраняет сам
    s.group({ steps: "1" }, function () {
      s.box("r1", 50, 80, 260, 60, { kind: "ink", label: "OrderRepository.Save()", size: 14 });
      s.box("r2", 50, 240, 260, 60, { kind: "err", label: "StockRepository.Save()", size: 14 });
      s.link("r1", "db", { tone: "ok" }); s.link("r2", "db", { tone: "err", dashed: true });
      s.text(520, 96, "заказ записан", { anchor: "middle", tone: "ok", bold: true });
      s.text(520, 300, "остаток: ошибка", { anchor: "middle", tone: "err", bold: true });
    });
    note("1", ["каждый репозиторий сохраняет сам: заказ уже в базе,", "а товар со склада не списан"], "err");
    // 2-4: единица работы
    s.frame("uow", 290, 50, 290, 280, { title: "Единица работы", steps: "2" });
    s.frame("uow", 290, 50, 290, 280, { title: "DbContext", steps: "3-4" });
    s.group({ steps: "2-4" }, function () {
      s.box("c1", 315, 100, 240, 50, { kind: "line", label: "добавлен: заказ", size: 14 });
      s.box("c2", 315, 165, 240, 50, { kind: "line", label: "изменён: остаток", size: 14 });
      s.link("uow", "db", { tone: "core", flow: true });
      s.text(655, 176, "одна", { anchor: "middle", tone: "mute" });
      s.text(655, 216, "транзакция", { anchor: "middle", tone: "mute" });
    });
    s.group({ steps: "2" }, function () {
      s.box("a1", 40, 100, 190, 50, { kind: "ink", label: "репозиторий заказов", size: 14 });
      s.box("a2", 40, 165, 190, 50, { kind: "ink", label: "репозиторий склада", size: 14 });
      s.link("a1", "c1"); s.link("a2", "c2");
      s.box(null, 315, 255, 240, 50, { kind: "core", label: "Commit()", size: 15 });
    });
    s.group({ steps: "3-4" }, function () {
      s.box("b1", 40, 100, 190, 50, { kind: "ink", label: "db.Orders.Add(order)", size: 13 });
      s.box("b2", 40, 165, 190, 50, { kind: "ink", label: "stock.Quantity -= 1", size: 13 });
      s.link("b1", "c1"); s.link("b2", "c2");
      s.box(null, 315, 255, 240, 50, { kind: "core", label: "SaveChanges()", size: 15 });
      s.text(435, 242, "ChangeTracker копит изменения", { anchor: "middle", tone: "mute", size: 13 });
    });
    note("2", ["репозитории только отмечают изменения;", "единица работы записывает их разом: всё или ничего"], "ok");
    note("3", ["в EF Core это уже есть: ChangeTracker копит,", "SaveChanges отправляет всё одной транзакцией"], "ok");
    note("4", ["граница единицы работы — время жизни контекста:", "Scoped, один контекст на HTTP-запрос"]);
    // 5: два SaveChanges
    s.group({ steps: "5" }, function () {
      s.frame("tx", 40, 80, 620, 220, { title: "BeginTransaction … Commit" });
      s.box("s1", 65, 160, 170, 60, { kind: "ink", label: "SaveChanges()", sub: "заказ, получили Id", size: 14 });
      s.box("s2", 260, 160, 170, 60, { kind: "ink", label: "SaveChanges()", sub: "запись в журнал", size: 14 });
      s.box("cm", 455, 160, 180, 60, { kind: "core", label: "Commit()", size: 15 });
      s.link("s1", "s2"); s.link("s2", "cm"); s.link("tx", "db", { tone: "core", flow: true });
      s.text(350, 262, "без Commit откатятся оба сохранения", { anchor: "middle", tone: "err" });
    });
    note("5", ["два SaveChanges — это две транзакции;", "общую атомарность даёт явная транзакция"]);
    // 6-7: свой IUnitOfWork
    s.group({ steps: "6-7" }, function () {
      s.box(null, 40, 110, 260, 100, { kind: "line", label: "DbContext напрямую", sub: "уже единица работы", size: 15 });
      s.box(null, 320, 110, 260, 100, { kind: "ok", label: "IUnitOfWork", sub: "один метод SaveChangesAsync", size: 15 });
      s.box(null, 600, 110, 260, 100, { kind: "err", label: "своя поверх EF Core", sub: "повторяет DbContext", size: 15 });
    });
    note("6-7", ["интерфейс нужен, когда бизнес-слой не должен знать про EF Core;", "переписывать отслеживание изменений самому не нужно"]);
  },

  steps: [
    { tag: "проблема", short: "Проблема", title: "Каждый репозиторий сохраняет сам",
      p: ["Оформление заказа меняет две вещи: создаёт заказ и списывает товар со склада. Если у каждого репозитория свой `Save`, это две отдельные записи в базу.",
          "Первая прошла, вторая упала — в базе заказ без списания. Операция выполнилась наполовину."],
      ask: { q: "Как сделать, чтобы заказ и списание записались либо оба, либо ни одно?", opts: ["Вызывать `Save` в правильном порядке", "Копить изменения и записать их одной транзакцией", "Повторять упавший `Save`, пока не пройдёт"], ok: 1,
        why: "Атомарность даёт только общая транзакция; это и делает единица работы." },
      src: "М. Фаулер, Patterns of Enterprise Application Architecture" },
    { tag: "паттерн", short: "Паттерн", title: "Единица работы копит изменения и записывает разом",
      p: ["Единица работы ведёт список объектов, изменённых в ходе одной бизнес-операции: что добавлено, что изменено, что удалено. В конце она записывает всё одной транзакцией.",
          "Корзина в магазине: складываешь товары по одному, а платишь один раз на кассе. Репозитории кладут в корзину, сохранение — отдельно: [[repository]]."],
      src: "М. Фаулер, Patterns of Enterprise Application Architecture" },
    { tag: "EF Core", short: "DbContext", title: "В EF Core единица работы — это DbContext", line: "1-3",
      p: ["`Add` и присваивание свойства в базу ничего не шлют: они только меняют состояние сущностей в `ChangeTracker` ([[ef-entity-states]]).",
          "`SaveChanges` находит все изменения и отправляет их одной транзакцией. Упала одна команда — откатываются все. Как он находит изменения: [[ef-change-tracking]]."],
      ask: { q: "Заказ и пять позиций добавлены, `SaveChanges` вызван один раз. На четвёртой позиции ошибка. Что останется в базе?", opts: ["Заказ и три позиции", "Ничего: всё откатится", "Только заказ"], ok: 1,
        why: "`SaveChanges` сам оборачивает все свои команды в одну транзакцию." },
      src: "Microsoft Learn: Transactions" },
    { tag: "граница", short: "Граница", title: "Граница единицы работы — время жизни контекста",
      p: ["Контекст регистрируют как Scoped: один на HTTP-запрос ([[di-lifetimes]]). Все репозитории и сервисы запроса получают один и тот же контекст, поэтому их изменения попадают в одну единицу работы.",
          "В фоновой задаче запроса нет: область создают сами, по одной на обрабатываемое сообщение или итерацию."],
      src: "Microsoft Learn: DbContext Lifetime" },
    { tag: "транзакция", short: "Два SaveChanges", title: "Два SaveChanges в одной транзакции", line: "5-10",
      p: ["Каждый `SaveChanges` — своя транзакция. Если их два и второй упал, первый уже зафиксирован. Тогда открывают явную транзакцию: `BeginTransaction`, оба сохранения, `Commit`. Без `Commit` при освобождении транзакции откатится всё.",
          "Часто второй вызов не нужен: свяжи объекты навигационным свойством, и EF Core сам подставит сгенерированный `Id` в одном `SaveChanges`."],
      src: "Microsoft Learn: Transactions" },
    { tag: "выбор", short: "IUnitOfWork", title: "Нужен ли свой IUnitOfWork",
      p: ["Интерфейс с одним методом `SaveChangesAsync`, который реализует сам контекст, уместен, когда бизнес-слой не должен ссылаться на EF Core ([[clean-architecture]]).",
          "Своя единица работы со списками изменений поверх EF Core повторяет `DbContext`, как обобщённый репозиторий повторяет `DbSet`. С Dapper отслеживания нет: там единица работы — это соединение и транзакция, которые передают в репозитории ([[ef-vs-dapper]])."],
      src: "Microsoft Learn: Transactions" },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["Единица работы копит изменения одной операции и записывает их разом: всё или ничего.",
            "В EF Core это `DbContext`: `ChangeTracker` копит, `SaveChanges` — одна транзакция.",
            "Несколько `SaveChanges` объединяет явная транзакция: `BeginTransaction` … `Commit`."],
      qa: [
        { q: "Что такое Unit of Work одной фразой?", a: "Объект, который отслеживает изменения в рамках одной бизнес-операции и фиксирует их одной транзакцией." },
        { q: "Как связаны репозиторий и единица работы?", a: "Репозиторий читает и отмечает изменения, единица работы их сохраняет. Поэтому в репозитории нет метода Save: [[repository]]." },
        { q: "SaveChanges — это одна транзакция?", a: "Да, по умолчанию все команды одного вызова идут в одной транзакции, если база их поддерживает." },
        { q: "Как сделать два SaveChanges атомарными?", a: "Явная транзакция: db.Database.BeginTransactionAsync, оба сохранения, CommitAsync." },
        { q: "Что с явной транзакцией при включённых повторах (EnableRetryOnFailure)?", a: "Весь блок оборачивают в стратегию выполнения: db.Database.CreateExecutionStrategy().ExecuteAsync(…), иначе EF Core бросит исключение." },
        { q: "Как объединить два разных контекста?", a: "Общее соединение и одна транзакция, которую второй контекст подхватывает через UseTransaction. Между разными базами так нельзя: там Outbox и саги — [[outbox]], [[saga]]." },
        { q: "Единица работы в Dapper?", a: "Соединение плюс транзакция: их открывают в начале операции и передают во все запросы." },
        { q: "На пальцах", a: "Корзина в магазине: складываешь товары по одному, платишь один раз. Не хватило денег — не купил ничего, а не половину." },
        { q: "Чего не говорить", a: "«Unit of Work — это паттерн» без механизма: спросят, чем он реализован. «Надо написать свой UnitOfWork поверх EF Core»: DbContext уже им является." }],
      web: [{ t: "Microsoft Learn: Transactions", u: "https://learn.microsoft.com/ef/core/saving/transactions" }, { t: "Martin Fowler: Unit of Work", u: "https://martinfowler.com/eaaCatalog/unitOfWork.html" }], src: "Дальше: [[ef-change-tracking|контекст и отслеживание]], [[repository|репозиторий]]" }
  ],

  quiz: [
    { q: "Что делает единица работы?", opts: ["Кэширует запросы к базе", "Копит изменения одной операции и записывает их одной транзакцией", "Открывает соединения", "Строит SQL из LINQ"], ok: 1, step: 2, why: "Смысл — атомарность бизнес-операции: всё или ничего." },
    { q: "Что в EF Core играет роль единицы работы?", opts: ["`DbSet`", "`DbContext`", "`IQueryable`", "Миграции"], ok: 1, step: 3, why: "`ChangeTracker` копит изменения, `SaveChanges` их фиксирует. `DbSet` — это роль репозитория." },
    { q: "Что останется в базе, если второй `SaveChanges` упал?", code: "db.Orders.Add(order);\nawait db.SaveChangesAsync();\ndb.Audit.Add(new AuditRow(order.Id));\nawait db.SaveChangesAsync(); // исключение", opts: ["Ничего", "Заказ без записи в журнале", "Запись в журнале без заказа", "Заказ и запись в журнале"], ok: 1, step: 5, why: "Каждый `SaveChanges` — отдельная транзакция; первая уже зафиксирована." },
    { q: "Как сделать два `SaveChanges` атомарными вместе?", opts: ["Вызвать их подряд без `await`", "Открыть транзакцию через `db.Database.BeginTransactionAsync()` и в конце вызвать `CommitAsync()`", "Зарегистрировать контекст как Singleton", "Добавить `AsNoTracking`"], ok: 1, step: 5, why: "Без `Commit` при освобождении транзакции откатятся оба сохранения." },
    { q: "Почему репозитории одного запроса попадают в одну единицу работы?", opts: ["Они статические", "Контекст Scoped: все получают один и тот же экземпляр", "EF Core объединяет контексты сам", "Из-за пула соединений"], ok: 1, step: 4, why: "Один контекст на HTTP-запрос — одна граница изменений." }
  ]
};
