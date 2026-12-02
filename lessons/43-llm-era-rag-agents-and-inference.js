window.ITH_LESSONS['43-llm-era-rag-agents-and-inference'] = {
  lead: 'Когда большие языковые модели вышли к сотням миллионов пользователей, выяснилось поразительное: инженеры 2023–2026 годов лечат узкие места GPU-инференса теми же приёмами, которые создатели ОС и процессоров придумали в 1960–1990-х.',
  html: `
    <section class="lesson-section">
      <h2 id="inference-wall">Стена эпохи LLM (2022–2026): почему обслуживать модель сложнее, чем обучить</h2>
      <p>После выхода ChatGPT в ноябре 2022 года центр тяжести индустрии ИИ резко сдвинулся. Обучить модель на 70 миллиардов параметров нужно один раз, а отвечать на запросы (<strong>инференс</strong>) она будет миллиарды раз. И в этот момент инженеры налетели сразу на три жёсткие стены:</p>
      <ul>
        <li><strong>Стена пропускной способности HBM (Memory-Bandwidth Wall).</strong> При генерации ответа (фаза <em>decode</em>) модель выдаёт текст строго по одному токену за раз. Чтобы родить одно-единственное следующее слово, видеокарта вынуждена протащить через шину памяти HBM <strong>все веса модели целиком</strong>. Для модели 70B в FP16 это <strong>140 ГБ</strong> на каждый токен! Вычислительные ядра (Tensor Cores) на 95% простаивают в ожидании байтов — перед нами буквальное возвращение «бутылочного горлышка фон Неймана» из Урока 1.</li>
        <li><strong>Взрыв и фрагментация KV-кэша.</strong> Чтобы не пересчитывать векторы Key и Value всех прошлых слов диалога на каждом шаге, их хранят в видеопамяти (<strong>KV-cache</strong>). У модели 70B один длинный диалог легко съедает гигабайты VRAM. Ранние серверы (FasterTransformer, наивный PyTorch) заранее бронировали под каждый запрос непрерывный кусок памяти под максимальную длину контекста — и <strong>60–80% дорогой видеопамяти пустовали впустую</strong> из-за фрагментации.</li>
        <li><strong>Замороженные знания и галлюцинации.</strong> Веса модели застывают в день окончания обучения. Модель не знает сегодняшнего курса валют, вчерашнего коммита в вашем репозитории и внутренних регламентов компании, зато способна уверенно выдумать несуществующую ссылку.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки 2023 года</div>
        <p>Первая реакция компаний — попытка «запихнуть» корпоративную базу знаний прямо в веса модели через регулярное дообучение (fine-tuning). Оказалось, что дообучение плохо запоминает точные свежие факты, стоит дорого, не умеет разграничивать права доступа (кому-то документ видеть можно, кому-то нельзя) и не позволяет удалить устаревший приказ без новой тренировки.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="historical-rhymes-os-gpu">Рифма длиной в 60 лет: виртуальная память ОС и vLLM PagedAttention</h2>
      <p>Летом 2023 года исследователи из Беркли (Вусук Квон и команда, создавшая <strong>vLLM</strong>) посмотрели на фрагментацию KV-кэша в видеопамяти глазами системных программистов, знакомых с Уроком 3. В 1962 году создатели компьютера Atlas и ранних ОС столкнулись ровно с той же бедой в оперативной памяти: программы требовали непрерывных кусков RAM, память дробилась на дыры, и машины простаивали.</p>
      <p>Решение 1960-х — <strong>страничная виртуальная память (Paging)</strong> — перенесли один в один в CUDA-ядра под названием <strong>PagedAttention</strong>:</p>
      <ul>
        <li>Логически запрос по-прежнему видит свой KV-кэш как непрерывную ленту токенов.</li>
        <li>Физически видеопамять нарезается на одинаковые мелкие блоки (страницы, например по 16 токенов), которые могут лежать в произвольных местах HBM.</li>
        <li>Отдельная таблица соответствий (<strong>Block Table</strong> — точный аналог Page Table в MMU процессора) связывает логические блоки запроса с физическими страницами VRAM. Память выделяется по мере генерации, а потери на фрагментацию упали с 60–80% до <strong>менее 4%</strong>, подняв пропускную способность кластера в 2–4 раза.</li>
      </ul>
      <p>Но на этом рифмы не закончились. За два года в стеке инференса LLM возродились почти все классические идеи из учебников по ОС и архитектуре ЭВМ:</p>
      <ul>
        <li><strong>Copy-on-Write → Prefix Caching.</strong> Если 500 пользователей шлют запрос с одним и тем же системным промптом на 2 000 токенов, их Block Table просто указывают на одни и те же физические страницы KV-кэша — точно как <code>fork()</code> в UNIX разделяет страницы памяти до первой записи.</li>
        <li><strong>Branch Prediction → Speculative Decoding.</strong> Раз генерация одного токена упирается в чтение весов, а чтение весов для <em>пяти</em> токенов сразу занимает почти столько же времени, маленькая быстрая модель («черновик» на 1–3B) накидывает 4–5 вероятных слов вперёд, а большая модель (70B) проверяет их все за <strong>один</strong> параллельный проход. Ускорение 2–3× с математически идентичным качеством — точная реинкарнация спекулятивного исполнения на CPU!</li>
        <li><strong>Квантизация (FP16 → INT8 / FP8 / INT4).</strong> Сжатие весов в 2–4 раза вдвое-вчетверо сокращает объём байтов, которые нужно прогнать по шине HBM ради каждого токена, напрямую ускоряя отклик.</li>
      </ul>

      <div class="widget-card" id="rhymeSvgWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Инспектор исторических рифм: ОС и CPU (1960–1995) ↔ LLM-инференс (2023–2026)</div>
            <div class="widget-subtitle">Кликните по любой паре блоков на схеме, чтобы увидеть, как одна и та же идея сработала дважды</div>
          </div>
          <span class="badge badge-violet">История повторяется</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 280" role="img" aria-label="Параллели между архитектурой ОС/CPU XX века и современным LLM-инференсом">
              <defs>
                <marker id="l43Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <text x="195" y="22" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">КЛАССИЧЕСКИЕ ОС И CPU (1962–1998)</text>
              <text x="585" y="22" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">LLM-ИНФЕРЕНС НА GPU (2023–2026)</text>

              <!-- Row 1: Virtual Memory <-> PagedAttention -->
              <g style="color: var(--text-muted);"><line class="svg-arrow" x1="352" y1="60" x2="426" y2="60" marker-end="url(#l43Arrow)" /></g>
              <g class="svg-node active" data-pair="paging" tabindex="0">
                <rect x="28" y="36" width="322" height="48" rx="9" />
                <text class="node-label" x="189" y="57" text-anchor="middle">Виртуальная память и Page Table (1962)</text>
                <text class="node-sub" x="189" y="73" text-anchor="middle">страницы по 4 КБ против фрагментации RAM</text>
              </g>
              <g class="svg-node active" data-pair="paging" tabindex="0">
                <rect x="430" y="36" width="322" height="48" rx="9" />
                <text class="node-label" x="591" y="57" text-anchor="middle">vLLM PagedAttention и Block Table (2023)</text>
                <text class="node-sub" x="591" y="73" text-anchor="middle">блоки KV-кэша против фрагментации HBM</text>
              </g>

              <!-- Row 2: Copy-on-Write <-> Prefix Caching -->
              <g style="color: var(--text-muted);"><line class="svg-arrow" x1="352" y1="122" x2="426" y2="122" marker-end="url(#l43Arrow)" /></g>
              <g class="svg-node" data-pair="cow" tabindex="0">
                <rect x="28" y="98" width="322" height="48" rx="9" />
                <text class="node-label" x="189" y="119" text-anchor="middle">UNIX fork() Copy-on-Write (1970-е)</text>
                <text class="node-sub" x="189" y="135" text-anchor="middle">общие страницы памяти между процессами</text>
              </g>
              <g class="svg-node" data-pair="cow" tabindex="0">
                <rect x="430" y="98" width="322" height="48" rx="9" />
                <text class="node-label" x="591" y="119" text-anchor="middle">Prefix Caching / RadixAttention (2024)</text>
                <text class="node-sub" x="591" y="135" text-anchor="middle">общие страницы системного промпта</text>
              </g>

              <!-- Row 3: Branch Prediction <-> Speculative Decoding -->
              <g style="color: var(--text-muted);"><line class="svg-arrow" x1="352" y1="184" x2="426" y2="184" marker-end="url(#l43Arrow)" /></g>
              <g class="svg-node" data-pair="spec" tabindex="0">
                <rect x="28" y="160" width="322" height="48" rx="9" />
                <text class="node-label" x="189" y="181" text-anchor="middle">Спекулятивное исполнение CPU (1990-е)</text>
                <text class="node-sub" x="189" y="197" text-anchor="middle">угадать ветку вперёд и откатить при промахе</text>
              </g>
              <g class="svg-node" data-pair="spec" tabindex="0">
                <rect x="430" y="160" width="322" height="48" rx="9" />
                <text class="node-label" x="591" y="181" text-anchor="middle">Speculative Decoding (2023)</text>
                <text class="node-sub" x="591" y="197" text-anchor="middle">малая модель угадывает токены, большая проверяет</text>
              </g>

              <!-- Row 4: External DB/Index <-> RAG -->
              <g style="color: var(--text-muted);"><line class="svg-arrow" x1="352" y1="246" x2="426" y2="246" marker-end="url(#l43Arrow)" /></g>
              <g class="svg-node" data-pair="rag" tabindex="0">
                <rect x="28" y="222" width="322" height="48" rx="9" />
                <text class="node-label" x="189" y="243" text-anchor="middle">Отделение кода программы от БД (1970-е)</text>
                <text class="node-sub" x="189" y="259" text-anchor="middle">индексы и быстрый поиск актуальных фактов</text>
              </g>
              <g class="svg-node" data-pair="rag" tabindex="0">
                <rect x="430" y="222" width="322" height="48" rx="9" />
                <text class="node-label" x="591" y="243" text-anchor="middle">RAG и векторный поиск HNSW (2020–2025)</text>
                <text class="node-sub" x="591" y="259" text-anchor="middle">подстановка свежих документов в контекст</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="rhymeInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hbm-calculator-section">Экономика токена: батчинг, квантизация и физика HBM</h2>
      <p>Понимание формулы инференса сразу объясняет, почему один и тот же сервер может генерировать 25 токенов в секунду для одного пользователя и 800 токенов в секунду суммарно для группы из 64 пользователей. Пока батч мал, GPU тратит время на чтение весов из HBM (<code>скорость ≈ пропускная_способность_HBM / размер_весов</code>). Когда с помощью <strong>Continuous Batching</strong> (динамического объединения запросов разных пользователей на каждом шаге токена) мы читаем веса один раз сразу на 32–64 запроса, арифметическая интенсивность растёт, и дорогие Tensor Cores наконец-то начинают работать в полную силу.</p>

      <div class="widget-card" id="llmInferCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор HBM-бутылочного горлышка и KV-кэша (GPU H100 · 80 ГБ · 3.35 ТБ/с)</div>
            <div class="widget-subtitle">Меняйте размер модели, квантизацию, длину контекста и батч — смотрите на потолок tok/s и VRAM</div>
          </div>
          <span class="badge badge-accent" id="llmGpuCountBadge">1 × H100</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="llmModelBar">
            <button type="button" class="tab-btn" data-model="7">Llama 8B</button>
            <button type="button" class="tab-btn active" data-model="70">Llama 70B</button>
            <button type="button" class="tab-btn" data-model="405">Llama 405B</button>
          </div>

          <div class="tabs-bar" id="llmQuantBar">
            <button type="button" class="tab-btn active" data-quant="fp16">FP16 / BF16 (2 Б/пар)</button>
            <button type="button" class="tab-btn" data-quant="int8">FP8 / INT8 (1 Б/пар)</button>
            <button type="button" class="tab-btn" data-quant="int4">INT4 / AWQ (0.5 Б/пар)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l43Batch">Число параллельных запросов (Batch size)</label>
                <span class="calc-field-val" id="l43BatchVal">16 запросов</span>
              </div>
              <input type="range" id="l43Batch" min="1" max="64" step="1" value="16" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l43Ctx">Средняя длина контекста на запрос</label>
                <span class="calc-field-val" id="l43CtxVal">8 192 токенов</span>
              </div>
              <input type="range" id="l43Ctx" min="2" max="64" step="2" value="8" />
            </div>
          </div>

          <div class="calc-metrics" id="llmInferMetrics"></div>
          <div class="calc-verdict" id="llmInferVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="rag-and-agents">RAG и агентные системы: как приручить недетерминированный софт</h2>
      <p>Как только инференс удешевили с помощью квантизации и PagedAttention, компании столкнулись со второй группой проблем: как заставить языковую модель опираться на актуальные факты и выполнять полезные действия в реальных системах?</p>
      <ul>
        <li><strong>RAG (Retrieval-Augmented Generation, 2020 → массово с 2023).</strong> Вместо попыток запомнить базу компании внутри весов модель превратили в «процессор», а документы вынесли во внешнее хранилище. Запрос пользователя ищет релевантные фрагменты гибридным поиском (классический полнотекстовый BM25 + векторный поиск по эмбеддингам на графах HNSW, часто прямо в <code>pgvector</code> внутри PostgreSQL), и найденные куски с проверкой прав доступа подкладываются прямо в промпт.</li>
        <li><strong>Инструменты (Tool Calling) и агенты.</strong> В 2023–2026 годах модели научили вызывать внешние функции по строгой JSON-схеме: выполнить SQL-запрос, прочитать файл, запустить тесты, просмотреть дифф в Git, проанализировать ошибку и повторить цикл. Появились агентные контуры (<code>Plan → Tool Call → Observe → Fix</code>), которые перестали быть просто чат-ботом и стали автономными участниками разработки.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Новая стена 2025–2026 годов: надёжность вероятностных систем</div>
        <p>Впервые за восемьдесят лет инженеры строят критичные сервисы поверх компонента, который <strong>не детерминирован</strong>. В классическом коде <code>2 + 2</code> всегда даёт <code>4</code>; агент с вероятностью ошибки 5% на одном шаге в цепочке из 15 шагов упадёт больше чем в половине запусков (<code>0.95¹⁵ ≈ 46%</code> успеха). Смешение инструкций и данных в одном текстовом окне породило новый класс уязвимостей — <strong>Prompt Injection</strong>, точный смысловой двойник SQL-инъекций и переполнения буфера в машине фон Неймана! Поэтому инженерия вокруг LLM сегодня строится вокруг песочниц (sandboxing), строгих прав доступа, автотестов-оценщиков (evals) и детерминированных проверок вокруг вероятностного ядра.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на инженерные причины</h2>
      <p>Проверьте, как физика памяти GPU, идеи ОС 1960-х и ограничения вероятностных моделей определяют архитектуру AI-систем.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 43</div>
            <div class="widget-subtitle">6 вопросов про HBM, PagedAttention, RAG и агентов</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Мост к финальному уроку курса</h2>
      <p>В этом уроке мы поймали историю с поличным: <strong>PagedAttention</strong> повторил виртуальную память 1962 года, <strong>Speculative Decoding</strong> — спекулятивное исполнение процессоров 1990-х, <strong>Prompt Injection</strong> — смешение кода и данных в архитектуре фон Неймана 1945 года.</p>
      <p>В заключительном <strong>Уроке 44</strong> соберём всю 90-летнюю хронику в единую систему координат: разберём пять главных маятников IT, которые качаются туда-сюда каждые 10–15 лет, и соберём практический инженерный компас для оценки любой новой технологии будущего.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и спроектируйте защиту для корпоративного AI-агента, которому нужно читать входящие письма клиентов и создавать тикеты в Jira. Как злоумышленник может провести атаку Prompt Injection через текст письма и какие два детерминированных барьера (не полагаясь на «попросим модель быть осторожной») остановят утечку данных?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Woosuk Kwon et al. — «Efficient Memory Management for Large Language Model Serving with PagedAttention» (SOSP 2023)</strong> — статья о vLLM и прямом переносе страничной памяти ОС на KV-кэш GPU.</li>
        <li><strong>Yaniv Leviathan et al. — «Fast Inference from Transformers via Speculative Decoding» (ICML 2023)</strong> — как ускорить генерацию большой модели в 2–3× без потери качества ответа.</li>
        <li><strong>Patrick Lewis et al. — «Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks» (NeurIPS 2020)</strong> — оригинальная работа, давшая имя архитектуре RAG.</li>
        <li><strong>Simon Willison — серия заметок о Prompt Injection (2022–2025)</strong> — трезвый разбор проблемы смешения данных и инструкций в LLM и почему её нельзя «вылечить» одним системным промптом.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Historical Rhymes Inspector */
    const rhymePairs = {
      paging: {
        title: 'Виртуальная память ОС (1962) ↔ vLLM PagedAttention (2023)',
        badge: 'Борьба с фрагментацией памяти',
        sharedWall: 'Невозможно заранее угадать, сколько памяти понадобится процессу (или какой длины ответ сгенерирует LLM). Бронирование непрерывных кусков впрок сжигало 60–80% дорогой памяти впустую.',
        oldSol: 'ОС и аппаратный MMU нарезали RAM на страницы по 4 КБ и ввели таблицу страниц (Page Table), отделив непрерывное виртуальное пространство процесса от разбросанных физических фреймов.',
        newSol: 'vLLM нарезал KV-кэш на блоки по 16 токенов и ввёл Block Table внутри CUDA-ядра. Потери VRAM на фрагментацию упали ниже 4%, а пропускная способность кластера выросла в 2–4 раза.'
      },
      cow: {
        title: 'UNIX fork() Copy-on-Write (1970-е) ↔ Prefix Caching (2024)',
        badge: 'Разделение общих страниц',
        sharedWall: 'Десятки процессов (или сотни запросов к чат-боту) начинают работу с абсолютно одинакового куска памяти или длинного системного промпта. Копировать и пересчитывать его заново — пустая трата ресурсов.',
        oldSol: 'При вызове fork() ядро ОС не копирует всю память родителя: оба процесса указывают на одни физические страницы, пока один из них не попытается записать туда изменения.',
        newSol: 'При Prefix Caching (vLLM / SGLang RadixAttention) общие префиксы промпта хранятся в одних физических блоках KV-кэша. Время до первого токена (TTFT) падает в разы, а VRAM экономится.'
      },
      spec: {
        title: 'Предсказание ветвлений CPU (1990-е) ↔ Speculative Decoding (2023)',
        badge: 'Маскировка последовательной задержки',
        sharedWall: 'Конвейер CPU (или фаза decode в LLM) вынужден ждать последовательного шага, пока десятки вычислительных блоков простаивают без работы.',
        oldSol: 'Процессор угадывает наиболее вероятную ветку if/else и исполняет команды наперёд. Если угадал — результат готов; если ошибся — отбрасывает черновик без вреда для корректности.',
        newSol: 'Лёгкая модель-черновик быстро предсказывает 4–5 токенов, а большая модель (70B) проверяет их все за один проход чтения весов. При совпадении принимается сразу вся пачка с тем же распределением ответов.'
      },
      rag: {
        title: 'Отделение программы от БД (1970-е) ↔ RAG и векторные индексы (2023)',
        badge: 'Внешняя обновляемая память',
        sharedWall: 'Зашивать изменяемые бизнес-данные прямо в код программы (или в статические веса нейросети) слишком дорого, медленно и небезопасно для прав доступа.',
        oldSol: 'Код отвечает за логику, а данные живут во внешней СУБД с индексами, правами доступа и мгновенным обновлением строк без перекомпиляции приложения.',
        newSol: 'Веса LLM отвечают за язык и рассуждения, а актуальные документы лежат во внешнем поиске (BM25 + HNSW). На каждый запрос нужные фрагменты с проверкой ACL подставляются в контекст.'
      }
    };

    const rhymeInspector = rootEl.querySelector('#rhymeInspector');
    const rhymeNodes = rootEl.querySelectorAll('#rhymeSvgWidget .svg-node');
    function renderRhyme(key) {
      const info = rhymePairs[key];
      if (!info || !rhymeInspector) return;
      rhymeNodes.forEach((n) => n.classList.toggle('active', n.dataset.pair === key));
      rhymeInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-violet">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);"><strong>Общая стена:</strong> ${info.sharedWall}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Как решили в XX веке (ОС / CPU)</div>
            <div>${info.oldSol}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Как повторили в LLM (2023–2026)</div>
            <div>${info.newSol}</div>
          </div>
        </div>
      `;
    }
    rhymeNodes.forEach((node) => {
      node.addEventListener('click', () => renderRhyme(node.dataset.pair));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderRhyme(node.dataset.pair);
        }
      });
    });
    renderRhyme('paging');

    /* 2. LLM HBM Bandwidth & KV-Cache Calculator */
    // Approximate modern GQA architectures (Llama-3 style KV cache per token in FP16)
    const models = {
      '7': { name: 'Llama 8B', paramsB: 8, kvBytesPerTokFP16: 131072 }, // 32 layers * 8 kv_heads * 128 * 2 * 2B = 128 KB/tok
      '70': { name: 'Llama 70B', paramsB: 70, kvBytesPerTokFP16: 327680 }, // 80 layers * 8 kv_heads * 128 * 2 * 2B = 320 KB/tok
      '405': { name: 'Llama 405B', paramsB: 405, kvBytesPerTokFP16: 516096 } // 126 layers * 8 kv_heads * 128 * 2 * 2B ≈ 504 KB/tok
    };
    const quants = {
      fp16: { label: 'FP16/BF16', bytesPerParam: 2.0, kvScale: 1.0 },
      int8: { label: 'FP8/INT8', bytesPerParam: 1.05, kvScale: 0.55 },
      int4: { label: 'INT4', bytesPerParam: 0.58, kvScale: 0.55 }
    };

    let selModel = '70';
    let selQuant = 'fp16';

    const modelBar = rootEl.querySelector('#llmModelBar');
    const quantBar = rootEl.querySelector('#llmQuantBar');
    const batchEl = rootEl.querySelector('#l43Batch');
    const ctxEl = rootEl.querySelector('#l43Ctx');
    const batchVal = rootEl.querySelector('#l43BatchVal');
    const ctxVal = rootEl.querySelector('#l43CtxVal');
    const gpuBadge = rootEl.querySelector('#llmGpuCountBadge');
    const inferMetrics = rootEl.querySelector('#llmInferMetrics');
    const inferVerdict = rootEl.querySelector('#llmInferVerdict');

    function pluralRu(n, one, few, many) {
      const mod10 = n % 10;
      const mod100 = n % 100;
      if (mod10 === 1 && mod100 !== 11) return one;
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
      return many;
    }

    function updateInferCalc() {
      if (!batchEl || !inferMetrics) return;
      const m = models[selModel];
      const q = quants[selQuant];
      const batch = Number(batchEl.value);
      const ctxK = Number(ctxEl.value);
      const ctxTokens = ctxK * 1024;

      batchVal.textContent = `${batch} ${pluralRu(batch, 'запрос', 'запроса', 'запросов')}`;
      ctxVal.textContent = `${ctxTokens.toLocaleString('ru-RU')} токенов`;

      // Weights GB + KV-cache GB (using PagedAttention ~4% overhead)
      const weightsGB = m.paramsB * q.bytesPerParam;
      const kvGB = (batch * ctxTokens * m.kvBytesPerTokFP16 * q.kvScale * 1.04) / (1024 * 1024 * 1024);
      const totalVramGB = weightsGB + kvGB + 3.0; // activations + CUDA runtime

      // Number of H100 80GB GPUs (power-of-two tensor parallel typical: 1, 2, 4, 8, 16)
      const rawGpus = Math.ceil(totalVramGB / 74); // leave ~6GB headroom per GPU
      let gpus = 1;
      if (rawGpus > 8) gpus = 16;
      else if (rawGpus > 4) gpus = 8;
      else if (rawGpus > 2) gpus = 4;
      else if (rawGpus > 1) gpus = 2;

      // Effective aggregate HBM3 bandwidth across GPUs (3.35 TB/s * ~0.78 practical efficiency; slight NVLink overhead for TP>1)
      const tpEff = gpus === 1 ? 0.78 : gpus <= 8 ? 0.70 : 0.58;
      const aggBwGBs = gpus * 3350 * tpEff;

      // Per-step bytes read: model weights once + active KV-cache for all batch items
      const bytesPerStepGB = weightsGB + kvGB;
      // Time per decode step limited by HBM bandwidth (ms) and mild compute floor at high batch
      const memStepMs = (bytesPerStepGB / aggBwGBs) * 1000;
      const computeStepMs = (2 * m.paramsB * 1e9 * batch) / (gpus * (selQuant === 'fp16' ? 450e12 : 850e12)) * 1000;
      const stepMs = Math.max(memStepMs, computeStepMs);

      const perUserTokS = 1000 / stepMs;
      const totalTokS = perUserTokS * batch;
      const isComputeBound = computeStepMs >= memStepMs;

      gpuBadge.textContent = `${gpus} × H100 (80 ГБ)`;
      gpuBadge.className = gpus <= 2 ? 'badge badge-emerald' : gpus <= 8 ? 'badge badge-accent' : 'badge badge-rose';

      let verdict = '';
      if (batch === 1) {
        verdict = `На одиночном запросе (batch=1) на каждый токен приходится прочитать ${weightsGB.toFixed(1)} ГБ весов. Compute-блоки простаивают — скорость ограничена исключительно шиной HBM (~${perUserTokS.toFixed(0)} ток/с). Попробуйте поднять батч до 16–32 или включить квантизацию INT4.`;
      } else if (kvGB > weightsGB * 0.7) {
        verdict = `KV-кэш (${kvGB.toFixed(1)} ГБ) уже сопоставим с весами самой модели (${weightsGB.toFixed(1)} ГБ)! Без PagedAttention фрагментация потребовала бы в 2–3 раза больше видеокарт. На длинных контекстах память KV становится главным лимитом батча.`;
      } else if (isComputeBound) {
        verdict = `Батч ${batch} вывел кластер в режим Compute-bound: чтение весов амортизировано на всех пользователей сразу, суммарная отдача достигла ~${Math.round(totalTokS).toLocaleString('ru-RU')} ток/с при комфортной скорости ~${perUserTokS.toFixed(0)} ток/с на человека.`;
      } else {
        verdict = `Кластер всё ещё работает в режиме Memory-bandwidth bound: суммарная отдача ~${Math.round(totalTokS).toLocaleString('ru-RU')} ток/с (${perUserTokS.toFixed(0)} ток/с на пользователя). Увеличение батча или переход на FP8/INT4 снизит цену миллиона токенов.`;
      }

      inferMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Веса + KV-кэш (${q.label})</div>
          <div class="metric-value">${totalVramGB.toFixed(1)} ГБ</div>
          <div class="metric-hint">веса: ${weightsGB.toFixed(1)} ГБ · KV: ${kvGB.toFixed(1)} ГБ</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Скорость на 1 пользователя</div>
          <div class="metric-value">${perUserTokS.toFixed(1)} ток/с</div>
          <div class="metric-hint">${isComputeBound ? 'compute-bound' : 'HBM memory-bound'}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Общая отдача кластера</div>
          <div class="metric-value">${Math.round(totalTokS).toLocaleString('ru-RU')} ток/с</div>
          <div class="metric-hint">на ${gpus} × H100 (${(aggBwGBs / 1000).toFixed(1)} ТБ/с эфф.)</div>
        </div>
      `;
      inferVerdict.innerHTML = `<strong>Экономика инференса:</strong> ${verdict}`;
    }

    if (modelBar) {
      modelBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selModel = btn.dataset.model;
          modelBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateInferCalc();
        });
      });
    }
    if (quantBar) {
      quantBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          selQuant = btn.dataset.quant;
          quantBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateInferCalc();
        });
      });
    }
    [batchEl, ctxEl].forEach((el) => {
      if (el) el.addEventListener('input', updateInferCalc);
    });
    updateInferCalc();

    /* 3. Quiz (answer distribution: [1, 0, 3, 2, 0, 3] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Почему генерация ответа большой языковой модели (фаза decode) для одного пользователя почти всегда упирается в пропускную способность памяти HBM, а не в вычислительную мощность Tensor Cores?',
        options: [
          'Потому что Tensor Cores вообще не участвуют в генерации текста',
          'Потому что ради каждого одного нового токена нужно прочитать через шину HBM все веса модели целиком (десятки гигабайт), выполнив на них относительно мало вычислений',
          'Потому что при генерации текста видеокарта каждый раз скачивает веса из интернета',
          'Потому что Python запрещает использовать больше одного ядра GPU'
        ],
        answer: 1,
        explanation: 'На batch=1 арифметическая интенсивность минимальна: чтение 140 ГБ весов 70B-модели ради одного слова превращает инференс в классическое бутылочное горлышко памяти.'
      },
      {
        q: '2. Какую проблему видеопамяти GPU решил алгоритм PagedAttention (vLLM), заимствовав идею страничной виртуальной памяти ОС 1960-х?',
        options: [
          'Внутреннюю и внешнюю фрагментацию KV-кэша: вместо бронирования огромных непрерывных кусков памяти под максимальную длину диалога память выделяется мелкими блоками по мере роста ответа',
          'Потерю точности чисел при переводе модели из FP16 в FP32',
          'Невозможность обучать трансформеры на нескольких дата-центрах',
          'Утечку паролей пользователей через драйвер видеокарты'
        ],
        answer: 0,
        explanation: 'Как Page Table в ОС убрала фрагментацию RAM, так Block Table в PagedAttention снизила потери видеопамяти с 60–80% до менее 4%, позволив резко увеличить батч.'
      },
      {
        q: '3. Как Speculative Decoding ускоряет генерацию большой модели (например, 70B) в 2–3 раза без ухудшения качества ответа?',
        options: [
          'Просто заменяет большую модель на маленькую и надеется, что пользователь не заметит',
          'Отключает механизм Self-Attention на половине слоёв нейросети',
          'Кэширует все возможные ответы человечества в таблице PostgreSQL',
          'Маленькая быстрая модель угадывает несколько следующих токенов вперёд, а большая модель проверяет их параллельно за один проход чтения весов, гарантируя то же распределение вероятностей'
        ],
        answer: 3,
        explanation: 'Проверка 4–5 кандидатов за один проход весов стоит почти столько же, сколько генерация 1 токена. Если черновик угадал — мы получили сразу несколько токенов по цене одного.'
      },
      {
        q: '4. Почему для ответов по свежей внутренней документации компании чаще выбирают RAG, а не регулярное дообучение (fine-tuning) весов модели?',
        options: [
          'Потому что дообучение запрещено лицензией всех открытых моделей',
          'Потому что RAG работает вообще без языковой модели',
          'Потому что RAG даёт мгновенное обновление фактов, ссылки на первоисточники и проверку прав доступа к документам на лету без дорогой перетренировки весов',
          'Потому что при RAG модель перестаёт потреблять видеопамять'
        ],
        answer: 2,
        explanation: 'RAG отделяет механизм рассуждения (веса модели) от изменяемых фактов (внешняя база с поиском и правами доступа) — точно так же, как классические приложения отделяют код от СУБД.'
      },
      {
        q: '5. Какую историческую уязвимость из Урока 1 (архитектура фон Неймана) напрямую повторяет атака Prompt Injection в агентных LLM-системах?',
        options: [
          'Смешение исполняемых инструкций и недоверенных внешних данных в одном общем пространстве (в 1945 году — общая RAM, в 2025-м — единое текстовое окно контекста)',
          'Перегорание вакуумных ламп при высокой температуре',
          'Потерю пакетов UDP при переходе с Wi-Fi на сотовую сеть',
          'Блокировку таблицы MySQL при выполнении ALTER TABLE'
        ],
        answer: 0,
        explanation: 'Для LLM системная инструкция разработчика и текст из чужого письма или веб-страницы — один поток токенов. Поэтому безопасность агентов строят внешними правами, подтверждениями и песочницами.'
      },
      {
        q: '6. Зачем серверы LLM-инференса используют квантизацию весов (например, FP16 → INT4) и Continuous Batching?',
        options: [
          'Чтобы увеличить размер модели в гигабайтах и занять все доступные видеокарты',
          'Чтобы перевести вычисления с видеокарты обратно на жёсткий диск',
          'Чтобы полностью отказаться от контекстного окна и KV-кэша',
          'Квантизация в 2–4 раза уменьшает объём байтов, читаемых по шине HBM на токен, а Continuous Batching делит одно чтение весов сразу между десятками пользователей'
        ],
        answer: 3,
        explanation: 'Оба приёма бьют прямо в главную стену инференса (HBM bandwidth wall): меньше байтов на каждый вес и больше полезной работы Tensor Cores на одно чтение весов.'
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
