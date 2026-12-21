/* Авторизация по ресурсу: «редактировать заказ может только владелец».
   Источник: Microsoft Learn, Resource-based authorization in ASP.NET Core. В корпусе отдельного разбора нет. Код не запускался: нужен ASP.NET Core. */
(function () {
  var D = { who: "owner" };
  var DOC = { t: "Microsoft Learn: Resource-based authorization", u: "https://learn.microsoft.com/en-us/aspnet/core/security/authorization/resourcebased" };
  function makeSteps() {
    var own = D.who === "owner";
    return [
      { tag: "задача", short: "Почему не атрибут", title: "Атрибут [Authorize] срабатывает раньше, чем загружен заказ", web: [DOC],
        p: ["Правило «редактировать заказ может только владелец» зависит от самого заказа: надо сравнить его владельца с пользователем. Атрибут `[Authorize]` проверяется до действия, когда заказ ещё не прочитан из базы. Он может ответить только на вопрос «вошёл ли пользователь и какая у него роль».",
            "Поэтому наследоваться от `[Authorize]` и писать правило в наследнике бесполезно: атрибут — метка, логики в нём нет. Проверку вызывают из кода действия, после загрузки заказа. Про сам токен: [[auth-jwt]]."],
        ask: { q: "Где должна стоять проверка «пользователь — владелец заказа»?", opts: ["В наследнике атрибута [Authorize]", "В middleware до маршрутизации", "В действии, после загрузки заказа, через IAuthorizationService", "В фильтре результата"], ok: 2, why: "До загрузки заказа сравнивать не с чем. Проверку по ресурсу вызывают императивно, из кода." },
        src: "Microsoft Learn" },
      { tag: "правило", short: "Обработчик", title: "Правило живёт в обработчике: требование и AuthorizationHandler", line: "12-13", web: [DOC],
        p: ["Требование — пустой класс-метка. Обработчик `AuthorizationHandler<Требование, Ресурс>` получает пользователя и сам заказ и вызывает `Succeed`, если владелец совпал.",
            "Не вызвал `Succeed` — отказ. Политику с требованием и обработчик регистрируют в контейнере: правило лежит в одном месте и тестируется отдельно."],
        src: "Microsoft Learn" },
      { tag: "вызов", short: "Вызов", title: "Действие загружает заказ и спрашивает IAuthorizationService", line: "18-21", web: [DOC],
        p: ["Действие сначала читает заказ, затем вызывает `AuthorizeAsync(User, order, \"OrderOwner\")`: пользователь, ресурс и имя политики. Сервис находит обработчики требования и передаёт им заказ.",
            "Возвращается `AuthorizationResult`. Смотрят на его свойство `Succeeded`."],
        src: "Microsoft Learn" },
      { tag: own ? "итог" : "отказ", short: "Ответ", title: own ? "Владелец совпал: действие продолжается" : "Чужой заказ: ответ 403", line: "21",
        p: [own ? "У заказа `OwnerId = 42`, у пользователя идентификатор 42: обработчик вызвал `Succeed`, `Succeeded` равно `true`, действие сохраняет изменения. Переключите «чужой заказ» над схемой."
                : "У заказа `OwnerId = 42`, у пользователя идентификатор 7: обработчик не вызвал `Succeed`, действие возвращает `Forbid()` — клиент получает 403. Переключите «свой заказ» над схемой.",
            "403 значит «кто ты — известно, но тебе нельзя». 401 отвечают, когда пользователь не вошёл вовсе; этим занимается `[Authorize]` ещё до действия."],
        unverified: "Про `Forbid()` и коды 403 и 401 в действии страница Microsoft Learn о проверке по ресурсу не говорит; это общее правило ASP.NET Core, с документацией в этом заходе не сверялось.",
        src: "Microsoft Learn" },
      { tag: "итог", short: "Итог", title: "Итог", web: [DOC],
        sum: ["Атрибут — метка «нужен вход»; правило по данным заказа атрибутом не выразить", "Правило — требование и обработчик `AuthorizationHandler<Требование, Ресурс>`", "Из действия после загрузки ресурса: `IAuthorizationService.AuthorizeAsync(User, order, политика)`; отказ — 403"],
        qa: [{ q: "Как сделать правило «редактировать заказ может только владелец»?", a: "Это авторизация по ресурсу. Политика с требованием, обработчик `AuthorizationHandler<Требование, Order>` сравнивает владельца заказа с пользователем. В действии после загрузки заказа вызывают `IAuthorizationService.AuthorizeAsync(User, order, \"политика\")`, при отказе возвращают 403." },
             { q: "Почему нельзя унаследоваться от [Authorize] и написать правило там?", a: "Атрибут проверяется до привязки модели и до действия: заказа ещё нет, сравнивать не с чем. Атрибут — только метка с именем политики или ролями." },
             { q: "Чем политика отличается от роли?", a: "Роль — одно утверждение о пользователе. Политика — именованный набор требований, каждое проверяет свой обработчик; требованием может быть и роль, и возраст, и владение ресурсом." },
             { q: "Почему бы не написать if (order.OwnerId != userId) return Forbid() прямо в действии?", a: "Работать будет. Но правило расползётся по действиям, а обработчик держит его в одном месте, получает зависимости из контейнера и тестируется отдельно." },
             { q: "401 или 403?", a: "401 — пользователь не вошёл или токен негоден. 403 — вошёл, но прав на этот ресурс нет." }],
        src: "Microsoft Learn. Дальше: [[auth-jwt]], [[filters]], [[middleware]]" }
    ];
  }
  window.PAGE = {
    slug: "resource-authorization",
    title: "Авторизация по ресурсу: только владелец",
    sub: "Почему правило не помещается в атрибут и где его писать",
    size: [900, 430],
    code: "class OwnerReq\n  : IAuthorizationRequirement { }\n\nclass OwnerHandler :\n  AuthorizationHandler<OwnerReq, Order>\n{\n  protected override Task\n    HandleRequirementAsync(\n      AuthorizationHandlerContext ctx,\n      OwnerReq req, Order order)\n  {\n    if (order.OwnerId == Id(ctx.User))\n      ctx.Succeed(req);\n    return Task.CompletedTask;\n  }\n}\n\n// действие: заказ уже загружен\nvar r = await auth.AuthorizeAsync(\n  User, order, \"OrderOwner\");\nif (!r.Succeeded) return Forbid();",
    input: {
      title: "Кто пришёл:", keepStep: true,
      fields: [{ key: "who", type: "toggle", value: "owner", options: [{ value: "owner", label: "свой заказ (пользователь 42)" }, { value: "other", label: "чужой заказ (пользователь 7)" }] }],
      apply: function (v) { D = { who: v.who }; window.PAGE.steps = makeSteps(); return null; }
    },
    scene: function (s) {
      var own = D.who === "owner", uid = own ? "42" : "7";
      s.box("rq", 30, 60, 170, 64, { kind: "line", label: "PUT /orders/7", sub: "пользователь " + uid, size: 14 });
      s.box("at", 250, 60, 170, 64, { kind: "soft", label: "[Authorize]", sub: "вошёл ли?", size: 14 });
      s.box("ac", 470, 60, 190, 64, { kind: "line", label: "действие", sub: "загрузить заказ 7", size: 14 });
      s.box("db", 710, 60, 160, 64, { kind: "line", label: "заказ 7", sub: "OwnerId = 42", size: 14 });
      s.link("rq", "at", {}); s.link("at", "ac", {}); s.link("ac", "db", { steps: "1-5" });
      s.box("sv", 470, 210, 190, 64, { kind: "core", label: "IAuthorizationService", sub: "AuthorizeAsync", size: 14, steps: "3-5" });
      s.box("hd", 150, 210, 250, 64, { kind: "core", label: "OwnerHandler", sub: "order.OwnerId == user id ?", size: 14, steps: "2-5" });
      s.box("pl", 150, 320, 250, 54, { kind: "line", label: "политика «OrderOwner»", sub: "требование OwnerReq", size: 14, steps: "2-5" });
      s.link("pl", "hd", { steps: "2-5", dashed: true });
      s.link("ac", "sv", { steps: "3-5", flow: true }); s.link("sv", "hd", { steps: "3-5", flow: true });
      s.box("ok", 710, 210, 160, 64, { kind: own ? "ok" : "err", label: own ? "Succeeded" : "не Succeeded", sub: own ? "42 == 42" : "42 ≠ 7", size: 14, steps: "4-5" });
      s.link("sv", "ok", { steps: "4-5", tone: own ? "ok" : "err" });
      s.box("rs", 710, 320, 160, 54, { kind: own ? "ok" : "err", label: own ? "200: сохранено" : "403 Forbidden", size: 14, steps: "4-5" });
      s.link("ok", "rs", { steps: "4-5", tone: own ? "ok" : "err" });
      s.text(335, 160, ["здесь заказа ещё нет:", "сравнивать не с чем"], { anchor: "middle", tone: "err", size: 14, steps: "1" });
      function note(st, t, tone) { s.text(450, 412, t, { anchor: "middle", steps: st, tone: tone, size: 15 }); }
      note("1", "атрибут проверяется до действия, заказ читается внутри действия");
      note("2", "правило вынесено в обработчик и привязано к политике через требование");
      note("3", "действие передаёт сервису пользователя, заказ и имя политики");
      note("4", own ? "владелец заказа — пользователь 42, пришёл он же" : "владелец заказа — пользователь 42, пришёл пользователь 7", own ? "ok" : "err");
      note("5", "атрибут — метка, политика — правило, обработчик — проверка");
    },
    steps: [],
    quiz: [
      { q: "Почему правило «только владелец» нельзя выразить атрибутом [Authorize]?", opts: ["Атрибуты не поддерживают политики", "Атрибут проверяется до действия, когда заказ ещё не загружен", "Атрибут работает только с ролями", "Атрибут нельзя ставить на действие"], ok: 1, why: "Правило зависит от данных ресурса, а ресурс появляется только внутри действия.", step: 1 },
      { q: "Что вызывает действие, чтобы проверить правило по загруженному заказу?", opts: ["User.IsInRole(\"Owner\")", "IAuthorizationService.AuthorizeAsync(User, order, \"OrderOwner\")", "HttpContext.ChallengeAsync()", "new AuthorizeAttribute(\"OrderOwner\")"], ok: 1, why: "Сервису передают пользователя, сам ресурс и имя политики; он вызывает обработчики требования.", step: 3 },
      { q: "Пользователь вошёл, но заказ чужой. Какой код ответа?", opts: ["401", "403", "404 всегда", "409"], ok: 1, why: "403: кто пришёл — известно, прав на этот ресурс нет. 401 — когда пользователь не вошёл.", step: 4 },
      { q: "Как обработчик сообщает, что требование выполнено?", code: "if (order.OwnerId == Id(ctx.User))\n  ???\nreturn Task.CompletedTask;", opts: ["return true;", "ctx.Succeed(req);", "throw new Exception();", "ctx.Result = Ok();"], ok: 1, why: "`Succeed(requirement)` отмечает требование выполненным. Не вызвал — отказ.", step: 2 }
    ]
  };
})();
