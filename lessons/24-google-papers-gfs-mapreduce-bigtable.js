window.ITH_LESSONS['24-google-papers-gfs-mapreduce-bigtable'] = {
  lead: 'В 2003–2006 годах Google опубликовала три инженерные статьи — GFS, MapReduce и Bigtable. В них компания раскрыла трюк, который обогнал рынок на десятилетие: покупать дешёвые массовые ПК и чинить ежедневные поломки железа кодом.',
  html: `
    <section class="lesson-section">
      <h2 id="hardware-wall">Стена масштаба: экономика суперкомпьютеров сломалась</h2>
      <p>В 1999–2002 годах в корпоративном IT царил культ «железной надёжности». Если компании требовалось хранить терабайты и считать поисковый индекс, она шла к Sun Microsystems, IBM или EMC. Один 64-процессорный сервер Sun Enterprise 10000 стоил больше миллиона долларов, а отказоустойчивая дисковая полка SAN — ещё сотни тысяч. У такой машины стояли дублированные блоки питания, горячая замена дисков и RAID-контроллеры, чтобы операционная система и база данных могли считать железо вечным.</p>
      <p>Для Google эта математика не сходилась. Индексировать миллиарды веб-страниц, хранить копии всего интернета и пересчитывать PageRank на «золотых» серверах стоило бы миллиарды долларов, которых у молодой компании просто не было. Вместо этого инженеры Google (среди них Джефф Дин, Санджай Гемават и Урс Хёльцле) пошли в другую сторону: стали скупать десятки тысяч дешёвых x86-машин из обычных ПК-комплектующих, без дорогих корпусов и корпоративных RAID-массивов.</p>
      <p>Экономия вышла кратной, но тут же ударила физика больших чисел. Если один жёсткий диск служит в среднем 3–4 года, то на домашнем компьютере его отказ — редкое ЧП. В кластере из 10 000 серверов по 4 диска каждый день гарантированно умирают десятки дисков, зависают сетевые карты, перезагружаются узлы и случаются тихие ошибки памяти. Старые программы и базы данных при таком режиме падали бы каждый час.</p>

      <div class="widget-card" id="fleetMttfWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор отказов Google-кластера (Commodity Hardware)</div>
            <div class="widget-subtitle">Подкрутите размер парка машин и увидьте, почему на масштабе отказ железа становится нормой</div>
          </div>
          <span class="badge badge-rose" id="fleetStatusBadge">Режим ЧП → Норма</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="serversRange">Серверов в кластере</label>
                <span class="calc-field-val" id="serversVal">5 000 шт</span>
              </div>
              <input type="range" id="serversRange" min="50" max="50000" step="50" value="5000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="disksPerSrvRange">Дисков HDD в сервере</label>
                <span class="calc-field-val" id="disksPerSrvVal">4 шт</span>
              </div>
              <input type="range" id="disksPerSrvRange" min="1" max="12" step="1" value="4" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="afrRange">Годовой процент отказов диска (AFR)</label>
                <span class="calc-field-val" id="afrVal">5%</span>
              </div>
              <input type="range" id="afrRange" min="1" max="10" step="1" value="5" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="nodeCrashRange">Сбоев сервера (RAM/БП/ОС) в год</label>
                <span class="calc-field-val" id="nodeCrashVal">1.5 / год</span>
              </div>
              <input type="range" id="nodeCrashRange" min="0.5" max="4" step="0.5" value="1.5" />
            </div>
          </div>

          <div class="calc-metrics" id="fleetMetrics"></div>
          <div class="calc-verdict" id="fleetVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="three-papers">Три статьи, которые перенесли надёжность из железа в софт</h2>
      <p>Вместо того чтобы бороться с поломками покупкой дорогого железа, Google перестроил весь стек хранения и вычислений так, чтобы потеря любого диска или стойки переживалась автоматически. За три года компания опубликовала архитектуру трёх слоёв своего фундамента.</p>

      <h3>1. GFS — Google File System (SOSP 2003)</h3>
      <p>Классические файловые системы POSIX (NFS, ext3) рассчитывали на тысячи мелких файлов с частыми перезаписями в середину. В Google профиль нагрузки был другим: гигантские файлы по несколько гигабайт (скачанные веб-страницы, логи), которые почти никогда не правят в середине — их только дописывают в конец (append) и читают длинными потоками.</p>
      <p>GFS (Санджай Гемават, Ховард Гобиофф, Шун-Так Люн) сломала привычные догмы:</p>
      <ul>
        <li><strong>Гигантские блоки (chunks) по 64 МБ</strong> вместо 4 КБ. Это в тысячи раз уменьшило объём метаданных, поэтому один Master-сервер держал карту всех файлов целиком в RAM.</li>
        <li><strong>Три реплики в разных стойках.</strong> Каждый чанк копировался на три обычных сервера (chunkservers). Умер диск или свич в стойке — Master замечает пропажу heartbeat и сам докопирует недостающую реплику с уцелевших машин.</li>
        <li><strong>Отказ от строгого POSIX.</strong> GFS разрешала атомарную дозапись (record append) с допущением редких дубликатов. Взамен клиенты читали и писали данные напрямую на chunkservers, не перегружая Master трафиком.</li>
      </ul>

      <h3>2. MapReduce (OSDI 2004)</h3>
      <p>Данные уже лежали на тысячах машин в GFS, но писать распределённые программы на C++ с ручным шардированием, повторными запусками упавших узлов и пересылкой гигабайтов по сети умели единицы. Джефф Дин и Санджай Гемават предложили простую модель из функционального программирования: инженер пишет только две функции — <code>Map</code> (разбирает кусок входа в пары ключ-значение) и <code>Reduce</code> (сворачивает все значения одного ключа).</p>
      <p>Главный физический трюк MapReduce: <strong>двигать код к данным, а не данные к коду</strong>. Планировщик запускал Map-задачи на тех же самых физических серверах GFS, где уже лежал нужный 64-мегабайтный чанк. Сетевая пропускная способность дата-центра перестала быть узким горлышком. А если медленный сервер с подыхающим диском (<em>straggler</em>) тормозил весь расчёт на последних процентах, система запускала дублирующую «резервную» задачу (backup execution) на другом узле и брала первый готовый результат.</p>

      <h3>3. Bigtable (OSDI 2006)</h3>
      <p>GFS отлично хранила потоки байтов, а MapReduce перемалывал их пакетно за часы. Но продуктам вроде Google Earth, Google Analytics и индекса веб-страниц нужен был быстрый точечный доступ по ключу за миллисекунды на петабайтах данных. Покупать кластеры Oracle такого размера было невозможно.</p>
      <p><strong>Bigtable</strong> (Фэй Чанг, Джефф Дин, Санджай Гемават и коллеги) построила поверх GFS разреженную распределённую таблицу, отсортированную по ключу строки, семейству колонок и временной метке: <code>(row, column, timestamp) → string</code>. Никаких JOIN и сложных транзакций между строками — зато линейное масштабирование на тысячи серверов. Внутри Bigtable опиралась на неизменяемые отсортированные файлы <strong>SSTable</strong> (прародитель современных LSM-движков) и сервис блокировок <strong>Chubby</strong> для выбора лидера.</p>

      <div class="widget-card" id="gStackWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Архитектурный стек трёх статей Google (2003–2006)</div>
            <div class="widget-subtitle">Кликните по любому блоку, чтобы разобрать механику, открытого наследника и врождённый предел</div>
          </div>
          <span class="badge badge-cobalt">Google → Open Source</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 270" role="img" aria-label="Стек GFS, MapReduce, Bigtable и Chubby">
              <defs>
                <marker id="l24Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <!-- Arrows -->
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="185" y1="88" x2="185" y2="124" marker-end="url(#l24Arrow)" />
                <line class="svg-arrow" x1="465" y1="88" x2="465" y2="124" marker-end="url(#l24Arrow)" />
                <line class="svg-arrow" x1="560" y1="54" x2="612" y2="112" marker-end="url(#l24Arrow)" />
                <line class="svg-arrow" x1="330" y1="186" x2="330" y2="210" marker-end="url(#l24Arrow)" />
              </g>

              <g class="svg-node active" data-node="mapreduce" tabindex="0">
                <rect x="40" y="20" width="290" height="68" rx="10" />
                <text class="node-label" x="185" y="48" text-anchor="middle">MapReduce (2004)</text>
                <text class="node-sub" x="185" y="67" text-anchor="middle">Пакетные вычисления рядом с данными</text>
              </g>

              <g class="svg-node" data-node="bigtable" tabindex="0">
                <rect x="360" y="20" width="230" height="68" rx="10" />
                <text class="node-label" x="475" y="48" text-anchor="middle">Bigtable (2006)</text>
                <text class="node-sub" x="475" y="67" text-anchor="middle">Tablet Servers · SSTable · MemTable</text>
              </g>

              <g class="svg-node" data-node="chubby" tabindex="0">
                <rect x="614" y="88" width="144" height="98" rx="10" />
                <text class="node-label" x="686" y="128" text-anchor="middle">Chubby (2006)</text>
                <text class="node-sub" x="686" y="148" text-anchor="middle">Paxos Lock Service</text>
                <text class="node-sub" x="686" y="164" text-anchor="middle">Выбор лидера</text>
              </g>

              <g class="svg-node" data-node="gfs" tabindex="0">
                <rect x="40" y="126" width="550" height="60" rx="10" />
                <text class="node-label" x="315" y="152" text-anchor="middle">GFS — Google File System (2003)</text>
                <text class="node-sub" x="315" y="171" text-anchor="middle">1 Master + тысячи Chunkservers · блоки по 64 МБ · 3 реплики</text>
              </g>

              <g class="svg-node" data-node="commodity" tabindex="0">
                <rect x="40" y="212" width="718" height="44" rx="10" />
                <text class="node-label" x="399" y="239" text-anchor="middle">Десятки тысяч дешёвых Linux-серверов (Commodity x86 + обычные SATA HDD)</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="gStackInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hadoop-wave">Как три PDF-файла породили индустрию Big Data</h2>
      <p>Google не выложила исходный код GFS, MapReduce или Bigtable. Она опубликовала только подробные статьи на научных конференциях. В 2004–2006 годах инженер Дуг Каттинг и его коллега Майк Кафарелла работали над открытым поисковиком Nutch. Прочитав статьи Google, Каттинг реализовал открытые аналоги GFS (HDFS) и MapReduce, назвав проект <strong>Apache Hadoop</strong> в честь плюшевого жёлтого слонёнка своего сына.</p>
      <p>В 2006 году Yahoo наняла Каттинга и вложила ресурсы в кластеры Hadoop на тысячи машин. За несколько лет вокруг статей Google выросла целая отрасль:</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Статья Google</th>
              <th>Открытый наследник</th>
              <th>Что прижилось в индустрии</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>GFS (2003)</strong></td>
              <td>Apache HDFS</td>
              <td>Репликация крупных блоков поверх дешёвых дисков (позже вытеснена объектными хранилищами вроде S3)</td>
            </tr>
            <tr>
              <td><strong>MapReduce (2004)</strong></td>
              <td>Hadoop MapReduce → Spark</td>
              <td>Принцип локальности вычислений, детерминированный перезапуск упавших задач</td>
            </tr>
            <tr>
              <td><strong>Bigtable (2006)</strong></td>
              <td>Apache HBase, Cassandra, RocksDB</td>
              <td>Модель колоночных семейств, MemTable + SSTable, шардирование по диапазонам ключей</td>
            </tr>
            <tr>
              <td><strong>Chubby (2006)</strong></td>
              <td>Apache ZooKeeper → etcd</td>
              <td>Выделенный сервис распределённых блокировок и хранения метаданных на базе консенсуса</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>Побочный эффект: почему сама Google и индустрия пошли дальше</h3>
      <p>Архитектура 2003–2006 годов сняла стену стоимости, но принесла три собственные болезни:</p>
      <ol>
        <li><strong>Единый Master в GFS стал потолком.</strong> Когда число файлов выросло в сотни раз, оперативная память одного Master-узла кончилась, а его перезапуск замораживал весь кластер. Google заменила GFS на распределённую систему <strong>Colossus</strong> с шардированными метаданными.</li>
        <li><strong>Дисковые паузы MapReduce.</strong> Между каждой парой <code>Map</code> и <code>Reduce</code> Hadoop сбрасывал промежуточные данные на диск в HDFS. Итеративные алгоритмы (машинное обучение, графы) превращались в бесконечную запись на HDD. Это в 2010-х породило <strong>Apache Spark</strong> (вычисления в RAM) и внутренние движки Google вроде FlumeJava и Dremel.</li>
        <li><strong>Тяжёлая модель без SQL и транзакций.</strong> Bigtable требовала от прикладных программистов вручную собирать связи и мириться с отсутствием кросс-строчных транзакций. Позже именно эта боль заставит Google построить Spanner (Урок 29).</li>
      </ol>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Проверьте, как физика дешёвого железа продиктовала решения в GFS, MapReduce и Bigtable.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 24</div>
            <div class="widget-subtitle">6 вопросов на причинно-следственные связи</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что дальше: от пакетной аналитики Google к корзине Amazon</h2>
      <p>Google доказала, что дешёвые машины плюс умный софт побеждают суперкомпьютеры. Но у GFS и Bigtable оставалась одна оговорка: они делали ставку на единого координатора (Master / Chubby) и согласованность, из-за чего сбой сети мог на секунды приостановить запись.</p>
      <p>В электронной коммерции Amazon даже 10 секунд простоя кнопки «Добавить в корзину» стоили миллионы. В следующем уроке разберём ответ Amazon: теорему CAP, статью <strong>Dynamo (2007)</strong> без единого лидера и рождение Apache Cassandra.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на вопрос архитектора: <em>почему в 2004 году локальность вычислений (запускать код на том же сервере, где лежит диск в GFS/HDFS) была критичной, а в современных облаках (Spark поверх Amazon S3) вычисления и хранение снова разделили?</em> Подумайте о скорости сети внутри дата-центра тогда (1 Гбит/с) и сейчас (100–400 Гбит/с).</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Sanjay Ghemawat, Howard Gobioff, Shun-Tak Leung — «The Google File System» (SOSP, 2003)</strong> — статья, задавшая дизайн распределённых файловых систем.</li>
        <li><strong>Jeffrey Dean, Sanjay Ghemawat — «MapReduce: Simplified Data Processing on Large Clusters» (OSDI, 2004)</strong> — модель массовой параллельной обработки с обработкой сбоев.</li>
        <li><strong>Fay Chang et al. — «Bigtable: A Distributed Storage System for Structured Data» (OSDI, 2006)</strong> — архитектура распределённых NoSQL-хранилищ на базе SSTable.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Commodity Fleet Failure Calculator */
    const fleetWidget = rootEl.querySelector('#fleetMttfWidget');
    if (fleetWidget) {
      const srvInput = fleetWidget.querySelector('#serversRange');
      const dskInput = fleetWidget.querySelector('#disksPerSrvRange');
      const afrInput = fleetWidget.querySelector('#afrRange');
      const crashInput = fleetWidget.querySelector('#nodeCrashRange');

      const srvVal = fleetWidget.querySelector('#serversVal');
      const dskVal = fleetWidget.querySelector('#disksPerSrvVal');
      const afrVal = fleetWidget.querySelector('#afrVal');
      const crashVal = fleetWidget.querySelector('#nodeCrashVal');
      const badge = fleetWidget.querySelector('#fleetStatusBadge');
      const metricsEl = fleetWidget.querySelector('#fleetMetrics');
      const verdictEl = fleetWidget.querySelector('#fleetVerdict');

      function renderFleet() {
        const servers = Number(srvInput.value);
        const disksPerSrv = Number(dskInput.value);
        const afr = Number(afrInput.value);
        const nodeCrashesPerYear = Number(crashInput.value);

        srvVal.textContent = `${servers.toLocaleString('ru-RU')} шт`;
        dskVal.textContent = `${disksPerSrv} шт`;
        afrVal.textContent = `${afr}%`;
        crashVal.textContent = `${nodeCrashesPerYear} / год`;

        const totalDisks = servers * disksPerSrv;
        const failedDisksDay = (totalDisks * (afr / 100)) / 365;
        const failedNodesDay = (servers * nodeCrashesPerYear) / 365;
        const totalEventsDay = failedDisksDay + failedNodesDay;
        const mtbfHours = totalEventsDay > 0 ? 24 / totalEventsDay : 9999;

        const mtbfLabel =
          mtbfHours >= 24
            ? `${(mtbfHours / 24).toFixed(1)} дн.`
            : mtbfHours >= 1
            ? `${mtbfHours.toFixed(1)} ч`
            : `${Math.max(1, Math.round(mtbfHours * 60))} мин`;

        let statusText = 'Редкие аварии';
        let verdict = '';
        if (totalEventsDay < 0.3) {
          statusText = 'Ручной режим ещё живёт';
          badge.className = 'badge badge-emerald';
          verdict = `<strong>Кластер из ${servers.toLocaleString('ru-RU')} машин:</strong> поломка случается раз в ${mtbfLabel}. Системный администратор ещё успевает менять диски вручную и перезапускать задачи глазами.`;
        } else if (totalEventsDay < 5) {
          statusText = 'Сбои каждый день';
          badge.className = 'badge badge-accent';
          verdict = `<strong>Порог ручного администрирования пройден:</strong> в среднем ${failedDisksDay.toFixed(1)} мёртвых дисков и ${failedNodesDay.toFixed(1)} сбоев серверов в сутки (инцидент каждые ${mtbfLabel}). Без автоматической репликации вроде GFS ночные дежурства станут бесконечными.`;
        } else {
          statusText = 'Поломка — обыденность';
          badge.className = 'badge badge-rose';
          verdict = `<strong>Масштаб Google (${totalDisks.toLocaleString('ru-RU')} дисков):</strong> каждый день умирает ~${failedDisksDay.toFixed(1)} дисков и сбоит ~${failedNodesDay.toFixed(1)} узлов — поломка происходит каждые ${mtbfLabel}. Единственный способ выжить — перенести восстановление целиком в софт (3 реплики в GFS и автоперезапуск задач в MapReduce).`;
        }
        badge.textContent = statusText;

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Отказов дисков в сутки</div>
            <div class="metric-value">${failedDisksDay.toFixed(1)}</div>
            <div class="metric-hint">из ${totalDisks.toLocaleString('ru-RU')} дисков</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Сбоев серверов в сутки</div>
            <div class="metric-value">${failedNodesDay.toFixed(1)}</div>
            <div class="metric-hint">RAM, БП, сеть, зависания</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Время между инцидентами</div>
            <div class="metric-value">${mtbfLabel}</div>
            <div class="metric-hint">средний интервал (MTBF)</div>
          </div>
        `;
        verdictEl.innerHTML = verdict;
      }

      [srvInput, dskInput, afrInput, crashInput].forEach((el) => el.addEventListener('input', renderFleet));
      renderFleet();
    }

    /* 2. Google Trio SVG Inspector */
    const stackNodes = {
      mapreduce: {
        title: 'MapReduce (2004) — пакетный конвейер вычислений',
        badge: 'Наследник: Hadoop MR → Spark',
        role: 'Разбивает терабайтную задачу на тысячи независимых Map- и Reduce-воркеров, запуская их прямо на машинах с нужными чанками GFS.',
        breakthrough: 'Скрыл от программиста ад распределённых систем: ретраи упавших узлов, передачу данных (shuffle) и борьбу с тормозящими машинами через backup tasks.',
        limit: 'Сброс промежуточных данных на диск между шагами делал итеративные вычисления (ML, графы) медленными. Индустрия позже перешла на Spark и потоковые движки (Flink).'
      },
      bigtable: {
        title: 'Bigtable (2006) — разреженная таблица на петабайты',
        badge: 'Наследник: HBase / Cassandra',
        role: 'Даёт чтение и запись по ключу за миллисекунды поверх GFS. Хранит данные в виде отсортированной многомерной карты (строка, колонка, версия времени).',
        breakthrough: 'Применила модель LSM (MemTable в памяти + неизменяемые SSTable в GFS), благодаря чему записи летели последовательно на диск без тормозов B-деревьев.',
        limit: 'Нет SQL, JOIN и транзакций между разными строками. Позже разработчики Google устали эмулировать транзакции в коде приложений и создали Spanner.'
      },
      chubby: {
        title: 'Chubby (2006) — распределённый сервис блокировок',
        badge: 'Наследник: Apache ZooKeeper / etcd',
        role: 'Маленький сверхнадёжный кластер из 5 узлов на алгоритме Paxos. Хранит корневые указатели Bigtable и выбирает активного лидера.',
        breakthrough: 'Вместо того чтобы встраивать сложнейший Paxos в каждую систему, Google вынесла консенсус в один отдельный сервис с простым файловым интерфейсом.',
        limit: 'Не предназначен для хранения больших объёмов данных или высокого потока записей: только метаданные, лизы (leases) и конфигурация.'
      },
      gfs: {
        title: 'GFS — Google File System (2003)',
        badge: 'Наследник: Apache HDFS',
        role: 'Распределённая файловая система для огромных файлов. Делит файлы на чанки по 64 МБ и раскладывает по 3 реплики в разные стойки дата-центра.',
        breakthrough: 'Отказалась от дорогой POSIX-совместимости и мелких блоков ради гигантской пропускной способности последовательного чтения и дозаписи.',
        limit: 'Один Master-сервер хранил все метаданные в RAM. С ростом числа мелких файлов он стал узким горлышком — Google сменила GFS на Colossus.'
      },
      commodity: {
        title: 'Слой дешёвого железа (Commodity x86)',
        badge: 'Экономика в 5–10× дешевле',
        role: 'Тысячи обычных стоечных серверов на Linux без корпоративных RAID-полок и дублированных шин.',
        breakthrough: 'Перевернула бюджет дата-центров: за те же деньги компания получала в разы больше процессорных ядер, оперативной памяти и суммарной пропускной способности дисков.',
        limit: 'Любая программа верхнего уровня обязана считать отказ узла, диска или сетевой стойки нормальным фоновым событием.'
      }
    };

    const gInspector = rootEl.querySelector('#gStackInspector');
    const gNodes = rootEl.querySelectorAll('#gStackWidget .svg-node');
    function renderStack(key) {
      const info = stackNodes[key];
      if (!info || !gInspector) return;
      gNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      gInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">В чём прорыв</div>
            <div>${info.breakthrough}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Врождённый предел</div>
            <div>${info.limit}</div>
          </div>
        </div>
      `;
    }
    gNodes.forEach((node) => {
      node.addEventListener('click', () => renderStack(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderStack(node.dataset.node);
        }
      });
    });
    renderStack('mapreduce');

    /* 3. Quiz (answers: [3, 1, 0, 2, 1, 0] -> 0:2, 1:2, 2:1, 3:1 — let's use [3, 1, 0, 2, 3, 0] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Почему в начале 2000-х Google отказалась от корпоративных отказоустойчивых серверов Sun/IBM в пользу тысяч обычных ПК?',
        options: [
          'Потому что процессоры в обычных ПК работали быстрее суперкомпьютеров в однопоточном режиме',
          'Потому что корпоративные серверы не поддерживали операционную систему Linux',
          'Потому что обычные жёсткие диски ломались реже серверных RAID-массивов',
          'Потому что масштабирование индекса всего интернета на «золотом» железе стоило миллиарды, а перенос отказоустойчивости в софт удешевлял кластер в разы'
        ],
        answer: 3,
        explanation: 'Стоимость надёжного железа растёт нелинейно. Google приняла ежедневные поломки как данность и переложила репликацию и восстановление на программный слой.'
      },
      {
        q: '2. Зачем в Google File System (GFS) выбрали огромный размер блока (chunk) в 64 МБ вместо классических 4 КБ?',
        options: [
          'Чтобы запретить пользователям хранить текстовые файлы меньше 64 МБ',
          'Чтобы сократить объём метаданных в тысячи раз (Master держит их в RAM) и снизить число обращений клиентов к Master-узлу',
          'Потому что сетевые карты 2003 года передавали пакеты только по 64 МБ',
          'Чтобы ускорить случайную перезапись отдельных байтов в середине файла'
        ],
        answer: 1,
        explanation: 'Крупные чанки позволили уместить карту всех файлов петабайтного кластера в памяти одного Master-сервера и эффективно читать большие файлы подряд.'
      },
      {
        q: '3. Как MapReduce решал проблему «stragglers» — единичных медленных серверов, из-за которых весь расчёт зависал на 99%?',
        options: [
          'Запускал резервные копии (backup tasks) оставшихся задач на других свободных серверах и принимал результат того, кто закончил первым',
          'Отключал такие серверы от питания и отменял весь расчёт целиком',
          'Переносил все данные кластера в оперативную память одного координатора',
          'Ждал, пока системный администратор вручную заменит жёсткий диск'
        ],
        answer: 0,
        explanation: 'На тысячах машин почти всегда находится узел с подыхающим диском или перегретым CPU. Спекулятивный перезапуск хвоста задач срезал общее время выполнения на десятки процентов.'
      },
      {
        q: '4. Что означает главный принцип MapReduce «двигать вычисления к данным»?',
        options: [
          'Компилировать код прямо внутри контроллера жёсткого диска',
          'Хранить исходный код программы в базе данных Bigtable',
          'Запускать Map-задачи на тех же физических серверах, где локально уже лежат нужные 64-мегабайтные чанки GFS, экономя пропускную способность сети',
          'Отправлять браузеру клиента все файлы кластера для расчёта на стороне пользователя'
        ],
        answer: 2,
        explanation: 'В дата-центрах 2004 года пропускная способность локальных дисков суммарно в разы превышала пропускную способность магистральных коммутаторов сети.'
      },
      {
        q: '5. Какую задачу закрывала Bigtable (2006), с которой не справлялась связка GFS + MapReduce?',
        options: [
          'Хранение видеороликов в высоком разрешении',
          'Полноценные распределённые SQL-транзакции с JOIN между десятками таблиц',
          'Балансировку HTTP-трафика между пользователями и веб-серверами',
          'Быстрые точечные чтения и записи структурированных данных по ключу за миллисекунды на петабайтном масштабе'
        ],
        answer: 3,
        explanation: 'GFS и MapReduce подходили для пакетной переработки больших файлов за минуты и часы, а Bigtable дала быстрый онлайн-доступ по ключу поверх того же GFS.'
      },
      {
        q: '6. Какой врождённый недостаток Hadoop MapReduce позже привёл к популярности Apache Spark?',
        options: [
          'Необходимость сбрасывать промежуточные результаты на диск в HDFS между каждым этапом, что делало итеративные расчёты очень медленными',
          'Невозможность запускать MapReduce на операционной системе Linux',
          'Отсутствие поддержки файлов больше 100 мегабайт',
          'Обязательное требование покупать лицензию у Google'
        ],
        answer: 0,
        explanation: 'Дисковый барьер между каждым Map и Reduce убивал производительность в машинном обучении и графовых алгоритмах. Spark перенёс промежуточные состояния (RDD) в оперативную память.'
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
