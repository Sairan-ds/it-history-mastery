window.ITH_LESSONS['25-cap-dynamo-and-cassandra'] = {
  lead: 'В 2004 году в разгар рождественских распродаж у Amazon на несколько часов отказывали сервисы из-за сетевых сбоев и строгой репликации БД. Ответ компании — статья Dynamo (2007) — подарила индустрии кворумы R + W > N, векторные часы и волну AP-хранилищ.',
  html: `
    <section class="lesson-section">
      <h2 id="cart-wall">Стена Amazon: почему классические БД мешали продавать в пик</h2>
      <p>К середине 2000-х Amazon обслуживала десятки миллионов покупателей на сотнях микросервисов. Большинство команд опиралось на классические реляционные кластеры (в первую очередь Oracle) с синхронной или полусинхронной репликацией между дата-центрами.</p>
      <p>Во время рождественских распродаж 2004 года проявилась болезненная закономерность. Стоило пропасть связи между двумя дата-центрами или повиснуть мастер-узлу, как реляционная база честно выбирала безопасность данных: останавливала запись, пока не восстановится связь или не завершится переключение мастера. Для финансового биллинга такой выбор правильный. Для кнопки <strong>«Добавить в корзину»</strong> это означало миллионы долларов потерянной выручки за минуты.</p>
      <p>Инженеры Amazon посмотрели на бизнес-требования свежим взглядом. 90% обращений к корзине, сессиям и предпочтениям — простые операции <code>get(key)</code> и <code>put(key, value)</code> без единого JOIN. При этом для корзины действовало жёсткое правило бизнеса: <strong>она обязана принимать запись всегда</strong>, даже если половина дата-центра отрезана от сети. Пусть покупатель раз в год увидит в корзине уже удалённый товар и уберёт его повторно, чем получит ошибку 503 и уйдёт к конкуренту.</p>
    </section>

    <section class="lesson-section">
      <h2 id="cap-theorem">Теорема CAP: что она реально утверждает и где её перевирают</h2>
      <p>Теоретическую границу для таких систем ещё в 2000 году сформулировал Эрик Брюэр, а в 2002 году формально доказали Сет Гилберт и Нэнси Линч из MIT. Теорема <strong>CAP</strong> описывает три свойства распределённого хранилища:</p>
      <ul>
        <li><strong>C — Consistency (Линеаризуемость / строгая согласованность):</strong> любое чтение возвращает результат последней завершившейся записи или ошибку. Клиент никогда не видит устаревших данных.</li>
        <li><strong>A — Availability (Доступность):</strong> каждый не упавший узел, до которого дошёл запрос, обязан вернуть осмысленный ответ (не ошибку), пусть даже без гарантии свежести.</li>
        <li><strong>P — Partition Tolerance (Устойчивость к разделению сети):</strong> система продолжает работать, даже если сеть между группами узлов произвольно теряет или задерживает пакеты.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Самое частое заблуждение о CAP</div>
        <p>Фраза «выберите два из трёх: CA, CP или AP» — вредное упрощение. В реальной распределённой сети <strong>P не выбирают</strong>: кабели рвутся, свичи зависают, GC ставит узлы на паузу. Значит, выбор возникает именно <em>в момент сетевого разрыва</em>: либо отказать части клиентов ради точности данных (<strong>CP</strong>), либо продолжать принимать записи на обеих сторонах и мириться с расхождением копий (<strong>AP</strong>). Пока сеть здорова, система способна давать и C, и A, но упирается в компромисс задержки и согласованности (теорема <strong>PACELC</strong> Даниэля Абади, 2012).</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="dynamo-mechanics">Прорыв Dynamo (2007): кольцо, кворумы и отказ от лидера</h2>
      <p>В 2007 году команда Вернера Фогельса и Джузеппе ДеКандии опубликовала статью <strong>«Dynamo: Amazon’s Highly Available Key-value Store»</strong>. Чтобы убрать единую точку отказа и паузы на выборах мастера, Dynamo отказалась от лидера вообще: все узлы в кластере равноправны (<em>leaderless</em>).</p>
      <p>Внутри лежали четыре сцеплённых механизма:</p>
      <ol>
        <li><strong>Кольцо консистентного хеширования с виртуальными узлами.</strong> Ключ хешируется в точку на кольце и сохраняется на <code>N</code> ближайших физических узлов по часовой стрелке (preference list). Виртуальные узлы (vnodes) выравнивают нагрузку при разной мощности серверов.</li>
        <li><strong>Настраиваемые кворумы (<code>N, W, R</code>).</strong> Координатор шлёт запись всем <code>N</code> репликам и считает её успешной, когда ответили <code>W</code> узлов. При чтении он опрашивает <code>N</code> узлов и ждёт <code>R</code> ответов. Если <code>R + W &gt; N</code>, множества читаемых и записанных узлов гарантированно пересекаются хотя бы в одном свежем узле.</li>
        <li><strong>Sloppy Quorum и Hinted Handoff.</strong> Если нужные узлы из списка недоступны, обычный строгий кворум отказал бы в записи. Dynamo вместо этого пишет данные на «временный» здоровый соседний узел с пометкой-подсказкой (hint): когда хозяин оживёт, сосед тихо перешлёт ему данные обратно.</li>
        <li><strong>Векторные часы и Anti-Entropy (Merkle-деревья).</strong> Поскольку две стороны разрыва сети могли принять разные записи в одну и ту же корзину, каждая версия несёт счётчик по узлам (векторные часы). В фоне узлы сверяют хэши диапазонов через деревья Меркла, чтобы чинить молчаливые расхождения.</li>
      </ol>

      <div class="widget-card" id="quorumCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конструктор кворумов Dynamo / Cassandra (N, W, R)</div>
            <div class="widget-subtitle">Подберите параметры репликации и проверьте пересечение кворумов и отказоустойчивость</div>
          </div>
          <span class="badge badge-emerald" id="quorumBadge">R + W &gt; N</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar">
            <button type="button" class="tab-btn active" data-preset="3-2-2">Баланс (N=3, W=2, R=2)</button>
            <button type="button" class="tab-btn" data-preset="3-1-3">Быстрая запись (N=3, W=1, R=3)</button>
            <button type="button" class="tab-btn" data-preset="3-1-1">Макс. доступность (N=3, W=1, R=1)</button>
            <button type="button" class="tab-btn" data-preset="5-3-3">Строгий кластер (N=5, W=3, R=3)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="qNRange">Фактор репликации (N)</label>
                <span class="calc-field-val" id="qNVal">3 узла</span>
              </div>
              <input type="range" id="qNRange" min="3" max="7" step="2" value="3" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="qWRange">Кворум записи (W)</label>
                <span class="calc-field-val" id="qWVal">2 узла</span>
              </div>
              <input type="range" id="qWRange" min="1" max="3" step="1" value="2" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="qRRange">Кворум чтения (R)</label>
                <span class="calc-field-val" id="qRVal">2 узла</span>
              </div>
              <input type="range" id="qRRange" min="1" max="3" step="1" value="2" />
            </div>
            <div class="calc-field" style="justify-content: center;">
              <label style="display: flex; align-items: center; gap: 8px; font-size: 13.5px; cursor: pointer;">
                <input type="checkbox" id="sloppyToggle" />
                <span>Включить Sloppy Quorum (Hinted Handoff)</span>
              </label>
              <span style="font-size: 12px; color: var(--text-muted);">Писать на временного соседа при отказе домашних узлов</span>
            </div>
          </div>

          <div class="calc-metrics" id="quorumMetrics"></div>
          <div class="calc-verdict" id="quorumVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cart-conflict">Цена eventual consistency: загадка «воскресшего товара» в корзине</h2>
      <p>Самое важное последствие архитектуры Dynamo — <strong>разрешение конфликтов переехало из базы данных в код приложения</strong>. Когда клиент читает корзину после сетевого разрыва, Dynamo может вернуть сразу две конкурирующие версии (<em>siblings</em>), потому что по их векторным часам ни одна версия не вытекает из другой.</p>
      <p>Разберём классический сценарий из статьи Amazon 2007 года, чтобы увидеть, откуда берётся знаменитый баг «воскресшего удалённого товара»:</p>

      <div class="widget-card" id="cartSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор корзины Amazon при разрыве сети и векторных часах</div>
            <div class="widget-subtitle">Пройдите 4 шага аварии и посмотрите, почему удалённый товар возвращается после склейки</div>
          </div>
          <span class="badge badge-cobalt" id="cartStepBadge">Шаг 1 / 4</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-step="0">1. Исходная корзина</button>
            <button type="button" class="tab-btn" data-step="1">2. Разрыв сети (DC-A ✂ DC-B)</button>
            <button type="button" class="tab-btn" data-step="2">3. Параллельные правки</button>
            <button type="button" class="tab-btn" data-step="3">4. Склейка версий (Merge)</button>
          </div>

          <div class="calc-metrics" id="cartReplicasView"></div>
          <div class="diagram-inspector" id="cartStepExplain"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cassandra-and-limits">От Dynamo к Apache Cassandra и усталости от eventual consistency</h2>
      <p>Сама система Dynamo осталась закрытой внутренней разработкой Amazon (позже на её имени построили облачный сервис DynamoDB, который уже использует строгий лидерский консенсус Paxos на уровне партиций, а не старую leaderless-схему). Но статья 2007 года вызвала цепную реакцию в индустрии:</p>
      <ul>
        <li><strong>Apache Cassandra (Facebook, 2008).</strong> Авинаш Лакшман (один из авторов Dynamo) и Прашант Малик в Facebook объединили сетевое кольцо и кворумы из Amazon Dynamo с моделью данных и LSM-движком из Google Bigtable для поиска по входящим сообщениям.</li>
        <li><strong>Riak (Basho, 2009) и Voldemort (LinkedIn, 2009)</strong> воспроизвели архитектуру Dynamo почти буквально.</li>
      </ul>
      <p>Cassandra отлично показала себя на гигантских потоках телеметрии, истории сообщений (Discord хранил в ней триллионы сообщений, пока позже не переехал на ScyllaDB) и мультирегиональной записи без единой точки отказа.</p>

      <h3>Побочный эффект: ловушка «последний победил» (LWW)</h3>
      <p>На практике писать логику слияния векторных часов в каждом сервисе оказалось слишком тяжело. Поэтому Cassandra и многие другие базы упростили модель до <strong>Last Write Wins (LWW)</strong>: у каждой записи есть метка времени часов сервера, и при конфликте побеждает более поздняя. Но системные часы на разных серверах расходятся (NTP clock skew) на десятки миллисекунд. В итоге более старая запись с «спешащего» сервера способна молча стереть более новую запись без единой ошибки в логах.</p>
      <p>Выяснилось, что AP-модель и eventual consistency оправданы там, где бизнес действительно готов терпеть расхождения ради непрерывной записи. Для счетов, бронирований и инвентаря программистам всё равно приходилось поверх NoSQL городить костыли с блокировками. А тем временем в стартапах конца 2000-х назрела совсем другая боль — жёсткие таблицы SQL и мучительные миграции схем. Именно она в 2009 году породила MongoDB.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Закрепите логику CAP, кворумов и скрытой цены leaderless-хранилищ.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 25</div>
            <div class="widget-subtitle">6 вопросов на кворумы, CAP и конфликты реплик</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Мост к следующему уроку: от масштаба Amazon к боли стартапов</h2>
      <p>Google решала проблему петабайтного индекса, Amazon — проблему бесперебойной корзины при падении дата-центра. Но у 95% обычных веб-компаний в 2007–2009 годах не было ни петабайтов, ни десяти дата-центров. У них была другая стена: <code>ALTER TABLE</code> в MySQL на полдня блокировал таблицу, а объекты из кода приходилось дробить по двенадцати таблицам через ORM.</p>
      <p>В следующем уроке разберём честную историю <strong>MongoDB</strong>: зачем её придумали на самом деле, почему миф «без схемы» больно ударил по ранним пользователям и как движок WiredTiger превратил её во взрослую базу.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и оцените три продукта: <strong>1) Корзина покупок, 2) Бронирование последнего места в самолёте, 3) Счётчик просмотров видео</strong>. Для каждого выберите режим при разрыве сети между дата-центрами (CP или AP) и объясните цену ошибки для бизнеса.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Giuseppe DeCandia et al. — «Dynamo: Amazon’s Highly Available Key-value Store» (SOSP, 2007)</strong> — классическая статья о leaderless-архитектуре, кворумах и векторных часах.</li>
        <li><strong>Seth Gilbert, Nancy Lynch — «Brewer’s Conjecture and the Feasibility of Consistent, Available, Partition-Tolerant Web Services» (2002)</strong> — формальное доказательство теоремы CAP.</li>
        <li><strong>Avinash Lakshman, Prashant Malik — «Cassandra: A Decentralized Structured Storage System» (2010)</strong> — как в Facebook скрестили Dynamo и Bigtable.</li>
        <li><strong>Martin Kleppmann — «Designing Data-Intensive Applications», гл. 5 и 9</strong> — лучший современный разбор кворумов, LWW и мифов вокруг CAP.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Quorum Calculator */
    const qWidget = rootEl.querySelector('#quorumCalcWidget');
    if (qWidget) {
      const nInput = qWidget.querySelector('#qNRange');
      const wInput = qWidget.querySelector('#qWRange');
      const rInput = qWidget.querySelector('#qRRange');
      const sloppyInput = qWidget.querySelector('#sloppyToggle');
      const presetBtns = qWidget.querySelectorAll('.tab-btn');

      const nVal = qWidget.querySelector('#qNVal');
      const wVal = qWidget.querySelector('#qWVal');
      const rVal = qWidget.querySelector('#qRVal');
      const badge = qWidget.querySelector('#quorumBadge');
      const metricsEl = qWidget.querySelector('#quorumMetrics');
      const verdictEl = qWidget.querySelector('#quorumVerdict');

      function syncBounds() {
        const n = Number(nInput.value);
        wInput.max = String(n);
        rInput.max = String(n);
        if (Number(wInput.value) > n) wInput.value = String(Math.ceil((n + 1) / 2));
        if (Number(rInput.value) > n) rInput.value = String(Math.ceil((n + 1) / 2));
      }

      function renderQuorum() {
        syncBounds();
        const n = Number(nInput.value);
        const w = Number(wInput.value);
        const r = Number(rInput.value);
        const sloppy = sloppyInput.checked;

        nVal.textContent = `${n} ${n < 5 ? 'узла' : 'узлов'}`;
        wVal.textContent = `${w} ${w === 1 ? 'узел' : w < 5 ? 'узла' : 'узлов'}`;
        rVal.textContent = `${r} ${r === 1 ? 'узел' : r < 5 ? 'узла' : 'узлов'}`;

        const overlap = r + w > n;
        const writeFaultTol = n - w;
        const readFaultTol = n - r;

        let effectiveOverlap = overlap && !sloppy;
        if (effectiveOverlap) {
          badge.className = 'badge badge-emerald';
          badge.textContent = `R + W = ${r + w} > ${n} (Пересечение)`;
        } else if (overlap && sloppy) {
          badge.className = 'badge badge-accent';
          badge.textContent = 'Sloppy Quorum: пересечение НЕ гарантировано';
        } else {
          badge.className = 'badge badge-rose';
          badge.textContent = `R + W = ${r + w} ≤ ${n} (Stale reads)`;
        }

        const writeSpeed = w === 1 ? 'Очень быстро (1-й ответ)' : w === n ? 'Медленно (ждём самый медленный узел)' : `Средне (${w}-й из ${n})`;
        const readSpeed = r === 1 ? 'Очень быстро (1-й ответ)' : r === n ? 'Медленно (ждём все узлы)' : `Средне (${r}-й из ${n})`;

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Запас на отказы (Запись)</div>
            <div class="metric-value">${sloppy ? 'Выше (Hinted)' : `${writeFaultTol} узл.`}</div>
            <div class="metric-hint">${writeSpeed}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Запас на отказы (Чтение)</div>
            <div class="metric-value">${readFaultTol} узл.</div>
            <div class="metric-hint">${readSpeed}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Пересечение кворумов</div>
            <div class="metric-value">${effectiveOverlap ? 'Да' : 'Нет'}</div>
            <div class="metric-hint">R + W = ${r + w} при N = ${n}</div>
          </div>
        `;

        if (sloppy) {
          verdictEl.innerHTML = `<strong>Режим Sloppy Quorum включён:</strong> даже при R + W = ${r + w} запись может попасть на временные соседние узлы вне домашнего списка. Доступность записи максимальна (как требовала корзина Amazon), но чтение с домашних узлов способно вернуть старую версию до завершения hinted handoff.`;
        } else if (overlap) {
          const overlapNodes = r + w - n;
          verdictEl.innerHTML = `<strong>Строгий пересекающийся кворум (${r} + ${w} &gt; ${n}):</strong> чтение пересекается с последней успешной записью минимум в ${overlapNodes} ${overlapNodes === 1 ? 'узле' : 'узлах'}. Важная оговорка из реальной жизни: даже это не даёт полной линеаризуемости при одновременных записях, падении узла до завершения записи и расхождении часов.`;
        } else {
          verdictEl.innerHTML = `<strong>Непересекающийся кворум (${r} + ${w} ≤ ${n}):</strong> клиент легко прочитает устаревшие данные (stale read), потому что чтение может опросить узлы, до которых свежая запись ещё не долетела. Такой режим берут ради минимальной задержки и высокой доступности (например, счётчики или кэши).`;
        }
      }

      presetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const [n, w, r] = btn.dataset.preset.split('-').map(Number);
          nInput.value = String(n);
          syncBounds();
          wInput.value = String(w);
          rInput.value = String(r);
          presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderQuorum();
        });
      });

      [nInput, wInput, rInput].forEach((el) =>
        el.addEventListener('input', () => {
          presetBtns.forEach((b) => b.classList.remove('active'));
          renderQuorum();
        })
      );
      sloppyInput.addEventListener('change', renderQuorum);
      renderQuorum();
    }

    /* 2. Shopping Cart Partition & Vector Clock Simulator */
    const cartWidget = rootEl.querySelector('#cartSimWidget');
    if (cartWidget) {
      const steps = [
        {
          badge: 'Шаг 1 / 4 · Сеть здорова',
          dcA: { items: '["Книга", "Кабель"]', vc: '[A:1, B:0]', status: 'Синхронизировано' },
          dcB: { items: '["Книга", "Кабель"]', vc: '[A:1, B:0]', status: 'Синхронизировано' },
          client: { items: 'Видит 2 товара', vc: 'Контекст [A:1, B:0]', status: 'Всё согласовано' },
          title: 'Исходное состояние перед аварией',
          text: 'Покупатель положил в корзину «Книгу» и «Кабель». Запись принял узел A и присвоил версии векторные часы [A:1, B:0]. Копия благополучно доехала до узла B в соседнем дата-центре.'
        },
        {
          badge: 'Шаг 2 / 4 · Разрыв связи',
          dcA: { items: '["Книга", "Кабель"]', vc: '[A:1, B:0]', status: 'Не видит DC-B' },
          dcB: { items: '["Книга", "Кабель"]', vc: '[A:1, B:0]', status: 'Не видит DC-A' },
          client: { items: 'Запросы идут в оба ДЦ', vc: 'Режим AP активен', status: 'Запись не блокируется' },
          title: 'Между дата-центрами пропала связь (Partition)',
          text: 'В классической CP-базе одна из сторон сейчас остановила бы запись. Но Dynamo выбирает доступность (AP): оба узла продолжают принимать изменения корзины независимо друг от друга.'
        },
        {
          badge: 'Шаг 3 / 4 · Конфликт версий',
          dcA: { items: '["Книга", "Мышь"]', vc: '[A:2, B:0]', status: 'Удалили Кабель, добавили Мышь' },
          dcB: { items: '["Книга", "Кабель", "Коврик"]', vc: '[A:1, B:1]', status: 'Добавили Коврик' },
          client: { items: 'Две несвязанные ветки', vc: '[A:2, B:0] ∥ [A:1, B:1]', status: 'Конфликт (Siblings)' },
          title: 'Параллельные правки породили братьев-близнецов (Siblings)',
          text: 'С ноутбука покупатель удалил «Кабель» и добавил «Мышь» (запись ушла в DC-A → [A:2, B:0]). С телефона он добавил «Коврик» (запись попала в DC-B → [A:1, B:1]). По векторным часам ни одна версия не новее другой: A больше у первой, B больше у второй.'
        },
        {
          badge: 'Шаг 4 / 4 · Склейка (Union)',
          dcA: { items: '["Книга", "Кабель", "Мышь", "Коврик"]', vc: '[A:3, B:1]', status: 'Объединено клиентом' },
          dcB: { items: '["Книга", "Кабель", "Мышь", "Коврик"]', vc: '[A:3, B:1]', status: 'Реплицировано' },
          client: { items: '«Кабель» воскрес!', vc: 'Правило merge = Union', status: 'Побочный эффект AP' },
          title: 'Сеть восстановилась: Dynamo отдаёт обе версии приложению на склейку',
          text: 'Dynamo не гадает, какую версию выбросить — при следующем чтении она возвращает клиенту обе ветки. Приложение корзины Amazon склеивает их простым объединением множеств (чтобы не потерять добавленный товар). Итог: «Мышь» и «Коврик» на месте, но удалённый «Кабель» внезапно вернулся в корзину. Чтобы избежать этого, позже придумали tombstones и CRDT.'
        }
      ];

      const stepBtns = cartWidget.querySelectorAll('.tab-btn');
      const stepBadge = cartWidget.querySelector('#cartStepBadge');
      const replicasEl = cartWidget.querySelector('#cartReplicasView');
      const explainEl = cartWidget.querySelector('#cartStepExplain');

      function renderStep(idx) {
        const s = steps[idx];
        if (!s) return;
        stepBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.step) === idx));
        stepBadge.textContent = s.badge;
        replicasEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Реплика DC-A · ${s.dcA.vc}</div>
            <div class="metric-value" style="font-size: 14px;">${s.dcA.items}</div>
            <div class="metric-hint">${s.dcA.status}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Реплика DC-B · ${s.dcB.vc}</div>
            <div class="metric-value" style="font-size: 14px;">${s.dcB.items}</div>
            <div class="metric-hint">${s.dcB.status}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Итог для покупателя</div>
            <div class="metric-value" style="font-size: 14px;">${s.client.items}</div>
            <div class="metric-hint">${s.client.status}</div>
          </div>
        `;
        explainEl.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${s.title}</div>
          </div>
          <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${s.text}</p>
        `;
      }

      stepBtns.forEach((b) => b.addEventListener('click', () => renderStep(Number(b.dataset.step))));
      renderStep(0);
    }

    /* 3. Quiz (answers balanced: [1, 2, 0, 3, 2, 1] -> 0:1, 1:2, 2:2, 3:1 — let's do [1, 3, 0, 2, 0, 3] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Какое конкретное бизнес-требование Amazon в 2004–2007 годах заставило создать Dynamo вместо использования классических кластеров Oracle?',
        options: [
          'Потребность запускать сложные аналитические JOIN-запросы по 20 таблицам',
          'Требование, чтобы корзина покупок принимала записи всегда — даже при разрыве связи между дата-центрами и отказе узлов',
          'Запрет на хранение данных на жёстких дисках в пользу оперативной памяти',
          'Необходимость хранить видеофайлы размером больше 10 гигабайт'
        ],
        answer: 1,
        explanation: 'Каждая минута недоступности кнопки «Добавить в корзину» стоила миллионы. Amazon сознательно пожертвовала строгой согласованностью ради бесперебойной записи (AP).'
      },
      {
        q: '2. Почему популярная формулировка теоремы CAP «выберите любые два свойства из C, A и P» вводит инженеров в заблуждение?',
        options: [
          'Потому что все три свойства недостижимы даже на одном сервере',
          'Потому что теорему CAP опровергли после появления SSD',
          'Потому что доступность (A) никогда не нужна в веб-приложениях',
          'Потому что сетевые разрывы (P) в распределённой системе неизбежны; реальный выбор стоит между C и A именно в момент разрыва сети'
        ],
        answer: 3,
        explanation: 'Отказаться от P и построить «чистую CA-систему» поверх реальной сети невозможно: рано или поздно кабель или свич откажет, и системе придётся выбрать между отказом в обслуживании (CP) и риском устаревших данных (AP).'
      },
      {
        q: '3. Что гарантирует неравенство кворумов R + W > N в строгой (не sloppy) схеме Dynamo?',
        options: [
          'Что множество узлов, опрошенных при чтении, пересечётся хотя бы в одном узле с множеством, подтвердившим последнюю запись',
          'Что ни один узел в кластере никогда не выйдет из строя',
          'Что все записи будут мгновенно сжиматься на диске в 10 раз',
          'Что в системе автоматически появятся ACID-транзакции между разными ключами'
        ],
        answer: 0,
        explanation: 'Принцип Дирихле: если из N узлов вы записали на W и читаете с R, при R + W > N минимум один узел окажется в обоих наборах.'
      },
      {
        q: '4. Зачем в оригинальной Dynamo добавили механизм Sloppy Quorum и Hinted Handoff?',
        options: [
          'Чтобы ускорить выполнение SQL-запросов с GROUP BY',
          'Чтобы шифровать трафик между дата-центрами без TLS',
          'Чтобы принимать запись на временный здоровый соседний узел, даже если нужные домашние реплики недоступны, а потом тихо вернуть данные хозяину',
          'Чтобы полностью отключить репликацию данных ради экономии места'
        ],
        answer: 2,
        explanation: 'Sloppy Quorum спасает доступность записи при падении нескольких узлов подряд, но временно ломает гарантию пересечения кворумов до возврата подсказок (hints).'
      },
      {
        q: '5. Почему при слиянии двух параллельных веток корзины Amazon в статье Dynamo мог «воскреснуть» ранее удалённый товар?',
        options: [
          'Потому что приложение склеивало конкурирующие версии простым объединением (Union), чтобы не потерять добавленные товары; удаление в одной ветке проигрывало наличию в другой',
          'Потому что серверы Amazon забывали вызывать fsync на жёстком диске',
          'Потому что векторные часы не поддерживали больше двух товаров в списке',
          'Потому что браузер кэшировал старый HTML-код корзины'
        ],
        answer: 0,
        explanation: 'Простое объединение множеств без маркеров удаления (tombstones) или CRDT гарантирует сохранность добавлений, но способно вернуть элемент, удалённый в другой ветке разрыва.'
      },
      {
        q: '6. В чём скрытая опасность стратегии разрешения конфликтов Last Write Wins (LWW), которую часто используют в Apache Cassandra?',
        options: [
          'Она замедляет чтение в сто раз по сравнению с векторными часами',
          'Она требует ручного подтверждения каждого конфликта администратором',
          'Она работает только на одном физическом сервере без сети',
          'Из-за рассинхронизации системных часов (NTP skew) между серверами более старая запись с «спешащей» машины может молча перезаписать более новую'
        ],
        answer: 3,
        explanation: 'Физические часы на серверах не бывают абсолютно синхронны. Опора только на локальный timestamp при параллельных записях в один ключ приводит к тихой потере данных.'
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
