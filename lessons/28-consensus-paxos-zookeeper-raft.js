window.ITH_LESSONS['28-consensus-paxos-zookeeper-raft'] = {
  lead: 'Если сеть между двумя серверами порвалась, каждый узел видит одно и то же: сосед молчит. Когда оба решают «теперь главный я», рождается split-brain — самая опасная авария распределённых систем. Путь от загадочного Paxos к понятному Raft занял 25 лет.',
  html: `
    <section class="lesson-section">
      <h2 id="split-brain-wall">Стена распределённых кластеров: проклятие split-brain</h2>
      <p>Представьте простую схему высокой доступности из 2000-х: два сервера базы данных — <strong>Primary</strong> и <strong>Standby</strong>. Раз в секунду они обмениваются пульсом (heartbeat). Если Primary не отвечает 10 секунд, Standby объявляет себя новым лидером и начинает принимать заказы.</p>
      <p>Звучит надёжно, пока не случается обыденная сетевая авария: кабель между стойками перебили или на Primary произошла 12-секундная пауза сборщика мусора JVM. Со стороны Standby картина неотличима от смерти соседа — он повышает себя до Primary. Но старый Primary на самом деле жив и продолжает принимать платежи от другой части серверов приложений!</p>
      <p>Кластер расщепился на две головы — случился <strong>split-brain</strong>. Обе базы генерируют конфликтующие ID, списывают деньги с одних и тех же счетов и перезаписывают разные версии данных. Когда сеть починят, автоматически склеить две разошедшиеся базы уже невозможно: инженеров ждут сутки ручного разбора потерь.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Теорема FLP (1985): почему «простой таймаут» не сработает никогда</div>
        <p>Майкл Фишер, Нэнси Линч и Майкл Патерсон доказали фундаментальный результат (<strong>FLP Impossibility</strong>): в асинхронной сети (где пакет может идти сколь угодно долго) невозможно отличить мёртвый узел от очень медленного. Значит, никакой детерминированный алгоритм не гарантирует одновременно и безопасность, и завершение при отказе даже одного узла. Единственный практический выход — опираться на <strong>строгое большинство голосов (кворум <code>⌊N/2⌋ + 1</code>)</strong> и жертвовать доступностью меньшинства, чтобы никогда не допустить двух лидеров.</p>
      </div>

      <div class="widget-card" id="splitBrainWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор разрыва сети и кворумов (Split-Brain Lab)</div>
            <div class="widget-subtitle">Выберите размер кластера и сценарий сетевого разрыва — проверьте, почему нужны нечётные кластеры (3 или 5)</div>
          </div>
          <span class="badge badge-emerald" id="sbStatusBadge">Кворум собран</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="sbSizeTabs">
            <button type="button" class="tab-btn" data-size="2">2 узла (опасно!)</button>
            <button type="button" class="tab-btn active" data-size="3">3 узла (стандарт)</button>
            <button type="button" class="tab-btn" data-size="4">4 узла (ловушка чётности)</button>
            <button type="button" class="tab-btn" data-size="5">5 узлов (высокий запас)</button>
          </div>

          <div class="tabs-bar" id="sbSplitTabs" style="margin-bottom: 14px;"></div>

          <div class="calc-metrics" id="sbMetrics"></div>
          <div class="calc-verdict" id="sbVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="paxos-mystery">Paxos Лесли Лэмпорта: гениальная математика, которую 9 лет не понимали</h2>
      <p>В 1989 году математик и инженер <strong>Лесли Лэмпорт</strong> придумал алгоритм консенсуса, решавший проблему выбора единого значения (а затем и единого журнала команд) при сбоях узлов и задержках сети — <strong>Paxos</strong>.</p>
      <p>Судьба статьи стала легендой индустрии. Лэмпорт решил подать математику в виде шуточной притчи о парламенте на вымышленном греческом острове Паксос, где законодатели то заходят в зал, то уходят, а гонцы теряют записки. Рецензенты журнала ACM не оценили юмор, сочли текст непонятным и отложили публикацию на девять лет — статья <em>«The Part-Time Parliament»</em> вышла только в 1998 году. В 2001 году Лэмпорт написал пояснение <em>«Paxos Made Simple»</em>, которое всё равно оставило в тупике большинство практиков.</p>
      <p>Проблема была даже не в базовом выборе одного значения (Single-Decree Paxos: две фазы <code>Prepare/Promise</code> и <code>Accept/Accepted</code> с номерами предложений). Проблема крылась в <strong>Multi-Paxos</strong> — реальном реплицируемом журнале. В статьях почти не описали, как менять состав кластера на лету, как сжимать бесконечный лог (snapshotting) и как восстанавливать отстающие узлы. В 2007 году инженеры Google в статье <em>«Paxos Made Live»</em> честно признались: между теорией Paxos и работающей системой в продакшене лежит пропасть, полная тонких багов.</p>
    </section>

    <section class="lesson-section">
      <h2 id="zookeeper-and-raft">Два инженерных прорыва: ZooKeeper (2008) и Raft (2014)</h2>
      <p>Индустрия нашла два способа перестать страдать от Paxos.</p>

      <h3>Ход первый: вынести консенсус в отдельный сервис (Chubby → ZooKeeper)</h3>
      <p>Раз писать свой консенсус в каждой базе слишком опасно, Google (в системе <strong>Chubby</strong>, 2006), а вслед за ней Yahoo (в открытом <strong>Apache ZooKeeper</strong>, 2008) вынесли координацию в отдельный маленький кластер из 3–5 машин. ZooKeeper использовал собственный протокол <strong>ZAB</strong> (ZooKeeper Atomic Broadcast) и давал клиентам знакомый интерфейс дерева файлов с эфемерными узлами и подписками (watches). Если лидер Kafka или HBase терял связь с ZooKeeper, его эфемерный узел-замок автоматически исчезал, и кворум безопасно выбирал нового лидера.</p>
      <p>На десятилетие ZooKeeper стал «мозгом» всего мира Big Data: на нём держались Hadoop, HBase, ранний Apache Kafka, Solr и ClickHouse. Но тащить отдельный Java-кластер ZooKeeper ради каждого нового сервиса оказалось тяжело в эксплуатации.</p>

      <h3>Ход второй: сделать понятность главной инженерной целью (Raft, 2014)</h3>
      <p>В 2014 году аспирант Стэнфорда <strong>Диего Онгаро</strong> и профессор <strong>Джон Остерхаут</strong> задали нетипичный для науки вопрос: можно ли спроектировать алгоритм консенсуса, равный Paxos по гарантиям и скорости, но такой, чтобы его смог без ошибок реализовать обычный инженер за пару недель?</p>
      <p>Так родился <strong>Raft</strong> (<em>«In Search of an Understandable Consensus Algorithm»</em>). Его сила — в жёстком разделении задачи на три независимые части и сильном лидере:</p>
      <ol>
        <li><strong>Выборы лидера (Leader Election).</strong> Время делится на пронумерованные эпохи — <strong>термы (terms)</strong>. Узлы бывают в одном из трёх состояний: <em>Follower</em>, <em>Candidate</em> или <em>Leader</em>. Если Follower не слышит лидера дольше случайного таймера (например, 150–300 мс — рандомизация предотвращает вечную ничью!), он увеличивает номер терма, становится Candidate и просит голоса. Получил большинство — стал лидером.</li>
        <li><strong>Репликация журнала (Log Replication).</strong> Все записи клиентов идут <strong>только через лидера</strong>. Лидер дописывает команду в свой лог и рассылает её всем Follower. Как только большинство (<code>⌊N/2⌋ + 1</code>) записало её на диск, запись считается <em>committed</em>, применяется к машине состояний и подтверждается клиенту.</li>
        <li><strong>Гарантия безопасности (Safety).</strong> Узел отдаст голос кандидату только если журнал кандидата как минимум такой же свежий (по терму и индексу), как у него самого. Поэтому новый лидер <em>гарантированно</em> содержит все уже подтверждённые записи, и данные никогда не перетекают в обратную сторону.</li>
      </ol>

      <div class="widget-card" id="consensusEvoWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Эволюция консенсуса: от хрупких таймаутов к Raft и etcd</div>
            <div class="widget-subtitle">Переключайте этапы, чтобы сравнить механизм защиты от split-brain и реальные системы</div>
          </div>
          <span class="badge badge-cobalt" id="evoEraBadge">1990-е</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-evo="heartbeat">1. Active-Passive Heartbeat</button>
            <button type="button" class="tab-btn" data-evo="paxos">2. Paxos / Multi-Paxos</button>
            <button type="button" class="tab-btn" data-evo="zk">3. Chubby &amp; ZooKeeper</button>
            <button type="button" class="tab-btn" data-evo="raft">4. Raft (etcd / KRaft)</button>
          </div>
          <div class="diagram-inspector" id="evoInspector"></div>
        </div>
      </div>

      <h3>Как Raft изменил инфраструктуру 2015–2025 годов</h3>
      <p>Понятность сработала мгновенно. За пару лет появились десятки надёжных библиотек Raft на Go, Rust, C++ и Java. На Raft построили <strong>etcd</strong> — хранилище состояния, ставшее сердцем Kubernetes (Урок 32), <strong>HashiCorp Consul</strong>, распределённые базы <strong>CockroachDB</strong> и <strong>TiKV</strong>, а сам Apache Kafka в итоге отказался от внешней зависимости ZooKeeper и перешёл на встроенный протокол <strong>KRaft</strong> (Kafka Raft).</p>

      <h3>Побочный эффект и граница применения</h3>
      <p>Консенсус не бесплатен. Каждая запись в Raft-кластере обязана пройти сетевой круговой путь (RTT) до большинства узлов и пережить <code>fsync</code> на диске. Поэтому в etcd или ZooKeeper нельзя лить десятки тысяч пользовательских событий в секунду — они созданы для критичных метаданных, конфигураций, таблиц маршрутизации и выбора лидера. А если вынести узлы Raft в разные континенты, скорость записи упрётся в скорость света в оптоволокне.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Проверьте понимание кворумов, теоремы FLP, отличий Paxos от Raft и реальных ограничений консенсуса.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 28</div>
            <div class="widget-subtitle">6 вопросов на split-brain, кворумы и эволюцию алгоритмов</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Мост к следующему уроку: от выбора лидера к глобальному SQL</h2>
      <p>Теперь у индустрии были и быстрые движки хранения (LSM/RocksDB), и понятные алгоритмы консенсуса без split-brain (Paxos/Raft). Оставался главный вопрос Эпохи 5: можно ли собрать эти кирпичи вместе и вернуть программистам полноценные <strong>ACID-транзакции и SQL</strong> в глобальном масштабе, избавив мир от ручных костылей поверх NoSQL?</p>
      <p>В следующем уроке разберём, как Google ответила на этот вызов с помощью атомных часов, GPS и системы <strong>Spanner (2012)</strong>, запустившей волну NewSQL.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на вопрос с архитектурного собеседования: <em>почему в продакшене для кластера etcd или ZooKeeper почти никогда не ставят 4 сервера (предпочитая 3 или 5), и почему опасно раскладывать 3 узла Raft поровну на два дата-центра (2 в первом, 1 во втором)?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Leslie Lamport — «Paxos Made Simple» (2001)</strong> — сжатое изложение базового алгоритма консенсуса.</li>
        <li><strong>Tushar Chandra et al. — «Paxos Made Live: An Engineering Perspective» (2007)</strong> — честный рассказ инженеров Google о разрыве между статьёй по Paxos и рабочим Chubby.</li>
        <li><strong>Diego Ongaro, John Ousterhout — «In Search of an Understandable Consensus Algorithm (Raft)» (USENIX ATC, 2014)</strong> — эталонная инженерная статья о том, как ясность дизайна побеждает академическую сложность.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Split-Brain & Quorum Simulator */
    const sbWidget = rootEl.querySelector('#splitBrainWidget');
    if (sbWidget) {
      const scenariosBySize = {
        2: [
          { id: '2-0', label: 'Сеть здорова (2)', groups: [2] },
          { id: '1-1', label: 'Разрыв 1 ✂ 1', groups: [1, 1] }
        ],
        3: [
          { id: '3-0', label: 'Сеть здорова (3)', groups: [3] },
          { id: '2-1', label: 'Разрыв 2 ✂ 1', groups: [2, 1] },
          { id: '1-1-1', label: 'Полный распад 1 ✂ 1 ✂ 1', groups: [1, 1, 1] }
        ],
        4: [
          { id: '4-0', label: 'Сеть здорова (4)', groups: [4] },
          { id: '3-1', label: 'Разрыв 3 ✂ 1', groups: [3, 1] },
          { id: '2-2', label: 'Разрыв пополам 2 ✂ 2', groups: [2, 2] }
        ],
        5: [
          { id: '5-0', label: 'Сеть здорова (5)', groups: [5] },
          { id: '4-1', label: 'Отпал 1 узел (4 ✂ 1)', groups: [4, 1] },
          { id: '3-2', label: 'Разрыв 3 ✂ 2', groups: [3, 2] },
          { id: '2-2-1', label: 'Три осколка 2 ✂ 2 ✂ 1', groups: [2, 2, 1] }
        ]
      };

      let curSize = 3;
      let curSplitIdx = 1; // default to 2 vs 1 so user immediately sees quorum in action

      const sizeBtns = sbWidget.querySelectorAll('#sbSizeTabs .tab-btn');
      const splitTabsEl = sbWidget.querySelector('#sbSplitTabs');
      const badgeEl = sbWidget.querySelector('#sbStatusBadge');
      const metricsEl = sbWidget.querySelector('#sbMetrics');
      const verdictEl = sbWidget.querySelector('#sbVerdict');

      function renderSplitControls() {
        const list = scenariosBySize[curSize];
        if (curSplitIdx >= list.length) curSplitIdx = 0;
        splitTabsEl.innerHTML = list
          .map(
            (sc, idx) =>
              `<button type="button" class="tab-btn ${idx === curSplitIdx ? 'active' : ''}" data-idx="${idx}">${sc.label}</button>`
          )
          .join('');

        splitTabsEl.querySelectorAll('.tab-btn').forEach((btn) => {
          btn.addEventListener('click', () => {
            curSplitIdx = Number(btn.dataset.idx);
            renderSplitControls();
            renderState();
          });
        });
      }

      function renderState() {
        const sc = scenariosBySize[curSize][curSplitIdx];
        const quorum = Math.floor(curSize / 2) + 1;
        const maxFailures = curSize - quorum;
        const winners = sc.groups.filter((g) => g >= quorum);
        const hasQuorum = winners.length === 1;

        if (hasQuorum) {
          badgeEl.className = 'badge badge-emerald';
          badgeEl.textContent = `1 законный лидер (группа из ${winners[0]})`;
        } else {
          badgeEl.className = 'badge badge-rose';
          badgeEl.textContent = 'Кворума нет · Запись остановлена';
        }

        const groupsVisual = sc.groups
          .map((g, i) => {
            const ok = g >= quorum;
            return `Сегмент ${String.fromCharCode(65 + i)}: ${g} узл. (${ok ? 'КВОРУМ' : 'только чтение / стоп'})`;
          })
          .join(' · ');

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Порог кворума ⌊N/2⌋ + 1</div>
            <div class="metric-value">${quorum} из ${curSize}</div>
            <div class="metric-hint">переживает отказов: ${maxFailures}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Законных лидеров</div>
            <div class="metric-value">${winners.length}</div>
            <div class="metric-hint">гарантия отсутствия split-brain</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Доступность записи</div>
            <div class="metric-value" style="font-size: 16px;">${hasQuorum ? 'Работает' : 'Пауза (CP)'}</div>
            <div class="metric-hint">${sc.groups.length === 1 ? 'весь кластер в сборе' : `${sc.groups.length} изолированных части`}</div>
          </div>
        `;

        let extraNote = '';
        if (curSize === 2) {
          extraNote =
            '<strong>Ловушка кластера из 2 узлов:</strong> кворум равен 2 из 2 — кластер не переживает падения <em>ни одного</em> узла (отказоустойчивость равна 0!). А если убрать требование кворума, при разрыве 1 ✂ 1 оба узла станут лидерами и уничтожат данные.';
        } else if (curSize === 4) {
          extraNote =
            '<strong>Ловушка чётного числа (4 узла):</strong> кворум равен 3. То есть 4-й сервер стоит денег и замедляет репликацию, но кластер по-прежнему переживает отказ только 1 узла — точно так же, как кластер из 3 узлов! При разрыве 2 ✂ 2 встают обе половины.';
        } else if (hasQuorum) {
          extraNote = `<strong>Консенсус защитил данные:</strong> ${groupsVisual}. Большинство (${winners[0]} ≥ ${quorum}) выбирает единственного лидера и продолжает принимать записи, а отрезанное меньшинство автоматически отказывается от лидерства.`;
        } else {
          extraNote = `<strong>Ни один осколок не набрал ${quorum} голосов:</strong> ${groupsVisual}. Ради сохранности данных (Safety) кластер замораживает запись, пока сеть не восстановится. Split-brain исключён математически.`;
        }
        verdictEl.innerHTML = extraNote;
      }

      sizeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          curSize = Number(btn.dataset.size);
          curSplitIdx = curSize === 3 ? 1 : curSize === 4 ? 2 : curSize === 5 ? 2 : 1;
          sizeBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderSplitControls();
          renderState();
        });
      });

      renderSplitControls();
      renderState();
    }

    /* 2. Consensus Evolution Inspector */
    const evoWidget = rootEl.querySelector('#consensusEvoWidget');
    if (evoWidget) {
      const stages = {
        heartbeat: {
          era: '1990-е · До кворумов',
          title: 'Active-Passive + простой Heartbeat (2 узла)',
          how: 'Запасной сервер ждёт 10 секунд тишины от основного и забирает VIP-адрес себе.',
          pro: 'Предельно простая настройка, минимальная задержка при здоровой сети.',
          con: 'Не решает split-brain: при разрыве сети или длинной GC-паузе оба узла считают себя главными и портят базу. Приходилось вешать аппаратные выключатели питания (STONITH / fencing).'
        },
        paxos: {
          era: '1989 / 1998 / 2001',
          title: 'Paxos и Multi-Paxos (Лесли Лэмпорт)',
          how: 'Двухфазное голосование кворума (Prepare/Promise → Accept/Accepted) с монотонными номерами предложений.',
          pro: 'Математически доказанная безопасность при произвольных сбоях, задержках и переупорядочивании пакетов.',
          con: 'Статьи оставляли слишком много недосказанного для реального реплицируемого лога (реконфигурация, снимки, восстановление дыр). Каждая реализация превращалась в годы отладки.'
        },
        zk: {
          era: '2006–2015',
          title: 'Google Chubby и Apache ZooKeeper (ZAB)',
          how: 'Выделенный кластер из 3–5 машин, который хранит конфигурацию, эфемерные блокировки и порядок транзакций для внешних систем.',
          pro: 'Разработчикам Kafka, HBase и Hadoop не пришлось писать свой консенсус с нуля — достаточно было подключить клиент ZooKeeper.',
          con: 'Тяжёлая внешняя зависимость в эксплуатации (отдельный Java-кластер с тонкими настройками GC и сессий). К 2020-м многие системы (включая Kafka) ушли на встроенный Raft.'
        },
        raft: {
          era: '2014–сегодня',
          title: 'Raft (Онгаро и Остерхаут) → etcd, Consul, CockroachDB, KRaft',
          how: 'Жёсткий сильный лидер, пронумерованные термы, случайные таймауты выборов и строгий запрет голосовать за кандидата с устаревшим логом.',
          pro: 'Спроектирован ради понятности: однозначный протокол лога, понятное изменение состава кластера и десятки проверенных библиотек на всех языках.',
          con: 'Как и любой кворумный протокол, упирается в сетевой RTT до большинства и диск лидера — не подходит для высокообъёмного хранения данных без шардирования на тысячи независимых Raft-групп (Multi-Raft).'
        }
      };

      const btns = evoWidget.querySelectorAll('.tab-btn');
      const badge = evoWidget.querySelector('#evoEraBadge');
      const inspector = evoWidget.querySelector('#evoInspector');

      function renderEvo(key) {
        const st = stages[key];
        if (!st) return;
        btns.forEach((b) => b.classList.toggle('active', b.dataset.evo === key));
        badge.textContent = st.era;
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${st.title}</div>
          </div>
          <p style="margin: 0; font-size: 14px; color: var(--text-secondary);"><strong>Механика:</strong> ${st.how}</p>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Сильная сторона</div>
              <div>${st.pro}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Ограничение / цена</div>
              <div>${st.con}</div>
            </div>
          </div>
        `;
      }

      btns.forEach((b) => b.addEventListener('click', () => renderEvo(b.dataset.evo)));
      renderEvo('heartbeat');
    }

    /* 3. Quiz (balanced answers: [1, 3, 0, 2, 3, 1] -> 0:1, 1:2, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Почему в схеме из двух серверов (Primary и Standby) простой таймаут heartbeat не защищает от split-brain?',
        options: [
          'Потому что протокол TCP не умеет передавать heartbeat чаще одного раза в минуту',
          'Потому что резервный узел не может отличить смерть основного сервера от разрыва сети или долгой паузы GC, и оба узла начинают принимать записи одновременно',
          'Потому что операционная система Linux запрещает держать два сервера в одной подсети',
          'Потому что диски на резервном сервере автоматически очищаются при потере связи'
        ],
        answer: 1,
        explanation: 'Молчание по сети не доказывает, что сосед мёртв. Без кворума большинства резервный узел повышает себя в тот момент, когда старый лидер ещё обслуживает клиентов.'
      },
      {
        q: '2. Почему в кластерах etcd, ZooKeeper и Raft выбирают нечётное число узлов (3 или 5), а кластер из 4 узлов считается неудачным выбором?',
        options: [
          'Потому что протокол Raft выдаёт ошибку синтаксиса при чётном числе серверов',
          'Потому что 4 узла не помещаются в одну серверную стойку',
          'Потому что при 4 узлах отключается запись журнала на диск',
          'При 4 узлах кворум равен 3 — кластер переживает отказ только 1 узла (как кластер из 3 машин), но тратит больше ресурсов и встаёт при разрыве 2 на 2'
        ],
        answer: 3,
        explanation: 'Отказоустойчивость равна N − (⌊N/2⌋ + 1). Для N=3 это 1 узел, для N=4 — тоже 1 узел, а риск расщепления ровно пополам выше.'
      },
      {
        q: '3. Какую главную инженерную цель поставили перед собой создатели алгоритма Raft (Онгаро и Остерхаут, 2014) по сравнению с Paxos?',
        options: [
          'Сделать алгоритм максимально понятным и однозначным в реализации (разделив выборы лидера, репликацию лога и безопасность), сохранив надёжность уровня Paxos',
          'Ускорить скорость света в оптоволокне между дата-центрами',
          'Отказаться от требования кворума большинства, чтобы кластер работал при падении 90% узлов',
          'Заменить SQL-запросы на текстовые файлы конфигурации'
        ],
        answer: 0,
        explanation: 'Paxos был математически безупречен, но слишком тяжёл для безошибочной реализации на практике. Понятность Raft сделала консенсус доступным всей индустрии.'
      },
      {
        q: '4. Зачем в алгоритме Raft каждый узел ждёт случайный таймаут (например, 150–300 мс) перед тем, как объявить себя кандидатом в лидеры?',
        options: [
          'Чтобы сэкономить электроэнергию процессора',
          'Чтобы дать администратору время вручную подтвердить выборы',
          'Чтобы узлы не объявляли себя кандидатами в одну и ту же миллисекунду, бесконечно деля голоса поровну (split vote)',
          'Потому что сетевые пакеты не могут доставляться быстрее 150 мс'
        ],
        answer: 2,
        explanation: 'Рандомизированный election timeout с высокой вероятностью выдвигает одного кандидата чуть раньше остальных, позволяя быстро собрать кворум за один раунд.'
      },
      {
        q: '5. Как Raft гарантирует, что новый избранный лидер никогда не сотрёт уже подтверждённую клиенту запись?',
        options: [
          'Новый лидер копирует все файлы базы данных у каждого клиента по очереди',
          'Лидер никогда не меняется после запуска кластера',
          'Все записи дублируются на магнитную ленту',
          'Подтверждённая запись есть минимум на большинстве узлов, а избиратели отказывают кандидату, чей журнал отстаёт по терму или индексу от их собственного'
        ],
        answer: 3,
        explanation: 'Пересечение двух большинств (записавших команду и проголосовавших за лидера) плюс правило актуальности лога гарантируют, что победить может только узел со всеми committed-записями.'
      },
      {
        q: '6. Почему в Apache Kafka позже отказались от внешней зависимости Apache ZooKeeper в пользу встроенного KRaft?',
        options: [
          'Потому что ZooKeeper перестал работать на 64-битных процессорах',
          'Чтобы убрать операционную сложность поддержки второго отдельного распределённого кластера и ускорить восстановление метаданных при миллионах партиций',
          'Потому что в Kafka отказались от репликации сообщений',
          'Потому что ZooKeeper не использовал кворум большинства'
        ],
        answer: 1,
        explanation: 'Хранение метаданных внутри самой Kafka через встроенный Raft (KRaft) убрало двойную эксплуатацию и сняло потолок на число партиций при перезагрузке контроллера.'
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
