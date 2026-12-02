window.ITH_LESSONS['33-monolith-soa-microservices'] = {
  lead: 'Микросервисы придумали не ради красивого кода и не ради скорости процессора. Их придумали, чтобы триста программистов перестали наступать друг другу на ноги в одном репозитории и общей базе данных.',
  html: `
    <section class="lesson-section">
      <h2 id="monolith-wall">Стена роста: когда один монолит тормозит сотню разработчиков</h2>
      <p>На старте монолит почти всегда побеждает: один репозиторий, один процесс, один бинарник, вызов соседнего модуля за 50 наносекунд и обычная ACID-транзакция в одной базе данных. Но когда компания вырастает из 15 разработчиков в 250, монолит начинает душить сам себя:</p>
      <ul>
        <li><strong>Очередь на релиз.</strong> Десятки команд сливают изменения в одну ветку. Если аналитик сломал сборку модуля отчётов, команда платежей не может выкатить срочный фикс.</li>
        <li><strong>Общая база данных как минное поле.</strong> Команда доставки добавляет индекс или переименовывает столбец в таблице <code>orders</code> и случайно кладёт сервис рекомендаций, который читал ту же таблицу напрямую через <code>JOIN</code>.</li>
        <li><strong>Общий радиус поражения.</strong> Утечка памяти в генераторе PDF роняет весь процесс приложения вместе с оформлением заказов.</li>
        <li><strong>Несовпадающий масштаб.</strong> Каталогу нужны 40 серверов под чтение, а биллингу — 2 сервера с жёсткой консистентностью, но масштабировать приходится всю махину целиком.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковая попытка 2000-х: тяжёлая SOA и ESB</div>
        <p>Первой попыткой разбить корпоративные монолиты стала архитектура <strong>SOA (Service-Oriented Architecture)</strong> середины 2000-х. На бумаге идея звучала разумно, но на практике корпорации поставили в центр «умную шину» — <strong>ESB (Enterprise Service Bus)</strong> с тяжёлым XML/SOAP и бизнес-логикой прямо внутри шины. Команды снова встали в очередь — теперь к отделу администраторов ESB, которые неделями правили маршрутизацию.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="conway-and-bezos">Закон Конвея, мандат Безоса (2002) и рождение микросервисов</h2>
      <p>Ещё в 1967 году программист <strong>Мелвин Конвей</strong> сформулировал наблюдение, которое позже проверили в десятках исследований (включая работу Harvard Business School): <em>организации проектируют системы, структура которых копирует структуру коммуникаций внутри самой организации</em>. Четыре команды, сидящие в разных комнатах, почти неизбежно напишут четырёхпроходный компилятор.</p>
      <p>В 2002 году глава Amazon Джефф Безос превратил это в жёсткий приказ (по воспоминаниям Стива Йегге): все команды обязаны общаться с данными и функциями друг друга только через сетевые сервисные интерфейсы, никаких прямых чтений чужой базы, никакой общей памяти, а каждый интерфейс должен быть готов к публикации наружу. Параллельно в Amazon перешли к «командам двух пицц» (6–10 человек), каждая из которых полностью владела своим сервисом и его базой данных.</p>
      <p>В начале 2010-х тот же путь проделал <strong>Netflix</strong> при переезде в AWS: отказ от центральной ESB-шины в пользу «глупых труб и умных конечных точек» (smart endpoints, dumb pipes), независимых деплоев и изоляции отказов. В 2014 году Мартин Фаулер и Джеймс Льюис закрепили для этого стиля название <strong>Microservices</strong>.</p>

      <div class="widget-card" id="conwayWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор закона Конвея: Монолит vs Модульный монолит vs Микросервисы</div>
            <div class="widget-subtitle">Задайте размер команды, связанность домена и зрелость платформы — посмотрите, где налог микросервисов перевешивает выгоду</div>
          </div>
          <span class="badge badge-accent" id="conwayWinner">Считаем...</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="teamSize">Разработчиков в продукте</label>
                <span class="calc-field-val" id="teamSizeVal">18</span>
              </div>
              <input type="range" id="teamSize" min="4" max="200" step="2" value="18" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="coupling">Связанность данных домена</label>
                <span class="calc-field-val" id="couplingVal">Высокая</span>
              </div>
              <input type="range" id="coupling" min="1" max="3" step="1" value="3" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="platformMat">Зрелость CI/CD и DevOps</label>
                <span class="calc-field-val" id="platformMatVal">Базовая</span>
              </div>
              <input type="range" id="platformMat" min="1" max="3" step="1" value="1" />
            </div>
          </div>
          <div class="calc-metrics" id="conwayMetrics"></div>
          <div class="calc-verdict" id="conwayVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hidden-tax">Скрытый налог микросервисов и ловушка «распределённого монолита»</h2>
      <p>На конференциях 2015–2019 годов архитектура Netflix выглядела как универсальный рецепт успеха. Десятки стартапов с восемью разработчиками на старте резали продукт на 25 микросервисов — и почти мгновенно сталкивались с физикой распределённых систем:</p>
      <ul>
        <li><strong>Сеть вместо вызова функции.</strong> Локальный вызов метода занимает ~50 наносекунд и почти никогда не теряет ответ. Сетевой RPC занимает миллисекунды, может зависнуть на таймауте, прийти дважды или оборваться после списания денег.</li>
        <li><strong>Потеря ACID-транзакций.</strong> Как только заказы, склад и оплата разъехались по разным базам, обычный <code>BEGIN ... COMMIT</code> исчез. Пришлось городить саги (Saga), компенсирующие транзакции, outbox-таблицы и идемпотентность.</li>
        <li><strong>Умножение отказов в цепочке.</strong> Если оформление заказа синхронно дёргает пять сервисов подряд, каждый из которых доступен 99,5% времени, итоговая доступность падает до 97,5% (около 18 часов простоя в месяц).</li>
        <li><strong>Распределённый монолит.</strong> Худший итог — когда сервисы разделены по сети, но жёстко связаны контрактами или общей БД, так что менять и выкатывать их всё равно приходится синхронно все вместе. Вы платите всю цену сети и DevOps, не получив ни капли автономности.</li>
      </ul>

      <div class="widget-card" id="rpcChainWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор цепочки синхронных вызовов: цена сети и хвоста задержек</div>
            <div class="widget-subtitle">Меняйте глубину цепочки сервисов и SLA каждого звена — смотрите, как схлопывается доступность и растёт p99</div>
          </div>
          <span class="badge badge-cobalt" id="rpcModeBadge">Синхронный RPC</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="rpcStyleBar">
            <button type="button" class="tab-btn active" data-style="sync">Синхронная цепочка (HTTP / gRPC)</button>
            <button type="button" class="tab-btn" data-style="async">Асинхронно + Circuit Breaker / Fallback</button>
          </div>
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="chainDepth">Сервисов в пути запроса (N)</label>
                <span class="calc-field-val" id="chainDepthVal">5 сервисов</span>
              </div>
              <input type="range" id="chainDepth" min="1" max="10" step="1" value="5" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="svcSla">Доступность одного сервиса</label>
                <span class="calc-field-val" id="svcSlaVal">99.5%</span>
              </div>
              <input type="range" id="svcSla" min="98.5" max="99.95" step="0.05" value="99.5" />
            </div>
          </div>
          <div class="calc-metrics" id="rpcMetrics"></div>
          <div class="calc-verdict" id="rpcVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="modular-monolith">Маятник качнулся к балансу: модульный монолит</h2>
      <p>К 2023 году индустрия выучила урок. Даже команда Amazon Prime Video опубликовала кейс, как перенос одного из видео-пайплайнов из цепочки распределённых сервисов (Step Functions + Lambda + S3) в единый процесс сократил расходы на инфраструктуру на 90% и убрал сетевое горлышко. А Shopify, имея тысячи инженеров, сознательно сохранила ядро в виде строго структурированного <strong>модульного монолита</strong> (Packwerk), где границы модулей проверяются статическим анализом, но код деплоится и общается в памяти.</p>
      <p>Зрелый инженерный подход сегодня звучит просто: <strong>начинать с модульного монолита с чистыми внутренними границами</strong> (Monolith First) и выносить отдельный сервис только тогда, когда появляется конкретная боль — конфликт независимых команд, радикально другой профиль нагрузки (например, GPU-инференс или обработка видео) или жёсткое требование изоляции безопасности (платёжный шлюз).</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по архитектуре сервисов</h2>
      <p>Проверим, когда деление системы помогает, а когда превращается в лишний налог.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 33</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: как искать баг среди 80 сервисов</h2>
      <p>Когда один монолит распадается на десятки сервисов, старая отладка умирает. Больше нельзя зайти по SSH на один сервер, открыть <code>/var/log/app.log</code> и увидеть, почему у клиента не списалась карта. Запрос пролетел через восемь контейнеров на шести машинах, и каждый сервер рапортует: «CPU 35%, всё зелёное».</p>
      <p>В <strong>Уроке 34</strong> разберём, как в ответ на этот хаос Google придумал SRE, бюджеты ошибок и распределённый трейсинг Dapper, а Netflix — Chaos Monkey.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и представьте продукт из 12 разработчиков: маркетплейс с каталогом, корзиной, оплатой и тяжёлой генерацией видео-превью для продавцов. Какие части вы оставите в одном модульном монолите, а что вынесете в отдельный сервис — и по какой причине?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Melvin E. Conway — «How Do Committees Invent?» (Datamation, 1968)</strong> — короткая оригинальная статья, породившая закон Конвея.</li>
        <li><strong>Martin Fowler &amp; James Lewis — «Microservices» (2014) и «MonolithFirst» (2015)</strong> — классические эссе о том, зачем нужны сервисы и почему не стоит начинать с них на пустом месте.</li>
        <li><strong>Sam Newman — «Building Microservices» (O'Reilly)</strong> — практический справочник по границам сервисов, данным и распределённым отказам.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Conway's Law & Architecture Trade-off Simulator */
    const teamInput = rootEl.querySelector('#teamSize');
    const couplingInput = rootEl.querySelector('#coupling');
    const platformInput = rootEl.querySelector('#platformMat');
    const teamVal = rootEl.querySelector('#teamSizeVal');
    const couplingVal = rootEl.querySelector('#couplingVal');
    const platformVal = rootEl.querySelector('#platformMatVal');
    const conwayMetrics = rootEl.querySelector('#conwayMetrics');
    const conwayVerdict = rootEl.querySelector('#conwayVerdict');
    const conwayWinner = rootEl.querySelector('#conwayWinner');

    const couplingLabels = { 1: 'Слабая (чёткие домены)', 2: 'Средняя', 3: 'Высокая (единая модель)' };
    const platLabels = { 1: 'Базовая', 2: 'Зрелый CI/CD', 3: 'Платформенная команда' };

    function renderConway() {
      const devs = Number(teamInput.value);
      const coupling = Number(couplingInput.value);
      const plat = Number(platformInput.value);

      teamVal.textContent = `${devs} чел.`;
      couplingVal.textContent = couplingLabels[coupling];
      platformVal.textContent = platLabels[plat];

      // Estimate coordination friction in monolith vs ops/network tax in microservices
      const monoFriction = Math.min(95, Math.round(8 + (devs / 200) * 82));
      const microOpsTax = Math.max(12, Math.round(78 - plat * 18 - Math.min(25, devs * 0.14) + (coupling - 1) * 14));
      const recommendedDeploys = devs <= 15 ? '1 монолит' : devs <= 60 ? 'Модульный монолит + 1–3 сервиса' : `${Math.round(devs / 10)} автономных сервисов`;

      let arch = 'Модульный монолит';
      let badgeCls = 'badge badge-emerald';
      let verdict = '';

      if (devs <= 16) {
        arch = 'Монолит / Модульный монолит';
        badgeCls = 'badge badge-emerald';
        verdict = `На ${devs} разработчиков налог микросервисов (${microOpsTax}%) намного выше трения в одном репозитории (${monoFriction}%). Разбивка на десятки сервисов здесь почти гарантированно даст распределённый монолит и замедлит продукт.`;
      } else if (devs >= 70 && coupling <= 2 && plat >= 2) {
        arch = 'Микросервисы (по границам команд)';
        badgeCls = 'badge badge-cobalt';
        verdict = `При ${devs} разработчиках трение релизов в одном монолите (${monoFriction}%) начинает тормозить бизнес, а зрелая платформа снижает операционный налог (${microOpsTax}%). Автономные сервисы с собственными БД окупятся.`;
      } else if (coupling === 3 && devs >= 40) {
        arch = 'Модульный монолит (сначала границы!)';
        badgeCls = 'badge badge-accent';
        verdict = `Команда уже большая (${devs} чел.), но данные домена ещё тесно переплетены. Если распилить такой код прямо сейчас, вы получите распределённый монолит. Сначала выделите строгие модули и контракты внутри монолита, затем выносите их по одному.`;
      } else {
        arch = 'Модульный монолит + точечные сервисы';
        badgeCls = 'badge badge-accent';
        verdict = `Оптимальный гибрид: основная бизнес-логика живёт в модульном монолите с быстрыми локальными транзакциями, а наружу выносятся только 1–3 компонента с особым профилем нагрузки или изоляции.`;
      }

      if (conwayWinner) {
        conwayWinner.textContent = arch;
        conwayWinner.className = badgeCls;
      }

      conwayMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Трение релизов в монолите</div>
          <div class="metric-value">${monoFriction}%</div>
          <div class="metric-hint">конфликты мержей и очереди</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Налог сети и DevOps в микросервисах</div>
          <div class="metric-value">${microOpsTax}%</div>
          <div class="metric-hint">саги, контракты, отладка</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Целевая топология</div>
          <div class="metric-value" style="font-size: 15px;">${recommendedDeploys}</div>
          <div class="metric-hint">по правилу 2-pizza teams</div>
        </div>
      `;
      conwayVerdict.innerHTML = `<strong>Вывод по закону Конвея:</strong> ${verdict}`;
    }

    if (teamInput && couplingInput && platformInput) {
      [teamInput, couplingInput, platformInput].forEach((el) => el.addEventListener('input', renderConway));
      renderConway();
    }

    /* 2. Sync RPC Chain Availability & Tail Latency Calculator */
    const depthInput = rootEl.querySelector('#chainDepth');
    const slaInput = rootEl.querySelector('#svcSla');
    const depthVal = rootEl.querySelector('#chainDepthVal');
    const slaVal = rootEl.querySelector('#svcSlaVal');
    const rpcMetrics = rootEl.querySelector('#rpcMetrics');
    const rpcVerdict = rootEl.querySelector('#rpcVerdict');
    const rpcModeBadge = rootEl.querySelector('#rpcModeBadge');
    const rpcStyleBtns = rootEl.querySelectorAll('#rpcStyleBar .tab-btn');

    let rpcStyle = 'sync';
    function renderRpcCalc() {
      const n = Number(depthInput.value);
      const slaPct = Number(slaInput.value);
      depthVal.textContent = `${n} ${n === 1 ? 'сервис' : n < 5 ? 'сервиса' : 'сервисов'}`;
      slaVal.textContent = `${slaPct.toFixed(2)}%`;

      rpcStyleBtns.forEach((b) => b.classList.toggle('active', b.dataset.style === rpcStyle));

      const p = slaPct / 100;
      let compositeSla = 0;
      let p99Ms = 0;
      let verdict = '';

      if (rpcStyle === 'sync') {
        compositeSla = Math.pow(p, n) * 100;
        // Each sync hop adds ~22ms p99 + serialization/network jitter
        p99Ms = n === 1 ? 18 : Math.round(18 + (n - 1) * 26 + Math.pow(n - 1, 1.35) * 4);
        if (rpcModeBadge) {
          rpcModeBadge.textContent = 'Синхронный RPC';
          rpcModeBadge.className = 'badge badge-rose';
        }
        const downMins = Math.round(((100 - compositeSla) / 100) * 43200);
        if (n === 1) {
          verdict = `На пути запроса ровно один сервис — сетевой цепочки нет. Доступность остаётся ${compositeSla.toFixed(2)}% (~${downMins} мин простоя в месяц), а задержка p99 — около ${p99Ms} мс.`;
        } else {
          const timesWord = n >= 2 && n <= 4 ? 'раза' : 'раз';
          verdict = `В синхронной цепочке вероятности перемножаются: (${slaPct.toFixed(2)}%)^${n} = ${compositeSla.toFixed(2)}%. Это примерно ${downMins} минут простоя в месяц — почти в ${n} ${timesWord} хуже, чем у одного звена! А задержка хвоста p99 растёт до ~${p99Ms} мс.`;
        }
      } else {
        // Only critical path (max 2 services) is sync; rest decoupled via queue / fallback cache
        const criticalHops = Math.min(2, n);
        compositeSla = Math.pow(p, criticalHops) * 100;
        p99Ms = criticalHops === 1 ? 18 : 44;
        if (rpcModeBadge) {
          rpcModeBadge.textContent = 'Async + Fallback';
          rpcModeBadge.className = 'badge badge-emerald';
        }
        const downMins = Math.round(((100 - compositeSla) / 100) * 43200);
        const hopPhrase = criticalHops === 1 ? 'осталось 1 звено' : 'осталось 2 звена';
        verdict = `Некритичные шаги (аналитика, письма, рекомендации) вынесены в очередь событий или закрыты fallback-кэшем и Circuit Breaker. На синхронном пути ${hopPhrase}: доступность держится на ${compositeSla.toFixed(2)}% (~${downMins} мин/мес), а p99 — около ${p99Ms} мс.`;
      }

      const downtimeMin = Math.round(((100 - compositeSla) / 100) * 43200);
      rpcMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Итоговая доступность запроса</div>
          <div class="metric-value">${compositeSla.toFixed(2)}%</div>
          <div class="metric-hint">из ${n} ${n === 1 ? 'сервиса' : 'сервисов'}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Ожидаемый простой / мес</div>
          <div class="metric-value">${downtimeMin} мин</div>
          <div class="metric-hint">${(downtimeMin / 60).toFixed(1)} ч недоступности</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Оценка задержки p99</div>
          <div class="metric-value">${p99Ms} мс</div>
          <div class="metric-hint">${rpcStyle === 'sync' ? 'накопление хвостов RPC' : 'изолированный критический путь'}</div>
        </div>
      `;
      rpcVerdict.innerHTML = `<strong>Физика распределённых вызовов:</strong> ${verdict}`;
    }

    rpcStyleBtns.forEach((b) => b.addEventListener('click', () => { rpcStyle = b.dataset.style; renderRpcCalc(); }));
    if (depthInput && slaInput) {
      [depthInput, slaInput].forEach((el) => el.addEventListener('input', renderRpcCalc));
      renderRpcCalc();
    }

    /* 3. Quiz (answers distributed: [3, 1, 0, 2, 0, 3]) */
    const quizData = [
      {
        q: '1. Какую главную проблему решали Amazon и Netflix при переходе от монолита к микросервисам?',
        options: [
          'Желание ускорить сложение чисел в оперативной памяти CPU',
          'Отсутствие поддержки функций и классов в языках программирования 2000-х',
          'Необходимость уменьшить число серверов в дата-центре до одного',
          'Организационный масштаб: возможность для десятков независимых команд разрабатывать, деплоить и масштабировать свои зоны ответственности без взаимной блокировки'
        ],
        answer: 3,
        explanation: 'Микросервисы — прежде всего ответ на координационный кризис больших организаций и изоляцию отказов, а не способ ускорить код.'
      },
      {
        q: '2. О чём предупреждает закон Конвея (1967)?',
        options: [
          'Число багов в программе всегда удваивается каждые два года',
          'Архитектура программной системы неизбежно повторяет структуру коммуникаций внутри организации, которая её строит',
          'Сетевой вызов всегда в десять раз надёжнее локального вызова функции',
          'Любую базу данных необходимо разбивать минимум на 12 шардов'
        ],
        answer: 1,
        explanation: 'Мелвин Конвей показал, что границы модулей и сервисов отражают границы команд. Поэтому переход к сервисам без реорганизации команд порождает хаос.'
      },
      {
        q: '3. Что называют антипаттерном «распределённый монолит»?',
        options: [
          'Систему, разрезанную на отдельные сетевые сервисы, которые при этом жёстко связаны общей БД или контрактами и всё равно требуют совместного синхронного деплоя',
          'Один большой бинарник, запущенный в трёх копиях за балансировщиком нагрузки',
          'Базу данных PostgreSQL с одной репликой чтения в соседнем дата-центре',
          'Модульный монолит со строгими интерфейсами между пакетами в одном репозитории'
        ],
        answer: 0,
        explanation: 'Распределённый монолит собирает все минусы микросервисов (сеть, задержки, сложная отладка) и сохраняет главный минус монолита (невозможность независимого релиза).'
      },
      {
        q: '4. Что происходит с итоговой доступностью запроса, если он синхронно зависит от 6 микросервисов, каждый из которых работает 99% времени?',
        options: [
          'Остаётся ровно 99%, потому что сервисы работают параллельно',
          'Растёт до 99,99%, так как сервисов стало больше',
          'Падает до ~94,1% (0,99 в шестой степени), потому что сбой любого звена роняет весь запрос',
          'Зависит только от скорости процессора первого сервиса'
        ],
        answer: 2,
        explanation: 'В синхронной цепочке вероятности безотказной работы перемножаются. Чтобы система не рассыпалась, критический путь сокращают, а некритичные связи делают асинхронными или закрывают fallback.'
      },
      {
        q: '5. Почему подход SOA середины 2000-х с центральной шиной ESB часто заходил в тупик?',
        options: [
          'Бизнес-логика и маршрутизация скапливались в центральной «умной шине», а её администраторы превращались в новое узкое горлышко для всех команд',
          'ESB работала только на мобильных телефонах',
          'В 2000-х ещё не существовало протокола TCP/IP',
          'SOA запрещала использовать любые базы данных кроме текстовых файлов'
        ],
        answer: 0,
        explanation: 'Микросервисы намеренно перевернули принцип ESB на «глупые трубы, умные конечные точки», убрав центральную бюрократию из транспорта.'
      },
      {
        q: '6. Почему многие опытные архитекторы советуют стартапу из 10 человек начинать с модульного монолита, а не с 20 микросервисов?',
        options: [
          'Потому что Docker и Kubernetes не умеют запускать монолитные приложения',
          'Потому что монолиты нельзя подключать к облачным базам данных',
          'Потому что в монолите невозможно писать автоматические тесты',
          'Потому что на ранней стадии границы домена постоянно меняются, а переносить код между модулями в одном процессе на порядки дешевле, чем переделывать сетевые контракты и распределённые транзакции'
        ],
        answer: 3,
        explanation: 'Ошибиться с границами сервисов на старте легко, а исправлять неверный распил по сети — очень дорого. Чистые модули внутри монолита оставляют свободу вынести сервис позже.'
      }
    ];

    const quizContainer = rootEl.querySelector('#quizContainer');
    const quizResetBtn = rootEl.querySelector('#quizResetBtn');
    const answers = {};

    function renderQuiz() {
      if (!quizContainer) return;
      const answeredCount = Object.keys(answers).length;
      const correctCount = Object.entries(answers).filter(([idx, chosen]) => quizData[Number(idx)].answer === chosen).length;

      quizContainer.innerHTML =
        quizData
          .map((item, qIdx) => {
            const chosen = answers[qIdx];
            const isAnswered = chosen !== undefined;
            const optsHTML = item.options
              .map((opt, oIdx) => {
                let cls = 'quiz-opt';
                if (isAnswered) {
                  if (oIdx === item.answer) cls += ' correct';
                  else if (oIdx === chosen) cls += ' wrong';
                }
                return `<button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}" ${isAnswered ? 'disabled' : ''}>${opt}</button>`;
              })
              .join('');

            return `
              <div class="quiz-item">
                <div class="quiz-q">${item.q}</div>
                <div class="quiz-options">${optsHTML}</div>
                <div class="quiz-feedback ${isAnswered ? 'visible' : ''}">
                  <strong>${isAnswered && chosen === item.answer ? 'Верно.' : 'Не совсем.'}</strong> ${item.explanation}
                </div>
              </div>
            `;
          })
          .join('') +
        `<div class="quiz-score-bar"><span>Отвечено: ${answeredCount} / ${quizData.length}</span><span>Верных ответов: ${correctCount} / ${quizData.length}</span></div>`;

      quizContainer.querySelectorAll('.quiz-opt:not([disabled])').forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[Number(btn.dataset.q)] = Number(btn.dataset.o);
          renderQuiz();
        });
      });
    }

    if (quizResetBtn) {
      quizResetBtn.addEventListener('click', () => {
        Object.keys(answers).forEach((k) => delete answers[k]);
        renderQuiz();
        if (helpers && helpers.showToast) helpers.showToast('Тест сброшен');
      });
    }
    renderQuiz();

    const practiceNotesBtn = rootEl.querySelector('#practiceNotesBtn');
    if (practiceNotesBtn) {
      practiceNotesBtn.addEventListener('click', () => {
        const btn = document.getElementById('notesToggleBtn');
        if (btn) btn.click();
      });
    }
  }
};
