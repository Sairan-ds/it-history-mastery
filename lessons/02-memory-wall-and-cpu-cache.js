window.ITH_LESSONS['02-memory-wall-and-cpu-cache'] = {
  lead: 'Между 1980 и 2005 годом процессоры ускорились в тысячи раз, а оперативная память почти топталась на месте. Чтобы скрыть этот разрыв, инженеры построили внутри чипа сложнейшую систему угадывания и кэшей, которая спустя годы определила и скорость структур данных, и дыры безопасности вроде Spectre.',
  html: `
    <section class="lesson-section">
      <h2 id="memory-wall">Стена памяти: как процессор обогнал DRAM в триста раз</h2>
      <p>В 1971 году микропроцессор Intel 4004 работал на частоте 740 кГц и успевал получить байт из оперативной памяти за один-два такта. Процессор и память жили в одном темпе. Но дальше вмешалась физика кремния: логические транзисторы CPU и ячейки динамической памяти DRAM развивались по разным законам.</p>
      <p>Транзисторы внутри процессора с каждым техпроцессом становились меньше и переключались быстрее. С 1980 по 2000 год однопоточная производительность CPU росла примерно на 50–60% в год. Оперативную память оптимизировали ради другой цели: максимальной ёмкости за минимальный доллар. Ячейка DRAM состоит всего из одного транзистора и крошечного конденсатора. Чтобы прочитать бит, заряд с конденсатора приходится считать, усилить, а затем записать обратно, потому что чтение разрушает заряд. Задержка DRAM снижалась всего на 7% в год.</p>
      <p>В 1995 году Уильям Вульф и Салли Макки из Университета Вирджинии опубликовали короткую четырёхстраничную заметку <strong>«Hitting the Memory Wall»</strong>. Они показали расчётом: если кривые не изменятся, скоро любая программа будет тратить почти всё время не на вычисления, а на ожидание памяти. К 2005 году так и случилось. Современное ядро на частоте 3–4 ГГц выполняет такт за ~0.3 нс, а поход в оперативную память занимает 80–100 нс. За время одного промаха в RAM процессор успел бы выполнить 250–300 инструкций.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковая попытка: собрать всю память из быстрой SRAM</div>
        <p>Быстрая статическая память (SRAM) умеет отвечать за доли наносекунды, потому что не использует конденсаторы и не требует перезарядки. Почему бы не сделать всю оперативную память на 64 ГБ из SRAM? Ответ упирается в площадь кристалла и цену: одна ячейка SRAM требует 6 транзисторов вместо 1 транзистора и конденсатора в DRAM, потребляет больше энергии и стоит на порядки дороже. Поставить гигабайты SRAM рядом с ядром физически невозможно — и сигналы до дальних банков всё равно шли бы слишком долго со скоростью света.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="locality-and-caches">Принцип локальности и пирамида кэшей L1 / L2 / L3</h2>
      <p>Если нельзя сделать память одновременно огромной и быстрой, приходится использовать хитрость, которую инженеры подсмотрели в реальных программах. Почти никакой код не обращается к памяти равномерно по случайным адресам. Работает <strong>принцип локальности</strong>, у которого два лица:</p>
      <ul>
        <li><strong>Временная локальность (temporal locality):</strong> если программа прочитала переменную сейчас, с высокой вероятностью она обратится к ней снова через пару наносекунд (счётчик цикла, вершина стека, горячий конфиг).</li>
        <li><strong>Пространственная локальность (spatial locality):</strong> если программа прочитала байт по адресу <code>0x1000</code>, скорее всего, следующим понадобится <code>0x1004</code> (элемент массива, соседнее поле структуры, следующая машинная инструкция).</li>
      </ul>
      <p>На этом наблюдении в 1968 году построили первый серийный кэш в мейнфрейме <strong>IBM System/360 Model 85</strong>, а в 1990-х перенесли пирамиду памяти прямо на кристалл микропроцессора. Чем ближе память к АЛУ, тем она меньше и быстрее: крошечный <strong>L1</strong> (32–64 КБ на ядро, ~1 нс, разделён на L1i для инструкций и L1d для данных), средний <strong>L2</strong> (256 КБ–2 МБ, ~3–5 нс) и общий для всех ядер <strong>L3</strong> (16–128 МБ, ~12–20 нс). Ниже лежит гигабайтная DRAM (~80–100 нс).</p>

      <div class="widget-card" id="cacheArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Иерархия памяти и конвейер внутри современного ядра</div>
            <div class="widget-subtitle">Кликните по любому блоку, чтобы увидеть задержку, физику и побочные эффекты</div>
          </div>
          <span class="badge badge-cobalt">0.3 нс → 100 нс</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 245" role="img" aria-label="Иерархия кэшей L1, L2, L3, DRAM и конвейер процессора">
              <defs>
                <marker id="l02Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="16" y="16" width="560" height="212" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="32" y="38" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">КРИСТАЛЛ CPU (SRAM + ЛОГИКА)</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="154" y1="88" x2="188" y2="88" marker-end="url(#l02Arrow)" />
                <line class="svg-arrow" x1="316" y1="88" x2="348" y2="88" marker-end="url(#l02Arrow)" />
                <line class="svg-arrow" x1="452" y1="115" x2="478" y2="115" marker-end="url(#l02Arrow)" />
                <line class="svg-arrow" x1="564" y1="115" x2="612" y2="115" marker-end="url(#l02Arrow)" />
                <line class="svg-arrow" x1="94" y1="126" x2="94" y2="152" marker-end="url(#l02Arrow)" />
              </g>

              <g class="svg-node active" data-node="regs" tabindex="0">
                <rect x="32" y="54" width="122" height="72" rx="10" />
                <text class="node-label" x="93" y="84" text-anchor="middle">Регистры + АЛУ</text>
                <text class="node-sub" x="93" y="104" text-anchor="middle">~0.3 нс · 1 такт</text>
              </g>

              <g class="svg-node" data-node="ooo" tabindex="0">
                <rect x="32" y="154" width="284" height="56" rx="10" />
                <text class="node-label" x="174" y="179" text-anchor="middle">Конвейер + Branch Predictor + OoO</text>
                <text class="node-sub" x="174" y="197" text-anchor="middle">Спекулятивное исполнение наперёд</text>
              </g>

              <g class="svg-node" data-node="l1" tabindex="0">
                <rect x="190" y="54" width="126" height="72" rx="10" />
                <text class="node-label" x="253" y="82" text-anchor="middle">Кэш L1 (i + d)</text>
                <text class="node-sub" x="253" y="100" text-anchor="middle">~1 нс · 3–4 такта</text>
                <text class="node-sub" x="253" y="114" text-anchor="middle">32–64 КБ / ядро</text>
              </g>

              <g class="svg-node" data-node="l2" tabindex="0">
                <rect x="350" y="54" width="102" height="122" rx="10" />
                <text class="node-label" x="401" y="103" text-anchor="middle">Кэш L2</text>
                <text class="node-sub" x="401" y="123" text-anchor="middle">~4 нс</text>
                <text class="node-sub" x="401" y="139" text-anchor="middle">0.5–2 МБ</text>
              </g>

              <g class="svg-node" data-node="l3" tabindex="0">
                <rect x="480" y="48" width="84" height="134" rx="10" />
                <text class="node-label" x="522" y="103" text-anchor="middle">Кэш L3</text>
                <text class="node-sub" x="522" y="123" text-anchor="middle">~15 нс</text>
                <text class="node-sub" x="522" y="139" text-anchor="middle">Общий</text>
              </g>

              <g class="svg-node" data-node="dram" tabindex="0">
                <rect x="614" y="38" width="146" height="162" rx="10" />
                <text class="node-label" x="687" y="100" text-anchor="middle">DRAM (RAM)</text>
                <text class="node-sub" x="687" y="120" text-anchor="middle">~90 нс · ~300 такт.</text>
                <text class="node-sub" x="687" y="138" text-anchor="middle">16–512 ГБ</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="cacheArchInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cache-lines-false-sharing">Cache lines (64 байта): почему массив бьёт связный список</h2>
      <p>Процессор никогда не тянет из RAM один-единственный байт. Контроллер памяти пересылает данные порциями — <strong>кэш-линиями (cache lines)</strong>. На большинстве современных процессоров x86 и ARM размер такой линии равен <strong>64 байтам</strong> (на Apple Silicon — 128 байт).</p>
      <p>Когда ваш код просит прочитать одно 8-байтовое число из массива, CPU привозит в L1 сразу 64 байта — то есть это число и семь соседних. Следующие семь итераций цикла вообще не ходят в RAM и читают данные из L1 за 1 нс. Плюс включается аппаратный <strong>prefetcher</strong>: он замечает линейный шаг чтения и подгружает очередную кэш-линию заранее, до того как программа её запросит.</p>
      <p>У связного списка (<code>LinkedList</code>) каждый узел выделяется отдельно в куче и может лежать в произвольном месте оперативной памяти. Процессор привозит 64 байта, использует из них 8–16 байт и выбрасывает остальное, а prefetcher не может угадать следующий адрес, пока не дождётся указателя <code>node.next</code>. Начинается <em>pointer chasing</em> — цепочка последовательных промахов по 90 нс каждый. При одинаковой асимптотике <code>O(N)</code> обход массива оказывается в 8–20 раз быстрее.</p>

      <div class="widget-card" id="cacheSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор локальности: массив vs связный список и False Sharing</div>
            <div class="widget-subtitle">Меняйте структуру данных, размер набора и шаг чтения — следите за промахами кэша</div>
          </div>
          <span class="badge badge-accent" id="cacheModeBadge">Массив (stride 1)</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-mode="array">Плотный массив (int64[])</button>
            <button type="button" class="tab-btn" data-mode="stride">Массив с шагом (stride)</button>
            <button type="button" class="tab-btn" data-mode="list">Связный список (Pointer Chasing)</button>
            <button type="button" class="tab-btn" data-mode="false-sharing">2 потока: False Sharing</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cacheItemsSlider">Количество элементов</label>
                <span class="calc-field-val" id="cacheItemsVal">1 000 000</span>
              </div>
              <input type="range" id="cacheItemsSlider" min="1" max="16" step="1" value="4" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cacheStrideSlider" id="cacheSecondLabel">Шаг обхода (элементов)</label>
                <span class="calc-field-val" id="cacheSecondVal">1 (8 байт)</span>
              </div>
              <input type="range" id="cacheStrideSlider" min="1" max="16" step="1" value="1" />
            </div>
          </div>

          <div class="calc-metrics" id="cacheSimMetrics"></div>
          <div id="cacheLineVisual" style="margin: 14px 0;"></div>
          <div class="calc-verdict" id="cacheSimVerdict"></div>
        </div>
      </div>

      <h3>Ловушка многоядерности: False Sharing</h3>
      <p>У кэш-линий есть коварный побочный эффект в многопоточном коде. Предположим, два потока на разных ядрах увеличивают два независимых счётчика: <code>counters[0]++</code> и <code>counters[1]++</code>. Переменные разные, блокировки не нужны. Но обе лежат рядом и попадают в одну и ту же 64-байтовую кэш-линию.</p>
      <p>Чтобы ядра не видели устаревших данных, аппаратный протокол когерентности кэшей (<strong>MESI / MOESI</strong>) разрешает менять линию только одному ядру в момент времени. Ядро 1 меняет <code>counters[0]</code> и инвалидирует копию этой линии у ядра 2. Через наносекунду ядро 2 меняет <code>counters[1]</code> и перетягивает линию обратно. Кэш-линия летает между ядрами как мячик для пинг-понга, и два потока работают медленнее одного. Лечится это выравниванием структур по границе 64 байт (padding, в Java — аннотация <code>@Contended</code>, в Rust/C++ — <code>alignas(64)</code>).</p>
    </section>

    <section class="lesson-section">
      <h2 id="pipeline-spectre">Конвейер, предсказание ветвлений и расплата 2018 года (Spectre)</h2>
      <p>Одни кэши не спасали: пока инструкция ждала данные из L2 или L3, АЛУ всё равно простаивало. Инженеры придумали три агрессивных трюка, которые превратили CPU из простого исполнителя команд в предсказателя будущего:</p>
      <ol>
        <li><strong>Конвейер (Pipelining):</strong> инструкцию разбили на 14–20 стадий (как сборку автомобиля). Пока первая команда складывает числа, вторая уже декодируется, а третья загружается из L1i.</li>
        <li><strong>Исполнение вне порядка (Out-of-Order Execution, OoO):</strong> если команда №1 застряла в ожидании RAM, процессор смотрит вперёд на сотни инструкций, находит независимые команды №2 и №3 и выполняет их прямо сейчас. Итог он фиксирует строго в исходном порядке через Reorder Buffer (ROB).</li>
        <li><strong>Предсказание ветвлений (Branch Prediction):</strong> при встрече с <code>if (cond)</code> процессор не ждёт вычисления условия. Специальная таблица истории угадывает, куда пойдёт программа (точность выше 95%), и CPU начинает исполнять ветку <em>спекулятивно</em>. Если прогноз ошибся, результаты отбрасываются, а конвейер очищается с потерей 15–20 тактов.</li>
      </ol>
      <p>Именно поэтому отсортированный массив с условием внутри цикла иногда обрабатывается в 3–5 раз быстрее неотсортированного: предсказатель ветвлений быстро выучивает длинные серии <code>true</code> и <code>false</code> и почти не ошибается.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Побочный эффект через 25 лет: Spectre и Meltdown (2018)</div>
        <p>Когда предсказатель ветвлений ошибается, процессор честно откатывает регистры и память — программа ничего не замечает. Но выяснилось, что спекулятивная ветка успевает <strong>подтянуть секретные данные в кэш L1</strong>. Откатить содержимое кэша инженеры не стали, посчитав это незаметной деталью реализации. В январе 2018 года исследователи (Пол Кохер, команда Google Project Zero и TU Graz) показали атаки <strong>Spectre</strong> и <strong>Meltdown</strong>: злоумышленник замеряет время доступа к своим адресам (1 нс против 90 нс) и по побочному каналу кэша считывает чужую память ядра или соседней вкладки браузера. Исправления (KPTI, retpoline) стоили серверам от 5% до 30% производительности на системных вызовах.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="end-of-frequency">2005 год: конец «бесплатного обеда» и переход к многоядерности</h2>
      <p>Тридцать лет разработчики опирались на <strong>масштабирование Деннарда</strong> (сформулировано в 1974 году Робертом Деннардом в IBM): при уменьшении транзистора пропорционально снижались и напряжение, и энергопотребление на единицу площади. Поэтому частоту CPU удавалось гнать вверх без расплавления кристалла: 100 МГц → 500 МГц → 1 ГГц → 3.8 ГГц в Pentium 4.</p>
      <p>Около 2004–2005 года физика захлопнула дверь. На масштабе ниже 90 нм токи утечки через тончайшие слои диэлектрика перестали падать, и снижать напряжение дальше стало невозможно. Intel отменила проект 4-гигагерцового Pentium 4 (Tejas), который грозил превратиться в электроплиту. Герб Саттер в 2005 году вышел со знаменитой статьёй <strong>«The Free Lunch Is Over»</strong>: однопоточный код больше не будет автоматически ускоряться вдвое каждые два года.</p>

      <div class="widget-card" id="memoryTimelineWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Четыре этапа борьбы со стеной памяти</div>
            <div class="widget-subtitle">Переключайте эпохи, чтобы проследить цепочку «решение → новая проблема»</div>
          </div>
          <span class="badge badge-emerald">1970 → 2025</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="e70">1970-е: прямая DRAM</button>
            <button type="button" class="tab-btn" data-tab="e90">1990-е: кэши и OoO</button>
            <button type="button" class="tab-btn" data-tab="e05">2005+: многоядерность</button>
            <button type="button" class="tab-btn" data-tab="e18">2018+: Spectre и HBM</button>
          </div>

          <div class="tab-panel active" data-panel="e70">
            <p><strong>Реальность:</strong> CPU и память работают на сопоставимых частотах. Главная забота программиста — уместиться в десятки килобайт RAM.</p>
            <p><strong>Что сломалось:</strong> транзисторы логики начали ускоряться в 7–8 раз быстрее ячеек DRAM. Появился первый разрыв.</p>
          </div>
          <div class="tab-panel" data-panel="e90">
            <p><strong>Реальность:</strong> в Pentium Pro (1995) объединили кэши L1/L2, Out-of-Order и спекулятивное исполнение. Однопоточный код ускорялся без переписывания.</p>
            <p><strong>Что сломалось:</strong> сложность логики и тепловыделение взлетели. К 2004 году чип на 4 ГГц уже нельзя было охладить обычным кулером.</p>
          </div>
          <div class="tab-panel" data-panel="e05">
            <p><strong>Реальность:</strong> лишние транзисторы закона Мура пустили на размножение ядер (2 → 8 → 64 → 128). Появилась гонка когерентности кэшей (MESI), NUMA-узлы и false sharing.</p>
            <p><strong>Что сломалось:</strong> писать корректный многопоточный код с мьютексами стало тяжело, что породило Go (горутины), Rust (ownership) и акторные модели.</p>
          </div>
          <div class="tab-panel" data-panel="e18">
            <p><strong>Реальность:</strong> спекуляция обернулась Spectre/Meltdown, а в эпоху нейросетей стена памяти вернулась в новом виде — генерация токенов LLM почти целиком упирается в пропускную способность видеопамяти HBM.</p>
            <p><strong>Ответ индустрии:</strong> многослойная память HBM рядом с кристаллом, Unified Memory (Apple M-серия) и квантизация весов (FP16 → FP8/INT4), чтобы гонять меньше байт по шине.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по стене памяти</h2>
      <p>Проверьте, как увязались физика кремния, кэш-линии и реальная производительность кода.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 2</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Уроку 3</h2>
      <p>Кэши и конвейеры научили процессор выжимать миллиарды операций в секунду. Но мощное железо всё равно простаивало по другой причине: пока один программист менял перфокарты или читал медленный диск, дорогой компьютер сидел без дела. А если запустить две программы в одной памяти, баг в первой затирал данные второй.</p>
      <p>В Уроке 3 разберём, как ради загрузки дорогого CPU и защиты программ друг от друга изобрели <strong>операционную систему, разделение времени (time-sharing), кольца привилегий и виртуальную память с TLB</strong>.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и сравните две структуры для хранения 1 млн координат частиц в игровом движке или аналитике: <strong>Array of Structures</strong> (<code>[{x, y, z, color, tag}, ...]</code>) против <strong>Structure of Arrays</strong> (<code>{x: [...], y: [...], z: [...]}</code>). Какая схема быстрее обновит только координату <code>x</code> и сколько байт из каждой 64-байтовой кэш-линии пойдёт в дело?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Ulrich Drepper — «What Every Programmer Should Know About Memory» (2007)</strong> — настольный справочник по DRAM, L1/L2/L3, NUMA и оптимизации структур данных под кэш.</li>
        <li><strong>John Hennessy &amp; David Patterson — «Computer Architecture: A Quantitative Approach»</strong> — классический учебник о конвейерах, предсказании ветвлений и законах производительности.</li>
        <li><strong>Wm. A. Wulf &amp; Sally A. McKee — «Hitting the Memory Wall: Implications of the Obvious» (1995)</strong> — короткая статья, давшая название проблеме Memory Wall.</li>
        <li><strong>Herb Sutter — «The Free Lunch Is Over» (2005)</strong> — эссе о конце роста частот и вынужденном переходе к многоядерности.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. SVG Cache & Pipeline Architecture Inspector */
    const archNodes = {
      regs: {
        title: 'Регистры и АЛУ внутри ядра',
        speed: '~0.3 нс (1 такт CPU)',
        role: 'Десятки 64-битных ячеек (плюс векторные регистры 256–512 бит), с которыми АЛУ работает напрямую на полной частоте кристалла.',
        history: 'Именно из-за дефицита регистров компиляторы тратят огромные усилия на раскраску графа (register allocation), чтобы не сбрасывать переменные на стек.',
        consequence: 'Пока операнд в регистре, вычисления почти бесплатны. Вся борьба в high-load коде идёт за то, чтобы вовремя подвозить данные в этот крошечный цех.'
      },
      l1: {
        title: 'Кэш первого уровня: L1i (код) и L1d (данные)',
        speed: '~1 нс (3–4 такта) · 32–64 КБ',
        role: 'Сверхбыстрая SRAM вплотную к ядру. Разделён на два независимых кэша, чтобы процессор мог в один такт читать и инструкцию, и данные (гарвардский трюк внутри схемы фон Неймана).',
        history: 'Появился прямо на кристалле CPU в 1989–1993 годах (Intel 486, Pentium), когда внешняя шина стала не успевать за частотой ядра.',
        consequence: 'Обмен с L1 идёт целыми 64-байтовыми линиями. Если горячий рабочий набор помещается в L1d, программа работает на пределе скорости ядра.'
      },
      l2: {
        title: 'Кэш второго уровня (L2)',
        speed: '~3–5 нс (12–15 тактов) · 256 КБ–2 МБ',
        role: 'Персональный буфер каждого ядра (иногда общий на пару ядер), ловящий всё, что не поместилось в крошечный L1.',
        history: 'В начале 1990-х L2 паяли отдельными чипами на материнской плате; затем перенесли в корпус процессора (Pentium II), а потом на сам кристалл.',
        consequence: 'Промах в L1 и попадание в L2 почти незаметны при работе Out-of-Order и prefetcher, но для случайных прыжков по памяти задержка уже копится.'
      },
      l3: {
        title: 'Общий кэш третьего уровня (L3 / LLC)',
        speed: '~12–20 нс (40–60 тактов) · 16–128 МБ',
        role: 'Последняя линия обороны перед медленной DRAM. Общий для всех ядер кристалла и служит точкой согласования кэшей между ядрами.',
        history: 'Стал обязательным после 2005 года, когда многоядерные процессоры начали активно обмениваться данными между потоками.',
        consequence: 'При false sharing ядра вынуждены синхронизировать 64-байтовую линию через когерентность L3, теряя десятки наносекунд на каждом инкременте счётчика.'
      },
      dram: {
        title: 'Оперативная память (DRAM)',
        speed: '~80–100 нс (250–300 тактов) · ГБ–ТБ',
        role: 'Дёшево хранит гигабайты за счёт крошечного конденсатора на бит (1T+1C). Требует периодической регенерации заряда и активации строк (row buffer).',
        history: 'Создана Робертом Деннардом в IBM (1966). Дешевизна сделала её стандартом RAM, но физика конденсаторов затормозила снижение задержки.',
        consequence: 'Каждый промах в DRAM — это 300 потерянных тактов. На серверах с несколькими сокетами (NUMA) доступ к чужому банку памяти стоит ещё в 1.5–2 раза дороже.'
      },
      ooo: {
        title: 'Конвейер, Out-of-Order и Branch Predictor',
        speed: '14–20 стадий · точность прогноза >95%',
        role: 'Переставляет независимые инструкции и спекулятивно выполняет ветки if/else до вычисления условия, чтобы скрыть задержки кэшей и RAM.',
        history: 'Алгоритм Томасуло (IBM 360/91, 1967) пережил второе рождение в Pentium Pro (1995) и стал стандартом для всех десктопных и серверных CPU.',
        consequence: 'Спекуляция меняет состояние кэша L1 даже при отмене ветки — эта аппаратная деталь в 2018 году открыла класс уязвимостей Spectre и Meltdown.'
      }
    };

    const archInspector = rootEl.querySelector('#cacheArchInspector');
    const archSvgNodes = rootEl.querySelectorAll('#cacheArchWidget .svg-node');
    function renderArchNode(key) {
      const info = archNodes[key];
      if (!info || !archInspector) return;
      archSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      archInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.speed}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Как к этому пришли</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Цена и влияние на код</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    archSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderArchNode(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderArchNode(node.dataset.node);
        }
      });
    });
    renderArchNode('regs');

    /* 2. Cache-Line & Locality Simulator */
    const simWidget = rootEl.querySelector('#cacheSimWidget');
    if (simWidget) {
      const modeBtns = simWidget.querySelectorAll('.tab-btn');
      const itemsSlider = simWidget.querySelector('#cacheItemsSlider');
      const secondSlider = simWidget.querySelector('#cacheStrideSlider');
      const itemsVal = simWidget.querySelector('#cacheItemsVal');
      const secondLabel = simWidget.querySelector('#cacheSecondLabel');
      const secondVal = simWidget.querySelector('#cacheSecondVal');
      const modeBadge = simWidget.querySelector('#cacheModeBadge');
      const metricsEl = simWidget.querySelector('#cacheSimMetrics');
      const visualEl = simWidget.querySelector('#cacheLineVisual');
      const verdictEl = simWidget.querySelector('#cacheSimVerdict');

      let currentMode = 'array';

      function formatInt(n) {
        return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      }

      function renderSim() {
        const millions = Number(itemsSlider.value) * 0.25; // 0.25M .. 4M elements
        const count = Math.round(millions * 1000000);
        const param = Number(secondSlider.value); // stride 1..16 or threads 1..16
        itemsVal.textContent = formatInt(count);

        let avgNs = 1.4;
        let usefulPct = 100;
        let cacheMissPct = 12.5;
        let badgeText = '';
        let verdict = '';
        let lineSlots = []; // 8 slots of 8 bytes = 64B cache line

        if (currentMode === 'array') {
          secondLabel.textContent = 'Размер элемента (байт)';
          const elemBytes = param <= 4 ? 8 : param <= 8 ? 16 : param <= 12 ? 32 : 64;
          secondVal.textContent = `${elemBytes} байт`;
          const perLine = 64 / elemBytes;
          // Sequential array: hardware prefetcher hides most DRAM latency
          const memMB = (count * elemBytes) / (1024 * 1024);
          const l3Fit = memMB <= 16;
          avgNs = (l3Fit ? 0.9 : 1.8) * (elemBytes / 8);
          cacheMissPct = Math.min(100, (100 / perLine));
          usefulPct = 100;
          badgeText = `Массив (${elemBytes}Б / эл.)`;
          verdict = `<strong>Почему так быстро:</strong> элементы лежат подряд. Из каждой 64-байтовой линии используются все 100% данных, а аппаратный prefetcher заранее подгружает следующие блоки до того, как цикл до них дойдёт. Объём рабочего набора: ${memMB.toFixed(1)} МБ.`;
          lineSlots = Array.from({ length: 8 }, (_, i) => ({
            label: `B${i * 8}`,
            used: true,
            tone: 'emerald'
          }));
        } else if (currentMode === 'stride') {
          secondLabel.textContent = 'Шаг обхода (элементов по 8Б)';
          secondVal.textContent = `stride ${param} (${param * 8}Б)`;
          const linesPerAccess = Math.min(1, param / 8);
          const hitsInLine = Math.ceil(8 / param);
          const pluralElem = (n) => (n === 1 ? 'нужный элемент' : n >= 2 && n <= 4 ? 'нужных элемента' : 'нужных элементов');
          usefulPct = Math.round((1 / Math.min(8, param)) * 100);
          cacheMissPct = Math.min(100, Math.round(linesPerAccess * 100));
          // Beyond stride 8 (64B), every step hits a new cache line and prefetcher weakens
          avgNs = param <= 2 ? 1.8 : param <= 8 ? 1.8 + (param - 1) * 2.4 : 18 + (param - 8) * 4.5;
          badgeText = `Шаг ${param} (${param * 8}Б)`;
          verdict =
            param >= 8
              ? `<strong>Порог кэш-линии пройден (${param * 8} байт >= 64 байт):</strong> каждое чтение тянет из памяти новую линию ради 1 нужного 8-байтового числа — 87.5% пропускной способности шины уходит впустую.`
              : param === 1
              ? `<strong>Полное попадание (stride 1):</strong> в одной 64-байтовой линии лежат все 8 нужных элементов подряд — 100% привезённых байтов идёт в дело.`
              : `<strong>Частичное попадание:</strong> с шагом ${param} в показанной 64-байтовой линии оказывается ${hitsInLine} ${pluralElem(hitsInLine)} из 8. Как только шаг дорастёт до 8 (64 байта), выгода кэш-линии исчезнет.`;
          lineSlots = Array.from({ length: 8 }, (_, i) => ({
            label: `x[${i}]`,
            used: i % param === 0,
            tone: i % param === 0 ? 'accent' : 'muted'
          }));
        } else if (currentMode === 'list') {
          secondLabel.textContent = 'Фрагментация кучи (разброс)';
          const fragPct = Math.round((param / 16) * 100);
          secondVal.textContent = `${fragPct}%`;
          const memMB = (count * 24) / (1024 * 1024);
          const ramFactor = memMB > 16 ? 1 : 0.45;
          // Pointer chasing defeats prefetcher and OoO
          avgNs = (8 + (param / 16) * 78) * ramFactor;
          usefulPct = 25; // 16 bytes payload+ptr out of 64B line
          cacheMissPct = Math.min(99, Math.round(35 + (param / 16) * 63));
          badgeText = 'Pointer Chasing';
          verdict = `<strong>Тупик pointer chasing:</strong> процессор не знает адрес следующего узла, пока не получит текущий из памяти. Конвейер и Out-of-Order встают. При высокой фрагментации (${fragPct}%) почти каждый переход превращается в промах до L3/DRAM (~${avgNs.toFixed(0)} нс на элемент).`;
          lineSlots = Array.from({ length: 8 }, (_, i) => ({
            label: i === 0 ? 'val' : i === 1 ? 'next*' : 'чужое',
            used: i < 2,
            tone: i < 2 ? 'rose' : 'muted'
          }));
        } else {
          secondLabel.textContent = 'Дистанция между счётчиками (байт)';
          const distBytes = param * 8; // 8 .. 128 bytes
          secondVal.textContent = `${distBytes} байт`;
          const isFalseSharing = distBytes < 64;
          avgNs = isFalseSharing ? 46 - (distBytes / 64) * 4 : 2.1;
          cacheMissPct = isFalseSharing ? 94 : 2;
          usefulPct = isFalseSharing ? 25 : 100;
          badgeText = isFalseSharing ? 'False Sharing!' : 'Разные линии (OK)';
          verdict = isFalseSharing
            ? `<strong>Конфликт когерентности (MESI):</strong> два счётчика разных потоков разнесены всего на ${distBytes} байт (&lt; 64 байт) и попали в одну кэш-линию. Ядра непрерывно инвалидируют кэш друг друга — падение скорости в ~20 раз.`
            : `<strong>Проблема снята (padding ${distBytes} байт &gt;= 64 байт):</strong> счётчики легли в разные кэш-линии. Каждое ядро спокойно инкрементирует свой счётчик локально в L1 без пересылок по шине когерентности.`;
          lineSlots = Array.from({ length: 8 }, (_, i) => {
            if (i === 0) return { label: 'T1 cnt', used: true, tone: 'cobalt' };
            if (isFalseSharing && i === Math.min(7, param)) return { label: 'T2 cnt', used: true, tone: 'rose' };
            return { label: 'pad', used: false, tone: 'muted' };
          });
        }

        const totalMs = (count * avgNs) / 1e6;
        const baselineMs = (count * 1.6) / 1e6;
        const slowdown = totalMs / baselineMs;

        modeBadge.textContent = badgeText;
        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Средняя задержка на элемент</div>
            <div class="metric-value">${avgNs.toFixed(1)} нс</div>
            <div class="metric-hint">~${Math.round(avgNs * 3.2)} тактов CPU (3.2 ГГц)</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Время обхода (${formatInt(count)})</div>
            <div class="metric-value">${totalMs < 10 ? totalMs.toFixed(2) : totalMs.toFixed(1)} мс</div>
            <div class="metric-hint">${slowdown <= 1.15 ? 'эталонная скорость' : `в ${slowdown.toFixed(1)}× медленнее плотного массива`}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Полезные байты кэш-линии</div>
            <div class="metric-value">${usefulPct}%</div>
            <div class="metric-hint">промахов линий: ~${Math.round(cacheMissPct)}%</div>
          </div>
        `;

        const toneMap = {
          emerald: 'background: var(--emerald-soft); border-color: var(--emerald); color: var(--emerald); font-weight: 700;',
          accent: 'background: var(--accent-soft); border-color: var(--accent); color: var(--accent); font-weight: 700;',
          cobalt: 'background: var(--cobalt-soft); border-color: var(--cobalt); color: var(--cobalt); font-weight: 700;',
          rose: 'background: var(--rose-soft); border-color: var(--rose); color: var(--rose); font-weight: 700;',
          muted: 'background: var(--bg); border-color: var(--border); color: var(--text-muted);'
        };

        visualEl.innerHTML = `
          <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); margin-bottom: 6px; text-transform: uppercase;">
            Одна кэш-линия = 64 байта (8 слотов по 8 байт)
          </div>
          <div style="display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 6px;">
            ${lineSlots
              .map(
                (s) =>
                  `<div style="padding: 8px 4px; border-radius: 6px; border: 1.5px solid; text-align: center; font-family: var(--font-mono); font-size: 11px; ${toneMap[s.tone]}">${s.label}</div>`
              )
              .join('')}
          </div>
        `;
        verdictEl.innerHTML = verdict;
      }

      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentMode = btn.dataset.mode;
          modeBtns.forEach((b) => b.classList.toggle('active', b === btn));
          if (currentMode === 'array') secondSlider.value = '1';
          else if (currentMode === 'stride') secondSlider.value = '8';
          else if (currentMode === 'list') secondSlider.value = '14';
          else secondSlider.value = '1';
          renderSim();
        });
      });
      itemsSlider.addEventListener('input', renderSim);
      secondSlider.addEventListener('input', renderSim);
      renderSim();
    }

    /* 3. Memory Era Tabs */
    const eraTabs = rootEl.querySelector('#memoryTimelineWidget');
    if (eraTabs) {
      const buttons = eraTabs.querySelectorAll('.tab-btn');
      const panels = eraTabs.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 4. Quiz (answers distributed: [3, 0, 2, 1, 0, 3]) */
    const quizData = [
      {
        q: '1. Почему производители не делают всю оперативную память сервера (например, 256 ГБ) из быстрой SRAM вместо DRAM?',
        options: [
          'SRAM не умеет хранить 64-битные числа с плавающей точкой',
          'SRAM стирает данные при каждом чтении и требует медленной перезарядки',
          'SRAM работает только на процессорах с архитектурой ARM',
          'Ячейка SRAM требует ~6 транзисторов против 1 транзистора и конденсатора в DRAM, поэтому она намного крупнее, дороже и горячее'
        ],
        answer: 3,
        explanation: 'Плотность размещения и цена не позволяют сделать сотни гигабайт SRAM на кристалле, а выносить её далеко по плате бессмысленно из-за задержки сигнала.'
      },
      {
        q: '2. Почему последовательный проход по массиву на 10 млн чисел часто в 10–20 раз быстрее обхода связного списка того же размера?',
        options: [
          'Элементы массива лежат подряд: одна 64-байтовая кэш-линия привозит сразу несколько соседних чисел, а аппаратный prefetcher подгружает следующие заранее',
          'Для связного списка компилятор всегда отключает кэш L1',
          'Асимптотика обхода массива — O(log N), а связного списка — O(N²)',
          'Указатели в связном списке обрабатываются только на одном ядре из-за блокировки ОС'
        ],
        answer: 0,
        explanation: 'При обходе связного списка узлы разбросаны в памяти: каждый переход по указателю (pointer chasing) провоцирует промах кэша и не даёт prefetcher предсказать следующий адрес.'
      },
      {
        q: '3. Два потока на разных ядрах без блокировок увеличивают соседние элементы массива counters[0] и counters[1], но программа внезапно замедляется в 15 раз. В чём причина?',
        options: [
          'Переполнение стека одного из потоков',
          'Сработала защита от уязвимости Meltdown',
          'False sharing: оба счётчика попали в одну 64-байтовую кэш-линию, и протокол когерентности (MESI) постоянно перебрасывает её между ядрами',
          'Операционная система перевела массив на диск в swap'
        ],
        answer: 2,
        explanation: 'Кэш-когерентность отслеживает изменения не по отдельным переменным, а целиком по 64-байтовым линиям. Запись в counters[0] инвалидирует линию с counters[1] на соседнем ядре.'
      },
      {
        q: '4. Как спекулятивное исполнение и предсказание ветвлений в CPU привели к уязвимости Spectre (2018)?',
        options: [
          'Процессор забывал очищать регистры после неверно угаданной ветки if',
          'При ошибочном прогнозе процессор откатывал регистры, но не откатывал изменения в кэше L1 — и по времени чтения можно было вычислить секретные байты',
          'Предсказатель ветвлений передавал пароли по сети без шифрования',
          'Из-за ошибки в компиляторе GCC все ветки if всегда выполнялись в режиме ядра'
        ],
        answer: 1,
        explanation: 'Архитектурное состояние (регистры и RAM) оставалось чистым, но микроархитектурный след в кэше сохранялся. Замер задержки (1 нс против 90 нс) превратил кэш в канал утечки.'
      },
      {
        q: '5. Что именно сломалось около 2005 года, когда индустрия упёрлась в потолок тактовой частоты ~3–4 ГГц?',
        options: [
          'Закончилось масштабирование Деннарда: напряжение и токи утечки перестали падать пропорционально уменьшению транзисторов, и плотность тепла стала критической',
          'Закон Мура полностью остановился — число транзисторов на чипе перестало расти',
          'Оперативная память DRAM достигла скорости света и обогнала CPU',
          'Инженеры перешли с двоичной логики на троичную'
        ],
        answer: 0,
        explanation: 'Транзисторов на кристалле продолжало становиться больше, но разгонять частоту вверх стало невозможно из-за перегрева. Лишние транзисторы направили на дополнительные ядра и кэши.'
      },
      {
        q: '6. Вы пишете цикл с условием if (arr[i] >= 128) sum += arr[i]. В каком случае он выполнится заметно быстрее на современном CPU?',
        options: [
          'Если массив перемешан случайным образом — тогда все ветки нагружаются равномерно',
          'Разницы не будет: число сравнений и сложений строго одинаково',
          'Если переложить массив в связный список, чтобы избежать кэш-конфликтов',
          'Если массив предварительно отсортирован: предсказатель ветвлений быстро угадывает длинные серии одинаковых исходов и почти не сбрасывает конвейер'
        ],
        answer: 3,
        explanation: 'На случайных данных предсказатель ошибается в ~50% случаев, теряя 15–20 тактов на каждой очистке конвейера. На отсортированном массиве ошибка происходит всего один раз на границе 128.'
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
