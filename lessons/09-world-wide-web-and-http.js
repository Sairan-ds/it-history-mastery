window.ITH_LESSONS['09-world-wide-web-and-http'] = {
  lead: 'У Тима Бернерса-Ли были конкуренты с куда более стройной теорией гипертекста. Веб победил их не идеальной архитектурой, а тем, что разрешил ссылкам ломаться, выкинул состояние из протокола и оказался бесплатным.',
  html: `
    <section class="lesson-section">
      <h2 id="cern-wall">Стена 1989 года: тысячи учёных и несовместимые файлы</h2>
      <p>В конце 1980-х в европейском центре ядерных исследований ЦЕРН одновременно работали несколько тысяч физиков из десятков университетов. У одних стояли машины IBM, у других VAX/VMS, у третьих рабочие станции UNIX и ранние Macintosh. Документация к ускорителям, схемы детекторов и телефонные справочники лежали на разных серверах, в разных форматах и кодировках.</p>
      <p>Программист <strong>Тим Бернерс-Ли</strong> постоянно сталкивался с одной и той же бытовой катастрофой: новый инженер приезжал в Женеву на полгода, тратил недели на расспросы коллег в коридорах, писал код и уезжал. Связь между документами держалась на личной памяти сотрудников. Деревья каталогов на файловых серверах не спасали: один и тот же отчёт относился сразу к трём экспериментам, двум магнитам и одной группе программистов, а жёсткая иерархия папок требовала выбрать ровно одно место.</p>
      <p>В марте 1989 года Бернерс-Ли подал начальнику Майку Сендаллу докладную записку <em>«Information Management: A Proposal»</em>. Сендалл написал на полях карандашом знаменитую резолюцию: <em>«Расплывчато, но любопытно»</em> (<em>«Vague, but exciting»</em>) и выделил время на прототип. Компьютер NeXT, купленный для этого эксперимента, стал первым в истории веб-сервером — на его корпусе приклеили бумажку: <em>«Эта машина — сервер. НЕ ВЫКЛЮЧАТЬ!!»</em></p>

      <div class="callout callout-accent">
        <div class="callout-title">Точка старта</div>
        <p>Всемирная паутина появилась не как коммерческий проект и не как платформа для рекламы. Её сделали как внутренний справочник, чтобы физики в ЦЕРНе перестали терять записки друг друга при переходе между разными ОС.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="dead-ends">Тупиковые попытки: почему проиграли Xanadu и Gopher</h2>
      <p>Идея гипертекста существовала задолго до 1989 года. В 1960-х Тед Нельсон запустил амбициозный проект <strong>Xanadu</strong>. Его архитектура на бумаге выглядела безупречно: двусторонние ссылки (документ всегда знает, кто на него ссылается), трансклюзия (вставка живых цитат с автообновлением), версионирование и встроенные микроплатежи авторам. Ссылки в Xanadu в принципе не могли сломаться.</p>
      <p>Цена этого совершенства оказалась неподъёмной. Чтобы гарантировать целостность ссылок по всей планете, требовалась глобальная координация серверов. Если владелец документа хотел удалить страницу, система должна была уведомить все узлы мира. Код Xanadu писали десятилетиями, релиз постоянно откладывался, а реальный интернет ушёл вперёд.</p>
      <p>В 1991 году появился куда более прагматичный соперник: протокол <strong>Gopher</strong> из Университета Миннесоты. Gopher давал быстрые текстовые меню и к 1993 году был популярнее молодого веба. Всё рухнуло после одного управленческого решения. В феврале 1993 года университет объявил, что коммерческие компании и часть организаций должны будут платить лицензионные отчисления за использование серверного ПО Gopher. Спустя два месяца ЦЕРН выпустил официальное заявление: код и спецификации World Wide Web передаются в общественное достояние бесплатно и навсегда. Администраторы университетов и первые интернет-компании мгновенно свернули Gopher и перешли на HTTP.</p>

      <div class="widget-card" id="hyperCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Битва систем гипертекста (1989–1994)</div>
            <div class="widget-subtitle">Сравните три архитектуры: что каждая обещала и обо что разбилась</div>
          </div>
          <span class="badge badge-accent">Xanadu vs Gopher vs WWW</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="xanadu">Xanadu (1960–1990-е)</button>
            <button type="button" class="tab-btn" data-tab="gopher">Gopher (1991)</button>
            <button type="button" class="tab-btn" data-tab="www">World Wide Web (1989–1993)</button>
          </div>

          <div class="tab-panel active" data-panel="xanadu">
            <p><strong>Главная ставка:</strong> строгая целостность ссылок. Двусторонние указатели, неизменяемая история правок и автоматические отчисления за каждую цитату.</p>
            <p><strong>Инженерная цена:</strong> глобальное состояние и сложнейшая синхронизация. Без центрального реестра или дорогого распределённого консенсуса система не могла расти. Первый рабочий прототип появился слишком поздно, когда веб уже стал стандартом.</p>
          </div>

          <div class="tab-panel" data-panel="gopher">
            <p><strong>Главная ставка:</strong> строгое иерархическое меню из каталогов и текстовых файлов поверх TCP. Клиент работал быстро даже на слабом терминале, структура напоминала привычную файловую систему.</p>
            <p><strong>Почему проиграл:</strong> жёсткое разделение на «меню» и «документ» мешало смешивать текст, ссылки и картинки на одной странице. Решающий удар нанесла попытка Университета Миннесоты в 1993 году ввести платные лицензии на сервер.</p>
          </div>

          <div class="tab-panel" data-panel="www">
            <p><strong>Главная ставка:</strong> односторонние ссылки (целевой сервер ничего не знает о том, кто на него сослался), отсутствие состояния в HTTP и полная открытость стандартов без лицензионных сборов.</p>
            <p><strong>Почему победил:</strong> любой студент мог поднять сервер за вечер, не спрашивая разрешения ни у кого. Ценой стал код ошибки <code>404 Not Found</code> и проблема «вымирания ссылок» (link rot), но именно этот компромисс позволил сети вырасти до миллиардов страниц.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="three-bricks">Три кирпичика веба и гениальность ошибки 404</h2>
      <p>Бернерс-Ли разделил задачу на три независимых стандарта. Это разделение позволило менять каждую часть отдельно, не ломая остальные:</p>
      <ul>
        <li><strong>URL (Uniform Resource Locator)</strong> — единый адрес документа, который объединяет протокол, имя хоста и путь на сервере (<code>http://info.cern.ch/hypertext/WWW/TheProject.html</code>).</li>
        <li><strong>HTTP (HyperText Transfer Protocol)</strong> — текстовый протокол запрос-ответ поверх TCP без сохранения состояния между запросами.</li>
        <li><strong>HTML (HyperText Markup Language)</strong> — простейшая разметка текста с тегом <code>&lt;a href="..."&gt;</code>, которую мог написать от руки любой учёный в блокноте.</li>
      </ul>
      <p>Самым важным архитектурным решением стал отказ от гарантии, что ссылка жива. В вебе ссылка — это просто строка адреса на чужой странице. Если владелец удалил файл, браузер получает <code>404 Not Found</code>. С точки зрения академического гипертекста это выглядело халтурой. С точки зрения распределённых систем это был прорыв: серверы полностью отвязались друг от друга. Миллионы узлов смогли появляться, переезжать и выключаться без глобальной координации.</p>

      <div class="widget-card" id="webBricksWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия одного клика по ссылке в 1990-х</div>
            <div class="widget-subtitle">Нажмите на любой этап цепочки, чтобы разобрать механику и побочные эффекты</div>
          </div>
          <span class="badge badge-cobalt">URL → HTTP → CGI → HTML</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 180" role="img" aria-label="Цепочка обработки веб-запроса: URL, HTTP, CGI, HTML">
              <defs>
                <marker id="webArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="154" y1="88" x2="196" y2="88" marker-end="url(#webArrow)" />
                <line class="svg-arrow" x1="342" y1="88" x2="384" y2="88" marker-end="url(#webArrow)" />
                <line class="svg-arrow" x1="530" y1="88" x2="572" y2="88" marker-end="url(#webArrow)" />
              </g>

              <g class="svg-node active" data-node="url" tabindex="0">
                <rect x="18" y="46" width="136" height="84" rx="10" />
                <text class="node-label" x="86" y="80" text-anchor="middle">1. URL</text>
                <text class="node-sub" x="86" y="100" text-anchor="middle">Схема + Хост + Путь</text>
              </g>

              <g class="svg-node" data-node="http" tabindex="0">
                <rect x="198" y="46" width="144" height="84" rx="10" />
                <text class="node-label" x="270" y="80" text-anchor="middle">2. HTTP поверх TCP</text>
                <text class="node-sub" x="270" y="100" text-anchor="middle">Stateless + Headers</text>
              </g>

              <g class="svg-node" data-node="cgi" tabindex="0">
                <rect x="386" y="46" width="144" height="84" rx="10" />
                <text class="node-label" x="458" y="80" text-anchor="middle">3. Статика / CGI</text>
                <text class="node-sub" x="458" y="100" text-anchor="middle">Файл или fork() скрипта</text>
              </g>

              <g class="svg-node" data-node="html" tabindex="0">
                <rect x="574" y="46" width="186" height="84" rx="10" />
                <text class="node-label" x="667" y="80" text-anchor="middle">4. HTML + 404</text>
                <text class="node-sub" x="667" y="100" text-anchor="middle">Рендер + односторонние ссылки</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="webBricksInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="http-evolution">От HTTP/0.9 к HTTP/1.1: как протокол научился не душить сеть</h2>
      <p>Первая версия протокола <strong>HTTP/0.9 (1991)</strong> помещалась на одной салфетке. Клиент открывал TCP-соединение на 80-й порт и отправлял единственную строку: <code>GET /doc.html</code>. Ни заголовков, ни версий, ни кодов ответа, ни картинок. Сервер просто выплёвывал поток HTML и закрывал сокет.</p>
      <p>Как только в 1993 году вышел браузер <strong>Mosaic</strong> и веб наполнился картинками, GIF-кнопками и формами, минимализм 0.9 перестал работать. В 1996 году оформили стандарт <strong>HTTP/1.0 (RFC 1945)</strong>: появились методы <code>POST</code> и <code>HEAD</code>, коды состояния (<code>200</code>, <code>301</code>, <code>404</code>, <code>500</code>) и заголовки (<code>Content-Type</code>, <code>User-Agent</code>). Браузер наконец узнал, прислали ему текст, картинку JPEG или архив.</p>
      <p>У HTTP/1.0 быстро вскрылись две серьёзные болезни:</p>
      <ol>
        <li><strong>Один объект — одно TCP-соединение.</strong> Страница с 15 иконками заставляла браузер 15 раз делать трёхстороннее рукопожатие TCP и каждый раз заново разгонять окно перегрузки (TCP Slow Start). Канал простаивал, а загрузка ползла.</li>
        <li><strong>Дефицит IPv4-адресов.</strong> В запросе HTTP/1.0 передавался только путь <code>GET /index.html HTTP/1.0</code>, без доменного имени. Значит, один IP-адрес мог обслуживать ровно один сайт. На фоне взрывного роста доменов в середине 1990-х адреса IPv4 начали заканчиваться.</li>
      </ol>
      <p>Стандарт <strong>HTTP/1.1 (1997, уточнён в RFC 2616 в 1999)</strong> закрыл обе дыры сразу. Во-первых, соединения стали постоянными по умолчанию (<code>Keep-Alive</code>): браузер открывал один TCP-сокет и переиспользовал его для десятков запросов подряд. Во-вторых, заголовок <code>Host: example.com</code> стал обязательным — так родился виртуальный хостинг, позволивший держать тысячи сайтов на одном IP-адресе. Сверху добавили кэширование (<code>Cache-Control</code>, <code>ETag</code>) и потоковую отдачу <code>Transfer-Encoding: chunked</code>.</p>

      <div class="widget-card" id="httpSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор эволюции HTTP: 0.9 → 1.0 → 1.1</div>
            <div class="widget-subtitle">Меняйте версию протокола, число файлов на странице и сетевую задержку (RTT)</div>
          </div>
          <span class="badge badge-emerald" id="httpVerBadge">HTTP/1.0</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="httpVerTabs" role="tablist">
            <button type="button" class="tab-btn" data-ver="0.9">HTTP/0.9 (1991)</button>
            <button type="button" class="tab-btn active" data-ver="1.0">HTTP/1.0 (1996)</button>
            <button type="button" class="tab-btn" data-ver="1.1">HTTP/1.1 Keep-Alive (1997)</button>
          </div>
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="httpAssets">Ресурсов на странице (HTML + картинки + CSS)</label>
                <span class="calc-field-val" id="httpAssetsVal">12 файлов</span>
              </div>
              <input type="range" id="httpAssets" min="1" max="30" step="1" value="12" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="httpRtt">Задержка сети туда-обратно (RTT)</label>
                <span class="calc-field-val" id="httpRttVal">80 мс</span>
              </div>
              <input type="range" id="httpRtt" min="20" max="200" step="10" value="80" />
            </div>
          </div>
          <div class="calc-metrics" id="httpMetrics"></div>
          <pre id="httpWireSample" style="margin: 14px 0;"></pre>
          <div class="calc-verdict" id="httpVerdict"></div>
        </div>
      </div>

      <h3>Почему HTML перестал быть статикой: рождение CGI</h3>
      <p>Изначально веб-сервер умел только одно: взять файл с диска и отдать его по HTTP. Как только появились первые гостевые книги, каталоги товаров и поисковики, потребовалось генерировать HTML на лету. В 1993 году команда NCSA (создатели сервера NCSA HTTPd и браузера Mosaic) придумала интерфейс <strong>CGI (Common Gateway Interface)</strong>.</p>
      <p>Механика CGI была прямолинейной в духе UNIX: при запросе на <code>/cgi-bin/search.pl</code> сервер клал параметры запроса в переменные окружения, запускал внешний скрипт отдельным процессом (<code>fork()</code> + <code>exec()</code>) и отправлял его <code>stdout</code> прямо в браузер. Простота CGI взорвала рынок: писать сайты на Perl, C и раннем PHP смогли тысячи людей. Побочный эффект ударил почти сразу — запуск нового процесса ОС на каждый клик сжигал CPU и память, как только на сайт приходили сотни посетителей одновременно. Отсюда позже выросли FastCGI, модули вроде <code>mod_php</code> и серверы приложений.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, какие инженерные и экономические причины определили устройство современного веба.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 9</div>
            <div class="widget-subtitle">6 вопросов о компромиссах HTTP, URL, Gopher и CGI</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>К 1998 году HTTP/1.1 стал транспортом для миллионов сайтов и первых интернет-магазинов. Но сама простота протокола вскрыла три стены, с которыми индустрии пришлось разбираться в следующие двадцать лет:</p>
      <ol>
        <li><strong>Всё летело открытым текстом (Урок 10):</strong> HTTP не шифровал трафик. Вводить пароль или номер банковской карты в браузере было всё равно что диктовать их по громкой связи. Понадобились асимметричная криптография и SSL/TLS.</li>
        <li><strong>Мёртвые страницы (Урок 11):</strong> даже чтобы проверить пустое поле email в форме, браузер слал HTTP-запрос на сервер по медленному модему. Вебу понадобился язык прямо внутри браузера.</li>
        <li><strong>Head-of-Line Blocking в HTTP/1.1:</strong> внутри одного Keep-Alive соединения ответы шли строго по очереди, поэтому браузеры начали открывать по 6 параллельных TCP-сокетов на домен и придумывать спрайты — пока в 2015 году не вышел мультиплексированный HTTP/2.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте своими словами: <em>почему в HTTP/1.1 браузеры ограничивали число параллельных TCP-соединений (обычно до 6 на один хост) и зачем фронтендеры 2000-х склеивали 40 мелких иконок в одну картинку (CSS sprites)?</em> Как изменилась эта практика с приходом HTTP/2?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Tim Berners-Lee — «Information Management: A Proposal» (1989)</strong> — исходная записка в ЦЕРНе, с которой начался проект World Wide Web.</li>
        <li><strong>Roy Fielding — «Architectural Styles and the Design of Network-based Software Architectures» (2000)</strong> — диссертация одного из авторов HTTP/1.1, сформулировавшая принципы REST.</li>
        <li><strong>RFC 1945 (HTTP/1.0) и RFC 2616 / RFC 9110 (HTTP Semantics)</strong> — спецификации, в которых зафиксированы заголовки, методы и семантика кэширования.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Hypertext Systems Comparator Tabs */
    const compareWidget = rootEl.querySelector('#hyperCompareWidget');
    if (compareWidget) {
      const buttons = compareWidget.querySelectorAll('.tab-btn');
      const panels = compareWidget.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 2. Three Bricks SVG Inspector */
    const brickNodes = {
      url: {
        title: 'URL — единый адрес ресурса',
        badge: 'http://host:port/path?query',
        role: 'Задаёт сразу три вещи: по какому протоколу идти (http, ftp, gopher), какой сервер найти через DNS и какой документ запросить на этом сервере.',
        history: 'Бернерс-Ли намеренно поддержал старые протоколы прямо в схеме URL, чтобы новый браузер мог открывать существующие FTP-архивы и новости Usenet с первого дня.',
        consequence: 'Привязка к имени сервера и пути файла сделала адреса хрупкими: смена домена или редизайн сайта ломает ссылки. Попытка решить это через постоянные имена (URN) массово не прижилась — веб остался на URL и 301-редиректах.'
      },
      http: {
        title: 'HTTP — текстовый протокол без состояния',
        badge: 'Request → Response (Stateless)',
        role: 'Каждое обращение содержит всю информацию для его обработки: метод, путь, заголовки. Сервер не обязан помнить предыдущий клик клиента в оперативной памяти.',
        history: 'Текстовый формат легко отлаживался вручную через telnet. Отсутствие состояния упростило кэширующие прокси и позже позволило ставить десятки серверов за балансировщиком.',
        consequence: 'Когда понадобились авторизация и корзина интернет-магазина, состояние пришлось прикручивать сверху через заголовки Cookie (придуманы Лу Монтулли в Netscape в 1994 году).'
      },
      cgi: {
        title: 'Статика и CGI — рождение динамического веба',
        badge: 'fork() + exec() на запрос',
        role: 'Для обычных файлов сервер читает диск; для динамических страниц запускает скрипт (Perl, C, shell), передаёт параметры через переменные среды и возвращает вывод stdout клиенту.',
        history: 'Интерфейс CGI (1993) превратил веб из электронной библиотеки в платформу приложений: форумы, поиск, банковские формы.',
        consequence: 'Порождение процесса ОС на каждый HTTP-запрос обходилось слишком дорого при росте трафика. Это подтолкнуло индустрию к долгоживущим воркерам (FastCGI, mod_perl, mod_php, JVM-сервлеты).'
      },
      html: {
        title: 'HTML и честная ошибка 404',
        badge: 'Прощает ошибки разметки',
        role: 'Простой язык разметки на базе SGML, позволяющий смешивать заголовки, списки, изображения и гиперссылки. Браузеры приучились рисовать страницу даже с незакрытыми тегами.',
        history: 'Принцип толерантности («будь строг в том, что отправляешь, и снисходителен к тому, что принимаешь») снизил порог входа: HTML мог сверстать любой непрограммист.',
        consequence: 'Односторонние ссылки дали взрывной децентрализованный рост, но принесли вечную проблему битых ссылок (404) и сложнейшие парсеры HTML5, вынужденные одинаково переваривать кривую вёрстку 1990-х.'
      }
    };

    const bricksInspector = rootEl.querySelector('#webBricksInspector');
    const brickEls = rootEl.querySelectorAll('#webBricksWidget .svg-node');
    function renderBrick(key) {
      const info = brickNodes[key];
      if (!info || !bricksInspector) return;
      brickEls.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      bricksInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Зачем так сделали</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Побочный эффект</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    brickEls.forEach((node) => {
      node.addEventListener('click', () => renderBrick(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderBrick(node.dataset.node);
        }
      });
    });
    renderBrick('url');

    /* 3. HTTP Evolution Simulator (0.9 vs 1.0 vs 1.1) */
    const verTabs = rootEl.querySelectorAll('#httpVerTabs .tab-btn');
    const verBadge = rootEl.querySelector('#httpVerBadge');
    const assetsSlider = rootEl.querySelector('#httpAssets');
    const rttSlider = rootEl.querySelector('#httpRtt');
    const assetsVal = rootEl.querySelector('#httpAssetsVal');
    const rttVal = rootEl.querySelector('#httpRttVal');
    const httpMetrics = rootEl.querySelector('#httpMetrics');
    const httpWireSample = rootEl.querySelector('#httpWireSample');
    const httpVerdict = rootEl.querySelector('#httpVerdict');

    let currentVer = '1.0';

    function pluralRu(n, one, few, many) {
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return one;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
      return many;
    }

    function renderHttpSim() {
      const assets = Number(assetsSlider.value);
      const rtt = Number(rttSlider.value);
      const filesWord = pluralRu(assets, 'файл', 'файла', 'файлов');
      assetsVal.textContent = `${assets} ${filesWord}`;
      rttVal.textContent = `${rtt} мс`;
      verBadge.textContent = `HTTP/${currentVer}`;

      let tcpConnections = 0;
      let totalRtts = 0;
      let wire = '';
      let verdict = '';
      let hostSupport = '';

      if (currentVer === '0.9') {
        tcpConnections = assets;
        // 1 RTT TCP handshake + 1 RTT GET/response sequentially per connection (no MIME/headers, HTML only)
        totalRtts = assets * 2;
        hostSupport = 'Нет (1 IP = 1 сайт)';
        wire = `Запрос (без заголовков и версии):\nGET /index.html\n\nОтвет (сразу тело, без кода 200 и Content-Type):\n<html><body><h1>CERN Hypertext</h1>...</body></html>`;
        verdict =
          '<strong>Тупик HTTP/0.9:</strong> протокол умел отдавать только чистый HTML. Без заголовка <code>Content-Type</code> браузер не отличал текст от картинки, а без кодов ответа ошибка выглядела как обычная HTML-страница. На каждый файл открывалось новое TCP-соединение.';
      } else if (currentVer === '1.0') {
        tcpConnections = assets;
        // Classic HTTP/1.0 with 2 parallel connections typical for early Netscape/Mosaic: 1 RTT TCP + 1 RTT req/res per batch
        const parallel = 2;
        const extraWaves = assets > 1 ? Math.ceil((assets - 1) / parallel) : 0;
        totalRtts = 2 + extraWaves * 2;
        hostSupport = 'Нет Host (дефицит IPv4)';
        wire = `Запрос:\nGET /logo.gif HTTP/1.0\nUser-Agent: NCSA_Mosaic/2.0\n\nОтвет (после него сервер закрывает TCP):\nHTTP/1.0 200 OK\nContent-Type: image/gif\nContent-Length: 4812`;
        const wavesText =
          extraWaves === 0
            ? 'загружен только сам HTML (0 дополнительных волн)'
            : `при 2 параллельных потоках ещё ${extraWaves} ${pluralRu(extraWaves, 'волна', 'волны', 'волн')} после HTML`;
        verdict = `<strong>Боль HTTP/1.0:</strong> на ${assets} ${filesWord} тратится ${tcpConnections} ${pluralRu(tcpConnections, 'отдельное TCP-рукопожатие', 'отдельных TCP-рукопожатия', 'отдельных TCP-рукопожатий')} (${wavesText}). Каждое новое соединение попадает в TCP Slow Start, а отсутствие обязательного <code>Host</code> не даёт держать несколько доменов на одном IP.`;
      } else {
        // HTTP/1.1 Keep-Alive: typical browser opens up to 6 persistent connections (or 1 for first HTML + up to 4-6 reused)
        const maxConns = Math.min(assets, 6);
        tcpConnections = maxConns;
        // First HTML: 1 RTT TCP + 1 RTT HTML; remaining assets distributed across persistent connections (first wave pays 1 RTT TCP for new conns)
        if (assets === 1) {
          totalRtts = 2;
        } else {
          const rest = assets - 1;
          const waves = Math.ceil(rest / maxConns);
          // 2 RTT for initial HTML + 1 RTT for extra sockets handshake (in parallel) + waves * 1 RTT over warm sockets
          totalRtts = 2 + (maxConns > 1 ? 1 : 0) + waves;
        }
        hostSupport = 'Да (заголовок Host:)';
        wire = `Запрос (соединение остаётся открытым):\nGET /logo.gif HTTP/1.1\nHost: shop.example.com\nConnection: keep-alive\n\nОтвет:\nHTTP/1.1 200 OK\nContent-Type: image/gif\nCache-Control: max-age=86400`;
        verdict = `<strong>Выигрыш HTTP/1.1:</strong> постоянные соединения (<code>Keep-Alive</code>) сократили число TCP-рукопожатий с ${assets} до ${tcpConnections} и сняли лишние циклы Slow Start. Заголовок <code>Host</code> спас IPv4 через виртуальный хостинг. Новая стена — очередь внутри одного TCP-потока (Head-of-Line blocking), из-за которой браузерам всё равно пришлось держать до 6 сокетов.`;
      }

      const totalMs = totalRtts * rtt;

      httpMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">TCP-рукопожатий</div>
          <div class="metric-value">${tcpConnections}</div>
          <div class="metric-hint">на загрузку ${assets} ${pluralRu(assets, 'ресурса', 'ресурсов', 'ресурсов')}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Сетевые задержки</div>
          <div class="metric-value">${totalMs} мс</div>
          <div class="metric-hint">${totalRtts} RTT × ${rtt} мс (без рендера)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Виртуальный хостинг</div>
          <div class="metric-value" style="font-size: 14.5px;">${hostSupport}</div>
          <div class="metric-hint">несколько сайтов на 1 IP</div>
        </div>
      `;
      httpWireSample.textContent = wire;
      httpVerdict.innerHTML = verdict;
    }

    verTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentVer = btn.dataset.ver;
        verTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderHttpSim();
      });
    });
    if (assetsSlider && rttSlider) {
      assetsSlider.addEventListener('input', renderHttpSim);
      rttSlider.addEventListener('input', renderHttpSim);
      renderHttpSim();
    }

    /* 4. Quiz (answers balanced: [2, 0, 3, 1, 3, 0]) */
    const quizData = [
      {
        q: '1. Почему допуск «битых ссылок» (ошибка 404) помог Всемирной паутине обогнать проект Xanadu?',
        options: [
          'Потому что пользователям нравились страницы с кодом 404',
          'Потому что протокол TCP не умеет передавать двусторонние ссылки',
          'Потому что отказ от глобальной проверки ссылок убрал необходимость синхронизировать все серверы мира между собой',
          'Потому что в ЦЕРНе не хватало места на диске для хранения обратных ссылок'
        ],
        answer: 2,
        explanation: 'Двусторонние неломающиеся ссылки в Xanadu требовали глобальной координации между узлами. Односторонние ссылки в вебе развязали серверы: любой мог публиковать и удалять страницы автономно.'
      },
      {
        q: '2. Какое событие в 1993 году резко ускорило смерть протокола Gopher и переход интернета на WWW?',
        options: [
          'Университет Миннесоты объявил о платных лицензиях на сервер Gopher, а ЦЕРН вскоре отдал WWW в бесплатное общественное достояние',
          'Gopher перестал работать поверх протокола IPv4',
          'Браузеры запретили отображать текстовые меню Gopher по соображениям безопасности',
          'Пропускная способность модемов выросла настолько, что текст стал невыгоден'
        ],
        answer: 0,
        explanation: 'Экономика и открытая лицензия решили исход гонки: компании и университеты не захотели зависеть от платного проприетарного сервера Gopher, когда рядом был свободный стандарт ЦЕРНа.'
      },
      {
        q: '3. Какую критическую проблему инфраструктуры 1990-х решил обязательный заголовок Host в HTTP/1.1?',
        options: [
          'Защитил пароли от перехвата в открытой сети',
          'Позволил передавать двоичные картинки внутри текстового HTML',
          'Отменил необходимость в серверах DNS',
          'Позволил размещать тысячи разных доменов на одном IPv4-адресе (виртуальный хостинг)'
        ],
        answer: 3,
        explanation: 'В HTTP/1.0 клиент слал только путь файла без имени домена, поэтому сервер не знал, какой именно сайт просят на этом IP. Заголовок Host позволил хостингам селить тысячи сайтов на одном адресе.'
      },
      {
        q: '4. Зачем в HTTP/1.1 сделали постоянные соединения (Keep-Alive) режимом по умолчанию?',
        options: [
          'Чтобы сервер мог сам инициировать push-уведомления в браузер',
          'Чтобы не тратить по новому TCP-рукопожатию и циклу Slow Start на каждую картинку и скрипт на странице',
          'Чтобы сократить размер HTML-тегов при передаче',
          'Чтобы заменить протокол TCP на UDP'
        ],
        answer: 1,
        explanation: 'Открытие нового TCP-соединения на каждый мелкий файл удваивало число сетевых задержек и сбрасывало окно перегрузки TCP. Переиспользование уже прогретого сокета заметно ускорило загрузку страниц.'
      },
      {
        q: '5. В чём оказалось главное узкое место классического интерфейса CGI (1993) при росте посещаемости?',
        options: [
          'CGI не поддерживал передачу параметров из HTML-форм',
          'CGI работал только с базой данных Oracle',
          'Скрипты CGI нельзя было писать на языках с динамической типизацией',
          'Веб-сервер порождал новый процесс ОС (fork/exec) на каждый входящий HTTP-запрос, сжигая CPU и память'
        ],
        answer: 3,
        explanation: 'Запуск отдельного процесса и интерпретатора на каждый клик работал на десятке запросов в минуту, но обрушивал сервер под нагрузкой. В ответ появились FastCGI, встроенные модули (mod_php) и долгоживущие серверы приложений.'
      },
      {
        q: '6. Почему отсутствие состояния (stateless) в HTTP упростило масштабирование веба, но потребовало придумать Cookie?',
        options: [
          'Каждый запрос независим, поэтому его может обработать любой сервер или кэш, но для логина и корзины браузеру пришлось присылать идентификатор сессии в каждом запросе заново',
          'Серверы HTTP физически не имели оперативной памяти для хранения переменных',
          'Протокол TCP стирает все заголовки между пакетами одного соединения',
          'Cookie нужны были для сжатия картинок JPEG на стороне клиента'
        ],
        answer: 0,
        explanation: 'Stateless-природа HTTP сделала простым кэширование и горизонтальное масштабирование. Но бизнес-логике понадобилась память о пользователе, поэтому в 1994 году Netscape добавил механизм Cookie.'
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
