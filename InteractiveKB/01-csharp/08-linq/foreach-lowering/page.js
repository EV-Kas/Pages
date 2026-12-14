/* Во что компилятор переписывает foreach. Источник: разбор 1.10.4. Поведение проверено запуском в .NET 8. */
window.PAGE = {
  slug: "foreach-lowering",
  title: "Что стоит за foreach",
  sub: "GetEnumerator, MoveNext, Current и Dispose",
  brief: [{"t": "Во что раскрывается foreach", "text": "foreach — запись, которую компилятор переписывает в зависимости от того, что перебирают. Для массива получается обычный цикл с индексом. Для остальных коллекций — вызов GetEnumerator, затем цикл: пока MoveNext возвращает true, брать Current и выполнять тело. Весь цикл обёрнут в try, а в finally у перечислителя вызывается Dispose. Интерфейс IEnumerable при этом не обязателен: компилятору достаточно, чтобы у типа был подходящий метод GetEnumerator. Поэтому List отдаёт перечислитель-структуру, и перебор списка не создаёт объектов в куче. Менять коллекцию во время перебора нельзя: следующий MoveNext бросит исключение."}],
  size: [900, 440],
  code: "foreach (var x in items) Use(x);\n\n// примерно то же самое руками:\nvar e = items.GetEnumerator();\ntry\n{\n  while (e.MoveNext())\n  {\n    var x = e.Current;\n    Use(x);\n  }\n}\nfinally { e.Dispose(); }",

  scene: function (s) {
    function note(st, lines, tone) { s.text(450, 384, lines, { anchor: "middle", steps: st, lh: 26, tone: tone, size: 15 }); }
    s.group({ steps: "1-5" }, function () {
      s.text(110, 66, "items", { mono: true, bold: true });
      [10, 20, 30].forEach(function (v, i) { s.box("c" + i, 110 + i * 100, 80, 90, 60, { kind: "line", rx: 6, label: String(v), size: 18 }); });
      s.box("en", 520, 80, 280, 60, { kind: "core", label: "перечислитель", sub: "помнит позицию" });
    });
    function cur(i, st) { s.raw('<rect data-steps="' + st + '" x="' + (106 + i * 100) + '" y="76" width="98" height="68" rx="8" fill="none" stroke="var(--core)" stroke-width="3"/>'); }
    s.text(660, 180, "позиция: перед первым", { anchor: "middle", steps: "1", size: 14, tone: "mute" });
    note("1", ["GetEnumerator возвращает перечислитель;", "он стоит перед первым элементом"]);
    cur(0, "2"); s.text(660, 180, ["MoveNext() → true", "Current = 10"], { anchor: "middle", mono: true, steps: "2", lh: 26, size: 15 });
    note("2", ["пока MoveNext возвращает true — взять Current и выполнить тело;", "тело цикла выполняется между двумя MoveNext"]);
    cur(2, "3"); s.text(660, 180, ["MoveNext() → false"], { anchor: "middle", mono: true, steps: "3", size: 15 });
    s.box(null, 520, 220, 280, 54, { kind: "ok", label: "finally: e.Dispose()", steps: "3", size: 15 });
    note("3", ["элементы кончились — цикл завершён;", "Dispose вызывается в finally при любом выходе, включая break"]);
    cur(1, "4"); s.box(null, 110, 180, 290, 54, { kind: "err", label: "items.Remove(20) в теле цикла", steps: "4", size: 14 });
    s.text(660, 180, ["MoveNext() →", "InvalidOperationException"], { anchor: "middle", mono: true, steps: "4", lh: 26, size: 15, tone: "err" });
    note("4", ["менять коллекцию во время перебора нельзя:", "следующий MoveNext бросит исключение"], "err");
    s.text(660, 180, ["массив → цикл for по индексу", "List<T> → перечислитель-структура", "IEnumerable<T> → объект в куче"], { anchor: "middle", steps: "5", lh: 28, size: 14 });
    note("5", ["что получится, зависит от того, что перебирают;", "интерфейс не обязателен — достаточно метода GetEnumerator"]);
    s.group({ steps: "6-7" }, function () {
      s.box(null, 110, 100, 300, 80, { kind: "line", label: "foreach", sub: "GetEnumerator, MoveNext, Dispose" });
      s.box(null, 490, 100, 300, 80, { kind: "core", label: "await foreach", sub: "асинхронные аналоги тех же шагов", size: 15 });
    });
    note("6-7", ["await foreach устроен так же,", "только каждый шаг можно ждать без блокировки потока"]);
  },

  steps: [
    { tag: "начало", short: "GetEnumerator", title: "foreach начинается с GetEnumerator", line: "1,4",
      p: ["`foreach` — запись, которую компилятор переписывает. Для большинства коллекций это вызов `GetEnumerator` и цикл по перечислителю.",
          "«Раздай всем по листку» на деле значит: встань у первой парты; пока есть следующий ученик, подойди, отдай листок; в конце в любом случае верни стопку на место."],
      src: "Разбор 1.10.4" },
    { tag: "цикл", short: "MoveNext", title: "MoveNext и Current", line: "7-10",
      p: ["Пока `MoveNext` возвращает `true`, берётся `Current` и выполняется тело. Тело цикла выполняется между `MoveNext` и следующим `MoveNext`.",
          "Тот же протокол реализует метод с `yield return`: [[iterator-yield]]."],
      ask: { q: "В теле `foreach` по списку вызвали `items.Remove(x)`. Что произойдёт?", opts: ["Элемент удалится, цикл продолжится", "`InvalidOperationException` на следующем шаге", "Ошибка компиляции"], ok: 1,
        why: "Перечислитель списка замечает, что коллекция изменилась." },
      src: "Разбор 1.10.4" },
    { tag: "конец", short: "Dispose", title: "Dispose в finally", line: "5,13",
      p: ["Весь цикл обёрнут в `try`, а в `finally` у перечислителя вызывается `Dispose`. Он сработает и при `break`, и при исключении: [[finally-throw]].",
          "Это важно для итераторов: при выходе по `break` выполнится блок `finally` внутри метода с `yield`, и ресурс будет освобождён."],
      src: "Разбор 1.10.4" },
    { tag: "ловушка", short: "Изменение", title: "Менять коллекцию во время перебора нельзя",
      p: ["В теле цикла удаляют элемент из той же коллекции — на следующем шаге `MoveNext` бросит `InvalidOperationException`.",
          "Варианты: перебирать копию, идти циклом `for` с конца или использовать `RemoveAll`."],
      src: "Разбор 1.10.4",
      unverified: "Три варианта обхода — моё дополнение; в разборе 1.10.4 описана только сама ошибка." },
    { tag: "варианты", short: "Что перебирают", title: "Результат зависит от типа",
      p: ["Массив и `Span<T>` превращаются в цикл по индексу. `List<T>` отдаёт перечислитель-структуру: перебор списка не создаёт объектов в куче.",
          "Если тот же список передан как `IEnumerable<T>`, перечислитель-структура упаковывается и вызовы идут через интерфейс. В горячем месте это заметно: [[boxing]], [[list-array]]."],
      src: "Разбор 1.10.4" },
    { tag: "async", short: "await foreach", title: "await foreach",
      p: ["Асинхронный вариант использует `GetAsyncEnumerator`, `MoveNextAsync` и `DisposeAsync`. Каждый следующий элемент можно ждать, не занимая поток.",
          "Так читают данные, которые приходят порциями: строки из базы, сообщения из канала ([[channels]])."],
      src: "Разбор 1.10.4",
      unverified: "Примеры применения (строки из базы, канал) — мои; в разборе названы только три метода." },
    { tag: "итог", short: "Итог", title: "Итог",
      sum: ["`foreach` = `GetEnumerator` + цикл `MoveNext`/`Current` + `Dispose` в `finally`.",
            "Интерфейс не обязателен: достаточно подходящего метода `GetEnumerator`.",
            "Изменение коллекции в теле цикла — исключение на следующем шаге."],
      qa: [
        { q: "Во что превращается foreach по массиву?", a: "В цикл `for` по индексу." },
        { q: "Создаёт ли перебор `List<T>` объекты в куче?", a: "Нет: перечислитель — структура. Да, если список передан как `IEnumerable<T>`." },
        { q: "Обязателен ли `IEnumerable`?", a: "Нет: компилятору достаточно метода `GetEnumerator`." },
        { q: "Чего не говорить", a: "«foreach работает только с IEnumerable». «foreach всегда медленнее for»." },
           { q: "Как сделать свой тип перебираемым?", a: "Реализовать IEnumerable<T> , проще всего методом с yield return ." },
           { q: "Одна ли переменная цикла на все итерации?", a: "Нет, на каждую итерацию своя. Поэтому лямбда, захватившая её в цикле, видит своё значение." }],
      src: "Разбор 1.10.4" }
  ],

  quiz: [
    { q: "Что произойдёт?", code: "var list = new List<int> { 1, 2, 3 };\nforeach (var i in list)\n  if (i == 2) list.Remove(i);", opts: ["Останется `1, 3`", "`InvalidOperationException`", "Бесконечный цикл", "Ошибка компиляции"], ok: 1,
      why: "Коллекция изменена во время перебора. Проверено запуском в .NET 8." },
    { q: "У типа нет `IEnumerable`, но есть метод `GetEnumerator()`, возвращающий объект с `MoveNext()` и `Current`. Скомпилируется ли `foreach` по нему?", opts: ["Нет", "Да", "Только с атрибутом", "Только для структур"], ok: 1,
      why: "Компилятору достаточно подходящего метода. Проверено запуском." },
    { q: "Цикл `foreach` по итератору прервали через `break`. Выполнится ли блок `finally` внутри метода с `yield`?", opts: ["Нет", "Да: `foreach` вызывает `Dispose` перечислителя", "Только при исключении", "Только после сборки мусора"], ok: 1,
      why: "`Dispose` стоит в `finally` развёрнутого цикла. Проверено запуском." },
    { q: "Почему перебор `List<T>` через переменную типа `IEnumerable<T>` дороже?", opts: ["Список копируется", "Перечислитель-структура упаковывается, вызовы идут через интерфейс", "Включается блокировка", "Нет разницы"], ok: 1,
      why: "Появляется объект в куче и интерфейсные вызовы." },
    { q: "Какие методы использует `await foreach`?", opts: ["`GetEnumerator`, `MoveNext`", "`GetAsyncEnumerator`, `MoveNextAsync`, `DisposeAsync`", "`Task.WhenAll`", "`BeginInvoke`"], ok: 1, why: "Это асинхронные аналоги обычного протокола." }
  ]
};
