window.ITH_LESSONS['38-modern-languages-go-rust-typescript'] = {
  lead: 'В 2010-х так и не появился «идеальный язык для всего». Вместо этого Go, Rust и TypeScript закрыли три конкретные инженерные боли: долгие сборки C++, уязвимости памяти и рассыпающийся фронтенд без типов.',
  html: `
    <section class="lesson-section">
      <h2 id="three-walls-2000s">Три стены конца 2000-х: почему старых языков перестало хватать</h2>
      <p>К 2008 году рост тактовых частот CPU остановился. Серверы стали многоядерными, кодовые базы выросли до десятков миллионов строк, а в браузере теперь жили полноценные приложения вроде Gmail и Google Maps. Индустрия упёрлась одновременно в три разные стены, и ни один из привычных языков (C++, Java, Python, JavaScript) не закрывал их все сразу.</p>
      <ul>
        <li><strong>Стена сборки и конкурентности (Google, бэкенд).</strong> Внутри Google серверы писали на C++. Компиляция одного крупного бинарника занимала 40–45 минут даже на распределённой ферме сборки. Язык оброс десятками несовместимых диалектов, а работа с потоками ОС на тысячи сетевых соединений требовала тяжеловесной синхронизации. Python и Ruby писались быстрее, но упирались в GIL и расход CPU.</li>
        <li><strong>Стена безопасности памяти (Mozilla, системный софт).</strong> Движки браузеров, ОС и баз данных писали на C и C++, потому что сборщик мусора (GC) давал непредсказуемые паузы и раздувал расход RAM. Цена ручного управления памятью оказалась чудовищной: позже аудит Microsoft (2019) и команды Chrome (2020) независимо показали, что около <strong>70% всех критических уязвимостей безопасности</strong> сводятся к ошибкам работы с памятью (use-after-free, выход за границы буфера, гонки данных).</li>
        <li><strong>Стена масштабирования JavaScript (веб-фронтенд).</strong> Язык, который Брендан Эйх собрал за 10 дней для валидации форм, внезапно оказался основой приложений на сотни тысяч строк. Без статических типов переименование поля в объекте превращалось в поиск по всему репозиторию наугад и баги в продакшене (<code>Cannot read properties of undefined</code>).</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки до прорыва</div>
        <p>До появления новой тройки индустрия пыталась обойти стены обходными путями. В C++ вводили строгие гайдлайны, статические анализаторы и санитайзеры (ASan/TSan), но они ловили баги уже в тестах, а не запрещали их классом. В вебе пытались заменить JavaScript целиком: Google продвигал Dart, Adobe держалась за Flash/ActionScript, Microsoft — за Silverlight, а разработчики пробовали CoffeeScript и GWT (компиляция Java в JS). Все попытки вытеснить JS провалились: браузеры не хотели тащить вторую виртуальную машину, а команды не хотели терять накопленную экосистему.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="go-google-simplicity">Go (2009): радикальная простота, быстрая сборка и горутины</h2>
      <p>Легенда создания Go звучит как анекдот, но Роб Пайк подтвердил её в докладах: осенью 2007 года он, Кен Томпсон (соавтор UNIX и C) и Роберт Гризмер запустили сборку большого C++-бинарника в Google и решили, пока компилятор работает, набросать язык, который компилируется за секунды.</p>
      <p>Авторы Go сознательно отказались от академической красоты и сложных абстракций. Они проектировали язык под конкретную организационную задачу: чтобы тысячи инженеров разного уровня могли читать код друг друга без сюрпризов, а сервис собирался в один статический бинарник и спокойно держал десятки тысяч сетевых соединений.</p>
      <ul>
        <li><strong>Скорость компиляции в самой грамматике.</strong> В C++ заголовочные файлы (<code>#include</code>) заставляют компилятор по сотне раз парсить одни и те же мегабайты текста. В Go ввели жёсткую модель пакетов без циклических зависимостей и запрет на неиспользуемые импорты: компилятор читает экспортируемые сигнатуры пакета один раз.</li>
        <li><strong>Горутины вместо потоков ОС.</strong> Поток ядра Linux съедает от 1 до 8 МБ стека, а переключение контекста стоит микросекунды. Стартовый стек горутины в Go — всего <strong>2 КБ</strong>, и он растёт динамически. Среда исполнения (runtime) Go сама распределяет сотни тысяч горутин по пулу потоков ОС (модель планировщика M:N), опираясь на <code>epoll</code>/<code>kqueue</code> для сетевого ввода-вывода.</li>
        <li><strong>Один стиль и один бинарник.</strong> Инструмент <code>gofmt</code> закрыл вечные споры о табах и скобках. Статическая линковка идеально совпала с волной Docker (Урок 31): контейнер с Go-сервисом весил 15 МБ вместо 400 МБ с JVM. Не случайно Docker, Kubernetes, Prometheus, Terraform и etcd написаны именно на Go.</li>
      </ul>
      <p>За простоту пришлось заплатить. Долгих 13 лет в Go не было дженериков (их добавили только в Go 1.18 в 2022 году), обработка ошибок <code>if err != nil</code> кажется многословной, а сборщик мусора всё-таки забирает часть CPU и памяти. Зато команда Google за годы работы снизила паузы stop-the-world с сотен миллисекунд (Go 1.0) до долей миллисекунды (Go 1.5+ с конкурентным трёхцветным GC).</p>
    </section>

    <section class="lesson-section">
      <h2 id="rust-borrow-checker">Rust (2015): безопасность памяти без сборщика мусора</h2>
      <p>История Rust началась в 2006 году как личный проект Грейдона Хора в Mozilla. После того как лифт в его доме сломался из-за бага в прошивке, ему пришлось подниматься пешком на 21-й этаж, и он задумался: почему софт на C/C++ так часто падает от тривиальных ошибок памяти? В 2009 году проект официально поддержала Mozilla: компании нужен был безопасный многопоточный движок для браузера (Servo), потому что переписывать миллионы строк Firefox на C++ становилось всё опаснее.</p>
      <p>До Rust считалось, что в системном программировании есть только два стула: либо высокая скорость и ручной контроль с риском <code>segfault</code> (C/C++), либо безопасность через сборщик мусора с расходом памяти и паузами (Java, Go, C#). Rust доказал, что существует третий путь: проверять время жизни каждой ячейки памяти <strong>на этапе компиляции</strong>.</p>
      <p>Механика держится на трёх правилах владения (Ownership) и проверки заимствований (Borrow Checker):</p>
      <ol>
        <li>У каждого значения в памяти в любой момент времени есть ровно один владелец. Когда владелец выходит из области видимости, компилятор автоматически вставляет вызов освобождения памяти (как RAII в C++, но гарантированно и без утечек через забытый <code>delete</code>).</li>
        <li>Можно выдать сколько угодно неизменяемых ссылок (<code>&amp;T</code>) <strong>или</strong> ровно одну изменяемую ссылку (<code>&amp;mut T</code>), но никогда и то и другое одновременно.</li>
        <li>Любая ссылка не может пережить объект, на который она указывает (lifetimes).</li>
      </ol>
      <p>Это правило одним ударом закрыло сразу два класса тяжелейших багов: и use-after-free, и гонки данных (data races) между потоками. Если два потока пытаются без синхронизации менять одну структуру, код просто не скомпилируется. Отсюда слоган «Fearless Concurrency» — не как рекламный лозунг, а как свойство системы типов.</p>
      <p>Цена этого прорыва ощущается с первого дня: порог входа в Rust высокий, время компиляции заметно больше, чем у Go, а классические структуры с взаимными ссылками (двусвязные списки, графы) требуют аккуратной работы со счётчиками ссылок (<code>Rc</code>/<code>Arc</code>) или индексами в массиве. Зато там, где нужны предсказуемая задержка и нулевой оверхед — в ядре Linux (поддержка с 2022 года), Firecracker в AWS, Cloudflare Pingora, компонентах Windows и браузерном CSS-движке Stylo — Rust дал скорость C++ без его минного поля.</p>

      <div class="widget-card" id="memModelWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три модели управления памятью: механика под капотом</div>
            <div class="widget-subtitle">Кликните по блоку на схеме, чтобы сравнить, как C++, Go и Rust освобождают память</div>
          </div>
          <span class="badge badge-cobalt">Manual vs GC vs Ownership</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 215" role="img" aria-label="Сравнение моделей управления памятью в C++, Go и Rust">
              <defs>
                <marker id="l38Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="238" y1="108" x2="278" y2="108" marker-end="url(#l38Arrow)" />
                <line class="svg-arrow" x1="502" y1="108" x2="542" y2="108" marker-end="url(#l38Arrow)" />
              </g>

              <g class="svg-node active" data-node="cpp" tabindex="0">
                <rect x="20" y="34" width="218" height="148" rx="12" />
                <text class="node-label" x="129" y="72" text-anchor="middle">C / C++ (Manual / RAII)</text>
                <text class="node-sub" x="129" y="96" text-anchor="middle">malloc / free · unique_ptr</text>
                <text class="node-sub" x="129" y="122" text-anchor="middle">Налог в рантайме: 0%</text>
                <text class="node-sub" x="129" y="146" text-anchor="middle">Риск: use-after-free</text>
              </g>

              <g class="svg-node" data-node="go" tabindex="0">
                <rect x="280" y="34" width="222" height="148" rx="12" />
                <text class="node-label" x="391" y="72" text-anchor="middle">Go (Concurrent GC)</text>
                <text class="node-sub" x="391" y="96" text-anchor="middle">Трёхцветный маркер + стек 2 КБ</text>
                <text class="node-sub" x="391" y="122" text-anchor="middle">Паузы STW: &lt; 0.5 мс</text>
                <text class="node-sub" x="391" y="146" text-anchor="middle">Риск: пики RAM / GC CPU</text>
              </g>

              <g class="svg-node" data-node="rust" tabindex="0">
                <rect x="544" y="34" width="216" height="148" rx="12" />
                <text class="node-label" x="652" y="72" text-anchor="middle">Rust (Borrow Checker)</text>
                <text class="node-sub" x="652" y="96" text-anchor="middle">Проверка до запуска (compile-time)</text>
                <text class="node-sub" x="652" y="122" text-anchor="middle">Налог в рантайме: 0%</text>
                <text class="node-sub" x="652" y="146" text-anchor="middle">Цена: строгий компилятор</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="memModelInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="typescript-pragmatism">TypeScript (2012): победа прагматизма над заменой JavaScript</h2>
      <p>В Microsoft столкнулись с той же бедой, что и в Google: веб-версии Office, Visual Studio Online и Bing выросли до сотен тысяч строк на JavaScript. Руководить разработкой нового решения позвали <strong>Андерса Хейлсберга</strong> — автора Turbo Pascal, Delphi и C#.</p>
      <p>Хейлсберг принял решение, которое определило судьбу всего фронтенда: вместо создания «убийцы JavaScript» он сделал <strong>надмножество (superset) JavaScript</strong>. Любой валидный JS-файл уже считается валидным файлом TypeScript. Типы проверяются только на этапе транспиляции, а в браузер уходит обычный чистый JavaScript без тяжёлого рантайма.</p>
      <p>У такого подхода нашлись три мощных инженерных следствия:</p>
      <ul>
        <li><strong>Постепенная миграция.</strong> Команда могла перевести проект на миллион строк с JS на TS файл за файлом, не останавливая разработку фич на полгода.</li>
        <li><strong>Структурная типизация (duck typing на этапе компиляции).</strong> В отличие от номинальной системы типов Java или C#, TypeScript проверяет форму объекта, а не имя класса. Это естественно ложится на JSON-ответы API и идиоматичный JS.</li>
        <li><strong>IDE стала понимать код.</strong> Появились точный автокомплит, переход к определению и безопасный рефакторинг по всему репозиторию. Ошибки несовпадения контракта между API и UI начали ловиться в редакторе за секунды, а не в баг-трекере после релиза.</li>
      </ul>
      <p>Побочный эффект тоже проявился быстро: типы TypeScript исчезают при запуске (erasure). Если внешний сервер прислал JSON с битым полем, TypeScript сам по себе в рантайме его не поймает — для границ системы всё равно нужны валидаторы схем (Zod, Valibot, JSON Schema). Сложные дженерики и условные типы иногда превращают объявления библиотек в отдельный язык со своими головоломками.</p>

      <div class="widget-card" id="langCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Компаратор: какую боль закрыл каждый язык и как ответили «ветераны»</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы сравнить исходную стену, механику и компромиссы</div>
          </div>
          <span class="badge badge-accent">2009 · 2012 · 2015</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="go">Go (2009)</button>
            <button type="button" class="tab-btn" data-tab="rust">Rust (2015)</button>
            <button type="button" class="tab-btn" data-tab="ts">TypeScript (2012)</button>
            <button type="button" class="tab-btn" data-tab="legacy">Ответ Java / C# / Python</button>
          </div>

          <div class="tab-panel active" data-panel="go">
            <p><strong>Стена:</strong> 40-минутные сборки C++ в Google, сложность многопоточности и раздутые контейнеры с виртуальными машинами.</p>
            <p><strong>Механика:</strong> горутины (стек 2 КБ + M:N планировщик), каналы (модель CSP), быстрый однопроходный компилятор в статический бинарник и малопаузный GC.</p>
            <p><strong>Где выигрывает:</strong> сетевые сервисы, прокси, CLI-утилиты, инфраструктура облаков (Kubernetes, Docker, Terraform, Prometheus).</p>
            <p><strong>Честная цена:</strong> GC расходует дополнительную RAM; нет полного контроля над разметкой памяти, как в Rust/C++; явная проверка каждой ошибки.</p>
          </div>

          <div class="tab-panel" data-panel="rust">
            <p><strong>Стена:</strong> 70% критических уязвимостей в браузерах и ОС из-за ошибок ручной памяти в C/C++ при невозможности терпеть паузы GC.</p>
            <p><strong>Механика:</strong> система владения (Ownership), Borrow Checker, явные времена жизни, алгебраические типы (<code>Option</code>, <code>Result</code>) и zero-cost abstractions.</p>
            <p><strong>Где выигрывает:</strong> движки БД и браузеров, прокси с жёстким p99 (Cloudflare, Discord), WebAssembly, ядро ОС, встроенные системы, быстрые инструменты для Python/JS (Ruff, uv, SWC).</p>
            <p><strong>Честная цена:</strong> долгий порог освоения (2–4 месяца до уверенного кода), медленная компиляция больших графов зависимостей, трение на быстро меняющихся прототипах.</p>
          </div>

          <div class="tab-panel" data-panel="ts">
            <p><strong>Стена:</strong> хрупкость крупных веб-приложений на динамическом JS и провал попыток вытеснить JavaScript из браузера.</p>
            <p><strong>Механика:</strong> строгое надмножество JS, структурная система типов, вывод типов (type inference), нулевой рантайм-оверхед после транспиляции.</p>
            <p><strong>Где выигрывает:</strong> любой средний и крупный фронтенд, Node.js/Deno/Bun-бэкенды, общие контракты типов между клиентом и сервером.</p>
            <p><strong>Честная цена:</strong> типы стираются в рантайме (нужна валидация внешнего I/O); шаг сборки усложняет пайплайн по сравнению с чистым JS.</p>
          </div>

          <div class="tab-panel" data-panel="legacy">
            <p><strong>Почему старые языки не умерли:</strong> вместо капитуляции они переняли лучшие идеи новой волны, сохранив гигантские экосистемы библиотек.</p>
            <ul>
              <li><strong>Java (Project Loom, Java 21):</strong> добавила виртуальные потоки (аналог горутин) и малопаузные сборщики ZGC/Shenandoah.</li>
              <li><strong>Python:</strong> получил аннотации типов (PEP 484, mypy/pyright) и ускорил инфраструктуру, переписав линтеры и пакетные менеджеры на Rust (<code>ruff</code>, <code>uv</code>, <code>pydantic v2</code>).</li>
              <li><strong>C++ (11/17/20):</strong> популяризовал умные указатели и <code>std::span</code>, хотя обратная совместимость не позволяет закрыть все дыры памяти на уровне компилятора.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="widget-card" id="langMatcherWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор выбора языка по ограничениям задачи</div>
            <div class="widget-subtitle">Подвигайте ползунки под свой проект — посмотрите, как физика и команда двигают выбор</div>
          </div>
          <span class="badge badge-emerald" id="langMatchBadge">Go</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="langPresetBar">
            <button type="button" class="btn btn-sm btn-secondary" data-preset="proxy">Облачный API-шлюз</button>
            <button type="button" class="btn btn-sm btn-secondary" data-preset="engine">Движок БД / прокси p99</button>
            <button type="button" class="btn btn-sm btn-secondary" data-preset="web">Продуктовый веб-портал</button>
            <button type="button" class="btn btn-sm btn-secondary" data-preset="wasm">Модуль парсинга в браузере</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l38Latency">Жёсткость требований к p99 и RAM (нет пауз GC)</label>
                <span class="calc-field-val" id="l38LatencyVal">5 / 10</span>
              </div>
              <input type="range" id="l38Latency" min="1" max="10" step="1" value="5" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l38WebShare">Доля браузерного / UI-кода и общих схем с фронтом</label>
                <span class="calc-field-val" id="l38WebShareVal">20%</span>
              </div>
              <input type="range" id="l38WebShare" min="0" max="100" step="10" value="20" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l38Concurrency">Сетевая конкурентность (тыс. одновременных соединений)</label>
                <span class="calc-field-val" id="l38ConcurrencyVal">50k</span>
              </div>
              <input type="range" id="l38Concurrency" min="1" max="200" step="5" value="50" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l38Speed">Приоритет быстрого онбординга и темпа фич</label>
                <span class="calc-field-val" id="l38SpeedVal">8 / 10</span>
              </div>
              <input type="range" id="l38Speed" min="1" max="10" step="1" value="8" />
            </div>
          </div>

          <div class="calc-metrics" id="langMatchMetrics"></div>
          <div class="calc-verdict" id="langMatchVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на инженерные причины</h2>
      <p>Проверьте, какие именно ограничения породили Go, Rust и TypeScript и чем за каждое решение приходится платить.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 38</div>
            <div class="widget-subtitle">6 сценарных вопросов с разбором компромиссов</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что осталось за кадром и мост к следующему уроку</h2>
      <p>Новые языки разобрались со сборкой, памятью и типами на сервере и в десктопном браузере. Но параллельно разворачивалась другая трансформация, которая сломала привычные допущения о сети и клиенте:</p>
      <ol>
        <li><strong>Смартфон вместо десктопа (Урок 39):</strong> миллионы пользователей вышли в интернет с батареей в кармане и сотовой сетью, которая обрывается в лифте и постоянно прыгает между Wi-Fi и LTE.</li>
        <li><strong>Перестройка протоколов:</strong> привычный TCP + частые HTTP-опросы (polling) за пару часов высаживали аккумулятор телефона и заставили индустрию придумать системные push-каналы (APNs/FCM), SQLite на клиенте и протокол QUIC (HTTP/3).</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите реальный кейс Discord (2020): их сервис «Read States» (хранение непрочитанных сообщений) на Go каждые две минуты ловил всплеск задержек из-за прохода GC по гигантскому кэшу в куче. Команда переписала именно этот один сервис на Rust, оставив десятки других сервисов на Go и Python. Запишите, почему Discord не переписал на Rust вообще весь бэкенд.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Rob Pike — «Go at Google: Language Design in the Service of Software Engineering» (2012)</strong> — честное объяснение, почему Go проектировали для крупных команд и быстрой сборки, а не ради новых концепций теории типов.</li>
        <li><strong>Steve Klabnik, Carol Nichols — «The Rust Programming Language»</strong> — официальная книга по владению, заимствованиям и безопасному параллелизму.</li>
        <li><strong>Microsoft Security Response Center (2019) &amp; Chromium Security Team (2020)</strong> — отчёты с анализом ~70% уязвимостей безопасности памяти в C/C++-кодовых базах.</li>
        <li><strong>Discord Engineering — «Why Discord is switching from Go to Rust» (2020)</strong> — разбор конкретного сервиса, упёршегося в поведение сборщика мусора на большом кэше.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Memory Model SVG Inspector */
    const memNodes = {
      cpp: {
        title: 'C / C++: ручное управление и RAII',
        badge: '0% налога в рантайме',
        desc: 'Память в куче выделяется и освобождается явными командами программиста или деструкторами умных указателей. Компилятор не проверяет, не осталась ли висячая ссылка на уже удалённый блок.',
        plus: 'Максимальный контроль над разметкой структур в кэше CPU и предсказуемое время ответа без скрытых пауз.',
        minus: 'Одна ошибка со временем жизни указателя превращается в падение процесса или удалённое выполнение кода (~70% критических CVE в браузерах и ОС).'
      },
      go: {
        title: 'Go: конкурентный сборщик мусора и лёгкие стеки',
        badge: 'STW-паузы < 0.5 мс',
        desc: 'Escape-анализ компилятора старается держать короткоживущие объекты на стеке горутины, а остальное очищает фоновый трёхцветный сборщик мусора, работающий параллельно с приложением.',
        plus: 'Программист не воюет со временем жизни ссылок и быстро пишет сетевой код на сотнях тысяч горутин.',
        minus: 'GC требует запаса свободной RAM (обычно 1.5–2× от живой кучи) и забирает часть CPU на сканирование указателей в больших кэшах.'
      },
      rust: {
        title: 'Rust: владение и Borrow Checker на этапе компиляции',
        badge: 'Безопасность без GC',
        desc: 'Компилятор статически доказывает, что у каждого значения один владелец, а изменяемая ссылка не пересекается с читателями. Вызовы освобождения памяти вставляются точно в момент выхода из области видимости.',
        plus: 'Скорость и предсказуемый p99 на уровне C++ при полном отсутствии use-after-free и гонок данных в безопасном подмножестве.',
        minus: 'Сложнее прототипировать графовые структуры и асинхронные замыкания; выше время компиляции и порог входа для новой команды.'
      }
    };

    const memInspector = rootEl.querySelector('#memModelInspector');
    const memSvgNodes = rootEl.querySelectorAll('#memModelWidget .svg-node');
    function renderMemNode(key) {
      const info = memNodes[key];
      if (!info || !memInspector) return;
      memSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      memInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Сильная сторона</div>
            <div>${info.plus}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Чем платят</div>
            <div>${info.minus}</div>
          </div>
        </div>
      `;
    }
    memSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderMemNode(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderMemNode(node.dataset.node);
        }
      });
    });
    renderMemNode('cpp');

    /* 2. Language Comparator Tabs */
    const compareWidget = rootEl.querySelector('#langCompareWidget');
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

    /* 3. Interactive Language Matcher Calculator */
    const latencyEl = rootEl.querySelector('#l38Latency');
    const webEl = rootEl.querySelector('#l38WebShare');
    const concEl = rootEl.querySelector('#l38Concurrency');
    const speedEl = rootEl.querySelector('#l38Speed');

    const latencyVal = rootEl.querySelector('#l38LatencyVal');
    const webVal = rootEl.querySelector('#l38WebShareVal');
    const concVal = rootEl.querySelector('#l38ConcurrencyVal');
    const speedVal = rootEl.querySelector('#l38SpeedVal');

    const matchBadge = rootEl.querySelector('#langMatchBadge');
    const matchMetrics = rootEl.querySelector('#langMatchMetrics');
    const matchVerdict = rootEl.querySelector('#langMatchVerdict');

    function updateMatcher() {
      if (!latencyEl || !matchMetrics) return;
      const lat = Number(latencyEl.value);
      const web = Number(webEl.value);
      const conc = Number(concEl.value);
      const spd = Number(speedEl.value);

      latencyVal.textContent = `${lat} / 10`;
      webVal.textContent = `${web}%`;
      concVal.textContent = `${conc}k`;
      speedVal.textContent = `${spd} / 10`;

      // Weighted fit scores
      const rustScore = lat * 3.4 + (conc >= 80 ? 4 : 1) + (web >= 50 && lat >= 8 ? 5 : 0) - spd * 1.1;
      const goScore = (conc / 15) + spd * 2.1 + (lat <= 7 ? 7 : 2) - (web >= 60 ? 12 : web / 15);
      const tsScore = (web / 3.2) + spd * 1.9 - lat * 1.8 - (conc > 100 ? 4 : 0);

      let winner = 'Go';
      let badgeCls = 'badge badge-emerald';
      let buildTime = '~8 сек (500k LoC)';
      let memPer10k = '~40 МБ (горутины)';
      let onboarding = '2–3 недели';
      let verdict = '';

      if (web >= 60 && lat >= 8) {
        winner = 'TypeScript + Rust (WASM)';
        badgeCls = 'badge badge-violet';
        buildTime = 'TS ~15 с · Rust ~90 с';
        memPer10k = 'UI в браузере + линейная память WASM';
        onboarding = 'TS быстро, WASM-ядро выделено';
        verdict = 'Интерфейс и продуктовую логику логично держать на TypeScript, а тяжёлый парсер, графику или криптографию вынести в отдельный модуль на Rust, собранный в WebAssembly (как сделали Figma и инструменты сборки SWC/Biome).';
      } else if (tsScore >= goScore && tsScore >= rustScore) {
        winner = 'TypeScript';
        badgeCls = 'badge badge-cobalt';
        buildTime = '~12–25 сек (tsc / esbuild)';
        memPer10k = '~180 МБ (V8 Event Loop)';
        onboarding = '1–2 недели';
        verdict = 'Высокая доля UI и общих контрактов с браузером делает TypeScript самым прагматичным выбором. Один язык и общие схемы данных ускоряют продуктовую команду, а на границах API достаточно добавить рантайм-валидатор вроде Zod.';
      } else if (rustScore >= goScore) {
        winner = 'Rust';
        badgeCls = 'badge badge-accent';
        buildTime = '~90–240 сек (cargo --release)';
        memPer10k = '~12 МБ (async tasks, без GC)';
        onboarding = '2–4 месяца';
        verdict = 'Жёсткие требования к хвостам задержек (p99), расходу RAM или безопасности памяти оправдывают налог на обучение и сборку. Вы получаете предсказуемость уровня C++ без класса уязвимостей use-after-free.';
      } else {
        winner = 'Go';
        badgeCls = 'badge badge-emerald';
        buildTime = '~5–12 сек (go build)';
        memPer10k = '~35–50 МБ (стек горутин 2 КБ)';
        onboarding = '2–3 недели';
        verdict = 'Оптимальный баланс для сетевого бэкенда и облачной инфраструктуры: быстрая сборка, простой онбординг, один статический бинарник и сотни тысяч дешёвых горутин. Запас по RAM компенсируется скоростью разработки команды.';
      }

      matchBadge.className = badgeCls;
      matchBadge.textContent = winner;

      const estimatedMemMB = Math.max(
        1,
        Math.round((conc * (winner === 'Rust' ? 1.2 : winner === 'Go' ? 4.2 : 16)) / 10)
      );
      matchMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Рекомендуемый выбор</div>
          <div class="metric-value" style="font-size: 16px;">${winner}</div>
          <div class="metric-hint">онбординг: ${onboarding}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Сборка крупного сервиса</div>
          <div class="metric-value" style="font-size: 16px;">${buildTime}</div>
          <div class="metric-hint">влияет на темп CI/CD</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Память на ${conc}k соединений</div>
          <div class="metric-value">~${estimatedMemMB} МБ</div>
          <div class="metric-hint">${memPer10k}</div>
        </div>
      `;
      matchVerdict.innerHTML = `<strong>Инженерный разбор:</strong> ${verdict}`;
    }

    const presets = {
      proxy: { lat: 6, web: 0, conc: 120, spd: 8 },
      engine: { lat: 10, web: 0, conc: 150, spd: 3 },
      web: { lat: 3, web: 90, conc: 15, spd: 9 },
      wasm: { lat: 9, web: 70, conc: 10, spd: 6 }
    };

    const presetBar = rootEl.querySelector('#langPresetBar');
    if (presetBar) {
      presetBar.querySelectorAll('[data-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const p = presets[btn.dataset.preset];
          if (!p) return;
          latencyEl.value = p.lat;
          webEl.value = p.web;
          concEl.value = p.conc;
          speedEl.value = p.spd;
          updateMatcher();
        });
      });
    }

    [latencyEl, webEl, concEl, speedEl].forEach((el) => {
      if (el) el.addEventListener('input', updateMatcher);
    });
    updateMatcher();

    /* 4. Quiz (answer distribution: [2, 0, 3, 1, 3, 0] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Какую конкретную проблему внутри Google пытались решить Роб Пайк и Кен Томпсон, проектируя Go?',
        options: [
          'Отсутствие графического интерфейса для десктопных приложений Linux',
          'Невозможность запускать JavaScript внутри браузера Chrome',
          'Многодесятиминутные сборки больших C++-сервисов, переусложнённый синтаксис и тяжёлую многопоточность на тысячах соединений',
          'Необходимость полностью отказаться от сборщика мусора ради встроенных микроконтроллеров'
        ],
        answer: 2,
        explanation: 'Go вырос из боли огромных серверных кодовых баз на C++: компиляция шла по 40 минут, а чтение чужого кода в команде из тысяч человек замедляло разработку.'
      },
      {
        q: '2. Почему в Go можно запустить 200 000 горутин на обычном сервере, тогда как 200 000 потоков ОС быстро исчерпают память?',
        options: [
          'Горутина стартует со стеком всего ~2 КБ и планируется рантаймом Go поверх небольшого пула потоков ОС (модель M:N)',
          'Горутины вообще не используют оперативную память и хранятся на диске',
          'Go отключает виртуальную память ядра Linux при старте программы',
          'Каждая горутина исполняется на отдельном ядре видеокарты'
        ],
        answer: 0,
        explanation: 'Поток ОС резервирует мегабайты стека и требует дорогого переключения в ядре. Лёгкий динамический стек горутины и планировщик в user space позволяют дёшево держать сотни тысяч конкурентных задач.'
      },
      {
        q: '3. Как Rust добивается защиты от use-after-free и гонок данных без сборщика мусора?',
        options: [
          'Запрещает создавать любые объекты в куче (heap) и оставляет только глобальные массивы',
          'Автоматически перезапускает упавший поток с последней контрольной точки',
          'Шифрует адреса всех указателей в памяти перед каждым обращением',
          'Проверяет правила владения и заимствований на этапе компиляции: у значения один владелец, а изменяемая ссылка не может существовать одновременно с другими ссылками'
        ],
        answer: 3,
        explanation: 'Borrow Checker переносит проверку корректности работы с памятью из рантайма в компилятор. Некорректный код с висячей ссылкой или гонкой данных просто не соберётся.'
      },
      {
        q: '4. Почему TypeScript победил альтернативы вроде Google Dart и CoffeeScript в веб-разработке?',
        options: [
          'Потому что браузеры встроили нативный компилятор TypeScript и перестали поддерживать JavaScript',
          'Потому что TypeScript стал надмножеством JavaScript: команды смогли мигрировать существующие проекты постепенно, не выбрасывая код и npm-библиотеки',
          'Потому что TypeScript компилируется в машинный код x86 и работает в 10 раз быстрее V8',
          'Потому что TypeScript автоматически защищает сервер от SQL-инъекций без валидации входа'
        ],
        answer: 1,
        explanation: 'Ставка Андерса Хейлсберга на полную совместимость с JS и нулевой рантайм сняла главный барьер внедрения: любой JS-файл можно переводить на типы шаг за шагом.'
      },
      {
        q: '5. Сервис на TypeScript получил от внешнего партнёра JSON, где вместо числа в поле price пришла строка "199.99". Что произойдёт в продакшене, если полагаться только на интерфейсы TypeScript?',
        options: [
          'Движок V8 немедленно выбросит TypeError на этапе парсинга JSON.parse',
          'Компилятор TypeScript на лету преобразует строку в число внутри браузера',
          'Сетевой стек ОС заблокирует пакет из-за несовпадения типов',
          'Ошибка проскочит в рантайм, потому что типы TypeScript стираются при компиляции в JS; на границах ввода-вывода всё равно нужна рантайм-валидация схем'
        ],
        answer: 3,
        explanation: 'TypeScript проверяет код статически до запуска. Во время исполнения в Node.js или браузере работает обычный JavaScript, поэтому внешние данные проверяют библиотеками валидации (Zod, AJV и т. п.).'
      },
      {
        q: '6. Команда из пяти человек запускает прототип B2B-сервиса с обычным CRUD и сетевыми интеграциями. Стоит ли писать весь бэкенд на Rust ради «максимальной производительности»?',
        options: [
          'Обычно нет: узким местом такого сервиса окажется БД и сеть, а высокий порог входа и медленная сборка Rust замедлят выпуск продукта без заметной выгоды',
          'Да, потому что любой сервис на Go или TypeScript не способен обслуживать больше 100 пользователей',
          'Да, потому что Rust полностью исключает любые логические ошибки и баги бизнес-логики',
          'Нет, потому что на Rust невозможно подключиться к PostgreSQL по сети'
        ],
        answer: 0,
        explanation: 'Язык выбирают под реальное узкое место. Rust окупается там, где критичны p99, расход RAM, CPU-интенсивная обработка или безопасность памяти; для большинства продуктовых сервисов скорость итераций команды важнее.'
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
