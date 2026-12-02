window.ITH_LESSONS['27-lsm-trees-and-write-heavy-world'] = {
  lead: 'B-деревья сорок лет безупречно обслуживали базы данных, но захлебнулись на потоках телеметрии, чатов и логов. Статья 1996 года об LSM-деревьях пролежала на полке десятилетие, а затем стала движком Bigtable, LevelDB, RocksDB и Cassandra.',
  html: `
    <section class="lesson-section">
      <h2 id="btree-write-wall">Стена B-дерева: почему случайная запись убивает диск</h2>
      <p>В Уроке 13 мы видели, как B+Tree спас реляционные базы: поиск нужной записи среди миллиарда строк занимает всего 3–4 чтения дисковых страниц по 8–16 КБ. Для чтения и умеренных обновлений заказов эта структура до сих пор хороша.</p>
      <p>Проблемы начинаются в write-heavy системах середины 2000-х: мессенджеры, метрики серверов, кликстрим рекламы, сенсоры IoT, история операций. Когда в базу летит 100 000 вставок в секунду с разбросанными ключами (например, UUID или <code>user_id</code>), B+Tree бьётся о физику носителей:</p>
      <ul>
        <li><strong>Случайный ввод-вывод (Random I/O).</strong> Каждая новая строка попадает в свой листовой блок дерева, разбросанный по всему диску. На классическом HDD головка делает не больше 100–150 случайных перескоков в секунду, тогда как последовательно тот же диск пишет 150 МБ/с — в сотни раз быстрее.</li>
        <li><strong>Усиление записи (Write Amplification).</strong> Вы вставляете событие размером 120 байт. Чтобы записать его «на месте» (<em>update-in-place</em>), B+Tree обязан прочитать с диска страницу в 16 КБ, поменять в ней 120 байт и сбросить обратно целиком все 16 КБ. Плюс запись в WAL, плюс защита от разорванных страниц (doublewrite buffer в InnoDB или full-page writes в Postgres). Итого ради 120 байт данных на диск уходит 32–48 КБ — усиление записи в сотни раз.</li>
        <li><strong>Износ SSD и фрагментация.</strong> С приходом NVMe SSD механические головки исчезли, но проблема не пропала: флеш-память стирается большими блоками. Мелкие случайные перезаписи быстро изнашивают ячейки SSD и роняют скорость из-за внутреннего сборщика мусора контроллера.</li>
      </ul>

      <div class="callout callout-accent">
        <div class="callout-title">Забытая статья 1996 года</div>
        <p>Ещё в 1996 году Патрик О’Нил с соавторами опубликовал работу <em>«The Log-Structured Merge-Tree (LSM-Tree)»</em> для систем учёта с огромным потоком вставок. Почти десять лет о ней вспоминали редко — классическим банкам хватало B-деревьев. Всё изменилось в 2006 году, когда Google показала Bigtable, а затем открыла LevelDB.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="lsm-mechanics">Прорыв LSM-дерева: превращаем случайные записи в последовательный поток</h2>
      <p>Идея <strong>Log-Structured Merge-Tree</strong> предельно прагматична: <strong>никогда не переписывать старые страницы на месте</strong>. Любая вставка, обновление или удаление — просто дописывание новой записи в конец.</p>
      <p>Внутри движков вроде Google LevelDB (2011), Facebook RocksDB (2012), Apache Cassandra или Pebble (CockroachDB) путь записи состоит из четырёх простых звеньев:</p>
      <ol>
        <li><strong>WAL (Write-Ahead Log).</strong> Новая пара <code>(key, value)</code> мгновенно дописывается в конец последовательного файла на диске — только ради сохранности при отключении питания.</li>
        <li><strong>MemTable (в RAM).</strong> Та же запись добавляется в отсортированную структуру в оперативной памяти (обычно SkipList или красно-чёрное дерево). Запись завершена — клиент получает <code>OK</code> за микросекунды, без единого случайного поиска по диску.</li>
        <li><strong>Flush в SSTable (Sorted String Table).</strong> Когда MemTable дорастает до порога (например, 64 МБ), она замораживается (Immutable MemTable) и одним сплошным последовательным потоком сбрасывается на диск в неизменяемый отсортированный файл <strong>SSTable</strong> на уровне L0.</li>
        <li><strong>Compaction (фоновое слияние).</strong> Со временем файлов SSTable становится слишком много, а в них копятся устаревшие версии и маркеры удаления (<em>tombstones</em>). Фоновый процесс берёт несколько SSTable, сливает их как в алгоритме <em>merge sort</em>, выбрасывает старые копии и раскладывает чистые файлы по уровням (L1, L2, L3...), где каждый следующий уровень в 10 раз больше предыдущего.</li>
      </ol>

      <div class="widget-card" id="lsmDiagramWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Устройство LSM-движка (LevelDB / RocksDB / Cassandra)</div>
            <div class="widget-subtitle">Кликните по любому узлу, чтобы увидеть его роль при записи, чтении и фоновом слиянии</div>
          </div>
          <span class="badge badge-cobalt">RAM → L0 → L1 → L2</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 265" role="img" aria-label="Схема работы LSM-дерева: WAL, MemTable, SSTable и Bloom Filter">
              <defs>
                <marker id="l27Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <!-- RAM box -->
              <rect x="20" y="16" width="230" height="230" rx="12" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="34" y="38" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">ОПЕРАТИВНАЯ ПАМЯТЬ (RAM)</text>

              <!-- Disk box -->
              <rect x="285" y="16" width="475" height="230" rx="12" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="300" y="38" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">ДИСК (ПОСЛЕДОВАТЕЛЬНЫЕ НЕИЗМЕНЯЕМЫЕ ФАЙЛЫ)</text>

              <!-- Arrows -->
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="232" y1="88" x2="302" y2="88" marker-end="url(#l27Arrow)" />
                <line class="svg-arrow" x1="232" y1="184" x2="302" y2="184" marker-end="url(#l27Arrow)" />
                <line class="svg-arrow" x1="454" y1="88" x2="508" y2="88" marker-end="url(#l27Arrow)" />
                <line class="svg-arrow" x1="588" y1="124" x2="588" y2="152" marker-end="url(#l27Arrow)" />
              </g>

              <g class="svg-node active" data-node="memtable" tabindex="0">
                <rect x="38" y="56" width="194" height="66" rx="10" />
                <text class="node-label" x="135" y="84" text-anchor="middle">MemTable</text>
                <text class="node-sub" x="135" y="103" text-anchor="middle">Отсортирована в RAM</text>
              </g>

              <g class="svg-node" data-node="bloom" tabindex="0">
                <rect x="38" y="152" width="194" height="68" rx="10" />
                <text class="node-label" x="135" y="180" text-anchor="middle">Bloom Filters + Index</text>
                <text class="node-sub" x="135" y="199" text-anchor="middle">Отсекают лишние SSTable</text>
              </g>

              <g class="svg-node" data-node="wal" tabindex="0">
                <rect x="304" y="152" width="150" height="68" rx="10" />
                <text class="node-label" x="379" y="180" text-anchor="middle">WAL на диске</text>
                <text class="node-sub" x="379" y="199" text-anchor="middle">Append-only защита</text>
              </g>

              <g class="svg-node" data-node="l0" tabindex="0">
                <rect x="304" y="56" width="150" height="66" rx="10" />
                <text class="node-label" x="379" y="84" text-anchor="middle">Уровень L0 (SSTable)</text>
                <text class="node-sub" x="379" y="103" text-anchor="middle">Диапазоны пересекаются</text>
              </g>

              <g class="svg-node" data-node="levels" tabindex="0">
                <rect x="510" y="56" width="230" height="66" rx="10" />
                <text class="node-label" x="625" y="84" text-anchor="middle">Уровни L1 → L2 → L3</text>
                <text class="node-sub" x="625" y="103" text-anchor="middle">Рост ×10 · без пересечений</text>
              </g>

              <g class="svg-node" data-node="compaction" tabindex="0">
                <rect x="510" y="154" width="230" height="66" rx="10" />
                <text class="node-label" x="625" y="182" text-anchor="middle">Фоновый Compaction</text>
                <text class="node-sub" x="625" y="201" text-anchor="middle">Merge sort · очистка tombstones</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="lsmInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="read-and-compaction">Цена быстрой записи: Read Amplification, Bloom-фильтры и штормы Compaction</h2>
      <p>В компьютерных науках чудес не бывает: выигрыш на записи LSM-дерево оплачивает чтением и фоновой работой.</p>
      <ul>
        <li><strong>Усиление чтения (Read Amplification).</strong> Чтобы найти ключ, которого вообще нет в базе, движку приходится проверить MemTable, затем все файлы L0 (их диапазоны ключей пересекаются), затем по файлу на каждом из уровней L1, L2, L3, L4. Без оптимизации чтение несуществующего ключа ударило бы по диску 10–15 раз. Спасает вероятностная структура <strong>Bloom Filter</strong> (Бёртон Блум, 1970): пара байт на ключ в RAM с гарантией отвечает «этого ключа в SSTable точно нет», срезая до 99% лишних чтений с диска.</li>
        <li><strong>Штормы Compaction и деградация p99.</strong> Пока база спокойно принимает записи, фон начинает сливать гигабайтные файлы между L2 и L3. Compaction одновременно загружает CPU (распаковка, сортировка, сжатие) и забивает канал диска. В пиковый час у клиентских запросов внезапно взлетает задержка p99 с 2 мс до 200 мс. Если же поток записей стабильно быстрее, чем успевает работать compaction, копится очередь L0-файлов, и база включает жёсткое торможение записи (<em>write stall</em>).</li>
        <li><strong>Усиление пространства (Space Amplification).</strong> Обновлённые и удалённые записи физически продолжают занимать место в нижних SSTable, пока до них не доберётся слияние. При стратегии Size-Tiered Compaction (популярной в Cassandra) во время крупного слияния на диске приходится держать до 50% свободного резерва.</li>
      </ul>

      <div class="widget-card" id="ampCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор усиления: B+Tree против LSM-Tree</div>
            <div class="widget-subtitle">Меняйте размер записи, скорость вставок и наличие Bloom-фильтра — сравните нагрузку на диск</div>
          </div>
          <span class="badge badge-accent" id="ampWinnerBadge">Сравнение движков</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="recBytesRange">Размер одной записи (payload)</label>
                <span class="calc-field-val" id="recBytesVal">256 байт</span>
              </div>
              <input type="range" id="recBytesRange" min="64" max="2048" step="64" value="256" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="wpsRange">Поток случайных вставок / сек</label>
                <span class="calc-field-val" id="wpsVal">40 000 / сек</span>
              </div>
              <input type="range" id="wpsRange" min="5000" max="200000" step="5000" value="40000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="levelsRange">Глубина уровней LSM (L0..Ln)</label>
                <span class="calc-field-val" id="levelsVal">4 уровня</span>
              </div>
              <input type="range" id="levelsRange" min="2" max="6" step="1" value="4" />
            </div>
            <div class="calc-field" style="justify-content: center;">
              <label style="display: flex; align-items: center; gap: 8px; font-size: 13.5px; cursor: pointer;">
                <input type="checkbox" id="bloomToggle" checked />
                <span>Включить Bloom Filters в RAM (10 бит/ключ)</span>
              </label>
              <span style="font-size: 12px; color: var(--text-muted);">~1% ложных срабатываний вместо полного обхода уровней</span>
            </div>
          </div>

          <div class="calc-metrics" id="ampMetrics"></div>
          <div class="calc-verdict" id="ampVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="rocksdb-legacy">От LevelDB к RocksDB: почему оба движка живут рядом</h2>
      <p>В 2011 году Джефф Дин и Санджай Гемават выложили лёгкую встраиваемую библиотеку <strong>LevelDB</strong> (сначала ради IndexedDB внутри Google Chrome). В 2012 году инженеры Facebook сделали её форк под серверные многоядерные машины с NVMe SSD и многопоточным compaction — так появилась <strong>RocksDB</strong>.</p>
      <p>RocksDB стала невидимым кирпичом современной инфраструктуры баз данных: поверх неё работают TiKV (TiDB), YugabyteDB, MyRocks (движок MySQL в Meta, сокративший объём дисков вдвое по сравнению с InnoDB), Kafka Streams и десятки внутренних хранилищ.</p>
      <p>При этом LSM не вытеснил B+Tree. В классическом OLTP со сложными обновлениями, предсказуемыми точечными чтениями и диапазонными сканами по индексам B+Tree (PostgreSQL, MySQL InnoDB, WiredTiger в MongoDB) по-прежнему проще в эксплуатации и стабильнее по задержке p99. В 2020-х обе структуры просто разделили сферы влияния по профилю нагрузки.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Проверьте понимание физики диска, усиления записи и скрытых цен LSM-деревьев.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 27</div>
            <div class="widget-subtitle">6 вопросов про B+Tree, SSTable, Bloom Filter и Compaction</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: как договориться о лидере без сплит-брейна</h2>
      <p>Теперь мы умеем быстро писать данные на один узел через LSM-дерево и реплицировать их по сети. Но как только база работает на нескольких машинах со строгим лидером (как Master в GFS, Primary в MongoDB или табличные серверы Bigtable), возникает страшнейшая авария распределённых систем: <strong>разрыв сети пополам</strong>, когда обе половины решают, что главные — именно они.</p>
      <p>В следующем уроке разберём, как победили <strong>split-brain</strong>: от теоремы FLP и загадочного алгоритма Paxos к ZooKeeper, Raft и etcd.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите реальную жалобу дежурного инженера: <em>«У нас в кластере Cassandra/RocksDB в 14:00 каждый день запись внезапно падает в 5 раз, а задержка p99 подскакивает с 4 мс до 300 мс, хотя число запросов пользователей не выросло»</em>. Назовите две наиболее вероятные причины внутри LSM-движка и как их проверить.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Patrick O’Neil, Edward Cheng, Dieter Gawlick, Elizabeth O’Neil — «The Log-Structured Merge-Tree (LSM-Tree)» (1996)</strong> — оригинальная работа, предложившая иерархию отсортированных слияний.</li>
        <li><strong>Martin Kleppmann — «Designing Data-Intensive Applications», гл. 3 (Storage and Retrieval)</strong> — наглядное сравнение B-деревьев и LSM-деревьев.</li>
        <li><strong>Siying Dong et al. — «RocksDB: Evolution of Development Priorities in a Key-value Store Serving Large-scale Applications» (FAST / ACM TOS, 2021)</strong> — практический опыт Meta по борьбе с write/space amplification и compaction.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. LSM SVG Inspector */
    const lsmNodes = {
      memtable: {
        title: 'MemTable (оперативная память)',
        badge: 'Скорость: микросекунды',
        role: 'Принимает все свежие вставки, обновления и маркеры удаления (tombstones), поддерживая ключи в отсортированном порядке (SkipList / RB-Tree).',
        why: 'Заменяет случайную перезапись дисковых страниц мгновенной записью в RAM. При чтении проверяется самой первой.',
        risk: 'Память энергозависима (поэтому в паре всегда работает WAL), а слишком большой размер MemTable увеличивает время восстановления после сбоя.'
      },
      wal: {
        title: 'WAL — Write-Ahead Log',
        badge: 'Sequential Append-Only',
        role: 'Журнал предзаписи на диске. Каждая мутация сначала дописывается строго в конец файла, и только потом подтверждается клиенту.',
        why: 'Последовательная дозапись в конец файла работает на максимальной скорости диска и спасает данные из MemTable при внезапном выключении питания.',
        risk: 'Как только MemTable сброшена в SSTable на L0, соответствующий сегмент WAL удаляется. Слишком частый fsync без group commit всё равно может тормозить запись.'
      },
      l0: {
        title: 'Уровень L0 (свежие SSTable)',
        badge: 'Пересекающиеся диапазоны',
        role: 'Сюда одним последовательным потоком сбрасывается переполненная MemTable. Файлы неизменяемы (immutable).',
        why: 'Сброс идёт без поиска по старым файлам, поэтому запись в L0 не тормозит. Ключи внутри одного файла отсортированы.',
        risk: 'Поскольку разные сбросы содержат пересекающиеся ключи, при чтении приходится проверять каждый файл L0. Если их скапливается слишком много, движок принудительно тормозит запись (write stall).'
      },
      levels: {
        title: 'Уровни L1 → L2 → L3 (Leveled SSTable)',
        badge: 'Экспоненциальный рост ×10',
        role: 'Начиная с L1, файлы внутри одного уровня разбиты на непересекающиеся диапазоны ключей (например, A–D, E–H, I–M).',
        why: 'Позволяет на каждом уровне проверять максимум один SSTable по разреженному индексу и хранить 90% данных в сжатом виде на самом нижнем уровне.',
        risk: 'Чем больше уровней, тем чаще данные переписываются заново при миграции вниз (внутренний Write Amplification порядка 10–30×).'
      },
      bloom: {
        title: 'Bloom Filter + разреженный индекс',
        badge: '~10 бит на ключ в RAM',
        role: 'Компактный битовый массив для каждого SSTable. Перед чтением файла с диска движок спрашивает фильтр: может ли ключ быть там?',
        why: 'Если ответ «нет» — он точен на 100%, и диск вообще не трогают. Это срезает до 99% лишних дисковых операций на чтении редких и отсутствующих ключей.',
        risk: 'Не помогает для диапазонных запросов (RANGE SCAN вроде WHERE key BETWEEN A AND B): там всё равно приходится сливать итераторы всех уровней.'
      },
      compaction: {
        title: 'Фоновый Compaction (слияние и очистка)',
        badge: 'Главный источник p99-спайков',
        role: 'Читает несколько SSTable, выполняет сортировку слиянием, выбрасывает старые перезаписанные значения и физически удаляет ключи с tombstones.',
        why: 'Без compaction число файлов росло бы бесконечно, чтения замедлились бы в тысячи раз, а удалённые данные никогда не освобождали бы диск.',
        risk: 'Конкурирует с пользовательскими запросами за CPU и диск. Настройка скорости compaction (rate limiting) — главная задача эксплуатации RocksDB и Cassandra.'
      }
    };

    const lsmInspector = rootEl.querySelector('#lsmInspector');
    const lsmSvgNodes = rootEl.querySelectorAll('#lsmDiagramWidget .svg-node');
    function renderLsmNode(key) {
      const info = lsmNodes[key];
      if (!info || !lsmInspector) return;
      lsmSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      lsmInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Зачем это нужно</div>
            <div>${info.why}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Обратная сторона</div>
            <div>${info.risk}</div>
          </div>
        </div>
      `;
    }
    lsmSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderLsmNode(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderLsmNode(node.dataset.node);
        }
      });
    });
    renderLsmNode('memtable');

    /* 2. B+Tree vs LSM Amplification Calculator */
    const ampWidget = rootEl.querySelector('#ampCalcWidget');
    if (ampWidget) {
      const recInput = ampWidget.querySelector('#recBytesRange');
      const wpsInput = ampWidget.querySelector('#wpsRange');
      const lvlInput = ampWidget.querySelector('#levelsRange');
      const bloomInput = ampWidget.querySelector('#bloomToggle');

      const recVal = ampWidget.querySelector('#recBytesVal');
      const wpsVal = ampWidget.querySelector('#wpsVal');
      const lvlVal = ampWidget.querySelector('#levelsVal');
      const winnerBadge = ampWidget.querySelector('#ampWinnerBadge');
      const metricsEl = ampWidget.querySelector('#ampMetrics');
      const verdictEl = ampWidget.querySelector('#ampVerdict');

      function renderAmp() {
        const recBytes = Number(recInput.value);
        const wps = Number(wpsInput.value);
        const levels = Number(lvlInput.value);
        const hasBloom = bloomInput.checked;

        recVal.textContent = `${recBytes} байт`;
        wpsVal.textContent = `${wps.toLocaleString('ru-RU')} / сек`;
        lvlVal.textContent = `${levels} ${levels < 5 ? 'уровня' : 'уровней'}`;

        // Raw incoming write throughput MB/s
        const rawMBs = (recBytes * wps) / (1024 * 1024);

        // B+Tree (16 KB page + WAL + doublewrite ~ 2x page on random dirty flush, partial batching ~0.65)
        const btreePageBytes = 16384;
        const btreeWA = Math.max(2, Math.round((btreePageBytes * 1.4) / recBytes));
        const btreeDiskMBs = rawMBs * btreeWA;

        // LSM Leveled compaction: roughly (1 WAL + 1 flush + ~6 per level transition with 10x fanout, compressed ~0.55x)
        const lsmWA = Math.round((2 + (levels - 1) * 4.5) * 0.65);
        const lsmDiskMBs = rawMBs * lsmWA;

        // Point read of missing key (disk reads): L0 (~4 files) + (levels - 1)
        const worstReadProbes = 4 + (levels - 1);
        const effectiveLsmReads = hasBloom ? (1 + worstReadProbes * 0.015).toFixed(2) : `${worstReadProbes}.0`;

        const ratio = (btreeWA / lsmWA).toFixed(1);
        if (btreeWA > lsmWA * 1.5) {
          winnerBadge.className = 'badge badge-emerald';
          winnerBadge.textContent = `LSM экономит запись в ~${ratio}×`;
        } else {
          winnerBadge.className = 'badge badge-cobalt';
          winnerBadge.textContent = 'На крупных записях разрыв меньше';
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">B+Tree · Поток на диск</div>
            <div class="metric-value">${Math.round(btreeDiskMBs).toLocaleString('ru-RU')} МБ/с</div>
            <div class="metric-hint">WA ~${btreeWA}× · Random I/O</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">LSM-Tree · Поток на диск</div>
            <div class="metric-value">${Math.round(lsmDiskMBs).toLocaleString('ru-RU')} МБ/с</div>
            <div class="metric-hint">WA ~${lsmWA}× · Sequential I/O</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">LSM · Чтений диска (промах)</div>
            <div class="metric-value">${effectiveLsmReads} I/O</div>
            <div class="metric-hint">${hasBloom ? 'с Bloom Filter (~1% FP)' : 'БЕЗ Bloom Filter!'}</div>
          </div>
        `;

        verdictEl.innerHTML = `<strong>Полезный поток: ${rawMBs.toFixed(1)} МБ/с (${wps.toLocaleString('ru-RU')} записей по ${recBytes} Б).</strong> ${
          btreeWA > lsmWA * 1.5
            ? `При мелких записях B+Tree вынужден переписывать целые 16-килобайтные страницы (усиление ~${btreeWA}×, случайный I/O ~${Math.round(btreeDiskMBs)} МБ/с), быстро упираясь в IOPS и износ SSD. LSM сливает те же данные последовательно (~${Math.round(lsmDiskMBs)} МБ/с с учётом сжатия).`
            : `Когда записи крупные (${recBytes} Б), разница по усилению записи между B+Tree (~${btreeWA}×) и LSM (~${lsmWA}×) заметно сокращается — на первый план выходят предсказуемость чтения и отсутствие compaction-пауз.`
        } ${
          !hasBloom
            ? ' <strong>Внимание:</strong> без Bloom-фильтров поиск отсутствующего ключа бьёт по диску ' + worstReadProbes + ' раз!'
            : ''
        }`;
      }

      [recInput, wpsInput, lvlInput].forEach((el) => el.addEventListener('input', renderAmp));
      bloomInput.addEventListener('change', renderAmp);
      renderAmp();
    }

    /* 3. Quiz (answers balanced: [3, 0, 2, 1, 0, 3] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Почему классическое B+Tree плохо справляется с потоком в 100 000 случайных мелких вставок в секунду?',
        options: [
          'Потому что B+Tree вообще не поддерживает индексы по числам',
          'Потому что B+Tree не умеет записывать данные на SSD-диски',
          'Потому что в B+Tree запрещено вставлять строки короче 16 КБ',
          'Потому что обновление на месте требует случайного I/O и перезаписи целых 8–16 КБ страниц ради пары сотен байт (высокий Write Amplification)'
        ],
        answer: 3,
        explanation: 'Каждая случайная вставка модифицирует отдельную страницу на диске. Перезапись целых страниц плюс WAL порождает огромный случайный трафик на диск.'
      },
      {
        q: '2. За счёт чего LSM-дерево (LevelDB, RocksDB, Cassandra) принимает записи на порядок быстрее B+Tree на случайных ключах?',
        options: [
          'Все изменения идут последовательно в WAL и в отсортированную MemTable в памяти, а на диск сбрасываются крупными неизменяемыми файлами SSTable без случайных перезаписей',
          'LSM-дерево отключает сохранение на диск и держит всю базу только в оперативной памяти',
          'LSM-дерево не сортирует ключи вообще, поэтому не тратит время на индексацию',
          'LSM-дерево сжимает данные прямо внутри сетевой карты'
        ],
        answer: 0,
        explanation: 'Превращение случайных записей в последовательный поток (append-only WAL + batch flush в SSTable) позволяет утилизировать полную пропускную способность диска.'
      },
      {
        q: '3. Как именно в LSM-дереве выполняется команда DELETE (удаление ключа)?',
        options: [
          'Движок немедленно находит старый файл SSTable и вырезает из него байты на диске',
          'Движок пересоздаёт всю базу данных с нуля в момент запроса DELETE',
          'В MemTable записывается специальный маркер удаления (tombstone), а физически старое значение исчезает позже во время фонового compaction',
          'LSM-деревья вообще не поддерживают удаление данных'
        ],
        answer: 2,
        explanation: 'SSTable неизменяемы (immutable). Поэтому удаление — это тоже запись (tombstone), скрывающая старые версии при чтении, пока compaction не очистит их окончательно.'
      },
      {
        q: '4. Какую критическую слабость LSM-дерева закрывают Bloom-фильтры?',
        options: [
          'Потерю данных в MemTable при отключении питания',
          'Лишние дисковые чтения по десятку файлов SSTable при поиске редкого или отсутствующего ключа (Read Amplification)',
          'Переполнение жёсткого диска из-за старых версий строк',
          'Невозможность реплицировать базу на несколько серверов'
        ],
        answer: 1,
        explanation: 'Bloom-фильтр в памяти с гарантией отсекает SSTable, в которых нужного ключа точно нет, спасая точечные чтения от обхода всех уровней.'
      },
      {
        q: '5. Что такое «шторм Compaction» в эксплуатации RocksDB или Cassandra?',
        options: [
          'Ситуация, когда фоновое слияние крупных SSTable съедает CPU и пропускную способность диска, вызывая резкие скачки задержки p99 и торможение новых записей (write stall)',
          'Атака хакеров на порт базы данных',
          'Ошибка переполнения счётчика транзакций в 32-битном числе',
          'Одновременный выход из строя всех сетевых карт в дата-центре'
        ],
        answer: 0,
        explanation: 'Compaction — неизбежная плата за быструю запись. Если он не ограничен по скорости или не успевает за входящим потоком, страдают хвосты задержек пользователей.'
      },
      {
        q: '6. Почему после успеха RocksDB реляционные базы вроде PostgreSQL и MySQL (InnoDB) всё равно сохранили B+Tree основным движком?',
        options: [
          'Потому что LSM-деревья запатентованы и запрещены для использования в SQL',
          'Потому что B+Tree занимает в десять раз меньше места на диске, чем сжатые SSTable',
          'Потому что на B+Tree не нужно делать резервные копии',
          'Для классического OLTP с частыми точечными и диапазонными чтениями B+Tree даёт более предсказуемую задержку p99 без фоновых бурь compaction и лишних промахов по уровням'
        ],
        answer: 3,
        explanation: 'Обе структуры решают разные задачи: B+Tree силён в стабильном чтении и обновлениях OLTP, а LSM — в огромных потоках записи и высоком сжатии.'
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
