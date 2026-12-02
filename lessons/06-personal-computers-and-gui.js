window.ITH_LESSONS['06-personal-computers-and-gui'] = {
  lead: 'К середине 1970-х компьютеры уже умели работать с десятками терминалов, но оставались инструментами для избранных инженеров. За пятнадцать лет три компании — Xerox, Apple и IBM (вместе с Microsoft) — сломали этот барьер и перенесли вычисления на каждый письменный стол.',
  html: `
    <section class="lesson-section">
      <h2 id="cli-wall">Стена командной строки: почему компьютеры боялись обычных людей</h2>
      <p>В 1973 году, чтобы просто поправить абзац текста или сложить таблицу чисел на мини-компьютере, человеку приходилось запоминать десятки текстовых команд, флагов и синтаксис строковых редакторов вроде <code>ed</code>. Опечатался в ключе — получил молчаливую ошибку или потерял файл. Для системного программиста Bell Labs командная строка оставалась идеальным инструментом, но для бухгалтера, дизайнера или редактора газеты порог входа выглядел стеной.</p>
      <p>Мешала и экономика. Даже «маленький» мини-компьютер DEC PDP-11 стоил десятки тысяч долларов, поэтому машины делили между десятками пользователей через терминалы (time-sharing). Никто из крупных производителей мейнфреймов всерьёз не верил, что отдельный компьютер понадобится одному человеку. Глава DEC Кен Олсен в 1977 году обронил фразу, ставшую хрестоматийной: он не видел причин, зачем кому-то держать компьютер дома.</p>
    </section>

    <section class="lesson-section">
      <h2 id="xerox-alto">Xerox Alto (1973): будущее, которое собрали на десять лет раньше срока</h2>
      <p>В 1970 году корпорация Xerox, разбогатевшая на копировальных аппаратах, открыла исследовательский центр <strong>Xerox PARC</strong> в Пало-Альто. Задача звучала амбициозно: придумать «архитектуру информации» для офиса будущего, пока бумага не ушла в прошлое. Туда собрали звёздную команду — Алана Кея, Батлера Лэмпсона, Чака Такера, Роберта Меткалфа и инженеров из лаборатории Дугласа Энгельбарта (того самого, кто в 1968 году на «Матери всех демо» впервые показал компьютерную мышь и гипертекст).</p>
      <p>В 1973 году в PARC включили первый <strong>Xerox Alto</strong>. По меркам своего времени эта машина выглядела пришельцем из другого десятилетия: вместо разделения времени один процессор обслуживал <em>ровно одного человека</em>, а вместо текстового терминала перед ним стоял вертикальный растровый монитор (606×808 пикселей), способный рисовать любой шрифт, окна и графику прямо по точкам.</p>
      <p>На Alto впервые сошлись вместе пять изобретений, которыми мы пользуемся до сих пор: графический интерфейс с перекрывающимися окнами и иконками (GUI), компьютерная мышь, редактор принципа <strong>WYSIWYG</strong> («что видишь на экране, то получишь на бумаге», программа Bravo), локальная сеть <strong>Ethernet</strong> (Боб Меткалф, 2.94 Мбит/с по коаксиальному кабелю) и <strong>лазерный принтер</strong> (Гэри Старквезер).</p>

      <div class="widget-card" id="altoArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия Xerox Alto (1973): пять технологий из одного кабинета</div>
            <div class="widget-subtitle">Кликните по любому узлу, чтобы увидеть его механику и судьбу в индустрии</div>
          </div>
          <span class="badge badge-cobalt">Xerox PARC · 1973</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 230" role="img" aria-label="Схема компонентов персональной рабочей станции Xerox Alto">
              <defs>
                <marker id="l06Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="158" y1="86" x2="212" y2="86" marker-end="url(#l06Arrow)" />
                <line class="svg-arrow" x1="366" y1="86" x2="418" y2="86" marker-end="url(#l06Arrow)" />
                <line class="svg-arrow" x1="564" y1="86" x2="614" y2="86" marker-end="url(#l06Arrow)" />
                <line class="svg-arrow" x1="289" y1="126" x2="289" y2="154" marker-end="url(#l06Arrow)" />
                <line class="svg-arrow" x1="491" y1="126" x2="491" y2="154" marker-end="url(#l06Arrow)" />
              </g>

              <g class="svg-node active" data-node="mouse" tabindex="0">
                <rect x="20" y="50" width="136" height="72" rx="10" />
                <text class="node-label" x="88" y="80" text-anchor="middle">Мышь (3 кн.)</text>
                <text class="node-sub" x="88" y="100" text-anchor="middle">Указатель X/Y</text>
              </g>

              <g class="svg-node" data-node="gui" tabindex="0">
                <rect x="214" y="50" width="150" height="72" rx="10" />
                <text class="node-label" x="289" y="80" text-anchor="middle">Bitmap Display</text>
                <text class="node-sub" x="289" y="100" text-anchor="middle">606×808 · BitBlt</text>
              </g>

              <g class="svg-node" data-node="smalltalk" tabindex="0">
                <rect x="214" y="156" width="150" height="54" rx="10" />
                <text class="node-label" x="289" y="180" text-anchor="middle">Smalltalk и ООП</text>
                <text class="node-sub" x="289" y="198" text-anchor="middle">Окна как объекты</text>
              </g>

              <g class="svg-node" data-node="eth" tabindex="0">
                <rect x="420" y="50" width="142" height="72" rx="10" />
                <text class="node-label" x="491" y="80" text-anchor="middle">Ethernet (LAN)</text>
                <text class="node-sub" x="491" y="100" text-anchor="middle">2.94 Мбит/с · CSMA/CD</text>
              </g>

              <g class="svg-node" data-node="wysiwyg" tabindex="0">
                <rect x="420" y="156" width="142" height="54" rx="10" />
                <text class="node-label" x="491" y="180" text-anchor="middle">Bravo WYSIWYG</text>
                <text class="node-sub" x="491" y="198" text-anchor="middle">Прадед MS Word</text>
              </g>

              <g class="svg-node" data-node="laser" tabindex="0">
                <rect x="616" y="50" width="144" height="72" rx="10" />
                <text class="node-label" x="688" y="80" text-anchor="middle">Лазерный принтер</text>
                <text class="node-sub" x="688" y="100" text-anchor="middle">Точная печать страниц</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="altoInspector"></div>
        </div>
      </div>

      <div class="callout callout-trap">
        <div class="callout-title">Почему Xerox не заработал на собственных изобретениях</div>
        <p>В 1973 году себестоимость одного Alto превышала $10 000–$18 000 (в рознице — как новый дом), а руководство Xerox в Нью-Йорке защищало главный бизнес — продажу и аренду копиров. Когда в 1981 году компания наконец выпустила коммерческую систему Xerox Star за $16 595, она оказалась закрытой, медленной и слишком дорогой. А за два года до этого, в декабре 1979-го, Xerox показала Alto Стиву Джобсу в обмен на право купить акции Apple до IPO. Джобс увидел не «дорогой офисный копир», а массовый потребительский продукт — и в 1984 году вышел Apple Macintosh за $2 495.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="ibm-pc-and-software">Открытая архитектура IBM PC, клоны и отделение софта от железа</h2>
      <p>Параллельно с революцией интерфейса случилась тихая революция в бизнес-модели IT. До 1981 года каждый производитель компьютеров (IBM, DEC, Apple) строил замкнутую вертикаль: свой процессор, свои платы, своя операционная система. Купил железо — привязан к одному поставщику.</p>
      <p>В 1980 году гигант IBM увидел стремительный взлёт Apple II и решил выпустить собственный персональный компьютер за рекордно короткий срок — один год. Чтобы не увязнуть в корпоративной бюрократии, инженер <strong>Дон Эстридж</strong> в Бока-Ратоне (Флорида) получил разрешение собрать <strong>IBM PC 5150 (август 1981)</strong> из готовых покупных деталей:</p>
      <ul>
        <li>Микропроцессор купили у <strong>Intel (8088)</strong>.</li>
        <li>Операционную систему лицензировали у крошечной тогда компании <strong>Microsoft (PC-DOS / MS-DOS)</strong> — причём Билл Гейтс настоял на праве продавать ту же ОС другим производителям, а сам код предварительно выкупил у Тима Патерсона (86-DOS) за $50–75 тысяч.</li>
        <li>Схемы материнской платы и разъёмы расширения (шина ISA) опубликовали открыто, чтобы сторонние фирмы выпускали видеокарты, модемы и звуковые платы.</li>
      </ul>
      <p>Единственной закрытой деталью IBM оставила микропрограмму загрузки <strong>BIOS</strong>, надеясь, что авторское право защитит её от копирования. Но уже в 1982 году инженеры <strong>Compaq</strong> применили юридически безупречный метод <em>clean-room reverse engineering</em>: одна команда описала поведение BIOS на бумаге, а вторая, никогда не видевшая кода IBM, написала совместимый BIOS с нуля. Плотину прорвало. Рынок захлестнули десятки производителей дешёвых «IBM PC-совместимых» клонов.</p>
      <p>Железо превратилось в взаимозаменяемый товар с тонкой маржой (commodity), а главная прибыль и власть в индустрии перетекли к двум монополистам стандарта — <strong>Intel</strong> (архитектура x86) и <strong>Microsoft</strong> (MS-DOS, а затем Windows 3.1 и Windows 95). Впервые в истории софт отделился от железа в самостоятельный многомиллиардный бизнес.</p>

      <div class="widget-card" id="pcStrategyWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три стратегии эпохи ПК (1973–1995): кто выиграл и почему</div>
            <div class="widget-subtitle">Сравните подходы Xerox, Apple и связки IBM PC + Microsoft</div>
          </div>
          <span class="badge badge-accent">Железо vs Софт</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="xerox">Xerox PARC (R&amp;D)</button>
            <button type="button" class="tab-btn" data-tab="apple">Apple (Вертикаль)</button>
            <button type="button" class="tab-btn" data-tab="ibm">IBM PC + Клоны + Microsoft</button>
          </div>

          <div class="tab-panel active" data-panel="xerox">
            <p><strong>Ставка:</strong> передовая наука и идеальная станция целиком «всё в одном» для корпораций.</p>
            <p><strong>Итог:</strong> собрали почти все технологии будущего ПК, но не вывели доступный продукт на массовый рынок. Заработали больше всего на лазерных принтерах, а рынок ПК ушёл другим.</p>
          </div>
          <div class="tab-panel" data-panel="apple">
            <p><strong>Ставка:</strong> жёсткий контроль и железа, и ОС (Macintosh, 1984) ради целостного пользовательского опыта без возни с драйверами.</p>
            <p><strong>Итог:</strong> высокая цена и закрытость отдали >90% доли ПК-рынка в 1990-х Windows-клонам, но спустя 20 лет та же вертикальная интеграция принесла Apple триумф с iPhone и процессорами Apple Silicon.</p>
          </div>
          <div class="tab-panel" data-panel="ibm">
            <p><strong>Ставка:</strong> открытые спецификации шины + покупка процессора (Intel) и ОС (Microsoft) на стороне.</p>
            <p><strong>Итог:</strong> стандарт x86 + Windows захватил планету благодаря конкуренции сотен производителей железа. Сама IBM потеряла контроль над собственным стандартом и в 2005 году продала ПК-подразделение компании Lenovo.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="event-loop-ui">Событийный цикл UI (Event Loop): переворот логики программ</h2>
      <p>Появление мыши, окон и нескольких кнопок на одном экране сломало привычный способ писать код. Классическая консольная программа 1970-х была линейным сценарием: «спроси имя → подожди Enter → спроси сумму → напечатай итог». Программа диктовала человеку, в каком порядке действовать.</p>
      <p>В графическом интерфейсе (Smalltalk, Macintosh Toolbox, Windows 3.1, а позже браузерный JavaScript) человек в любую миллисекунду может нажать кнопку меню, потащить окно за заголовок, прокрутить текст или нажать клавишу. Контроль перевернулся (<strong>Inversion of Control</strong>): теперь не ваша программа опрашивает пользователя, а ОС складывает все действия в <strong>очередь событий (Event Queue)</strong>, а приложение крутит бесконечный <strong>событийный цикл (Event Loop)</strong>:</p>
      <ol>
        <li>Забрать очередное событие из очереди (<code>WM_LBUTTONDOWN</code>, <code>KeyPress</code>, <code>TimerTick</code>).</li>
        <li>Передать его зарегистрированному обработчику (callback) нужного окна или кнопки.</li>
        <li>Если обработчик изменил состояние, пометить нужный прямоугольник экрана «грязным» (dirty rect) и перерисовать кадр до истечения бюджета кадра (~16.6 мс для 60 FPS).</li>
      </ol>
      <p>Именно здесь родилась классическая проблема замороженного окна («Программа не отвечает»): если программист запускает долгую операцию (чтение огромного файла или синхронный сетевой запрос) прямо внутри обработчика клика, цикл событий встаёт — окно не может ни перерисоваться, ни отреагировать на нажатие крестика.</p>

      <div class="widget-card" id="eventLoopWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Инспектор событийного цикла GUI (Event Loop · 60 FPS)</div>
            <div class="widget-subtitle">Отправляйте события в очередь и смотрите, как тяжёлый обработчик замораживает интерфейс</div>
          </div>
          <span class="badge badge-emerald" id="elStatusBadge">60 FPS · Отзывчивый UI</span>
        </div>
        <div class="widget-body">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px;" id="elActionBar">
            <button type="button" class="btn btn-sm btn-secondary" data-ev="click">+ Клик кнопки (2 мс)</button>
            <button type="button" class="btn btn-sm btn-secondary" data-ev="key">+ Ввод символа (1 мс)</button>
            <button type="button" class="btn btn-sm btn-secondary" data-ev="drag">+ Перетаскивание окна (5 мс)</button>
            <button type="button" class="btn btn-sm btn-secondary" data-ev="heavy" style="border-color: var(--rose); color: var(--rose);">+ Синхронный диск в UI-потоке (450 мс!)</button>
            <button type="button" class="btn btn-sm btn-primary" id="elTickBtn">Обработать 1 событие</button>
            <button type="button" class="btn btn-sm btn-secondary" id="elClearBtn">Сброс</button>
          </div>

          <div class="calc-metrics" id="elMetrics"></div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 12px 0;">
            <div style="padding: 12px; border-radius: 8px; background: var(--bg); border: 1px solid var(--border);">
              <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px;">Очередь событий (Event Queue)</div>
              <div id="elQueueView" style="font-family: var(--font-mono); font-size: 12.5px; color: var(--text-secondary);"></div>
            </div>
            <div style="padding: 12px; border-radius: 8px; background: var(--bg); border: 1px solid var(--border);">
              <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px;">Лог цикла событий (Main Thread)</div>
              <div id="elLogView" style="font-family: var(--font-mono); font-size: 12px; color: var(--text-secondary); max-height: 120px; overflow-y: auto;"></div>
            </div>
          </div>

          <div class="calc-verdict" id="elVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по эре ПК и GUI</h2>
      <p>Проверьте, как технологии Xerox PARC, открытая шина IBM PC и событийный цикл сформировали рынок персональных компьютеров.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 6</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Эпохе 2 (Урок 7)</h2>
      <p>К началу 1990-х персональные компьютеры стояли уже в миллионах офисов и домов. Но сами по себе эти машины оставались изолированными островами: чтобы передать файл коллеге в другой город, записывали дискету и отправляли почтой или дозванивались по дорогой телефонной линии.</p>
      <p>Параллельно, начиная ещё с 1960-х, военные и университетские инженеры решали совершенно иную задачу — как связать компьютеры разных городов в отказоустойчивую сеть. В <strong>Уроке 7</strong> открываем Эпоху 2: почему телефонная модель с выделенными каналами провалилась для компьютерного трафика и как родилась <strong>коммутация пакетов и ARPANET</strong>.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и сравните два мира: <em>событийный цикл настольного GUI 1980-х (Macintosh / Windows) и событийный цикл браузера (JavaScript) или Node.js сегодня.</em> Почему правило «никогда не блокируй главный поток на 500 мс» одинаково критично и для окна Excel, и для сервера на Node.js?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Michael Hiltzik — «Dealers of Lightning: Xerox PARC and the Dawn of the Computer Age» (1999)</strong> — подробная хроника того, как в Xerox PARC собрали Alto, Ethernet и лазерный принтер.</li>
        <li><strong>Butler Lampson — «Why Alto?» (1972)</strong> — внутренняя записка в PARC, обосновывающая переход от разделения времени к персональной машине.</li>
        <li><strong>Douglas Engelbart — «The Mother of All Demos» (1968)</strong> — легендарная 90-минутная демонстрация мыши, видеосвязи, совместного редактирования и гипертекста.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Xerox Alto SVG Inspector */
    const altoNodes = {
      mouse: {
        title: 'Компьютерная мышь (Дуглас Энгельбарт → Xerox PARC)',
        speed: 'Прямое указание вместо команд',
        role: 'Переводит движение руки по столу в координаты курсора (X, Y). Вместо набора команды удаления 4-го слова в 12-й строке пользователь просто щёлкает по слову.',
        history: 'Энгельбарт изобрёл деревянную мышь в SRI в 1964 году; инженеры Xerox PARC заменили колёсики на шарик, а позже Apple сократила число кнопок с трёх до одной для простоты обучения.',
        consequence: 'Мышь сняла барьер запоминания команд и открыла компьютеры миллионам непрограммистов — а спустя 35 лет логично эволюционировала в сенсорный экран iPhone.'
      },
      gui: {
        title: 'Растровый дисплей (Bitmap Display 606×808) и операция BitBlt',
        speed: 'Каждый пиксель = 1 бит в RAM',
        role: 'Старые терминалы умели выводить только 24 строки фиксированных символов из ПЗУ. В Alto весь экран лежал в оперативной памяти как массив пикселей, а операция BitBlt (Дэн Ингаллс) быстро копировала прямоугольники — окна, курсор и шрифты.',
        history: 'Выделить под экран половину всей доступной RAM в 1973 году казалось расточительством, но именно это сделало возможными шрифты разного кегля и графику.',
        consequence: 'Из операции BitBlt выросли 2D-ускорители, оконные композиторы (Quartz, DWM, Wayland) и первые видеокарты.'
      },
      smalltalk: {
        title: 'Язык Smalltalk и архитектура MVC (Алан Кей)',
        speed: 'Всё есть объект',
        role: 'Каждое окно, полоса прокрутки и кнопка в Smalltalk-72/80 проектировались как независимые объекты, обменивающиеся сообщениями. Отсюда же родился паттерн Model-View-Controller (Трюгве Реенскауг, 1979).',
        history: 'Алан Кей хотел создать среду, в которой даже дети смогут программировать свой персональный планшет (концепт Dynabook).',
        consequence: 'Идеи Smalltalk напрямую сформировали Objective-C (NeXT / macOS / iOS), Ruby, Java и современные UI-фреймворки.'
      },
      eth: {
        title: 'Локальная сеть Ethernet (Боб Меткалф, 1973)',
        speed: '2.94 Мбит/с (сегодня до 800 Гбит/с)',
        role: 'Если у каждого в офисе свой компьютер Alto, им нужно делиться файлами и печатать на общем лазерном принтере. Меткалф связал машины общим кабелем с простым правилом CSMA/CD: слушай эфир, передавай, при столкновении подожди случайную паузу.',
        history: 'Вдохновлена радиосетью ALOHAnet на Гавайях. Позже Intel, DEC и Xerox открыли стандарт Ethernet (DIX), сделав его бесплатным для всей индустрии.',
        consequence: 'Ethernet победил проприетарную сеть IBM Token Ring и стал базовым стандартом локальных сетей и дата-центров на полвека.'
      },
      wysiwyg: {
        title: 'Редактор Bravo — рождение WYSIWYG (Чарльз Симони)',
        speed: 'What You See Is What You Get',
        role: 'Первый текстовый редактор, который сразу показывал жирный шрифт, курсив, поля и вёрстку точно так, как они выйдут на бумаге, без ручных кодов разметки вроде troff.',
        history: 'Автор Bravo Чарльз Симони в 1981 году перешёл в Microsoft и возглавил разработку Microsoft Word и Excel — перенеся ДНК Xerox PARC на сотни миллионов ПК.',
        consequence: 'Офисные пакеты (Word, Excel, PageMaker) стали главным поводом для бизнеса массово закупать персональные компьютеры.'
      },
      laser: {
        title: 'Лазерный принтер (Гэри Старквезер, 1969–1975)',
        speed: 'Точная печать любой графики',
        role: 'Модифицированный копир Xerox, где лазерный луч рисовал на барабане произвольный растровый образ страницы прямо из памяти компьютера.',
        history: 'Единственное изобретение Xerox PARC, на котором сама Xerox заработала миллиарды долларов (линейка Xerox 9700).',
        consequence: 'В паре с Macintosh и языком PostScript (Adobe) лазерные принтеры в 1985 году породили революцию настольных издательств (Desktop Publishing).'
      }
    };

    const altoInspector = rootEl.querySelector('#altoInspector');
    const altoSvgNodes = rootEl.querySelectorAll('#altoArchWidget .svg-node');
    function renderAlto(key) {
      const info = altoNodes[key];
      if (!info || !altoInspector) return;
      altoSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      altoInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.speed}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">История создания</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Влияние на индустрию</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    altoSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderAlto(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderAlto(node.dataset.node);
        }
      });
    });
    renderAlto('mouse');

    /* 2. PC Strategy Tabs */
    const stratTabs = rootEl.querySelector('#pcStrategyWidget');
    if (stratTabs) {
      const buttons = stratTabs.querySelectorAll('.tab-btn');
      const panels = stratTabs.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 3. Interactive GUI Event Loop Inspector */
    const elWidget = rootEl.querySelector('#eventLoopWidget');
    if (elWidget) {
      const evSpecs = {
        click: { name: 'MouseClick', costMs: 2, desc: 'Обработчик кнопки обновил счётчик и пометил область на перерисовку.' },
        key: { name: 'KeyDown("A")', costMs: 1, desc: 'Символ вставлен в буфер редактора, курсор сдвинут на 1 глиф.' },
        drag: { name: 'WindowMove', costMs: 5, desc: 'Композитор пересчитал координаты окна и выполнил BitBlt.' },
        heavy: { name: 'SyncDiskRead()', costMs: 450, desc: 'Блокирующее чтение диска прямо в UI-потоке заморозило очередь на 450 мс!' }
      };

      let queue = [
        { ...evSpecs.click },
        { ...evSpecs.key },
        { ...evSpecs.drag }
      ];
      let logs = ['Цикл событий запущен. Бюджет одного кадра при 60 FPS = 16.6 мс.'];
      let lastCostMs = 2;
      let droppedFrames = 0;

      const badgeEl = elWidget.querySelector('#elStatusBadge');
      const metricsEl = elWidget.querySelector('#elMetrics');
      const queueEl = elWidget.querySelector('#elQueueView');
      const logEl = elWidget.querySelector('#elLogView');
      const verdictEl = elWidget.querySelector('#elVerdict');

      function renderEl() {
        const queuedCostMs = queue.reduce((s, e) => s + e.costMs, 0);
        const isBlocked = lastCostMs > 16.6 || queue.some((e) => e.costMs > 16.6);
        const effFps = lastCostMs <= 16.6 ? 60 : Math.max(2, Math.round(1000 / lastCostMs));

        badgeEl.className = lastCostMs > 100 ? 'badge badge-rose' : isBlocked ? 'badge badge-accent' : 'badge badge-emerald';
        badgeEl.textContent = lastCostMs > 100 ? `Фриз UI! (${effFps} FPS)` : isBlocked ? 'Опасное событие в очереди' : '60 FPS · Отзывчивый UI';

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Последний обработчик</div>
            <div class="metric-value">${lastCostMs} мс</div>
            <div class="metric-hint">бюджет 60 FPS: 16.6 мс</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Событий в очереди</div>
            <div class="metric-value">${queue.length}</div>
            <div class="metric-hint">суммарный вес: ${queuedCostMs} мс</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Пропущено кадров</div>
            <div class="metric-value">${droppedFrames}</div>
            <div class="metric-hint">эффективный FPS: ${effFps}</div>
          </div>
        `;

        queueEl.innerHTML =
          queue.length > 0
            ? queue.map((e, i) => `<div>${i + 1}. <strong>${e.name}</strong> (${e.costMs} мс)</div>`).join('')
            : '<div style="color: var(--text-muted);">Очередь пуста — UI-поток спит до следующего события (0% CPU).</div>';

        logEl.innerHTML = logs.slice(-5).map((l) => `<div style="margin-bottom: 4px;">${l}</div>`).join('');

        if (lastCostMs > 100) {
          verdictEl.innerHTML = `<strong>Почему окно «зависло»:</strong> обработчик <code>SyncDiskRead()</code> занял ${lastCostMs} мс (пропущено ${Math.floor(lastCostMs / 16.6)} кадров!). Пока он не вернёт управление, цикл событий не может даже перерисовать окно или обработать клик по кнопке отмены. Решение: вынести I/O в фоновый поток или асинхронный вызов.`;
        } else {
          verdictEl.innerHTML = `<strong>Здоровая работа Event Loop:</strong> каждый обработчик укладывается в единицы миллисекунд (&lt; 16.6 мс), быстро возвращает управление циклу, а когда событий нет, поток засыпает и не жжёт CPU. Попробуйте добавить <em>Синхронный диск (450 мс)</em> и нажать «Обработать».`;
        }
      }

      elWidget.querySelectorAll('#elActionBar [data-ev]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const spec = evSpecs[btn.dataset.ev];
          if (!spec) return;
          if (queue.length < 10) {
            queue.push({ ...spec });
            logs.push(`+ В очередь добавлено: ${spec.name} (${spec.costMs} мс)`);
          } else {
            logs.push('Очередь заполнена (макс. 10) — нажмите «Обработать 1 событие».');
          }
          renderEl();
        });
      });

      elWidget.querySelector('#elTickBtn').addEventListener('click', () => {
        if (queue.length === 0) {
          lastCostMs = 0;
          logs.push('Тик: очередь пуста, поток ждёт прерывания от мыши/клавиатуры.');
        } else {
          const ev = queue.shift();
          lastCostMs = ev.costMs;
          if (ev.costMs > 16.6) droppedFrames += Math.floor(ev.costMs / 16.6);
          logs.push(`→ Обработано ${ev.name} (${ev.costMs} мс): ${ev.desc}`);
        }
        renderEl();
      });

      elWidget.querySelector('#elClearBtn').addEventListener('click', () => {
        queue = [{ ...evSpecs.click }, { ...evSpecs.key }];
        logs = ['Очередь и счётчик кадров сброшены.'];
        lastCostMs = 2;
        droppedFrames = 0;
        renderEl();
      });

      renderEl();
    }

    /* 4. Quiz (answers distributed: [1, 0, 3, 2, 1, 0]) */
    const quizData = [
      {
        q: '1. Какую фундаментальную идею впервые воплотил Xerox Alto (1973) в противовес университетским мейнфреймам своего времени?',
        options: [
          'Запуск сотен пользователей на одном процессоре через телетайпы',
          'Личный компьютер с растровым экраном (пиксели в RAM), мышью, окнами GUI и локальной сетью Ethernet для одного человека',
          'Отказ от оперативной памяти в пользу хранения программ на перфокартах',
          'Переход на веб-браузеры и облачные приложения'
        ],
        answer: 1,
        explanation: 'Alto объединил персональный процессор, bitmap-дисплей, мышь, объектный Smalltalk, Ethernet и лазерный принтер — задав шаблон ПК на десятилетия вперёд.'
      },
      {
        q: '2. Как открытая архитектура IBM PC (1981) и появление клонов вроде Compaq изменили экономику IT?',
        options: [
          'Железо превратилось в конкурентный товар с низкой маржой, а основная прибыль и контроль стандарта перетекли к поставщикам ОС (Microsoft) и процессоров (Intel)',
          'IBM стала единственным монопольным производителем ПК до конца 1990-х',
          'Операционные системы перестали продаваться отдельно от компьютеров',
          'Все производители клонов были вынуждены перейти на архитектуру Apple Macintosh'
        ],
        answer: 0,
        explanation: 'Clean-room клонирование BIOS позволило десяткам фирм собирать совместимые ПК, а Билл Гейтс сохранил право лицензировать MS-DOS всем этим производителям.'
      },
      {
        q: '3. Как компании Compaq удалось легально создать первый 100%-совместимый клон IBM PC в 1982 году?',
        options: [
          'Compaq выкупила патенты у Xerox PARC',
          'Compaq переписала всю операционную систему MS-DOS с нуля',
          'IBM подарила исходный код своего BIOS всем желающим',
          'Через «чистую комнату» (clean-room reverse engineering): одна группа описала спецификацию поведения BIOS, а вторая, не видевшая кода IBM, написала новую реализацию с нуля'
        ],
        answer: 3,
        explanation: 'Юридическая «чистая комната» позволила воспроизвести полную совместимость без нарушения авторского права на исходный код IBM BIOS.'
      },
      {
        q: '4. Чем архитектура программы с графическим интерфейсом (Event Loop) принципиально отличается от линейного консольного скрипта?',
        options: [
          'В GUI-программах нельзя использовать циклы while и условные операторы if',
          'GUI-программы всегда выполняются напрямую в Ring 0 ядра ОС',
          'Происходит инверсия управления: не программа диктует порядок шагов, а бесконечный цикл выбирает события пользователя из очереди и вызывает обработчики',
          'GUI-программы вообще не используют оперативную память'
        ],
        answer: 2,
        explanation: 'Пользователь может нажать любую кнопку в любой момент, поэтому приложение пассивно ждёт событий из очереди ОС и коротко реагирует на каждое.'
      },
      {
        q: '5. Почему в графическом приложении (и в браузере) долгое синхронное чтение файла или расчёт на 2 секунды внутри обработчика клика приводит к надписи «Не отвечает»?',
        options: [
          'Потому что видеокарта автоматически выключает монитор при нагрузке',
          'Потому что главный поток занят расчётом и не возвращается в цикл событий — окно не может обработать ни новые клики, ни запросы ОС на перерисовку',
          'Потому что мышь перестаёт отправлять электрические сигналы процессору',
          'Потому что операционная система запрещает читать файлы больше 1 МБ из GUI'
        ],
        answer: 1,
        explanation: 'Пока обработчик не завершится, очередь событий стоит. Поэтому любые долгие операции выносят в фоновые потоки или асинхронный I/O.'
      },
      {
        q: '6. Зачем инженеры Xerox PARC придумали Ethernet (Боб Меткалф, 1973)?',
        options: [
          'Чтобы множество персональных компьютеров Alto в одном здании могли обмениваться файлами и отправлять документы на общий лазерный принтер по недорогому кабелю',
          'Чтобы заменить межконтинентальные спутники связи для ARPANET',
          'Чтобы соединять процессор с кэшем L1 внутри одного кристалла',
          'Чтобы передавать аналоговый голосовой сигнал по телефонным проводам'
        ],
        answer: 0,
        explanation: 'Отказ от одного общего мейнфрейма в пользу персональных машин немедленно породил задачу их объединения в локальную сеть — так появился Ethernet.'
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
