window.ITH_LESSONS['29-newsql-and-spanner'] = {
  lead: 'После пяти лет бунта NoSQL инженеры Google и крупных веб-компаний пришли к неожиданному выводу: проще поставить атомные часы в каждый дата-центр, чем заставлять тысячи программистов жить без SQL и транзакций. Так появился Google Spanner и класс NewSQL.',
  html: `
    <section class="lesson-section">
      <h2 id="nosql-hangover">Стена 2010–2012 годов: похмелье после NoSQL</h2>
      <p>К 2011 году эйфория от отказа от SQL начала спадать. В самой Google рекламная платформа AdWords (приносившая компании десятки миллиардов долларов) жила на ручной связке из сотен шардов MySQL, а часть сервисов — на Bigtable и Megastore.</p>
      <p>Оказалось, что у отказа от транзакций есть скрытый налог, который растёт с каждым годом жизни продукта:</p>
      <ul>
        <li><strong>Сложность переехала в прикладной код.</strong> Когда база не гарантирует атомарность обновления двух записей (списать деньги с бюджета кампании и зачислить показ), программисты начинают писать хрупкие компенсации, ручные блокировки и ночные скрипты сверки расхождений.</li>
        <li><strong>Боль перешардирования.</strong> На ручных шардах MySQL добавление новых серверов и перенос клиентов между шардами превращалось в многомесячную операцию с риском простоя.</li>
        <li><strong>Аномалии чтения в распределённом кластере.</strong> В обычной системе с часами NTP невозможно на двух разных континентах честно определить, какая транзакция завершилась раньше: часы серверов легко расходятся на 50–250 мс.</li>
      </ul>
      <p>В 2012 году авторы статьи о Spanner (Джеймс Корбетт, Джефф Дин, Уилсон Се и коллеги) сформулировали тезис, ставший крылатым: <em>«Мы считаем, что лучше разбираться с производительностью из-за чрезмерного использования транзакций, чем писать программы в обход их отсутствия»</em>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="spanner-truetime">Прорыв Google Spanner (2012): Multi-Paxos + 2PC + атомные часы</h2>
      <p>На первый взгляд задача выглядела невозможной: сохранить знакомый <strong>SQL и строгие ACID-транзакции</strong> (причём самого строгого уровня — <strong>External Consistency</strong>, то есть линеаризуемость + сериализуемость), одновременно горизонтально шардируя петабайты по дата-центрам на разных континентах.</p>
      <p>Spanner собрал воедино три инженерных слоя:</p>
      <ol>
        <li><strong>Multi-Paxos на каждый шард (split).</strong> Данные автоматически режутся на тысячи мелких диапазонов. Каждый диапазон живёт в своей независимой Paxos-группе (например, 3 или 5 реплик в разных дата-центрах). Падение одного ДЦ переживается автоматически.</li>
        <li><strong>Двухфазный коммит (2PC) поверх Paxos.</strong> Обычно классический 2PC ругают за блокировку при падении координатора. В Spanner координатор 2PC — не один хрупкий сервер, а целая отказоустойчивая Paxos-группа, поэтому 2PC перестаёт бояться падения отдельных машин.</li>
        <li><strong>TrueTime API и «ожидание коммита» (Commit Wait).</strong> Главная находка Spanner. Вместо того чтобы притворяться, будто системные часы точны, Google поставила в каждый свой дата-центр GPS-приёмники и рубидиевые атомные часы (два разных вида сбоев: GPS глушится антенной, атомные часы медленно дрейфуют). API <code>TT.now()</code> возвращает не одно число, а <strong>интервал <code>[earliest, latest]</code></strong>, в котором гарантированно лежит истинное астрономическое время. Половина ширины интервала (погрешность <code>ε</code>) в Google держится в пределах 1–7 мс.</li>
      </ol>

      <div class="callout callout-note">
        <div class="callout-title">Гениальный трюк Commit Wait (2ε)</div>
        <p>Как Spanner гарантирует, что транзакция T2, начавшаяся после завершения T1 на другом краю Земли, получит строго большую метку времени <code>s2 &gt; s1</code>? Перед тем как отдать клиенту ответ «COMMIT OK», лидер T1 просто <strong>ждёт <code>2ε</code> миллисекунд</strong> (пока гарантированно не пройдёт верхняя граница интервала погрешности часов). Физическая пауза длиной 5–10 мс заменяет глобальную координацию по всей планете и позволяет выполнять <strong>быстрые чтения снимков без блокировок</strong> прямо на ближайшей реплике!</p>
      </div>

      <div class="widget-card" id="spannerCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор задержки Spanner TrueTime и гео-консенсуса</div>
            <div class="widget-subtitle">Подкрутите точность часов (ε) и расстояние до кворума — увидите цену глобального ACID</div>
          </div>
          <span class="badge badge-cobalt" id="spannerLatBadge">Глобальный SQL</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="clockPresetBar">
            <button type="button" class="tab-btn active" data-eps="4" data-rtt="25">Google Spanner (GPS + атомные, ε=4 мс)</button>
            <button type="button" class="tab-btn" data-eps="10" data-rtt="35">Облако (AWS Time Sync, ε=10 мс)</button>
            <button type="button" class="tab-btn" data-eps="80" data-rtt="40">Обычный NTP (ε=80 мс)</button>
            <button type="button" class="tab-btn" data-eps="4" data-rtt="110">Трансатлантический кворум (110 мс)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="epsRange">Погрешность часов (ε)</label>
                <span class="calc-field-val" id="epsVal">4 мс</span>
              </div>
              <input type="range" id="epsRange" min="1" max="120" step="1" value="4" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="quorumRttRange">Сетевой RTT до кворума реплик</label>
                <span class="calc-field-val" id="quorumRttVal">25 мс</span>
              </div>
              <input type="range" id="quorumRttRange" min="2" max="160" step="2" value="25" />
            </div>
            <div class="calc-field" style="grid-column: 1 / -1;">
              <label style="display: flex; align-items: center; gap: 8px; font-size: 13.5px; cursor: pointer;">
                <input type="checkbox" id="twoPcToggle" />
                <span>Транзакция затрагивает несколько шардов (добавить 2PC поверх Paxos/Raft)</span>
              </label>
            </div>
          </div>

          <div class="calc-metrics" id="spannerMetrics"></div>
          <div class="calc-verdict" id="spannerVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="open-newsql">Открытая волна NewSQL: CockroachDB, TiDB и YugabyteDB</h2>
      <p>Как и с тремя статьями Google 2003–2006 годов, публикация статьи о Spanner вызвала волну открытых реализаций. В 2014–2017 годах бывшие инженеры Google (Спенсер Кимболл, Питер Маттис, Бен Дарнелл) создали <strong>CockroachDB</strong>, в Китае выросла <strong>TiDB</strong> (PingCAP), а бывшие создатели Facebook Cassandra/HBase запустили <strong>YugabyteDB</strong>.</p>
      <p>Все они устроены по единому архитектурному каркасу (часто называемому Distributed SQL):</p>
      <ul>
        <li><strong>Снизу:</strong> движок хранения на базе LSM-дерева (RocksDB или Pebble).</li>
        <li><strong>В середине:</strong> тысячи независимых групп <strong>Multi-Raft</strong>, автоматически переносящих шарды при добавлении и падении серверов.</li>
        <li><strong>Сверху:</strong> привычный SQL-слой, совместимый по протоколу с PostgreSQL (CockroachDB, YugabyteDB) или MySQL (TiDB).</li>
      </ul>
      <p>Поскольку у обычных компаний нет атомных часов в стойках, открытые системы заменили TrueTime на <strong>Hybrid Logical Clocks (HLC)</strong> — гибрид обычного физического времени и логических счётчиков. Если при чтении попадается запись внутри окна неопределённости часов (например, до 250–500 мс), транзакция честно перезапускается (<em>read restart</em>), сохраняя строгую сериализуемость, но без гарантии строгого «реального» порядка для несвязанных транзакций на разных континентах (в отличие от Spanner).</p>
    </section>

    <section class="lesson-section">
      <h2 id="why-postgres-survived">Почему NewSQL не убил обычный PostgreSQL: итог войн БД</h2>
      <p>Казалось бы, идеальная база найдена: и SQL, и ACID, и горизонтальное масштабирование, и переживание падения целого дата-центра. Но к середине 2020-х обычный одноузловой PostgreSQL не только не вымер, а стал ещё популярнее. Причин три:</p>
      <ol>
        <li><strong>Физика скорости света.</strong> Локальный коммит на мощном сервере PostgreSQL занимает 0.5–2 мс. Распределённый коммит через Raft и 2PC между регионами — 30–120 мс. Для большинства приложений разница в 30–50 раз ощущается мгновенно.</li>
        <li><strong>Современное «железо на один узел» стало гигантским.</strong> Один сервер 2025 года вмещает 128–192 ядра CPU, 1–2 ТБ RAM и NVMe-диски на миллионы IOPS. В 2007 году для такой нагрузки требовался кластер из 40 машин, а сегодня 95% компаний спокойно живут на одном мощном PostgreSQL + паре реплик чтения.</li>
        <li><strong>Цена сложности.</strong> Распределённые JOIN между шардами, конфликты сериализуемых транзакций (retry loops в коде приложения) и отладка Multi-Raft требуют гораздо более высокой квалификации, чем классический SQL.</li>
      </ol>

      <div class="widget-card" id="era5MapWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Итог Эпохи 5: карта пяти классов баз данных без фанатизма</div>
            <div class="widget-subtitle">Сравните, какую стену пробил каждый класс и где он выигрывает в 2020-х</div>
          </div>
          <span class="badge badge-emerald">Полиглот-выбор</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-db="pg">Классический SQL</button>
            <button type="button" class="tab-btn" data-db="doc">Документные (MongoDB)</button>
            <button type="button" class="tab-btn" data-db="ap">AP / Wide-Column</button>
            <button type="button" class="tab-btn" data-db="lsm">LSM Embedded (RocksDB)</button>
            <button type="button" class="tab-btn" data-db="newsql">NewSQL (Spanner / CRDB)</button>
          </div>
          <div class="diagram-inspector" id="era5MapInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Проверьте, как в Spanner связаны атомные часы, 2PC, Paxos и почему NewSQL остаётся нишевым инструментом для глобального масштаба.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 29</div>
            <div class="widget-subtitle">6 вопросов про TrueTime, Commit Wait и компромиссы NewSQL</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Итог Эпохи 5 и переход к Эпохе 6: облака и контейнеры</h2>
      <p>Эпоха бунта NoSQL (2003–2015) завершилась не победой одной базы, а трезвым синтезом. SQL-движки забрали у NoSQL поддержку JSONB и онлайн-миграции; NoSQL-базы забрали у SQL транзакции, строгую валидацию схем и Raft; а NewSQL соединил оба мира для задач планетарного масштаба.</p>
      <p>Но все эти распределённые кластеры — Hadoop, Cassandra, Kafka, MongoDB, CockroachDB — упёрлись в новую стену: <strong>инфраструктуру</strong>. Покупать серверы за полгода вперёд, ставить их руками в стойки и бороться с конфликтами библиотек на сотнях машин стало невозможно. В следующей эпохе разберём, как виртуализация, AWS, Docker и Kubernetes превратили дата-центр в вызов HTTP API.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на вопрос технического директора: <em>«У нас финтех-стартап на 200 000 пользователей в одной стране, база весит 400 ГБ. Разработчик предлагает сразу переехать с PostgreSQL на CockroachDB, чтобы «быть готовыми к глобальному масштабу». Какие три аргумента против вы приведёте?»</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>James C. Corbett et al. — «Spanner: Google’s Globally-Distributed Database» (OSDI, 2012)</strong> — оригинальная статья про TrueTime, commit wait и глобальный ACID.</li>
        <li><strong>Eric Brewer — «Spanner, TrueTime and the CAP Theorem» (Google Research, 2017)</strong> — объяснение автора теоремы CAP, почему Spanner формально остаётся CP, но на практике даёт 99.999% доступности.</li>
        <li><strong>Rebecca Taft et al. — «CockroachDB: The Resilient Geo-Distributed SQL Database» (SIGMOD, 2020)</strong> — как идеи Spanner реализовали в открытом коде без атомных часов.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Spanner TrueTime & Geo-Consensus Latency Calculator */
    const spWidget = rootEl.querySelector('#spannerCalcWidget');
    if (spWidget) {
      const epsInput = spWidget.querySelector('#epsRange');
      const rttInput = spWidget.querySelector('#quorumRttRange');
      const twoPcInput = spWidget.querySelector('#twoPcToggle');
      const presetBtns = spWidget.querySelectorAll('#clockPresetBar .tab-btn');

      const epsVal = spWidget.querySelector('#epsVal');
      const rttVal = spWidget.querySelector('#quorumRttVal');
      const badgeEl = spWidget.querySelector('#spannerLatBadge');
      const metricsEl = spWidget.querySelector('#spannerMetrics');
      const verdictEl = spWidget.querySelector('#spannerVerdict');

      function renderSpanner() {
        const eps = Number(epsInput.value);
        const rtt = Number(rttInput.value);
        const multiShard = twoPcInput.checked;

        epsVal.textContent = `${eps} мс`;
        rttVal.textContent = `${rtt} мс`;

        const commitWaitMs = eps * 2;
        const consensusMs = multiShard ? rtt * 2 + 4 : rtt + 2; // 2PC adds prepare+commit rounds across Paxos groups
        const totalWriteMs = consensusMs + commitWaitMs;
        const localPgMs = 1.5;
        const slowdown = Math.round(totalWriteMs / localPgMs);

        if (totalWriteMs <= 45) {
          badgeEl.className = 'badge badge-emerald';
          badgeEl.textContent = `~${totalWriteMs} мс · Быстрый гео-ACID`;
        } else if (totalWriteMs <= 120) {
          badgeEl.className = 'badge badge-accent';
          badgeEl.textContent = `~${totalWriteMs} мс · Заметная цена кворума`;
        } else {
          badgeEl.className = 'badge badge-rose';
          badgeEl.textContent = `~${totalWriteMs} мс · Высокая задержка записи`;
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Пауза Commit Wait (2ε)</div>
            <div class="metric-value">${commitWaitMs} мс</div>
            <div class="metric-hint">ожидание точности часов</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Итоговая запись (COMMIT)</div>
            <div class="metric-value">${totalWriteMs} мс</div>
            <div class="metric-hint">${multiShard ? 'Multi-Paxos + 2PC + 2ε' : '1 Paxos-группа + 2ε'}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Против локального Postgres</div>
            <div class="metric-value">~${slowdown}×</div>
            <div class="metric-hint">локальный WAL ~1.5 мс</div>
          </div>
        `;

        let note = '';
        if (eps >= 50) {
          note = `<strong>Почему без атомных часов Commit Wait не работает:</strong> при погрешности обычного NTP (ε = ${eps} мс) базе пришлось бы просто спать <strong>${commitWaitMs} мс</strong> на каждый коммит! Именно поэтому Google купила GPS + атомные часы (ε ≈ 4 мс), а CockroachDB отказалась от жёсткого commit-wait в пользу HLC и редких перезапусков чтения.`;
        } else if (multiShard) {
          note = `<strong>Кросс-шардовая транзакция (2PC + Paxos):</strong> сеть до кворума (${rtt} мс) проходится дважды (Prepare + Commit), плюс ${commitWaitMs} мс commit-wait — итого ${totalWriteMs} мс. Зато вы получаете строгий глобальный ACID, а локальные snapshot-чтения остаются быстрыми (~1–3 мс) без блокировок.`;
        } else {
          note = `<strong>Одношардовая запись (~${totalWriteMs} мс):</strong> пауза Commit Wait (${commitWaitMs} мс) легко теряется на фоне сетевого круга до кворума (${rtt} мс). Это в ~${slowdown} раз медленнее одного локального сервера PostgreSQL, но переживает смерть целого дата-центра без потери ни одной транзакции.`;
        }
        verdictEl.innerHTML = note;
      }

      presetBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          epsInput.value = btn.dataset.eps;
          rttInput.value = btn.dataset.rtt;
          presetBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderSpanner();
        });
      });

      [epsInput, rttInput].forEach((el) =>
        el.addEventListener('input', () => {
          presetBtns.forEach((b) => b.classList.remove('active'));
          renderSpanner();
        })
      );
      twoPcInput.addEventListener('change', renderSpanner);
      renderSpanner();
    }

    /* 2. Era 5 Grand Map Inspector */
    const mapWidget = rootEl.querySelector('#era5MapWidget');
    if (mapWidget) {
      const dbs = {
        pg: {
          title: 'Классический SQL (PostgreSQL, MySQL InnoDB)',
          badge: 'Выбор по умолчанию для 90% систем',
          solved: 'Строгий ACID, богатые запросы и JOIN, минимальная задержка на одном узле (0.5–2 мс), плюс современный JSONB и онлайн-миграции.',
          limit: 'Горизонтальное масштабирование записи ограничено одним primary-узлом (дальше нужен ручной шардинг или Citus) и сложнее пережить потерю целого региона с нулевым RPO.'
        },
        doc: {
          title: 'Документные БД (MongoDB WiredTiger)',
          badge: 'Агрегаты JSON + встроенный шардинг',
          solved: 'Естественное хранение разнородных вложенных документов (каталоги, CMS, профили), быстрая итерация схемы и встроенный горизонтальный шардинг.',
          limit: 'Неудобна для густых связей many-to-many и сложных перекрёстных аналитических отчётов; схема требует дисциплины ($jsonSchema) в коде.'
        },
        ap: {
          title: 'Leaderless AP / Wide-Column (Cassandra, ScyllaDB)',
          badge: 'Непрерывная запись на петабайтах',
          solved: 'Нет единой точки отказа, линейный рост пропускной способности записи в нескольких дата-центрах одновременно (телеметрия, история чатов, IoT).',
          limit: 'Нет полноценных JOIN и кросс-партиционных транзакций; модель запросов жёстко привязана к ключам партиций, риск конфликтов LWW.'
        },
        lsm: {
          title: 'Встраиваемые LSM-движки (RocksDB, Pebble)',
          badge: 'Строительный блок других баз',
          solved: 'Превращают случайные мелкие вставки в последовательный поток на диск, дают сильное сжатие и высокую плотность записи на SSD.',
          limit: 'Не самостоятельный кластер: требуют настройки compaction, кэшей и Bloom-фильтров; сами по себе не дают SQL и сетевой репликации.'
        },
        newsql: {
          title: 'Distributed SQL / NewSQL (Spanner, CockroachDB, TiDB, YugabyteDB)',
          badge: 'Глобальный ACID + авто-шардинг',
          solved: 'Соединяют привычный SQL и ACID-транзакции с автоматическим шардингом и переживанием падения целых дата-центров без потери данных.',
          limit: 'Заметно выше задержка записи из-за сетевого Raft/Paxos кворума, сложнее эксплуатация и настройка распределённых планов запросов — избыточны, пока хватает одного Postgres.'
        }
      };

      const btns = mapWidget.querySelectorAll('.tab-btn');
      const inspector = mapWidget.querySelector('#era5MapInspector');

      function renderDb(key) {
        const d = dbs[key];
        if (!d) return;
        btns.forEach((b) => b.classList.toggle('active', b.dataset.db === key));
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${d.title}</div>
            <span class="badge badge-cobalt">${d.badge}</span>
          </div>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Где выигрывает</div>
              <div>${d.solved}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Чем платит / когда не брать</div>
              <div>${d.limit}</div>
            </div>
          </div>
        `;
      }

      btns.forEach((b) => b.addEventListener('click', () => renderDb(b.dataset.db)));
      renderDb('pg');
    }

    /* 3. Quiz (balanced answers: [2, 0, 3, 1, 2, 0] -> 0:2, 1:1, 2:2, 3:1) */
    const quizData = [
      {
        q: '1. Какая главная практическая проблема заставила Google разработать Spanner (2012), хотя у компании уже были Bigtable и шардированный MySQL?',
        options: [
          'Bigtable не умела хранить текстовые строки',
          'В Google запретили использовать язык C++',
          'Прикладные разработчики устали вручную эмулировать отсутствующие транзакции поверх NoSQL и мучительно перешардировать MySQL',
          'Жесткие диски перестали поддерживать файловую систему GFS'
        ],
        answer: 2,
        explanation: 'Отсутствие ACID-транзакций и автоматического перешардирования переносило огромную сложность и риск багов в код тысяч прикладных инженеров.'
      },
      {
        q: '2. Зачем в API Google TrueTime возвращается не одна метка времени, а интервал [earliest, latest], и зачем нужны одновременно GPS и атомные часы?',
        options: [
          'Чтобы честно задать гарантированную верхнюю границу погрешности часов (ε ~ 1–7 мс) и защититься от независимых сбоев (сбой GPS-антенны страхуется атомными часами)',
          'Чтобы шифровать пароли пользователей случайным шумом со спутников',
          'Чтобы ускорить передачу сетевых пакетов быстрее скорости света',
          'Потому что операционная система Linux не поддерживает обычную функцию времени'
        ],
        answer: 0,
        explanation: 'GPS и рубидиевые часы имеют непересекающиеся причины отказов. Вместе они держат окно неопределённости ε в пределах нескольких миллисекунд по всей планете.'
      },
      {
        q: '3. Как работает приём Commit Wait (ожидание 2ε) в Google Spanner?',
        options: [
          'База ждёт 2 секунды после каждого SELECT-запроса',
          'База останавливает все серверы планеты на время резервного копирования',
          'База не записывает транзакцию на диск, пока клиент не подтвердит её по телефону',
          'Перед подтверждением коммита клиенту лидер ждёт 2ε (удвоенную погрешность часов), гарантируя, что любая более поздняя транзакция в мире получит строго большую метку времени'
        ],
        answer: 3,
        explanation: 'Короткая физическая пауза 2ε превращает локальную точность часов в глобальный причинный порядок (External Consistency) и открывает быстрые локальные snapshot-чтения.'
      },
      {
        q: '4. Как открытые NewSQL-базы (CockroachDB, TiDB, YugabyteDB) обходятся без дорогих атомных часов в каждом сервере?',
        options: [
          'Они полностью отказались от транзакций и работают как Memcached',
          'Они опираются на гибридные логические часы (HLC) и при попадании чтения в окно неопределённости перезапускают транзакцию (read restart)',
          'Они разрешают подключать к кластеру максимум один сервер',
          'Они покупают доступ к закрытым спутникам Google'
        ],
        answer: 1,
        explanation: 'HLC + перезапуски при неопределённости дают строгую сериализуемость на обычном облачном железе без физического commit-wait с атомными часами.'
      },
      {
        q: '5. Почему в Spanner двухфазный коммит (2PC) между шардами не страдает от классической проблемы зависания при падении одного сервера-координатора?',
        options: [
          'Потому что Spanner вообще не использует 2PC',
          'Потому что серверы Google никогда не выходят из строя',
          'Потому что роль координатора и участников 2PC исполняют не одиночные машины, а отказоустойчивые Paxos-группы',
          'Потому что все данные Spanner помещаются в оперативную память одного узла'
        ],
        answer: 2,
        explanation: 'Если физическая машина-лидер координатора упадёт, Paxos-группа выберет нового лидера с тем же состоянием 2PC и доведёт транзакцию до конца.'
      },
      {
        q: '6. Почему появление Spanner и CockroachDB не сделало обычный PostgreSQL устаревшим для большинства проектов?',
        options: [
          'Один современный сервер PostgreSQL легко тянет огромные нагрузки с задержкой записи ~1 мс, тогда как распределённый консенсус NewSQL добавляет сетевую задержку кворума и сложность эксплуатации',
          'Потому что NewSQL-базы не поддерживают язык SQL',
          'Потому что PostgreSQL умеет работать без дисков и памяти',
          'Потому что NewSQL работает только в браузере'
        ],
        answer: 0,
        explanation: 'Распределённый SQL решает задачу глобальной отказоустойчивости и горизонтального шардинга, но платит за это задержкой консенсуса и усложнением системы. Без реальной нужды эта плата лишняя.'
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
