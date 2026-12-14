/* Маршрут по страницам под скрининг. Источник: документ проекта screening-plan-ozon.md (версия 4). Собран генератором, см. README. */
window.PAGE = {
 slug: "route-screening",
 kind: "sheet",
 title: "Маршрут: скрининг",
 sub: "Темы скрининга Ozon Tech в порядке плана и страницы под каждую",
 steps: [
  {
   tag: "C#",
   short: "База C#",
   title: "Блок 1: база языка и платформы",
   board: {
    title: "Блок 1: база языка и платформы",
    head: [
     "Тема скрининга",
     "Страницы",
     "Источников"
    ],
    rows: [
     [
      "Список и словарь, сложность операций",
      "[[list-array]], [[dictionary]], [[collections-family]], [[collections-cheatsheet]]",
      "3"
     ],
     [
      "Сборщик мусора, стек и куча",
      "[[stack-heap]], [[gc-generations]], [[gc-mark-compact]]",
      "3"
     ],
     [
      "IDisposable и неуправляемые ресурсы",
      "[[dispose]], [[finalizer]]",
      "2"
     ],
     [
      "Значимые и ссылочные типы, упаковка",
      "[[value-vs-reference]], [[boxing]], [[nullable]]",
      "1, но 5 вопросов из 20"
     ],
     [
      "Делегаты, замыкания, события",
      "[[delegates]], [[closures]], [[events]]",
      "0 по Ozon"
     ],
     [
      "«Что выведет код»",
      "[[ctor-order]], [[finally-throw]], [[records]], [[double-decimal]]",
      "—"
     ]
    ]
   },
   p: [
    "Темы и число источников взяты из плана подготовки к скринингу (`screening-plan-ozon.md`, версия 4). Чем больше независимых источников называют тему, тем выше она в списке."
   ],
   src: "План подготовки к скринингу Ozon Tech, версия 4 от 02.12.2026",
   unverified: "Строка «Что выведет код» — моя подборка страниц с листингами под контрольные фрагменты плана; в таблице тем плана такой строки нет."
  },
  {
   tag: "ASP.NET",
   short: "ASP.NET Core",
   title: "Блок 2: конвейер, внедрение зависимостей, контракт API",
   board: {
    title: "Блок 2: конвейер, внедрение зависимостей, контракт API",
    head: [
     "Тема скрининга",
     "Страницы",
     "Источников"
    ],
    rows: [
     [
      "Конвейер запроса",
      "[[request-path]], [[middleware]], [[pipeline-errors]], [[filters]]",
      "0"
     ],
     [
      "Внедрение зависимостей",
      "[[di-lifetimes]], [[controller-lifecycle]], [[singleton]]",
      "0"
     ],
     [
      "Контракт API",
      "[[http-api-cheatsheet]], [[http-verbs-retry]], [[http-status-codes]]",
      "0"
     ],
     [
      "Привязка и проверка",
      "[[routing-binding]], [[validation]]",
      "0"
     ]
    ]
   },
   p: [
    "По Ozon источников на эти темы нет, но день под ASP.NET Core в плане задан: это основной рабочий стек."
   ],
   src: "План подготовки к скринингу Ozon Tech, версия 4 от 02.12.2026"
  },
  {
   tag: "async",
   short: "Асинхронность и потоки",
   title: "Блок 1: асинхронность и многопоточность",
   board: {
    title: "Блок 1: асинхронность и многопоточность",
    head: [
     "Тема скрининга",
     "Страницы",
     "Источников"
    ],
    rows: [
     [
      "Примитивы синхронизации, семафор, lock",
      "[[race-condition]], [[lock-monitor]], [[semaphore]], [[interlocked]], [[signals]]",
      "3"
     ],
     [
      "async/await, IO-bound, асинхронность и параллельность",
      "[[sync-vs-async]], [[task]], [[async-state-machine]], [[cpu-io-bound]]",
      "2"
     ],
     [
      "Отмена через CancellationToken",
      "[[cancellation]]",
      "1"
     ],
     [
      "Пул потоков и взаимная блокировка",
      "[[threadpool]], [[pool-starvation]], [[deadlock]]",
      "—"
     ]
    ]
   },
   p: [
    "Порядок чтения — от общего к частному: сначала гонка и блокировка, потом устройство `await`."
   ],
   src: "План подготовки к скринингу Ozon Tech, версия 4 от 02.12.2026",
   unverified: "Последняя строка — моё добавление: в таблице тем плана её нет."
  },
  {
   tag: "БД",
   short: "Базы и брокеры",
   title: "Блоки 3 и 5: базы данных и очереди сообщений",
   board: {
    title: "Блоки 3 и 5: базы данных и очереди сообщений",
    head: [
     "Тема скрининга",
     "Страницы",
     "Источников"
    ],
    rows: [
     [
      "Индексы и план запроса",
      "[[btree-index]], [[composite-index]], [[query-plan]], [[plan-nodes]]",
      "3"
     ],
     [
      "JOIN и NULL",
      "[[sql-order]], [[sql-joins]], [[sql-null]]",
      "1"
     ],
     [
      "Транзакции",
      "[[isolation-levels]], [[lost-update]]",
      "1"
     ],
     [
      "Схема",
      "[[normalization]], [[fk-many-to-many]]",
      "—"
     ],
     [
      "EF Core",
      "[[ef-query-triggers]], [[ef-change-tracking]], [[ef-identity]], [[ef-entity-states]], [[ef-queries-n1]]",
      "—"
     ],
     [
      "Очереди сообщений",
      "[[kafka]], [[rabbitmq]], [[delivery-guarantees]], [[outbox]], [[idempotency]]",
      "1"
     ]
    ]
   },
   p: [
    "В плане на этот день ещё две задачи на SQL по 10 минут каждая: оконные функции разобраны в [[window-functions]]."
   ],
   src: "План подготовки к скринингу Ozon Tech, версия 4 от 02.12.2026",
   unverified: "Строки «Схема» и «EF Core» — моё добавление: в таблице тем плана их нет."
  },
  {
   tag: "опыт",
   short: "Опыт и архитектура",
   title: "Блок 4 и разговор об опыте",
   board: {
    title: "Блок 4 и разговор об опыте",
    head: [
     "Тема скрининга",
     "Страницы",
     "Источников"
    ],
    rows: [
     [
      "Архитектура без углубления",
      "[[monolith-microservices]], [[strangler-monolith]], [[framework-to-net]], [[db-per-service]], [[ddd]]",
      "1"
     ],
     [
      "С какими базами работали",
      "[[storage-choice]], [[redis]]",
      "1"
     ],
     [
      "Управленческие ситуации",
      "[[management-cases]]",
      "—"
     ]
    ]
   },
   p: [
    "Здесь страницы только напоминают термины: основа ответа — собственные истории из опыта."
   ],
   src: "План подготовки к скринингу Ozon Tech, версия 4 от 02.12.2026",
   unverified: "Строка «Управленческие ситуации» — моё добавление."
  }
 ]
};
