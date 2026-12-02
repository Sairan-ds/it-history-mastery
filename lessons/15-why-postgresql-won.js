window.ITH_LESSONS['15-why-postgresql-won'] = {
  lead: 'Ещё в 2005 году PostgreSQL считали медленным академическим динозавром, проигравшим MySQL. Спустя пятнадцать лет он стал базой по умолчанию почти для всех новых сервисов — от финтеха до AI-стартапов. Разбираем, почему сработала ставка 1986 года, чем Postgres реально лучше конкурентов и за какие врождённые слабости он заставляет платить в продакшене.',
  html: `
    <section class="lesson-section">
      <h2 id="postgres-wall">Стена 2010-х: зоопарк баз данных и тень одного корпоративного хозяина</h2>
      <p>В начале 2000-х PostgreSQL действительно уступал MySQL в вебе. У него не было простой встроенной репликации из коробки, на примитивных <code>SELECT</code> без транзакций он отставал от MyISAM, а хостинги массово ставили LAMP с MySQL. Инженеры шутили, что на Postgres работают университеты и картографы, а весь реальный бизнес живёт на MySQL и Oracle.</p>
      <p>Между 2010 и 2020 годами индустрия упёрлась одновременно в две стены, которые полностью перевернули расклад:</p>
      <ol>
        <li><strong>Политический и лицензионный тупик.</strong> В 2010 году MySQL оказался в руках Oracle. Часть корпоративных функций уехала в платную Enterprise-версию, сообщество раскололось между MySQL и MariaDB. Спустя несколько лет похожая история повторилась и в мире NoSQL: MongoDB (SSPL), Elastic и Redis один за другим сменили открытые лицензии на ограничительные, чтобы закрыть дорогу облачным провайдерам.</li>
        <li><strong>Усталость от «зоопарка хранилищ».</strong> Под влиянием моды на микросервисы и NoSQL обычный стартап из десяти человек внезапно оказывался с пятью базами сразу: MySQL под заказы, MongoDB под карточки товаров с разными полями, Elasticsearch под поиск, Redis под очереди и кэш, а с 2023 года ещё и отдельная векторная БД под эмбеддинги ИИ. Половина инженерного времени уходила на двойную запись, синхронизацию, рассинхрон данных, бэкапы и дежурства по ночам.</li>
      </ol>
      <p>Командам понадобилась одна свободная, никем не захваченная база с честным ACID, которая закроет 90% задач среднего и крупного проекта без разноса данных по пяти разным кластерам. И внезапно выяснилось, что такой движок уже тридцать лет стоит рядом — его фундамент заложили в Беркли ещё в 1986 году.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Почему «скучная» победа оказалась самой прочной</div>
        <p>PostgreSQL не победил одним рекламным трюком. Сошлись сразу четыре силы: расширяемое ядро Стоунбрейкера из 1986 года, пермиссивная лицензия без единого владельца, серия переломных фич (особенно <code>JSONB</code>, GIN/GiST и логическая репликация) и миллиарды долларов инвестиций от облачных провайдеров, которые смогли безопасно строить сервисы на общем открытом коде.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="stonebraker-1986">Ставка 1986 года: как Майкл Стоунбрейкер спроектировал ядро-конструктор</h2>
      <p>После проекта Ingres (Урок 12) профессор Беркли <strong>Майкл Стоунбрейкер</strong> в 1986 году опубликовал статью <em>«The Design of POSTGRES»</em> (Post-Ingres). Его главная мысль опередила рынок на три десятилетия: в реляционных базах 1980-х типы данных и индексы были намертво вшиты в C-код ядра. База знала числа, строки и даты, но если учёным требовались географические полигоны, временные интервалы или массивы — приходилось либо пихать всё в сырой <code>BLOB</code>, либо писать новую СУБД с нуля.</p>
      <p>Стоунбрейкер сделал ядро Postgres <strong>управляемым системными каталогами (<code>pg_catalog</code>)</strong>. Типы данных, операторы, функции, правила агрегации и даже сами <strong>методы доступа к индексам (Index Access Methods)</strong> вынесли за чистый интерфейс расширений. Когда в 1995–1996 годах Эндрю Ю и Джолли Чен заменили академический язык POSTQUEL на стандартный SQL, проект стал называться <strong>PostgreSQL</strong> — и унаследовал эту модульную архитектуру целиком.</p>
      <p>Именно инженерное решение 1986 года объясняет феномен 2015–2026 годов:</p>
      <ul>
        <li><strong>PostGIS (2001+):</strong> превратил Postgres в мировой стандарт геоинформационных систем — на нём работают картографические сервисы, логистика и такси.</li>
        <li><strong>Индексы GiST и GIN (Олег Бартунов и Фёдор Сигаев):</strong> обобщённые деревья поиска и инвертированные индексы, встроенные прямо в ядро. Они открыли быстрый полнотекстовый поиск, триграммы (<code>pg_trgm</code>), массивы и индексирование вложенного JSON.</li>
        <li><strong>TimescaleDB и Citus:</strong> расширения, которые без форка самого Postgres добавили временные ряды (гипертаблицы) и распределённый шардинг.</li>
        <li><strong>pgvector (2021–2026):</strong> когда случился бум LLM и RAG, в PostgreSQL за считаные месяцы добавили тип <code>vector</code> и графовый индекс HNSW — командам не пришлось тащить отдельную векторную БД ради пары миллионов эмбеддингов.</li>
      </ul>

      <div class="widget-card" id="pgArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Архитектура расширяемости PostgreSQL (наследие 1986 года)</div>
            <div class="widget-subtitle">Кликните по любому слою ядра, чтобы увидеть, как он позволяет добавлять JSONB, PostGIS и pgvector</div>
          </div>
          <span class="badge badge-cobalt">Core + Catalog + Access Methods</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 190" role="img" aria-label="Схема расширяемого ядра PostgreSQL">
              <defs>
                <marker id="pgArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="146" y1="92" x2="178" y2="92" marker-end="url(#pgArrow)" />
                <line class="svg-arrow" x1="322" y1="92" x2="354" y2="92" marker-end="url(#pgArrow)" />
                <line class="svg-arrow" x1="510" y1="92" x2="542" y2="92" marker-end="url(#pgArrow)" />
              </g>

              <g class="svg-node active" data-node="planner" tabindex="0">
                <rect x="14" y="42" width="132" height="100" rx="10" />
                <text class="node-label" x="80" y="76" text-anchor="middle">Parser &amp; Planner</text>
                <text class="node-sub" x="80" y="96" text-anchor="middle">Строгий SQL,</text>
                <text class="node-sub" x="80" y="112" text-anchor="middle">CTE, Windows</text>
              </g>

              <g class="svg-node" data-node="catalog" tabindex="0">
                <rect x="180" y="42" width="142" height="100" rx="10" />
                <text class="node-label" x="251" y="76" text-anchor="middle">pg_catalog + API</text>
                <text class="node-sub" x="251" y="96" text-anchor="middle">Новые типы,</text>
                <text class="node-sub" x="251" y="112" text-anchor="middle">операторы, языки</text>
              </g>

              <g class="svg-node" data-node="indexes" tabindex="0">
                <rect x="356" y="42" width="154" height="100" rx="10" />
                <text class="node-label" x="433" y="76" text-anchor="middle">Index Methods</text>
                <text class="node-sub" x="433" y="96" text-anchor="middle">B-Tree · GIN · GiST</text>
                <text class="node-sub" x="433" y="112" text-anchor="middle">BRIN · HNSW</text>
              </g>

              <g class="svg-node" data-node="heap" tabindex="0">
                <rect x="544" y="42" width="220" height="100" rx="10" />
                <text class="node-label" x="654" y="76" text-anchor="middle">Heap + MVCC + WAL</text>
                <text class="node-sub" x="654" y="96" text-anchor="middle">Версии строк в таблице,</text>
                <text class="node-sub" x="654" y="112" text-anchor="middle">Autovacuum и репликация</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="pgArchInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="governance-and-milestones">Лицензия без хозяина и переломные релизы 2010–2024</h2>
      <p>Инженерная архитектура могла остаться нишевой, если бы не модель управления проектом. PostgreSQL не принадлежит ни одной корпорации. Её развивает независимое сообщество (PostgreSQL Global Development Group), где конкурирующие компании — Amazon, Microsoft, Google, EnterpriseDB, Fujitsu, Yandex, Cybertec, Neon — держат штатных коммиттеров. Никто не может в одиночку перелицензировать код или спрятать нужную фичу за корпоративный пейволл.</p>
      <p><strong>Лицензия PostgreSQL</strong> близка к MIT/BSD: бери код, встраивай, дорабатывай, запускай облачный сервис — без GPL-вирусности и без юридических войн. Результат: когда мир переехал в облака, все гиперскейлеры (AWS RDS/Aurora, Google Cloud SQL/AlloyDB, Azure, Supabase, Neon) сделали Postgres витринным продуктом и начали возвращать оптимизации обратно в ядро.</p>
      <p>Параллельно команда ядра методично закрывала исторические пробелы, из-за которых Postgres когда-то проигрывал MySQL и MongoDB:</p>
      <ul>
        <li><strong>2009–2010 (Postgres 8.4 → 9.0):</strong> появились оконные функции, рекурсивные CTE и долгожданная <strong>встроенная потоковая репликация (Streaming Replication + Hot Standby)</strong>. Аргумент «в MySQL репликация проще» перестал работать.</li>
        <li><strong>2014 (Postgres 9.4 — переломный момент):</strong> вышел бинарный тип <strong><code>JSONB</code></strong> с поддержкой GIN-индексов. Стартапы вдруг обнаружили, что могут хранить гибкие полуструктурированные документы рядом с жёсткими транзакционными таблицами — и при этом быстрее и надёжнее, чем в тогдашней MongoDB.</li>
        <li><strong>2016–2017 (Postgres 9.6 → 10):</strong> добавили параллельное выполнение запросов на нескольких ядрах CPU, декларативное партиционирование и <strong>логическую репликацию</strong> (обновление мажорных версий с минимальным простоем и CDC-стриминг в Kafka).</li>
        <li><strong>2020–2025 (Postgres 13–17):</strong> дедупликация B-Tree индексов, ускорение <code>VACUUM</code>, <code>SQL/JSON</code> и массовый приход <code>pgvector</code> для AI-приложений.</li>
      </ul>

      <div class="widget-card" id="pgKnifeWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">«Швейцарский нож» PostgreSQL: соберите стек своего проекта</div>
            <div class="widget-subtitle">Включайте требования системы — смотрите, сколько отдельных БД заменяет Postgres и где его реальный потолок</div>
          </div>
          <span class="badge badge-emerald" id="pgKnifeBadge">Выбрано: 3 задачи</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="pgKnifeToggles">
            <button type="button" class="tab-btn active" data-feat="oltp">Транзакции OLTP</button>
            <button type="button" class="tab-btn active" data-feat="json">Гибкий JSON / каталоги</button>
            <button type="button" class="tab-btn active" data-feat="fts">Поиск по тексту</button>
            <button type="button" class="tab-btn" data-feat="geo">Карты и гео-поиск</button>
            <button type="button" class="tab-btn" data-feat="ts">Метрики / Time-Series</button>
            <button type="button" class="tab-btn" data-feat="vec">AI / RAG векторы</button>
            <button type="button" class="tab-btn" data-feat="queue">Фоновые очереди</button>
          </div>

          <div class="calc-metrics" id="pgKnifeMetrics"></div>
          <div class="table-wrap" style="margin: 14px 0;">
            <table>
              <thead>
                <tr>
                  <th>Задача</th>
                  <th>Отдельная БД в «зоопарке»</th>
                  <th>Как закрывает PostgreSQL</th>
                  <th>Когда пора выносить отдельно</th>
                </tr>
              </thead>
              <tbody id="pgKnifeTable"></tbody>
            </table>
          </div>
          <div class="calc-verdict" id="pgKnifeVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="honest-tradeoffs">Честная цена архитектуры: за что инженеры ругают PostgreSQL</h2>
      <p>Популярность легко превратить в культ, но взрослый инженер обязан знать слабые места инструмента. У PostgreSQL есть три врождённых архитектурных минуса — и все они напрямую вытекают из его дизайна:</p>

      <h3>1. MVCC прямо внутри таблицы: Bloat, Write Amplification и знаменитый уход Uber (2016)</h3>
      <p>В MySQL (InnoDB) и Oracle старые версии изменённых строк складываются в отдельный <strong>Undo Log</strong>, а новая версия пишется на место старой (in-place update). В PostgreSQL всё устроено иначе: при каждом <code>UPDATE</code> старая строка остаётся лежать на месте с пометкой «мертва для будущих транзакций», а новая версия дописывается в таблицу как новая физическая запись (tuple).</p>
      <p>Отсюда растут три реальные головные боли продакшена:</p>
      <ul>
        <li><strong>Раздувание таблиц (Bloat) и нагрузка <code>autovacuum</code>:</strong> мёртвые версии строк (dead tuples) не исчезают сами — их должен вычищать фоновый процесс <code>autovacuum</code>. Если какая-то транзакция зависла открытой (<code>idle in transaction</code>) на три часа, <code>VACUUM</code> не имеет права удалить ни одной мёртвой строки моложе этой транзакции, и таблица раздувается в разы.</li>
        <li><strong>Write Amplification на вторичных индексах:</strong> в Postgres вторичные индексы указывают прямо на физический адрес строки (<code>ctid</code>: номер страницы и слота). Если вы обновили индексированное поле (или на странице не хватило места для оптимизации <strong>HOT-update</strong>), новая версия получает новый <code>ctid</code> — и Postgres обязан обновить <em>все</em> вторичные индексы таблицы, даже те, чьи столбцы вообще не менялись! Именно эта проблема (плюс тяжёлое обновление мажорных версий) стала главной причиной громкой статьи Uber 2016 года «Why Uber Engineering Switched from Postgres to MySQL».</li>
        <li><strong>Переполнение счётчика транзакций (Transaction ID Wraparound):</strong> идентификатор транзакции (<code>XID</code>) в заголовке строки исторически 32-битный (~4 млрд значений, рабочее окно ~2 млрд). Если на огромной высоконагруженной таблице <code>autovacuum</code> не успевает вовремя «замораживать» старые строки, база принудительно останавливает запись ради спасения данных от видимого «отката в прошлое».</li>
      </ul>

      <div class="widget-card" id="mvccBloatWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор MVCC в PostgreSQL: HOT-update, Bloat и Autovacuum</div>
            <div class="widget-subtitle">Покрутите число обновлений строки, тип колонки и зависшую транзакцию — посмотрите на цену UPDATE</div>
          </div>
          <span class="badge badge-rose" id="bloatStatusBadge">HOT-оптимизация активна</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="bloatModeTabs">
            <button type="button" class="tab-btn active" data-bmode="hot">Колонка НЕ в индексе (HOT-update)</button>
            <button type="button" class="tab-btn" data-bmode="indexed">Колонка в индексе (сценарий Uber)</button>
          </div>
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="bloatUpdates">Число повторных UPDATE одной строки (до запуска VACUUM)</label>
                <span class="calc-field-val" id="bloatUpdatesVal">10 обновлений</span>
              </div>
              <input type="range" id="bloatUpdates" min="1" max="40" step="1" value="10" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="bloatIndexes">Число вторичных индексов на таблице</label>
                <span class="calc-field-val" id="bloatIndexesVal">5 индексов</span>
              </div>
              <input type="range" id="bloatIndexes" min="1" max="12" step="1" value="5" />
            </div>
          </div>
          <div style="margin-bottom: 14px;">
            <button type="button" class="btn btn-sm btn-secondary" id="bloatIdleToggle">Длинная транзакция (idle in transaction): ВЫКЛ</button>
          </div>
          <div class="calc-metrics" id="bloatMetrics"></div>
          <div class="calc-verdict" id="bloatVerdict"></div>
        </div>
      </div>

      <h3>2. Модель «один процесс ОС на соединение»</h3>
      <p>В отличие от многопоточного MySQL, PostgreSQL исторически делает <code>fork()</code> нового процесса операционной системы на каждое клиентское подключение. Один процесс съедает 5–10 МБ памяти и нагружает планировщик ядра при переключениях контекста. Попытка открыть 3 000 прямых соединений от микросервисов мгновенно роняет сервер — поэтому в реальном продакшене перед PostgreSQL почти всегда ставят пулер соединений вроде <strong>PgBouncer</strong> или <strong>Odyssey</strong> (а в самом ядре сейчас идёт многолетний переезд на многопоточную архитектуру).</p>

      <h3>3. Отсутствие встроенного автошардинга и тяжёлая аналитика</h3>
      <p>PostgreSQL блестяще масштабируется вертикально и по чтению (через read-реплики), но если вам нужно записывать миллионы событий телеметрии в секунду на десятках серверов или крутить аналитические сканы по десяткам терабайт сырых логов, строковый OLTP-движок упрётся в потолок. Для этих задач существуют колоночные БД (ClickHouse, DuckDB — Урок 17) и распределённые хранилища (Уроки 24–26).</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, умеете ли вы объяснить феномен PostgreSQL без рекламных лозунгов — через его архитектуру, лицензию и компромиссы.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 15</div>
            <div class="widget-subtitle">6 вопросов об идее 1986 года, лицензии, JSONB, MVCC bloat и PgBouncer</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>Мы увидели, почему PostgreSQL стал точкой сборки для современной разработки и где проходят границы его конструкции. В следующих двух уроках этой эпохи разберём механизмы, о которых мы только что упомянули вскользь:</p>
      <ol>
        <li><strong>Как работают оптимизатор запросов и MVCC внутри (Урок 16):</strong> почему планировщик иногда внезапно выбирает катастрофический план и какую коварную аномалию (Write Skew) допускает Snapshot Isolation в Postgres и Oracle.</li>
        <li><strong>Почему строковые БД (и Postgres, и MySQL) падают от тяжёлой аналитики (Урок 17):</strong> как простой поворот таблицы на 90 градусов породил колоночную революцию Vertica, Parquet и ClickHouse.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите реальную архитектурную развилку: <em>ваш стартап запускает сервис доставки еды — нужны заказы с оплатой, каталог меню с разными опциями блюд, поиск ресторанов по радиусу 3 км на карте и простой поиск по названию. Какие конкретные возможности и расширения PostgreSQL закроют всё это на одной базе, и какие две обязательные меры гигиены (пулер + мониторинг) вы настроите с первого дня?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Michael Stonebraker &amp; Lawrence A. Rowe — «The Design of POSTGRES» (SIGMOD 1986)</strong> — исходная статья, заложившая расширяемые типы, каталоги и индексы.</li>
        <li><strong>Joseph M. Hellerstein — «Looking Back at Postgres» (2019)</strong> — ретроспективный разбор, какие идеи 1986 года выстрелили, а какие пришлось переделать.</li>
        <li><strong>Evan Klitzke (Uber Engineering) — «Why Uber Engineering Switched from Postgres to MySQL» (2016)</strong> — знаменитый разбор реальных границ MVCC и write amplification в PostgreSQL.</li>
        <li><strong>Егор Рогов — «PostgreSQL 14/16 изнутри» (Postgres Professional)</strong> — одна из лучших в мире книг по внутреннему устройству MVCC, VACUUM, буферного кэша и индексов.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Stonebraker Extensibility Core SVG Inspector */
    const pgNodes = {
      planner: {
        title: 'Парсер, переписыватель и стоимостной планировщик (Planner)',
        badge: 'Строгий стандарт SQL',
        role: 'Проверяет синтаксис и типы без молчаливых «подгонок», поддерживает CTE, оконные функции, частичные и функциональные индексы, а затем оценивает десятки планов по статистике таблиц.',
        why: 'Благодаря открытым метаданным расширений планировщик умеет оценивать стоимость даже пользовательских операторов (например, дистанции PostGIS <-> или косинусного расстояния pgvector).',
        tradeoff: 'Зависимость от актуальности статистики (ANALYZE). Если распределение данных сильно перекошено или столбцы скоррелированы, планировщик может промахнуться с оценкой строк и выбрать неудачный Nested Loop.'
      },
      catalog: {
        title: 'Системные каталоги (pg_catalog) и Extension API',
        badge: 'Идея Стоунбрейкера 1986 года',
        role: 'Все типы данных (int4, jsonb, geometry, vector), операторы (@>, <->), касты и функции описаны в таблицах каталога, а не захардкожены в компиляторе ядра.',
        why: 'Команда <code>CREATE EXTENSION postgis</code> или <code>CREATE EXTENSION vector</code> регистрирует новые типы и C/Rust-функции прямо в работающей базе без форка самого PostgreSQL.',
        tradeoff: 'Расширения работают внутри адресного пространства процесса БД — баг с памятью в стороннем C-расширении способен уронить весь сервер (поэтому управляемые облака разрешают только проверенный белый список расширений).'
      },
      indexes: {
        title: 'Методы доступа к индексам (B-Tree, GIN, GiST, SP-GiST, BRIN, HNSW)',
        badge: 'Разные индексы под разные задачи',
        role: 'B-Tree хорош только для линейного порядка (<, =, >). Postgres позволяет подключать принципиально разные деревья и графы через единый интерфейс Index Access Method.',
        why: 'GIN ускоряет поиск внутри JSONB и полнотекст, GiST — 2D-геометрию и пересечения диапазонов, BRIN сжимает индекс на логах в тысячи раз, а HNSW из pgvector ищет ближайших соседей в 1536-мерном пространстве.',
        tradeoff: 'Сложные индексы (особенно GIN и HNSW) дороже обновлять при частой записи и тяжелее держать в оперативной памяти, чем классический B-Tree.'
      },
      heap: {
        title: 'Heap-таблицы, MVCC-кортежи, WAL и Autovacuum',
        badge: 'Сила ACID и цена Bloat',
        role: 'Строки лежат в неупорядоченной куче (heap) страницами по 8 КБ. Каждая версия строки хранит номера транзакций создания (xmin) и удаления (xmax).',
        why: 'Читатели никогда не блокируют писателей, а откат (ROLLBACK) мгновенный — не нужно тратить время на прокрутку Undo Log назад, как в InnoDB.',
        tradeoff: 'Старые версии строк копятся прямо в таблице и требуют постоянной уборки (VACUUM). При обновлении индексированного поля приходится обновлять все вторичные индексы, указывающие на физический ctid.'
      }
    };

    const pgInspector = rootEl.querySelector('#pgArchInspector');
    const pgEls = rootEl.querySelectorAll('#pgArchWidget .svg-node');
    function renderPgArch(key) {
      const info = pgNodes[key];
      if (!info || !pgInspector) return;
      pgEls.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      pgInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Почему это дало победу</div>
            <div>${info.why}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Цена решения</div>
            <div>${info.tradeoff}</div>
          </div>
        </div>
      `;
    }
    pgEls.forEach((node) => {
      node.addEventListener('click', () => renderPgArch(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderPgArch(node.dataset.node);
        }
      });
    });
    renderPgArch('planner');

    /* 2. PostgreSQL Swiss-Army-Knife Stack Consolidation Builder */
    const knifeCatalog = {
      oltp: {
        name: 'Транзакции OLTP',
        otherDb: 'MySQL / Oracle',
        pgTool: 'Ядро Postgres (ACID, B-Tree, MVCC, строгие типы)',
        ceiling: 'Сверхвысокий поток UPDATE на одной таблице с десятком индексов или сотни ТБ шардированной записи'
      },
      json: {
        name: 'Гибкий JSON / каталоги',
        otherDb: 'MongoDB',
        pgTool: 'Тип JSONB + GIN-индекс (оператор @>)',
        ceiling: 'Когда 100% данных — гигантские часто переписываемые документы без реляционных связей'
      },
      fts: {
        name: 'Поиск по тексту',
        otherDb: 'Elasticsearch / OpenSearch',
        pgTool: 'tsvector + GIN + pg_trgm (или ParadeDB / BM25)',
        ceiling: 'Сложное ранжирование e-commerce, фасеты по сотням миллионов товаров, синонимы и опечатки в масштабе'
      },
      geo: {
        name: 'Карты и гео-поиск',
        otherDb: 'Спец. GIS-сервер',
        pgTool: 'Расширение PostGIS + GiST R-Tree индекс',
        ceiling: 'Почти нет потолка — PostGIS сам служит золотым стандартом геоинформатики'
      },
      ts: {
        name: 'Метрики / Time-Series',
        otherDb: 'InfluxDB / ClickHouse',
        pgTool: 'TimescaleDB (гипертаблицы + сжатие) или BRIN + партиции',
        ceiling: 'Петабайты сырой телеметрии и миллионы вставок/сек (там нужен колоночный ClickHouse)'
      },
      vec: {
        name: 'AI / RAG векторы',
        otherDb: 'Pinecone / Qdrant / Milvus',
        pgTool: 'Расширение pgvector + индекс HNSW / IVFFlat',
        ceiling: 'Сотни миллионов и миллиарды векторов с жёстким SLA по задержке (там выгоднее выделенный векторный кластер)'
      },
      queue: {
        name: 'Фоновые очереди',
        otherDb: 'RabbitMQ / SQS / Redis',
        pgTool: 'Транзакционная таблица + SELECT ... FOR UPDATE SKIP LOCKED',
        ceiling: 'Десятки тысяч сообщений в секунду — частые INSERT/DELETE создают тяжёлую нагрузку на VACUUM (нужен Kafka/NATS/RabbitMQ)'
      }
    };

    const selectedFeats = new Set(['oltp', 'json', 'fts']);
    const knifeBtns = rootEl.querySelectorAll('#pgKnifeToggles .tab-btn');
    const knifeBadge = rootEl.querySelector('#pgKnifeBadge');
    const knifeMetrics = rootEl.querySelector('#pgKnifeMetrics');
    const knifeTable = rootEl.querySelector('#pgKnifeTable');
    const knifeVerdict = rootEl.querySelector('#pgKnifeVerdict');

    function pluralRu(n, one, few, many) {
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return one;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
      return many;
    }

    function renderKnife() {
      const list = Array.from(selectedFeats);
      const count = list.length;
      knifeBadge.textContent = `Выбрано: ${count} ${pluralRu(count, 'задача', 'задачи', 'задач')}`;

      const syncLinks = count > 1 ? Math.round((count * (count - 1)) / 2) : 0;

      knifeMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Баз в «зоопарке»</div>
          <div class="metric-value">${count} ${pluralRu(count, 'система', 'системы', 'систем')}</div>
          <div class="metric-hint">${syncLinks} ${pluralRu(syncLinks, 'связка', 'связки', 'связок')} синхронизации</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Кластеров на PostgreSQL</div>
          <div class="metric-value">${count === 0 ? '0' : '1 кластер'}</div>
          <div class="metric-hint">единый бэкап, ACID и права доступа</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Транзакция между слоями</div>
          <div class="metric-value" style="font-size: 14.5px;">${count > 1 ? 'Да (1 BEGIN/COMMIT)' : 'Стандартный ACID'}</div>
          <div class="metric-hint">без dual-write и рассинхрона</div>
        </div>
      `;

      if (count === 0) {
        knifeTable.innerHTML = '<tr><td colspan="4" style="color: var(--text-muted);">Выберите хотя бы одну задачу выше, чтобы сравнить архитектуру.</td></tr>';
        knifeVerdict.innerHTML = 'Включите 2–5 типичных требований продукта, чтобы увидеть, почему команды сегодня начинают с одного PostgreSQL.';
        return;
      }

      knifeTable.innerHTML = list
        .map((k) => {
          const item = knifeCatalog[k];
          return `
            <tr>
              <td><strong>${item.name}</strong></td>
              <td>${item.otherDb}</td>
              <td><code>${item.pgTool}</code></td>
              <td>${item.ceiling}</td>
            </tr>
          `;
        })
        .join('');

      knifeVerdict.innerHTML =
        count >= 3
          ? `<strong>Почему это главный козырь PostgreSQL:</strong> вместо ${count} отдельных баз с разными бэкапами, сетевыми задержками и проблемой двойной записи (dual-write), вы обновляете заказ, JSONB-метаданные, текстовый индекс и вектор в <strong>одной локальной ACID-транзакции</strong>. Специализированную БД вы добавите позже — только для того одного узла, который реально упрётся в потолок.`
          : `<strong>Чистый старт:</strong> для ${count} ${pluralRu(count, 'задачи', 'задач', 'задач')} одного PostgreSQL более чем достаточно. По мере появления поиска, гео-функций или AI-эмбеддингов новые слои подключаются через расширения без переезда архитектуры.`;
    }

    knifeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.feat;
        if (selectedFeats.has(key)) selectedFeats.delete(key);
        else selectedFeats.add(key);
        btn.classList.toggle('active', selectedFeats.has(key));
        renderKnife();
      });
    });
    renderKnife();

    /* 3. MVCC Bloat, HOT-Update & Autovacuum Simulator */
    const bloatModeTabs = rootEl.querySelectorAll('#bloatModeTabs .tab-btn');
    const bloatUpdatesSlider = rootEl.querySelector('#bloatUpdates');
    const bloatIndexesSlider = rootEl.querySelector('#bloatIndexes');
    const bloatUpdatesVal = rootEl.querySelector('#bloatUpdatesVal');
    const bloatIndexesVal = rootEl.querySelector('#bloatIndexesVal');
    const bloatIdleToggle = rootEl.querySelector('#bloatIdleToggle');
    const bloatStatusBadge = rootEl.querySelector('#bloatStatusBadge');
    const bloatMetrics = rootEl.querySelector('#bloatMetrics');
    const bloatVerdict = rootEl.querySelector('#bloatVerdict');

    let bloatMode = 'hot';
    let idleTxActive = false;

    function renderBloat() {
      const updates = Number(bloatUpdatesSlider.value);
      const indexes = Number(bloatIndexesSlider.value);
      bloatUpdatesVal.textContent = `${updates} ${pluralRu(updates, 'обновление', 'обновления', 'обновлений')}`;
      bloatIndexesVal.textContent = `${indexes} ${pluralRu(indexes, 'индекс', 'индекса', 'индексов')}`;

      const liveTuples = 1;
      const deadTuples = updates;
      const totalVersions = liveTuples + deadTuples;
      // In HOT-update, secondary indexes are NOT touched because ctid chain stays inside the same heap page
      const indexEntriesWritten = bloatMode === 'hot' ? 0 : updates * indexes;
      const vacuumState = idleTxActive ? 'Заблокирован!' : 'Может очистить';

      if (idleTxActive) {
        bloatStatusBadge.textContent = 'VACUUM заблокирован (bloat растёт!)';
        bloatStatusBadge.className = 'badge badge-rose';
      } else if (bloatMode === 'hot') {
        bloatStatusBadge.textContent = 'HOT-оптимизация активна';
        bloatStatusBadge.className = 'badge badge-emerald';
      } else {
        bloatStatusBadge.textContent = `Write Amplification ×${indexes}`;
        bloatStatusBadge.className = 'badge badge-accent';
      }

      bloatMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Версий одной строки в таблице</div>
          <div class="metric-value">1 живая + ${deadTuples} ${pluralRu(deadTuples, 'мёртвая', 'мёртвых', 'мёртвых')}</div>
          <div class="metric-hint">место раздуто в ${totalVersions}× до уборки</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Лишних записей в индексах</div>
          <div class="metric-value">${indexEntriesWritten}</div>
          <div class="metric-hint">${bloatMode === 'hot' ? 'HOT не трогает вторичные индексы' : `${updates} UPDATE × ${indexes} ${pluralRu(indexes, 'индекс', 'индекса', 'индексов')}`}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Статус Autovacuum</div>
          <div class="metric-value" style="font-size: 15px; color: ${idleTxActive ? 'var(--rose)' : 'var(--emerald)'};">${vacuumState}</div>
          <div class="metric-hint">${idleTxActive ? 'ждёт закрытия старой транзакции' : 'освободит слоты в фоне'}</div>
        </div>
      `;

      let msg = '';
      if (bloatMode === 'hot') {
        msg = `<strong>Спасение через HOT (Heap-Only Tuples):</strong> поскольку обновлённая колонка не участвует ни в одном из ${indexes} ${pluralRu(indexes, 'индекса', 'индексов', 'индексов')} и на 8-КБ странице хватило места (помогает настройка <code>fillfactor = 80</code>), Postgres оставил указатели индексов нетронутыми (0 лишних индексных записей). `;
      } else {
        msg = `<strong>Сценарий Uber (2016):</strong> изменение индексированного поля отключает HOT-оптимизацию. Каждое из ${updates} ${pluralRu(updates, 'обновления', 'обновлений', 'обновлений')} породило новый <code>ctid</code> и заставило переписать ${indexes === 1 ? '<strong>1 вторичный индекс</strong>' : `все <strong>${indexes} ${pluralRu(indexes, 'вторичный индекс', 'вторичных индекса', 'вторичных индексов')}</strong>`} (${indexEntriesWritten} ${pluralRu(indexEntriesWritten, 'запись', 'записи', 'записей')} в B-Tree + WAL). `;
      }
      if (idleTxActive) {
        msg += `При этом открытая <strong>idle in transaction</strong> заморозила горизонт видимости: <code>autovacuum</code> не имеет права трогать ${deadTuples} ${pluralRu(deadTuples, 'мёртвую версию', 'мёртвых версии', 'мёртвых версий')}, пока она не закроется. На живом трафике так за пару часов раздувают таблицу на десятки гигабайт.`;
      } else {
        msg += `Как только число мёртвых кортежей превысит порог, <code>autovacuum</code> пометит ${deadTuples} ${pluralRu(deadTuples, 'старый слот', 'старых слота', 'старых слотов')} как свободные для новых записей (причём физический размер файла на диске обычно не сжимается без <code>pg_repack</code>).`;
      }
      bloatVerdict.innerHTML = msg;
    }

    bloatModeTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        bloatMode = btn.dataset.bmode;
        bloatModeTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderBloat();
      });
    });
    if (bloatIdleToggle) {
      bloatIdleToggle.addEventListener('click', () => {
        idleTxActive = !idleTxActive;
        bloatIdleToggle.textContent = `Длинная транзакция (idle in transaction): ${idleTxActive ? 'ВКЛ (блокирует уборку)' : 'ВЫКЛ'}`;
        bloatIdleToggle.classList.toggle('btn-primary', idleTxActive);
        bloatIdleToggle.classList.toggle('btn-secondary', !idleTxActive);
        renderBloat();
      });
    }
    if (bloatUpdatesSlider && bloatIndexesSlider) {
      bloatUpdatesSlider.addEventListener('input', renderBloat);
      bloatIndexesSlider.addEventListener('input', renderBloat);
      renderBloat();
    }

    /* 4. Quiz (answers balanced: [3, 0, 2, 1, 0, 2]) */
    const quizData = [
      {
        q: '1. Какое архитектурное решение Майкла Стоунбрейкера из 1986 года позволило через 30–40 лет встроить в PostgreSQL типы JSONB, PostGIS и pgvector без переписывания ядра?',
        options: [
          'Хранение всех таблиц в виде обычных текстовых CSV-файлов',
          'Отказ от языка SQL в пользу JavaScript',
          'Использование жёстко зашитого движка MyISAM',
          'Модульная архитектура на системных каталогах (pg_catalog) с подключаемыми типами данных, операторами и методами доступа к индексам'
        ],
        answer: 3,
        explanation: 'POSTGRES с самого начала проектировался как расширяемый конструктор. Новые типы и индексы (GIN, GiST, HNSW) регистрируются через системный каталог и API расширений.'
      },
      {
        q: '2. Почему лицензия и модель управления PostgreSQL дали ему мощное преимущество в облачную эпоху 2010–2020-х?',
        options: [
          'Проект не принадлежит одной корпорации, а его пермиссивная лицензия позволила всем крупным облакам (AWS, Google, Azure, Neon, Supabase) вкладываться в общую кодовую базу без риска смены лицензии',
          'Потому что PostgreSQL разрешено запускать только на серверах Linux без коммерческих прав',
          'Потому что Oracle обязала всех клиентов перейти на PostgreSQL',
          'Потому что код PostgreSQL запатентован и недоступен конкурентам'
        ],
        answer: 0,
        explanation: 'Отсутствие единого корпоративного хозяина и свободная лицензия защитили экосистему от резких лицензионных разворотов, которые ударили по MySQL, MongoDB, Elastic и Redis.'
      },
      {
        q: '3. Какую главную бизнес-боль 2010-х сняло появление бинарного типа JSONB с GIN-индексами в PostgreSQL 9.4 (2014)?',
        options: [
          'Ускорило пересылку HTML-картинок по протоколу HTTP/1.1',
          'Отменило необходимость в резервном копировании базы',
          'Позволило хранить и быстро индексировать гибкие документы прямо рядом с реляционными таблицами в одной ACID-транзакции, убрав потребность тащить отдельную документную БД ради части схем',
          'Заменило механизм MVCC на блокировку всей таблицы целиком'
        ],
        answer: 2,
        explanation: 'JSONB + GIN дали командам гибкость документного хранения внутри строгой реляционной БД без двойной записи и рассинхрона между двумя разными кластерами.'
      },
      {
        q: '4. В чём суть проблемы write amplification на вторичных индексах, из-за которой Uber в 2016 году перенёс часть нагрузок с PostgreSQL на MySQL (InnoDB)?',
        options: [
          'PostgreSQL не умеет создавать больше одного индекса на таблицу',
          'При UPDATE не-HOT строки Postgres дописывает новую версию с новым физическим адресом ctid и вынужден обновлять все вторичные индексы таблицы, даже если их колонки не менялись',
          'PostgreSQL хранит вторичные индексы на клиенте в браузере',
          'PostgreSQL не поддерживает транзакции при обновлении нескольких строк'
        ],
        answer: 1,
        explanation: 'В InnoDB вторичные индексы ссылаются на логический PRIMARY KEY, а строка обновляется на месте через Undo Log. В Postgres вторичные индексы ссылаются на физический ctid, поэтому при срыве HOT-оптимизации обновляются все индексы.'
      },
      {
        q: '5. Почему перед высоконагруженным PostgreSQL в продакшене почти всегда ставят пулер соединений вроде PgBouncer?',
        options: [
          'Потому что Postgres выделяет отдельный процесс ОС на каждое подключение, и тысячи прямых соединений от сервисов быстро съедают RAM и время планировщика CPU',
          'Потому что PostgreSQL принимает не более 5 сетевых подключений по протоколу TCP',
          'Потому что без PgBouncer не работают индексы B-Tree и GIN',
          'Потому что PgBouncer шифрует таблицы вместо диска'
        ],
        answer: 0,
        explanation: 'Модель process-per-connection делает тысячи idle-подключений дорогими по памяти и переключениям контекста. Пулер мультиплексирует тысячи клиентских сессий поверх десятков реальных бэкендов Postgres.'
      },
      {
        q: '6. Что происходит в PostgreSQL, если приложение забыло закрыть транзакцию (зависла сессия idle in transaction) на активно обновляемой таблице?',
        options: [
          'База автоматически удаляет все строки этой таблицы для экономии места',
          'PostgreSQL переходит в режим чтения для всех пользователей сети',
          'Autovacuum не может очистить мёртвые версии строк (dead tuples), созданные после начала этой транзакции, из-за чего таблица и индексы стремительно раздуваются (bloat)',
          'Транзакция автоматически переносится в базу данных ClickHouse'
        ],
        answer: 2,
        explanation: 'Пока открыта старая транзакция, ей теоретически всё ещё может понадобиться снимок прошлого. Поэтому VACUUM держит все накопленные мёртвые кортежи, разгоняя bloat.'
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
