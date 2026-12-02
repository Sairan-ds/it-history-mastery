window.ITH_LESSONS['44-recurring-cycles-of-it'] = {
  lead: 'Если читать хронику IT от реле 1936 года до GPU-кластеров 2026-го подряд, исчезает иллюзия хаоса. За новыми названиями каждые десять лет качаются одни и те же пять маятников — только на новом витке физики и экономики.',
  html: `
    <section class="lesson-section">
      <h2 id="amnesia-wall">Стена индустриальной амнезии: почему мы каждые 7 лет изобретаем прошлое заново</h2>
      <p>Число программистов в мире удваивается примерно каждые пять–семь лет. Вместе с этим работает эффект, который Боб Мартин и Алан Кей называли «вечным сентябрём индустрии»: большинство инженеров на рынке не застало прошлый цикл хайпа и искренне верит, что очередная архитектура «навсегда отменяет» предыдущую.</p>
      <p>В результате команды раз за разом проходят один и тот же дорогой круг:</p>
      <ol>
        <li>Индустрия упирается в реальную стену старого подхода (например, медленный <code>ALTER TABLE</code> в MySQL или 40-минутные релизы монолита).</li>
        <li>Выходит новая технология, которая ломает эту стену, жертвуя чем-то другим (например, транзакциями или простотой отладки).</li>
        <li>На волне докладов и маркетинга её начинают внедрять вообще везде — даже там, где исходной стены не существовало.</li>
        <li>Через 3–5 лет команды накрывает скрытый налог нового подхода, и индустрия с триумфом «переоткрывает» идеи прошлого поколения под новым брендом.</li>
      </ol>

      <div class="callout callout-trap">
        <div class="callout-title">Почему это спираль, а не замкнутый круг</div>
        <p>Возврат назад никогда не бывает точным копированием. Облако 2020-х напоминает мейнфрейм 1960-х по централизации, но работает на миллионах дешёвых серверов и отдаётся по HTTP API за секунды. PostgreSQL JSONB возвращает иерархические документы 1965 года, но сохраняет поверх них ACID-транзакции и планировщик запросов. Каждый виток уносит полезное и оставляет в музее то, что сломала физика.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="five-pendulums">Пять вечных маятников IT (1950–2026)</h2>
      <p>Вся 90-летняя эволюция систем держится на пяти устойчивых противовесах. Ни у одного из них нет «вечного победителя»: точка равновесия сдвигается всякий раз, когда меняется относительная цена CPU, памяти, диска, сети или времени программиста.</p>

      <div class="widget-card" id="pendulumWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Интерактивный маятник: 5 повторяющихся циклов IT</div>
            <div class="widget-subtitle">Выберите один из пяти маятников и двигайте фазу истории — увидите, что толкало качание в каждую сторону</div>
          </div>
          <span class="badge badge-accent" id="pendulumPhaseBadge">Фаза 1 / 4</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="pendulumCycleBar">
            <button type="button" class="tab-btn active" data-cycle="compute">1. Мейнфрейм ↔ Облако / Edge</button>
            <button type="button" class="tab-btn" data-cycle="db">2. SQL ↔ NoSQL</button>
            <button type="button" class="tab-btn" data-cycle="arch">3. Монолит ↔ Микросервисы</button>
            <button type="button" class="tab-btn" data-cycle="web">4. SSR ↔ SPA</button>
            <button type="button" class="tab-btn" data-cycle="client">5. Тонкий ↔ Толстый клиент</button>
          </div>

          <div class="diagram-canvas">
            <svg class="arch-svg" id="pendulumSvg" viewBox="0 0 760 155" role="img" aria-label="Положение исторического маятника технологий"></svg>
          </div>

          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l44Phase">Историческая фаза цикла</label>
                <span class="calc-field-val" id="l44PhaseLabel">Фаза 1</span>
              </div>
              <input type="range" id="l44Phase" min="0" max="3" step="1" value="0" />
            </div>
          </div>

          <div class="diagram-inspector" id="pendulumInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="seven-laws">Семь законов эволюции систем, которые не стареют</h2>
      <p>В 1983 году лауреат премии Тьюринга <strong>Батлер Лэмпсон</strong> (архитектор Xerox Alto, Ethernet и современных распределённых систем) написал классическую статью <em>«Hints for Computer System Design»</em>. Спустя сорок с лишним лет его наблюдения и вся хроника нашего курса складываются в семь законов, работающих на любом слое — от транзистора до LLM:</p>
      <ol>
        <li><strong>Физика памяти и сети бьёт абстракции.</strong> Разрыв скорости CPU/RAM породил кэши L1/L2/L3 (Урок 2), скорость света породила CDN (Урок 20), медленный HDD породил B-деревья и WAL (Урок 13), а шина HBM на GPU породила FlashAttention и PagedAttention (Уроки 41 и 43).</li>
        <li><strong>Закон сохранения сложности (закон Теслера).</strong> Сложность нельзя уничтожить — её можно только перенести в другой слой. «Schemaless» NoSQL перенесла схему из базы данных в код приложения (Урок 26). Микросервисы перенесли сложность из границ модулей в сеть и распределённые транзакции (Урок 33).</li>
        <li><strong>«Хуже, но проще и открытее» часто побеждает «идеальное, но сложное».</strong> TCP/IP победил модель OSI (Урок 8), HTTP с ошибкой 404 победил строгие гипертексты (Урок 9), UNIX победил Multics (Урок 4), а TypeScript поверх JS победил попытки заменить язык с нуля (Урок 38).</li>
        <li><strong>Уровень косвенности (Indirection) лечит почти всё, кроме самого себя.</strong> Виртуальная память (Урок 3), DNS (Урок 8), контейнеры (Урок 31), Iceberg-манифесты (Урок 42) и Block Table в vLLM (Урок 43) — один и тот же трюк с дополнительной таблицей указателей.</li>
        <li><strong>Программная экосистема и DX сильнее теоретического совершенства железа.</strong> NVIDIA удержала лидерство через CUDA/cuDNN (Урок 40), Docker победил LXC благодаря Dockerfile и Hub (Урок 31), а PostgreSQL — благодаря расширениям и лицензии (Урок 15).</li>
        <li><strong>Масштаб меняет не только цифры, но и природу задач.</strong> Когда серверов пять, их чинят руками; когда их пять тысяч, отказ диска — норма (GFS, Kubernetes, Chaos Engineering). И наоборот: при объёме 30 ГБ не нужен кластер, придуманный для петабайтов (DuckDB, Урок 42).</li>
        <li><strong>Оргструктура диктует архитектуру (закон Конвея).</strong> Микросервисы, Go и монорепозитории Google родились из задачи координировать тысячи инженеров, а не из желания усложнить код стартапа на пять человек.</li>
      </ol>
    </section>

    <section class="lesson-section">
      <h2 id="tech-compass">Инженерный компас: как оценивать любую новую технологию</h2>
      <p>Завтра на конференциях появится очередной «убийца Kubernetes», «убийца SQL» или «революционный фреймворк агентов». Вместо споров о вкусах и моде пропустите новинку через шесть инженерных вопросов ниже — это лучший фильтр от чужого хайпа.</p>

      <div class="widget-card" id="techCompassWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Чек-лист оценки новой технологии (Инженерный компас)</div>
            <div class="widget-subtitle">Отметьте ответы для вашей задачи или загрузите один из реальных кейсов ниже</div>
          </div>
          <span class="badge badge-emerald" id="compassScoreBadge">Оценка</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="compassPresetBar">
            <button type="button" class="btn btn-sm btn-secondary" data-case="micro6">Кейс: Микросервисы на 6 человек</button>
            <button type="button" class="btn btn-sm btn-secondary" data-case="clickhouse">Кейс: ClickHouse под 5 ТБ логов</button>
            <button type="button" class="btn btn-sm btn-secondary" data-case="vllm">Кейс: vLLM на кластере GPU</button>
            <button type="button" class="btn btn-sm btn-secondary" data-case="hype">Кейс: Новая БД ради резюме</button>
          </div>

          <div id="compassList" style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px;"></div>

          <div class="calc-metrics" id="compassMetrics"></div>
          <div class="calc-verdict" id="compassVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Финальная проверка понимания: 6 вопросов на системное мышление</h2>
      <p>Последний тест курса проверяет умение связывать разные эпохи, видеть скрытые налоги технологий и отличать реальную стену от моды.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Финальная самопроверка по Уроку 44</div>
            <div class="widget-subtitle">6 вопросов на законы циклов и инженерные компромиссы</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="course-epilogue">Финал хроники: что делать с этим знанием завтра</h2>
      <p>Вы прошли путь длиной в 90 лет — от десяти вакуумных ламп ENIAC и первого транзистора Bell Labs до распределённых баз, Kubernetes, трансформеров и PagedAttention. Главный результат этого пути — спокойствие перед любыми технологическими бурями.</p>
      <p>Когда вы видите новый инструмент, спрашивайте сначала не «насколько он модный?», а три вопроса из этой хроники: <strong>в какую физическую или организационную стену он бьёт, куда он переносит сложность и какие старые грабли он при этом возвращает?</strong> Этот навык не устареет ни через пять, ни через двадцать лет.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Финальная мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и выберите одну технологию из вашего текущего рабочего стека (БД, фреймворк, брокер, облачный сервис или AI-инструмент). Запишите в 4 строки её полную цепочку: 1) какую стену прошлого она сломала, 2) какой скрытый налог вы платите за неё сегодня, 3) в какую сторону качнётся маятник дальше, 4) при каком условии вы замените её на более простое решение.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Книги и первоисточники на всю карьеру</h3>
      <ul>
        <li><strong>Butler W. Lampson — «Hints for Computer System Design» (1983)</strong> — концентрат инженерной мудрости о проектировании систем, кэшировании, интерфейсах и компромиссах.</li>
        <li><strong>Dan McKinley — «Choose Boring Technology» (2015)</strong> — классическое эссе о бюджете инноваций: почему скучные, проверенные технологии позволяют тратить силы на продукт, а не на тушение чужих багов.</li>
        <li><strong>Martin Kleppmann — «Designing Data-Intensive Applications» (DDIA)</strong> — лучший мост между классической теорией распределённых систем и современной практикой баз и потоков данных.</li>
        <li><strong>Fred Brooks — «The Mythical Man-Month» &amp; «No Silver Bullet» (1975 / 1986)</strong> — объяснение разницы между случайной сложностью (которую снимают инструменты) и сущностной сложностью задачи (которую не отменит ни один язык и ни один AI).</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Interactive Pendulum Explorer (5 cycles × 4 phases) */
    const cycles = {
      compute: {
        leftPole: 'Централизация',
        rightPole: 'Децентрализация / Край',
        phases: [
          {
            pos: 12,
            era: '1950–1975 · Мейнфреймы',
            name: 'Один гигантский центр и немые терминалы',
            why: 'Компьютер стоил миллионы долларов и занимал целый зал — его делили между десятками пользователей через time-sharing (Урок 3).',
            tax: 'Очереди за ресурсами, полная зависимость от центрального узла и монополия вендора (IBM).'
          },
          {
            pos: 86,
            era: '1981–2005 · Персональные ПК',
            name: 'Вычисления уехали на каждый рабочий стол',
            why: 'Микропроцессоры и закон Мура сделали компьютер дешёвым. Софт и данные переехали на локальные машины (Урок 6).',
            tax: 'Зоопарк версий ОС, ручные обновления, потерянные данные на сгоревшем диске и простаивающее на 90% железо.'
          },
          {
            pos: 18,
            era: '2006–2020 · Облака (AWS / GCP / Azure)',
            name: 'Новый мейнфрейм по HTTP API',
            why: 'Виртуализация и быстрый интернет вернули вычисления в гигантские дата-центры с оплатой по секундам (Урок 30).',
            tax: 'Скорость света (задержки), огромные счета за сетевой трафик (egress), приватность и vendor lock-in.'
          },
          {
            pos: 58,
            era: '2020–2026 · Гибрид: Облако + Edge + Локальный AI',
            name: 'Спираль равновесия: тяжёлое в облаке, быстрое на краю',
            why: 'CDN/Edge-функции (Урок 20), мощные NPU в ноутбуках и квантизованные локальные модели (Урок 43) делят работу между дата-центром и устройством.',
            tax: 'Синхронизация состояния и версий между облаком и краем сети.'
          }
        ]
      },
      db: {
        leftPole: 'Строгая схема и ACID',
        rightPole: 'Гибкость и масштаб без транзакций',
        phases: [
          {
            pos: 82,
            era: '1965–1975 · Иерархические БД (IMS)',
            name: 'Вложенные деревья и ручная навигация',
            why: 'Первые базы хранили документы-деревья напрямую на диске, повторяя структуру бумажных анкет (Урок 12).',
            tax: 'Любой новый тип отчёта требовал переписывать код обхода указателей с нуля.'
          },
          {
            pos: 14,
            era: '1979–2007 · Триумф SQL и реляционных БД',
            name: 'Таблицы, нормализация, B-деревья и ACID',
            why: 'Модель Кодда и транзакции Джима Грея (Уроки 12–13) дали независимость от диска и гарантии целостности денег.',
            tax: 'Болезненный горизонтальный шардинг на масштабе веба и долгие блокировки при ALTER TABLE.'
          },
          {
            pos: 88,
            era: '2007–2015 · Бунт NoSQL (Dynamo, MongoDB, Cassandra)',
            name: 'Отказ от JOIN и транзакций ради масштаба и JSON',
            why: 'Гигантам нужен был шардинг из коробки (Урок 25), а стартапам — гибкие документы без жёстких миграций (Урок 26).',
            tax: 'Схема и разрешение конфликтов eventual consistency свалились на плечи прикладных программистов.'
          },
          {
            pos: 36,
            era: '2016–2026 · Синтез: PostgreSQL JSONB + NewSQL',
            name: 'Транзакции вернулись вместе с гибкими документами',
            why: 'Spanner и CockroachDB вернули ACID в распределённый мир (Урок 29), а PostgreSQL забрал JSONB, поиск и векторы pgvector внутрь одной БД (Урок 15).',
            tax: 'Осознанный выбор: один Postgres для 85% задач, специализированные движки (ClickHouse, Redis) только по реальной боли.'
          }
        ]
      },
      arch: {
        leftPole: 'Единый монолит',
        rightPole: 'Десятки микросервисов',
        phases: [
          {
            pos: 14,
            era: '1995–2010 · Классический монолит (LAMP / Rails / J2EE)',
            name: 'Один репозиторий, один деплой, одна БД',
            why: 'Вызов функции в памяти стоит наносекунды, ACID-транзакция охватывает всю систему, локальный запуск прост.',
            tax: 'При росте команды до сотен человек границы модулей размывались («большой ком грязи»), а релизы блокировали друг друга.'
          },
          {
            pos: 88,
            era: '2014–2021 · Хайп микросервисов и Kubernetes',
            name: 'Каждой сущности — отдельный сервис и свою БД',
            why: 'Опыт Amazon и Netflix показал, как закон Конвея помогает сотням независимых команд релизиться без координации (Урок 33).',
            tax: 'Маленькие команды получили «распределённый монолит»: сетевые сбои, распределённый трейсинг, саги вместо транзакций и 30 YAML-манифестов ради одной правки.'
          },
          {
            pos: 28,
            era: '2022–2024 · Отлив: «обратно в монолит»',
            name: 'Публичные кейсы консолидации сервисов (включая Amazon Prime Video)',
            why: 'Команды посчитали счета за сериализацию, сетевой трафик и поддержку инфраструктуры и объединили чрезмерно раздробленные сервисы.',
            tax: 'Риск снова потерять дисциплину границ внутри единой кодовой базы.'
          },
          {
            pos: 42,
            era: '2024–2026 · Синтез: Модульный монолит + выделение по боли',
            name: 'Строгие модули в одном процессе, сервисы только по веской причине',
            why: 'На старте держат один артефакт с жёсткими контрактами модулей и выносят отдельный сервис лишь при реальном расхождении нагрузки, стека или оргструктуры.',
            tax: 'Требует архитектурной дисциплины на код-ревью, чтобы модули не лезли в чужие таблицы напрямую.'
          }
        ]
      },
      web: {
        leftPole: 'Рендеринг на сервере (SSR)',
        rightPole: 'Толстый клиент в браузере (SPA)',
        phases: [
          {
            pos: 14,
            era: '1995–2005 · Серверный HTML (CGI, PHP, Rails, Django)',
            name: 'Сервер собирает готовый HTML на каждый клик',
            why: 'Браузеры были слабыми, JavaScript медленным, а шаблон на сервере сразу отдавал готовый документ (Урок 9).',
            tax: 'Полная перезагрузка страницы на любое действие и мерцание интерфейса.'
          },
          {
            pos: 88,
            era: '2012–2020 · Эпоха тяжёлых SPA (Angular, React, Vue)',
            name: 'Сервер отдаёт пустой <code>&lt;div id="root"&gt;</code> и мегабайты JS',
            why: 'Движок V8 ускорил JS, а AJAX и JSON позволили строить отзывчивые приложения в браузере без перезагрузок (Уроки 11 и 23).',
            tax: 'Долгий первый экран на смартфонах, водопады запросов, проблемы с SEO и дублирование логики между клиентом и сервером.'
          },
          {
            pos: 30,
            era: '2020–2023 · Возвращение SSR и гидратации (Next.js, Nuxt)',
            name: 'Снова рендерим первый HTML на сервере',
            why: 'Мобильный трафик и метрики Core Web Vitals заставили отдавать готовый контент сразу, не дожидаясь загрузки 2 МБ скриптов.',
            tax: 'Двойная стоимость рендеринга (сервер + гидратация в браузере) и усложнение кэширования.'
          },
          {
            pos: 46,
            era: '2024–2026 · Гибриды: Server Components, Islands, HTMX',
            name: 'Статика и данные — с сервера, интерактив — точечными островами',
            why: 'Браузер получает готовый HTML и минимальный JS ровно для тех виджетов, где реально нужна мгновенная клиентская реакция.',
            tax: 'Более сложная ментальная модель границы между серверным и клиентским кодом.'
          }
        ]
      },
      client: {
        leftPole: 'Тонкий клиент (логика на сервере)',
        rightPole: 'Толстый клиент (логика на устройстве)',
        phases: [
          {
            pos: 16,
            era: '1970–1985 · Текстовые терминалы VT100',
            name: 'На столе только экран и клавиатура',
            why: 'Память и CPU на рабочем месте стоили слишком дорого — вся логика жила на центральной машине.',
            tax: 'Задержка каждого нажатия клавиши по сети и нулевая работа без связи.'
          },
          {
            pos: 86,
            era: '1990–2005 · Десктопные приложения (Windows / macOS)',
            name: 'Вся программа и файлы живут на диске пользователя',
            why: 'Дешёвые ПК дали мгновенный графический интерфейс (Photoshop, Excel, IDE), не зависящий от модема.',
            tax: 'Тяжёлые установщики, несовместимость версий файлов и невозможность совместной работы в реальном времени.'
          },
          {
            pos: 24,
            era: '2006–2018 · SaaS в браузере',
            name: 'Ноль установки: открыл URL и работаешь',
            why: 'Постоянный широкополосный интернет позволил перенести CRM, почту и документы в облачный браузер.',
            tax: 'Приложение умирает в самолёте и в метро, а каждый клик ждёт ответа дата-центра.'
          },
          {
            pos: 62,
            era: '2018–2026 · Local-First, SQLite, WASM и синхронизация (Figma, Linear)',
            name: 'Скорость толстого клиента + коллаборация облака',
            why: 'Локальная база в браузере/смартфоне (SQLite / IndexedDB), WebAssembly и фоновая синхронизация CRDT (Урок 39) дают 0 мс отклика и работу офлайн.',
            tax: 'Сложность слияния конфликтов и миграции локальных схем данных.'
          }
        ]
      }
    };

    let currentCycle = 'compute';
    let currentPhase = 0;

    const cycleBar = rootEl.querySelector('#pendulumCycleBar');
    const phaseSlider = rootEl.querySelector('#l44Phase');
    const phaseLabel = rootEl.querySelector('#l44PhaseLabel');
    const phaseBadge = rootEl.querySelector('#pendulumPhaseBadge');
    const pendulumSvg = rootEl.querySelector('#pendulumSvg');
    const pendulumInspector = rootEl.querySelector('#pendulumInspector');

    function renderPendulum() {
      const c = cycles[currentCycle];
      const p = c.phases[currentPhase];
      if (!c || !p || !pendulumSvg || !pendulumInspector) return;

      phaseBadge.textContent = `Фаза ${currentPhase + 1} / 4`;
      phaseLabel.textContent = p.era;

      // Map pos (0..100) to pendulum bob x (110..650) along a shallow arc
      const bobX = 110 + (p.pos / 100) * 540;
      const pivotX = 380;
      const pivotY = 18;
      const dx = (bobX - pivotX) / 270;
      const bobY = 112 - Math.abs(dx) * 18;

      // Trail dots for all 4 phases
      const dotsHTML = c.phases
        .map((ph, idx) => {
          const x = 110 + (ph.pos / 100) * 540;
          const d = (x - pivotX) / 270;
          const y = 112 - Math.abs(d) * 18;
          const active = idx === currentPhase;
          return `
            <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${active ? 11 : 6}" fill="${active ? 'var(--accent)' : 'var(--bg-subtle)'}" stroke="${active ? 'var(--accent)' : 'var(--border-strong)'}" stroke-width="2" />
            <text x="${x.toFixed(1)}" y="${(y + 26).toFixed(1)}" text-anchor="middle" fill="${active ? 'var(--accent)' : 'var(--text-muted)'}" font-family="var(--font-mono)" font-size="10.5" font-weight="${active ? '700' : '500'}">Ф${idx + 1}</text>
          `;
        })
        .join('');

      pendulumSvg.innerHTML = `
        <path d="M 110 94 Q 380 132 650 94" fill="none" stroke="var(--border-strong)" stroke-width="1.8" stroke-dasharray="5 4" />
        <circle cx="${pivotX}" cy="${pivotY}" r="5" fill="var(--text-muted)" />
        <line x1="${pivotX}" y1="${pivotY}" x2="${bobX.toFixed(1)}" y2="${bobY.toFixed(1)}" stroke="var(--accent)" stroke-width="2.2" />
        ${dotsHTML}
        <text x="20" y="32" fill="var(--cobalt)" font-family="var(--font-mono)" font-size="11.5" font-weight="700">← ${c.leftPole}</text>
        <text x="740" y="32" text-anchor="end" fill="var(--emerald)" font-family="var(--font-mono)" font-size="11.5" font-weight="700">${c.rightPole} →</text>
      `;

      pendulumInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${p.name}</div>
          <span class="badge badge-cobalt">${p.era}</span>
        </div>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Что толкнуло маятник сюда</div>
            <div>${p.why}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Какой налог заставил его качнуться дальше</div>
            <div>${p.tax}</div>
          </div>
        </div>
      `;
    }

    if (cycleBar) {
      cycleBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentCycle = btn.dataset.cycle;
          cycleBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          renderPendulum();
        });
      });
    }
    if (phaseSlider) {
      phaseSlider.addEventListener('input', () => {
        currentPhase = Number(phaseSlider.value);
        renderPendulum();
      });
    }
    renderPendulum();

    /* 2. Tech Evaluation Compass (Interactive Checklist) */
    const criteria = [
      {
        id: 'wall',
        label: '1. Реальная стена подтверждена замерами',
        hint: 'Вы упёрлись в конкретный лимит (CPU, RAM, I/O, релизы команды), а не решаете выдуманную проблему «на вырост».'
      },
      {
        id: 'gain',
        label: '2. Ожидаемый выигрыш — кратный (≥3–5×), а не косметические +15%',
        hint: 'Миграция почти всегда дороже плана; ради +15% скорости редко стоит менять фундамент.'
      },
      {
        id: 'tax',
        label: '3. Понятен скрытый налог и куда переезжает сложность',
        hint: 'Команда честно назвала новые риски: сеть, согласованность, отладка, бэкапы или найм.'
      },
      {
        id: 'simple',
        label: '4. Исчерпаны простые решения внутри текущего стека',
        hint: 'Проверены индексы, профилирование, кэш, партиционирование или модульность до ввода нового класса систем.'
      },
      {
        id: 'team',
        label: '5. Команда способна чинить это в проде в 3 часа ночи',
        hint: 'Есть люди, наблюдаемость, план отката и запас бюджета инноваций (Choose Boring Technology).'
      },
      {
        id: 'exit',
        label: '6. Есть стратегия выхода без полного переписывания',
        hint: 'Открытые форматы или чистый интерфейс не запирают данные навсегда у одного вендора.'
      }
    ];

    const stateChecks = { wall: true, gain: true, tax: false, simple: true, team: false, exit: true };
    const cases = {
      micro6: { wall: false, gain: false, tax: false, simple: false, team: false, exit: false },
      clickhouse: { wall: true, gain: true, tax: true, simple: true, team: true, exit: true },
      vllm: { wall: true, gain: true, tax: true, simple: true, team: true, exit: true },
      hype: { wall: false, gain: false, tax: false, simple: false, team: true, exit: false }
    };

    const compassList = rootEl.querySelector('#compassList');
    const compassMetrics = rootEl.querySelector('#compassMetrics');
    const compassVerdict = rootEl.querySelector('#compassVerdict');
    const compassBadge = rootEl.querySelector('#compassScoreBadge');

    function renderCompass() {
      if (!compassList || !compassMetrics) return;
      compassList.innerHTML = criteria
        .map((c) => {
          const checked = Boolean(stateChecks[c.id]);
          return `
            <button type="button" class="quiz-opt ${checked ? 'correct' : ''}" data-crit="${c.id}" style="display: flex; align-items: flex-start; gap: 10px;">
              <span class="mono" style="font-weight: 700; min-width: 22px;">${checked ? '[✓]' : '[ ]'}</span>
              <span>
                <strong style="display: block; color: var(--text);">${c.label}</strong>
                <span style="font-size: 12.5px; color: var(--text-secondary);">${c.hint}</span>
              </span>
            </button>
          `;
        })
        .join('');

      compassList.querySelectorAll('[data-crit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.crit;
          stateChecks[id] = !stateChecks[id];
          renderCompass();
        });
      });

      const score = Object.values(stateChecks).filter(Boolean).length;
      const missingWall = !stateChecks.wall;
      const missingTax = !stateChecks.tax || !stateChecks.team;

      let status = '';
      let badgeCls = '';
      let riskLevel = '';
      let verdict = '';

      if (score >= 5 && stateChecks.wall) {
        status = 'Зелёный свет (пилот)';
        badgeCls = 'badge badge-emerald';
        riskLevel = 'Низкий риск хайпа';
        verdict = 'Сильная инженерная заявка: новая технология бьёт в измеренную стену, простые меры исчерпаны, а команда понимает цену эксплуатации. Запускайте ограниченный пилот с метриками до/после.';
      } else if (score >= 3 && !missingWall) {
        status = 'Жёлтый свет (нужен разбор)';
        badgeCls = 'badge badge-accent';
        riskLevel = 'Средний риск переусложнения';
        verdict = 'Проблема реальна, но не закрыты критичные тылы (чаще всего не просчитан скрытый налог эксплуатации или не проверены простые улучшения в текущем стеке). Сначала проведите короткий эксперимент и опишите план отката.';
      } else {
        status = 'Красный свет (высокий риск хайпа)';
        badgeCls = 'badge badge-rose';
        riskLevel = 'Высокий риск граблей';
        verdict = missingWall
          ? 'Главный тревожный сигнал: вы не зафиксировали реальную стену замерами. Внедрение новой технологии без измеренной боли почти гарантированно добавит операционный налог без пользы для продукта.'
          : 'Слишком много открытых рисков для текущей команды. По правилу «Choose Boring Technology» выгоднее сначала выжать максимум из проверенного стека.';
      }

      compassBadge.className = badgeCls;
      compassBadge.textContent = `${score} / 6 · ${status}`;

      compassMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Пройдено критериев</div>
          <div class="metric-value">${score} из 6</div>
          <div class="metric-hint">${riskLevel}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Измеренная стена</div>
          <div class="metric-value" style="font-size: 16px;">${stateChecks.wall ? 'Подтверждена' : 'Не доказана'}</div>
          <div class="metric-hint">главное условие миграции</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Готовность к налогу</div>
          <div class="metric-value" style="font-size: 16px;">${missingTax ? 'Есть слепые зоны' : 'Просчитана'}</div>
          <div class="metric-hint">эксплуатация и откат</div>
        </div>
      `;
      compassVerdict.innerHTML = `<strong>Вердикт компаса:</strong> ${verdict}`;
    }

    const caseBar = rootEl.querySelector('#compassPresetBar');
    if (caseBar) {
      caseBar.querySelectorAll('[data-case]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const preset = cases[btn.dataset.case];
          if (!preset) return;
          Object.assign(stateChecks, preset);
          renderCompass();
        });
      });
    }
    renderCompass();

    /* 3. Final Quiz (answer distribution: [3, 2, 0, 1, 2, 1] -> 0:1, 1:2, 2:2, 3:1) */
    const quizData = [
      {
        q: '1. Почему возврат от микросервисов к модульному монолиту или от NoSQL к SQL с JSONB называют движением по спирали, а не шагом назад в прошлое?',
        options: [
          'Потому что программисты забыли, как писать код без библиотек 1980-х',
          'Потому что современное железо работает медленнее серверов 1990-х',
          'Потому что названия технологий просто меняют каждые пять лет без изменения архитектуры',
          'Потому что новый виток сохраняет полезные находки прошлого маятника (например, JSONB, CI/CD, строгие контракты модулей), отбрасывая избыточный налог крайностей'
        ],
        answer: 3,
        explanation: 'Каждый цикл оставляет работающие инструменты и отсекает перегибы: модульный монолит использует контейнеры и CI/CD, а Postgres JSONB объединил гибкость документов с ACID.'
      },
      {
        q: '2. Как «закон сохранения сложности» проявился в массовой миграции стартапов с реляционных БД на «schemaless» NoSQL в начале 2010-х?',
        options: [
          'Схема данных полностью исчезла и перестала влиять на работу программы',
          'База данных научилась сама исправлять логические ошибки в коде приложения',
          'Сложность контроля схемы не исчезла, а просто переехала из СУБД в прикладной код, где пришлось вручную обрабатывать разные старые и новые форматы документов',
          'Сетевая задержка между серверами стала равна нулю'
        ],
        answer: 2,
        explanation: 'Схему нельзя отменить: можно выбрать, проверять ли её при записи (schema-on-write в СУБД) или разгребать при чтении в коде приложения (schema-on-read).'
      },
      {
        q: '3. Какой один и тот же инженерный приём (indirection) одновременно лежит в основе виртуальной памяти ОС, DNS, Apache Iceberg и vLLM PagedAttention?',
        options: [
          'Добавление промежуточной таблицы соответствий (указателей), отделяющей стабильное логическое имя или адрес от изменчивого физического расположения',
          'Полный отказ от кэширования ради чтения напрямую с магнитной ленты',
          'Переписывание всех программ на ассемблер конкретной модели CPU',
          'Запрет на параллельное выполнение потоков в системе'
        ],
        answer: 0,
        explanation: 'Дополнительный уровень косвенности позволяет менять физическую раскладку (страницы RAM, IP-адреса, файлы Parquet, блоки KV-кэша), не ломая логический контракт потребителя.'
      },
      {
        q: '4. В чём главный смысл принципа «Choose Boring Technology» (Дэн Маккинли) при выборе стека нового продукта?',
        options: [
          'Никогда не обновлять версии языков и баз данных, пока сервер не сгорит физически',
          'У команды ограничен бюджет внимания и времени на борьбу с неожиданными багами; зрелые предсказуемые технологии позволяют потратить «токены инноваций» на то, что реально отличает продукт',
          'Новые технологии всегда работают медленнее старых на любых задачах',
          'Использовать только технологии, созданные до 1980 года'
        ],
        answer: 1,
        explanation: 'Любая незнакомая технология приносит неизвестные режимы отказов. Тратить бюджет инноваций стоит там, где новинка даёт кратное преимущество по реальной стене бизнеса.'
      },
      {
        q: '5. Стартап из семи инженеров жалуется на медленные отчёты по таблице в 30 ГБ в PostgreSQL и хочет сразу внедрить Kafka + Spark + 12 микросервисов. Какой шаг по инженерному компасу будет первым?',
        options: [
          'Срочно арендовать 50 серверов под кластер Hadoop MapReduce',
          'Переписать весь бэкенд на ассемблер ради экономии тактов',
          'Сделать замеры узкого места (EXPLAIN ANALYZE), проверить индексы, реплику чтения или лёгкий OLAP-инструмент вроде DuckDB/ClickHouse, прежде чем брать на себя налог распределённой системы',
          'Удалить все индексы в PostgreSQL, чтобы ускорить SELECT-запросы'
        ],
        answer: 2,
        explanation: '30 ГБ — небольшой объём для современного железа. Сначала измеряют реальную стену и исчерпывают простые средства в текущем стеке, избегая ненужного налога кластеров и микросервисов.'
      },
      {
        q: '6. Какое наблюдение Фреда Брукса («No Silver Bullet») остаётся верным даже в эпоху LLM и кодогенерирующих агентов?',
        options: [
          'Компьютеры никогда не превысят тактовую частоту 100 МГц',
          'Инструменты отлично снимают случайную сложность (синтаксис, шаблонный код, деплой), но сущностную сложность — точное понимание задачи, граничных случаев и архитектуры — нельзя устранить одной «серебряной пулей»',
          'Ни один язык программирования не должен иметь сборщик мусора',
          'Добавление людей в запаздывающий проект всегда ускоряет его ровно в два раза'
        ],
        answer: 1,
        explanation: 'От компиляторов и облаков до AI-агентов инструменты ускоряют реализацию, но ответственность за выбор верных компромиссов, границ системы и верификацию смысла остаётся на инженере.'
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
