window.ITH_LESSONS['19-birth-of-caching-memcached-and-redis'] = {
  lead: 'Летом 2003 года создатель LiveJournal Брэд Фицпатрик заметил странный перекос: кластер MySQL задыхался от повторных запросов, а на десятках веб-серверов рядом пустовали гигабайты оперативной памяти. Так из инженерного трюка вырос целый класс систем — распределённые кэш-хранилища.',
  html: `
    <section class="lesson-section">
      <h2 id="lj-wall">Стена 2003 года: как LiveJournal упёрся в MySQL</h2>
      <p>В 2003 году блог-платформа <strong>LiveJournal</strong> росла взрывными темпами: миллионы пользователей ежедневно читали ленты друзей, профили и комментарии. Вся динамика жила на связке Perl + Apache и кластере MySQL. Нагрузка была предельно асимметричной: на одну запись нового поста приходились сотни и тысячи чтений одних и тех же данных — имени автора, его аватарки, списка друзей, текста популярного поста.</p>
      <p>Механические диски серверов БД (тогда ещё не было NVMe SSD) упирались в ~150–300 случайных операций чтения в секунду. Даже когда горячие страницы помещались в память MySQL, серверу всё равно приходилось разбирать SQL, строить план, брать блокировки и гонять результаты по сети. Когда популярная запись попадала на главную, кластер MySQL падал.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Три тупиковых попытки до появления Memcached</div>
        <p><strong>1. Кэш внутри самой БД (MySQL Query Cache) и read-реплики.</strong> Встроенный Query Cache в MySQL 2000-х висел на одном глобальном мьютексе и мгновенно сбрасывал все кэшированные запросы к таблице при любом одиночном <code>UPDATE</code> (позже его вообще удалили из MySQL 8.0). А добавление десятков read-реплик обходилось слишком дорого: каждая реплика требовала полных дисков под всю базу и сама начинала отставать от мастера.</p>
        <p><strong>2. Локальный кэш в памяти каждого веб-сервера.</strong> Казалось логичным: пусть каждый сервер Apache держит свой словарь горячих профилей в RAM. Но у LiveJournal было 20 веб-серверов. Если каждый хранит свою копию популярных блогов, память расходуется в 20 раз хуже (вместо общего пула на 40 ГБ получается 20 дублей по 2 ГБ). Хуже того, как только пользователь менял профиль, запрос улетал на сервер №4 — он обновлял свой локальный кэш, а остальные 19 серверов продолжали отдавать старую версию.</p>
        <p><strong>3. Один выделенный сервер кэша.</strong> Одной машине в 2003 году не хватало ни памяти (2–4 ГБ), ни сетевой карты, чтобы обслужить весь сайт, а её перезагрузка мгновенно клала базу.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="memcached-breakthrough">Прорыв Брэда Фицпатрика: Memcached (2003)</h2>
      <p>23-летний <strong>Брэд Фицпатрик</strong> посмотрел на свой парк серверов в дата-центре и увидел простую вещь: на серверах баз данных не хватает памяти, а на веб-серверах (где узким местом был CPU) простаивают гигабайты свободной RAM. Нужна была программа, которая склеит свободную память 20 разных машин в <strong>единую гигантскую хэш-таблицу по сети</strong>.</p>
      <p>Летом 2003 года Фицпатрик написал <strong>Memcached</strong> (на C, поверх неблокирующей библиотеки <code>libevent</code> — прямое наследие урока C10K). Его успех обеспечили три предельно прагматичных решения:</p>
      <ol>
        <li><strong>Глупые серверы, умный клиент (shared-nothing).</strong> Узлы Memcached вообще не знают о существовании друг друга. Между ними нет репликации, кластерного протокола и пересылки данных. Клиентская библиотека сама берёт ключ (например, <code>user:4821</code>), считает хэш и идёт по TCP напрямую на нужный узел. Задержка — меньше миллисекунды, масштабирование линейное.</li>
        <li><strong>Консистентное хеширование (Consistent Hashing).</strong> Сначала клиент выбирал сервер формулой <code>hash(key) % N</code>. Но если один из 10 узлов падал (<code>N</code> менялось с 10 на 9), формула меняла остаток от деления почти для <strong>90% всех ключей</strong>! Кэш мгновенно «холодел», и лавина промахов добивала MySQL. Когда перешли на консистентное хеширование (кольцо ключей, подробнее в Уроке 20), падение 1 узла из 10 сбрасывало ровно <code>1/10</code> (10%) ключей — остальные 90% оставались на месте.</li>
        <li><strong>Slab Allocator вместо <code>malloc/free</code>.</strong> Долгоживущий C-демон, который каждую секунду кладёт и вытесняет миллионы строк разной длины, за пару дней превращал кучу памяти в решето (фрагментация). Memcached заранее нарезал память на страницы по 1 МБ, а каждую страницу — на одинаковые слоты (<em>slab classes</em>: 96 Б, 120 Б, 152 Б… с шагом ×1.25). Новое значение ложится в ближайший подходящий класс, а при нехватке места за <code>O(1)</code> вытесняется самый старый элемент своего класса (LRU). Фрагментация исчезла.</li>
      </ol>

      <div class="widget-card" id="ljCacheSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор LiveJournal: зачем объединять RAM в общий кэш</div>
            <div class="widget-subtitle">Сравните жизнь без кэша, локальный кэш на веб-серверах и распределённый Memcached</div>
          </div>
          <span class="badge badge-emerald" id="ljDbStatusBadge">MySQL в норме</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn" data-strat="none">Без кэша (только MySQL)</button>
            <button type="button" class="tab-btn" data-strat="local">Локальный кэш на каждом узле</button>
            <button type="button" class="tab-btn active" data-strat="memcached">Memcached (общий пул RAM)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="ljNodes">Веб-серверов в пуле (по 2 ГБ RAM под кэш)</label>
                <span class="calc-field-val" id="ljNodesVal">16 серверов</span>
              </div>
              <input type="range" id="ljNodes" min="2" max="40" step="2" value="16" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="ljRps">Входящий трафик чтений (RPS)</label>
                <span class="calc-field-val" id="ljRpsVal">20 000 RPS</span>
              </div>
              <input type="range" id="ljRps" min="2000" max="60000" step="2000" value="20000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="ljHotset">Размер горячего набора данных (ГБ)</label>
                <span class="calc-field-val" id="ljHotsetVal">24 ГБ</span>
              </div>
              <input type="range" id="ljHotset" min="4" max="60" step="2" value="24" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="ljHashMode">Шардинг при падении 1 узла</label>
                <span class="calc-field-val" id="ljHashModeVal">Consistent Hashing</span>
              </div>
              <input type="range" id="ljHashMode" min="0" max="1" step="1" value="1" />
            </div>
          </div>

          <div class="calc-metrics" id="ljMetrics"></div>
          <div class="calc-verdict" id="ljVerdict"></div>
        </div>
      </div>

      <div class="callout callout-note">
        <div class="callout-title">Урок масштаба от Facebook (NSDI 2013)</div>
        <p>В 2013 году инженеры Facebook опубликовали статью <em>«Scaling Memcache at Facebook»</em>: к тому моменту их кластер обслуживал <strong>миллиарды запросов в секунду</strong> и триллионы объектов, работая по схеме <em>look-aside cache</em> (приложение сначала читает Memcache; при промахе идёт в MySQL и кладёт ответ обратно). На таком масштабе всплыла тонкая гонка: два сервера одновременно промахивались мимо ключа, шли в БД и возвращали устаревшую версию. Чтобы погасить шторм и гонки, Facebook дописал поверх Memcached механизм <strong>Leases</strong> — одноразовые 64-битные жетоны на право записать значение в кэш.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="redis-birth">Второй прорыв (2009): почему Redis родился не как «ещё один кэш»</h2>
      <p>Memcached спас базы от повторных чтений, но хранил исключительно <strong>«слепые байты»</strong>: <code>key → blob</code>. Он ничего не знал о том, что лежит внутри значения. Стоило задаче чуть усложниться — и начиналась боль.</p>
      <p>В 2009 году итальянец <strong>Сальваторе Санфилиппо (antirez)</strong> разрабатывал сервис веб-аналитики реального времени LLOOGG. Ему нужно было для каждого сайта хранить список из последних 1000 посещений и мгновенно дописывать туда новые события. MySQL захлёбывался в случайных записях на диск. А с Memcached выходила нелепица: чтобы добавить 1 визит в список из 1000 элементов, нужно выкачать по сети весь сериализованный массив, распарсить его, дописать элемент, обрезать хвост, сериализовать и залить обратно — попутно рискуя затереть чужое параллельное добавление!</p>
      <p>Санфилиппо решил перенести <strong>операции со структурами данных прямо внутрь сервера памяти</strong>. Так появился <strong>Redis (Remote Dictionary Server)</strong>:</p>
      <ul>
        <li><strong>Богатые структуры в RAM.</strong> Строки и атомарные счётчики (<code>INCR</code> — идеальный rate limiter), списки (<code>LPUSH / LTRIM</code> — готовая лента последних N событий за <code>O(1)</code>), хэши (обновление одного поля профиля без пересылки всей записи), множества (<code>SINTER</code> — общие друзья), отсортированные множества (<code>ZSET</code> на базе skip list — игровые рейтинги и отложенные очереди за <code>O(log N)</code>), плюс <code>Pub/Sub</code>, <code>HyperLogLog</code> и <code>Streams</code>.</li>
        <li><strong>Опциональная персистентность.</strong> Memcached при перезагрузке полностью пуст. Redis умеет сохранять снимки на диск (<strong>RDB</strong> — через <code>fork()</code> и механизм Copy-on-Write ядра ОС) и дописывать журнал команд (<strong>AOF</strong> — Append-Only File), превращаясь из чистого кэша в быструю in-memory базу для сессий, корзин и очередей.</li>
      </ul>

      <h3>Парадокс однопоточности: почему 1 поток Redis быстрее 16 потоков с блокировками</h3>
      <p>Новичков часто удивляет, что ядро исполнения команд Redis — <strong>однопоточное</strong> (event loop на <code>epoll/kqueue</code>). Почему же один поток выжимает 100 000–300 000 операций в секунду и обгоняет многие многопоточные движки?</p>
      <p>Ответ лежит в физике памяти (Урок 2). Положить элемент в хэш-таблицу или skip list в RAM занимает около <strong>100–300 наносекунд</strong>. Если пустить туда 16 потоков, придётся защищать структуры мьютексами или сложными lock-free алгоритмами: переключение потоков, ожидание блокировок (<em>lock contention</em>) и когерентность кэшей L1/L2 между ядрами сжигают больше времени, чем сама операция! Главным тормозом Redis обычно оказывается сеть и объём памяти, а не CPU. При этом однопоточность даёт бесплатный бонус: <strong>любая команда и Lua-скрипт выполняются атомарно</strong> без гонок. Лишь в Redis 6 (2020) вынесли в отдельные потоки чтение и парсинг сетевых сокетов, оставив само исполнение команд в одном потоке.</p>

      <div class="widget-card" id="redisVsMemWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Memcached против Redis: разбор 4 реальных задач бэкенда</div>
            <div class="widget-subtitle">Переключайте сценарии, чтобы увидеть разницу в трафике, командах и рисках гонок данных</div>
          </div>
          <span class="badge badge-cobalt">Blob vs Data Structures</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-task="feed">Лента (1000 событий)</button>
            <button type="button" class="tab-btn" data-task="leaderboard">Рейтинг (Leaderboard)</button>
            <button type="button" class="tab-btn" data-task="ratelimit">Rate Limiter (запросов/мин)</button>
            <button type="button" class="tab-btn" data-task="html">Кэш HTML / JSON (многопоток)</button>
          </div>
          <div class="inspector-grid" id="redisCompareGrid" style="margin-top: 0;"></div>
          <div class="calc-verdict" id="redisCompareVerdict" style="margin-top: 14px;"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cache-failures">Побочный эффект: четыре классические аварии систем с кэшем</h2>
      <p>Кэш снял нагрузку с баз данных в десятки раз, но принёс в бэкенд новый класс отказов. Когда 98% трафика держится на Redis или Memcached, база данных уже физически не способна выдержать 100% трафика без него. Любая ошибка в логике кэширования превращается в мгновенную аварию. Кликните по каждому типу сбоя ниже.</p>

      <div class="widget-card" id="cacheFailureWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Атлас аварий кэширования: от Thundering Herd до Hot Key</div>
            <div class="widget-subtitle">Выберите сценарий отказа, чтобы разобрать механику падения и проверенные способы защиты</div>
          </div>
          <span class="badge badge-rose">Прод-инциденты</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-fail="stampede">Cache Stampede (Thundering Herd)</button>
            <button type="button" class="tab-btn" data-fail="hotkey">Hot Key</button>
            <button type="button" class="tab-btn" data-fail="penetration">Cache Penetration</button>
            <button type="button" class="tab-btn" data-fail="invalidation">Гонка инвалидации</button>
          </div>
          <div class="diagram-inspector" id="cacheFailInspector" style="margin-top: 0;"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как уложилась история рождения кэш-хранилищ и механика Memcached/Redis.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 19</div>
            <div class="widget-subtitle">6 вопросов про LiveJournal, Memcached, Redis и аварии кэша</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к следующему уроку</h2>
      <p>Memcached и Redis научились отвечать за полмиллисекунды внутри дата-центра. Но если дата-центр стоит во Франкфурте, а пользователь открывает сайт из Токио или Сан-Паулу, никакой Redis не ускорит фотоны в оптоволокне: только один сетевой круговой проход (RTT) съедает 200–250 миллисекунд, а видеопоток забивает трансокеанские каналы.</p>
      <p>Чтобы победить скорость света, кэш пришлось вынести <em>из дата-центра наружу — прямо внутрь сетей интернет-провайдеров</em>. В <strong>Уроке 20</strong> разберём, как в MIT придумали консистентное хеширование и построили первый CDN (Akamai).</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и спроектируйте защиту от аварии: <em>на главной странице вашего маркетплейса висит баннер «Товар дня», ключ в Redis живёт ровно 60 секунд, его запрашивают 15 000 раз в секунду. Что случится ровно на 61-й секунде при обычном Cache-Aside, и какие два приёма вы скомбинируете, чтобы база PostgreSQL даже не заметила обновления ключа?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>Brad Fitzpatrick — «Distributed Caching with Memcached» (Linux Journal, 2004)</strong> — авторский рассказ о том, как и зачем Memcached появился в LiveJournal.</li>
        <li><strong>Rajesh Nishtala et al. — «Scaling Memcache at Facebook» (USENIX NSDI, 2013)</strong> — разбор эксплуатации кэша на миллиардах RPS, механизма Leases и региональных пулов.</li>
        <li><strong>Salvatore Sanfilippo — «Redis Design &amp; Internals» (заметки автора, 2009–2015)</strong> — почему структуры данных в памяти, однопоточность и RDB/AOF сделали Redis таким популярным.</li>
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

    /* 1. LiveJournal Caching Strategy Simulator */
    const ljWidget = rootEl.querySelector('#ljCacheSimWidget');
    if (ljWidget) {
      let strat = 'memcached';
      const stratBtns = ljWidget.querySelectorAll('[data-strat]');
      const nodesEl = ljWidget.querySelector('#ljNodes');
      const rpsEl = ljWidget.querySelector('#ljRps');
      const hotEl = ljWidget.querySelector('#ljHotset');
      const hashEl = ljWidget.querySelector('#ljHashMode');

      const nodesVal = ljWidget.querySelector('#ljNodesVal');
      const rpsVal = ljWidget.querySelector('#ljRpsVal');
      const hotVal = ljWidget.querySelector('#ljHotsetVal');
      const hashVal = ljWidget.querySelector('#ljHashModeVal');
      const statusBadge = ljWidget.querySelector('#ljDbStatusBadge');
      const metricsEl = ljWidget.querySelector('#ljMetrics');
      const verdictEl = ljWidget.querySelector('#ljVerdict');

      function renderLj() {
        const nodes = Number(nodesEl.value);
        const rps = Number(rpsEl.value);
        const hotGb = Number(hotEl.value);
        const consistent = Number(hashEl.value) === 1;

        nodesVal.textContent = `${nodes} ${pluralRu(nodes, 'сервер', 'сервера', 'серверов')}`;
        rpsVal.textContent = `${rps.toLocaleString('ru-RU')} RPS`;
        hotVal.textContent = `${hotGb} ГБ`;
        hashVal.textContent = consistent ? 'Consistent Hashing' : 'Простой hash(key) % N';

        const ramPerNodeGb = 2;
        let effectiveCacheGb = 0;
        let hitRate = 0;
        let failRemapPct = 0;

        if (strat === 'none') {
          effectiveCacheGb = 0;
          hitRate = 0;
          failRemapPct = 0;
        } else if (strat === 'local') {
          // Each node caches its own duplicated 2 GB slice
          effectiveCacheGb = ramPerNodeGb;
          // Zipf-like hit rate curve: saturates slowly when cache << hotset
          const ratio = Math.min(1, effectiveCacheGb / hotGb);
          hitRate = Math.min(0.95, 0.28 + 0.67 * Math.pow(ratio, 0.55));
          failRemapPct = 0;
        } else {
          // Memcached pools all N * 2 GB into one shared space
          effectiveCacheGb = nodes * ramPerNodeGb;
          const ratio = Math.min(1, effectiveCacheGb / hotGb);
          hitRate = Math.min(0.985, 0.35 + 0.635 * Math.pow(ratio, 0.45));
          failRemapPct = consistent ? (100 / nodes) : ((nodes - 1) / nodes) * 100;
        }

        const dbRps = Math.round(rps * (1 - hitRate));
        const dbCapacity = 3000;
        const dbAlive = dbRps <= dbCapacity;

        if (dbRps <= dbCapacity * 0.7) {
          statusBadge.textContent = 'MySQL в комфорте';
          statusBadge.className = 'badge badge-emerald';
        } else if (dbAlive) {
          statusBadge.textContent = 'MySQL на пределе';
          statusBadge.className = 'badge badge-accent';
        } else {
          statusBadge.textContent = 'MySQL упал (перегрузка)';
          statusBadge.className = 'badge badge-rose';
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Уникальная ёмкость кэша</div>
            <div class="metric-value">${effectiveCacheGb} ГБ</div>
            <div class="metric-hint">горячих данных: ${hotGb} ГБ</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Cache Hit Rate</div>
            <div class="metric-value" style="color: ${hitRate >= 0.9 ? 'var(--emerald)' : 'var(--accent)'};">${(hitRate * 100).toFixed(1)}%</div>
            <div class="metric-hint">${strat === 'memcached' ? `потери при сбое 1 узла: ${failRemapPct.toFixed(1)}%` : strat === 'local' ? `дублирование ×${nodes}` : 'кэша нет'}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Долетает до MySQL</div>
            <div class="metric-value" style="color: ${dbAlive ? 'var(--emerald)' : 'var(--rose)'};">${dbRps.toLocaleString('ru-RU')} RPS</div>
            <div class="metric-hint">потолок БД: ~${dbCapacity.toLocaleString('ru-RU')} RPS</div>
          </div>
        `;

        if (strat === 'none') {
          verdictEl.innerHTML = `<strong>Без кэша:</strong> все ${rps.toLocaleString('ru-RU')} RPS бьют напрямую в MySQL. При потолке БД в ~3 000 RPS сайт ложится. Наращивать веб-серверы бесполезно — это только быстрее добьёт базу.`;
        } else if (strat === 'local') {
          const rest = nodes - 1;
          verdictEl.innerHTML = `<strong>Ловушка локального кэша:</strong> у парка есть ${nodes * ramPerNodeGb} ГБ RAM, но каждый из ${nodes} серверов хранит дубль одних и тех же 2 ГБ! Эффективный кэш всего 2 ГБ против ${hotGb} ГБ горячих данных, Hit Rate падает до ${(hitRate * 100).toFixed(1)}%, а до БД долетает ${dbRps.toLocaleString('ru-RU')} RPS. Плюс при правке записи ${rest} ${pluralRu(rest, 'оставшийся сервер отдаёт', 'оставшихся сервера отдают', 'оставшихся серверов отдают')} протухшие данные.`;
        } else {
          const remapNote = consistent
            ? `С <strong>Consistent Hashing</strong> падение 1 из ${nodes} серверов сбрасывает всего <strong>${failRemapPct.toFixed(1)}%</strong> ключей — MySQL переживает это спокойно.`
            : `Внимание: с наивным <code>hash(key) % N</code> падение 1 из ${nodes} серверов перетасует <strong>${failRemapPct.toFixed(1)}%</strong> всех ключей! В секунду аварии на MySQL обрушится лавина промахов. Переключите ползунок на Consistent Hashing.`;
          verdictEl.innerHTML = `<strong>Общий пул Memcached (${effectiveCacheGb} ГБ):</strong> дублирования нет, Hit Rate взлетает до <strong>${(hitRate * 100).toFixed(1)}%</strong>, а на MySQL остаётся всего <strong>${dbRps.toLocaleString('ru-RU')} RPS</strong>. ${remapNote}`;
        }
      }

      stratBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          strat = btn.dataset.strat;
          stratBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderLj();
        });
      });
      [nodesEl, rpsEl, hotEl, hashEl].forEach((el) => el.addEventListener('input', renderLj));
      renderLj();
    }

    /* 2. Memcached vs Redis Task Comparator */
    const cmpWidget = rootEl.querySelector('#redisVsMemWidget');
    if (cmpWidget) {
      const btns = cmpWidget.querySelectorAll('[data-task]');
      const gridEl = cmpWidget.querySelector('#redisCompareGrid');
      const verdictEl = cmpWidget.querySelector('#redisCompareVerdict');

      const tasks = {
        feed: {
          mem: 'Нужно вытащить по сети весь сериализованный массив из 1000 постов (~200 КБ), распарсить, добавить 1 элемент, обрезать до 1000 и записать обратно. При двух параллельных постах без CAS второй затрёт первый.',
          redis: 'Две атомарные команды за 1 RTT (pipeline): <code>LPUSH feed:42 "post:991"</code> и <code>LTRIM feed:42 0 999</code>. По сети улетает ~40 байт вместо 200 КБ, гонок нет.',
          verdict: 'Именно из такой задачи (LLOOGG) и вырос Redis: переносить логику списков ближе к памяти на порядки дешевле, чем гонять мегабайтные блобы.'
        },
        leaderboard: {
          mem: 'Хранить миллион игроков с очками и вычислять «топ-10 + место текущего игрока» в Memcached невозможно без пересборки всего рейтинга в приложении или SQL-запроса ORDER BY по БД.',
          redis: 'Sorted Set (<code>ZADD board 1540 "user:7"</code>, <code>ZREVRANGE board 0 9</code>, <code>ZREVRANK</code>). Внутри skip list + хэш-таблица: и обновление очков, и поиск ранга игрока за <code>O(log N)</code>.',
          verdict: 'Отсортированные множества (ZSET) стали визитной карточкой Redis — на них строят рейтинги, планировщики отложенных задач и скользящие окна.'
        },
        ratelimit: {
          mem: 'У Memcached есть атомарный <code>INCR</code>, но нет сложных атомарных правил вроде «инкрементируй и поставь TTL только при первом вызове» или скользящего окна (sliding window).',
          redis: 'Обычный <code>INCR + EXPIRE</code> (или короткий атомарный Lua-скрипт / алгоритм token bucket в одной транзакции) гарантирует точный подсчёт даже при 50 000 RPS с десятков серверов.',
          verdict: 'Атомарность однопоточного цикла и встроенные Lua-скрипты позволяют делать строгие распределённые лимитеры без отдельных мьютексов.'
        },
        html: {
          mem: 'Идеальный сценарий для Memcached: простой <code>GET/SET</code> готовых фрагментов HTML или сериализованных JSON. У Memcached многопоточная сетевая обработка и минимум накладных расходов на метаданные (slab allocator).',
          redis: 'Справится не хуже, но на чистом кэше простых ключей без структур данных и персистентности не даёт заметного преимущества, а один узел ограничен одним потоком исполнения команд.',
          verdict: 'Memcached не умер: в задачах чистого эфемерного key-value кэша большого объёма (как у Facebook/Meta) его многопоточная простота и slab-память до сих пор отлично работают.'
        }
      };

      function renderTask(key) {
        const t = tasks[key];
        gridEl.innerHTML = `
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Как решается в Memcached</div>
            <div>${t.mem}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Как решается в Redis</div>
            <div>${t.redis}</div>
          </div>
        `;
        verdictEl.innerHTML = `<strong>Инженерный вывод:</strong> ${t.verdict}`;
      }

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          btns.forEach((b) => b.classList.toggle('active', b === btn));
          renderTask(btn.dataset.task);
        });
      });
      renderTask('feed');
    }

    /* 3. Cache Failure Atlas */
    const failWidget = rootEl.querySelector('#cacheFailureWidget');
    if (failWidget) {
      const btns = failWidget.querySelectorAll('[data-fail]');
      const inspector = failWidget.querySelector('#cacheFailInspector');

      const failures = {
        stampede: {
          title: 'Cache Stampede / Thundering Herd («лавина промахов»)',
          badge: 'Истекает популярный TTL',
          symptom: 'Ровно в 12:00:00 истекает TTL ключа главной страницы (10 000 RPS). В ближайшие 100 мс все 1000 воркеров одновременно получают CACHE MISS и бьют одинаковым тяжёлым запросом в PostgreSQL. База захлёбывается, ответы растут с 100 мс до 10 с, и в шторм втягиваются уже 100 000 запросов.',
          fix: '1) Singleflight / распределённый мьютекс: в БД идёт ровно 1 воркер, остальные ждут его результата или читают слегка устаревшую версию (stale-while-revalidate). 2) Вероятностное досрочное обновление (XFetch) + случайный разброс TTL (jitter), чтобы тысячи ключей не протухали в одну секунду.'
        },
        hotkey: {
          title: 'Hot Key («горячий ключ»)',
          badge: 'Перекос на 1 из 50 шардов',
          symptom: 'У вас кластер Redis из 50 шардов, способный держать 5 млн RPS. Но звезда шоу-бизнеса публикует пост, и 400 000 RPS летят в один конкретный ключ <code>post:999</code>. По консистентному хешу он живёт на одном-единственном шарде №17 — этот шард упирается в 100% одного ядра CPU и сетевую карту, роняя таймаутами всё, что на нём лежит.',
          fix: '1) Локальный L1-кэш в памяти приложения на 1–5 секунд для суперпопулярных ключей (режет нагрузку на шард в 100×). 2) Чтение с read-реплик или репликация горячего ключа под суффиксами <code>post:999#1..#10</code> со случайным выбором суффикса на чтении.'
        },
        penetration: {
          title: 'Cache Penetration («пробитие кэша»)',
          badge: 'Запросы к несуществующим ID',
          symptom: 'Бот или баг на фронте шлёт 30 000 RPS вида <code>GET /user/-1</code> или случайные несуществующие UUID. В кэше этих ключей нет — каждый запрос уходит в БД, получает пустой ответ, ничего не кладёт в кэш, и следующий такой же запрос снова бьёт в БД.',
          fix: '1) Negative caching: кэшировать сам факт отсутствия (<code>NULL</code> / маркер «not_found») с коротким TTL (30–60 секунд). 2) Фильтр Блума (Bloom Filter) перед кэшем: компактная битовая структура мгновенно отсекает заведомо несуществующие ID без похода в БД.'
        },
        invalidation: {
          title: 'Гонка инвалидации Cache-Aside',
          badge: 'Вечно протухшее значение',
          symptom: 'Запрос чтения R промахнулся мимо кэша и прочитал из БД старую цену 100 ₽, но на секунду притормозил (GC-пауза). Тем временем запрос записи W обновил цену в БД на 150 ₽ и удалил ключ из кэша. Проснувшийся R записывает в кэш свои старые 100 ₽ — теперь кэш и БД расходятся до конца TTL.',
          fix: '1) Механизм версий / Leases (как в Facebook Memcache): кэш отвергает запись с устаревшим номером версии. 2) Короткий разумный TTL как страховка + обновление кэша асинхронно из потока изменений БД (CDC — Debezium / WAL) вместо ручных удалений из десятка мест кода.'
        }
      };

      function renderFail(key) {
        const f = failures[key];
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${f.title}</div>
            <span class="badge badge-rose">${f.badge}</span>
          </div>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Как ломается продакшен</div>
              <div>${f.symptom}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Как инженеры это чинят</div>
              <div>${f.fix}</div>
            </div>
          </div>
        `;
      }

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          btns.forEach((b) => b.classList.toggle('active', b === btn));
          renderFail(btn.dataset.fail);
        });
      });
      renderFail('stampede');
    }

    /* 4. Quiz (answers: [1, 0, 3, 2, 0, 3]) */
    const quizData = [
      {
        q: '1. Почему в 2003 году в LiveJournal не сработала идея просто кэшировать профили и посты локально в RAM каждого из 20 веб-серверов?',
        options: [
          'Потому что язык Perl не поддерживал хэш-таблицы в оперативной памяти',
          'Потому что все 20 серверов дублировали одни и те же горячие данные (вместо 40 ГБ уникального кэша выходило 2 ГБ), а при обновлении записи 19 серверов продолжали отдавать старую версию',
          'Потому что операционная система Linux запрещала веб-серверам занимать больше 64 МБ RAM',
          'Потому что чтение из локальной RAM было медленнее, чем запрос в MySQL по сети'
        ],
        answer: 1,
        explanation: 'Распределённый Memcached объединил свободную RAM всех машин в единое адресное пространство без дублирования и с единой точкой инвалидации каждого ключа.'
      },
      {
        q: '2. Зачем в клиентских библиотеках Memcached заменили простое распределение hash(key) % N на консистентное хеширование (Consistent Hashing)?',
        options: [
          'Чтобы при падении или добавлении 1 из N серверов кэша перераспределялась лишь ~1/N доля ключей, а не почти 90% всего кэша сразу',
          'Чтобы шифровать значения ключей алгоритмом RSA перед отправкой по сети',
          'Чтобы серверы Memcached могли автоматически синхронизировать данные между собой',
          'Чтобы обойти лимит на длину имени ключа в 250 байт'
        ],
        answer: 0,
        explanation: 'При формуле % N изменение N с 10 на 9 меняет целевой сервер почти для всех ключей, вызывая тотальный промах и обвал БД. Кольцо хешей ограничивает удар долей 1/N.'
      },
      {
        q: '3. Какую системную проблему решил Slab Allocator внутри Memcached?',
        options: [
          'Ускорил сортировку записей по дате создания',
          'Обеспечил запись кэша на жёсткий диск при отключении питания',
          'Убрал необходимость в протоколе TCP',
          'Предотвратил фрагментацию памяти при миллионах записей и удалений объектов разного размера, разрезав RAM на классы фиксированных слотов'
        ],
        answer: 3,
        explanation: 'Обычный malloc/free за дни высокой нагрузки фрагментировал кучу C-процесса; классы фиксированных размеров (slab classes) позволяют выделять и вытеснять слоты за O(1) без фрагментации.'
      },
      {
        q: '4. Какое ограничение Memcached подтолкнуло Сальваторе Санфилиппо к созданию Redis в 2009 году?',
        options: [
          'Memcached работал только на Windows Server',
          'Memcached не поддерживал работу по сети TCP/IP',
          'Memcached хранил только неструктурированные массивы байтов (blob), поэтому для добавления 1 элемента в список нужно было скачивать, парсить и перезаписывать весь объект целиком',
          'Memcached не умел хранить строки длиннее 16 байт'
        ],
        answer: 2,
        explanation: 'Перенос структур данных (списков, множеств, хэшей, ZSET) прямо внутрь сервера памяти убрал лишний сетевой трафик и гонки перезаписи.'
      },
      {
        q: '5. Почему однопоточный цикл исполнения команд в Redis способен выдавать сотни тысяч операций в секунду?',
        options: [
          'Операции в RAM занимают сотни наносекунд; отсутствие мьютексов, переключений контекста и борьбы за кэши CPU между потоками часто делает один поток быстрее многопоточного движка с блокировками',
          'Потому что Redis на самом деле компилируется прямо в микрокод сетевой карты',
          'Потому что Redis пропускает 9 из 10 входящих запросов ради скорости',
          'Потому что современные процессоры умеют ускорять однопоточные программы в 100 раз за счёт одного ядра'
        ],
        answer: 0,
        explanation: 'При субмикросекундных операциях в памяти накладные расходы синхронизации потоков (lock contention) часто дороже самой работы, а узким местом быстрее становится сеть.'
      },
      {
        q: '6. Как называется авария, при которой ровно в момент истечения TTL популярного ключа тысячи параллельных запросов одновременно промахиваются мимо кэша и кладут базу данных?',
        options: [
          'Write Skew',
          'Split-Brain',
          'Memory Leak',
          'Cache Stampede (или Thundering Herd)'
        ],
        answer: 3,
        explanation: 'Лавина одновременных промахов (Cache Stampede / Thundering Herd) лечится singleflight-блокировкой (в БД идёт только один запрос), jitter-разбросом TTL и досрочным обновлением.'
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
