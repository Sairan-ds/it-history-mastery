window.ITH_LESSONS['11-browser-wars-and-javascript'] = {
  lead: 'Язык, который написали в спешке за десять дней ради проверки форм в браузере Netscape, стал самой распространённой средой исполнения на планете. Это случилось вопреки его странностям — благодаря жёсткой обратной совместимости веба и инженерному чуду движка V8.',
  html: `
    <section class="lesson-section">
      <h2 id="dead-pages-wall">Стена 1995 года: модем, мёртвые страницы и война браузеров</h2>
      <p>Весной 1995 года веб всё ещё оставался стопкой статичных анкет. Чтобы проверить, заполнил ли пользователь поле email или верно ли ввёл индекс, браузер отправлял форму по телефонному модему (14.4–28.8 Кбит/с) на сервер, ждал ответа CGI-скрипта пять секунд и перезагружал всю страницу целиком. На фоне десктопных программ под Windows 95 это выглядело мучительно медленно.</p>
      <p>Внутри компании <strong>Netscape</strong>, которая тогда контролировала около 80% рынка браузеров, понимали угрозу: Microsoft уже готовила собственный Internet Explorer, встроенный прямо в Windows. Сооснователь Netscape Марк Андриссен хотел превратить браузер в кроссплатформенную операционную систему, чтобы ослабить монополию Microsoft. Для «тяжёлых» компонентов Netscape заключила союз с Sun Microsystems вокруг апплетов Java. Но для веб-дизайнеров и мелкой логики на странице требовался лёгкий «клей» — язык, который можно вставить прямо в HTML-тег.</p>
      <p>В мае 1995 года программист <strong>Брендан Эйх</strong> получил заказ сделать прототип такого языка к ближайшему релизу Netscape Navigator 2.0. На реализацию ушло <strong>10 дней</strong>. Эйх хотел встроить в браузер диалект Scheme с функциями первого класса и прототипное наследование из языка Self, но руководство потребовало «чтобы внешне выглядело как Java» и ради маркетинга переименовало рабочий <em>Mocha → LiveScript</em> в <strong>JavaScript</strong>.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Откуда взялись знаменитые странности JS</div>
        <p>За десять дней не было времени на формальную проверку спецификации. В релиз ушли поспешные решения: оператор нестрогого равенства <code>==</code> со сложными правилами приведения типов, тег-баг в C-реализации, из-за которого <code>typeof null === "object"</code>, и объект <code>Date</code>, буквально скопированный со сломанного класса <code>java.util.Date</code> из Java 1.0 (где месяцы считаются с нуля, а дни — с единицы).</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="dom-wars-and-compat">Война DOM, эпоха jQuery и железное правило «Don't break the web»</h2>
      <p>Microsoft ответила в 1996 году, сделав реверс-инжиниринг JavaScript и выпустив его клон под именем <strong>JScript</strong> в Internet Explorer 3. Чтобы остановить раскол, Netscape отнесла спецификацию в европейскую организацию стандартизации ECMA — так в 1997 году появился стандарт <strong>ECMAScript</strong>.</p>
      <p>Но сам язык оказался лишь половиной беды. Программы в браузере меняют страницу через <strong>DOM (Document Object Model)</strong> — дерево HTML-элементов. В конце 1990-х Netscape 4 и Internet Explorer 4–6 реализовали DOM по-разному: разные способы искать элементы, разные модели событий (<code>addEventListener</code> против <code>attachEvent</code>), разная обработка <code>XMLHttpRequest</code> и расчёта ширины блоков.</p>
      <p>Разработчики тратили половину времени на ветвления <code>if (document.all) ... else ...</code>. Ситуацию в 2006 году спас <strong>Джон Резиг</strong>, выпустивший библиотеку <strong>jQuery</strong>. Она спрятала зоопарк несовместимостей IE6, Firefox и Safari за коротким API вроде <code>$('.btn').on('click', ...)</code>. Её провальный предшественник и конкурент — технология <strong>Adobe Flash</strong> и <strong>Java-апплеты</strong> — пробовали обойти браузер через бинарные плагины, но проиграли из-за постоянных дыр безопасности, прожорливости батареи и отказа Apple пускать Flash на iPhone в 2007 году.</p>
      <p>Одновременно закрепился главный принцип эволюции веба: <strong>«Don't break the web»</strong>. В отличие от Python 2 → 3, браузеры не имеют права сломать сайт, написанный в 1997 году, потому что у пользователей нет выбора «запустить сайт в старой версии браузера». Поэтому ни один баг 1995 года (включая <code>typeof null</code>) не исправляют — сверху добавляют новые строгие инструменты (<code>===</code>, <code>let/const</code>, <code>'use strict'</code>), а старое поведение оставляют навечно.</p>

      <div class="widget-card" id="jsEraWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">От скрипта на 10 строк до универсального рантайма</div>
            <div class="widget-subtitle">Переключайте эпохи, чтобы увидеть, что мешало вебу на каждом шаге и как это обошли</div>
          </div>
          <span class="badge badge-accent">1995 → 2006 → 2008 → 2009</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="netscape">1995 · Netscape 2</button>
            <button type="button" class="tab-btn" data-tab="ie6">2001–2006 · IE6 и jQuery</button>
            <button type="button" class="tab-btn" data-tab="v8">2008 · Chrome и V8</button>
            <button type="button" class="tab-btn" data-tab="node">2009 · Node.js</button>
          </div>

          <div class="tab-panel active" data-panel="netscape">
            <p><strong>Задача эпохи:</strong> валидация полей форм и смена картинки при наведении мыши без обращения к серверу.</p>
            <p><strong>Ограничение:</strong> движок интерпретировал код построчно, без оптимизации. Скорость никого не волновала — скрипты занимали килобайт и выполнялись за миллисекунду.</p>
          </div>

          <div class="tab-panel" data-panel="ie6">
            <p><strong>Задача эпохи:</strong> после победы над Netscape доля IE6 дошла до ~95%, и Microsoft на 5 лет заморозила развитие браузера. Тем временем Gmail (2004) и Google Maps (2005) доказали, что в браузере можно делать полноценные приложения.</p>
            <p><strong>Прорыв снизу:</strong> библиотека jQuery сгладила различия DOM между браузерами, а проект Firefox вернул конкуренцию и заставил рынок снова развивать стандарты.</p>
          </div>

          <div class="tab-panel" data-panel="v8">
            <p><strong>Задача эпохи:</strong> сложные веб-приложения вроде Google Maps и Google Docs захлёбывались в медленных интерпретаторах JS — браузер буквально зависал на прокрутке карты.</p>
            <p><strong>Прорыв:</strong> Google нанял создателя оптимизирующих VM <strong>Ларса Бака</strong> (ранее работавшего над Self и HotSpot JVM). Движок <strong>V8</strong> перенёс идеи JIT-компиляции, скрытых классов и inline caches в JavaScript, ускорив его в 10–30 раз.</p>
          </div>

          <div class="tab-panel" data-panel="node">
            <p><strong>Задача эпохи:</strong> держать десятки тысяч одновременных сетевых соединений на сервере без тяжёлых потоков ОС (проблема C10K).</p>
            <p><strong>Прорыв:</strong> Райан Даль взял быстрый открытый V8, отвязал его от браузера и прикрутил неблокирующий цикл событий (<code>libuv</code> / <code>epoll</code>). Поскольку у JS исторически не было блокирующего I/O, модель <em>Event Loop</em> легла на сервер без переделки языка.</p>
          </div>

          <div style="margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--border);">
            <div style="font-size: 13px; font-weight: 700; margin-bottom: 8px;">Лаборатория «Don't break the web»: почему это нельзя починить</div>
            <div class="tabs-bar" id="quirkBtns" style="margin-bottom: 10px;">
              <button type="button" class="btn btn-sm btn-secondary" data-quirk="null">typeof null</button>
              <button type="button" class="btn btn-sm btn-secondary" data-quirk="smoosh">Array.includes (SmooshGate)</button>
              <button type="button" class="btn btn-sm btn-secondary" data-quirk="nan">NaN !== NaN</button>
              <button type="button" class="btn btn-sm btn-secondary" data-quirk="semicolon">ASI (авто-точка с запятой)</button>
            </div>
            <div id="quirkInfo" class="diagram-inspector" style="margin-top: 0;"></div>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="v8-magic">Как V8 разогнал динамический язык в десятки раз</h2>
      <p>До 2008 года считалось, что JavaScript обречён оставаться медленным. Причина крылась в его устройстве: в C++ или Java компилятор заранее знает, что у объекта <code>Point</code> поле <code>x</code> лежит со смещением 0 байт, а <code>y</code> — со смещением 8 байт. Чтение <code>p.x</code> сводится к одной машинной инструкции CPU.</p>
      <p>В JavaScript объект по спецификации ведёт себя как динамический словарь (хэш-таблица): в любой момент можно добавить новое свойство или удалить старое через <code>delete</code>. В старых движках каждое обращение <code>p.x</code> внутри цикла на миллион итераций превращалось в поиск строки <code>"x"</code> по хэш-таблице.</p>
      <p>Инженеры V8 (а вслед за ними SpiderMonkey в Firefox и JavaScriptCore в Safari) применили приём, проверенный ещё в 1990-х в языке Self: <strong>скрытые классы (Hidden Classes / Shapes / Maps)</strong> и <strong>встроенные кэши (Inline Caches, IC)</strong>:</p>
      <ul>
        <li><strong>Скрытый класс (Shape):</strong> пока объекты создаются одинаково (сначала добавили <code>x</code>, потом <code>y</code>), движок за кулисами приписывает им общую внутреннюю структуру — таблицу смещений, как в C++.</li>
        <li><strong>Inline Cache:</strong> в первый раз выполнив <code>p.x</code>, движок запоминает прямо в точке вызова: <em>«если у объекта форма C2, бери значение по смещению +8 байт, не ищи в словаре»</em>.</li>
        <li><strong>JIT-компиляция (TurboFan):</strong> горячие функции, которые вызываются тысячи раз с одинаковыми типами, компилируются напрямую в машинный код x86/ARM. Если внезапно прилетел объект другой формы — происходит деоптимизация (bailout) обратно в байткод.</li>
      </ul>

      <div class="widget-card" id="v8ExplorerWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Тренажёр V8: как форма объекта влияет на скорость JIT</div>
            <div class="widget-subtitle">Выберите паттерн работы с объектами и число итераций — посмотрите на состояние Inline Cache</div>
          </div>
          <span class="badge badge-cobalt" id="v8IcBadge">Monomorphic IC</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="v8ModeTabs" role="tablist">
            <button type="button" class="tab-btn active" data-v8="mono">Стабильная форма (Monomorphic)</button>
            <button type="button" class="tab-btn" data-v8="poly">Разный порядок полей (Polymorphic)</button>
            <button type="button" class="tab-btn" data-v8="dict">Удаление через delete (Dictionary)</button>
          </div>

          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="v8IterSlider">Число обращений <code>p.x + p.y</code> в горячем цикле</label>
                <span class="calc-field-val" id="v8IterVal">2 000 000 итераций</span>
              </div>
              <input type="range" id="v8IterSlider" min="1" max="10" step="1" value="2" />
            </div>
          </div>

          <div class="calc-metrics" id="v8Metrics"></div>
          <pre id="v8CodeSample" style="margin: 14px 0;"></pre>
          <div class="calc-verdict" id="v8Verdict"></div>
        </div>
      </div>

      <h3>Почему Node.js вообще стал возможен</h3>
      <p>Как только V8 превратил JavaScript в быстрый автономный движок с открытым исходным кодом, случился неожиданный побочный эффект. В 2009 году <strong>Райан Даль</strong> заметил, что у JavaScript нет встроенных синхронных библиотек для файлов и сокетов — из-за браузерного прошлого вся работа с событиями там изначально строилась на колбэках и одном потоке с очередью событий (Event Loop).</p>
      <p>В других языках (Python, Ruby, Java) старые библиотеки блокировали поток на каждом чтении с диска или из БД, поэтому перевести их на асинхронную модель было тяжело. В <strong>Node.js</strong> асинхронность оказалась единственным способом работы с первого дня. К тому же компании смогли нанимать разработчиков на одном языке для фронтенда и бэкенда, а менеджер пакетов <strong>npm</strong> быстро стал крупнейшим реестром библиотек в мире.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как исторические решения 1995–2009 годов объясняют сегодняшнее поведение браузеров и V8.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 11</div>
            <div class="widget-subtitle">6 вопросов о Netscape, DOM, V8 JIT, обратной совместимости и Node.js</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>Быстрый V8 и браузерные стандарты превратили веб-страницу в полноценную платформу для приложений. Но перенос логики и кода в браузер породил собственные проблемы:</p>
      <ol>
        <li><strong>Тяжёлые JS-бандлы и хаос зависимостей:</strong> в 2010-х сайты стали грузить мегабайты JavaScript ради показа текста, что позже породило TypeScript (возврат статических типов), сборщики (Webpack/Vite) и обратный маятник к Server-Side Rendering (Урок 23).</li>
        <li><strong>Потолок одного языка в браузере:</strong> для 3D-графики, видеоредакторов и Figma даже JIT-оптимизированного JS оказалось мало — в 2017 году в браузеры добавили бинарный байткод <strong>WebAssembly (Wasm)</strong>.</li>
        <li><strong>А где хранить данные всех этих приложений? (Эпоха 3, Урок 12):</strong> мы разобрали железо, ОС, сети, HTTP, TLS и браузер. Теперь переходим к слою, который пережил все языки и фреймворки, — к базам данных и тому, как человечество пришло к SQL.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и объясните коротко, как на собеседовании: <em>почему в JavaScript и Node.js тяжёлый синхронный цикл (например, парсинг гигантского JSON или криптография в главном потоке) полностью «вешает» интерфейс или перестаёт отвечать другим клиентам, хотя сетевые запросы обрабатываются тысячами одновременно?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Allen Wirfs-Brock &amp; Brendan Eich — «JavaScript: The First 20 Years» (HOPL IV, 2020)</strong> — подробная инженерная хроника от 10 дней в Netscape до ES6, написанная самими участниками.</li>
        <li><strong>Mathias Bynens &amp; Benedikt Meurer — «JavaScript engine fundamentals: Shapes and Inline Caches»</strong> — наглядный разбор скрытых классов и IC от команды V8.</li>
        <li><strong>Ryan Dahl — «Original Node.js Presentation» (JSConf EU 2009)</strong> — доклад, с которого начался серверный JavaScript.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Era Tabs */
    const eraWidget = rootEl.querySelector('#jsEraWidget');
    if (eraWidget) {
      const buttons = eraWidget.querySelectorAll('.tabs-bar[role="tablist"] .tab-btn');
      const panels = eraWidget.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 2. Quirks Inspector */
    const quirks = {
      null: {
        title: 'typeof null === "object"',
        badge: 'Баг из 1995 года',
        text: 'В первой реализации JS значения хранились с тегом типа в младших битах. Тег объекта был равен 000, а указатель null представлялся всеми нулями (0x00). Оператор typeof проверял тег и принимал null за объект. Позже комитет TC39 пробовал это исправить, но проверка показала, что ломается слишком много существующих сайтов.'
      },
      smoosh: {
        title: 'Array.prototype.includes вместо .contains (и flat вместо flatten)',
        badge: 'Совместимость со старыми библиотеками',
        text: 'В 2010-х комитет стандартизации хотел назвать новые методы массива .contains() и .flatten(). Оказалось, что популярная старая библиотека MooTools, всё ещё работающая на тысячах сайтов, уже дописала в прототип массивов свои методы с такими же именами и другим поведением. Пришлось переименовать стандартные методы в .includes() и .flat().'
      },
      nan: {
        title: 'NaN !== NaN (и 0.1 + 0.2 !== 0.3)',
        badge: 'Стандарт IEEE 754',
        text: 'Это не баг Эйха, а стандарт чисел с плавающей точкой IEEE 754 (64-битный double), который JS выбрал как единственный числовой тип в 1995 году ради простоты. По этому стандарту «не-число» (NaN) не равно даже самому себе, а десятичные дроби вроде 0.1 не представляются точно в двоичной системе.'
      },
      semicolon: {
        title: 'Автоматическая вставка точек с запятой (ASI)',
        badge: 'Снижение порога входа в 1995',
        text: 'Чтобы новички-верстальщики не получали синтаксическую ошибку из-за забытой «;», парсер сам дорисовывает точку с запятой на переносе строки. Из-за этого return, за которым идёт перенос строки и объект { a: 1 }, внезапно превращается в return; и возвращает undefined.'
      }
    };

    const quirkBtns = rootEl.querySelectorAll('#quirkBtns button');
    const quirkInfo = rootEl.querySelector('#quirkInfo');
    function renderQuirk(key) {
      const q = quirks[key];
      if (!q || !quirkInfo) return;
      quirkBtns.forEach((b) => {
        const active = b.dataset.quirk === key;
        b.classList.toggle('btn-primary', active);
        b.classList.toggle('btn-secondary', !active);
      });
      quirkInfo.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title" style="font-family: var(--font-mono); font-size: 14px;">${q.title}</div>
          <span class="badge badge-rose">${q.badge}</span>
        </div>
        <p style="margin: 0; font-size: 13.5px; color: var(--text-secondary);">${q.text}</p>
      `;
    }
    quirkBtns.forEach((b) => b.addEventListener('click', () => renderQuirk(b.dataset.quirk)));
    renderQuirk('null');

    /* 3. V8 Hidden Class & IC Speed Explorer */
    const v8Modes = {
      mono: {
        badge: 'Monomorphic IC (1 форма)',
        msPerMillion: 3.2,
        shapes: '1 цепочка: C0 → C1(x) → C2(x, y)',
        lookup: 'Смещение +8 / +16 байт (1 инструкция CPU)',
        code: `// Все объекты создаются в одном порядке полей\nfunction Point(x, y) {\n  this.x = x; // C0 -> C1\n  this.y = y; // C1 -> C2\n}\n// V8 запоминает смещения C2 и компилирует цикл в нативный код\nfor (let i = 0; i < N; i++) sum += arr[i].x + arr[i].y;`,
        verdict:
          '<strong>Максимальная скорость JIT:</strong> все объекты делят один скрытый класс <code>C2</code>. Inline Cache проверяет один указатель на форму и читает память по фиксированному смещению — почти со скоростью кода на C++.'
      },
      poly: {
        badge: 'Polymorphic IC (несколько форм)',
        msPerMillion: 11.8,
        shapes: 'Ветвление: C2(x,y) ≠ C4(y,x)',
        lookup: 'Таблица проверок нескольких форм в IC',
        code: `// Поля добавлены в разном порядке — это РАЗНЫЕ скрытые классы!\nconst p1 = { x: 1, y: 2 }; // C0 -> C1(x) -> C2(x, y)\nconst p2 = { y: 2, x: 1 }; // C0 -> C3(y) -> C4(y, x)\n// В точке чтения V8 вынужден перебирать список форм (Polymorphic/Megamorphic)`,
        verdict:
          '<strong>Потеря темпа в ~3–4×:</strong> с точки зрения программиста объекты одинаковы, но для V8 порядок создания полей разный, значит смещения в памяти не совпадают. При более чем 4 формах IC переходит в состояние <em>Megamorphic</em> и уходит в глобальную хэш-таблицу.'
      },
      dict: {
        badge: 'Dictionary Mode (Хэш-таблица)',
        msPerMillion: 38.5,
        shapes: 'Сброс в Slow Properties (Hash Map)',
        lookup: 'Поиск ключа в хэш-таблице на каждую итерацию',
        code: `// Оператор delete ломает компактную раскладку скрытого класса\nconst p = { x: 1, y: 2, tmp: 99 };\ndelete p.tmp; // V8 переводит объект в медленный режим словаря!\n// Лучше обнулять: p.tmp = undefined (форма сохраняется)`,
        verdict:
          '<strong>Деградация в ~10–12×:</strong> <code>delete</code> разрушает цепочку переходов скрытых классов. V8 переводит объект в режим словаря (dictionary mode), как в движках 1990-х: пропадают быстрые смещения и инлайнинг в TurboFan.'
      }
    };

    const v8Tabs = rootEl.querySelectorAll('#v8ModeTabs .tab-btn');
    const v8IterSlider = rootEl.querySelector('#v8IterSlider');
    const v8IterVal = rootEl.querySelector('#v8IterVal');
    const v8IcBadge = rootEl.querySelector('#v8IcBadge');
    const v8Metrics = rootEl.querySelector('#v8Metrics');
    const v8CodeSample = rootEl.querySelector('#v8CodeSample');
    const v8Verdict = rootEl.querySelector('#v8Verdict');

    let currentV8 = 'mono';

    function renderV8() {
      const cfg = v8Modes[currentV8];
      const millions = Number(v8IterSlider.value);
      const estMs = (cfg.msPerMillion * millions).toFixed(1);
      const slowdown = (cfg.msPerMillion / v8Modes.mono.msPerMillion).toFixed(1);

      v8IcBadge.textContent = cfg.badge;
      v8IterVal.textContent = `${millions} 000 000 итераций`;

      v8Metrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Оценка времени цикла</div>
          <div class="metric-value">~${estMs} мс</div>
          <div class="metric-hint">${slowdown === '1.0' ? 'базовая скорость (1×)' : `в ${slowdown}× медленнее мономорфного`}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Скрытые классы (Shapes)</div>
          <div class="metric-value" style="font-size: 13.5px;">${cfg.shapes}</div>
          <div class="metric-hint">внутреннее дерево форм V8</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Доступ к полю p.x</div>
          <div class="metric-value" style="font-size: 13.5px;">${cfg.lookup}</div>
          <div class="metric-hint">механика внутри CPU</div>
        </div>
      `;
      v8CodeSample.textContent = cfg.code;
      v8Verdict.innerHTML = cfg.verdict;
    }

    v8Tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentV8 = btn.dataset.v8;
        v8Tabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderV8();
      });
    });
    if (v8IterSlider) {
      v8IterSlider.addEventListener('input', renderV8);
      renderV8();
    }

    /* 4. Quiz (answers balanced: [3, 1, 0, 2, 0, 3]) */
    const quizData = [
      {
        q: '1. Какую практическую боль 1995 года должен был снять JavaScript в браузере Netscape Navigator 2?',
        options: [
          'Обучение нейросетей на видеокартах пользователя',
          'Замена протокола TCP/IP на уровне операционной системы',
          'Хранение реляционных таблиц объёмом в терабайты внутри HTML',
          'Выполнение базовой логики вроде проверки форм прямо в браузере без долгой отправки на сервер по модему'
        ],
        answer: 3,
        explanation: 'На модемах 1995 года отправка анкеты на сервер ради проверки пустого поля занимала секунды и перезагружала страницу. Лёгкий скриптовый язык в браузере снял эту задержку.'
      },
      {
        q: '2. Почему в JavaScript до сих пор не исправляют баг 1995 года, из-за которого typeof null возвращает "object"?',
        options: [
          'Потому что современные компиляторы не умеют отличать null от объекта',
          'Из-за принципа обратной совместимости «Don\'t break the web»: такое изменение сломает старые сайты, которые уже полагаются на это поведение',
          'Потому что стандарт IEEE 754 запрещает менять оператор typeof',
          'Потому что JavaScript больше не обновляется после 1997 года'
        ],
        answer: 1,
        explanation: 'Браузер не может просить пользователя переключать версии языка под каждый сайт. Комитет TC39 проверял исправление и отказался от него, когда выяснилось, что оно ломает работающие веб-страницы.'
      },
      {
        q: '3. Какую главную проблему разработчиков 2000-х решила библиотека jQuery (2006)?',
        options: [
          'Спрятала несовместимые реализации DOM, событий и AJAX в Internet Explorer 6, Firefox и Safari за единым интерфейсом',
          'Компилировала JavaScript в бинарные файлы для процессоров ARM',
          'Заменила протокол HTTP на WebSockets',
          'Добавила статическую проверку типов во время сборки'
        ],
        answer: 0,
        explanation: 'Война браузеров оставила несовместимые API DOM и событий. jQuery сняла боль кроссбраузерных костылей и на десятилетие стала стандартом де-факто для фронтенда.'
      },
      {
        q: '4. За счёт какого механизма движок V8 (2008) сумел читать свойства динамических объектов JS почти со скоростью структур C++?',
        options: [
          'Он запретил создавать объекты без ключевого слова class',
          'Он перенёс выполнение всего JavaScript на серверы Google',
          'Он строит за кулисами скрытые классы (Shapes) с фиксированными смещениями полей и запоминает их в Inline Caches',
          'Он сжимает имена всех переменных до одного байта перед запуском'
        ],
        answer: 2,
        explanation: 'Если объекты создаются с одинаковым набором и порядком полей, V8 присваивает им один скрытый класс. Тогда доступ к полю сводится к проверке формы и чтению памяти по смещению без поиска в хэш-таблице.'
      },
      {
        q: '5. Почему вызов delete obj.prop на горячем объекте в V8 способен заметно замедлить программу?',
        options: [
          'Он нарушает компактную схему скрытых классов и переводит объект в медленный режим словаря (хэш-таблицы)',
          'Он заставляет браузер перезагрузить всю HTML-страницу',
          'Он немедленно останавливает сборщик мусора на 1 секунду',
          'Он отправляет сетевой запрос на очистку кэша DNS'
        ],
        answer: 0,
        explanation: 'После удаления произвольного свойства движку сложнее поддерживать единое дерево переходов скрытых классов, поэтому он переводит объект в slow/dictionary mode с поиском по хэш-таблице.'
      },
      {
        q: '6. Почему в 2009 году Райан Даль выбрал именно JavaScript и V8 для создания событийного сервера Node.js?',
        options: [
          'Потому что JavaScript умел напрямую управлять регистрами видеокарты',
          'Потому что в V8 была встроенная реляционная база данных',
          'Потому что операционная система Linux требовала писать серверы на JS',
          'Потому что у JS не было наследия блокирующих I/O-библиотек, и модель Event Loop естественно совпала с неблокирующей обработкой тысяч соединений'
        ],
        answer: 3,
        explanation: 'В старых серверных языках библиотеки по умолчанию блокировали поток ОС. В браузерном JS всё изначально строилось на колбэках и событийном цикле, что идеально подошло под быстрый неблокирующий сервер.'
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
