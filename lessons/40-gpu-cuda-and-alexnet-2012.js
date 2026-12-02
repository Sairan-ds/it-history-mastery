window.ITH_LESSONS['40-gpu-cuda-and-alexnet-2012'] = {
  lead: 'Математику глубоких нейросетей придумали ещё в 1980-х, но четверть века она пролежала на полке. Перелом случился, когда выяснилось, что чипы для рендеринга 3D-шутеров идеально перемножают матрицы.',
  html: `
    <section class="lesson-section">
      <h2 id="ai-winters-wall">Стена 1986–2010 годов: математика готова, но CPU не вытягивает</h2>
      <p>Обратное распространение ошибки (backpropagation) популяризировали Румельхарт, Хинтон и Уильямс ещё в 1986 году. Свёрточные нейросети (CNN) Ян Лекун успешно применял для чтения почтовых индексов в Bell Labs в 1989–1998 годах. Главные идеи Deep Learning существовали задолго до бума 2010-х.</p>
      <p>Почему же индустрия двадцать пять лет считала нейросети тупиковой веткой и делала ставку на SVM, градиентный бустинг и вручную написанные признаки вроде SIFT/HOG? Причина оказалась приземлённой и аппаратной: на процессорах конца 1990-х и 2000-х обучение глубокой сети на миллионах картинок тянулось бы месяцами. Данных не хватало (до появления веба и смартфонов), но ещё сильнее мешала архитектура самого CPU.</p>
      <p>Центральный процессор проектировали для непредсказуемого последовательного кода: операционной системы, баз данных, браузера. Поэтому большую часть площади его кремниевого кристалла съедают не арифметические блоки, а обвязка вокруг них:</p>
      <ul>
        <li>огромные многоуровневые кэши L1/L2/L3 (чтобы скрывать задержку DRAM из Урока 2);</li>
        <li>сложные блоки предсказания ветвлений (branch predictors) и внеочередного исполнения (out-of-order execution);</li>
        <li>логика когерентности кэшей между ядрами.</li>
      </ul>
      <p>На саму арифметику (ALU) остаётся скромная доля транзисторов. CPU мастерски выполняет один сложный поток с минимальной задержкой (<strong>latency-oriented</strong>), но когда требуется сделать миллиард одинаковых умножений и сложений над матрицей чисел, дорогие предсказатели ветвлений простаивают без дела.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки до CUDA</div>
        <p>В 1980–90-х делали специализированные «нейрокомпьютеры» и LISP-машины, но они стоили сотни тысяч долларов, выпускались мелкими сериями и мгновенно проигрывали массовому закону Мура. В начале 2000-х энтузиасты уже заметили вычислительную мощь видеокарт, но программировать их приходилось извращённым способом: упаковывать числа в RGB-текстуры и притворяться, что расчёт матрицы — это рендеринг треугольника через пиксельные шейдеры OpenGL/DirectX.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cpu-vs-gpu-silicon">Физика GPU: почему рендеринг пикселей совпал с нейросетями</h2>
      <p>Компьютерные игры создали многомиллиардный рынок железа совсем другого типа. Чтобы нарисовать кадр 3D-сцены 60 раз в секунду, видеокарте нужно пропустить миллионы вершин и пикселей через <strong>одни и те же</strong> матричные преобразования света и геометрии. Пиксели экрана почти не зависят друг от друга, а значит, ветвлений минимум, а параллелизм огромен.</p>
      <p>Инженеры графических чипов распорядились площадью кристалла наоборот: урезали сложную логику управления и огромные кэши, а вместо нескольких «умных» ядер разместили на чипе <strong>тысячи простых арифметических блоков</strong> (потоковых мультипроцессоров SM) и поставили рядом сверхширокую шину памяти (GDDR, а позже HBM). GPU нацелен не на минимальную задержку одного потока, а на максимальную пропускную способность (<strong>throughput-oriented</strong>).</p>
      <p>Вместо того чтобы ждать данные из памяти на одном потоке, GPU держит в регистрах сразу тысячи потоков (warps) и переключается между ними за ноль тактов: пока одна группа потоков ждёт байты из VRAM, арифметические блоки уже считают другую группу. Выяснилось, что прямой и обратный проход нейросети сводятся к той же самой операции, что и 3D-графика: перемножению плотных матриц (<strong>GEMM</strong>, General Matrix Multiply).</p>

      <div class="widget-card" id="cpuGpuSvgWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия кристалла: куда уходят транзисторы в CPU и GPU</div>
            <div class="widget-subtitle">Кликните по любому блоку на схеме, чтобы сравнить архитектурные приоритеты</div>
          </div>
          <span class="badge badge-cobalt">Latency vs Throughput</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 230" role="img" aria-label="Сравнение структуры кристалла CPU и GPU">
              <!-- CPU Box -->
              <rect x="18" y="16" width="352" height="198" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="34" y="38" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">CPU (ОРИЕНТАЦИЯ НА ЗАДЕРЖКУ)</text>

              <g class="svg-node active" data-node="cpu-ctrl" tabindex="0">
                <rect x="34" y="50" width="150" height="66" rx="8" />
                <text class="node-label" x="109" y="78" text-anchor="middle">Control + OoO</text>
                <text class="node-sub" x="109" y="96" text-anchor="middle">Branch Predictor</text>
              </g>

              <g class="svg-node" data-node="cpu-alu" tabindex="0">
                <rect x="196" y="50" width="158" height="66" rx="8" />
                <text class="node-label" x="275" y="78" text-anchor="middle">4–16 широких ALU</text>
                <text class="node-sub" x="275" y="96" text-anchor="middle">Высокая частота 4–5 ГГц</text>
              </g>

              <g class="svg-node" data-node="cpu-cache" tabindex="0">
                <rect x="34" y="128" width="320" height="72" rx="8" />
                <text class="node-label" x="194" y="158" text-anchor="middle">Огромные кэши L1 / L2 / L3</text>
                <text class="node-sub" x="194" y="178" text-anchor="middle">До 50% площади кристалла · скрывают задержку DRAM</text>
              </g>

              <!-- GPU Box -->
              <rect x="406" y="16" width="356" height="198" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="422" y="38" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">GPU (ОРИЕНТАЦИЯ НА ПРОПУСКНУЮ СПОСОБНОСТЬ)</text>

              <g class="svg-node" data-node="gpu-sm" tabindex="0">
                <rect x="422" y="50" width="324" height="94" rx="8" />
                <text class="node-label" x="584" y="82" text-anchor="middle">Тысячи простых ядер (SM + Tensor Cores)</text>
                <text class="node-sub" x="584" y="102" text-anchor="middle">SIMT: одна инструкция на 32 потока (warp)</text>
                <text class="node-sub" x="584" y="122" text-anchor="middle">Минимум логики ветвлений · максимум FLOP/мм²</text>
              </g>

              <g class="svg-node" data-node="gpu-mem" tabindex="0">
                <rect x="422" y="154" width="324" height="46" rx="8" />
                <text class="node-label" x="584" y="175" text-anchor="middle">Сверхширокая память (GDDR / HBM)</text>
                <text class="node-sub" x="584" y="191" text-anchor="middle">1–3+ ТБ/с вместо ~100 ГБ/с у DDR5</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="cpuGpuInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cuda-and-alexnet">Ставка NVIDIA на CUDA (2006) и точка невозврата AlexNet (2012)</h2>
      <p>В 2006 году глава NVIDIA Дженсен Хуанг принял решение, которое Уолл-стрит годами считала расточительным: компания вложила полмиллиарда долларов в платформу <strong>CUDA</strong> и добавила поддержку неграфических вычислений (GPGPU) в каждую выпускаемую игровую видеокарту, начиная с GeForce 8800 GTX. Разработчики смогли писать параллельный код на привычном C/C++ вместо трюков с шейдерами. Шесть лет вложений почти не приносили прибыли: на CUDA считали физики, нефтяники и несколько университетских лабораторий.</p>
      <p>В 2009 году профессор Стэнфорда Фей-Фей Ли собрала датасет <strong>ImageNet</strong> — 14 миллионов размеченных фотографий, разбитых на тысячи категорий, и запустила ежегодное соревнование ILSVRC. В 2010–2011 годах лучшие классические системы компьютерного зрения ошибались в <strong>26–28%</strong> случаев (метрика top-5 error), улучшая результат на долю процента в год.</p>
      <p>Осенью 2012 года аспиранты Джеффри Хинтона из Университета Торонто — <strong>Алекс Крижевский и Илья Суцкевер</strong> — выставили на конкурс глубокую свёрточную сеть <strong>AlexNet</strong> (8 слоёв, 60 миллионов параметров). Крижевский вручную написал оптимизированные CUDA-ядра и обучил сеть дома в спальне на двух игровых видеокартах <strong>NVIDIA GTX 580</strong> (по 3 ГБ видеопамяти каждая) за 5–6 дней. На CPU того времени обучение заняло бы месяцы.</p>
      <p>Результат потряс конференцию: ошибка AlexNet упала сразу до <strong>15.3%</strong> — отрыв больше чем на 10 процентных пунктов от второго места (26.2%). На следующий год почти все участники ImageNet перешли на нейросети и GPU, а к 2015 году архитектура ResNet (152 слоя) превзошла точность человека на этом тесте.</p>

      <div class="widget-card" id="gemmCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор перемножения матриц (GEMM): CPU vs GPU</div>
            <div class="widget-subtitle">Изменяйте размер матрицы, батч и точность чисел — следите за ускорением и узким местом</div>
          </div>
          <span class="badge badge-emerald" id="gemmSpeedupBadge">Ускорение</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="gemmPrecBar">
            <button type="button" class="tab-btn active" data-prec="fp32">FP32 (4 байта)</button>
            <button type="button" class="tab-btn" data-prec="fp16">FP16 / BF16 Tensor Core (2 байта)</button>
            <button type="button" class="tab-btn" data-prec="int8">INT8 Tensor Core (1 байт)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l40MatSize">Размер квадратной матрицы (N × N)</label>
                <span class="calc-field-val" id="l40MatSizeVal">2048 × 2048</span>
              </div>
              <input type="range" id="l40MatSize" min="0" max="6" step="1" value="4" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l40Batch">Размер батча (одновременных матриц)</label>
                <span class="calc-field-val" id="l40BatchVal">16</span>
              </div>
              <input type="range" id="l40Batch" min="1" max="64" step="1" value="16" />
            </div>
          </div>

          <div class="calc-metrics" id="gemmMetrics"></div>
          <div class="calc-verdict" id="gemmVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="software-moat">Главный урок NVIDIA: программный ров сильнее самого чипа</h2>
      <p>К 2016 году конкуренты (AMD, Intel, десятки стартапов) умели выпускать чипы с сопоставимым числом TFLOPS на бумаге. Но рынок обучения нейросетей остался почти монополией NVIDIA. Причина крылась в программном слое, который компания методично собирала поверх CUDA целое десятилетие:</p>
      <ul>
        <li><strong>cuBLAS и cuDNN</strong> — вручную отполированные библиотеки линейной алгебры и свёрток, выжимающие максимум из каждого поколения GPU.</li>
        <li><strong>NCCL</strong> — библиотека сверхбыстрого обмена градиентами между десятками и тысячами видеокарт по NVLink и InfiniBand.</li>
        <li><strong>Интеграция с PyTorch и TensorFlow</strong> — исследователю достаточно написать <code>tensor.to('cuda')</code>, чтобы получить готовый, проверенный годами стек без отладки драйверов и компиляторов.</li>
      </ul>
      <p>Вслед за AlexNet появились аппаратные <strong>Tensor Cores</strong> (начиная с архитектуры Volta, 2017): блоки, которые за один такт перемножают целые мини-матрицы пониженной точности (FP16, BF16, FP8), потому что нейросетям не нужна научная точность 64-битного <code>double</code> — им важнее сырая пропускная способность.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Инженерный вывод эпохи GPU</div>
        <p>Революция 2012 года произошла не потому, что кто-то придумал новую теорему. Она случилась, когда дешёвый массовый параллелизм (финансируемый геймерами) встретился с большими датасетами и удобной программной платформой CUDA.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на инженерные причины</h2>
      <p>Проверьте понимание разницы между CPU и GPU, роли CUDA и причин прорыва AlexNet в 2012 году.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 40</div>
            <div class="widget-subtitle">6 вопросов про железо ИИ, матрицы и CUDA</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к следующему уроку</h2>
      <p>С картинками (CNN на GPU) всё получилось блестяще: пиксели кадра обрабатывались параллельно, видеокарты работали на 90% загрузки. Но стоило исследователям перенести этот успех на <strong>текст и язык</strong>, как они налетели на новую стену:</p>
      <ol>
        <li><strong>Последовательный тупик RNN и LSTM (Урок 41):</strong> рекуррентные нейросети читали предложение слово за словом, передавая скрытое состояние от шага <code>t-1</code> к шагу <code>t</code>. Пока не посчитано 5-е слово, нельзя считать 6-е — тысячи ядер GPU снова простаивали.</li>
        <li><strong>Забывание длинного контекста:</strong> на длинном абзаце градиент затухал, и сеть теряла связь между началом и концом текста. Чтобы загрузить целые кластеры GPU, понадобилась принципиально новая архитектура — Transformer (2017).</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и объясните своими словами: <em>почему базу данных вроде PostgreSQL или веб-сервер Nginx не переписывают под GPU, несмотря на то что у современной видеокарты тысячи ядер и пропускная способность памяти в 20–30 раз выше, чем у серверного CPU?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Alex Krizhevsky, Ilya Sutskever, Geoffrey Hinton — «ImageNet Classification with Deep Convolutional Neural Networks» (NeurIPS 2012)</strong> — статья про AlexNet, запустившая эпоху Deep Learning.</li>
        <li><strong>Rich Sutton — «The Bitter Lesson» (2019)</strong> — знаменитое короткое эссе о том, почему общие методы, масштабируемые вычислительной мощностью, на длинной дистанции всегда побеждают ручные эвристики.</li>
        <li><strong>David Kirk, Wen-mei Hwu — «Programming Massively Parallel Processors»</strong> — фундаментальный учебник по архитектуре GPU, модели SIMT и оптимизации памяти в CUDA.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. CPU vs GPU Silicon Inspector */
    const siliconNodes = {
      'cpu-ctrl': {
        title: 'Блоки управления, предсказание ветвлений и Out-of-Order (CPU)',
        badge: 'Сложная последовательная логика',
        desc: 'Анализируют поток инструкций наперёд, угадывают исход условных переходов (if/else) и переупорядочивают команды, чтобы выжать максимум из одного потока.',
        whenWin: 'Бизнес-логика, парсеры, компиляторы, планировщик БД — везде, где много ветвлений и непредсказуемых переходов по указателям.',
        whenLose: 'В перемножении матриц нет сложных ветвлений: дорогие транзисторы предсказателей просто греют воздух вместо того, чтобы умножать числа.'
      },
      'cpu-alu': {
        title: 'Широкие высокочастотные ядра ALU (CPU)',
        badge: '4–64 ядра · 4–5 ГГц',
        desc: 'Небольшое число мощных ядер с поддержкой векторных инструкций (AVX-512 / NEON), способных выполнить одиночную цепочку операций с минимальной задержкой.',
        whenWin: 'Задачи с жёсткой последовательной зависимостью, где шаг N+1 нельзя начать без результата шага N.',
        whenLose: 'Суммарное число операций в секунду (TFLOPS) на порядок-два ниже, чем у специализированных ускорителей и GPU.'
      },
      'cpu-cache': {
        title: 'Глубокая иерархия SRAM-кэшей L1/L2/L3 (CPU)',
        badge: 'Десятки–сотни МБ на кристалле',
        desc: 'Скрывает разрыв скорости между CPU и DRAM, удерживая горячие данные и структуры приложения прямо рядом с ядрами.',
        whenWin: 'Обработка случайных обращений к памяти: хэш-таблицы, B-деревья, обход графов.',
        whenLose: 'Занимает огромную площадь кремния, на которой в GPU размещают тысячи дополнительных вычислителей.'
      },
      'gpu-sm': {
        title: 'Потоковые мультипроцессоры (SM) и Tensor Cores (GPU)',
        badge: 'Тысячи ядер · модель SIMT',
        desc: 'Один блок управления командует сразу группой из 32 потоков (warp), исполняющих одну инструкцию над разными данными. В современных GPU добавлены Tensor Cores, перемножающие мини-матрицы FP16/BF16/FP8 за один такт.',
        whenWin: 'Обучение и инференс нейросетей, 3D-графика, симуляции физики, массовая обработка видео и изображений.',
        whenLose: 'Если 32 потока в одном warp идут по разным веткам if/else (warp divergence), ядра вынуждены выполнять обе ветки по очереди, теряя скорость.'
      },
      'gpu-mem': {
        title: 'Сверхширокая видеопамять (GDDR / HBM)',
        badge: '1–3.35+ ТБ/с пропускной способности',
        desc: 'Соединяет чип с памятью по шине шириной в тысячи бит (в случае HBM — 3D-стек кристаллов на общей подложке рядом с GPU), чтобы прокормить тысячи ядер данными.',
        whenWin: 'Потоковое чтение гигантских тензоров и матриц весов без постоянных простоев.',
        whenLose: 'Задержка одиночного случайного обращения остаётся высокой; GPU маскирует её только при наличии тысяч параллельных потоков.'
      }
    };

    const siliconInspector = rootEl.querySelector('#cpuGpuInspector');
    const siliconSvgNodes = rootEl.querySelectorAll('#cpuGpuSvgWidget .svg-node');
    function renderSilicon(key) {
      const info = siliconNodes[key];
      if (!info || !siliconInspector) return;
      siliconSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      siliconInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Где побеждает</div>
            <div>${info.whenWin}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Где проигрывает</div>
            <div>${info.whenLose}</div>
          </div>
        </div>
      `;
    }
    siliconSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderSilicon(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderSilicon(node.dataset.node);
        }
      });
    });
    renderSilicon('cpu-ctrl');

    /* 2. GEMM Throughput & Arithmetic Intensity Calculator */
    const sizes = [64, 128, 256, 512, 1024, 2048, 4096];
    const precisions = {
      fp32: { label: 'FP32', bytes: 4, cpuTflops: 0.9, gpuTflops: 67, gpuBwTB: 3.35 },
      fp16: { label: 'FP16/BF16', bytes: 2, cpuTflops: 1.8, gpuTflops: 989, gpuBwTB: 3.35 },
      int8: { label: 'INT8', bytes: 1, cpuTflops: 3.2, gpuTflops: 1979, gpuBwTB: 3.35 }
    };

    let precKey = 'fp32';
    const precBar = rootEl.querySelector('#gemmPrecBar');
    const sizeEl = rootEl.querySelector('#l40MatSize');
    const batchEl = rootEl.querySelector('#l40Batch');
    const sizeVal = rootEl.querySelector('#l40MatSizeVal');
    const batchVal = rootEl.querySelector('#l40BatchVal');
    const gemmMetrics = rootEl.querySelector('#gemmMetrics');
    const gemmVerdict = rootEl.querySelector('#gemmVerdict');
    const gemmSpeedupBadge = rootEl.querySelector('#gemmSpeedupBadge');

    function formatTime(ms) {
      if (ms < 0.05) return `${(ms * 1000).toFixed(1)} мкс`;
      if (ms < 1000) return `${ms.toFixed(2)} мс`;
      return `${(ms / 1000).toFixed(2)} с`;
    }

    function updateGemm() {
      if (!sizeEl || !gemmMetrics) return;
      const N = sizes[Number(sizeEl.value)] || 1024;
      const B = Number(batchEl.value);
      const p = precisions[precKey];

      sizeVal.textContent = `${N} × ${N}`;
      batchVal.textContent = `${B}`;

      // Total FLOPs for B batched NxN matmuls: 2 * B * N^3
      const totalFlops = 2 * B * N * N * N;
      // Bytes moved (A, B, C matrices): 3 * B * N^2 * bytes
      const totalBytes = 3 * B * N * N * p.bytes;
      const arithIntensity = totalFlops / totalBytes; // FLOP / byte

      // CPU roofline: ~0.08 TB/s (80 GB/s DDR5)
      const cpuComputeMs = (totalFlops / (p.cpuTflops * 1e12)) * 1000;
      const cpuMemMs = (totalBytes / (80 * 1e9)) * 1000;
      const cpuTimeMs = Math.max(cpuComputeMs, cpuMemMs);

      // GPU roofline (H100-class) + small kernel launch overhead (~0.015 ms)
      const gpuComputeMs = (totalFlops / (p.gpuTflops * 1e12)) * 1000;
      const gpuMemMs = (totalBytes / (p.gpuBwTB * 1e12)) * 1000;
      const gpuTimeMs = Math.max(gpuComputeMs, gpuMemMs) + 0.015;

      const speedup = cpuTimeMs / gpuTimeMs;
      const ridgePoint = (p.gpuTflops * 1e12) / (p.gpuBwTB * 1e12); // FLOP/byte needed to saturate compute
      const regime = arithIntensity >= ridgePoint ? 'Compute-bound (ядра GPU загружены)' : 'Memory-bound (упор в шину HBM)';

      gemmSpeedupBadge.textContent = speedup >= 1 ? `GPU быстрее в ${speedup.toFixed(1)}×` : `CPU быстрее в ${(1 / speedup).toFixed(1)}×`;
      gemmSpeedupBadge.className = speedup >= 5 ? 'badge badge-emerald' : speedup >= 1.2 ? 'badge badge-accent' : 'badge badge-rose';

      const gflops = (totalFlops / 1e9).toFixed(totalFlops >= 1e11 ? 0 : 2);
      const mbMoved = (totalBytes / (1024 * 1024)).toFixed(totalBytes >= 100 * 1024 * 1024 ? 0 : 1);

      let explanation = '';
      if (N <= 128 && B <= 4) {
        explanation = 'На крошечной матрице накладные расходы на запуск CUDA-ядра и пересылку данных съедают выигрыш GPU — процессор успевает досчитать раньше или почти наравне.';
      } else if (arithIntensity < ridgePoint) {
        explanation = `Арифметическая интенсивность (${arithIntensity.toFixed(0)} FLOP/байт) ниже порога насыщения GPU (${ridgePoint.toFixed(0)} FLOP/байт для ${p.label}). Чип упирается в пропускную способность памяти HBM — увеличить загрузку ядер помогает рост размера матрицы N.`;
      } else {
        explanation = `Матрица достаточно крупная (${arithIntensity.toFixed(0)} FLOP/байт ≥ ${ridgePoint.toFixed(0)}), чтобы полностью загрузить вычислительные блоки и Tensor Cores. Именно на таких размерах обучение глубоких сетей на GPU даёт десятки и сотни раз ускорения.`;
      }

      gemmMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Объём вычислений (${p.label})</div>
          <div class="metric-value">${gflops} GFLOP</div>
          <div class="metric-hint">трафик памяти: ${mbMoved} МБ (${arithIntensity.toFixed(0)} FLOP/Б)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Серверный CPU (16 ядер)</div>
          <div class="metric-value">${formatTime(cpuTimeMs)}</div>
          <div class="metric-hint">DDR5 ~80 ГБ/с · ${p.cpuTflops} TFLOPS</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Ускоритель GPU (H100)</div>
          <div class="metric-value">${formatTime(gpuTimeMs)}</div>
          <div class="metric-hint">${regime}</div>
        </div>
      `;
      gemmVerdict.innerHTML = `<strong>Анализ roofline-модели:</strong> ${explanation}`;
    }

    if (precBar) {
      precBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          precKey = btn.dataset.prec;
          precBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateGemm();
        });
      });
    }
    [sizeEl, batchEl].forEach((el) => {
      if (el) el.addEventListener('input', updateGemm);
    });
    updateGemm();

    /* 3. Quiz (answer distribution: [3, 1, 2, 0, 2, 1] -> 0:1, 1:2, 2:2, 3:1) */
    const quizData = [
      {
        q: '1. Почему глубокие нейросети, математику которых описали ещё в 1986 году, совершили массовый прорыв только в 2012-м?',
        options: [
          'Потому что до 2012 года в компьютерных науках не знали, как умножать матрицы',
          'Потому что в 2012 году отменили патент на алгоритм обратного распространения ошибки',
          'Потому что до 2012 года не существовало языка программирования C++',
          'Потому что к 2012 году совпали три фактора: большие размеченные датасеты (ImageNet), доступные параллельные GPU и платформа CUDA для их программирования'
        ],
        answer: 3,
        explanation: 'Идеи CNN и backpropagation были известны десятилетиями, но на последовательных CPU и малых наборах данных они не могли раскрыть свой потенциал.'
      },
      {
        q: '2. В чём фундаментальная архитектурная разница между кристаллом CPU и кристаллом GPU?',
        options: [
          'CPU работает в десятичной системе счисления, а GPU — в двоичной',
          'CPU тратит большую часть площади кристалла на кэши и сложную логику управления ради низкой задержки одного потока, а GPU отдаёт площадь тысячам простых ядер ради максимальной пропускной способности',
          'GPU имеет в 10 раз более высокую тактовую частоту ядра (40 ГГц против 4 ГГц)',
          'У GPU вообще нет собственной оперативной памяти, он работает напрямую с SSD'
        ],
        answer: 1,
        explanation: 'CPU оптимизирован под latency (сложный код с ветвлениями), GPU — под throughput (миллионы однотипных матричных операций параллельно).'
      },
      {
        q: '3. Как исследователи пытались запускать научные расчёты на видеокартах до появления CUDA (2006)?',
        options: [
          'Перепаивали чипы видеокарт вручную, чтобы превратить их в процессоры Intel',
          'Использовали встроенный интерпретатор Python в драйвере видеокарты',
          'Маскировали массивы чисел под графические текстуры и писали вычисления как пиксельные шейдеры OpenGL/DirectX',
          'Запускали виртуальную машину Linux прямо внутри биоса монитора'
        ],
        answer: 2,
        explanation: 'До CUDA программирование неграфических задач на GPU требовало громоздких обходных путей через графические API. CUDA открыла прямой доступ к параллелизму чипа на C/C++.'
      },
      {
        q: '4. Зачем в современных GPU для нейросетей добавили блоки Tensor Cores, работающие с пониженной точностью (FP16, BF16, FP8)?',
        options: [
          'Нейросетям не нужна 64-битная научная точность: уменьшение разрядности кратно ускоряет матричное умножение и снижает расход пропускной способности памяти',
          'Чтобы сэкономить место на жёстком диске при хранении исходного кода Python',
          'Потому что операционные системы Linux запрещают видеокартам считать в FP32',
          'Чтобы графика в играх потребляла больше электричества'
        ],
        answer: 0,
        explanation: 'Меньший размер числа (1–2 байта вместо 4–8) означает больше чисел в каждом байте шины памяти и гораздо более плотные матричные умножители на том же кристалле.'
      },
      {
        q: '5. Почему конкурентам NVIDIA с сопоставимыми по сырой мощности чипами оказалось так трудно забрать долю рынка обучения ИИ?',
        options: [
          'Потому что видеокарты конкурентов физически не вставляются в серверные материнские платы',
          'Потому что PyTorch запрещено лицензией запускать на любом другом железе',
          'Из-за программного рва CUDA: библиотек cuBLAS, cuDNN, NCCL и десятилетия отладки экосистемы поверх них',
          'Потому что только чипы NVIDIA поддерживают подключение к интернету'
        ],
        answer: 2,
        explanation: 'Железо без зрелого компилятора, отлаженных матричных ядер и библиотек межкластерной связи (NCCL) требует огромных затрат инженерного времени. Программный стек стал главным барьером.'
      },
      {
        q: '6. Вы пытаетесь ускорить на GPU алгоритм, где 32 потока внутри одного warp на каждом шаге идут по разным веткам сложных вложенных if/else и прыгают по случайным указателям в памяти. Что произойдёт?',
        options: [
          'GPU автоматически перекомпилирует алгоритм в нейросеть и ускорит его в 100 раз',
          'GPU потеряет преимущество из-за warp divergence и неэффективных обращений к памяти — обычный CPU может оказаться быстрее',
          'Видеокарта переключит все ядра на частоту 20 ГГц и компенсирует ветвления',
          'Операционная система сама перенесёт вычисление в кэш L1 сетевой карты'
        ],
        answer: 1,
        explanation: 'Модель SIMT требует, чтобы потоки в группе (warp) выполняли одинаковые инструкции над предсказуемо расположенными данными. Ветвящийся код с хаотичными указателями — территория CPU.'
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
