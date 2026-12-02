window.ITH_LESSONS['12-before-sql-hierarchical-to-relational'] = {
  lead: 'До 1970 года программист, который хотел достать отчёт из базы данных, вручную шагал по физическим указателям на диске. Когда бизнес просил новый разрез отчёта, приходилось переписывать половину кода. Статья Эдгара Кодда разорвала эту жёсткую сцепку — и подарила индустрии SQL.',
  html: `
    <section class="lesson-section">
      <h2 id="navigational-wall">Стена 1960-х: базы, где программист работал штурманом</h2>
      <p>В 1966 году IBM и авиастроительная компания North American Aviation строили систему управления деталями для лунной программы «Аполлон» — ракеты «Сатурн-5» состояли из миллионов узлов. Так родилась <strong>IBM IMS (Information Management System)</strong>, одна из первых промышленных СУБД в истории.</p>
      <p>IMS хранила данные строго в виде <strong>иерархического дерева</strong>: ракета → ступень → узел → болт. На магнитном диске родительская запись физически вела к своим дочерним записям. Для каталога ракеты это работало быстро, но стоило применить дерево к обычной торговле, как начиналась боль. Куда положить товар: внутрь заказа клиента или внутрь склада? Если положить товар в заказ, он дублируется сотни раз и расходится в цене. Если нужно найти всех клиентов, купивших конкретный датчик, приходится просканировать всё дерево целиком.</p>
      <p>Чтобы обойти жесткость дерева, комитет <strong>CODASYL (1969–1971)</strong> и пионер баз данных Чарльз Бахман предложили <strong>сетевую модель</strong> (IDS). Запись теперь могла иметь нескольких родителей через цепочки физических указателей на диске. Бахман даже назвал свою лекцию премии Тьюринга 1973 года <em>«Программист как навигатор»</em>: код вручную прыгал по ссылкам <code>FIND FIRST</code>, <code>FIND NEXT</code>, <code>FIND OWNER</code>, словно по гигантскому связному списку на магнитном барабане.</p>
      <p>У обеих моделей (IMS и CODASYL) вскрылся фатальный дефект: <strong>жёсткая привязка бизнес-кода к физическому устройству диска</strong>. Стоило администратору добавить индекс, переложить файлы на другой диск или поменять способ сортировки записей — программы отчётов переставали работать, потому что путь навигации был вшит прямо в код на COBOL.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Цена навигационного подхода</div>
        <p>В крупных компаниях конца 1960-х до 80% времени программистов уходило не на новые функции, а на переписывание старых программ доступа к данным после каждого изменения структуры файлов или нового вопроса от руководства.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="codd-breakthrough">Прорыв 1970 года: Эдгар Кодд и физическая независимость данных</h2>
      <p>В июне 1970 года математик из исследовательской лаборатории IBM в Сан-Хосе <strong>Эдгар Кодд</strong> опубликовал 11-страничную статью <em>«A Relational Model of Data for Large Shared Data Banks»</em>. Его предложение перевернуло отрасль: спрятать физические указатели, ленты, индексы и раскладку на диске за математической абстракцией <strong>отношений (таблиц из строк и столбцов)</strong>.</p>
      <p>Две главные идеи Кодда выглядят сегодня очевидными, но в 1970 году казались ересью:</p>
      <ol>
        <li><strong>Ссылки по значениям, а не по адресам на диске.</strong> Таблицы связываются через обычные данные — ключи (<code>customer_id</code>), а не через физические смещения блоков. Никаких «главных» и «подчинённых» деревьев: любую таблицу можно соединить (<code>JOIN</code>) с любой другой.</li>
        <li><strong>Декларативность («что нужно», а не «как пройти по диску»).</strong> Программист описывает желаемый результат на языке логики предикатов, а СУБД сама решает, какие индексы использовать и в каком порядке читать файлы. Если завтра добавят индекс или перенесут таблицу на SSD, запрос менять не придётся.</li>
      </ol>

      <div class="widget-card" id="navVsSqlWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Навигационный код (IMS/CODASYL) против декларативного SQL</div>
            <div class="widget-subtitle">Переключайте сценарии бизнеса — смотрите, что происходит с кодом при смене вопроса или диска</div>
          </div>
          <span class="badge badge-cobalt" id="navScenarioBadge">Сценарий 1 из 3</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="navScenarioTabs" role="tablist">
            <button type="button" class="tab-btn active" data-sc="orders">1. Заказы одного клиента</button>
            <button type="button" class="tab-btn" data-sc="reverse">2. Обратный вопрос: кто купил товар X?</button>
            <button type="button" class="tab-btn" data-sc="schema">3. Админ добавил индекс / сменил хранение</button>
          </div>

          <div class="calc-metrics" id="navMetrics"></div>

          <div class="inspector-grid" style="margin-top: 12px;">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Императивная навигация (IMS / CODASYL, 1969)</div>
              <pre id="navCodeLeft" style="margin: 8px 0 0; font-size: 12px;"></pre>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Декларативный SQL (Кодд / System R, 1974+)</div>
              <pre id="navCodeRight" style="margin: 8px 0 0; font-size: 12px;"></pre>
            </div>
          </div>

          <div class="calc-verdict" id="navVerdict" style="margin-top: 14px;"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="system-r-ingres">Почему IBM сопротивлялась и как System R и Ingres доказали правоту Кодда</h2>
      <p>Реакция руководства IBM на статью собственного сотрудника оказалась прохладной. Во-первых, IMS приносила компании сотни миллионов долларов лицензионной выручки — никто не хотел рубить сук, на котором сидел бизнес. Во-вторых, критики во главе с Чарльзом Бахманом выдвинули серьёзный инженерный аргумент: <em>«Автоматический планировщик никогда не сгенерирует путь доступа так же быстро, как опытный программист, вручную шагающий по указателям»</em>.</p>
      <p>Сомнения сняли два легендарных исследовательских проекта середины 1970-х, которые конкурировали друг с другом и заложили всю современную индустрию СУБД:</p>
      <ul>
        <li><strong>System R (IBM San Jose, 1974–1979):</strong> команда Дональда Чемберлина, Рэймонда Бойса, Патриции Селинджер и Джима Грея построила первый полноценный прототип реляционной БД. Для него Чемберлин и Бойс придумали язык <strong>SEQUEL</strong> (Structured English Query Language), позже из-за спора о торговой марке сокращённый до <strong>SQL</strong>. Селинджер доказала, что стоимостной оптимизатор (Cost-Based Optimizer) способен выбирать планы не хуже, а на сложных запросах лучше человека.</li>
        <li><strong>Ingres (Университет Беркли, 1973–1977):</strong> профессора <strong>Майкл Стоунбрейкер</strong> и Юджин Вонг сделали открытую университетскую реализацию реляционной БД под UNIX с языком QUEL. Код Ingres разошёлся по сотням вузов и компаний, породив потом Sybase, Microsoft SQL Server, Informix и, главное, <strong>PostgreSQL</strong>.</li>
      </ul>
      <p>Иронично, но IBM так долго тянула с выпуском коммерческого продукта из System R (DB2 вышел лишь в 1983 году), что молодой предприниматель Ларри Эллисон прочитал открытые статьи IBM о System R и уже в 1979 году продал рынку первую коммерческую SQL-базу — <strong>Oracle</strong>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="model-evolution-echo">Четыре поколения моделей данных — и ирония возврата к иерархии</h2>
      <p>В 1980-х реляционная модель выиграла с разгромным счётом: на ней выросли банки, авиакомпании, склады и почти весь корпоративный софт. А спустя сорок лет история сделала неожиданный виток. Когда в конце 2000-х появились документные NoSQL-базы вроде MongoDB и формат JSON, разработчики с восторгом начали вкладывать массив позиций прямо внутрь документа заказа — фактически вернув <strong>иерархическое дерево</strong> из IBM IMS 1968 года.</p>
      <p>И почти сразу столкнулись с теми же компромиссами: читать один заказ целиком стало удобно, но как только появились связи «многие ко многим» (например, смена названия товара сразу во всех старых заказах или аналитика по товарам), пришлось снова прикручивать ссылки и <code>$lookup</code> — или использовать JSONB прямо внутри реляционной БД. Кликните по узлам ниже, чтобы проследить этот круг длиной в полвека.</p>

      <div class="widget-card" id="dataModelsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Эволюция моделей данных: 1966 → 2010-е</div>
            <div class="widget-subtitle">Кликните по каждой модели, чтобы сравнить связи, сильные стороны и цену компромисса</div>
          </div>
          <span class="badge badge-emerald">IMS → CODASYL → SQL → JSON</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 185" role="img" aria-label="Эволюция моделей данных от иерархической IMS до реляционной и документной">
              <defs>
                <marker id="dbArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="166" y1="90" x2="206" y2="90" marker-end="url(#dbArrow)" />
                <line class="svg-arrow" x1="364" y1="90" x2="404" y2="90" marker-end="url(#dbArrow)" />
                <line class="svg-arrow" x1="562" y1="90" x2="602" y2="90" marker-end="url(#dbArrow)" />
              </g>

              <g class="svg-node active" data-node="ims" tabindex="0">
                <rect x="16" y="44" width="150" height="92" rx="10" />
                <text class="node-label" x="91" y="78" text-anchor="middle">1. Иерархия (IMS)</text>
                <text class="node-sub" x="91" y="98" text-anchor="middle">1966 · Дерево 1:N</text>
                <text class="node-sub" x="91" y="114" text-anchor="middle">Жёсткий путь доступа</text>
              </g>

              <g class="svg-node" data-node="codasyl" tabindex="0">
                <rect x="208" y="44" width="156" height="92" rx="10" />
                <text class="node-label" x="286" y="78" text-anchor="middle">2. Сеть (CODASYL)</text>
                <text class="node-sub" x="286" y="98" text-anchor="middle">1969 · Граф указателей</text>
                <text class="node-sub" x="286" y="114" text-anchor="middle">Ручная навигация</text>
              </g>

              <g class="svg-node" data-node="relational" tabindex="0">
                <rect x="406" y="44" width="156" height="92" rx="10" />
                <text class="node-label" x="484" y="78" text-anchor="middle">3. Реляционная</text>
                <text class="node-sub" x="484" y="98" text-anchor="middle">1970 · Таблицы + SQL</text>
                <text class="node-sub" x="484" y="114" text-anchor="middle">Оптимизатор + JOIN</text>
              </g>

              <g class="svg-node" data-node="document" tabindex="0">
                <rect x="604" y="44" width="160" height="92" rx="10" />
                <text class="node-label" x="684" y="78" text-anchor="middle">4. Документы (JSON)</text>
                <text class="node-sub" x="684" y="98" text-anchor="middle">2009+ · Вложенные деревья</text>
                <text class="node-sub" x="684" y="114" text-anchor="middle">Эхо IMS с гибкой схемой</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="dataModelsInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, какую именно инженерную задачу сняла реляционная модель и почему спор 1970-х актуален до сих пор.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 12</div>
            <div class="widget-subtitle">6 вопросов об IMS, CODASYL, статье Кодда, System R и JSON</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>Кодд, System R и Ingres доказали, что таблицы и декларативный SQL радикально снижают стоимость разработки. Но красивая математика на бумаге сразу упёрлась в суровое железо 1970-х:</p>
      <ol>
        <li><strong>Медленные механические диски и внезапное отключение света (Урок 13):</strong> как найти одну строку среди 100 миллионов записей на вращающемся диске, если каждый поворот головки стоит 10 миллисекунд? И как гарантировать, что сбой питания посреди перевода денег не оставит базу наполовину сломанной? Пришлось изобретать B-деревья, журнал WAL и транзакции ACID.</li>
        <li><strong>Цена энтерпрайз-лицензий (Урок 14):</strong> как только реляционные БД стали стандартом, их первые коммерческие продавцы (Oracle) задрали цены до сотен тысяч долларов — подготовив почву для революции открытых БД.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и прикиньте архитектурный выбор из сегодняшней практики: <em>для каких данных в вашем приложении вложенный JSON-документ (дерево, как в IMS) удобнее и быстрее отдельных таблиц, а в какой момент связи «многие ко многим» заставят пожалеть об отказе от нормализованных таблиц и JOIN?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>E. F. Codd — «A Relational Model of Data for Large Shared Data Banks» (Communications of the ACM, 1970)</strong> — исходная статья, породившая реляционные базы данных.</li>
        <li><strong>Charles W. Bachman — «The Programmer as Navigator» (Turing Award Lecture, 1973)</strong> — манифест сетевой навигационной модели, с которой спорил Кодд.</li>
        <li><strong>Martin Kleppmann — «Designing Data-Intensive Applications», Chapter 2</strong> — блестящее сравнение IMS, CODASYL, SQL и современных документных/графовых БД.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Navigational vs Declarative SQL Comparator */
    const scenarios = {
      orders: {
        badge: 'Сценарий 1 из 3 · Прямой путь',
        rewriteNav: '0 строк (совпадает с деревом)',
        rewriteSql: '0 строк',
        coupling: 'IMS: быстро, но только сверху вниз',
        left: `// IMS: дерево построено от Клиента к Заказам\nGET UNIQUE CUSTOMER (ID = 42)\nLOOP:\n  GET NEXT WITHIN PARENT ORDER\n  IF NOT FOUND BREAK\n  PRINT ORDER.TOTAL\nEND LOOP`,
        right: `-- SQL: описываем только желаемый результат\nSELECT o.id, o.total\nFROM orders o\nWHERE o.customer_id = 42;`,
        verdict:
          '<strong>Пока запрос совпадает с физическим деревом,</strong> навигационный код работает быстро и не требует оптимизатора. Проблемы начинаются, как только бизнес задаёт вопрос «поперёк» дерева.'
      },
      reverse: {
        badge: 'Сценарий 2 из 3 · Новый разрез бизнеса',
        rewriteNav: 'Полный обход дерева или перестройка БД',
        rewriteSql: 'Новый запрос за 1 минуту (БД не трогаем)',
        coupling: 'IMS/CODASYL ломают экономику разработки',
        left: `// Вопрос: «Кто купил товар SKU-99?»\n// В дереве Клиент -> Заказ -> Товар нет пути от Товара!\nGET UNIQUE FIRST CUSTOMER\nWHILE HAS_CUSTOMER:\n  WHILE HAS_NEXT_ORDER_IN_PARENT:\n    WHILE HAS_NEXT_ITEM_IN_PARENT:\n      IF ITEM.SKU == 'SKU-99' PRINT CUSTOMER.NAME\n// Сканируем ВСЮ базу целиком (часы работы)`,
        right: `-- Таблицы равноправны: идём с любой стороны\nSELECT DISTINCT c.name\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nJOIN order_items i ON i.order_id = o.id\nWHERE i.sku = 'SKU-99';\n-- Оптимизатор сам начнёт с индекса по i.sku`,
        verdict:
          '<strong>Точка перелома:</strong> в иерархической базе обратный вопрос превращается в полный перебор всех записей или требует вручную дублировать данные и поддерживать вторичные цепочки указателей в каждом месте записи. В SQL структура данных не привязана к одному направлению обхода.'
      },
      schema: {
        badge: 'Сценарий 3 из 3 · Физическая независимость',
        rewriteNav: 'Переписывать и перекомпилировать COBOL-код',
        rewriteSql: '0 строк кода приложения менять не нужно',
        coupling: 'Физическая независимость Кодда в действии',
        left: `// Админ вынес позиции заказа в отдельный файл\n// и добавил B-Tree индекс вместо цепочки указателей.\n// Старые вызовы FIND NEXT WITHIN SET падают!\n// Нужно найти все 40 программ-отчётов компании,\n// переписать цикл навигации и заново протестировать.`,
        right: `-- Приложение шлёт тот же самый SQL:\nSELECT c.name, SUM(o.total)\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nGROUP BY c.name;\n\n-- Админ просто выполнил:\nCREATE INDEX idx_orders_cust ON orders(customer_id);\n-- Планировщик сам переключился на новый индекс!`,
        verdict:
          '<strong>Главный подарок статьи Кодда 1970 года:</strong> физическая независимость данных. Код приложения отделён от того, как именно байты и индексы лежат на диске. Администратор ускоряет систему без переписывания бизнес-логики.'
      }
    };

    const scTabs = rootEl.querySelectorAll('#navScenarioTabs .tab-btn');
    const scBadge = rootEl.querySelector('#navScenarioBadge');
    const navMetrics = rootEl.querySelector('#navMetrics');
    const navCodeLeft = rootEl.querySelector('#navCodeLeft');
    const navCodeRight = rootEl.querySelector('#navCodeRight');
    const navVerdict = rootEl.querySelector('#navVerdict');

    function renderScenario(key) {
      const s = scenarios[key];
      if (!s) return;
      scTabs.forEach((b) => b.classList.toggle('active', b.dataset.sc === key));
      scBadge.textContent = s.badge;
      navMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Правки кода (IMS/CODASYL)</div>
          <div class="metric-value" style="font-size: 14px;">${s.rewriteNav}</div>
          <div class="metric-hint">ручная навигация по диску</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Правки кода (SQL)</div>
          <div class="metric-value" style="font-size: 14px;">${s.rewriteSql}</div>
          <div class="metric-hint">план строит оптимизатор</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Архитектурный вывод</div>
          <div class="metric-value" style="font-size: 14px;">${s.coupling}</div>
          <div class="metric-hint">сцепка логики и хранения</div>
        </div>
      `;
      navCodeLeft.textContent = s.left;
      navCodeRight.textContent = s.right;
      navVerdict.innerHTML = s.verdict;
    }

    scTabs.forEach((btn) => btn.addEventListener('click', () => renderScenario(btn.dataset.sc)));
    renderScenario('orders');

    /* 2. Data Model Evolution SVG Inspector */
    const modelNodes = {
      ims: {
        title: 'Иерархическая модель (IBM IMS, 1966)',
        badge: 'Строгое дерево 1 → N',
        role: 'Каждая запись имеет ровно одного родителя. Данные физически сгруппированы в дерево, отлично подходящее для спецификаций сборки ракет и банковских счетов.',
        pro: 'Очень быстрая выборка целой ветки сверху вниз и простая модель блокировок. IBM IMS до сих пор работает на мейнфреймах в крупных банках.',
        con: 'Не умеет естественно описывать связи «многие ко многим» (N:M). Любой запрос не от корня дерева требует полного перебора или дублирования записей.'
      },
      codasyl: {
        title: 'Сетевая модель (CODASYL / IDS, 1969)',
        badge: 'Граф физических указателей',
        role: 'Разрешила записи иметь нескольких родителей через именованные наборы (sets) — кольцевые связные списки указателей прямо на диске.',
        pro: 'Сняла ограничение строгого дерева и позволяла моделировать связи N:M без дублирования данных.',
        con: 'Превратила код приложений в запутанную паутину ручной навигации по указателям. Изменение схемы данных ломало программы, знавшие конкретные пути доступа.'
      },
      relational: {
        title: 'Реляционная модель (Эдгар Кодд, 1970)',
        badge: 'Таблицы + ключи + оптимизатор',
        role: 'Все данные представлены плоскими отношениями (таблицами). Связи задаются значениями ключей, а физический путь доступа выбирает планировщик запросов.',
        pro: 'Физическая независимость данных, равноправные запросы с любой стороны через JOIN, мощные гарантии целостности и единый язык SQL.',
        con: 'Требует сложного оптимизатора запросов и раскладки сложных вложенных объектов по нескольким таблицам (так называемый object-relational impedance mismatch).'
      },
      document: {
        title: 'Документная модель (MongoDB / JSON, 2009+)',
        badge: 'Возврат локального дерева',
        role: 'Хранит самодостаточные вложенные JSON/BSON-документы целиком в одном месте. Убирает жёсткую схему при записи (schema-on-read).',
        pro: 'Удобна для древовидных сущностей (резюме, карточка товара с разными атрибутами): всё читается за одно обращение без JOIN.',
        con: 'Как только в проекте появляются связи «многие ко многим» и перекрёстные отчёты, возвращаются старые болезни IMS — приходится делать денормализацию или собирать JOIN в коде приложения.'
      }
    };

    const dmInspector = rootEl.querySelector('#dataModelsInspector');
    const dmEls = rootEl.querySelectorAll('#dataModelsWidget .svg-node');
    function renderDm(key) {
      const info = modelNodes[key];
      if (!info || !dmInspector) return;
      dmEls.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      dmInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-emerald">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Где сильна</div>
            <div>${info.pro}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">В чём стена</div>
            <div>${info.con}</div>
          </div>
        </div>
      `;
    }
    dmEls.forEach((node) => {
      node.addEventListener('click', () => renderDm(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderDm(node.dataset.node);
        }
      });
    });
    renderDm('ims');

    /* 3. Quiz (answers balanced: [0, 2, 1, 3, 2, 1]) */
    const quizData = [
      {
        q: '1. Какую главную проблему навигационных баз (IMS и CODASYL) устранила реляционная модель Эдгара Кодда?',
        options: [
          'Жёсткую привязку кода приложений к физическому расположению записей и путям указателей на диске',
          'Отсутствие шифрования сетевого трафика между сервером и браузером',
          'Ограничение максимального размера жёсткого диска в 10 мегабайт',
          'Невозможность запускать программы на языке COBOL'
        ],
        answer: 0,
        explanation: 'Физическая независимость данных отделила логический запрос («что нужно») от физического пути доступа («как достать»). Изменение индексов перестало ломать программы.'
      },
      {
        q: '2. Почему иерархическая модель IBM IMS (дерево) плохо справлялась с обычными бизнес-данными вроде «клиенты — заказы — товары»?',
        options: [
          'Потому что IMS не умела хранить целые числа',
          'Потому что дерево запрещало удалять записи',
          'Потому что при связях «многие ко многим» и запросах поперёк дерева приходилось либо дублировать данные, либо сканировать всю базу',
          'Потому что IMS работала только в оперативной памяти без диска'
        ],
        answer: 2,
        explanation: 'В строгом дереве у каждой записи один родитель. Когда товар участвует во многих заказах, а отчёт нужно построить от товара к клиентам, иерархия начинает мешать.'
      },
      {
        q: '3. Какое главное техническое возражение выдвигали сторонники CODASYL против идеи реляционных БД в начале 1970-х?',
        options: [
          'Что таблицы невозможно распечатать на бумажном принтере',
          'Что автоматический планировщик запросов не сможет выбирать путь доступа так же быстро, как программист с ручной навигацией по указателям',
          'Что язык SQL нельзя перевести на европейские языки',
          'Что математика множеств не работает на двоичных процессорах'
        ],
        answer: 1,
        explanation: 'Главным скепсисом была производительность. Этот миф развеял проект IBM System R и стоимостной оптимизатор Патриции Селинджер (1979).'
      },
      {
        q: '4. Какова роль исследовательских проектов System R (IBM) и Ingres (Беркли) в истории баз данных?',
        options: [
          'Оба проекта были закрыты как неработоспособные и не повлияли на рынок',
          'System R создал протокол HTTP, а Ingres — язык JavaScript',
          'Они разработали первые графические браузеры для интернета',
          'Они на практике доказали жизнеспособность реляционной модели и породили язык SQL, оптимизаторы запросов и генеалогию Oracle, DB2, SQL Server и PostgreSQL'
        ],
        answer: 3,
        explanation: 'System R подарил миру SQL и стоимостную оптимизацию (и вдохновил Oracle), а код Ingres Майкла Стоунбрейкера стал предком Sybase, MS SQL Server и PostgreSQL.'
      },
      {
        q: '5. Чем связь между записями в реляционной модели принципиально отличается от связи в CODASYL?',
        options: [
          'В реляционной модели связи запрещены вообще',
          'В реляционной модели связи хранятся в отдельном текстовом файле браузера',
          'Связь задаётся логическими значениями ключей (например, customer_id), а не физическими адресами блоков на диске',
          'Связь работает только в одном направлении — от родителя к ребёнку'
        ],
        answer: 2,
        explanation: 'Отказ от физических дисковых указателей в прикладной модели позволил свободно перемещать данные, перестраивать индексы и соединять любые таблицы по общим значениям.'
      },
      {
        q: '6. В чём историческая ирония появления документных JSON-баз спустя 40 лет после статьи Кодда?',
        options: [
          'JSON-базы отказались от использования жёстких дисков',
          'Вложение дочерних массивов внутрь документа фактически вернуло иерархическую модель (как в IMS) — вместе с её силой на локальных деревьях и слабостью на связях «многие ко многим»',
          'В JSON-базах нельзя хранить строки длиннее 255 символов',
          'Документные базы полностью вытеснили SQL из банков и электронной коммерции'
        ],
        answer: 1,
        explanation: 'Локальность дерева снова оказалась удобной для самодостаточных документов, но как только модель обрастает перекрёстными связями N:M, возвращается ровно та же проблема, которую Кодд решил в 1970 году.'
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
