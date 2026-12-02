window.ITH_LESSONS['42-modern-data-stack-lakehouse'] = {
  lead: 'Индустрия Big Data за пятнадцать лет сделала полный круг: от тяжёлых кластеров Hadoop, писавших на диск после каждого шага, к дешёвому объектному хранилищу S3, открытым таблицам Iceberg и осознанию, что 90% аналитики помещается на один ноутбук.',
  html: `
    <section class="lesson-section">
      <h2 id="mapreduce-wall">Стена Hadoop MapReduce (2006–2014): почему диск убил итеративную аналитику</h2>
      <p>В Уроке 24 мы видели, как статьи Google о GFS и MapReduce породили открытый стек <strong>Apache Hadoop</strong>. Он позволил компаниям собирать кластеры из сотен дешёвых серверов вместо покупки шкафов Teradata за миллионы долларов. Для ночного пересчёта индекса веба или агрегации логов за сутки схема работала надёжно.</p>
      <p>Но стоило дата-инженерам и ML-командам запустить на Hadoop интерактивные SQL-запросы или итеративное обучение моделей (например, логистическую регрессию на 20 проходах по данным), как архитектура MapReduce упёрлась в стену:</p>
      <ul>
        <li><strong>Сброс на диск после каждого шага.</strong> MapReduce строился ради максимальной отказоустойчивости: после каждой стадии <code>Map</code> и <code>Reduce</code> промежуточные результаты сериализовались, реплицировались в трёх копиях и записывались обратно на механические диски HDFS. Конвейер из пяти стадий гонял терабайты по сети и HDD десять раз подряд.</li>
        <li><strong>Высокая задержка старта.</strong> Даже простой запрос по маленькой выборке запускал JVM-контейнеры по всему кластеру и отвечал десятки секунд — о живой аналитике речи не шло.</li>
        <li><strong>Жёсткая связка Storage + Compute.</strong> В HDFS данные лежали на локальных дисках тех же узлов, что и вычисления. Когда место заканчивалось, приходилось докупать лишний CPU; когда не хватало CPU под ночной пик, приходилось докупать лишние диски и перебалансировать терабайты.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковая попытка: «двухэтажная» архитектура (Data Lake + DWH)</div>
        <p>Когда компании переехали в облако, данные стали складывать в дешёвое хранилище объектов (AWS S3, GCS) в файлах Parquet, а для аналитики и отчётов по расписанию переливать витрины в дорогое хранилище вроде Snowflake или Redshift. Получилось два мира с дублированием терабайтов: «озеро данных» без транзакций и контроля схемы быстро превращалось в «болото данных» (data swamp), где при падении скрипта посреди записи оставались битые файлы, а витрины в DWH расходились с сырыми данными.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="spark-and-decoupled-storage">Apache Spark (2012) и разделение Storage / Compute</h2>
      <p>В 2009 году аспирант Беркли Матей Захария задумался: зачем писать промежуточные данные на диск ради отказоустойчивости, если можно хранить их в оперативной памяти кластера, а при падении узла просто пересчитать потерянный кусок по графу операций?</p>
      <p>Так в 2012 году появилась статья о <strong>RDD (Resilient Distributed Datasets)</strong> и движок <strong>Apache Spark</strong>. Вместо жёсткой пары «один Map → диск → один Reduce» Spark строил произвольный направленный ациклический граф вычислений (DAG), держал горячие таблицы в RAM и склеивал последовательные фильтры в один проход по памяти. На итеративных задачах и сложных SQL-джойнах Spark обогнал Hadoop MapReduce в <strong>10–100 раз</strong>, и к концу 2010-х MapReduce фактически исчез из новых проектов.</p>
      <p>Параллельно случился второй сдвиг — <strong>разделение хранения и вычислений</strong> (decoupled storage and compute). В облаках пропускная способность сети внутри дата-центра выросла до 25–100 Гбит/с, и принцип Hadoop «двигать вычисления к локальному диску» перестал быть обязательным. Хранилища вроде <strong>Snowflake</strong> (2014) и <strong>BigQuery</strong> стали хранить колоночные файлы в объектном хранилище (S3/Colossus), а вычислительные кластеры поднимать по запросу на несколько минут и гасить сразу после отчёта.</p>
    </section>

    <section class="lesson-section">
      <h2 id="iceberg-lakehouse">Открытый Lakehouse: как Apache Iceberg и Delta Lake принесли ACID в S3</h2>
      <p>Оставалась одна заноза: если хранить данные внутри проприетарного DWH, вы привязаны к одному вендору и платите за его движок даже для обучения ML-моделей. Если хранить просто файлы <strong>Apache Parquet</strong> (Урок 17) в бакете S3, то нет ни ACID-транзакций, ни удаления строк по GDPR, ни безопасного параллельного чтения во время записи.</p>
      <p>Ответ нашли инженеры Netflix (Райан Блю и Дэн Уикс, создавшие <strong>Apache Iceberg</strong> в 2017–2018 годах) и команда Databricks (<strong>Delta Lake</strong>, 2019). Идея поразительно изящна и напоминает MVCC из реляционных БД (Урок 16) и снимки Git (Урок 35):</p>
      <ol>
        <li><strong>Неизменяемые файлы данных.</strong> Сами таблицы по-прежнему лежат в дешёвом S3 в открытом колоночном формате Parquet — их никто не перезаписывает на месте.</li>
        <li><strong>Дерево метаданных и снимки (Snapshots).</strong> Поверх файлов данных хранится слой лёгких JSON/Avro-манифестов с мин/макс-статистикой по каждой колонке каждого файла. Новая запись (INSERT/UPDATE/DELETE) создаёт новые Parquet-файлы и атомарно переключает указатель каталога на новый снимок (Snapshot v42 → v43).</li>
        <li><strong>ACID и Time Travel без копирования.</strong> Читатели, открывшие запрос на версии v42, видят идеально согласованный снимок и не мешают писателям. Если выкатили сломанный ETL-скрипт, таблицу откатывают к вчерашнему снимку одной сменой указателя.</li>
      </ol>
      <p>Эта архитектура получила название <strong>Lakehouse</strong>: цена и открытость «озера» на S3 соединились с транзакциями и управлением схемой классического DWH. Поверх одной и той же таблицы Iceberg в S3 сегодня одновременно читают Spark (для ETL), Trino/ClickHouse (для BI-дашбордов), PyTorch (для обучения ML) и локальный DuckDB.</p>

      <div class="widget-card" id="lakehouseSvgWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Эволюция архитектуры данных: MapReduce → Spark + Lake → Iceberg Lakehouse</div>
            <div class="widget-subtitle">Переключайте поколения и кликайте по узлам схемы, чтобы увидеть путь байтов и узкие места</div>
          </div>
          <span class="badge badge-cobalt" id="lhEraBadge">2006–2014</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="lhTabsBar">
            <button type="button" class="tab-btn active" data-era="mr">1. Hadoop MapReduce (диск)</button>
            <button type="button" class="tab-btn" data-era="spark">2. Spark + Data Lake (RAM)</button>
            <button type="button" class="tab-btn" data-era="iceberg">3. Iceberg / Delta Lakehouse (ACID)</button>
          </div>

          <div class="diagram-canvas">
            <svg class="arch-svg" id="lhSvg" viewBox="0 0 780 210" role="img" aria-label="Схема эволюции аналитических архитектур"></svg>
          </div>
          <div class="diagram-inspector" id="lhInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="duckdb-countertrend">Контр-тренд 2020-х: «Big Data умерла» и феномен DuckDB</h2>
      <p>К 2023 году инженеры заметили забавный парадокс. В 2006 году сервер с 16 ГБ RAM и медленным HDD не справлялся со 100 ГБ данных — приходилось собирать кластер Hadoop из десяти машин. Спустя восемнадцать лет обычный облачный инстанс (или даже рабочий ноутбук) получил <strong>64–512 ГБ RAM</strong>, десятки ядер с AVX-512 и NVMe SSD на 7 ГБ/с. При этом медианный размер аналитической базы у большинства компаний, как показали исследования бывших инженеров Google и Amazon (Джордан Тигани, 2023), оказался меньше <strong>100 ГБ</strong>.</p>
      <p>Многие команды по инерции поднимали кластер Spark ради 20 ГБ Parquet-файлов и платили минутами ожидания и счетами за оркестрацию. Ответом стал <strong>DuckDB</strong> (Марк Расвельд и Ханнес Мюлейзен, CWI Amsterdam, 2019): встраиваемая колоночная OLAP-база («SQLite для аналитики»), работающая прямо внутри процесса Python, R или CLI с векторизованным SIMD-движком. На данных до нескольких сотен гигабайт один узел с DuckDB часто обгоняет распределённый кластер Spark, потому что ему не нужно гонять байты по сети и сериализовать их в JVM.</p>

      <div class="widget-card" id="dataScaleCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор масштаба: MapReduce vs Spark vs DuckDB</div>
            <div class="widget-subtitle">Подвигайте объём данных, долю нужных колонок и число стадий — проверьте, нужен ли кластер</div>
          </div>
          <span class="badge badge-emerald" id="dataEngineBadge">DuckDB (1 узел)</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l42Size">Объём набора данных (в Parquet на S3/HDFS)</label>
                <span class="calc-field-val" id="l42SizeVal">50 ГБ</span>
              </div>
              <input type="range" id="l42Size" min="0" max="6" step="1" value="2" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l42Cols">Доля читаемых колонок таблицы</label>
                <span class="calc-field-val" id="l42ColsVal">15%</span>
              </div>
              <input type="range" id="l42Cols" min="5" max="100" step="5" value="15" />
            </div>

            <div class="calc-field" style="grid-column: 1 / -1;">
              <div class="calc-field-top">
                <label for="l42Stages">Число последовательных стадий пайплайна (джойны / итерации)</label>
                <span class="calc-field-val" id="l42StagesVal">4 стадии</span>
              </div>
              <input type="range" id="l42Stages" min="1" max="8" step="1" value="4" />
            </div>
          </div>

          <div class="calc-metrics" id="dataCalcMetrics"></div>
          <div class="calc-verdict" id="dataCalcVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на инженерные причины</h2>
      <p>Проверьте, почему MapReduce уступил Spark, как устроен Lakehouse поверх S3 и когда кластер вообще не нужен.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 42</div>
            <div class="widget-subtitle">6 вопросов об эволюции аналитических платформ</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что осталось за кадром и мост к следующему уроку</h2>
      <p>Lakehouse научил компании дёшево собирать и очищать петабайты текстов, логов и документов — ровно то топливо, на котором обучались большие языковые модели. Но в конце 2022 года, с выходом ChatGPT, фокус всей индустрии сместился с обучения на <strong>промышленный инференс LLM</strong>.</p>
      <p>В <strong>Уроке 43</strong> увидим поразительную рифму истории: чтобы обслуживать миллионы диалогов на моделях в 70B+ параметров без разорения на видеокартах, инженеры 2023–2026 годов заново открыли виртуальную память 1960-х (PagedAttention в vLLM), Copy-on-Write и предсказание переходов CPU (Speculative Decoding).</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и представьте ситуацию: к вам пришёл продакт-менеджер и просит поднять кластер Spark на Kubernetes, чтобы раз в час строить отчёт по таблице заказов размером 40 ГБ (в формате Parquet). Какие три вопроса вы зададите и какую более простую альтернативу предложите на ближайший год?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Matei Zaharia et al. — «Resilient Distributed Datasets: A Fault-Tolerant Abstraction for In-Memory Cluster Computing» (NSDI 2012)</strong> — статья, с которой начался Apache Spark.</li>
        <li><strong>Michael Armbrust et al. — «Lakehouse: A New Generation of Open Platforms that Unify Data Warehousing and Advanced Analytics» (CIDR 2021)</strong> — манифест архитектуры Lakehouse.</li>
        <li><strong>Apache Iceberg Table Specification</strong> — детальное описание дерева манифестов, атомарных снимков и эволюции схемы без переписывания файлов.</li>
        <li><strong>Jordan Tigani — «Big Data is Dead» (MotherDuck, 2023)</strong> — разбор реальных размеров корпоративных аналитических данных и причин возврата к мощным одиночным узлам.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Lakehouse Evolution Interactive SVG */
    const lhConfigs = {
      mr: {
        badge: '2006–2014 · Disk-bound',
        nodes: [
          { id: 'mr-hdfs1', x: 24, y: 58, w: 148, h: 86, title: 'HDFS (Диск)', sub: '3 реплики на HDD' },
          { id: 'mr-map', x: 212, y: 58, w: 146, h: 86, title: 'Стадия Map', sub: 'чтение → диск' },
          { id: 'mr-shuf', x: 398, y: 58, w: 158, h: 86, title: 'Shuffle + HDFS', sub: 'сброс на HDD' },
          { id: 'mr-red', x: 596, y: 58, w: 160, h: 86, title: 'Reduce → HDFS', sub: 'снова 3 реплики' }
        ],
        arrows: [
          [172, 101, 210, 101],
          [358, 101, 396, 101],
          [556, 101, 594, 101]
        ],
        details: {
          'mr-hdfs1': {
            title: 'HDFS: хранение и вычисления на одних машинах',
            tag: 'Связанный Storage+Compute',
            body: 'Данные режутся на блоки по 128 МБ и хранятся на локальных дисках воркеров. Чтобы расширить диск, приходилось покупать новые серверы вместе с CPU.',
            pro: 'Отличная отказоустойчивость на дешёвом железе 2000-х и локальное чтение с диска.',
            con: 'Тяжёлая эксплуатация NameNode, привязка масштаба дисков к CPU и высокая стоимость простоя.'
          },
          'mr-map': {
            title: 'Стадия Map и барьер диска',
            tag: 'Нет конвейера в RAM',
            body: 'Каждый Map-процесс читает блок с диска, фильтрует строки и обязан материализовать промежуточный результат обратно на диск перед пересылкой.',
            pro: 'Если воркер упал на полпути, достаточно перезапустить один маленький Map-таск.',
            con: 'Гигантский объём лишней сериализации и записи на медленные HDD.'
          },
          'mr-shuf': {
            title: 'Shuffle и повторная запись в HDFS',
            tag: 'Главный тормоз пайплайнов',
            body: 'При цепочке из 5 последовательных шагов MapReduce каждый шаг записывал полный промежуточный датасет в HDFS с репликацией ×3.',
            pro: 'Полная изоляция стадий при аварии половины кластера.',
            con: 'Итеративный ML и многоступенчатый SQL работали в 10–100 раз медленнее, чем в памяти.'
          },
          'mr-red': {
            title: 'Reduce и отсутствие транзакций таблицы',
            tag: 'Нет ACID',
            body: 'Итоговые файлы складывались в директорию HDFS. Параллельная запись или падение джобы легко оставляли полузаписанные партиции.',
            pro: 'Подходило для неизменяемых ночных батчей «дописал за вчера и забыл».',
            con: 'Удалить одну запись пользователя (GDPR) или обновить строку означало вручную переписать весь каталог.'
          }
        }
      },
      spark: {
        badge: '2014–2020 · In-Memory DAG',
        nodes: [
          { id: 'sp-s3', x: 24, y: 58, w: 154, h: 86, title: 'Data Lake (S3)', sub: 'Parquet без ACID' },
          { id: 'sp-dag', x: 218, y: 58, w: 174, h: 86, title: 'Spark RAM DAG', sub: 'RDD / DataFrame' },
          { id: 'sp-dwh', x: 432, y: 58, w: 152, h: 86, title: 'Копия в DWH', sub: 'Snowflake / Redshift' },
          { id: 'sp-bi', x: 622, y: 58, w: 134, h: 86, title: 'BI и ML', sub: 'два разных мира' }
        ],
        arrows: [
          [178, 101, 216, 101],
          [392, 101, 430, 101],
          [584, 101, 620, 101]
        ],
        details: {
          'sp-s3': {
            title: 'Объектное хранилище S3 (Data Lake)',
            tag: 'Дёшево, но «болото»',
            body: 'Хранить петабайты в Parquet на S3 стоило копейки ($23 за ТБ/мес), но S3 умеет только PUT/GET объектов — у него нет атомарного переименования директории и транзакций.',
            pro: 'Полное разделение хранения и вычислений; открытые колоночные файлы.',
            con: 'Нет ACID, расхождение схем, тысячи мелких файлов («small files problem») и риск прочитать незавершённую запись.'
          },
          'sp-dag': {
            title: 'Spark: вычисления в памяти по графу DAG',
            tag: 'Ускорение в 10–100×',
            body: 'Spark объединяет фильтры и проекции в один конвейер в оперативной памяти, а отказоустойчивость обеспечивает через lineage (историю преобразований RDD), а не сброс на диск.',
            pro: 'Единый движок для SQL, потоков и ML; быстрый обход без лишних записей на диск.',
            con: 'Требует много RAM на кластере и сложной настройки shuffle/GC в JVM.'
          },
          'sp-dwh': {
            title: 'Переливка витрин в облачный DWH',
            tag: 'Дублирование данных',
            body: 'Поскольку BI-инструментам нужны строгие схемы и быстрый SQL, данные из S3 по ночам копировали в отдельный проприетарный DWH.',
            pro: 'Надёжный SQL, транзакции и быстрые отчёты для бизнеса.',
            con: 'Двойная оплата хранения, задержка свежести витрин и сложные ETL-пайплайны синхронизации.'
          },
          'sp-bi': {
            title: 'Разрыв между BI и Data Science',
            tag: 'Разные копии истины',
            body: 'ML-инженеры обучали модели на сырых файлах в S3, а аналитики смотрели дашборды в DWH — цифры в двух системах регулярно расходились.',
            pro: 'Каждая команда работала в привычном инструменте.',
            con: 'Постоянные споры «чья метрика правильная» и хрупкие пайплайны перегрузки.'
          }
        }
      },
      iceberg: {
        badge: '2020–2026 · Open Lakehouse',
        nodes: [
          { id: 'ic-s3', x: 24, y: 58, w: 152, h: 86, title: 'S3 + Parquet', sub: 'единая копия данных' },
          { id: 'ic-meta', x: 216, y: 58, w: 186, h: 86, title: 'Iceberg / Delta слой', sub: 'Manifest Tree + Snapshots' },
          { id: 'ic-cat', x: 442, y: 58, w: 140, h: 86, title: 'ACID-каталог', sub: 'атомарный swap' },
          { id: 'ic-eng', x: 620, y: 58, w: 136, h: 86, title: 'Любой движок', sub: 'Spark · Trino · DuckDB' }
        ],
        arrows: [
          [176, 101, 214, 101],
          [402, 101, 440, 101],
          [582, 101, 618, 101]
        ],
        details: {
          'ic-s3': {
            title: 'Единое хранилище неизменяемых Parquet-файлов',
            tag: 'Нет lock-in на формат',
            body: 'Данные хранятся один раз в дешёвом объектном хранилище в открытом колоночном формате. Файлы не редактируются на месте — новые версии дописываются рядом.',
            pro: 'Копеечная цена хранения и полная независимость от одного облачного вендора.',
            con: 'Нужна фоновая уборка старых снимков и укрупнение мелких файлов (compaction).'
          },
          'ic-meta': {
            title: 'Дерево манифестов и статистика колонок',
            tag: 'Data Skipping без list()',
            body: 'Манифесты хранят список файлов снимка и диапазоны min/max по каждой колонке. Движок заранее отбрасывает 95% файлов, даже не запрашивая их из S3.',
            pro: 'Мгновенное планирование запросов без медленного листинга миллионов ключей S3.',
            con: 'При частых микро-транзакциях (каждую секунду) метаданные быстро разрастаются — для OLTP Lakehouse не подходит.'
          },
          'ic-cat': {
            title: 'Атомарная смена снимка (Snapshot Isolation)',
            tag: 'ACID + Time Travel',
            body: 'Каталог хранит ссылку на текущий файл метаданных. Запись коммитится одной операцией compare-and-swap, обеспечивая MVCC и откат ко вчерашней версии.',
            pro: 'Параллельные читатели никогда не видят полузаписанную таблицу; поддерживаются UPDATE/DELETE.',
            con: 'При конкурентной записи из многих процессов возможны конфликты коммитов и ретраи.'
          },
          'ic-eng': {
            title: 'Многодвижковый доступ к одной таблице',
            tag: 'Spark + Trino + DuckDB',
            body: 'Один и тот же снимок Iceberg без копирования читают тяжёлый кластер Spark, SQL-движок Trino, Python/PyTorch и локальный DuckDB на ноутбуке.',
            pro: 'Исчезает разрыв между озером и DWH; можно подбирать самый дешёвый движок под каждую задачу.',
            con: 'Требуется единая политика прав доступа на уровне каталога (Unity Catalog, Polaris, Nessie).'
          }
        }
      }
    };

    let activeEra = 'mr';
    const lhTabsBar = rootEl.querySelector('#lhTabsBar');
    const lhSvg = rootEl.querySelector('#lhSvg');
    const lhInspector = rootEl.querySelector('#lhInspector');
    const lhEraBadge = rootEl.querySelector('#lhEraBadge');

    function renderLhInspector(eraKey, nodeId) {
      const cfg = lhConfigs[eraKey];
      const info = cfg.details[nodeId];
      if (!info || !lhInspector) return;
      lhSvg.querySelectorAll('.svg-node').forEach((n) => n.classList.toggle('active', n.dataset.node === nodeId));
      lhInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.tag}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.body}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Плюс архитектуры</div>
            <div>${info.pro}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Ограничение / цена</div>
            <div>${info.con}</div>
          </div>
        </div>
      `;
    }

    function renderLhEra(eraKey) {
      activeEra = eraKey;
      const cfg = lhConfigs[eraKey];
      if (!cfg || !lhSvg) return;
      lhEraBadge.textContent = cfg.badge;

      const arrowsHTML = cfg.arrows
        .map(([x1, y1, x2, y2]) => `<line class="svg-arrow" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#l42Arrow)" />`)
        .join('');

      const nodesHTML = cfg.nodes
        .map(
          (n, idx) => `
          <g class="svg-node ${idx === 0 ? 'active' : ''}" data-node="${n.id}" tabindex="0">
            <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" />
            <text class="node-label" x="${n.x + n.w / 2}" y="${n.y + 38}" text-anchor="middle">${n.title}</text>
            <text class="node-sub" x="${n.x + n.w / 2}" y="${n.y + 58}" text-anchor="middle">${n.sub}</text>
          </g>
        `
        )
        .join('');

      lhSvg.innerHTML = `
        <defs>
          <marker id="l42Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
          </marker>
        </defs>
        <g style="color: var(--text-muted);">${arrowsHTML}</g>
        ${nodesHTML}
      `;

      lhSvg.querySelectorAll('.svg-node').forEach((el) => {
        el.addEventListener('click', () => renderLhInspector(eraKey, el.dataset.node));
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            renderLhInspector(eraKey, el.dataset.node);
          }
        });
      });
      renderLhInspector(eraKey, cfg.nodes[0].id);
    }

    if (lhTabsBar) {
      lhTabsBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          lhTabsBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          renderLhEra(btn.dataset.era);
        });
      });
    }
    renderLhEra('mr');

    /* 2. Data Scale & Engine Calculator */
    const sizeSteps = [
      { gb: 1, label: '1 ГБ' },
      { gb: 10, label: '10 ГБ' },
      { gb: 50, label: '50 ГБ' },
      { gb: 250, label: '250 ГБ' },
      { gb: 1000, label: '1 ТБ' },
      { gb: 10000, label: '10 ТБ' },
      { gb: 50000, label: '50 ТБ' }
    ];

    const sizeEl = rootEl.querySelector('#l42Size');
    const colsEl = rootEl.querySelector('#l42Cols');
    const stagesEl = rootEl.querySelector('#l42Stages');
    const sizeVal = rootEl.querySelector('#l42SizeVal');
    const colsVal = rootEl.querySelector('#l42ColsVal');
    const stagesVal = rootEl.querySelector('#l42StagesVal');
    const engineBadge = rootEl.querySelector('#dataEngineBadge');
    const calcMetrics = rootEl.querySelector('#dataCalcMetrics');
    const calcVerdict = rootEl.querySelector('#dataCalcVerdict');

    function formatGB(gb) {
      if (gb < 1) return `${Math.round(gb * 1024)} МБ`;
      if (gb < 1024) return `${gb.toFixed(gb >= 100 ? 0 : 1)} ГБ`;
      return `${(gb / 1024).toFixed(1)} ТБ`;
    }

    function formatSec(sec) {
      if (sec < 60) return `${sec.toFixed(1)} с`;
      if (sec < 3600) return `${(sec / 60).toFixed(1)} мин`;
      return `${(sec / 3600).toFixed(1)} ч`;
    }

    function updateDataCalc() {
      if (!sizeEl || !calcMetrics) return;
      const step = sizeSteps[Number(sizeEl.value)] || sizeSteps[2];
      const colPct = Number(colsEl.value);
      const stages = Number(stagesEl.value);

      sizeVal.textContent = step.label;
      colsVal.textContent = `${colPct}%`;
      stagesVal.textContent = `${stages} ${stages === 1 ? 'стадия' : stages < 5 ? 'стадии' : 'стадий'}`;

      // Effective Parquet scanned volume (column pruning)
      const scannedGB = step.gb * (colPct / 100);

      // MapReduce: reads full row-oriented/unpruned or writes intermediate HDFS (3x replication) per stage
      const mrDiskIOGB = step.gb * (1 + (stages - 1) * 1.8) + scannedGB * stages * 0.8;
      // Assume 10-node HDD cluster ~1.2 GB/s aggregate effective + 25s startup per stage
      const mrSec = mrDiskIOGB / 1.2 + stages * 25;

      // Spark (10-node RAM cluster): reads only needed Parquet columns once (~4 GB/s from S3) + in-memory DAG + 15s job overhead
      const sparkSec = scannedGB / 4.0 + stages * (scannedGB * 0.04) + 15;

      // DuckDB (1 beefy node: 16 cores, NVMe / fast S3 ~1.8 GB/s, zero cluster startup)
      const duckFits = scannedGB <= 350;
      const duckSec = scannedGB / 1.8 + stages * (scannedGB * 0.015) + 0.3;

      let rec = '';
      let badgeCls = '';
      let verdict = '';

      if (scannedGB <= 200) {
        rec = 'DuckDB / ClickHouse (1 узел)';
        badgeCls = 'badge badge-emerald';
        verdict = `Реальный объём чтения после отсечения ненужных колонок Parquet — всего ${formatGB(scannedGB)}. Один сервер с DuckDB справится за ${formatSec(duckSec)} без кластера, JVM и сетевого shuffle. Поднимать Spark ради такой задачи — переплата за сложность и время старта.`;
      } else if (scannedGB <= 1500) {
        rec = 'Мощный 1 узел или Spark / Trino';
        badgeCls = 'badge badge-accent';
        verdict = `Пограничная зона (${formatGB(scannedGB)} читаемых данных). Если это разовые отчёты и тяжёлые джойны, облачный сервер на 256 ГБ RAM с DuckDB всё ещё конкурентоспособен; если пайплайны бегут параллельно у десятков аналитиков, пора брать Spark или Trino поверх Iceberg.`;
      } else {
        rec = 'Кластер Spark / Trino + Iceberg';
        badgeCls = 'badge badge-cobalt';
        verdict = `На объёме сканирования ${formatGB(scannedGB)} один узел упирается в память и пропускную способность диска/сети. Распределённый кластер Spark или Trino поверх таблиц Iceberg на S3 распараллеливает чтение и экономит часы по сравнению с дисковым MapReduce (${formatGB(mrDiskIOGB)} дискового I/O).`;
      }

      engineBadge.className = badgeCls;
      engineBadge.textContent = rec;

      calcMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Hadoop MapReduce (диск)</div>
          <div class="metric-value">${formatSec(mrSec)}</div>
          <div class="metric-hint">трафик HDD/HDFS: ${formatGB(mrDiskIOGB)}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Spark + Parquet (кластер)</div>
          <div class="metric-value">${formatSec(sparkSec)}</div>
          <div class="metric-hint">скан S3: ${formatGB(scannedGB)} + RAM DAG</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">DuckDB (один узел)</div>
          <div class="metric-value">${duckFits ? formatSec(duckSec) : 'Упор в 1 узел'}</div>
          <div class="metric-hint">${duckFits ? 'нулевой старт кластера, SIMD' : 'нужен распределённый кластер'}</div>
        </div>
      `;
      calcVerdict.innerHTML = `<strong>Выбор движка:</strong> ${verdict}`;
    }

    [sizeEl, colsEl, stagesEl].forEach((el) => {
      if (el) el.addEventListener('input', updateDataCalc);
    });
    updateDataCalc();

    /* 3. Quiz (answer distribution: [2, 3, 0, 1, 3, 0] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Почему Apache Spark обогнал Hadoop MapReduce в 10–100 раз на итеративных алгоритмах и многоступенчатом SQL?',
        options: [
          'Потому что Spark был написан на языке ассемблера и отключил проверку ошибок',
          'Потому что MapReduce не умел работать с кластером больше чем из двух серверов',
          'Потому что MapReduce после каждого шага сбрасывал и реплицировал промежуточные данные на диск HDFS, а Spark держит граф вычислений (DAG) в оперативной памяти',
          'Потому что Spark сжимал все числа до 1 бита перед отправкой по сети'
        ],
        answer: 2,
        explanation: 'Главный тормоз MapReduce — обязательный дисковый барьер между стадиями. Spark заменил его хранением промежуточных результатов в RAM и пересчётом по графу lineage при сбое узла.'
      },
      {
        q: '2. Какую главную боль эксплуатации сняло разделение хранения и вычислений (decoupled storage & compute) в облачных платформах вроде Snowflake и BigQuery?',
        options: [
          'Полностью убрало необходимость писать SQL-запросы',
          'Сделало сетевую передачу данных быстрее обращения к кэшу L1 процессора',
          'Позволило хранить данные без резервных копий на одном диске',
          'Дало возможность независимо масштабировать дешёвое объектное хранилище (S3) и временные вычислительные кластеры, не оплачивая простаивающие CPU ради дисков'
        ],
        answer: 3,
        explanation: 'В классическом HDFS хранение и вычисления жили на одних машинах. Отделение S3 от вычислительных узлов позволило гасить кластеры после отчёта и платить только за реальную работу CPU.'
      },
      {
        q: '3. Как Apache Iceberg и Delta Lake обеспечивают ACID-транзакции и Time Travel поверх обычного объектного хранилища S3, которое само по себе транзакций не поддерживает?',
        options: [
          'Хранят неизменяемые файлы Parquet и ведут слой метаданных со снимками (snapshots): коммит сводится к атомарному переключению указателя на новую версию манифестов',
          'Устанавливают PostgreSQL внутрь каждого файла Parquet на S3',
          'Блокируют весь бакет S3 глобальным мьютексом на время любого SELECT-запроса',
          'Переводят S3 в режим блочного диска HDD через протокол NFS'
        ],
        answer: 0,
        explanation: 'Это прямая аналогия MVCC: старые файлы данных не перезаписываются на месте, поэтому читатели видят целостный снимок, пока писатели формируют следующий.'
      },
      {
        q: '4. Что называли проблемой «болота данных» (data swamp) в эпоху чистых Data Lakes на S3 до появления Lakehouse?',
        options: [
          'Физический перегрев серверов с дисками в дата-центре',
          'Свалку несогласованных файлов без ACID, контроля эволюции схем и транзакционных обновлений, где падение скрипта оставляло битые полузаписанные данные',
          'Запрет на хранение текстовых файлов в облаке AWS',
          'Отсутствие формата JSON в языке Python'
        ],
        answer: 1,
        explanation: 'Без табличного слоя метаданных озеро данных быстро теряло доверие аналитиков: никто не мог гарантировать, что данные в папке полные и соответствуют актуальной схеме.'
      },
      {
        q: '5. Почему в 2020-х годах встраиваемая база DuckDB на одной машине часто оказывается быстрее и дешевле кластера Spark на датасетах в 20–100 ГБ?',
        options: [
          'Потому что DuckDB автоматически взламывает соседние серверы в облаке для помощи',
          'Потому что Spark не умеет читать формат Parquet',
          'Потому что DuckDB хранит данные в текстовом CSV без сжатия',
          'Потому что современные серверы имеют сотни ГБ RAM и быстрые NVMe, а DuckDB с векторизованным SIMD-движком избегает накладных расходов на запуск кластера, сериализацию и сетевой shuffle'
        ],
        answer: 3,
        explanation: 'Распределённый кластер всегда платит налог за координацию и передачу данных по сети. Пока объём сканирования помещается в один современный узел, локальный векторизованный движок выигрывает и по скорости, и по простоте.'
      },
      {
        q: '6. Команда аналитиков хочет, чтобы с одной таблицей событий на S3 одновременно работали ETL на Spark, дашборды на Trino и блокноты Python с DuckDB без дублирования терабайтов. Какая архитектура закрывает эту задачу?',
        options: [
          'Открытый Lakehouse: файлы Parquet на S3 под управлением табличного формата Apache Iceberg (или Delta Lake) с общим каталогом метаданных',
          'Ночная выгрузка CSV-файлов по электронной почте каждому аналитику',
          'Перенос всех терабайтов событий в оперативную память Redis',
          'Хранение копий таблицы в трёх разных проприетарных DWH одновременно'
        ],
        answer: 0,
        explanation: 'Открытый табличный формат отделяет хранение и транзакционный контракт от конкретного вычислительного движка, избавляя от дорогого копирования данных.'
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
