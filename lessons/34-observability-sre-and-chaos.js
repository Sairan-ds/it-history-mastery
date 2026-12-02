window.ITH_LESSONS['34-observability-sre-and-chaos'] = {
  lead: 'Когда приложение живёт в восьмидесяти контейнерах на сорока серверах, дашборд «CPU 45%, диск не переполнен» перестаёт объяснять, почему три процента покупателей видят белый экран. Из этого тупика выросли Google SRE, распределённый трейсинг и Chaos Engineering.',
  html: `
    <section class="lesson-section">
      <h2 id="dev-vs-ops-wall">Стена эпохи: война Dev против Ops и слепой мониторинг</h2>
      <p>В начале 2000-х эксплуатация и разработка жили по разные стороны баррикад. Цели отделов прямо противоречили друг другу:</p>
      <ul>
        <li><strong>Разработчики (Dev)</strong> получали премии за скорость выхода новых фич. Чем чаще релиз — тем лучше.</li>
        <li><strong>Системные администраторы (Ops)</strong> отвечали за аптайм и дежурили ночью по звонку пейджера. Поскольку главная причина падений продакшена — свежие изменения, лучшим способом сохранить аптайм для Ops было запретить любые релизы.</li>
      </ul>
      <p>Ситуацию усугубил переход к микросервисам. Старый мониторинг (Nagios, Zabbix) проверял состояние отдельных серверов: жив ли хост, не кончилась ли память, не превышает ли загрузка CPU 80%. В распределённой системе все восемьдесят серверов могли светиться зелёным, пока редкая гонка в четвёртом сервисе цепочки роняла оплату для части клиентов. А стандартная реакция «перезагрузи сервер и найди виноватого на планёрке» лишь учила людей скрывать ошибки.</p>
    </section>

    <section class="lesson-section">
      <h2 id="google-sre">Прорыв Google SRE (2003): надёжность как инженерная задача и бюджет ошибок</h2>
      <p>В 2003 году в Google инженер <strong>Бен Трейнор Слосс</strong> получил задачу собрать команду эксплуатации для сервисов компании. Вместо найма классических системных администраторов он нанял программистов, дав им строгое правило: минимум 50% времени тратить на написание кода для автоматизации, и не больше 50% — на ручную рутину (<em>toil</em>). Дисциплину назвали <strong>SRE (Site Reliability Engineering)</strong>.</p>
      <p>Главным изобретением SRE стал общий математический язык между разработчиками, эксплуатацией и бизнесом — связка <strong>SLI, SLO и Error Budget</strong>:</p>
      <ol>
        <li><strong>SLI (Service Level Indicator)</strong> — конкретная метрика глазами пользователя (доля успешных ответов, доля запросов быстрее 300 мс).</li>
        <li><strong>SLO (Service Level Objective)</strong> — целевой порог за окно времени (например, 99,9% успешных запросов за 30 дней). Важный принцип SRE: <em>100% надёжности — неправильная цель</em>. Пользователь всё равно не отличит 99,99% от 100% на нестабильном мобильном интернете, а каждый лишний порядок «девяток» обходится в 10× затрат и тормозит выпуск новых фич.</li>
        <li><strong>Error Budget (бюджет ошибок)</strong> — остаток <code>100% − SLO</code>. При цели 99,9% за 30 дней у команды есть 43,2 минуты допустимой деградации (или 0,1% неудачных запросов). Пока бюджет не исчерпан, разработчики свободно выкатывают новые релизы. Как только бюджет сгорел из-за багов — выкладка фич автоматически замораживается, и все силы идут на стабилизацию.</li>
      </ol>
      <p>Покрутите параметры в калькуляторе ниже, чтобы почувствовать, как резко меняется цена «лишней девятки» в SLO.</p>

      <div class="widget-card" id="sreBudgetWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор SRE: бюджет ошибок (Error Budget) и заморозка релизов</div>
            <div class="widget-subtitle">Задайте целевой SLO и длительность сбоев за месяц — посмотрите, останется ли право на новые деплои</div>
          </div>
          <span class="badge badge-emerald" id="srePolicyBadge">Релизы открыты</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls" style="grid-template-columns: repeat(2, minmax(0, 1fr));">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="sloLevel">Целевой SLO за 30 дней</label>
                <span class="calc-field-val" id="sloLevelVal">99.9%</span>
              </div>
              <input type="range" id="sloLevel" min="0" max="4" step="1" value="2" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="incidentMins">Фактическая деградация за 30 дней</label>
                <span class="calc-field-val" id="incidentMinsVal">18 мин</span>
              </div>
              <input type="range" id="incidentMins" min="0" max="120" step="2" value="18" />
            </div>
          </div>
          <div class="calc-metrics" id="sreMetrics"></div>
          <div class="calc-verdict" id="sreVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="observability-dapper">Наблюдаемость и Dapper (2010): как проследить один запрос через 80 сервисов</h2>
      <p>Мониторинг отвечает на заранее известные вопросы («не упал ли сервер?»). В распределённых системах с неизвестными поломками понадобилась <strong>наблюдаемость (observability)</strong> — способность понять внутреннее состояние системы по её внешним сигналам без выкладки нового кода. Её строят на трёх столпах:</p>
      <ul>
        <li><strong>Метрики</strong> (Prometheus, VictoriaMetrics) — дешёвые агрегированные счётчики и гистограммы задержек (p50, p95, p99), идеальные для графиков и алертов.</li>
        <li><strong>Структурированные логи</strong> (JSON с общими полями, а не свободный текст) — детальная запись событий внутри конкретного процесса.</li>
        <li><strong>Распределённые трейсы (Distributed Tracing).</strong> В 2010 году Google опубликовал статью про <strong>Dapper</strong> — систему, которая при входе запроса в первый шлюз присваивает ему уникальный <code>trace_id</code> и прокидывает этот заголовок через все HTTP/gRPC-вызовы и очереди. Каждый сервис записывает свой отрезок работы (<code>span_id</code>, <code>parent_id</code>, длительность, ошибки), а затем они склеиваются в единую диаграмму-водопад (waterfall). Из Dapper выросли Zipkin, Jaeger и единый стандарт <strong>OpenTelemetry</strong>.</li>
      </ul>
      <p>Разберите живой трейс ниже: переключитесь с нормального запроса на инцидент с тормозами и кликните по спанам, чтобы найти корень проблемы.</p>

      <div class="widget-card" id="traceWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Инспектор распределённого трейса (Dapper / OpenTelemetry)</div>
            <div class="widget-subtitle">Кликайте по спанам водопада — смотрите parent_id, теги и причину деградации p99</div>
          </div>
          <div class="tabs-bar" style="margin: 0;">
            <button type="button" class="tab-btn active" data-trace="normal">Норма (145 мс)</button>
            <button type="button" class="tab-btn" data-trace="incident">Инцидент p99 (1 840 мс)</button>
          </div>
        </div>
        <div class="widget-body">
          <div id="traceWaterfall" style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 14px;"></div>
          <div class="diagram-inspector" id="traceInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="chaos-and-postmortems">Netflix Chaos Monkey (2011) и постмортемы без поиска виноватых</h2>
      <p>Когда Netflix в 2009–2011 годах переносил стриминг в AWS, инженеры столкнулись с новым свойством облака: виртуальные машины EC2 периодически и без предупреждения пропадали из-за сбоев физического железа. Можно было написать в документации «наш сервис отказоустойчив», но первая же реальная авария в 3 часа ночи показывала, что резервный путь годами никто не проверял и он сломан.</p>
      <p>Инженеры Netflix написали <strong>Chaos Monkey</strong> — программу, которая в рабочие часы случайным образом убивала боевые инстансы в продакшене. Это перевернуло мышление разработчиков: если твой сервер гарантированно прибьют на этой неделе в полдень, ты с первого дня закладываешь автоматический перезапуск, таймауты, ретраи с экспоненциальной задержкой и деградацию (fallback). Позже вокруг этой идеи выросла целая дисциплина <strong>Chaos Engineering</strong> (Simian Army, учения GameDays, инъекция сетевых задержек).</p>

      <div class="callout callout-accent">
        <div class="callout-title">Blameless Postmortems (разборы без поиска виноватых)</div>
        <p>Инженерная культура SRE и авиации опирается на один принцип: человек почти никогда не бывает «коренной причиной» крупной аварии. Если один инженер опечатался в команде и удалил продакшен-таблицу, виноват не инженер, а система, которая позволила одной опечатке без подтверждения и резервной копии остановить бизнес. Наказание за ошибки заставляет людей замалчивать сбои; разбор без обвинений превращает каждый инцидент в защиту от повторения.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по SRE, трейсингу и Chaos Engineering</h2>
      <p>Проверим логику современной эксплуатации распределённых систем.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 34</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что дальше: от эксплуатации облаков к эволюции самого ремесла разработки</h2>
      <p>На этом завершается шестая эпоха курса — от покупки стоек и виртуализации до контейнеров, Kubernetes, микросервисов и SRE. Но за кулисами всех этих прорывов незаметно менялся сам способ, которым программисты пишут, хранят и доставляют код. Нельзя выкатывать релизы по десять раз в день с SRE-бюджетом ошибок, если ветки в системе контроля версий сливаются по три дня вручную.</p>
      <p>В <strong>Уроке 35</strong> переходим к седьмой эпохе и разберём, как боль Subversion и конфликт вокруг BitKeeper в 2005 году заставили Линуса Торвальдса за две недели написать Git.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и сформулируйте 2 метрики SLI и разумный SLO (не 100%!) для сервиса онлайн-доставки еды. Какое действие должна предпринять команда, если за первую неделю месяца сгорело 85% месячного бюджета ошибок?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Betsy Beyer et al. — «Site Reliability Engineering: How Google Runs Production Systems» (O'Reilly, 2016)</strong> — бесплатная настольная книга SRE от команды Google.</li>
        <li><strong>Benjamin H. Sigelman et al. — «Dapper, a Large-Scale Distributed Systems Tracing Infrastructure» (Google, 2010)</strong> — статья, задавшая архитектуру современного распределённого трейсинга.</li>
        <li><strong>Ali Basiri et al. — «Chaos Engineering» (IEEE Software, 2016)</strong> — описание методологии Netflix от Chaos Monkey к контролируемым экспериментам в проде.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. SRE Error Budget Calculator */
    const sloOptions = [
      { label: '99.0%', val: 99.0, nines: '2 девятки', costNote: 'Недорогой внутренний инструмент или прототип' },
      { label: '99.5%', val: 99.5, nines: '2.5 девятки', costNote: 'B2B-сервис с плановыми окнами обслуживания' },
      { label: '99.9%', val: 99.9, nines: '3 девятки', costNote: 'Типичный коммерческий веб-продукт' },
      { label: '99.95%', val: 99.95, nines: '3.5 девятки', costNote: 'Критичный сервис (требует автоматического failover)' },
      { label: '99.99%', val: 99.99, nines: '4 девятки', costNote: 'Мультирегиональная архитектура (очень дорого!)' }
    ];

    const sloInput = rootEl.querySelector('#sloLevel');
    const incInput = rootEl.querySelector('#incidentMins');
    const sloValEl = rootEl.querySelector('#sloLevelVal');
    const incValEl = rootEl.querySelector('#incidentMinsVal');
    const sreMetrics = rootEl.querySelector('#sreMetrics');
    const sreVerdict = rootEl.querySelector('#sreVerdict');
    const sreBadge = rootEl.querySelector('#srePolicyBadge');

    function renderSre() {
      const opt = sloOptions[Number(sloInput.value)];
      const incMins = Number(incInput.value);
      const monthMins = 43200; // 30 days
      const budgetMins = monthMins * ((100 - opt.val) / 100);
      const usedPct = budgetMins > 0 ? Math.round((incMins / budgetMins) * 100) : 999;
      const remainMins = Math.max(0, budgetMins - incMins);

      sloValEl.textContent = `${opt.label} (${opt.nines})`;
      incValEl.textContent = `${incMins} мин`;

      let policy = '';
      let badgeText = '';
      let badgeCls = '';
      if (usedPct < 70) {
        badgeText = 'Релизы открыты';
        badgeCls = 'badge badge-emerald';
        policy = `Бюджет ошибок израсходован на ${usedPct}%. Команда может свободно выкатывать новые фичи и проводить эксперименты, не тормозя продукт ради избыточной перестраховки.`;
      } else if (usedPct <= 100) {
        badgeText = 'Жёлтая зона (>70%)';
        badgeCls = 'badge badge-accent';
        policy = `Осталось всего ${remainMins.toFixed(1)} мин бюджета из ${budgetMins.toFixed(1)} мин. Стоит перейти на канареечные раскатки, усилить проверки в CI и приоритизировать задачи по стабильности.`;
      } else {
        badgeText = 'Бюджет сгорел — Feature Freeze!';
        badgeCls = 'badge badge-rose';
        policy = `Бюджет превышен (${usedPct}%). По контракту SRE выкладка новых фич замораживается до восстановления окна: разработчики и SRE вместе закрывают коренные причины сбоев (лишь критичные фиксы безопасности проходят).`;
      }

      if (sreBadge) {
        sreBadge.textContent = badgeText;
        sreBadge.className = badgeCls;
      }

      sreMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Бюджет ошибок / 30 дн</div>
          <div class="metric-value">${budgetMins.toFixed(1)} мин</div>
          <div class="metric-hint">${opt.costNote}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Израсходовано бюджета</div>
          <div class="metric-value">${usedPct}%</div>
          <div class="metric-hint">факт: ${incMins} мин простоя</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Остаток до заморозки</div>
          <div class="metric-value">${remainMins.toFixed(1)} мин</div>
          <div class="metric-hint">${usedPct > 100 ? 'перерасход ' + (incMins - budgetMins).toFixed(1) + ' мин' : 'запас на релизы'}</div>
        </div>
      `;
      sreVerdict.innerHTML = `<strong>Политика SRE:</strong> ${policy}`;
    }

    if (sloInput && incInput) {
      [sloInput, incInput].forEach((el) => el.addEventListener('input', renderSre));
      renderSre();
    }

    /* 2. Dapper / OpenTelemetry Trace Waterfall Inspector */
    const traces = {
      normal: {
        totalMs: 145,
        traceId: '4bf92f3577b34da6a3ce929d0e0e4736',
        spans: [
          { id: 'sp-01', parent: 'root', svc: 'api-gateway', op: 'POST /checkout', start: 0, dur: 145, status: 'ok', detail: 'Входной балансировщик сгенерировал trace_id и прокинул заголовок traceparent по стандарту W3C Trace Context.' },
          { id: 'sp-02', parent: 'sp-01', svc: 'auth-service', op: 'VerifyJWT', start: 6, dur: 14, status: 'ok', detail: 'Проверка подписи токена локальным публичным ключом из кэша. Никаких походов в базу.' },
          { id: 'sp-03', parent: 'sp-01', svc: 'checkout-svc', op: 'CreateOrder', start: 22, dur: 118, status: 'ok', detail: 'Оркестрация оформления заказа: резерв на складе и списание оплаты.' },
          { id: 'sp-04', parent: 'sp-03', svc: 'inventory-db', op: 'UPDATE stock (Postgres)', start: 28, dur: 24, status: 'ok', detail: 'Быстрое обновление строки по первичному ключу в PostgreSQL (индексное сканирование).' },
          { id: 'sp-05', parent: 'sp-03', svc: 'payment-gw', op: 'ChargeCard (HTTPS)', start: 56, dur: 78, status: 'ok', detail: 'Внешний запрос к платёжному шлюзу с первого раза прошёл за 78 мс.' }
        ]
      },
      incident: {
        totalMs: 1840,
        traceId: '9a71c40e12d449b18f2c0031ab77d219',
        spans: [
          { id: 'sp-11', parent: 'root', svc: 'api-gateway', op: 'POST /checkout', start: 0, dur: 1840, status: 'warn', detail: 'Суммарное время ответа 1,84 сек — нарушен SLO по задержке (< 500 мс), хотя CPU на всех серверах ниже 40%.' },
          { id: 'sp-12', parent: 'sp-11', svc: 'auth-service', op: 'VerifyJWT', start: 5, dur: 15, status: 'ok', detail: 'Авторизация сработала штатно (15 мс). Проблема не здесь.' },
          { id: 'sp-13', parent: 'sp-11', svc: 'checkout-svc', op: 'CreateOrder', start: 24, dur: 1805, status: 'warn', detail: 'Сервис ждал ответа от дочерних вызовов. Без трейса казалось бы, что тормозит сам checkout-svc.' },
          { id: 'sp-14', parent: 'sp-13', svc: 'fraud-ml', op: 'ScoreTx (attempt #1 — TIMEOUT)', start: 32, dur: 700, status: 'err', detail: 'КОРЕНЬ СБОЯ: fraud-ml застрял на сборке мусора и отвалился по таймауту 700 мс. Метрика CPU при этом выглядела спокойно.' },
          { id: 'sp-15', parent: 'sp-13', svc: 'fraud-ml', op: 'ScoreTx (retry #2 — TIMEOUT)', start: 745, dur: 700, status: 'err', detail: 'Агрессивный синхронный ретрай без jitter удвоил нагрузку на больной сервис и сжёг ещё 700 мс ожидания пользователя.' },
          { id: 'sp-16', parent: 'sp-13', svc: 'fraud-ml', op: 'ScoreTx (retry #3 — OK)', start: 1460, dur: 110, status: 'ok', detail: 'Третья попытка попала на здоровый инстанс и ответила за 110 мс. Лечение: короткий таймаут + hedged request или circuit breaker.' },
          { id: 'sp-17', parent: 'sp-13', svc: 'payment-gw', op: 'ChargeCard (HTTPS)', start: 1580, dur: 92, status: 'ok', detail: 'Оплата прошла быстро (92 мс), но клиент уже прождал почти две секунды.' }
        ]
      }
    };

    const traceWaterfall = rootEl.querySelector('#traceWaterfall');
    const traceInspector = rootEl.querySelector('#traceInspector');
    const traceModeBtns = rootEl.querySelectorAll('#traceWidget .tab-btn');
    let currTraceKey = 'normal';
    let currSpanIdx = 0;

    function renderTrace() {
      const tr = traces[currTraceKey];
      traceModeBtns.forEach((b) => b.classList.toggle('active', b.dataset.trace === currTraceKey));

      traceWaterfall.innerHTML = tr.spans
        .map((sp, idx) => {
          const leftPct = ((sp.start / tr.totalMs) * 100).toFixed(1);
          const widthPct = Math.max(4, (sp.dur / tr.totalMs) * 100).toFixed(1);
          const barColor =
            sp.status === 'err' ? 'var(--rose)' : sp.status === 'warn' ? 'var(--accent)' : 'var(--emerald)';
          const activeBorder = idx === currSpanIdx ? 'var(--accent)' : 'var(--border)';
          const activeBg = idx === currSpanIdx ? 'var(--accent-soft)' : 'var(--bg)';
          return `
            <button type="button" data-span-idx="${idx}" style="display:grid; grid-template-columns: 190px 1fr 68px; gap: 10px; align-items:center; width:100%; text-align:left; padding: 8px 10px; border-radius: 8px; border: 1px solid ${activeBorder}; background: ${activeBg}; cursor:pointer;">
              <div style="min-width:0;">
                <div class="mono" style="font-size: 12px; font-weight:700; color: var(--text); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${sp.svc}</div>
                <div style="font-size: 11px; color: var(--text-muted); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${sp.op}</div>
              </div>
              <div style="position:relative; height: 14px; background: var(--bg-subtle); border-radius: 99px; overflow:hidden;">
                <span style="position:absolute; left:${leftPct}%; width:${widthPct}%; top:0; bottom:0; background:${barColor}; border-radius:99px;"></span>
              </div>
              <div class="mono" style="font-size: 12px; text-align:right; color: var(--text-secondary);">${sp.dur} мс</div>
            </button>
          `;
        })
        .join('');

      traceWaterfall.querySelectorAll('[data-span-idx]').forEach((btn) => {
        btn.addEventListener('click', () => {
          currSpanIdx = Number(btn.dataset.spanIdx);
          renderTrace();
        });
      });

      const sp = tr.spans[currSpanIdx] || tr.spans[0];
      traceInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${sp.svc} · ${sp.op}</div>
          <span class="badge ${sp.status === 'err' ? 'badge-rose' : sp.status === 'warn' ? 'badge-accent' : 'badge-emerald'}">${sp.dur} мс (старт +${sp.start} мс)</span>
        </div>
        <p style="margin: 0 0 10px; font-size: 14px; color: var(--text-secondary);">${sp.detail}</p>
        <div class="mono" style="font-size: 11.5px; color: var(--text-muted);">trace_id=${tr.traceId} · span_id=${sp.id} · parent_id=${sp.parent}</div>
      `;
    }

    traceModeBtns.forEach((b) =>
      b.addEventListener('click', () => {
        currTraceKey = b.dataset.trace;
        currSpanIdx = currTraceKey === 'incident' ? 3 : 0;
        renderTrace();
      })
    );
    if (traceWaterfall) renderTrace();

    /* 3. Quiz (answers distributed: [2, 1, 3, 0, 2, 1]) */
    const quizData = [
      {
        q: '1. Какой организационный конфликт сняла модель Error Budget (бюджета ошибок) в Google SRE?',
        options: [
          'Спор о выборе между языками программирования Python и Java',
          'Конфликт между облачными провайдерами AWS и Azure',
          'Противоречие между разработчиками (хотят быстрее выкатывать фичи) и эксплуатацией (хочет запретить изменения ради аптайма)',
          'Разногласия по поводу формата сжатия картинок на сайте'
        ],
        answer: 2,
        explanation: 'Бюджет ошибок задаёт объективное правило: пока запас надёжности не потрачен, релизы открыты; когда бюджет сгорел, вся команда чинит стабильность.'
      },
      {
        q: '2. Почему авторы книги Google SRE утверждают, что «100% надёжности — неправильная цель» для почти любого сервиса?',
        options: [
          'Потому что программы на Linux физически не могут работать дольше недели без перезагрузки',
          'Потому что движение от 99,99% к 100% стоит огромных денег и полностью блокирует выпуск новых функций, тогда как пользователь всё равно теряет сигнал в сети провайдера',
          'Потому что протокол HTTP запрещает доступность выше 99,9%',
          'Потому что базы данных обязаны отключаться каждую ночь на один час'
        ],
        answer: 1,
        explanation: 'Дополнительная «девятка» экспоненциально увеличивает стоимость и замедляет развитие продукта, часто не давая пользователю заметного выигрыша.'
      },
      {
        q: '3. Как распределённый трейсинг (Dapper / OpenTelemetry) связывает логи одного пользовательского запроса, прошедшего через 12 микросервисов?',
        options: [
          'Сравнивает время создания строк в логах с точностью до секунды',
          'Перезапускает все 12 сервисов на одном физическом компьютере',
          'Сжимает все логи в один архив на диске клиента',
          'Передаёт единый trace_id и идентификатор родительского спана (parent_id) в метаданных каждого сетевого вызова и очереди'
        ],
        answer: 3,
        explanation: 'Сквозной trace_id позволяет собрать дерево вызовов (waterfall) по всей системе и за секунду увидеть конкретный спан с таймаутом или медленным SQL.'
      },
      {
        q: '4. Зачем Netflix запустил Chaos Monkey — скрипт, который намеренно убивает живые серверы в продакшене в рабочие часы?',
        options: [
          'Чтобы постоянно проверять реальную отказоустойчивость сервисов и заставлять команды проектировать систему с учётом неизбежных отказов железа в облаке',
          'Чтобы экономить электричество за счёт случайного выключения половины дата-центра',
          'Чтобы тестировать скорость набора текста дежурных системных администраторов',
          'Чтобы очищать оперативную память от старых фильмов'
        ],
        answer: 0,
        explanation: 'Отказоустойчивость, которую проверяют только на бумаге, почти всегда ломается в реальной ночной аварии. Управляемый хаос днём выносит проблемы на свет до крупного сбоя.'
      },
      {
        q: '5. Почему в зрелых инженерных командах постмортемы (разборы инцидентов) проводят без поиска виноватых (blameless)?',
        options: [
          'Чтобы вообще никому не рассказывать о произошедшем сбое',
          'Потому что в распределённых системах люди никогда не допускают ошибок',
          'Чтобы сотрудники не скрывали ошибки из страха наказания, а команда исправляла системные дыры в процессах и защите от опечаток',
          'Потому что этого требует спецификация протокола TLS'
        ],
        answer: 2,
        explanation: 'Если наказывать за ошибку, люди перестанут делиться деталями сбоя, а системная уязвимость останется. Blameless-подход фокусируется на том, как сделать ошибку безопасной.'
      },
      {
        q: '6. Что такое toil (рутина) в терминологии Google SRE и как с ним борются?',
        options: [
          'Написание новых продуктовых алгоритмов машинного обучения',
          'Повторяющаяся ручная операционная работа без долгосрочной инженерной ценности, которую ограничивают квотой (до 50% времени) и вытесняют автоматизацией',
          'Скорость передачи данных по оптоволоконному кабелю',
          'Плановое обновление версий языка программирования раз в три года'
        ],
        answer: 1,
        explanation: 'Если ручной рутины становится слишком много, команда тонет в тикетах и перестаёт улучшать систему — поэтому SRE жёстко резервирует время на инженерную автоматизацию.'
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
