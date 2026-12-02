window.ITH_LESSONS['16-indexes-query-planners-and-mvcc'] = {
  lead: 'В 1970-х базы данных научились не терять деньги при сбоях, но за строгий порядок пришлось платить очередями. Стоило запустить длинный аналитический отчёт — и оформление новых заказов замирало.',
  html: `
    <section class="lesson-section">
      <h2 id="wall-2pl">Стена эпохи: почему один отчёт замораживал всю базу</h2>
      <p>К концу 1970-х реляционные СУБД уже умели выполнять транзакции ACID с помощью B-деревьев и журнала WAL. Но как только к базе подключались десятки пользователей одновременно, всплыла другая проблема: <strong>конфликт читателей и писателей</strong>.</p>
      <p>Классический способ обеспечить изоляцию — <strong>строгая двухфазная блокировка (Strict 2PL)</strong>. Правило жёсткое: если транзакция читает строку, она вешает на неё разделяемую блокировку (<em>shared lock</em>). Пока эта блокировка не снята, никто не может изменить строку. А если кто-то обновляет строку и взял эксклюзивную блокировку (<em>exclusive lock</em>), все читатели встают в очередь и ждут завершения транзакции.</p>
      <p>На бумаге схема выглядела аккуратно, но в живой системе быстро превращалась в затор:</p>
      <ul>
        <li><strong>Бухгалтерский отчёт кладёт кассу.</strong> Запрос <code>SELECT SUM(amount) FROM orders</code> пробегает по миллиону строк и удерживает на них блокировки чтения (или блокировку всей таблицы) до самого конца. Покупатели в этот момент не могут оформить заказ — их <code>UPDATE</code> и <code>INSERT</code> висят в ожидании.</li>
        <li><strong>Взаимные блокировки (deadlocks).</strong> Транзакция A заблокировала счёт №1 и ждёт счёт №2, а транзакция B сделала наоборот. Базе приходится запускать детектор циклов и принудительно откатывать одну из транзакций.</li>
        <li><strong>Эскалация блокировок.</strong> Хранить в памяти миллион отдельных блокировок строк дорого. Ранние СУБД при превышении порога молча заменяли строчные блокировки одной блокировкой на всю таблицу.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки 1980-х</div>
        <p>Первой реакцией инженеров стали грязные компромиссы: в SQL-серверах появился хинт <code>NOLOCK</code> (уровень <code>READ UNCOMMITTED</code>), разрешавший отчётам читать незафиксированные данные без блокировок. Итог предсказуем: отчёт мог дважды посчитать одну и ту же переехавшую по B-дереву строку или сложить деньги с транзакции, которая через секунду откатится. Второй обходной путь — ночные окна обслуживания: отчёты запрещали запускать днём, пока идут продажи.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="mvcc-breakthrough">Прорыв MVCC: читатели видят прошлое, писатели строят будущее</h2>
      <p>В 1978 году аспирант MIT <strong>Дэвид Рид</strong> в своей диссертации предложил отказаться от мысли, что у каждой строки в базе есть только одно текущее значение. Зачем читателю ждать, пока писатель закончит правку, если можно хранить <strong>несколько версий одной и той же строки</strong>?</p>
      <p>Эта идея получила название <strong>MVCC (Multi-Version Concurrency Control)</strong>. Когда транзакция T2 меняет баланс счёта с 1000 до 800, база не затирает старое число на месте. Она создаёт новую версию строки с пометкой «действует начиная с транзакции T2», а старую помечает как «устарела с T2». Если длинный отчёт T1 стартовал раньше T2, он просто игнорирует новую версию и спокойно читает свой согласованный снимок данных (<em>snapshot</em>).</p>
      <p>Главное правило MVCC сформулировано коротко: <strong>читатели никогда не блокируют писателей, а писатели никогда не блокируют читателей</strong>. Блокируются только два писателя, если они пытаются одновременно обновить одну и ту же строку.</p>

      <div class="widget-card" id="mvccTimelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор конкурентности: Strict 2PL против MVCC</div>
            <div class="widget-subtitle">Переключите механизм и пройдите 4 шага выполнения отчёта T1 и платежа T2</div>
          </div>
          <span class="badge badge-accent" id="mvccModeBadge">Strict 2PL</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-mode="2pl">Strict 2PL (блокировки)</button>
            <button type="button" class="tab-btn" data-mode="mvcc">MVCC (версии строк)</button>
          </div>

          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="mvccStep">Момент времени</label>
                <span class="calc-field-val" id="mvccStepLabel">Шаг 1 / 4</span>
              </div>
              <input type="range" id="mvccStep" min="0" max="3" step="1" value="0" />
            </div>
          </div>

          <div class="calc-metrics" id="mvccMetrics"></div>
          <div class="calc-verdict" id="mvccStory"></div>
        </div>
      </div>

      <h3>Две школы реализации MVCC: PostgreSQL против MySQL InnoDB</h3>
      <p>Идея одна, но на диске её воплотили двумя противоположными способами. От выбора зависит, какая именно эксплуатационная боль догонит команду через год продакшена.</p>

      <div class="widget-card" id="mvccEnginesWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Как хранятся версии строк внутри диска</div>
            <div class="widget-subtitle">Сравните подход append-only в PostgreSQL и Undo Log в MySQL InnoDB</div>
          </div>
          <span class="badge badge-cobalt">Архитектура движков</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-engine="pg">PostgreSQL (Heap + VACUUM)</button>
            <button type="button" class="tab-btn" data-engine="innodb">MySQL InnoDB (In-place + Undo Log)</button>
          </div>

          <div class="tab-panel active" data-engine-panel="pg">
            <p><strong>Механика записи:</strong> при любом <code>UPDATE</code> PostgreSQL не перезаписывает строку. Он кладёт рядом в таблицу (heap) новый кортеж с заголовком <code>xmin</code> (номер создавшей транзакции), а у старого выставляет <code>xmax</code> (номер удалившей транзакции). Все вторичные индексы (если не сработала оптимизация HOT) приходится обновлять, чтобы они указывали на новый физический адрес строки.</p>
            <p><strong>Плюс:</strong> мгновенный <code>ROLLBACK</code> — откатывать на диске ничего не нужно, достаточно пометить номер транзакции как отменённый в логе статусов <code>CLOG</code>.</p>
            <p><strong>Цена решения:</strong> таблица пухнет от мёртвых версий (<em>table bloat</em>). Нужен фоновый сборщик мусора <code>autovacuum</code>. Если оставить открытую транзакцию на несколько часов, <code>VACUUM</code> не сможет очистить ни одной устаревшей версии, созданной после её старта, а при переполнении 32-битного счётчика транзакций (2 млрд) база принудительно остановит запись (<em>transaction ID wraparound</em>).</p>
          </div>

          <div class="tab-panel" data-engine-panel="innodb">
            <p><strong>Механика записи:</strong> InnoDB перезаписывает строку прямо на месте в кластерном B+дереве, а предыдущую дельту сбрасывает в отдельный журнал <strong>Undo Log</strong>, связывая версии указателем <code>roll_ptr</code>. Вторичные индексы ссылаются на первичный ключ, поэтому при обновлении неиндексированного поля их вообще не нужно трогать.</p>
            <p><strong>Плюс:</strong> основная таблица остаётся компактной и почти не раздувается от частых <code>UPDATE</code>, а свежие данные всегда лежат прямо в актуальной странице.</p>
            <p><strong>Цена решения:</strong> чем дольше идёт старый отчёт, тем длиннее цепочка в Undo Log, по которой приходится «отматывать» каждую строку назад. А откат гигантской транзакции (<code>ROLLBACK</code>) в InnoDB может длиться минутами и часами, потому что движок обязан физически применить Undo Log обратно.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cbo-selinger">Планировщик запросов: как база выбирает путь без подсказок</h2>
      <p>Когда Эдгар Кодд предложил декларативный SQL (Урок 12), скептики смеялись: «Машина никогда не составит план запроса так же хорошо, как опытный программист на навигационной базе». Опровергла их в 1979 году <strong>Патриция Селинджер</strong> с командой проекта IBM System R.</p>
      <p>До статьи Селинджер существовали только <em>правила</em> (Rule-Based Optimizer): «видишь индекс — всегда используй индекс». На практике правило часто вредило. Если запрос отбирает 40% таблицы, бегать по B-дереву и делать сотни тысяч случайных чтений страниц с диска (random I/O) в разы медленнее, чем прочитать таблицу подряд одним потоком (sequential I/O).</p>
      <p>Селинджер придумала <strong>стоимостной оптимизатор (Cost-Based Optimizer, CBO)</strong>. Его схема до сих пор лежит в основе PostgreSQL, Oracle, MySQL и SQL Server:</p>
      <ol>
        <li>База заранее собирает <strong>статистику</strong> по столбцам: число уникальных значений, долю <code>NULL</code>, самые частые значения (MCV) и гистограммы распределения.</li>
        <li>Для входящего SQL-запроса оптимизатор перебирает варианты исполнения: <code>Seq Scan</code>, <code>Index Scan</code>, <code>Bitmap Index Scan</code>, а для соединений — <code>Nested Loop</code>, <code>Hash Join</code> и <code>Merge Join</code>.</li>
        <li>Каждому плану выставляется оценка стоимости в условных единицах с учётом I/O и CPU, после чего запускается самый дешёвый план.</li>
      </ol>

      <div class="widget-card" id="cboCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор планировщика (CBO): Index Scan или Seq Scan?</div>
            <div class="widget-subtitle">Подвигайте селективность фильтра и стоимость случайного I/O — посмотрите, где оптимизатор бросает индекс</div>
          </div>
          <span class="badge badge-emerald" id="cboWinnerBadge">Index Scan</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cboRows">Строк в таблице</label>
                <span class="calc-field-val" id="cboRowsVal">1 000 000</span>
              </div>
              <input type="range" id="cboRows" min="100" max="5000" step="100" value="1000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cboSelectivity">Доля строк под WHERE (%)</label>
                <span class="calc-field-val" id="cboSelectivityVal">2.0%</span>
              </div>
              <input type="range" id="cboSelectivity" min="0.2" max="50" step="0.2" value="2" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cboRandomCost">Цена случайного чтения (random_page_cost)</label>
                <span class="calc-field-val" id="cboRandomCostVal">4.0 (HDD)</span>
              </div>
              <input type="range" id="cboRandomCost" min="1.1" max="4.5" step="0.1" value="4.0" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cboCorr">Физический порядок строк (кластеризация)</label>
                <span class="calc-field-val" id="cboCorrVal">Вразброс</span>
              </div>
              <input type="range" id="cboCorr" min="0" max="1" step="1" value="0" />
            </div>
          </div>
          <div class="calc-metrics" id="cboMetrics"></div>
          <div class="calc-verdict" id="cboVerdict"></div>
        </div>
      </div>

      <h3>Почему быстрый запрос внезапно замедляется в 100 раз</h3>
      <p>Главный враг стоимостного оптимизатора — <strong>ошибка оценки числа строк (cardinality estimation)</strong>. Планировщик по умолчанию считает столбцы независимыми. Если в таблице машин 10% марки «BMW» и 5% модели «X5», он перемножит вероятности (0.1 × 0.05 = 0.5%) и решит, что вернётся 500 строк вместо реальных 50 000. Выбрав под «500 строк» алгоритм <code>Nested Loop</code>, база вместо 50 миллисекунд будет считать запрос полминуты.</p>
      <p>Другой частый сценарий — устаревшая статистика после массовой загрузки данных до запуска <code>ANALYZE</code>, или параметр <code>random_page_cost = 4.0</code>, оставшийся по умолчанию со времён механических HDD, хотя база давно переехала на NVMe SSD (где случайное чтение почти не дороже последовательного, около <code>1.1</code>).</p>
    </section>

    <section class="lesson-section">
      <h2 id="write-skew">Побочный эффект MVCC: скрытая аномалия Write Skew</h2>
      <p>MVCC ускорил OLTP-системы в разы, но породил тонкую ловушку, которую в 1995 году описали Хэл Беренсон, Джим Грей и коллеги в статье <em>«A Critique of ANSI SQL Isolation Levels»</em>. Стандарт SQL-92 определял уровни изоляции через три феномена (грязное чтение, неповторяющееся чтение, фантомы), но оказался слеп к аномалии <strong>Write Skew (искажение записи)</strong>.</p>
      <p>Представьте больницу с правилом: на дежурстве всегда должен оставаться хотя бы один врач. Сейчас дежурят двое — Алиса и Боб. Оба одновременно открывают приложение и жмут «уйти с дежурства»:</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Момент</th>
              <th>Транзакция Алисы (T1)</th>
              <th>Транзакция Боба (T2)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">t1</td>
              <td><code>BEGIN ISOLATION LEVEL REPEATABLE READ;</code></td>
              <td><code>BEGIN ISOLATION LEVEL REPEATABLE READ;</code></td>
            </tr>
            <tr>
              <td class="mono">t2</td>
              <td><code>SELECT COUNT(*) FROM doctors WHERE on_call = true;</code> → видит <strong>2</strong></td>
              <td><code>SELECT COUNT(*) FROM doctors WHERE on_call = true;</code> → видит <strong>2</strong></td>
            </tr>
            <tr>
              <td class="mono">t3</td>
              <td>2 ≥ 2, можно уходить:<br><code>UPDATE doctors SET on_call = false WHERE name = 'Alice';</code></td>
              <td>2 ≥ 2, можно уходить:<br><code>UPDATE doctors SET on_call = false WHERE name = 'Bob';</code></td>
            </tr>
            <tr>
              <td class="mono">t4</td>
              <td><code>COMMIT;</code> — успешно (строка Алисы свободна)</td>
              <td><code>COMMIT;</code> — успешно (строка Боба свободна)</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Обе транзакции изменили <strong>разные строки</strong>, поэтому MVCC не увидел конфликта записи. В результате на дежурстве осталось ноль врачей — бизнес-инвариант нарушен при вполне строгом уровне <code>Snapshot Isolation</code> (в PostgreSQL так называется <code>REPEATABLE READ</code>). Чтобы закрыть эту дыру, пришлось либо явно блокировать прочитанные строки через <code>SELECT ... FOR UPDATE</code>, либо внедрять алгоритм <strong>SSI (Serializable Snapshot Isolation)</strong>, который появился в PostgreSQL 9.1 (2011) и отслеживает зависимости чтения-записи без полной остановки читателей.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как уложилась механика MVCC, различия движков и логика стоимостного планировщика.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 16</div>
            <div class="widget-subtitle">6 инженерных сценариев с разбором причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к следующему уроку</h2>
      <p>MVCC снял блокировки между отчётами и заказами, а оптимизатор научился разумно выбирать индексы. Но осталась физическая стена диска: даже без единой блокировки аналитический запрос по 100 миллионам заказов всё равно вычитывал с диска все 50 столбцов каждой строки — адреса доставки, комментарии, JSON-метаданные — хотя аналитику нужны были только дата и сумма.</p>
      <p>В <strong>Уроке 17</strong> разберём, как ради этой боли базу буквально «повернули на 90 градусов» и придумали колоночные хранилища (Vertica, ClickHouse, Parquet).</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите реальный инцидент: <em>в PostgreSQL есть индекс по колонке <code>status</code>, но запрос <code>WHERE status = 'paid'</code> делает <code>Seq Scan</code> и тормозит. При этом в таблице 92% заказов имеют статус <code>paid</code>. Почему индекс не сработал и какой именно индекс (подсказка: partial index или составной) реально поможет, если чаще всего вы ищете не <code>paid</code>, а редкие <code>pending</code> (0.3%)?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>Patricia G. Selinger et al. — «Access Path Selection in a Relational Database Management System» (1979)</strong> — работа команды System R, создавшая стоимостный оптимизатор запросов.</li>
        <li><strong>Hal Berenson et al. — «A Critique of ANSI SQL Isolation Levels» (1995)</strong> — классическая статья с формализацией Snapshot Isolation и аномалии Write Skew.</li>
        <li><strong>David P. Reed — «Naming and Synchronization in a Decentralized Computer System» (MIT, 1978)</strong> — диссертация, в которой впервые описана многоверсионность (MVCC).</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. 2PL vs MVCC Timeline Simulator */
    const mvccWidget = rootEl.querySelector('#mvccTimelineWidget');
    if (mvccWidget) {
      let mode = '2pl';
      const modeBtns = mvccWidget.querySelectorAll('.tab-btn');
      const modeBadge = mvccWidget.querySelector('#mvccModeBadge');
      const stepInput = mvccWidget.querySelector('#mvccStep');
      const stepLabel = mvccWidget.querySelector('#mvccStepLabel');
      const metricsEl = mvccWidget.querySelector('#mvccMetrics');
      const storyEl = mvccWidget.querySelector('#mvccStory');

      const scenarios = {
        '2pl': [
          {
            t1: 'Читает таблицу (Shared Lock)',
            t2: 'Ещё не стартовала',
            lockState: 'S-Lock на строках #1..#1M',
            story: 'T1 (длинный отчёт SUM(balance)) стартует и начинает навешивать разделяемые блокировки (Shared Lock) на прочитанные строки. Пока конфликтовать не с кем.'
          },
          {
            t1: 'Считает сумму (50% готово)',
            t2: 'ЗАБЛОКИРОВАНА (ждёт X-Lock)',
            lockState: 'Конфликт: S-Lock держит T2',
            story: 'Приходит платёж T2: UPDATE accounts SET balance = 800 WHERE id = 42. Строка #42 уже под S-Lock отчёта T1. T2 не может получить X-Lock и засыпает в очереди ожидания.'
          },
          {
            t1: 'Завершает скан и делает COMMIT',
            t2: 'Разблокирована, пишет 800',
            lockState: 'S-Lock снят → взят X-Lock',
            story: 'Только спустя 12 секунд отчёт T1 заканчивает работу и отпускает блокировки. Лишь теперь платёж покупателя T2 получает доступ к строке #42 и фиксирует изменение.'
          },
          {
            t1: 'Готово (увидела 1000)',
            t2: 'Готово (задержка +12 000 мс)',
            lockState: 'Чисто, но p99 платежей разрушен',
            story: 'Итог Strict 2PL: данные согласованы, но пока шёл один аналитический отчёт, десятки клиентских платежей висели в ожидании и отваливались по таймауту.'
          }
        ],
        mvcc: [
          {
            t1: 'Снимок на момент txid = 100',
            t2: 'Ещё не стартовала',
            lockState: 'Блокировок чтения нет (0)',
            story: 'Отчёт T1 получает снимок (snapshot) с границей txid = 100. Он будет видеть только версии строк, зафиксированные до 100. Никаких Shared Lock на строки не вешается.'
          },
          {
            t1: 'Считает сумму (50% готово)',
            t2: 'Создаёт версию v2 (xmin = 101)',
            lockState: 'Строка #42: v1 (1000) + v2 (800)',
            story: 'Приходит платёж T2 (txid = 101). Вместо перезаписи она добавляет новую версию строки #42 (balance = 800, xmin = 101), а у старой (balance = 1000) проставляет xmax = 101. T1 и T2 не мешают друг другу.'
          },
          {
            t1: 'Читает #42 → берёт v1 (1000)',
            t2: 'Уже сделала COMMIT (3 мс)',
            lockState: 'Обе работают параллельно',
            story: 'Платёж T2 давно завершился за 3 мс. Когда отчёт T1 добирается до строки #42, он видит, что xmin новой версии (101) позже его снимка (100), и спокойно читает старую версию v1 (1000).'
          },
          {
            t1: 'Готово (цельный снимок: 1000)',
            t2: 'Готово (задержка 3 мс)',
            lockState: 'v1 станет мусором для VACUUM / Purge',
            story: 'Итог MVCC: отчёт получил математически цельный срез на момент старта, платёж прошёл за 3 мс без ожидания. Единственная цена — старую версию v1 потом нужно убрать сборщику мусора.'
          }
        ]
      };

      function renderMvcc() {
        const idx = Number(stepInput.value);
        const s = scenarios[mode][idx];
        modeBadge.textContent = mode === '2pl' ? 'Strict 2PL' : 'MVCC Snapshot';
        modeBadge.className = `badge ${mode === '2pl' ? 'badge-rose' : 'badge-emerald'}`;
        stepLabel.textContent = `Шаг ${idx + 1} / 4`;
        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Отчёт T1 (SELECT SUM)</div>
            <div class="metric-value" style="font-size: 14px;">${s.t1}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Платёж T2 (UPDATE #42)</div>
            <div class="metric-value" style="font-size: 14px; color: ${mode === '2pl' && idx === 1 ? 'var(--rose)' : 'var(--text)'};">${s.t2}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Состояние хранилища</div>
            <div class="metric-value" style="font-size: 14px;">${s.lockState}</div>
          </div>
        `;
        storyEl.innerHTML = `<strong>Что происходит на шаге ${idx + 1}:</strong> ${s.story}`;
      }

      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.mode;
          modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderMvcc();
        });
      });
      stepInput.addEventListener('input', renderMvcc);
      renderMvcc();
    }

    /* 2. Postgres vs InnoDB Tabs */
    const enginesWidget = rootEl.querySelector('#mvccEnginesWidget');
    if (enginesWidget) {
      const btns = enginesWidget.querySelectorAll('.tab-btn');
      const panels = enginesWidget.querySelectorAll('[data-engine-panel]');
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const eng = btn.dataset.engine;
          btns.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.enginePanel === eng));
        });
      });
    }

    /* 3. Cost-Based Optimizer Calculator */
    const cboWidget = rootEl.querySelector('#cboCalcWidget');
    if (cboWidget) {
      const rowsEl = cboWidget.querySelector('#cboRows');
      const selEl = cboWidget.querySelector('#cboSelectivity');
      const randEl = cboWidget.querySelector('#cboRandomCost');
      const corrEl = cboWidget.querySelector('#cboCorr');

      const rowsVal = cboWidget.querySelector('#cboRowsVal');
      const selVal = cboWidget.querySelector('#cboSelectivityVal');
      const randVal = cboWidget.querySelector('#cboRandomCostVal');
      const corrVal = cboWidget.querySelector('#cboCorrVal');
      const winnerBadge = cboWidget.querySelector('#cboWinnerBadge');
      const metricsEl = cboWidget.querySelector('#cboMetrics');
      const verdictEl = cboWidget.querySelector('#cboVerdict');

      function renderCbo() {
        const totalRows = Number(rowsEl.value) * 1000;
        const selPct = Number(selEl.value);
        const sel = selPct / 100;
        const randomPageCost = Number(randEl.value);
        const clustered = Number(corrEl.value) === 1;

        rowsVal.textContent = totalRows.toLocaleString('ru-RU');
        selVal.textContent = `${selPct.toFixed(1)}%`;
        const diskLabel = randomPageCost <= 1.3 ? 'NVMe SSD' : randomPageCost <= 2.2 ? 'SATA SSD' : 'HDD';
        randVal.textContent = `${randomPageCost.toFixed(1)} (${diskLabel})`;
        corrVal.textContent = clustered ? 'Отсортированы (corr ≈ 1)' : 'Вразброс (corr ≈ 0)';

        const rowsPerPage = 80;
        const totalPages = Math.ceil(totalRows / rowsPerPage);
        const matchedRows = Math.max(1, Math.round(totalRows * sel));

        // PostgreSQL-like simplified cost model:
        // Seq Scan: totalPages * 1.0 + totalRows * 0.01
        const seqCost = Math.round(totalPages * 1.0 + totalRows * 0.01);

        // Index Scan:
        // B-tree descent (~4 pages) + leaf pages (~matchedRows / 300) + heap page fetches
        const leafPages = Math.ceil(matchedRows / 300);
        // Mackert-Lohman style approximation for distinct heap pages touched when unclustered
        const heapPagesTouched = clustered
          ? Math.ceil(matchedRows / rowsPerPage)
          : Math.round(totalPages * (1 - Math.pow(1 - 1 / totalPages, matchedRows)));
        const heapCostPerPage = clustered ? 1.0 : randomPageCost;
        const indexCost = Math.round((4 + leafPages) * 1.0 + heapPagesTouched * heapCostPerPage + matchedRows * 0.015);

        const indexWins = indexCost < seqCost;
        const ratio = indexWins ? (seqCost / Math.max(1, indexCost)) : (indexCost / Math.max(1, seqCost));

        winnerBadge.textContent = indexWins ? 'План: Index Scan' : 'План: Seq Scan';
        winnerBadge.className = `badge ${indexWins ? 'badge-emerald' : 'badge-accent'}`;

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Стоимость Index Scan</div>
            <div class="metric-value" style="color: ${indexWins ? 'var(--emerald)' : 'var(--rose)'};">${indexCost.toLocaleString('ru-RU')}</div>
            <div class="metric-hint">страниц heap: ${heapPagesTouched.toLocaleString('ru-RU')} из ${totalPages.toLocaleString('ru-RU')}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Стоимость Seq Scan</div>
            <div class="metric-value" style="color: ${!indexWins ? 'var(--emerald)' : 'var(--text)'};">${seqCost.toLocaleString('ru-RU')}</div>
            <div class="metric-hint">последовательно ${totalPages.toLocaleString('ru-RU')} стр.</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Строк под фильтр</div>
            <div class="metric-value">${matchedRows.toLocaleString('ru-RU')}</div>
            <div class="metric-hint">выигрыш плана: ×${ratio.toFixed(1)}</div>
          </div>
        `;

        if (indexWins) {
          verdictEl.innerHTML = `<strong>Вердикт планировщика: Index Scan.</strong> Запрос забирает лишь ${selPct.toFixed(1)}% таблицы (${matchedRows.toLocaleString('ru-RU')} строк). Даже с ценой случайного чтения ${randomPageCost.toFixed(1)} выгоднее спуститься по B-дереву, чем прогонять все ${totalPages.toLocaleString('ru-RU')} страниц таблицы.`;
        } else {
          verdictEl.innerHTML = `<strong>Вердикт планировщика: Seq Scan (индекс проигнорирован!).</strong> При доле ${selPct.toFixed(1)}% разбросанные строки задевают ${heapPagesTouched.toLocaleString('ru-RU')} из ${totalPages.toLocaleString('ru-RU')} страниц таблицы. Прыгать туда-сюда по индексу с коэффициентом ${randomPageCost.toFixed(1)} в ${ratio.toFixed(1)}× дороже, чем прочитать таблицу подряд. Попробуйте снизить <code>random_page_cost</code> до 1.1 или включить кластеризацию — граница сдвинется.`;
        }
      }

      [rowsEl, selEl, randEl, corrEl].forEach((el) => el.addEventListener('input', renderCbo));
      renderCbo();
    }

    /* 4. Quiz (answers: [2, 0, 3, 1, 3, 0]) */
    const quizData = [
      {
        q: '1. Почему в классических базах со строгой двухфазной блокировкой (Strict 2PL) длинный SELECT-отчёт парализовал запись новых заказов?',
        options: [
          'Потому что жёсткий диск в 1980-х умел либо только читать, либо только писать раз в час',
          'Потому что SQL запрещал выполнять два разных запроса в одном соединении',
          'Потому что читающий отчёт удерживал разделяемые блокировки (Shared Locks) на строках и не давал транзакциям записи получить Exclusive Lock до своего завершения',
          'Потому что B-дерево перестраивалось с нуля при каждом SELECT'
        ],
        answer: 2,
        explanation: 'В Strict 2PL читатель и писатель несовместимы: пока читающая транзакция держит Shared Lock, любая попытка обновить эти строки встаёт в очередь до её завершения.'
      },
      {
        q: '2. Какую главную эксплуатационную цену платит PostgreSQL за хранение старых версий строк прямо внутри основной таблицы (heap)?',
        options: [
          'Таблица раздувается от мёртвых кортежей (bloat) и требует регулярной работы фонового сборщика мусора VACUUM, а долгая транзакция блокирует очистку',
          'Откат большой транзакции (ROLLBACK) занимает часы, потому что приходится физически возвращать старые байты',
          'В PostgreSQL невозможно создать больше одного индекса на таблицу',
          'Читатели всё равно блокируют писателей при любом уровне изоляции'
        ],
        answer: 0,
        explanation: 'Модель append-only в heap даёт мгновенный ROLLBACK, но оставляет мёртвые версии строк прямо в страницах таблицы и индексов — отсюда bloat и критическая важность autovacuum.'
      },
      {
        q: '3. Чем реализация MVCC в MySQL InnoDB принципиально отличается от PostgreSQL?',
        options: [
          'InnoDB вообще не поддерживает MVCC и работает на блокировках таблиц',
          'InnoDB хранит все версии строк только в оперативной памяти до перезапуска сервера',
          'InnoDB создаёт копию всей таблицы на каждый UPDATE',
          'InnoDB перезаписывает актуальную строку на месте, а прошлые версии выносит в отдельный Undo Log, по которому старые транзакции восстанавливают свой снимок'
        ],
        answer: 3,
        explanation: 'Перезапись на месте избавляет основную таблицу InnoDB от сильного раздувания, но делает откат больших транзакций и чтение очень старых снимков дорогими операциями.'
      },
      {
        q: '4. В таблице есть исправный B-tree индекс по колонке city, но планировщик PostgreSQL упорно выбирает Seq Scan для запроса WHERE city = "Москва". Какова самая частая здоровая причина?',
        options: [
          'Планировщик не умеет работать со строками на кириллице',
          'Доля строк с «Москвой» велика (например, 35% таблицы): случайные прыжки по страницам таблицы через индекс стоят дороже одного последовательного чтения всей таблицы',
          'Индекс автоматически отключается, если в таблице больше 100 000 строк',
          'B-tree индексы работают только с операторами больше и меньше, но не с равенством'
        ],
        answer: 1,
        explanation: 'Стоимостной оптимизатор сравнивает цену random I/O через индекс и sequential I/O по всей таблице. При низкой селективности (много подходящих строк) Seq Scan физически быстрее.'
      },
      {
        q: '5. Что такое аномалия Write Skew в системах с MVCC (Snapshot Isolation)?',
        options: [
          'Потеря данных при отключении электричества до сброса WAL на диск',
          'Чтение незафиксированных данных другой транзакции до её COMMIT',
          'Переполнение диска из-за отключённого autovacuum',
          'Ситуация, когда две транзакции читают общий снимок, принимают решение на его основе и успешно меняют разные строки, нарушая общий инвариант'
        ],
        answer: 3,
        explanation: 'Так как транзакции модифицируют непересекающиеся строки (как два дежурных врача, снимающие каждый себя со смены), Snapshot Isolation не видит конфликта записи, хотя итоговое состояние неверно.'
      },
      {
        q: '6. Какой вклад внесла статья Патриции Селинджер (IBM System R, 1979) в историю СУБД?',
        options: [
          'Описала стоимостной оптимизатор запросов (Cost-Based Optimizer), который на основе статистики таблицы оценивает цену разных планов исполнения',
          'Изобрела алгоритм восстановления после сбоя ARIES и журнал WAL',
          'Придумала синтаксис JSONB и полнотекстовые индексы GIN',
          'Заменила B-деревья на колоночное хранение для всех транзакционных баз'
        ],
        answer: 0,
        explanation: 'Именно CBO из System R доказал, что декларативный SQL может работать быстро без ручного указания маршрутов доступа к данным.'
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
