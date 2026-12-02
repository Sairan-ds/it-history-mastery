window.ITH_LESSONS['26-why-mongodb-was-invented'] = {
  lead: 'MongoDB появилась не из любви к хайпу, а из трёх конкретных болей веб-разработки конца 2000-х: многочасовых блокировок ALTER TABLE в MySQL, мучительного маппинга вложенных объектов через ORM и потолка одного мастера. Разберём честно её взлёт, провалы ранних версий и взросление с WiredTiger.',
  html: `
    <section class="lesson-section">
      <h2 id="startup-wall">Стена 2007–2009 годов: почему SQL вдруг стал тормозить разработку</h2>
      <p>К концу 2000-х интернет-проекты перестали релизиться раз в полгода. Стартапы выкатывали новые поля и фичи по три раза в неделю, а внутри приложений крутились сложные иерархические объекты: карточки товаров маркетплейса (у ноутбука — CPU и RAM, у кроссовок — размер и материал, у книги — ISBN), профили пользователей с массивами адресов и тегов, ленты событий.</p>
      <p>Именно здесь веб-команды на стеке LAMP (Linux, Apache, MySQL 5.0/5.1, PHP/Ruby/Python) врезались сразу в три жёсткие стены:</p>
      <ol>
        <li><strong>Мучительный <code>ALTER TABLE</code> на живом продакшене.</strong> В MySQL 5.0/5.1 добавление одного нового столбца в таблицу на 40 миллионов строк работало примитивно: база создавала полную копию таблицы рядом, переливала туда все строки и держала <strong>блокировку записи на часы</strong>. Удобных онлайн-миграторов вроде <code>gh-ost</code> ещё не было (а <code>pt-online-schema-change</code> появился позже и требовал танцев с триггерами). Каждое новое поле превращалось в ночное окно простоя.</li>
        <li><strong>Object-Relational Impedance Mismatch.</strong> В коде на Java, Ruby, Python или JavaScript заказ или резюме — это одно дерево объектов. В нормализованной реляционной базе его приходилось распиливать на 6–12 таблиц (<code>users</code>, <code>user_phones</code>, <code>user_addresses</code>, <code>user_skills</code>...). Чтобы просто показать профиль на экране, ORM (Hibernate, ActiveRecord) генерировал громоздкие JOIN или стрелял в базу проблемой <code>N + 1</code> запросов.</li>
        <li><strong>Потолок вертикального роста и страх ручного шардинга.</strong> Когда один сервер MySQL переставал тянуть трафик, команде приходилось руками резать базу на шарды в коде приложения (как делал LiveJournal или ранний Instagram), навсегда теряя удобные JOIN между шардами.</li>
      </ol>

      <div class="callout callout-accent">
        <div class="callout-title">Откуда взялись создатели MongoDB</div>
        <p>В 2007 году Дуайт Мерриман и Элиот Хоровиц (бывшие инженеры рекламной сети DoubleClick, которая к тому моменту отдавала 400 000 баннеров в секунду) основали компанию <strong>10gen</strong>. Они строили облачную платформу-конкурент Google App Engine, но быстро поняли: внешним разработчикам нужна не вся платформа, а её внутреннее документное хранилище. В 2009 году они выложили его в открытый код под именем <strong>MongoDB</strong> (от слова <em>hu<strong>mongo</strong>us</em> — «громадный»).</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="dead-ends">Тупиковые попытки внутри старого SQL</h2>
      <p>Прежде чем индустрия бросилась в документные базы, разработчики перепробовали три обходных пути прямо в MySQL и Oracle. Все три быстро превращали поддержку в ад:</p>
      <ul>
        <li><strong>Антипаттерн EAV (Entity-Attribute-Value).</strong> Для каталога с разными характеристиками товаров создавали таблицу из трёх колонок: <code>(product_id, attr_name, attr_value)</code>. Гибкость появлялась, но типы данных исчезали (всё лежало строками), а запрос «найти ноутбук с RAM ≥ 16 ГБ и ценой &lt; $1500» превращался в четырёхэтажный self-JOIN, который клал базу.</li>
        <li><strong>Свалка в колонке <code>TEXT</code> / <code>BLOB</code>.</strong> В таблицу добавляли поле <code>extra_data TEXT</code> и пихали туда сериализованный PHP-массив или сырую строку JSON. Доставать это целиком можно, а вот построить индекс по полю внутри такого текста в MySQL 5.1 или Postgres 8.4 было невозможно (полноценный индексируемый <code>JSONB</code> в PostgreSQL вышел только в <strong>2014 году</strong>, в версии 9.4!).</li>
        <li><strong>Разреженные таблицы на 200 колонок.</strong> Для каждого нового типа товара дописывали очередной <code>NULL</code>-столбец в общую таблицу. Строки раздувались, а каждый релиз снова упирался в <code>ALTER TABLE</code>.</li>
      </ul>
    </section>

    <section class="lesson-section">
      <h2 id="mongo-breakthrough">Прорыв MongoDB: храним объект так, как он живёт в коде</h2>
      <p>MongoDB сделала ставку на <strong>Developer Experience (DX)</strong> — скорость работы программиста. Вместо таблиц со строгими колонками она предложила коллекции документов в бинарном формате <strong>BSON</strong> (Binary JSON, с поддержкой дат, 64-битных чисел и бинарных буферов).</p>
      <p>Выгода на старте ощущалась мгновенно:</p>
      <ul>
        <li><strong>Никакого ORM-переводчика.</strong> Весь заказ с массивом позиций, адресом доставки и историей статусов лежит одним самодостаточным документом и читается с диска за одно обращение по <code>_id</code>, без шести JOIN.</li>
        <li><strong>Мгновенное добавление полей.</strong> Нужно добавить у нового типа товара поле <code>battery_wh</code>? Просто пишете его в новом документе. Никаких ночных блокировок <code>ALTER TABLE</code>.</li>
        <li><strong>Идеальная связка с JavaScript.</strong> В 2009–2013 годах взлетел Node.js. Стек <strong>MEAN/MERN</strong> (MongoDB, Express, Angular/React, Node.js) дал программисту один формат JSON от браузера до диска базы данных.</li>
        <li><strong>Встроенная репликация и шардинг «из коробки».</strong> Replica Sets автоматически переизбирали новый primary при падении мастера, а встроенный роутер <code>mongos</code> распределял коллекции по шардам без переписывания приложения.</li>
      </ul>

      <div class="widget-card" id="schemaCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Сравнение на практике: MySQL 5.1 vs MongoDB vs PostgreSQL JSONB</div>
            <div class="widget-subtitle">Выберите сценарий и объём таблицы, чтобы увидеть разницу в миграциях, запросах и модели данных</div>
          </div>
          <span class="badge badge-accent" id="schemaBadge">Каталог маркетплейса</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-sc="catalog">Каталог товаров (разные атрибуты)</button>
            <button type="button" class="tab-btn" data-sc="ledger">Финансовый биллинг и переводы</button>
            <button type="button" class="tab-btn" data-sc="events">Профили и телеметрия стартапа</button>
            <button type="button" class="tab-btn" data-sc="social">Социальные связи (many-to-many)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="rowsMlnRange">Размер таблицы / коллекции</label>
                <span class="calc-field-val" id="rowsMlnVal">40 млн строк</span>
              </div>
              <input type="range" id="rowsMlnRange" min="1" max="200" step="5" value="40" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="hetRange">Разнородность полей между записями</label>
                <span class="calc-field-val" id="hetVal">Высокая (75%)</span>
              </div>
              <input type="range" id="hetRange" min="0" max="100" step="5" value="75" />
            </div>
          </div>

          <div class="calc-metrics" id="schemaMetrics"></div>
          <div class="diagram-inspector" id="schemaDetails"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="honest-reality">Честная реальность продакшена: хайп, провалы 2009–2014 и спасение через WiredTiger</h2>
      <p>В 2010–2013 годах вокруг MongoDB разгорелась настоящая золотая лихорадка (мем «MongoDB is Web Scale» родился как ирония именно над тем временем). Сотни команд переносили на неё вообще всё подряд — включая банковские проводки и сложные реляционные ERP — и больно обжигались. Чтобы понимать MongoDB без мифов, нужно знать четыре реальных провала её ранних версий:</p>

      <div class="callout callout-trap">
        <div class="callout-title">Четыре реальные болезни ранней MongoDB (v1.x – v2.6)</div>
        <p><strong>1. Потеря записей по умолчанию (<code>w: 0</code>).</strong> До ноября 2012 года драйверы MongoDB по умолчанию работали в режиме «fire and forget»: метод <code>insert()</code> кидал пакет в TCP-сокет и тут же возвращал приложению <code>OK</code>, даже не дожидаясь ответа сервера. На бенчмарках это выглядело молниеносно, а в продакшене тихо теряло данные при ошибке диска или уникального индекса.</p>
        <p><strong>2. Движок MMAPv1 и глобальная блокировка.</strong> Первые версии просто отображали файлы базы в виртуальную память ОС (<code>mmap</code>). Любая запись ставила <strong>глобальный write lock на весь инстанс</strong> (позже его сузили до уровня базы, затем коллекции). Под пишущей нагрузкой потоки вставали в очередь, а файлы на диске фрагментировались и не возвращали место ОС. К тому же до версии 2.0 (2011) журнал восстановления (journaling) был выключен по умолчанию — сбой питания мог повредить базу.</p>
        <p><strong>3. Миф «Schemaless».</strong> Схема данных никуда не исчезает — она просто переезжает из базы (<em>schema-on-write</em>) в код приложения (<em>schema-on-read</em>). Через два года в одной коллекции оказывались документы четырёх разных поколений: где-то <code>price</code> — число, где-то строка <code>"19.99"</code>, где-то объект <code>{ amount, currency }</code>. Весь бэкенд обрастал десятками <code>if (doc.v2) ... else ...</code>.</p>
        <p><strong>4. Тесты Jepsen (Кайл Кингсбери, 2013 и 2015).</strong> Независимый аудит показал, что при сетевых разрывах и перевыборах primary старый протокол репликации MongoDB мог откатить (rollback) уже подтверждённые клиенту записи.</p>
      </div>

      <h3>Как MongoDB повзрослела: WiredTiger, Raft и транзакции</h3>
      <p>Команда MongoDB не стала прятать голову в песок и провела одну из самых сложных «пересадок сердца» в истории баз данных:</p>
      <ul>
        <li><strong>Покупка и внедрение WiredTiger (2014–2015, по умолчанию с v3.2).</strong> Старый MMAPv1 заменили на полноценный движок хранения с <strong>блокировками на уровне документа</strong>, многоверсионностью (MVCC), честным WAL-журналом и сжатием Snappy/Zstd (размер баз на диске сразу упал в 3–5 раз).</li>
        <li><strong>Новый протокол выборов (pv1, 2016)</strong> на идеях Raft и строгие гарантии <code>writeConcern: "majority"</code> + <code>readConcern: "majority"</code> закрыли старые дыры из отчётов Jepsen.</li>
        <li><strong>Многодокументные ACID-транзакции (v4.0 в 2018 и шардированные в v4.2 в 2019)</strong> и встроенная валидация <code>$jsonSchema</code> позволили задавать жёсткий контракт прямо на уровне коллекции, когда стартап вырастает из хаоса.</li>
      </ul>

      <p>Параллельно ответили и реляционные базы. В 2014 году <strong>PostgreSQL 9.4</strong> получил бинарный тип <code>JSONB</code> с индексами GIN, а MySQL 5.6/8.0 — онлайн-DDL без долгих блокировок. Значительная часть старых аргументов 2009 года («в SQL нельзя хранить гибкий JSON и больно менять схему») перестала действовать.</p>

      <div class="widget-card" id="decisionMatrixWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Матрица выбора (2020-е): PostgreSQL, Postgres + JSONB или MongoDB?</div>
            <div class="widget-subtitle">Отметьте реальные свойства вашей задачи — инструмент покажет честную рекомендацию без догм</div>
          </div>
          <span class="badge badge-emerald" id="decisionBadge">PostgreSQL</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls" style="gap: 12px;">
            <label class="inspector-cell" style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
              <input type="checkbox" id="chkJoins" checked style="margin-top: 3px;" />
              <span><strong>Сложные связи и аналитические JOIN</strong><br /><span style="font-size: 12px; color: var(--text-muted);">Много сущностей «многие-ко-многим», отчёты, строгие внешние ключи</span></span>
            </label>
            <label class="inspector-cell" style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
              <input type="checkbox" id="chkPoly" style="margin-top: 3px;" />
              <span><strong>Сильно разнородные вложенные документы</strong><br /><span style="font-size: 12px; color: var(--text-muted);">Карточки товаров, CMS-блоки, анкеты, конфиги с десятками вариаций</span></span>
            </label>
            <label class="inspector-cell" style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
              <input type="checkbox" id="chkShard" style="margin-top: 3px;" />
              <span><strong>Нужен встроенный горизонтальный шардинг (терабайты записи)</strong><br /><span style="font-size: 12px; color: var(--text-muted);">Данные не влезают на один мощный узел, нужен авто-ребаланс шардов</span></span>
            </label>
            <label class="inspector-cell" style="display: flex; align-items: flex-start; gap: 10px; cursor: pointer;">
              <input type="checkbox" id="chkTreeRead" style="margin-top: 3px;" />
              <span><strong>Доступ почти всегда по ключу агрегата целиком</strong><br /><span style="font-size: 12px; color: var(--text-muted);">Читаем и обновляем документ целиком (каталог, профиль, сессия)</span></span>
            </label>
          </div>
          <div class="calc-metrics" id="decisionMetrics" style="margin-bottom: 12px;"></div>
          <div class="calc-verdict" id="decisionVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Проверьте, умеете ли вы отделять реальные причины появления MongoDB от маркетинговых мифов и старых стереотипов.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 26</div>
            <div class="widget-subtitle">6 вопросов про схемы, ORM, MMAPv1, WiredTiger и JSONB</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: стена записи B-деревьев</h2>
      <p>Даже после перехода на WiredTiger, а также в PostgreSQL и MySQL, классический B+Tree индекс упирался в физику диска, когда система принимала миллионы коротких вставок в секунду (чаты, IoT-датчики, логи, метрики). Случайное обновление страниц на диске сжигало весь запас IOPS.</p>
      <p>В следующем уроке разберём структуру данных, которая пролежала на академической полке десять лет, а потом стала сердцем RocksDB, Cassandra и современных write-heavy хранилищ: <strong>LSM-деревья</strong>.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и представьте, что вы проектируете маркетплейс с нуля. Какие сущности вы положите в строгие реляционные таблицы, а какие — в документную модель или <code>JSONB</code>? Разберите конкретно: <em>карточка товара, остатки на складе, корзина, платёжная транзакция</em>.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Martin Kleppmann — «Designing Data-Intensive Applications», гл. 2 (Data Models and Query Languages)</strong> — самый взвешенный разбор документной и реляционной моделей, schema-on-read vs schema-on-write и локальности данных.</li>
        <li><strong>Kyle Kingsbury (Aphyr) — Jepsen: MongoDB (2013, 2015, 2020)</strong> — серия отчётов, показывающая реальную эволюцию надёжности MongoDB от ранних проблем к v4.2.</li>
        <li><strong>MongoDB Architecture Guide (WiredTiger Storage Engine)</strong> — устройство MVCC, документных блокировок и сжатия в современной MongoDB.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. SQL vs MongoDB vs Postgres JSONB Simulator */
    const scWidget = rootEl.querySelector('#schemaCompareWidget');
    if (scWidget) {
      let activeSc = 'catalog';
      const scenarios = {
        catalog: {
          badge: 'Каталог маркетплейса',
          joinsSql: 6,
          joinsMongo: 1,
          sqlModel: 'Таблица products + EAV (product_attributes) или 6 подтаблиц категорий. Чтение карточки собирает строки из нескольких таблиц.',
          mongoModel: 'Один документ товара с вложенным полем specs: { ram_gb: 32, screen: "14 OLED" }. Чтение по _id за 1 обращение.',
          pgJsonb: 'Таблица products (id, sku, price, stock_qty) + колонка specs JSONB с GIN-индексом. Строгие цены и гибкие характеристики в одной базе.'
        },
        ledger: {
          badge: 'Финансовый биллинг',
          joinsSql: 3,
          joinsMongo: 3,
          sqlModel: 'Строгие таблицы accounts и ledger_entries с внешними ключами, CHECK-ограничениями и ACID-транзакциями по умолчанию.',
          mongoModel: 'Приходится включать многодокументные транзакции (дорого по ресурсам) и вручную следить за ссылочной целостностью.',
          pgJsonb: 'Идеальная территория классического PostgreSQL. JSONB нужен разве что для сырого ответа платёжного шлюза в колонке audit_payload.'
        },
        events: {
          badge: 'Профили и телеметрия',
          joinsSql: 5,
          joinsMongo: 1,
          sqlModel: 'Частые релизы новых полей события требуют регулярных миграций схемы, а разбор вложенных массивов перегружает ORM.',
          mongoModel: 'Естественная модель: событие пишется как готовый JSON-документ, легко шардируется по user_id или времени.',
          pgJsonb: 'Хорошо работает на объёме до нескольких терабайт с партиционированием по дате; выше упирается в VACUUM и необходимость внешнего шардинга.'
        },
        social: {
          badge: 'Граф подписок и связей',
          joinsSql: 4,
          joinsMongo: 4,
          sqlModel: 'Таблицы связей (followers, likes, memberships) с индексами в обе стороны. Удобные перекрёстные выборки и подсчёты.',
          mongoModel: 'Документная модель проигрывает: нельзя бесконечно растить массив подписчиков внутри документа (лимит 16 МБ BSON), всё равно приходится выносить связи в отдельную коллекцию и делать $lookup.',
          pgJsonb: 'Реляционные таблицы связей проще и быстрее, чем искусственная денормализация в документах.'
        }
      };

      const btns = scWidget.querySelectorAll('.tab-btn');
      const rowsInput = scWidget.querySelector('#rowsMlnRange');
      const hetInput = scWidget.querySelector('#hetRange');
      const rowsVal = scWidget.querySelector('#rowsMlnVal');
      const hetVal = scWidget.querySelector('#hetVal');
      const badgeEl = scWidget.querySelector('#schemaBadge');
      const metricsEl = scWidget.querySelector('#schemaMetrics');
      const detailsEl = scWidget.querySelector('#schemaDetails');

      function renderSc() {
        const sc = scenarios[activeSc];
        const rowsM = Number(rowsInput.value);
        const het = Number(hetInput.value);

        rowsVal.textContent = `${rowsM} млн строк`;
        hetVal.textContent = het < 30 ? `Низкая (${het}%)` : het < 70 ? `Средняя (${het}%)` : `Высокая (${het}%)`;
        badgeEl.textContent = sc.badge;

        // Rough historical MySQL 5.1 blocking ALTER TABLE time (~3.5 min per 1M rows on 2008 HDD)
        const lockMinutes = Math.round(rowsM * 3.2);
        const lockLabel = lockMinutes >= 60 ? `~${(lockMinutes / 60).toFixed(1)} ч блокировки` : `~${lockMinutes} мин`;

        const mongoFit =
          activeSc === 'ledger' || activeSc === 'social'
            ? 'Слабый выбор'
            : het >= 55 || rowsM >= 80
            ? 'Сильный выбор'
            : 'Умеренный';

        const pgFit =
          activeSc === 'ledger' || activeSc === 'social'
            ? 'Лучший выбор'
            : rowsM >= 120 && het >= 60
            ? 'Потребует шардинга'
            : 'Отлично (JSONB)';

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">MySQL 5.1 (2008) ALTER TABLE</div>
            <div class="metric-value" style="font-size: 16px;">${lockLabel}</div>
            <div class="metric-hint">копирование таблицы под локом</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">MongoDB (WiredTiger)</div>
            <div class="metric-value" style="font-size: 16px;">${mongoFit}</div>
            <div class="metric-hint">~${sc.joinsMongo} ${sc.joinsMongo === 1 ? 'чтение' : sc.joinsMongo < 5 ? 'чтения' : 'чтений'} на агрегат</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Современный PostgreSQL</div>
            <div class="metric-value" style="font-size: 16px;">${pgFit}</div>
            <div class="metric-hint">Online ADD COLUMN (~мс)</div>
          </div>
        `;

        detailsEl.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">Как ложится сценарий «${sc.badge}»</div>
          </div>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Классический SQL / ORM (2008)</div>
              <div>${sc.sqlModel}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">MongoDB (Документная модель)</div>
              <div>${sc.mongoModel}</div>
            </div>
          </div>
          <div class="inspector-cell" style="margin-top: 10px;">
            <div class="inspector-cell-label" style="color: var(--cobalt);">Гибрид наших дней: PostgreSQL + JSONB</div>
            <div>${sc.pgJsonb}</div>
          </div>
        `;
      }

      btns.forEach((b) =>
        b.addEventListener('click', () => {
          activeSc = b.dataset.sc;
          btns.forEach((x) => x.classList.toggle('active', x === b));
          renderSc();
        })
      );
      [rowsInput, hetInput].forEach((el) => el.addEventListener('input', renderSc));
      renderSc();
    }

    /* 2. Modern Decision Matrix */
    const dmWidget = rootEl.querySelector('#decisionMatrixWidget');
    if (dmWidget) {
      const chkJoins = dmWidget.querySelector('#chkJoins');
      const chkPoly = dmWidget.querySelector('#chkPoly');
      const chkShard = dmWidget.querySelector('#chkShard');
      const chkTreeRead = dmWidget.querySelector('#chkTreeRead');
      const badge = dmWidget.querySelector('#decisionBadge');
      const dmMetrics = dmWidget.querySelector('#decisionMetrics');
      const verdict = dmWidget.querySelector('#decisionVerdict');

      function renderDecision() {
        const joins = chkJoins.checked;
        const poly = chkPoly.checked;
        const shard = chkShard.checked;
        const tree = chkTreeRead.checked;

        const clamp = (v) => Math.max(10, Math.min(100, v));
        const pgScore = clamp(70 + (joins ? 25 : 0) - (poly ? 25 : 0) - (shard ? 30 : 0) - (tree ? 5 : 0));
        const jsonbScore = clamp(65 + (joins ? 20 : 0) + (poly ? 25 : 0) - (shard ? 25 : 0) + (tree ? 5 : 0));
        const mongoScore = clamp(40 - (joins ? 25 : 0) + (poly ? 25 : 0) + (shard ? 30 : 0) + (tree ? 15 : 0));

        const activeFlags = [];
        if (joins) activeFlags.push('сложные JOIN');
        if (poly) activeFlags.push('разнородные поля');
        if (shard) activeFlags.push('авто-шардинг');
        if (tree) activeFlags.push('чтение агрегата целиком');
        const flagsSummary = activeFlags.length
          ? `<div style="margin-top: 8px; font-size: 12.5px; color: var(--text-secondary);">Учтено (${activeFlags.length}/4): ${activeFlags.join(' · ')}.</div>`
          : '<div style="margin-top: 8px; font-size: 12.5px; color: var(--text-secondary);">Особые ограничения не выбраны (базовый профиль веб-приложения).</div>';

        dmMetrics.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Классический PostgreSQL</div>
            <div class="metric-value">${pgScore} / 100</div>
            <div class="metric-hint">${joins ? 'силён на связях' : 'избыточен под чистые документы'}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">PostgreSQL + JSONB</div>
            <div class="metric-value">${jsonbScore} / 100</div>
            <div class="metric-hint">${shard ? 'упирается в 1 primary' : 'гибрид таблиц и JSON'}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">MongoDB (WiredTiger)</div>
            <div class="metric-value">${mongoScore} / 100</div>
            <div class="metric-hint">${joins ? 'дорогой $lookup' : 'родная модель агрегатов'}</div>
          </div>
        `;

        if (joins && shard) {
          badge.className = 'badge badge-violet';
          badge.textContent = 'PostgreSQL (Citus) или NewSQL';
          verdict.innerHTML =
            '<strong>Рекомендация: распределённый SQL (PostgreSQL + Citus, CockroachDB или YugabyteDB).</strong> Когда нужны одновременно строгие связи/JOIN и горизонтальный шардинг на много узлов, документная модель заставит вас дублировать данные и мучиться с $lookup. Подробнее про этот класс систем — в Уроке 29.' +
            flagsSummary;
        } else if (!joins && shard) {
          badge.className = 'badge badge-accent';
          badge.textContent = 'MongoDB (WiredTiger + Sharding)';
          verdict.innerHTML =
            `<strong>Рекомендация: MongoDB (с $jsonSchema и writeConcern: majority).</strong> Без тяжёлых кросс-табличных JOIN встроенный шардинг MongoDB даёт чистый горизонтальный рост записи${poly || tree ? ', а документная модель идеально ложится на ваши агрегаты' : ' — даже при стабильной схеме'}.` +
            flagsSummary;
        } else if (joins && poly && !shard) {
          badge.className = 'badge badge-cobalt';
          badge.textContent = 'PostgreSQL + JSONB';
          verdict.innerHTML =
            `<strong>Рекомендация: PostgreSQL + колонка JSONB с GIN-индексом.</strong> Вы получаете и строгие связи/ACID для ядра бизнеса (заказы, деньги, пользователи), и гибкость JSON для разнородных атрибутов в одной базе${tree ? '; горячий агрегат можно отдавать целиком одним SELECT' : ''}.` +
            flagsSummary;
        } else if (!joins && poly && tree) {
          badge.className = 'badge badge-accent';
          badge.textContent = 'MongoDB или Postgres JSONB';
          verdict.innerHTML =
            '<strong>Сильный профиль для MongoDB (или PostgreSQL JSONB).</strong> Документы разнородны, читаются целиком по ключу и не требуют сложных JOIN. MongoDB даст прямой синтаксис агрегаций и простой путь к шардингу; PostgreSQL + JSONB оставит запас под будущие отчёты.' +
            flagsSummary;
        } else if (!joins && poly && !tree) {
          badge.className = 'badge badge-cobalt';
          badge.textContent = 'PostgreSQL JSONB или MongoDB';
          verdict.innerHTML =
            '<strong>Рекомендация: PostgreSQL + JSONB (или MongoDB с составными индексами).</strong> Разнородные поля просят документный формат, но раз данные часто запрашиваются частями, а не целиком, гибридная таблица Postgres с индексами по JSONB упростит фильтрацию.' +
            flagsSummary;
        } else if (!joins && !poly && tree) {
          badge.className = 'badge badge-emerald';
          badge.textContent = 'PostgreSQL или MongoDB';
          verdict.innerHTML =
            '<strong>Чтение агрегатов целиком при стабильной схеме:</strong> подойдут оба варианта. MongoDB уменьшит число таблиц и избавит от ORM-сборки, а PostgreSQL даст строгие типы колонок и меньше неожиданностей при эволюции продукта.' +
            flagsSummary;
        } else if (joins && !poly && !shard) {
          badge.className = 'badge badge-emerald';
          badge.textContent = 'Классический PostgreSQL';
          verdict.innerHTML =
            `<strong>Рекомендация: стандартный PostgreSQL.</strong> При сложных связях, стабильной схеме и умеренном масштабе реляционная база даёт строгие типы, надёжный планировщик и транзакции${tree ? ' (для чтения агрегатов целиком достаточно view или денормализованного кэша)' : ''}.` +
            flagsSummary;
        } else {
          badge.className = 'badge badge-emerald';
          badge.textContent = 'PostgreSQL (базовый старт)';
          verdict.innerHTML =
            '<strong>Базовый выбор по умолчанию — PostgreSQL.</strong> Без явной нужды в авто-шардинге или сильно разнородных документах реляционная база оставляет максимум свободы на будущее и не усложняет эксплуатацию.' +
            flagsSummary;
        }
      }

      [chkJoins, chkPoly, chkShard, chkTreeRead].forEach((el) => el.addEventListener('change', renderDecision));
      renderDecision();
    }

    /* 3. Quiz (balanced answers: [2, 0, 3, 1, 2, 0] -> 0:2, 1:1, 2:2, 3:1 — let's check: 0,1,2,3 all used!) */
    const quizData = [
      {
        q: '1. Какая конкретная техническая боль MySQL 5.0/5.1 в конце 2000-х подтолкнула стартапы к переходу на MongoDB?',
        options: [
          'MySQL не умела сохранять текстовые строки в кодировке UTF-8',
          'MySQL требовала покупать лицензию за миллион долларов для каждого разработчика',
          'Команда ALTER TABLE на больших таблицах часами копировала данные под блокировкой записи, а ORM дробил вложенные объекты на множество таблиц',
          'В MySQL нельзя было создать больше двух таблиц в одной базе данных'
        ],
        answer: 2,
        explanation: 'Длинные блокирующие миграции схемы и несоответствие вложенных объектов кода плоским таблицам (impedance mismatch) напрямую тормозили темп релизов в веб-стартапах.'
      },
      {
        q: '2. Почему утверждение «MongoDB — база без схемы (schemaless)» на практике оказалось опасным мифом?',
        options: [
          'Схема данных не исчезает, а переезжает в код приложения (schema-on-read): без дисциплины в одной коллекции накапливаются несовместимые версии документов',
          'Потому что MongoDB на самом деле запрещает добавлять новые поля без перезапуска сервера',
          'Потому что MongoDB внутри автоматически переводит все документы в формат CSV',
          'Потому что BSON ограничивает документ ровно пятью полями'
        ],
        answer: 0,
        explanation: 'Приложение всё равно ожидает определённые поля и типы. Если базу не валидировать (например, через $jsonSchema), код превращается в нагромождение проверок старых форматов.'
      },
      {
        q: '3. Почему в ранней MongoDB (до конца 2012 года) бенчмарки вставки казались фантастически быстрыми, а в продакшене пропадали записи?',
        options: [
          'Потому что база хранила все данные исключительно в браузере пользователя',
          'Потому что MongoDB случайно удаляла каждую десятую запись для экономии места',
          'Потому что драйверы сжимали документы с потерей качества как JPEG',
          'Потому что по умолчанию действовал режим подтверждения w: 0 (fire and forget) — драйвер возвращал успех, не дожидаясь ответа сервера о записи'
        ],
        answer: 3,
        explanation: 'Режим w: 0 не ждал подтверждения от сервера. Из-за этого клиент не узнавал ни о сетевых обрывах, ни об ошибках записи, пока дефолт не поменяли на w: 1 (а позже на majority).'
      },
      {
        q: '4. Какое изменение 2015 года (версия 3.2) сняло проклятие глобальной блокировки и превратило MongoDB в зрелую промышленную БД?',
        options: [
          'Отказ от формата BSON в пользу XML',
          'Замена старого движка MMAPv1 на WiredTiger с блокировками на уровне документа, MVCC и сжатием на диске',
          'Переписывание MongoDB на языке PHP',
          'Удаление поддержки репликации ради ускорения одного сервера'
        ],
        answer: 1,
        explanation: 'MMAPv1 держал грубую блокировку на запись и сильно фрагментировал диск. Переход на WiredTiger дал конкурентную запись на уровне документов, нормальный WAL и 3–5× сжатие.'
      },
      {
        q: '5. Почему документная модель плохо подходит для классических связей «многие-ко-многим» (например, граф подписчиков или сложный учёт ролей)?',
        options: [
          'Потому что в JSON нельзя записывать числовые идентификаторы',
          'Потому что MongoDB не поддерживает индексы по массивам',
          'Встроенные массивы не могут расти бесконечно (лимит документа 16 МБ), а вынос связей в отдельные коллекции возвращает проблему ручных JOIN ($lookup) и дублирования данных',
          'Потому что документные БД работают только с локальными файлами без сети'
        ],
        answer: 2,
        explanation: 'Документная модель выигрывает на древовидных агрегатах (1-to-few). Как только связи становятся сетевыми (many-to-many), реляционная модель оказывается проще и надёжнее.'
      },
      {
        q: '6. Какое событие в мире реляционных БД 2014 года отняло у MongoDB значительную часть аудитории, которой просто требовалась гибкая схема?',
        options: [
          'Появление бинарного типа JSONB и GIN-индексов в PostgreSQL 9.4 (вместе с развитием онлайн-DDL в MySQL)',
          'Отказ PostgreSQL от языка SQL',
          'Закрытие исходного кода Node.js',
          'Запрет формата JSON в современных браузерах'
        ],
        answer: 0,
        explanation: 'PostgreSQL JSONB позволил хранить и быстро индексировать разнородные JSON-документы прямо рядом с обычными транзакционными таблицами, не поднимая второй тип БД.'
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
