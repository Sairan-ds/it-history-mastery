window.ITH_LESSONS['05-compilers-abstractions-and-gc'] = {
  lead: 'В 1957 году программисты смеялись над идеей, что программа-компилятор способна сгенерировать машинный код не хуже человека. Спустя сорок лет абстракции поднялись до виртуальных машин, JIT-компиляции и автоматической сборки мусора — но за комфорт пришлось платить непредсказуемыми паузами.',
  html: `
    <section class="lesson-section">
      <h2 id="fortran-compiler">Fortran (1957): как компилятор победил скептицизм инженеров</h2>
      <p>В середине 1950-х почти весь серьёзный софт писали в машинных кодах или на ассемблере. Инженеры IBM подсчитали, что до 75% стоимости эксплуатации компьютера уходит уже не на само железо, а на зарплаты программистов и бесконечную отладку ручного ассемблера. Более того, программа, написанная под IBM 704, была бесполезна на любой другой машине.</p>
      <p>Первые попытки создать высокоуровневые трансляторы (вроде Speedcoding Джона Бэкуса в 1953 году) провалились в продакшене: они интерпретировали формулы на лету и работали в 10–20 раз медленнее ручного кода. При стоимости машинного часа в сотни долларов такой расход никто не прощал. Среди программистов утвердилась догма: <em>компилятор никогда не сравнится с человеком</em>.</p>
      <p>Тогда <strong>Джон Бэкус</strong> собрал в IBM небольшую команду из десяти человек и поставил жёсткую инженерную цель: создать язык формул <strong>Fortran (Formula Translation, 1957)</strong> с таким агрессивным оптимизатором, чтобы сгенерированный машинный код уступал ручному ассемблеру не больше чем на 5–10%. Команда потратила три года на то, что сегодня составляет ядро любого компилятора: анализ циклов, распределение регистров, удаление лишних вычислений. Когда Fortran вышел, скептики сдались за считанные месяцы — писать формулы стало в 5–10 раз быстрее, а код бежал с той же скоростью.</p>
    </section>

    <section class="lesson-section">
      <h2 id="structured-programming">Кризис спагетти-кода и отказ от goto (1968)</h2>
      <p>Снять барьер ассемблера оказалось недостаточно. К концу 1960-х размеры программ выросли с сотен строк до сотен тысяч, и индустрия столкнулась с «кризисом программного обеспечения»: проекты срывали сроки и выходили переполненными ошибками. Главной причиной хаоса стали беспорядочные прыжки по коду через инструкцию <code>GOTO</code> — прямое наследие ассемблерного <code>JMP</code>. Читая программу из середины, невозможно было понять, из какого места в неё вообще пришли.</p>
      <p>В 1966 году Коррадо Бём и Джузеппе Якопини математически доказали, что любой алгоритм можно выразить всего тремя конструкциями: последовательностью, ветвлением (<code>if/else</code>) и циклом (<code>while</code>). А в марте 1968 года голландский учёный <strong>Эдсгер Дейкстра</strong> опубликовал короткое письмо в журнале CACM, которому редактор Никлаус Вирт дал хлесткий заголовок <strong>«Go To Statement Considered Harmful»</strong>. Дейкстра показал простую вещь: человеческий мозг плохо отслеживает динамический путь исполнения, если он не совпадает со статическим текстом программы сверху вниз. Так победило <strong>структурное программирование</strong> (Algol, Pascal, C).</p>
    </section>

    <section class="lesson-section">
      <h2 id="lisp-and-gc">Lisp (1959) и рождение автоматической сборки мусора</h2>
      <p>Вторая великая боль прикладной разработки — управление памятью в куче. В C и C++ программист сам вызывает <code>malloc()</code> и <code>free()</code>. Забыл освободить память — сервис медленно течёт и падает по OOM через три дня в продакшене. Освободил раньше времени (<em>use-after-free</em>) или дважды (<em>double free</em>) — получил случайное падение или критическую уязвимость безопасности. По статистике Microsoft и Google Chrome за последние годы, около 70% серьёзных уязвимостей в коде на C/C++ связаны именно с ошибками памяти.</p>
      <p>Решение придумали на удивление рано — ещё в 1959 году. Исследователь ИИ <strong>Джон Маккарти</strong> проектировал в MIT язык <strong>Lisp</strong> для символьных вычислений со списками и деревьями. Узлы списков постоянно создавались, разделялись между функциями и теряли актуальность — вручную отслеживать, когда безопасно освободить узел, было невыносимо. Маккарти изобрёл <strong>сборщик мусора (Garbage Collector, GC)</strong> с алгоритмом <strong>Mark-and-Sweep</strong>: когда свободная память заканчивается, рантайм ставит программу на паузу, проходит от корней (стека и регистров) по всем живым ссылкам (<em>Mark</em>) и освобождает всё, до чего не дотянулся (<em>Sweep</em>).</p>

      <div class="widget-card" id="gcEvolutionWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Как эволюционировал Garbage Collector: от пауз в секунды к субмиллисекундам</div>
            <div class="widget-subtitle">Переключайте поколения сборщиков мусора, чтобы увидеть, какую цену платил каждый</div>
          </div>
          <span class="badge badge-accent">1959 → 2025</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="ms">Mark-and-Sweep (1959)</button>
            <button type="button" class="tab-btn" data-tab="rc">Reference Counting (1960)</button>
            <button type="button" class="tab-btn" data-tab="gen">Generational GC (1984)</button>
            <button type="button" class="tab-btn" data-tab="conc">Concurrent / ZGC / Go</button>
          </div>

          <div class="tab-panel active" data-panel="ms">
            <p><strong>Механика:</strong> остановка всех потоков приложения (<em>Stop-the-World</em>), обход графа живых объектов, очистка недостижимых.</p>
            <p><strong>Тупик:</strong> время паузы растёт линейно с размером всей кучи. На сервере с 32 ГБ RAM «заморозка» легко доходит до нескольких секунд — клиенты отваливаются по таймауту.</p>
          </div>
          <div class="tab-panel" data-panel="rc">
            <p><strong>Механика (Python CPython, Swift ARC):</strong> у каждого объекта хранится счётчик ссылок. Упал до нуля — память освобождается немедленно, без глобальной паузы.</p>
            <p><strong>Тупик:</strong> циклические ссылки (A ссылается на B, B на A) никогда не обнуляются сами — в Python поверх ARC пришлось дописать отдельный сборщик циклов. Плюс накладные расходы на атомарное обновление счётчиков в многопоточности.</p>
          </div>
          <div class="tab-panel" data-panel="gen">
            <p><strong>Гипотеза поколений (Дэвид Унгар, 1984):</strong> 90–98% объектов умирают почти сразу после создания (временные строки, JSON-DTO, итераторы). Кучу делят на Young и Old Generation: крошечную Young чистят копированием за пару миллисекунд, редко трогая огромную Old.</p>
            <p><strong>Тупик:</strong> когда Old всё же переполняется, случается редкий, но тяжёлый Full GC — именно он рисует шипы на графике p99/p999.</p>
          </div>
          <div class="tab-panel" data-panel="conc">
            <p><strong>Механика (JVM ZGC/Shenandoah, Go GC):</strong> разметка и даже перенос объектов идут параллельно с потоками приложения за счёт барьеров чтения/записи (write/read barriers).</p>
            <p><strong>Цена решения:</strong> паузы упали ниже 1 мс даже на терабайтных кучах, но взамен расходуются лишние 10–15% CPU и дополнительный запас RAM под параллельные аллокации.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="jvm-jit-tradeoff">Java (1995), байткод и чудо JIT-компиляции</h2>
      <p>В начале 1990-х компания Sun Microsystems искала способ запускать один и тот же софт на зоопарке процессоров (SPARC, x86, MIPS, бытовая электроника) без перекомпиляции. Джеймс Гослинг с командой в 1995 году выпустил <strong>Java</strong> с лозунгом <em>«Write Once, Run Anywhere»</em>. Компилятор <code>javac</code> переводил исходники не в машинный код конкретного CPU, а в нейтральный <strong>байткод</strong> для виртуальной машины <strong>JVM</strong>.</p>
      <p>Первая версия JVM просто интерпретировала байткод — и работала в 10–30 раз медленнее C++. Над Java посмеивались так же, как когда-то над Speedcoding. Перелом случился в 1999 году, когда в Sun интегрировали технологии проекта Self/Strongtalk и выпустили движок <strong>HotSpot JIT (Just-In-Time)</strong>.</p>
      <p>Идея JIT оказалась хитрее классической статической компиляции (AOT). Программа стартует в быстром интерпретаторе, но JVM параллельно собирает живой профиль: какие функции вызываются миллион раз, какие реальные классы приходят в полиморфный метод, какие ветки <code>if</code> никогда не срабатывают. Горячие участки компилятор прямо во время работы переводит в машинный код с агрессивным встраиванием (inlining) и девиртуализацией. Если предположение вдруг нарушилось (пришёл новый подкласс), JVM мгновенно откатывается обратно (<em>deoptimization</em>) и перекомпилирует код. В долгоживущих бэкенд-сервисах прогретый JIT часто догоняет C++, а иногда и обгоняет его за счёт знания реальных данных в рантайме.</p>

      <div class="widget-card" id="compilerPipelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конвейер компилятора и адаптивного JIT (HotSpot / V8)</div>
            <div class="widget-subtitle">Кликните по этапу, чтобы увидеть, где рождаются оптимизации и почему JIT иногда обгоняет AOT</div>
          </div>
          <span class="badge badge-cobalt">Source → IR → JIT</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 225" role="img" aria-label="Конвейер компиляции и адаптивной JIT-оптимизации">
              <defs>
                <marker id="l05Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="138" y1="84" x2="174" y2="84" marker-end="url(#l05Arrow)" />
                <line class="svg-arrow" x1="306" y1="84" x2="342" y2="84" marker-end="url(#l05Arrow)" />
                <line class="svg-arrow" x1="474" y1="84" x2="510" y2="84" marker-end="url(#l05Arrow)" />
                <line class="svg-arrow" x1="646" y1="84" x2="674" y2="84" marker-end="url(#l05Arrow)" />
                <path class="svg-arrow" d="M 578 122 L 578 172 L 408 172 L 408 124" marker-end="url(#l05Arrow)" stroke-dasharray="4 3" />
              </g>

              <g class="svg-node active" data-node="ast" tabindex="0">
                <rect x="18" y="48" width="118" height="72" rx="10" />
                <text class="node-label" x="77" y="78" text-anchor="middle">Парсер → AST</text>
                <text class="node-sub" x="77" y="98" text-anchor="middle">Синтаксис и типы</text>
              </g>

              <g class="svg-node" data-node="ir" tabindex="0">
                <rect x="176" y="48" width="128" height="72" rx="10" />
                <text class="node-label" x="240" y="78" text-anchor="middle">IR / Байткод</text>
                <text class="node-sub" x="240" y="98" text-anchor="middle">SSA · переносимость</text>
              </g>

              <g class="svg-node" data-node="interp" tabindex="0">
                <rect x="344" y="48" width="128" height="72" rx="10" />
                <text class="node-label" x="408" y="78" text-anchor="middle">Интерпретатор</text>
                <text class="node-sub" x="408" y="98" text-anchor="middle">+ сбор профиля</text>
              </g>

              <g class="svg-node" data-node="jit" tabindex="0">
                <rect x="512" y="48" width="132" height="72" rx="10" />
                <text class="node-label" x="578" y="78" text-anchor="middle">JIT-компилятор</text>
                <text class="node-sub" x="578" y="98" text-anchor="middle">Inline · Escape Anal.</text>
              </g>

              <g class="svg-node" data-node="native" tabindex="0">
                <rect x="676" y="48" width="88" height="72" rx="10" />
                <text class="node-label" x="720" y="78" text-anchor="middle">CPU</text>
                <text class="node-sub" x="720" y="98" text-anchor="middle">x86 / ARM</text>
              </g>

              <g class="svg-node" data-node="deopt" tabindex="0">
                <rect x="418" y="148" width="150" height="46" rx="10" />
                <text class="node-label" x="493" y="176" text-anchor="middle">Deopt (откат гипотезы)</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="compilerInspector"></div>
        </div>
      </div>

      <h3>Трейд-офф high-load: скорость разработки против предсказуемости p99</h3>
      <p>Выбор рантайма сегодня — это осознанный обмен трёх величин: скорости написания безопасного кода, пропускной способности (throughput) и хвостов задержки (p99 / p999). Проверьте этот баланс в симуляторе ниже.</p>

      <div class="widget-card" id="runtimeTradeoffWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор рантаймов: C/Rust (AOT) vs JVM (JIT + GC) vs Python</div>
            <div class="widget-subtitle">Меняйте темп создания объектов, размер кучи и время прогрева — следите за p99 и RPS</div>
          </div>
          <span class="badge badge-emerald" id="rtBadge">JVM (G1 / Generational)</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-rt="jvm_g1">Java JVM (JIT + G1 GC)</button>
            <button type="button" class="tab-btn" data-rt="jvm_zgc">Java JVM (JIT + ZGC)</button>
            <button type="button" class="tab-btn" data-rt="aot">Rust / C++ (AOT, без GC)</button>
            <button type="button" class="tab-btn" data-rt="interp">Python (Интерпретатор + ARC)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="rtAlloc">Темп аллокаций объектов</label>
                <span class="calc-field-val" id="rtAllocVal">400 МБ/с</span>
              </div>
              <input type="range" id="rtAlloc" min="50" max="2000" step="50" value="400" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="rtHeap">Размер рабочей кучи (Heap)</label>
                <span class="calc-field-val" id="rtHeapVal">8 ГБ</span>
              </div>
              <input type="range" id="rtHeap" min="1" max="64" step="1" value="8" />
            </div>
            <div class="calc-field" style="grid-column: 1 / -1;">
              <div class="calc-field-top">
                <label for="rtWarmup">Время работы сервиса после старта (прогрев)</label>
                <span class="calc-field-val" id="rtWarmupVal">60 сек</span>
              </div>
              <input type="range" id="rtWarmup" min="1" max="120" step="1" value="60" />
            </div>
          </div>

          <div class="calc-metrics" id="rtMetrics"></div>
          <div class="calc-verdict" id="rtVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по компиляторам и GC</h2>
      <p>Проверьте, как увязаны Fortran, структурное программирование, JIT и физика пауз сборки мусора.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 5</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Уроку 6</h2>
      <p>Компиляторы, UNIX и виртуальные машины превратили программирование в инженерную профессию. Но к середине 1970-х компьютер оставался машиной с чёрно-зелёным текстовым терминалом, доступной лишь тем, кто помнит десятки команд и ключей. Массовый пользователь — бухгалтер, дизайнер, журналист — был отрезан от вычислений.</p>
      <p>В Уроке 6 перенесёмся в исследовательский центр <strong>Xerox PARC</strong>, где в 1973 году собрали первую персональную машину с мышью и окнами (<strong>Xerox Alto</strong>), и разберём, как <strong>Apple, IBM PC и Microsoft</strong> вынесли компьютер из серверных комнат на каждый письменный стол.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и прикиньте архитектурный выбор: <em>вы запускаете serverless-функцию (AWS Lambda), которая просыпается на 80 мс, обрабатывает один JSON и засыпает, и параллельно — платёжный движок, работающий 24/7 с требованием p99 &lt; 2 мс. Для какой из двух задач «холодный» старт JVM с JIT-прогревом будет проблемой, а где пригодится Rust/Go или AOT (GraalVM)?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>John Backus — «The History of Fortran I, II, and III» (1978)</strong> — честная история создания первого оптимизирующего компилятора.</li>
        <li><strong>Edsger W. Dijkstra — «Go To Statement Considered Harmful» (CACM, 1968)</strong> — двухстраничное письмо, перевернувшее стиль написания программ.</li>
        <li><strong>John McCarthy — «Recursive Functions of Symbolic Expressions and Their Computation by Machine» (1960)</strong> — статья о Lisp, где впервые описана автоматическая сборка мусора.</li>
        <li><strong>Richard Jones, Antony Hosking, Eliot Moss — «The Garbage Collection Handbook»</strong> — исчерпывающее руководство по алгоритмам GC.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. GC Evolution Tabs */
    const gcTabs = rootEl.querySelector('#gcEvolutionWidget');
    if (gcTabs) {
      const buttons = gcTabs.querySelectorAll('.tab-btn');
      const panels = gcTabs.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 2. Compiler & JIT SVG Inspector */
    const compNodes = {
      ast: {
        title: 'Лексер, парсер и AST (Абстрактное синтаксическое дерево)',
        speed: 'Фронтенд компилятора',
        role: 'Превращает текст программы в дерево выражений, проверяет синтаксис и статические типы (если они есть в языке).',
        history: 'Именно на этом этапе строгие языки вроде Rust (borrow checker) отлавливают гонки данных и висячие указатели ещё до запуска программы.',
        consequence: 'Разделение на фронтенд (язык → IR) и бэкенд (IR → CPU) позволило LLVM поддерживать десятки языков (C++, Rust, Swift) и десятки архитектур без дублирования оптимизаторов.'
      },
      ir: {
        title: 'Промежуточное представление (SSA IR / Байткод)',
        speed: 'Машинно-независимый слой',
        role: 'Упрощённый линейный код (как LLVM IR или JVM Bytecode), в котором удобно искать мёртвый код, выносить инварианты за циклы и сворачивать константы.',
        history: 'Байткод JVM (1995) дал Java переносимость: один .jar файл запускается на Windows x86, Linux ARM и macOS Apple Silicon.',
        consequence: 'На базе того же JVM-байткода позже выросли Kotlin, Scala и Clojure — им не пришлось с нуля писать свой оптимизатор и сборщик мусора.'
      },
      interp: {
        title: 'Интерпретатор + профилировщик (Tier 0)',
        speed: 'Мгновенный старт · сбор статистики',
        role: 'Исполняет байткод сразу без ожидания долгой компиляции, попутно считая, какие циклы «горячие» и какие реальные типы объектов проходят через каждый метод.',
        history: 'В ранней Java (1995) конвейер заканчивался здесь — поэтому язык казался мучительно медленным.',
        consequence: 'В короткоживущих CLI-утилитах или serverless-функциях программа часто завершается раньше, чем успеет прогреть профиль для JIT.'
      },
      jit: {
        title: 'Адаптивный JIT-компилятор (HotSpot C2 / V8 TurboFan)',
        speed: 'Спекулятивная оптимизация в рантайме',
        role: 'Компилирует горячие методы в нативный машинный код. Используя живой профиль, встраивает виртуальные вызовы (inlining) и через Escape Analysis размещает временные объекты прямо на стеке вместо кучи.',
        history: 'Перекочевал из академических проектов Smalltalk/Self в HotSpot (1999), а в 2008 году по тому же рецепту Google разогнал JavaScript в движке V8.',
        consequence: 'JIT тратит CPU и RAM на саму компиляцию в первые секунды работы — отсюда проблема «холодного старта» микросервисов при автоскейлинге.'
      },
      native: {
        title: 'Нативный машинный код (x86-64 / ARM64)',
        speed: 'Полная скорость кремния + SIMD',
        role: 'Использует реальные регистры и векторные инструкции конкретного процессора, на котором прямо сейчас запущен сервис (например, AVX2 или NEON).',
        history: 'Статический AOT-бинарник часто собирают под «средний старый CPU», чтобы работал везде. JIT видит точный процессор под ногами и включает его свежие инструкции автоматически.',
        consequence: 'По скорости в длинных числовых и серверных циклах прогретый JIT вплотную приближается к коду на C++.'
      },
      deopt: {
        title: 'Deoptimization (откат оптимистичной гипотезы)',
        speed: 'Страховка безопасности JIT',
        role: 'Если JIT предположил, что интерфейс List в этом методе всегда получает ArrayList, и встроил его код, но через час пришёл LinkedList — срабатывает проверка-страж, состояние стека восстанавливается, и выполнение откатывается в интерпретатор.',
        history: 'Без deoptimization агрессивный JIT был бы невозможен в языках с динамической загрузкой классов (Java) или динамическими типами (JavaScript).',
        consequence: 'Если в горячем коде на JS или Java постоянно смешивать разные типы/формы объектов (megamorphic call sites), JIT теряет возможность оптимизации и резко сбрасывает скорость.'
      }
    };

    const compInspector = rootEl.querySelector('#compilerInspector');
    const compSvgNodes = rootEl.querySelectorAll('#compilerPipelineWidget .svg-node');
    function renderComp(key) {
      const info = compNodes[key];
      if (!info || !compInspector) return;
      compSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      compInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.speed}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Исторический контекст</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Эффект в продакшене</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    compSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderComp(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderComp(node.dataset.node);
        }
      });
    });
    renderComp('ast');

    /* 3. Runtime & GC Trade-off Simulator */
    const rtWidget = rootEl.querySelector('#runtimeTradeoffWidget');
    if (rtWidget) {
      const rtBtns = rtWidget.querySelectorAll('.tab-btn');
      const allocSlider = rtWidget.querySelector('#rtAlloc');
      const heapSlider = rtWidget.querySelector('#rtHeap');
      const warmupSlider = rtWidget.querySelector('#rtWarmup');
      const allocVal = rtWidget.querySelector('#rtAllocVal');
      const heapVal = rtWidget.querySelector('#rtHeapVal');
      const warmupVal = rtWidget.querySelector('#rtWarmupVal');
      const rtBadge = rtWidget.querySelector('#rtBadge');
      const rtMetrics = rtWidget.querySelector('#rtMetrics');
      const rtVerdict = rtWidget.querySelector('#rtVerdict');

      let currentRt = 'jvm_g1';

      function renderRt() {
        const allocMBs = Number(allocSlider.value); // 50..2000 MB/s
        const heapGB = Number(heapSlider.value); // 1..64 GB
        const warmupSec = Number(warmupSlider.value); // 1..120 s

        allocVal.textContent = `${allocMBs} МБ/с`;
        heapVal.textContent = `${heapGB} ГБ`;
        warmupVal.textContent = `${warmupSec} сек`;

        // Warmup curve for JIT: starts slow, reaches ~1.0 around 25-40s
        const jitFactor = Math.min(1, 0.25 + (warmupSec / 35) * 0.75);

        let throughputRps = 0;
        let p50Ms = 0;
        let p99Ms = 0;
        let memOverhead = '';
        let badgeText = '';
        let badgeCls = 'badge badge-emerald';
        let verdict = '';

        if (currentRt === 'jvm_g1') {
          const gcPressure = allocMBs / (heapGB * 250); // higher alloc / smaller heap = heavier GC
          throughputRps = Math.round(42000 * jitFactor * Math.max(0.45, 1 - gcPressure * 0.14));
          p50Ms = Number((1.8 / jitFactor).toFixed(1));
          const gcPauseMs = Math.round(12 + heapGB * 2.2 + gcPressure * 38);
          p99Ms = Number((p50Ms + gcPauseMs).toFixed(1));
          memOverhead = `${(heapGB * 1.35).toFixed(1)} ГБ RSS`;
          badgeText = 'JVM · G1 GC';
          badgeCls = p99Ms > 80 ? 'badge badge-rose' : 'badge badge-accent';
          verdict =
            warmupSec < 15
              ? `<strong>Холодный старт JIT (${warmupSec} с):</strong> код ещё частично крутится в интерпретаторе и компилируется на лету — пропускная способность далека от пика. Дайте сервису прогреться.`
              : `<strong>Профиль G1 GC:</strong> высокий throughput (${throughputRps.toLocaleString('ru-RU')} RPS), но при темпе аллокаций ${allocMBs} МБ/с и куче ${heapGB} ГБ периодические Stop-the-World паузы уводят p99 до ~${p99Ms} мс.`;
        } else if (currentRt === 'jvm_zgc') {
          const barrierTax = 0.88; // ~12% CPU tax for concurrent read barriers
          throughputRps = Math.round(42000 * jitFactor * barrierTax);
          p50Ms = Number((2.0 / jitFactor).toFixed(1));
          // ZGC pauses stay sub-millisecond regardless of heap size, unless allocation stalls
          const allocStall = allocMBs > heapGB * 180 ? (allocMBs - heapGB * 180) * 0.03 : 0;
          p99Ms = Number((p50Ms + 0.9 + allocStall).toFixed(1));
          memOverhead = `${(heapGB * 1.6).toFixed(1)} ГБ RSS`;
          badgeText = 'JVM · ZGC (Low-Pause)';
          badgeCls = 'badge badge-emerald';
          verdict =
            allocStall > 2
              ? `<strong>Осторожно — Allocation Stall:</strong> потоки создают ${allocMBs} МБ/с быстрее, чем параллельный ZGC успевает очищать кучу ${heapGB} ГБ. Увеличьте запас RAM или снизьте число временных объектов.`
              : `<strong>Обмен CPU и RAM на ровный p99:</strong> за счёт ~12% накладных расходов на барьеры и запаса памяти ZGC удерживает p99 около ${p99Ms} мс даже на куче ${heapGB} ГБ.`;
        } else if (currentRt === 'aot') {
          throughputRps = Math.round(52000 * Math.max(0.7, 1 - (allocMBs / 8000)));
          p50Ms = 1.1;
          p99Ms = Number((1.9 + allocMBs * 0.0012).toFixed(1));
          memOverhead = `${(heapGB * 0.65).toFixed(1)} ГБ RSS`;
          badgeText = 'Rust / C++ · AOT';
          badgeCls = 'badge badge-cobalt';
          verdict = `<strong>Максимальная предсказуемость:</strong> нет прогрева JIT (пиковая скорость с первой миллисекунды) и нет пауз GC — p99 держится около ${p99Ms} мс при минимальном потреблении RAM. Цена: сложнее и дольше разработка (в C++ — риск багов памяти, в Rust — строгий borrow checker).`;
        } else {
          throughputRps = Math.round(3200 * Math.max(0.55, 1 - allocMBs / 5000));
          p50Ms = 11.5;
          const cyclicGcMs = Math.round(8 + heapGB * 1.4 + allocMBs * 0.015);
          p99Ms = Number((p50Ms + cyclicGcMs).toFixed(1));
          memOverhead = `${(heapGB * 1.8).toFixed(1)} ГБ RSS`;
          badgeText = 'Python · Интерпретатор';
          badgeCls = 'badge badge-accent';
          verdict = `<strong>Ставка на скорость прототипирования:</strong> интерпретация байткода и GIL ограничивают чистый CPU-bound код (~${throughputRps.toLocaleString('ru-RU')} RPS), зато тяжёлые расчёты в ML/аналитике Python спускает в нативные библиотеки на C/C++/CUDA (NumPy, PyTorch).`;
        }

        rtBadge.className = badgeCls;
        rtBadge.textContent = badgeText;
        rtMetrics.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Пропускная способность</div>
            <div class="metric-value">${throughputRps.toLocaleString('ru-RU')} RPS</div>
            <div class="metric-hint">прогрев: ${currentRt.startsWith('jvm') ? Math.round(jitFactor * 100) + '%' : 'не нужен (100%)'}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Задержка p50 / p99</div>
            <div class="metric-value">${p50Ms} / ${p99Ms} мс</div>
            <div class="metric-hint">хвост с учётом GC</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Потребление RAM</div>
            <div class="metric-value">${memOverhead}</div>
            <div class="metric-hint">для рабочей кучи ${heapGB} ГБ</div>
          </div>
        `;
        rtVerdict.innerHTML = verdict;
      }

      rtBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentRt = btn.dataset.rt;
          rtBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderRt();
        });
      });
      allocSlider.addEventListener('input', renderRt);
      heapSlider.addEventListener('input', renderRt);
      warmupSlider.addEventListener('input', renderRt);
      renderRt();
    }

    /* 4. Quiz (answers distributed: [0, 3, 1, 2, 3, 1]) */
    const quizData = [
      {
        q: '1. Почему именно Fortran (1957), а не более ранние трансляторы, смог убедить программистов слезть с ассемблера?',
        options: [
          'Команда Джона Бэкуса вложила основные силы в оптимизирующий компилятор, который выдавал машинный код почти не медленнее ручного ассемблера',
          'IBM законодательно запретила ассемблер на всех своих мейнфреймах в 1957 году',
          'Fortran стал первым языком со встроенной сборкой мусора и виртуальной машиной',
          'Ассемблер не умел работать с числами с плавающей точкой'
        ],
        answer: 0,
        explanation: 'Ранние интерпретаторы тормозили в 10–20 раз, что было неприемлемо на дорогом железе. Оптимизатор Fortran доказал, что высокая абстракция не обязана убивать производительность.'
      },
      {
        q: '2. В чём заключался главный аргумент письма Эдсгера Дейкстры «Go To Statement Considered Harmful» (1968)?',
        options: [
          'Инструкция GOTO тратит слишком много электричества в транзисторах АЛУ',
          'Оператор GOTO нельзя скомпилировать на процессорах без кэша L1',
          'Без GOTO программы занимают ровно вдвое меньше места на жёстком диске',
          'Беспорядочные прыжки ломают соответствие между статическим текстом программы и реальным путём её выполнения, делая крупный код неподдерживаемым'
        ],
        answer: 3,
        explanation: 'Структурные блоки (if, while, функции) позволяют человеку рассуждать о состоянии программы локально, не держа в голове паутину произвольных переходов.'
      },
      {
        q: '3. На какое наблюдение опираются сборщики мусора с поколениями (Generational GC), чтобы не останавливать сервер на секунды?',
        options: [
          'Все объекты в памяти всегда имеют одинаковый размер 64 байта',
          'Подавляющее большинство созданных объектов умирает почти сразу, поэтому достаточно часто и быстро чистить маленькую область молодых объектов (Young Gen)',
          'Старые объекты вообще никогда не нужно удалять до перезапуска сервера',
          'Сборщик мусора работает только когда на сервере нет ни одного пользователя'
        ],
        answer: 1,
        explanation: 'Временные строки, запросы и буферы живут миллисекунды. Чистить маленькое молодое поколение копированием на порядок быстрее, чем каждый раз сканировать десятки гигабайт всей кучи.'
      },
      {
        q: '4. Как JIT-компилятор (например, в JVM HotSpot или V8) может иногда обогнать заранее скомпилированный (AOT) бинарник на C++?',
        options: [
          'JIT полностью отключает проверку прав доступа в MMU процессора',
          'Байткод сам по себе исполняется быстрее машинных инструкций процессора',
          'JIT собирает реальный профиль в рантайме (какие ветки и типы действительно приходят) и встраивает горячие полиморфные вызовы под конкретный CPU под ногами',
          'JIT умеет запускать один поток одновременно на всех ядрах без синхронизации'
        ],
        answer: 2,
        explanation: 'Статический компилятор не знает, какие классы загрузятся в продакшене и какая ветка срабатывает в 99.9% случаев. JIT видит живой трафик и оптимизирует код спекулятивно (с откатом deopt при изменении условий).'
      },
      {
        q: '5. Какой врождённый недостаток есть у простого подсчёта ссылок (Reference Counting) по сравнению с трассирующим Mark-and-Sweep?',
        options: [
          'Он требует остановки всех потоков на несколько секунд при каждом удалении объекта',
          'Он не работает в языках с динамической типизацией',
          'Он умеет освобождать только строки, но не массивы',
          'Он сам по себе не способен освободить циклические ссылки (когда объект A и объект B ссылаются друг на друга) и тратит время на обновление счётчиков'
        ],
        answer: 3,
        explanation: 'Если A и B ссылаются друг на друга, их счётчики остаются >= 1, даже когда на них больше никто не указывает. Поэтому в Python поверх подсчёта ссылок стоит дополнительный сборщик циклов.'
      },
      {
        q: '6. Какую цену платят современные низколатентные сборщики мусора вроде JVM ZGC за удержание пауз ниже 1 мс?',
        options: [
          'Они полностью запрещают создавать объекты больше 4 КБ',
          'Они тратят дополнительный процент CPU (на барьеры чтения/записи и фоновую работу) и требуют больше запаса свободной оперативной памяти',
          'Они переводят приложение обратно в режим медленного интерпретатора',
          'Они требуют вручную расставлять вызовы free() для больших массивов'
        ],
        answer: 1,
        explanation: 'Бесплатных алгоритмов GC не бывает: чтобы почти убрать паузы Stop-the-World, работу сборщика размазывают параллельно с потоками приложения ценой ~10–15% CPU и дополнительного запаса RAM.'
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
