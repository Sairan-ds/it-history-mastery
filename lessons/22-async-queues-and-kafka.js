window.ITH_LESSONS['22-async-queues-and-kafka'] = {
  lead: 'В 2010 году в LinkedIn десятки сервисов и аналитических пайплайнов напрямую дёргали друг друга, а классические очереди сообщений не выдерживали миллионы событий. Выход оказался парадоксальным: вернуться к самой простой структуре данных — неизменяемому журналу на диске.',
  html: `
    <section class="lesson-section">
      <h2 id="rpc-spaghetti-wall">Стена 2006–2010 годов: N×M спагетти и каскадные сбои</h2>
      <p>Когда крупный сервис вроде LinkedIn, Amazon или Uber растёт из одного монолита в десятки команд, каждое действие пользователя (клик, заказ, смена профиля) внезапно нужно сразу всем: поиску нужно обновить индекс, антифроду — пересчитать риск, ленте — разослать уведомление, биллингу — выставить счёт, а аналитике — сложить событие в хранилище (Урок 17).</p>
      <p>Если связывать эти системы напрямую синхронными вызовами (HTTP / RPC), возникают три тяжёлых отказа:</p>
      <ul>
        <li><strong>Взрыв интеграций <code>N × M</code>.</strong> Десять сервисов-источников и десять систем-потребителей порождают <strong>100 отдельных интеграций</strong> со своими протоколами, ретраями и форматами.</li>
        <li><strong>Умножение сбоев.</strong> Если оформление заказа синхронно ждёт ответа от 5 сервисов, каждый из которых доступен 99.5% времени, итоговая доступность заказа падает до <code>0.995⁵ ≈ 97.5%</code> (больше 18 часов простоя в месяц!). Зависла рассылка приветственных писем — и клиент не может купить товар.</li>
        <li><strong>Несовпадение темпов (backpressure).</strong> В «Чёрную пятницу» трафик заказов подскакивает в 10 раз. Складской или аналитический сервис не успевает переваривать поток и падает, а за ним по цепочке таймаутов ложится весь чекаут.</li>
      </ul>

      <div class="widget-card" id="spaghettiCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор связности: синхронный N×M RPC против единого лога</div>
            <div class="widget-subtitle">Посмотрите, как число сервисов бьёт по числу связей, задержке и доступности</div>
          </div>
          <span class="badge badge-rose" id="spagBadge">Хрупкая цепочка</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="spagN">Сервисов-источников (Producers, N)</label>
                <span class="calc-field-val" id="spagNVal">8</span>
              </div>
              <input type="range" id="spagN" min="2" max="20" step="1" value="8" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="spagM">Потребителей в цепочке (Consumers, M)</label>
                <span class="calc-field-val" id="spagMVal">6</span>
              </div>
              <input type="range" id="spagM" min="2" max="20" step="1" value="6" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="spagLat">Средняя задержка 1 RPC-вызова (мс)</label>
                <span class="calc-field-val" id="spagLatVal">45 мс</span>
              </div>
              <input type="range" id="spagLat" min="10" max="200" step="5" value="45" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="spagAvail">Доступность 1 сервиса (%)</label>
                <span class="calc-field-val" id="spagAvailVal">99.5%</span>
              </div>
              <input type="range" id="spagAvail" min="98.0" max="99.95" step="0.05" value="99.5" />
            </div>
          </div>
          <div class="calc-metrics" id="spagMetrics"></div>
          <div class="calc-verdict" id="spagVerdict"></div>
        </div>
      </div>

      <div class="callout callout-trap">
        <div class="callout-title">Почему классических очередей (ActiveMQ / RabbitMQ) не хватило LinkedIn</div>
        <p>Асинхронные очереди сообщений (JMS, AMQP, RabbitMQ, Amazon SQS) отлично решают задачу <em>«отложить фоновую работу»</em>: отправил письмо в очередь и сразу ответил пользователю. Но в 2010 году команда LinkedIn столкнулась с их потолком на потоках кликов и логов:</p>
        <p>1) В классической очереди брокер хранит статус <strong>каждого отдельного сообщения</strong> (доставлено, ждёт ACK, переотправлено) и <strong>удаляет его сразу после прочтения</strong>. Нельзя сказать: «Мы починили баг в аналитике, перечитай все события за последние 3 дня заново».</p>
        <p>2) Брокеры проектировались в расчёте на пустые очереди в RAM. Как только один медленный потребитель отставал и в очереди накапливались гигабайты непрочитанных сообщений, начинался случайный дисковый I/O и сброс на диск, который ронял скорость брокера в десятки раз.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="kafka-the-log">Прорыв LinkedIn: «The Log» и рождение Apache Kafka (2011)</h2>
      <p>Инженеры LinkedIn <strong>Джей Крепс, Неха Наркхеде и Джун Рао</strong> задались вопросом: какая структура данных в компьютерах уже 40 лет умеет надёжно принимать миллионы событий на диск без потерь? Ответ был перед глазами в каждом учебнике по СУБД (Урок 13) — <strong>Write-Ahead Log (append-only log)</strong>, неизменяемый журнал, куда новые записи добавляются строго в конец файла.</p>
      <p>В 2011 году они открыли исходный код <strong>Apache Kafka</strong>, радикально упростив роль брокера:</p>
      <ol>
        <li><strong>Сообщения не удаляются после чтения.</strong> Топик делится на партиции (упорядоченные файлы-журналы), где каждое событие получает порядковый номер — <strong>offset</strong> (0, 1, 2, 3…). Записи хранятся на диске столько, сколько нужно (например, 7 дней или бессрочно).</li>
        <li><strong>Глупый брокер, умный потребитель.</strong> Брокер больше не отслеживает состояние миллионов отдельных сообщений. Каждый независимый сервис (Consumer Group) хранит всего одно число — свой текущий <code>offset</code>. Биллинг может читать события в реальном времени, аналитика ClickHouse — забирать пачками раз в минуту, а новый ML-сервис — отмотать <code>offset</code> на начало недели и прогнать историю с нуля.</li>
      </ol>

      <div class="widget-card" id="kafkaLogWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Интерактивный журнал событий (Kafka Partition + Consumer Offsets)</div>
            <div class="widget-subtitle">Дописывайте события в конец лога и двигайте независимые указатели чтения трёх разных сервисов</div>
          </div>
          <span class="badge badge-emerald" id="kafkaLenBadge">Событий в логе: 6</span>
        </div>
        <div class="widget-body">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px;">
            <button type="button" class="btn btn-sm btn-primary" id="kafkaAppendBtn">+ Append событие в конец</button>
            <button type="button" class="btn btn-sm btn-secondary" id="kafkaStepBillingBtn">Шаг Billing (+1)</button>
            <button type="button" class="btn btn-sm btn-secondary" id="kafkaStepEtlBtn">Шаг Analytics (+2)</button>
            <button type="button" class="btn btn-sm btn-secondary" id="kafkaReplayBtn">Перемотать Analytics на offset 0 (Replay)</button>
          </div>
          <div class="diagram-canvas">
            <svg class="arch-svg" id="kafkaSvg" viewBox="0 0 760 215" role="img" aria-label="Схема неизменяемого лога Kafka и указателей offset"></svg>
          </div>
          <div class="calc-verdict" id="kafkaStory"></div>
        </div>
      </div>

      <h3>Почему Kafka «на диске» оказалась быстрее старых брокеров «в памяти»</h3>
      <p>На первый взгляд идея писать каждое сообщение на жёсткий диск кажется медленной. Но Джей Крепс опёрся на три фундаментальных свойства железа и Linux:</p>
      <ul>
        <li><strong>Последовательный диск (Sequential I/O) быстрее случайной памяти.</strong> В 2010 году случайное чтение на HDD делало ~150 операций/с, а <em>последовательная</em> запись в конец файла — <strong>до 600 МБ/с</strong> (быстрее случайных скачков с промахами кэша в RAM!). В Kafka нет B-деревьев и случайных обновлений: только <code>append</code> в конец и последовательное чтение по offset.</li>
        <li><strong>Page Cache ядра ОС вместо JVM Heap.</strong> Вместо того чтобы кэшировать миллионы объектов в куче Java (и ловить многосекундные паузы сборки мусора GC — Урок 5), Kafka вообще не держит данные в своей куче! Она пишет байты напрямую в файловую систему Linux. Ядро ОС само держит свежие файлы в свободном <strong>Page Cache</strong>: в итоге большинство читателей забирают данные прямо из RAM ядра без единого обращения к физическому диску, а после рестарта процесса Kafka кэш остаётся горячим!</li>
        <li><strong>Zero-Copy через <code>sendfile()</code>.</strong> При обычной отправке файла по сети данные копируются 4 раза (диск → ядро → память приложения → буфер сокета ядра → сетевая карта). Kafka использует системный вызов <code>sendfile()</code> (как Nginx в Уроке 18): ядро отправляет байты из Page Cache напрямую в сетевую карту, вообще не перетаскивая их в JVM.</li>
      </ul>
    </section>

    <section class="lesson-section">
      <h2 id="queue-vs-log">Когда брать очередь (RabbitMQ/SQS), а когда лог (Kafka)</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Критерий</th>
              <th>Классическая очередь (RabbitMQ / SQS)</th>
              <th>Журнал событий (Apache Kafka / Redpanda)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Модель работы</strong></td>
              <td>Очередь фоновых задач (work queue): воркер забрал задачу, выполнил, отправил ACK — задача исчезла.</td>
              <td>Поток фактов (event log): десятки сервисов независимо читают одну историю со своей скоростью.</td>
            </tr>
            <tr>
              <td><strong>Порядок и реплей</strong></td>
              <td>Строгий порядок ломается при ретраях; перечитать прошлую неделю нельзя.</td>
              <td>Строгий порядок внутри партиции; можно в любой момент перемотать offset назад (replay).</td>
            </tr>
            <tr>
              <td><strong>Сложная маршрутизация</strong></td>
              <td>Сильная сторона: exchanges, routing keys, приоритеты задач, отложенная доставка (delay).</td>
              <td>Простая маршрутизация по топикам и ключам партиционирования.</td>
            </tr>
            <tr>
              <td><strong>Пропускная способность</strong></td>
              <td>Десятки тысяч сообщений/с, падает при накоплении огромного хвоста на диске.</td>
              <td>Миллионы сообщений/с на кластер; накопленные терабайты почти не влияют на скорость.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Побочный эффект: дубликаты, Eventual Consistency и война схем</h3>
      <p>Развязав сервисы через асинхронный лог, команды получили три новые инженерные задачи:</p>
      <ul>
        <li><strong>Доставка «минимум один раз» (At-Least-Once) и дубликаты.</strong> Если потребитель списал деньги, но упал за миллисекунду до сохранения нового <code>offset</code>, после перезапуска он получит то же событие повторно. Поэтому каждый обработчик обязан быть <strong>идемпотентным</strong> (проверять уникальный <code>event_id</code> / <code>idempotency_key</code>, чтобы не списать деньги дважды).</li>
        <li><strong>Итоговая согласованность (Eventual Consistency).</strong> Пользователь оплатил заказ, но поиск или профиль увидят изменение через 200 миллисекунд — UI и бизнес-логика должны уметь жить с задержкой.</li>
        <li><strong>Эволюция схем.</strong> Если команда заказов молча переименовала поле <code>price</code> в <code>amount</code> в JSON-событии, она одновременно сломает 12 независимых потребителей. Так в экосистеме Kafka появились реестры схем (<strong>Schema Registry</strong>) и строгие бинарные контракты (Avro, Protobuf).</li>
      </ul>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как уложилась разница между RPC, классическими очередями и журналом Kafka.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 22</div>
            <div class="widget-subtitle">6 вопросов про N×M интеграции, append-only log и zero-copy</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к следующему уроку</h2>
      <p>К началу 2010-х серверная часть веба окончательно сформировала современный скелет: <strong>CDN</strong> на краю, <strong>Nginx</strong> и <strong>балансировщики</strong> на входе, <strong>stateless-воркеры</strong> в центре, <strong>Redis/Memcached</strong> для горячего чтения, <strong>PostgreSQL + ClickHouse</strong> для хранения и <strong>Kafka</strong> для асинхронного обмена событиями.</p>
      <p>Пока бэкенд учился держать миллионы пользователей, на стороне браузера зрел свой переворот: сайты всё ещё перезагружали всю HTML-страницу на каждый клик. В <strong>Уроке 23</strong> разберём рождение AJAX, победу JSON над SOAP/XML и отделение фронтенда в самостоятельные SPA-приложения.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и решите классическую задачу системного дизайна: <em>при оформлении заказа сервис должен (1) записать заказ в PostgreSQL и (2) опубликовать событие <code>OrderCreated</code> в Kafka. Что случится, если сервис сначала сделает <code>COMMIT</code> в PostgreSQL, а через 1 мс процесс убьют до отправки в Kafka (или наоборот)? Как паттерн <strong>Transactional Outbox</strong> решает эту проблему без распределённых транзакций 2PC?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>Jay Kreps — «The Log: What every software engineer should know about real-time data's unifying abstraction» (LinkedIn Engineering, 2013)</strong> — одно из самых влиятельных эссе в истории распределённых систем.</li>
        <li><strong>Jay Kreps, Neha Narkhede, Jun Rao — «Kafka: a Distributed Messaging System for Log Processing» (NetDB, 2011)</strong> — исходная статья о дизайне партиций, Page Cache и zero-copy в Apache Kafka.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    function pluralRu(n, one, few, many) {
      const abs = Math.abs(Math.trunc(n));
      const m100 = abs % 100;
      const m10 = abs % 10;
      if (m100 >= 11 && m100 <= 19) return many;
      if (m10 === 1) return one;
      if (m10 >= 2 && m10 <= 4) return few;
      return many;
    }

    /* 1. N x M RPC Spaghetti vs Event Log Calculator */
    const spagWidget = rootEl.querySelector('#spaghettiCalcWidget');
    if (spagWidget) {
      const nEl = spagWidget.querySelector('#spagN');
      const mEl = spagWidget.querySelector('#spagM');
      const latEl = spagWidget.querySelector('#spagLat');
      const availEl = spagWidget.querySelector('#spagAvail');

      const nVal = spagWidget.querySelector('#spagNVal');
      const mVal = spagWidget.querySelector('#spagMVal');
      const latVal = spagWidget.querySelector('#spagLatVal');
      const availVal = spagWidget.querySelector('#spagAvailVal');
      const badgeEl = spagWidget.querySelector('#spagBadge');
      const metricsEl = spagWidget.querySelector('#spagMetrics');
      const verdictEl = spagWidget.querySelector('#spagVerdict');

      function renderSpag() {
        const n = Number(nEl.value);
        const m = Number(mEl.value);
        const lat = Number(latEl.value);
        const availPct = Number(availEl.value);

        nVal.textContent = String(n);
        mVal.textContent = String(m);
        latVal.textContent = `${lat} мс`;
        availVal.textContent = `${availPct.toFixed(2)}%`;

        const rpcLinks = n * m;
        const logLinks = n + m;
        const syncTotalLat = lat * m;
        const asyncWriteLat = 6; // fast append to broker

        // Availability of synchronous chain of M sequential downstream calls
        const chainAvail = Math.pow(availPct / 100, m) * 100;
        const downtimeMinPerMonth = ((100 - chainAvail) / 100) * 30 * 24 * 60;

        if (chainAvail < 97) {
          badgeEl.textContent = 'Критически хрупкая цепочка';
          badgeEl.className = 'badge badge-rose';
        } else if (chainAvail < 99) {
          badgeEl.textContent = 'Риск каскадных сбоев';
          badgeEl.className = 'badge badge-accent';
        } else {
          badgeEl.textContent = 'Терпимо на малом масштабе';
          badgeEl.className = 'badge badge-emerald';
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Интеграций: RPC vs Лог</div>
            <div class="metric-value">${rpcLinks} → <span style="color: var(--emerald);">${logLinks}</span></div>
            <div class="metric-hint">N×M против N+M (меньше в ${(rpcLinks / logLinks).toFixed(1)}×)</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Доступность RPC-цепочки</div>
            <div class="metric-value" style="color: ${chainAvail < 98.5 ? 'var(--rose)' : 'var(--text)'};">${chainAvail.toFixed(2)}%</div>
            <div class="metric-hint">~${Math.round(downtimeMinPerMonth)} мин простоя / мес</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Задержка ответа клиенту</div>
            <div class="metric-value">${syncTotalLat} мс → <span style="color: var(--emerald);">${asyncWriteLat} мс</span></div>
            <div class="metric-hint">синхронный RPC vs запись в лог</div>
          </div>
        `;

        const downMin = Math.round(downtimeMinPerMonth);
        verdictEl.innerHTML = `<strong>Цена жёсткой связки:</strong> при ${n} источниках и ${m} потребителях синхронные вызовы создают <strong>${rpcLinks}</strong> прямых связей, растягивают ответ пользователю до <strong>${syncTotalLat} мс</strong> и обрушивают общую доступность с ${availPct.toFixed(2)}% до <strong>${chainAvail.toFixed(2)}%</strong> (~${downMin} ${pluralRu(downMin, 'минута', 'минуты', 'минут')} простоя в месяц). Через единый лог событий связей всего <strong>${logLinks}</strong>, клиент получает ответ за ~${asyncWriteLat} мс, а падение аналитики или рассылки писем вообще не влияет на приём заказов.`;
      }

      [nEl, mEl, latEl, availEl].forEach((el) => el.addEventListener('input', renderSpag));
      renderSpag();
    }

    /* 2. Interactive Kafka Append-Only Log & Offsets Explorer */
    const kafkaWidget = rootEl.querySelector('#kafkaLogWidget');
    if (kafkaWidget) {
      const events = ['Order #101', 'Pay #101', 'Order #102', 'Click #9', 'Pay #102', 'Order #103'];
      let nextId = 104;
      let billingOff = 4;
      let etlOff = 2;
      const fraudOff = () => Math.max(0, events.length - 1);

      const lenBadge = kafkaWidget.querySelector('#kafkaLenBadge');
      const svgEl = kafkaWidget.querySelector('#kafkaSvg');
      const storyEl = kafkaWidget.querySelector('#kafkaStory');

      const appendBtn = kafkaWidget.querySelector('#kafkaAppendBtn');
      const stepBillingBtn = kafkaWidget.querySelector('#kafkaStepBillingBtn');
      const stepEtlBtn = kafkaWidget.querySelector('#kafkaStepEtlBtn');
      const replayBtn = kafkaWidget.querySelector('#kafkaReplayBtn');

      function renderKafka(note) {
        const maxSlots = 9;
        const startIdx = Math.max(0, events.length - maxSlots);
        const visible = events.slice(startIdx);
        lenBadge.textContent = `Событий в логе: ${events.length}`;

        const parts = [];
        parts.push(`<text x="16" y="22" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">ПАРТИЦИЯ #0 (APPEND-ONLY LOG НА ДИСКЕ · SEQUENTIAL I/O + PAGE CACHE)</text>`);

        const cellW = 78;
        const gap = 4;
        const baseX = 16;
        const boxY = 66;

        visible.forEach((ev, idx) => {
          const absOff = startIdx + idx;
          const x = baseX + idx * (cellW + gap);
          const isLatest = absOff === events.length - 1;
          parts.push(`<rect x="${x}" y="${boxY}" width="${cellW}" height="56" rx="7" fill="${isLatest ? 'var(--accent-soft)' : 'var(--surface)'}" stroke="${isLatest ? 'var(--accent)' : 'var(--border-strong)'}" stroke-width="${isLatest ? 2 : 1.3}" />`);
          parts.push(`<text x="${x + cellW / 2}" y="${boxY + 21}" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">off: ${absOff}</text>`);
          parts.push(`<text x="${x + cellW / 2}" y="${boxY + 41}" text-anchor="middle" fill="var(--text)" font-family="var(--font-mono)" font-size="10.5" font-weight="700">${ev}</text>`);
        });

        function drawPointer(offset, label, color, softBg, yTop, isAbove) {
          if (offset < startIdx || offset >= events.length) return;
          const idx = offset - startIdx;
          const cx = baseX + idx * (cellW + gap) + cellW / 2;
          if (isAbove) {
            parts.push(`<line x1="${cx}" y1="${yTop + 14}" x2="${cx}" y2="${boxY - 2}" stroke="${color}" stroke-width="2" />`);
            parts.push(`<rect x="${Math.max(8, Math.min(620, cx - 54))}" y="${yTop - 6}" width="108" height="20" rx="5" fill="${softBg}" stroke="${color}" stroke-width="1.5" />`);
            parts.push(`<text x="${Math.max(62, Math.min(674, cx))}" y="${yTop + 8}" text-anchor="middle" fill="${color}" font-family="var(--font-mono)" font-size="10" font-weight="700">${label}: ${offset}</text>`);
          } else {
            parts.push(`<line x1="${cx}" y1="${boxY + 58}" x2="${cx}" y2="${yTop - 2}" stroke="${color}" stroke-width="2" />`);
            parts.push(`<rect x="${Math.max(8, Math.min(600, cx - 64))}" y="${yTop}" width="128" height="20" rx="5" fill="${softBg}" stroke="${color}" stroke-width="1.5" />`);
            parts.push(`<text x="${Math.max(72, Math.min(664, cx))}" y="${yTop + 14}" text-anchor="middle" fill="${color}" font-family="var(--font-mono)" font-size="10" font-weight="700">${label}: ${offset}</text>`);
          }
        }

        drawPointer(fraudOff(), 'Fraud', 'var(--cobalt)', 'var(--cobalt-soft)', 36, true);
        drawPointer(billingOff, 'Billing', 'var(--emerald)', 'var(--emerald-soft)', 142, false);
        drawPointer(etlOff, 'Analytics ETL', 'var(--accent)', 'var(--accent-soft)', 174, false);

        svgEl.innerHTML = parts.join('');
        const billingLag = Math.max(0, events.length - 1 - billingOff);
        const etlLag = Math.max(0, events.length - 1 - etlOff);
        storyEl.innerHTML = note || `<strong>Три независимых читателя на одном файле:</strong> Fraud читает край лога (offset ${fraudOff()}), Billing идёт с отставанием (lag) в <strong>${billingLag}</strong> ${pluralRu(billingLag, 'событие', 'события', 'событий')}, Analytics ETL — с lag <strong>${etlLag}</strong>. Сообщения не удаляются после чтения — нажмите «Перемотать Analytics на offset 0», чтобы увидеть replay без участия брокера.`;
      }

      appendBtn.addEventListener('click', () => {
        events.push(`Order #${nextId++}`);
        renderKafka(`<strong>Append в конец (offset ${events.length - 1}):</strong> событие дописано последовательно в хвост файла за доли миллисекунды (Sequential I/O + Page Cache). Ни один из читателей не заблокирован.`);
      });

      stepBillingBtn.addEventListener('click', () => {
        if (billingOff < events.length - 1) billingOff += 1;
        renderKafka(`<strong>Billing продвинулся до offset ${billingOff}:</strong> сервис обработал событие и зафиксировал свой новый offset. Аналитика и Fraud при этом остались на своих позициях — чтение одного сервиса не стирает данные для других.`);
      });

      stepEtlBtn.addEventListener('click', () => {
        etlOff = Math.min(events.length - 1, etlOff + 2);
        renderKafka(`<strong>Analytics ETL забрал пачку до offset ${etlOff}:</strong> колоночное хранилище (ClickHouse) любит вставки крупными батчами, поэтому ETL спокойно читает лог пачками через zero-copy <code>sendfile()</code>.`);
      });

      replayBtn.addEventListener('click', () => {
        etlOff = Math.max(0, events.length - 9);
        renderKafka(`<strong>Replay (перемотка на offset ${etlOff}):</strong> аналитики нашли баг в расчёте выручки, починили код и просто перевели свой offset назад. В классической очереди вроде RabbitMQ эти события давно были бы удалены.`);
      });

      renderKafka();
    }

    /* 3. Quiz (answers: [2, 0, 3, 1, 3, 0]) */
    const quizData = [
      {
        q: '1. Почему синхронная цепочка из 6 микросервисов с доступностью 99.5% у каждого становится заметно менее надёжной, чем один сервис?',
        options: [
          'Потому что протокол HTTP/2 запрещает больше 3 последовательных вызовов',
          'Потому что при каждом вызове оперативная память серверов уменьшается вдвое',
          'Потому что вероятности работы перемножаются (0.995⁶ ≈ 97%), и сбой любого второстепенного сервиса в цепочке роняет весь запрос пользователя',
          'Потому что сетевые кабели не выдерживают больше 5 синхронных подключений'
        ],
        answer: 2,
        explanation: 'В синхронной цепочке сбои складываются: отказ второстепенной аналитики или отправки email способен положить критический путь оплаты.'
      },
      {
        q: '2. В чём главное архитектурное отличие журнала событий Kafka от классической очереди задач (RabbitMQ / SQS)?',
        options: [
          'В Kafka события не удаляются после прочтения: они хранятся в неизменяемом логе по порядку (offset), и десятки независимых систем могут читать одну и ту же историю со своей скоростью и перематывать её назад',
          'В Kafka нельзя отправлять текстовые данные, только видеофайлы',
          'В Kafka брокер сам исполняет SQL-запросы к PostgreSQL за потребителей',
          'В Kafka сообщение автоматически исчезает через 1 миллисекунду после записи'
        ],
        answer: 0,
        explanation: 'Хранение истории в append-only логе с независимыми offset превращает брокер из одноразовой трубы задач в общую шину фактов компании с возможностью replay.'
      },
      {
        q: '3. Почему запись сообщений на диск в Apache Kafka на практике оказалась быстрее работы многих старых брокеров в оперативной памяти?',
        options: [
          'Потому что Kafka вообще не записывает байты на диск, а обманывает операционную систему',
          'Потому что жёсткие диски вращаются быстрее тактовой частоты процессора',
          'Потому что Kafka сжимает каждое сообщение с потерей 90% данных',
          'Потому что Kafka использует строго последовательную запись в конец файла (Sequential I/O), опирается на Page Cache ядра ОС вместо кучи JVM и передаёт байты по сети через zero-copy sendfile()'
        ],
        answer: 3,
        explanation: 'Последовательный append на диск + чтение из Page Cache ядра + zero-copy без копирования в JVM Heap и без пауз сборщика мусора дают пропускную способность в миллионы событий/с.'
      },
      {
        q: '4. Зачем системный вызов sendfile() (zero-copy) ускоряет отдачу событий потребителям в Kafka?',
        options: [
          'Он отключает шифрование и проверку TCP-пакетов',
          'Он позволяет ядру ОС перекинуть данные напрямую из дискового Page Cache в буфер сетевой карты, минуя копирование в память JVM-процесса и обратно',
          'Он автоматически удаляет дубликаты сообщений до отправки',
          'Он сжимает JSON-сообщения в таблицы Excel на уровне процессора'
        ],
        answer: 1,
        explanation: 'Zero-copy убирает лишние копирования между kernel space и user space и экономит переключения контекста CPU.'
      },
      {
        q: '5. Какую обязательную защиту должен реализовать сервис-потребитель Kafka при режиме доставки At-Least-Once?',
        options: [
          'Отключить все индексы в своей базе данных',
          'Перезагружать сервер после каждого прочитанного сообщения',
          'Запретить другим сервисам читать тот же топик',
          'Идемпотентность обработки (например, проверку уникального event_id / idempotency_key), чтобы повторная доставка того же события после сбоя не привела к двойному списанию денег'
        ],
        answer: 3,
        explanation: 'Если потребитель упал между выполнением действия и фиксацией offset, после рестарта он получит то же событие снова — идемпотентность делает повтор безопасным.'
      },
      {
        q: '6. В какой задаче классическая очередь (RabbitMQ / SQS) часто подходит лучше, чем Apache Kafka?',
        options: [
          'Для очереди разнородных фоновых задач с индивидуальными подтверждениями (ACK), приоритетами, отложенной доставкой и сложной маршрутизацией, где история после выполнения не нужна',
          'Для хранения недельной истории миллиардов кликов с последующей перемоткой (replay) в ClickHouse и ML-пайплайн',
          'Для замены аналитической колоночной базы данных на петабайтах данных',
          'Для хранения кэша профилей с доступом по произвольному ключу за 0.2 мс'
        ],
        answer: 0,
        explanation: 'RabbitMQ/SQS сильны в модели work queue (точечное отслеживание отдельных задач, приоритеты, гибкие exchanges), а Kafka — в высокоскоростной потоковой шине событий с независимыми читателями.'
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
