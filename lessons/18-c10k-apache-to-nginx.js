window.ITH_LESSONS['18-c10k-apache-to-nginx'] = {
  lead: 'В 1999 году сервер за тысячу долларов уже имел гигабитную сетевую карту и два гигабайта памяти, но веб-сервер Apache падал, как только к нему подключались несколько тысяч человек. Чтобы пробить потолок, пришлось переписать модель ввода-вывода и в ядре Linux, и в самом вебе.',
  html: `
    <section class="lesson-section">
      <h2 id="c10k-wall">Стена 1999 года: почему железо справлялось, а Apache падал</h2>
      <p>В 1999 году инженер <strong>Дэн Кегель</strong> опубликовал заметку <em>«The C10K Problem»</em>. Его вопрос был предельно практическим: обычный сервер за $1000 уже оснащён процессором 1 ГГц, 2 ГБ RAM и сетевой картой на 1 Гбит/с — на бумаге он способен обслуживать 10 000 одновременных клиентов (отсюда сокращение <strong>C10K</strong>). Почему же реальные сайты захлёбывались уже на 500–2000 подключений?</p>
      <p>Главным веб-сервером интернета тогда был <strong>Apache HTTP Server</strong> в режиме <code>prefork</code>. Его устройство было прямым и понятным: на каждое входящее TCP-соединение выделяется отдельный процесс ОС (или поток в режиме <code>worker</code>). Внутри каждого процесса Apache часто сидел ещё и интерпретатор <code>mod_php</code> или <code>mod_perl</code>. Один такой воркер занимал <strong>15–30 МБ оперативной памяти</strong>.</p>
      <p>Пока клиент сидел в локальной сети, схема терпела: браузер быстро забирал страницу за 10 миллисекунд и освобождал процесс. Но в реальном интернете 2000-х всё ломал <strong>эффект медленного клиента</strong>:</p>
      <ul>
        <li><strong>Модемы 56 Кбит/с, ранний мобильный GPRS и HTTP Keep-Alive.</strong> PHP-скрипт генерировал HTML размером 60 КБ за 15 миллисекунд, но клиент по модему выкачивал эти 60 КБ целых <strong>10 секунд</strong>. Всё это время тяжёлый 25-мегабайтный процесс Apache с открытым соединением к MySQL просто ждал, пока буфер TCP освободится.</li>
        <li><strong>Цена переключения контекста.</strong> Даже если заменить процессы на потоки (стек по 1–8 МБ), когда ядро ОС пытается крутить 10 000 потоков на 4 ядрах CPU, планировщик сжигает процессор на сохранении регистров и постоянном сбросе кэшей L1/L2 и TLB.</li>
        <li><strong>Атака Slowloris (2009)</strong> позже довела эту слабость до абсурда: злоумышленник с одного ноутбука открывал 500 соединений к Apache и присылал по одному заголовку HTTP раз в 10 секунд. Все воркеры сервера оказывались заняты, и сайт полностью ложился почти без трафика.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки 1999–2003 годов</div>
        <p><strong>Попытка 1: подкрутить <code>MaxClients</code> вверх.</strong> Как только Apache плодил 1000 процессов по 20 МБ на машине с 4 ГБ RAM, сервер уходил в дисковый swap и замирал в <em>thrashing</em> (ядро только и делало, что гоняло страницы памяти на диск и обратно).</p>
        <p><strong>Попытка 2: переписать сервер на один цикл через <code>select()</code> или <code>poll()</code>.</strong> Старые POSIX-вызовы позволяли следить за множеством сокетов из одного потока, но оба имели фатальную алгоритмическую цену. У <code>select()</code> был жёсткий лимит в <strong>1024 дескриптора</strong> (<code>FD_SETSIZE</code>) и сложность <code>O(N)</code> на каждый вызов: программа каждый раз копировала всю битовую маску сокетов в ядро, а ядро сканировало все N сокетов целиком, даже если байты пришли всего на один. Вызов <code>poll()</code> снял лимит 1024, но остался таким же <code>O(N)</code> сканером: на 10 000 сокетах процессор тратил 90% времени на перебор «спящих» соединений.</p>
      </div>

      <div class="widget-card" id="c10kCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор C10K: Apache против Nginx на сервере с 16 ГБ RAM</div>
            <div class="widget-subtitle">Смоделируйте наплыв медленных клиентов и сравните расход памяти и нужных воркеров приложения</div>
          </div>
          <span class="badge badge-rose" id="c10kStatusBadge">Apache в OOM</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="c10kConns">Одновременных соединений</label>
                <span class="calc-field-val" id="c10kConnsVal">10 000</span>
              </div>
              <input type="range" id="c10kConns" min="1000" max="100000" step="1000" value="10000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="c10kSlow">Доля медленных / Keep-Alive клиентов (%)</label>
                <span class="calc-field-val" id="c10kSlowVal">80%</span>
              </div>
              <input type="range" id="c10kSlow" min="10" max="95" step="5" value="80" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="c10kWorkerMb">Память 1 воркера приложения (PHP/Python/Ruby)</label>
                <span class="calc-field-val" id="c10kWorkerMbVal">20 МБ</span>
              </div>
              <input type="range" id="c10kWorkerMb" min="8" max="48" step="2" value="20" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="c10kCores">Ядер CPU на сервере</label>
                <span class="calc-field-val" id="c10kCoresVal">8 ядер</span>
              </div>
              <input type="range" id="c10kCores" min="2" max="32" step="2" value="8" />
            </div>
          </div>

          <div class="calc-metrics" id="c10kMetrics"></div>
          <div class="calc-verdict" id="c10kVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="epoll-and-nginx">Прорыв: epoll/kqueue в ядре и рождение Nginx (2004)</h2>
      <p>Чтобы пробить стену C10K, понадобились два совпавших по времени изобретения: новое API внутри ядра ОС и веб-сервер, спроектированный с нуля вокруг этого API.</p>
      <h3>1. События вместо опроса: kqueue (2000) и epoll (2002)</h3>
      <p>В 2000 году Джонатан Лемон добавил во FreeBSD механизм <code>kqueue</code>, а в 2002-м Давиде Либенци внедрил в ядро Linux 2.5.44 / 2.6 системный вызов <code>epoll</code>. Они перевернули схему взаимодействия программы с ядром:</p>
      <ul>
        <li>Программа <strong>один раз</strong> регистрирует сокет внутри ядра (в красно-чёрном дереве), вместо того чтобы гонять список всех 10 000 дескрипторов туда-обратно при каждом вызове.</li>
        <li>Когда сетевая карта получает пакет для сокета №7341, обработчик прерывания ядра сам добавляет №7341 в отдельный <strong>список готовых событий (ready list)</strong>.</li>
        <li>Когда воркер вызывает <code>epoll_wait()</code>, ядро мгновенно возвращает только те 5–20 сокетов, где реально пришли данные. Сложность стала <strong>O(число активных событий)</strong>, а не <code>O(всех открытых соединений)</code>.</li>
      </ul>

      <div class="widget-card" id="ioSyscallWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Эволюция сетевого I/O в ядре ОС (на 10 000 сокетов, 15 активных)</div>
            <div class="widget-subtitle">Переключите четыре поколения системных вызовов, чтобы увидеть цену каждого шага</div>
          </div>
          <span class="badge badge-cobalt">1983 → 2002 → 2019</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-io="select">select() · 1983</button>
            <button type="button" class="tab-btn" data-io="poll">poll() · 1986</button>
            <button type="button" class="tab-btn" data-io="epoll">epoll / kqueue · 2000–2002</button>
            <button type="button" class="tab-btn" data-io="uring">io_uring · 2019</button>
          </div>
          <div class="calc-metrics" id="ioMetrics"></div>
          <div class="calc-verdict" id="ioStory"></div>
        </div>
      </div>

      <h3>2. Игорь Сысоев и архитектура Nginx (Rambler, 2002–2004)</h3>
      <p>В 2002 году системный администратор портала <strong>Rambler</strong> Игорь Сысоев обслуживал серверы, которые раздавали сотни миллионов запросов в сутки (в основном картинки, баннеры и проксирование на тяжёлые бэкенды с Apache/mod_perl). Apache захлёбывался в памяти и CPU, а коммерческих решений под такую нагрузку не существовало.</p>
      <p>В 2004 году Сысоев открыл исходный код <strong>Nginx</strong> (произносится «engine-x»). Его архитектура была жёстко подчинена физике железа:</p>
      <ol>
        <li><strong>Никаких процессов на клиента.</strong> Запускается один управляющий <code>master</code>-процесс и строго <code>N</code> однопоточных <code>worker</code>-процессов (обычно по числу ядер CPU, например 8 воркеров на 8-ядерном сервере). Переключений контекста почти нет, кэши CPU остаются горячими.</li>
        <li><strong>Неблокирующий event loop.</strong> Каждый воркер крутит цикл на <code>epoll</code>/<code>kqueue</code> и одновременно держит тысячи соединений в виде конечных автоматов (state machines). Память на одно соединение — около <strong>2–10 КБ</strong> вместо 20 МБ.</li>
        <li><strong>Zero-copy через <code>sendfile()</code>.</strong> При раздаче статики (картинок, JS, CSS) Nginx вообще не копирует байты файла из ядра в свою память и обратно — он просит ядро Linux перекинуть страницы напрямую из дискового page cache в буфер сетевой карты.</li>
        <li><strong>Буферизующий Reverse Proxy.</strong> Самый полезный инженерный трюк Nginx: его ставят <em>перед</em> Apache, PHP-FPM, Gunicorn или Unicorn. Медленный мобильный клиент общается только с Nginx. Когда приходит запрос, Nginx быстро передаёт его локальному бэкенду, за 20 мс целиком забирает готовый ответ в свой лёгкий буфер и сразу отпускает тяжёлый процесс приложения. Дальше Nginx сам, не торопясь, 10 секунд отдаёт ответ клиенту по медленному каналу.</li>
      </ol>

      <div class="widget-card" id="proxyDiagramWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Схема спасения бэкенда: буферизующий Reverse Proxy</div>
            <div class="widget-subtitle">Кликните по любому узлу пути запроса, чтобы разобрать тайминги, память и роль системных вызовов</div>
          </div>
          <span class="badge badge-emerald">10 000 клиентов → 40 воркеров</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 210" role="img" aria-label="Схема Reverse Proxy Nginx перед сервером приложений">
              <defs>
                <marker id="l18Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="105" x2="232" y2="105" marker-end="url(#l18Arrow)" />
                <line class="svg-arrow" x1="416" y1="105" x2="472" y2="105" marker-end="url(#l18Arrow)" />
                <line class="svg-arrow" x1="634" y1="105" x2="674" y2="105" marker-end="url(#l18Arrow)" />
              </g>

              <text x="204" y="92" text-anchor="middle" fill="var(--rose)" font-family="var(--font-mono)" font-size="10">10 сек</text>
              <text x="444" y="92" text-anchor="middle" fill="var(--emerald)" font-family="var(--font-mono)" font-size="10">15 мс</text>

              <g class="svg-node active" data-pnode="clients" tabindex="0">
                <rect x="20" y="55" width="156" height="100" rx="10" />
                <text class="node-label" x="98" y="92" text-anchor="middle">10 000 клиентов</text>
                <text class="node-sub" x="98" y="112" text-anchor="middle">Мобильные / Keep-Alive</text>
                <text class="node-sub" x="98" y="128" text-anchor="middle">Медленный канал</text>
              </g>

              <g class="svg-node" data-pnode="nginx" tabindex="0">
                <rect x="234" y="42" width="182" height="126" rx="10" />
                <text class="node-label" x="325" y="78" text-anchor="middle">Nginx (Reverse Proxy)</text>
                <text class="node-sub" x="325" y="98" text-anchor="middle">8 воркеров · epoll</text>
                <text class="node-sub" x="325" y="116" text-anchor="middle">Буфер ответов + TLS</text>
                <text class="node-sub" x="325" y="134" text-anchor="middle">~100 МБ RAM всего</text>
              </g>

              <g class="svg-node" data-pnode="app" tabindex="0">
                <rect x="474" y="55" width="160" height="100" rx="10" />
                <text class="node-label" x="554" y="92" text-anchor="middle">App Pool (PHP/Py)</text>
                <text class="node-sub" x="554" y="112" text-anchor="middle">32–64 воркера</text>
                <text class="node-sub" x="554" y="128" text-anchor="middle">Отдал буфер → свободен</text>
              </g>

              <g class="svg-node" data-pnode="db" tabindex="0">
                <rect x="676" y="65" width="88" height="80" rx="10" />
                <text class="node-label" x="720" y="102" text-anchor="middle">БД</text>
                <text class="node-sub" x="720" y="120" text-anchor="middle">Пул конн.</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="proxyInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="side-effect-c10m">Побочный эффект: ловушка блокировки event loop и путь к C10M</h2>
      <p>Модель Nginx оказалась настолько удачной, что её подхватила вся индустрия: на том же неблокирующем событийном цикле построены <strong>Node.js (2009)</strong>, <strong>HAProxy</strong>, <strong>Redis</strong>, <strong>Netty</strong> и <strong>Envoy</strong>. Но за отказ от потоков пришлось заплатить новой дисциплиной программирования:</p>
      <ul>
        <li><strong>Запрет на блокирующий код.</strong> Поскольку один воркер держит 2000 клиентов одновременно, один-единственный синхронный вызов (долгое чтение диска, тяжёлое шифрование или кривой регулярный запрос в Node.js) <em>замораживает на время работы все 2000 соединений сразу</em>. Отсюда и выросла целая эпоха <code>async/await</code>, <code>libuv</code> и вынесения тяжёлых вычислений в отдельные пулы потоков.</li>
        <li><strong>От C10K к C10M (10 миллионов соединений).</strong> К 2013 году сетевые карты доросли до 10–100 Гбит/с, и узким горлышком стало уже само ядро Linux: на миллионах пакетов в секунду процессор сгорает на аппаратных прерываниях NIC, выделении структур <code>sk_buff</code> и частых системных вызовах <code>read/write/epoll_wait</code>. В ответ появились обход ядра (<strong>DPDK</strong>, <strong>eBPF/XDP</strong> для фильтрации DDoS прямо в драйвере сетевой карты) и <strong>io_uring</strong> (Linux 5.1, Йенс Аксбо, 2019) — кольцевые буферы в общей памяти между приложением и ядром, позволяющие отправлять тысячи I/O-операций пачкой почти без переключений контекста.</li>
      </ul>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как связана механика Apache, системных вызовов ядра и архитектуры Nginx.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 18</div>
            <div class="widget-subtitle">6 вопросов про C10K, epoll и reverse proxy</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к следующему уроку</h2>
      <p>Nginx научил серверы спокойно держать десятки тысяч одновременных подключений за копейки по памяти. Но как только входная дверь расширилась в десять раз, весь этот поток запросов хлынул глубже — прямиком в реляционную базу данных.</p>
      <p>В 2003 году именно в эту стену на полном ходу врезался LiveJournal: MySQL умирал от тысяч одинаковых <code>SELECT</code>, пока на веб-серверах простаивали гигабайты пустой RAM. В <strong>Уроке 19</strong> разберём, как Брэд Фицпатрик придумал Memcached, а Сальваторе Санфилиппо — Redis.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на вопрос из реального архитектурного разбора: <em>почему в продакшене почти никогда не выставляют Gunicorn (Python) или Unicorn (Ruby) напрямую в интернет, а всегда ставят перед ним Nginx, даже если сам Nginx стоит на той же самой виртуальной машине? Что именно произойдёт при наплыве клиентов с плохим 3G-интернетом, если убрать Nginx?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>Dan Kegel — «The C10K Problem» (1999)</strong> — исходный разбор проблемы 10 000 одновременных соединений и ограничений старых POSIX-вызовов.</li>
        <li><strong>Igor Sysoev — «nginx» в книге «The Architecture of Open Source Applications» (Vol. 2, 2012)</strong> — авторский рассказ о внутреннем устройстве master/worker, буферизации и пулах памяти Nginx.</li>
        <li><strong>Jens Axboe — «Efficient IO with io_uring» (2019)</strong> — дизайн асинхронного I/O следующего поколения в Linux.</li>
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

    /* 1. C10K Calculator: Apache vs Nginx */
    const c10kWidget = rootEl.querySelector('#c10kCalcWidget');
    if (c10kWidget) {
      const connsEl = c10kWidget.querySelector('#c10kConns');
      const slowEl = c10kWidget.querySelector('#c10kSlow');
      const workerMbEl = c10kWidget.querySelector('#c10kWorkerMb');
      const coresEl = c10kWidget.querySelector('#c10kCores');

      const connsVal = c10kWidget.querySelector('#c10kConnsVal');
      const slowVal = c10kWidget.querySelector('#c10kSlowVal');
      const workerMbVal = c10kWidget.querySelector('#c10kWorkerMbVal');
      const coresVal = c10kWidget.querySelector('#c10kCoresVal');
      const statusBadge = c10kWidget.querySelector('#c10kStatusBadge');
      const metricsEl = c10kWidget.querySelector('#c10kMetrics');
      const verdictEl = c10kWidget.querySelector('#c10kVerdict');

      function renderC10k() {
        const conns = Number(connsEl.value);
        const slowPct = Number(slowEl.value);
        const workerMb = Number(workerMbEl.value);
        const cores = Number(coresEl.value);

        connsVal.textContent = conns.toLocaleString('ru-RU');
        slowVal.textContent = `${slowPct}%`;
        workerMbVal.textContent = `${workerMb} МБ`;
        coresVal.textContent = `${cores} ${pluralRu(cores, 'ядро', 'ядра', 'ядер')}`;

        // Apache prefork holds 1 worker per open connection (slow + active)
        const apacheRamGb = (conns * workerMb) / 1024;

        // Nginx holds connections in ~10 KB each + ~8 MB base per worker process
        const nginxBaseMb = cores * 8 + (conns * 10) / 1024;

        // Behind Nginx buffering reverse proxy, app workers are only needed for active compute (not slow network drain)
        // Assume active fraction = (100 - slowPct)/100, and compute takes ~20ms vs ~2000ms network dwell for slow clients
        const effectiveActiveWorkers = Math.max(
          cores * 2,
          Math.min(512, Math.ceil((conns * (100 - slowPct)) / 100 * 0.08 + cores * 4))
        );
        const nginxStackRamGb = (nginxBaseMb + effectiveActiveWorkers * workerMb) / 1024;

        const apacheSurvives = apacheRamGb <= 14;
        const nginxSurvives = nginxStackRamGb <= 14;
        const savings = apacheRamGb / Math.max(0.05, nginxStackRamGb);

        if (apacheSurvives) {
          statusBadge.textContent = 'Помещается на 16 ГБ';
          statusBadge.className = 'badge badge-emerald';
        } else if (nginxSurvives) {
          statusBadge.textContent = 'Apache в OOM · Nginx жив';
          statusBadge.className = 'badge badge-accent';
        } else {
          statusBadge.textContent = 'Нужен кластер (>16 ГБ)';
          statusBadge.className = 'badge badge-rose';
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">RAM под Apache prefork</div>
            <div class="metric-value" style="color: ${apacheSurvives ? 'var(--text)' : 'var(--rose)'};">${apacheRamGb.toFixed(1)} ГБ</div>
            <div class="metric-hint">${conns.toLocaleString('ru-RU')} процессов × ${workerMb} МБ</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">RAM под Nginx (только край)</div>
            <div class="metric-value" style="color: var(--emerald);">${nginxBaseMb < 1024 ? Math.round(nginxBaseMb) + ' МБ' : (nginxBaseMb / 1024).toFixed(2) + ' ГБ'}</div>
            <div class="metric-hint">${cores} ${pluralRu(cores, 'воркер', 'воркера', 'воркеров')} · ~10 КБ/сокет</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Nginx + App-воркеры</div>
            <div class="metric-value" style="color: ${nginxSurvives ? 'var(--emerald)' : 'var(--rose)'};">${nginxStackRamGb.toFixed(2)} ГБ</div>
            <div class="metric-hint">хватит ~${effectiveActiveWorkers} ${pluralRu(effectiveActiveWorkers, 'воркера', 'воркеров', 'воркеров')} приложения</div>
          </div>
        `;

        verdictEl.innerHTML = `<strong>Разница по памяти: ×${savings.toFixed(1)}.</strong> При ${conns.toLocaleString('ru-RU')} клиентах (из них ${slowPct}% медленных или в Keep-Alive) модель «процесс на клиента» требует <strong>${apacheRamGb.toFixed(1)} ГБ</strong> ${apacheSurvives ? 'и пока влезает в 16 ГБ RAM' : 'и мгновенно убивает 16-гигабайтный сервер через OOM Killer / swap thrashing'}. С буферизующим Nginx сам прокси занимает <strong>${nginxBaseMb < 1024 ? Math.round(nginxBaseMb) + ' МБ' : (nginxBaseMb / 1024).toFixed(2) + ' ГБ'}</strong>, а за ним достаточно держать около <strong>${effectiveActiveWorkers}</strong> воркеров приложения.`;
      }

      [connsEl, slowEl, workerMbEl, coresEl].forEach((el) => el.addEventListener('input', renderC10k));
      renderC10k();
    }

    /* 2. Syscall Evolution Tabs */
    const ioWidget = rootEl.querySelector('#ioSyscallWidget');
    if (ioWidget) {
      const btns = ioWidget.querySelectorAll('.tab-btn');
      const metricsEl = ioWidget.querySelector('#ioMetrics');
      const storyEl = ioWidget.querySelector('#ioStory');

      const ioData = {
        select: {
          complexity: 'O(N) — 10 000',
          limit: '1024 FD (жёстко)',
          copy: 'Копирует всю маску в ядро каждый раз',
          story: 'select() физически не может обслужить C10K: размер битовой маски FD_SETSIZE в стандартной библиотеке жёстко зашит на 1024 сокета. Даже ниже лимита каждый вызов заставляет ядро в цикле проверять все зарегистрированные сокеты, хотя данные пришли всего в 15 из них.'
        },
        poll: {
          complexity: 'O(N) — 10 000',
          limit: 'Без жёсткого лимита',
          copy: 'Копирует массив struct pollfd каждый раз',
          story: 'poll() снял ограничение 1024 дескрипторов, заменив битовую маску массивом структур. Но главная беда осталась: чтобы узнать о 15 активных сокетах, приложение и ядро всё равно гоняют туда-сюда и линейно сканируют массив на все 10 000 соединений.'
        },
        epoll: {
          complexity: 'O(K) — ровно 15',
          limit: 'Миллионы FD (ulimit)',
          copy: 'Регистрация 1 раз в ядре (RB-tree)',
          story: 'epoll (Linux) и kqueue (BSD) разорвали линейную зависимость. Сокеты добавляются в структуру ядра один раз через epoll_ctl(). На epoll_wait() ядро отдаёт только 15 готовых событий из ready list. Потребление CPU почти не зависит от числа простаивающих клиентов.'
        },
        uring: {
          complexity: 'O(K), batching',
          limit: 'Миллионы FD + файлы',
          copy: 'Общие кольцевые буферы (0 копий)',
          story: 'io_uring (Linux 5.1+) решает уже проблему C10M и дискового I/O: приложение кладёт сотни операций чтения/записи в Submission Queue в общей памяти с ядром и забирает результаты из Completion Queue. Часто не нужен даже системный вызов — ядро само опрашивает кольцо (SQPOLL).'
        }
      };

      function renderIo(key) {
        const d = ioData[key];
        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Проверено сокетов за тик</div>
            <div class="metric-value" style="font-size: 16px;">${d.complexity}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Потолок соединений</div>
            <div class="metric-value" style="font-size: 16px;">${d.limit}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Обмен user ↔ kernel</div>
            <div class="metric-value" style="font-size: 14px;">${d.copy}</div>
          </div>
        `;
        storyEl.innerHTML = `<strong>Как работает ${key}:</strong> ${d.story}`;
      }

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          btns.forEach((b) => b.classList.toggle('active', b === btn));
          renderIo(btn.dataset.io);
        });
      });
      renderIo('select');
    }

    /* 3. Reverse Proxy SVG Inspector */
    const proxyWidget = rootEl.querySelector('#proxyDiagramWidget');
    if (proxyWidget) {
      const nodes = proxyWidget.querySelectorAll('.svg-node');
      const inspector = proxyWidget.querySelector('#proxyInspector');

      const pInfo = {
        clients: {
          title: '10 000 внешних клиентов (модемы, 3G/4G, Keep-Alive)',
          badge: 'До 10–30 сек на соединение',
          role: 'Медленно загружают запросы, теряют пакеты, подолгу вычитывают ответы и держат TCP-соединение открытым в режиме HTTP Keep-Alive.',
          detail: 'Без буфера на входе каждый такой клиент привязывал к себе целый процесс Apache/PHP на 10 секунд, хотя серверная логика отрабатывала за 15 миллисекунд.',
          result: 'Проблема медленного клиента превращается в главный мультипликатор нагрузки: 100 RPS × 10 секунд = 1000 занятых слотов одновременно.'
        },
        nginx: {
          title: 'Nginx: событийный цикл и буферизующий Reverse Proxy',
          badge: '8 воркеров · ~10 КБ/соединение',
          role: 'Принимает TLS, раздаёт статику через sendfile(), собирает медленный HTTP-запрос целиком и только потом передаёт его приложению по быстрому локальному сокету.',
          detail: 'Получив ответ от приложения (например, 80 КБ HTML) за 15 мс, Nginx складывает его в свой лёгкий буфер и мгновенно закрывает/освобождает соединение к бэкенду.',
          result: 'Бэкенд больше никогда не видит медленный интернет: с ним общается только соседний процесс по гигабитной локальной петле.'
        },
        app: {
          title: 'Пул серверов приложений (PHP-FPM, Gunicorn, Puma, JVM)',
          badge: 'Работает ровно 15 мс на запрос',
          role: 'Исполняет бизнес-логику: проверяет права, ходит в кэш и БД, рендерит JSON или HTML. Именно здесь каждый воркер стоит 20–100 МБ RAM.',
          detail: 'Благодаря буферизации Nginx число воркеров приложения теперь считается от реальной скорости CPU (обычно 2–4× от числа ядер), а не от числа одновременных браузеров.',
          result: '40 воркеров приложения с временем ответа 20 мс способны выдавать 2 000 RPS и обслуживать десятки тысяч клиентов за спиной Nginx.'
        },
        db: {
          title: 'База данных за спиной приложения',
          badge: 'Защищена от шторма соединений',
          role: 'Если бы 10 000 воркеров Apache держали по одному соединению к PostgreSQL или MySQL, база умерла бы раньше веб-сервера от переключения контекста и расхода памяти на бэкенды.',
          detail: 'Сжатие 10 000 клиентских сокетов до 40 воркеров приложения (плюс пулер вроде PgBouncer) удерживает число активных транзакций БД в здоровой зоне.',
          result: 'Когда число запросов к БД всё же перерастает диски, приходит время слоя кэширования — тема следующего урока.'
        }
      };

      function renderProxy(key) {
        const info = pInfo[key];
        if (!info) return;
        nodes.forEach((n) => n.classList.toggle('active', n.dataset.pnode === key));
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${info.title}</div>
            <span class="badge badge-cobalt">${info.badge}</span>
          </div>
          <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--accent);">Внутренняя механика</div>
              <div>${info.detail}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Инженерный эффект</div>
              <div>${info.result}</div>
            </div>
          </div>
        `;
      }

      nodes.forEach((n) => {
        n.addEventListener('click', () => renderProxy(n.dataset.pnode));
        n.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            renderProxy(n.dataset.pnode);
          }
        });
      });
      renderProxy('clients');
    }

    /* 4. Quiz (answers: [2, 3, 0, 1, 3, 0]) */
    const quizData = [
      {
        q: '1. Почему «медленные клиенты» (модемы, плохой мобильный интернет, Keep-Alive) так быстро клали Apache в режиме prefork?',
        options: [
          'Потому что Apache шифровал трафик модемов более тяжёлым алгоритмом',
          'Потому что протокол TCP запрещал передавать больше 1 КБ в секунду',
          'Потому что тяжёлый 20-мегабайтный процесс приложения оставался занят все 10 секунд скачивания ответа, хотя саму страницу сгенерировал за 15 миллисекунд',
          'Потому что Apache хранил HTML-страницы в незакрытых файлах на жёстком диске'
        ],
        answer: 2,
        explanation: 'Привязка «1 процесс = 1 соединение» связывала дорогой ресурс (RAM и слот приложения) на всё время медленной сетевой передачи, быстро исчерпывая память сервера.'
      },
      {
        q: '2. Почему старые вызовы select() и poll() не смогли решить проблему C10K?',
        options: [
          'Они не работали с протоколом IPv4 и требовали IPv6',
          'Они умели работать только с файлами на диске, но не с сетевыми сокетами',
          'Они требовали платной коммерческой лицензии от авторов UNIX',
          'select() упирался в лимит 1024 дескрипторов, а оба вызова каждый раз за O(N) копировали и перебирали все N соединений вместо только активных'
        ],
        answer: 3,
        explanation: 'Линейный перебор O(N) на каждом пробуждении сжигал CPU на проверке тысяч спящих соединений, даже когда данные пришли всего по десятку сокетов.'
      },
      {
        q: '3. Что принципиально изменили epoll (Linux) и kqueue (BSD)?',
        options: [
          'Ядро само хранит набор зарегистрированных сокетов и возвращает приложению только список реально готовых событий за O(число активных)',
          'Они перенесли исполнение PHP-кода напрямую в драйвер сетевой карты',
          'Они увеличили размер стека каждого потока до 64 МБ',
          'Они отключили проверку контрольных сумм в протоколе TCP'
        ],
        answer: 0,
        explanation: 'Переход от O(N) опроса к событийному ready list в ядре позволил одному процессу держать десятки тысяч спящих соединений почти бесплатно для CPU.'
      },
      {
        q: '4. Как именно установка Nginx перед PHP-FPM или Gunicorn в роли буферизующего reverse proxy снижает нагрузку на приложение?',
        options: [
          'Nginx переписывает медленный Python/PHP-код на язык C на лету',
          'Nginx мгновенно забирает готовый ответ приложения в лёгкий буфер и освобождает тяжёлый воркер, а медленную отдачу клиенту берёт на себя в event loop',
          'Nginx отключает TCP-соединения у всех мобильных клиентов',
          'Nginx объединяет все SQL-запросы приложения в одну транзакцию'
        ],
        answer: 1,
        explanation: 'Буферизация отделяет быстрый расчёт ответа от долгой сетевой передачи: вместо тысяч простаивающих воркеров приложения хватает нескольких десятков.'
      },
      {
        q: '5. Какая главная опасность появилась в однопоточной событийной архитектуре (Nginx, Node.js, Redis)?',
        options: [
          'Невозможность обслуживать больше 100 клиентов без добавления новых ядер',
          'Полное отсутствие поддержки протокола HTTPS / TLS',
          'Потеря всех открытых соединений каждые 60 секунд',
          'Одна блокирующая операция (синхронный I/O или долгий расчёт на CPU) внутри event loop одновременно замораживает тысячи соседних соединений этого воркера'
        ],
        answer: 3,
        explanation: 'В кооперативном event loop нет вытесняющей многозадачности между клиентами: если обработчик одного запроса завис на 500 мс, все остальные клиенты в этом воркере ждут.'
      },
      {
        q: '6. Зачем спустя 15 лет после epoll в Linux появился io_uring (2019)?',
        options: [
          'Чтобы убрать накладные расходы на частые системные вызовы и копирования в масштабе миллионов операций (C10M) через общие кольцевые буферы в памяти и батчинг',
          'Чтобы вернуть ограничение в 1024 сокета ради экономии памяти',
          'Чтобы заменить протокол HTTP на бинарный формат SQL',
          'Потому что epoll перестал работать на 64-битных процессорах'
        ],
        answer: 0,
        explanation: 'На скоростях 10–100 Гбит/с и современных NVMe сами переключения user↔kernel на каждом syscall стали тормозом; io_uring позволяет пачковать операции через ring buffers в общей памяти.'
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
