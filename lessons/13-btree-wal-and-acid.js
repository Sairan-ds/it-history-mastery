window.ITH_LESSONS['13-btree-wal-and-acid'] = {
  lead: 'Красивая реляционная модель Кодда чуть не разбилась о две суровые реальности 1970-х: механическая головка жёсткого диска двигалась со скоростью черепахи, а отключение электричества оставляло файлы на диске наполовину перезаписанными. Так появились B-деревья, журнал WAL и транзакции ACID.',
  html: `
    <section class="lesson-section">
      <h2 id="hdd-wall">Стена 1970-х: физика вращающегося диска и внезапная пропажа света</h2>
      <p>Как только в 1970-х компании начали переносить миллионы банковских счетов и складских карточек в базы данных, выяснилось, что алгоритмы из учебников по оперативной памяти на диске не работают. В RAM обращение к любому адресу занимает наносекунды. На вращающемся магнитном диске (HDD) каждый переход к новому случайному месту требует физически повернуть коромысло с головкой и дождаться нужного сектора — на это уходит около <strong>8–12 миллисекунд</strong>.</p>
      <p>Если хранить индекс из одного миллиарда записей в обычном сбалансированном бинарном дереве (AVL или красно-чёрном дереве), его высота составит около 30 уровней (<code>log₂(10⁹) ≈ 30</code>). Чтобы найти одну строку, диску придётся дёрнуть головку до 30 раз подряд — больше четверти секунды на один-единственный запрос, или всего 3–4 запроса в секунду на весь банк.</p>
      <p>Вторая стена оказалась ещё страшнее. Представьте перевод 10 000 рублей со счёта Анны на счёт Бориса. База должна перезаписать два разных блока на диске: уменьшить баланс Анны и увеличить баланс Бориса. Что случится, если электричество моргнёт между первой и второй записью? Деньги у Анны уже исчезли, а до Бориса не дошли. Хуже того, если сбой произошёл посреди перезаписи самого узла дерева индекса, файл на диске окажется с битыми указателями — базу нельзя будет даже открыть.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Главное правило дисковых хранилищ</div>
        <p>Диск не умеет читать один байт отдельно — он читает и пишет блоками (страницами) по 4–16 КБ. При этом последовательная запись подряд в конец файла на HDD в десятки и сотни раз быстрее, чем случайные прыжки головки по разным местам блина.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="btree-breakthrough">B-деревья и B+деревья: миллиард строк за четыре шага</h2>
      <p>В 1970 году исследователи Boeing Research Labs <strong>Рудольф Байер</strong> и <strong>Эдвард Маккрейт</strong> придумали структуру данных, подстроенную прямо под геометрию дискового блока — <strong>B-Tree</strong> (позже в СУБД победил её вариант <strong>B+Tree</strong>).</p>
      <p>Вместо того чтобы делить узел надвое (как в бинарном дереве), B+Tree упаковывает в одну дисковую страницу размером 8 КБ или 16 КБ сразу <strong>сотни ключей и указателей</strong> на дочерние страницы. У такого дерева гигантский коэффициент ветвления (fanout 300–1000) и крошечная высота:</p>
      <ul>
        <li>1 уровень (корень): до ~500 ссылок.</li>
        <li>2 уровень: до 500 × 500 = 250 000 ссылок.</li>
        <li>3 уровень: до 125 000 000 записей.</li>
        <li>4 уровень: до <strong>62 миллиардов</strong> записей.</li>
      </ul>
      <p>В B+Tree сами данные (или ссылки на строки таблицы) лежат только в нижних листовых страницах, а листья соединены между собой двусвязным списком. Это дало два бонуса сразу: во внутренних узлах помещается ещё больше ключей (дерево становится ниже), а диапазонные запросы вроде <code>WHERE created_at BETWEEN '2025-01-01' AND '2025-01-31'</code> просто находят начало интервала и дальше последовательно скользят по цепочке листьев. Верхние 2–3 уровня дерева постоянно сидят в оперативной памяти (Buffer Pool), поэтому реальный поиск по миллиарду строк часто укладывается в <strong>одно чтение с диска</strong>.</p>

      <div class="widget-card" id="btreeCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор высоты: бинарное дерево (BST) против B+Tree</div>
            <div class="widget-subtitle">Меняйте объём таблицы, размер страницы СУБД и тип диска — сравните число обращений к носителю</div>
          </div>
          <span class="badge badge-cobalt" id="btreeRowsBadge">100 млн строк</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="btreeDiskTabs" role="tablist">
            <button type="button" class="tab-btn active" data-disk="hdd">HDD 7200 RPM (~9 мс seek)</button>
            <button type="button" class="tab-btn" data-disk="ssd">NVMe SSD (~0.08 мс random)</button>
          </div>
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="btreeRowsSlider">Размер таблицы (строк)</label>
                <span class="calc-field-val" id="btreeRowsVal">100 000 000</span>
              </div>
              <input type="range" id="btreeRowsSlider" min="4" max="10" step="1" value="8" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="btreePageSlider">Размер страницы (fanout узла)</label>
                <span class="calc-field-val" id="btreePageVal">8 КБ (~400 ключей)</span>
              </div>
              <input type="range" id="btreePageSlider" min="0" max="2" step="1" value="1" />
            </div>
          </div>
          <div class="calc-metrics" id="btreeMetrics"></div>
          <div class="calc-verdict" id="btreeVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="wal-and-aries">Write-Ahead Log (WAL) и ARIES: как пережить обрыв питания</h2>
      <p>Решив задачу быстрого поиска, базы упёрлись в надёжность записи. При изменении десяти строк в разных местах таблицы B+Tree разбросано по десяти случайным страницам на диске. Сбрасывать все эти страницы на диск синхронно при каждом <code>COMMIT</code> невыносимо медленно, а оставлять в памяти без записи на диск — опасно (при падении сервера RAM обнулится).</p>
      <p>Инженерный трюк, который сегодня стоит внутри PostgreSQL, MySQL (InnoDB), Oracle, SQL Server и SQLite, называется <strong>Write-Ahead Logging (WAL, журнал предзаписи)</strong>. Правило железное: <em>прежде чем ответить клиенту «COMMIT успешен» и прежде чем менять основные файлы таблиц на диске, СУБД дописывает короткое описание изменения в конец последовательного файла журнала и вызывает <code>fsync()</code></em>.</p>
      <p>Почему это меняет всё сразу?</p>
      <ol>
        <li><strong>Скорость:</strong> дописать запись в конец журнала — это один последовательный (sequential) I/O вместо десятка случайных прыжков по диску. Более того, несколько параллельных транзакций можно склеить в один вызов <code>fsync()</code> (техника <strong>Group Commit</strong>).</li>
        <li><strong>Атомарность и восстановление:</strong> сама таблица в оперативной памяти (Buffer Pool) спокойно копит «грязные» страницы и сбрасывает их на диск в фоне пакетами (<strong>Checkpoint</strong>). Если питание пропадёт в любую микросекунду, при следующем запуске база прочитает WAL.</li>
      </ol>
      <p>В начале 1990-х исследователь IBM <strong>Ч. Мохан</strong> формализовал промышленный алгоритм восстановления по журналу — <strong>ARIES (Algorithms for Recovery and Isolation Exploiting Semantics)</strong>. После сбоя ARIES прогоняет три фазы: <em>Analysis</em> (выясняет, какие транзакции успели закоммититься, а какие оборвались на полпути), <em>Redo</em> (повторяет по журналу все изменения, которые не успели доехать до файлов таблиц) и <em>Undo</em> (откатывает хвосты незавершённых транзакций).</p>

      <div class="widget-card" id="walSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор сбоя питания: WAL и восстановление ARIES</div>
            <div class="widget-subtitle">Проведите две транзакции, вырубите питание в середине и посмотрите, как база спасёт деньги</div>
          </div>
          <span class="badge badge-emerald" id="walPhaseBadge">Шаг 1 · Исходное состояние</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="walStepBtns">
            <button type="button" class="tab-btn active" data-step="0">1. Старт</button>
            <button type="button" class="tab-btn" data-step="1">2. TX-101 Commit + TX-102 в процессе</button>
            <button type="button" class="tab-btn" data-step="2">3. ⚡ Обрыв питания!</button>
            <button type="button" class="tab-btn" data-step="3">4. Запуск: ARIES Redo + Undo</button>
          </div>

          <div class="calc-metrics" id="walStateTiles"></div>
          <pre id="walLogView" style="margin: 12px 0; font-size: 12.5px;"></pre>
          <div class="calc-verdict" id="walExplanation"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="acid-gray">Джим Грей и формализация ACID: что на самом деле обещает каждая буква</h2>
      <p>В 1970-х и начале 1980-х <strong>Джим Грей</strong> (участник System R, позже лауреат премии Тьюринга) сформулировал концепцию транзакции как неделимой единицы работы, а в 1983 году Тео Хёрдер и Андреас Ройтер сложили из этих свойств аббревиатуру <strong>ACID</strong>. Важно не путать маркетинговые обещания с реальной механикой внутри движка:</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Буква</th>
              <th>Что гарантирует</th>
              <th>Как это реально делают внутри СУБД</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>A — Atomicity</strong><br /><span class="mono">Атомарность</span></td>
              <td>Либо выполняются все операции транзакции целиком, либо ни одной (при ошибке или падении всё откатывается).</td>
              <td>Журнал WAL + откат (Undo / пометка версий строк недействительными в MVCC).</td>
            </tr>
            <tr>
              <td><strong>C — Consistency</strong><br /><span class="mono">Согласованность</span></td>
              <td>База переходит из одного корректного состояния в другое без нарушения инвариантов (баланс ≥ 0, внешние ключи).</td>
              <td>Ограничения схемы (<code>CHECK</code>, <code>UNIQUE</code>, <code>FOREIGN KEY</code>) и корректный код приложения.</td>
            </tr>
            <tr>
              <td><strong>I — Isolation</strong><br /><span class="mono">Изоляция</span></td>
              <td>Параллельные транзакции не портят друг другу данные промежуточными результатами.</td>
              <td>Блокировки (2PL) или многоверсионность (MVCC). По умолчанию в большинстве БД стоит ослабленный уровень (Read Committed), а не полная Serializable!</td>
            </tr>
            <tr>
              <td><strong>D — Durability</strong><br /><span class="mono">Надёжность</span></td>
              <td>Если база ответила клиенту «COMMIT», данные не пропадут даже при мгновенном выключении розетки.</td>
              <td>Запись в WAL с системным вызовом <code>fsync()</code> на энергонезависимый диск (и синхронная репликация на случай смерти самого диска).</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>У надёжности есть честная физическая цена. Каждый <code>fsync()</code> заставляет операционную систему реально протолкнуть байты из кэша ядра на физический носитель. Если приложение делает 10 000 одиночных <code>INSERT</code> по одному в транзакции без пакетирования и без <code>group commit</code>, база упрётся в потолок операций <code>fsync</code> диска — отсюда вечное правило бэкенд-инженеров: <em>заворачивайте массовую вставку в одну транзакцию</em>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как физика диска и риск сбоев питания сформировали внутренности всех классических СУБД.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 13</div>
            <div class="widget-subtitle">6 вопросов о B+Tree, страницах, WAL, ARIES, fsync и ACID</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>К середине 1980-х реляционные базы научились и быстро искать по миллиардам строк, и не терять деньги при авариях. Вместе с этим открылись два новых фронта:</p>
      <ol>
        <li><strong>Цена промышленной БД и бум веба (Урок 14):</strong> технологии уровня System R, B+Tree и ARIES стоили корпорациям миллионы. Когда в 1990-х пришли тысячи бедных веб-стартапов, они не могли купить Oracle — и породили феномен стека LAMP и MySQL.</li>
        <li><strong>Потолок случайных записей в B+Tree:</strong> при миллионах вставок в секунду обновление разбросанных листьев B+Tree всё равно упирается в случайный I/O (write amplification). Через двадцать лет это заставит Bigtable, Cassandra и RocksDB придумать альтернативу — <strong>LSM-деревья</strong> (Урок 24).</li>
        <li><strong>Блокировки читателей и писателей (Урок 16):</strong> ранние реализации изоляции (I в ACID) блокировали чтение во время записи. Чтобы длинные отчёты не замораживали продажи, индустрия перешла к многоверсионности MVCC.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите частую ловушку из продакшена: <em>почему вставка 100 000 строк в таблицу со случайным первичным ключом <code>UUIDv4</code> заметно сильнее фрагментирует B+Tree и нагружает диск, чем вставка с монотонно растущим ключом (<code>BIGINT IDENTITY</code> или <code>UUIDv7</code>)?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Rudolf Bayer &amp; Edward McCreight — «Organization and Maintenance of Large Ordered Indexes» (Acta Informatica, 1972)</strong> — оригинальная статья, представившая B-деревья.</li>
        <li><strong>Jim Gray — «The Transaction Concept: Virtues and Limitations» (VLDB 1981)</strong> — классическая работа о транзакциях и восстановлении.</li>
        <li><strong>C. Mohan et al. — «ARIES: A Transaction Recovery Method Supporting Fine-Granularity Locking and Partial Rollbacks Using Write-Ahead Logging» (1992)</strong> — фундамент crash recovery в современных СУБД.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. B+Tree vs Binary Tree Disk Seek Calculator */
    const pageConfigs = [
      { label: '4 КБ (~200 ключей)', fanout: 200 },
      { label: '8 КБ (~400 ключей — как в Postgres)', fanout: 400 },
      { label: '16 КБ (~800 ключей — как в InnoDB)', fanout: 800 }
    ];
    const diskConfigs = {
      hdd: { name: 'HDD 7200 RPM', seekMs: 9.0 },
      ssd: { name: 'NVMe SSD', seekMs: 0.08 }
    };

    const diskTabs = rootEl.querySelectorAll('#btreeDiskTabs .tab-btn');
    const rowsSlider = rootEl.querySelector('#btreeRowsSlider');
    const pageSlider = rootEl.querySelector('#btreePageSlider');
    const rowsVal = rootEl.querySelector('#btreeRowsVal');
    const pageVal = rootEl.querySelector('#btreePageVal');
    const rowsBadge = rootEl.querySelector('#btreeRowsBadge');
    const btreeMetrics = rootEl.querySelector('#btreeMetrics');
    const btreeVerdict = rootEl.querySelector('#btreeVerdict');

    let currentDisk = 'hdd';

    function formatRows(exp) {
      const map = {
        4: ['10 000', '10 тыс. строк'],
        5: ['100 000', '100 тыс. строк'],
        6: ['1 000 000', '1 млн строк'],
        7: ['10 000 000', '10 млн строк'],
        8: ['100 000 000', '100 млн строк'],
        9: ['1 000 000 000', '1 млрд строк'],
        10: ['10 000 000 000', '10 млрд строк']
      };
      return map[exp] || ['100 000 000', '100 млн строк'];
    }

    function renderBtreeCalc() {
      const exp = Number(rowsSlider.value);
      const rows = Math.pow(10, exp);
      const pCfg = pageConfigs[Number(pageSlider.value)];
      const dCfg = diskConfigs[currentDisk];
      const [prettyFull, prettyShort] = formatRows(exp);

      rowsVal.textContent = prettyFull;
      rowsBadge.textContent = prettyShort;
      pageVal.textContent = pCfg.label;

      const bstHeight = Math.ceil(Math.log2(rows));
      const btreeHeight = Math.max(2, Math.ceil(Math.log(rows) / Math.log(pCfg.fanout)));
      // Cold lookup: all levels from disk; Warm lookup: top (height - 1) levels cached in RAM buffer pool
      const bstColdMs = bstHeight * dCfg.seekMs;
      const btreeColdMs = btreeHeight * dCfg.seekMs;
      const btreeWarmMs = 1 * dCfg.seekMs;
      const speedup = (bstHeight / btreeHeight).toFixed(1);
      function pluralRu(n, one, few, many) {
        const m10 = n % 10;
        const m100 = n % 100;
        if (m10 === 1 && m100 !== 11) return one;
        if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
        return many;
      }

      btreeMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Бинарное дерево (BST)</div>
          <div class="metric-value">${bstHeight} ${pluralRu(bstHeight, 'чтение', 'чтения', 'чтений')}</div>
          <div class="metric-hint">~${bstColdMs < 1 ? bstColdMs.toFixed(2) : bstColdMs.toFixed(1)} мс (холодный ${dCfg.name})</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">B+Tree (высота дерева)</div>
          <div class="metric-value">${btreeHeight} ${pluralRu(btreeHeight, 'страница', 'страницы', 'страниц')}</div>
          <div class="metric-hint">холодный: ~${btreeColdMs < 1 ? btreeColdMs.toFixed(2) : btreeColdMs.toFixed(1)} мс · с кэшем RAM: ~${btreeWarmMs < 1 ? btreeWarmMs.toFixed(2) : btreeWarmMs.toFixed(1)} мс</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Выигрыш по I/O</div>
          <div class="metric-value">${speedup}× меньше</div>
          <div class="metric-hint">переходов по диску</div>
        </div>
      `;

      btreeVerdict.innerHTML =
        currentDisk === 'hdd'
          ? `<strong>Почему B+Tree спасло СУБД на HDD:</strong> для ${prettyShort} бинарное дерево требует ${bstHeight} ${pluralRu(bstHeight, 'поворота', 'поворотов', 'поворотов')} головки (~${bstColdMs.toFixed(0)} мс на один поиск). B+Tree со страницей ${pCfg.label} сжимает дерево до <strong>${btreeHeight} ${pluralRu(btreeHeight, 'уровня', 'уровней', 'уровней')}</strong>. Поскольку корень и верхние уровни занимают всего десятки мегабайт и живут в RAM, на реальном диске часто хватает одного чтения листа (~${btreeWarmMs.toFixed(0)} мс).`
          : `<strong>Даже на NVMe SSD принцип не устарел:</strong> хотя случайное чтение ускорилось в ~100×, SSD всё равно читает страницами (4–16 КБ), а пропускная способность шины и кэш CPU любят компактные ветвистые узлы B+Tree (в ${speedup}× меньше промахов, чем у BST).`;
    }

    diskTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentDisk = btn.dataset.disk;
        diskTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderBtreeCalc();
      });
    });
    if (rowsSlider && pageSlider) {
      rowsSlider.addEventListener('input', renderBtreeCalc);
      pageSlider.addEventListener('input', renderBtreeCalc);
      renderBtreeCalc();
    }

    /* 2. WAL & ARIES Crash Recovery Simulator */
    const walSteps = [
      {
        badge: 'Шаг 1 · Исходное состояние',
        ram: 'Анна: 1000 ₽ · Борис: 500 ₽',
        diskData: 'Анна: 1000 ₽ · Борис: 500 ₽',
        walDisk: 'Пусто (LSN 0)',
        log: `[DISK: accounts.dat]  Anna = 1000, Boris = 500, Viktor = 800\n[DISK: wal.log]       (чисто после последнего checkpoint)\n[RAM: Buffer Pool]    совпадает с диском`,
        text: 'Обе страницы таблицы чистые. Сейчас запустятся две транзакции: <strong>TX-101</strong> (перевод 300 ₽ от Анны Борису — успеет закоммититься) и <strong>TX-102</strong> (списание 200 ₽ у Виктора — оборвётся без COMMIT).'
      },
      {
        badge: 'Шаг 2 · Запись в RAM + fsync в WAL',
        ram: 'Анна: 700 · Борис: 800 · Виктор: 600 (Dirty!)',
        diskData: 'Анна: 1000 · Борис: 500 · Виктор: 600 (1 страница уплыла)',
        walDisk: 'TX-101 COMMIT (fsync ✓) + TX-102 без COMMIT',
        log: `[DISK: wal.log] (последовательная дозапись + fsync)\n  LSN 10: TX-101 BEGIN\n  LSN 11: TX-101 UPDATE Anna 1000 -> 700\n  LSN 12: TX-101 UPDATE Boris 500 -> 800\n  LSN 13: TX-101 COMMIT   <-- fsync() на диск! Клиент получил "OK"\n  LSN 14: TX-102 BEGIN\n  LSN 15: TX-102 UPDATE Viktor 800 -> 600  (COMMIT ещё не было!)\n\n[DISK: accounts.dat] (фон успел сбросить только страницу Виктора)\n  Anna = 1000 (старое!), Boris = 500 (старое!), Viktor = 600 (грязное!)`,
        text: 'Обратите внимание на опасный момент: клиенту TX-101 уже ответили <strong>«Перевод выполнен»</strong>, хотя новые балансы Анны и Бориса лежат только в RAM и в WAL. А незавершённая TX-102 уже успела вытолкнуть грязную страницу Виктора (600 ₽) на диск из-за нехватки памяти (политика Steal / No-Force).'
      },
      {
        badge: 'Шаг 3 · ⚡ Мгновенный обрыв питания',
        ram: 'УНИЧТОЖЕНА (0 байт)',
        diskData: 'БИТОЕ СОСТОЯНИЕ: TX-101 потеряна, TX-102 записана!',
        walDisk: 'СОХРАНЁН (LSN 10..15 на диске)',
        log: `*** POWER LOSS ***\n[RAM: Buffer Pool]    СТЁРТА ПОЛНОСТЬЮ!\n\n[DISK: accounts.dat]  Anna = 1000, Boris = 500  <-- TX-101 ПРОПАЛА?!\n                      Viktor = 600               <-- TX-102 ПРОТЕКЛА?!\n[DISK: wal.log]       ЦЕЛ до LSN 15 благодаря fsync()!`,
        text: 'Без WAL база оказалась бы в катастрофе: подтверждённый перевод TX-101 исчез, а незавершённое списание TX-102 навсегда списало деньги у Виктора. Теперь включаем сервер и запускаем восстановление ARIES.'
      },
      {
        badge: 'Шаг 4 · Восстановление ARIES (Redo + Undo)',
        ram: 'Восстановлено из WAL',
        diskData: 'Анна: 700 · Борис: 800 · Виктор: 800 (Идеально!)',
        walDisk: 'Анализ завершён → база готова',
        log: `[ARIES PHASE 1: ANALYSIS] Читаем wal.log:\n  - TX-101 имеет запись COMMIT (LSN 13) -> Победитель (должна выжить)\n  - TX-102 не имеет COMMIT -> Проигравший (нужно откатить)\n\n[ARIES PHASE 2: REDO] Повторяем журнал (LSN 11..12):\n  -> Anna = 700, Boris = 800 (Durability спасена!)\n\n[ARIES PHASE 3: UNDO] Откатываем TX-102 в обратном порядке (LSN 15):\n  -> Viktor = 600 -> 800 (Atomicity спасена!)`,
        text: '<strong>Итог ARIES:</strong> фаза <em>Redo</em> восстановила подтверждённый перевод TX-101 (Durability), а фаза <em>Undo</em> вернула Виктору 200 ₽ от оборвавшейся транзакции TX-102 (Atomicity). Ни один рубль не потерян и не удвоен.'
      }
    ];

    const walBtns = rootEl.querySelectorAll('#walStepBtns .tab-btn');
    const walPhaseBadge = rootEl.querySelector('#walPhaseBadge');
    const walStateTiles = rootEl.querySelector('#walStateTiles');
    const walLogView = rootEl.querySelector('#walLogView');
    const walExplanation = rootEl.querySelector('#walExplanation');

    function renderWal(idx) {
      const s = walSteps[idx];
      if (!s) return;
      walBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.step) === idx));
      walPhaseBadge.textContent = s.badge;
      walStateTiles.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">RAM (Buffer Pool)</div>
          <div class="metric-value" style="font-size: 13.5px;">${s.ram}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Файлы таблиц на диске</div>
          <div class="metric-value" style="font-size: 13.5px;">${s.diskData}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Журнал WAL на диске</div>
          <div class="metric-value" style="font-size: 13.5px;">${s.walDisk}</div>
        </div>
      `;
      walLogView.textContent = s.log;
      walExplanation.innerHTML = s.text;
    }

    walBtns.forEach((btn) => btn.addEventListener('click', () => renderWal(Number(btn.dataset.step))));
    renderWal(0);

    /* 3. Quiz (answers balanced: [2, 0, 3, 1, 2, 0]) */
    const quizData = [
      {
        q: '1. Почему в дисковых базах данных для индексов используют B+Tree, а не обычное бинарное дерево поиска (AVL / Red-Black)?',
        options: [
          'Потому что бинарные деревья не умеют сравнивать строки текста',
          'Потому что B+Tree не занимает места на диске',
          'Потому что узел B+Tree размером в дисковую страницу (8–16 КБ) вмещает сотни ключей и снижает высоту дерева с ~30 до 3–4 дисковых чтений',
          'Потому что процессор не поддерживает рекурсию при обходе бинарного дерева'
        ],
        answer: 2,
        explanation: 'На диске дорога каждая операция чтения страницы. Высокий коэффициент ветвления (fanout) B+Tree позволяет находить запись среди миллиарда строк за 3–4 уровня, причём верхние уровни сидят в RAM.'
      },
      {
        q: '2. Зачем в B+Tree все нижние листовые страницы дополнительно связывают друг с другом указателями (связным списком)?',
        options: [
          'Чтобы быстро выполнять диапазонные запросы (BETWEEN, ORDER BY) последовательным проходом по листьям без возврата к корню дерева',
          'Чтобы шифровать данные с помощью алгоритма RSA',
          'Чтобы уменьшить количество столбцов в таблице',
          'Чтобы обойтись без журнала предзаписи WAL'
        ],
        answer: 0,
        explanation: 'Найдя первый ключ диапазона за O(log_B N), движок просто идёт по соседним листовым страницам подряд, избегая повторных спусков от корня.'
      },
      {
        q: '3. Какую двойную выгоду даёт журнал предзаписи Write-Ahead Log (WAL) при обработке COMMIT?',
        options: [
          'Убирает необходимость в оперативной памяти и кэше процессора',
          'Сжимает таблицу на 90% и автоматически строит графики',
          'Заменяет язык SQL на бинарные команды процессора',
          'Превращает случайные записи по разным страницам таблицы в быструю последовательную дозапись в конец лога и гарантирует восстановление после сбоя питания'
        ],
        answer: 3,
        explanation: 'При COMMIT достаточно сбросить на диск последовательный фрагмент WAL (fsync). Разбросанные грязные страницы самой таблицы можно спокойно записывать на диск в фоне позже.'
      },
      {
        q: '4. Как алгоритм восстановления ARIES после внезапного отключения электричества поступает с двумя типами транзакций из WAL?',
        options: [
          'Удаляет всю базу и восстанавливает вчерашнюю резервную копию с ленты',
          'Повторяет изменения закоммиченных транзакций (Redo), не успевших доехать до файлов таблиц, и откатывает незавершённые транзакции (Undo)',
          'Применяет только те транзакции, которые изменяли ровно одну строку',
          'Ждёт, пока клиент вручную повторно отправит все запросы за последний час'
        ],
        answer: 1,
        explanation: 'Фаза Redo обеспечивает Durability (подтверждённые данные не теряются), а фаза Undo — Atomicity (оборвавшиеся транзакции не оставляют частичных правок).'
      },
      {
        q: '5. Почему вставка 50 000 строк отдельными одиночными транзакциями (autocommit на каждую строку) работает на порядки медленнее, чем одна общая транзакция?',
        options: [
          'Потому что парсер SQL устаёт разбирать одинаковые слова',
          'Потому что сетевой кабель отключается после каждой тысячи запросов',
          'Потому что каждый отдельный COMMIT требует синхронного сброса WAL на физический диск (fsync), упираясь в лимит IOPS/задержку носителя',
          'Потому что B+Tree перестраивается с нуля после каждого одиночного COMMIT'
        ],
        answer: 2,
        explanation: 'Одиночный COMMIT ждёт физического подтверждения fsync от диска. Объединение в пакетную транзакцию (или механизм group commit) амортизирует один fsync на тысячи строк.'
      },
      {
        q: '6. Какая буква аббревиатуры ACID отвечает за то, что подтверждённый перевод денег не исчезнет при мгновенном обесточивании сервера?',
        options: [
          'D — Durability (Надёжность / сохранность)',
          'I — Isolation (Изоляция)',
          'C — Consistency (Согласованность)',
          'A — Atomicity (Атомарность)'
        ],
        answer: 0,
        explanation: 'Durability гарантирует: как только СУБД сообщила клиенту об успешном COMMIT, изменения зафиксированы на энергонезависимом носителе (через WAL + fsync) и переживут сбой.'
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
