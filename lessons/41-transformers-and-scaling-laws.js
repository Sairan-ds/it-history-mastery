window.ITH_LESSONS['41-transformers-and-scaling-laws'] = {
  lead: 'Трансформеры победили не из-за тонкой лингвистики, а из-за согласия с физикой видеокарт: они убрали последовательный цикл RNN и позволили скармливать целым кластерам GPU триллионы токенов параллельно.',
  html: `
    <section class="lesson-section">
      <h2 id="rnn-bottleneck">Стена 2014–2017 годов: почему RNN и LSTM душили кластеры GPU</h2>
      <p>После триумфа AlexNet на картинках исследователи взялись за машинный перевод и обработку текстов. Стандартом для последовательностей тогда были рекуррентные нейросети (<strong>RNN</strong>) и их улучшенная версия <strong>LSTM</strong> (Хохрайтер и Шмидхубер, 1997).</p>
      <p>Внутри RNN работала простая и интуитивная схема: сеть читает предложение слово за словом и на каждом шаге <code>t</code> обновляет один вектор «скрытой памяти» <code>h_t = f(h_{t-1}, x_t)</code>. На бумаге схема выглядела логично, но при попытке масштабирования упёрлась в две тяжёлые стены:</p>
      <ul>
        <li><strong>Последовательная зависимость (Serial Bottleneck).</strong> Чтобы посчитать состояние на 500-м слове, видеокарта обязана дождаться результата 499-го слова. Для документа из 2 000 токенов требуется 2 000 последовательных шагов синхронизации. Тысячи ядер GPU и Tensor Cores, созданные для параллельного умножения огромных матриц, простаивали.</li>
        <li><strong>Бутылочное горлышко одного вектора.</strong> Вся информация о предыдущем тексте сжималась в один вектор фиксированного размера. Если в начале длинного договора упоминалось имя клиента, а в конце — местоимение «он», градиенты при обучении затухали через сотни шагов, и модель забывала контекст.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые и промежуточные попытки (2014–2016)</div>
        <p>Инженеры пытались спасти рекуррентные сети надстройками: добавляли двунаправленные слои (BiLSTM), прикручивали механизм внимания поверх RNN (Бахданау, 2014) и пробовали одномерные свёртки для текста (ByteNet, ConvS2S). Свёртки давали параллелизм, но видели только локальное окно соседей — чтобы связать первое и последнее слово абзаца, приходилось городить десятки слоёв.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-attention-breakthrough">Прорыв 2017 года: «Attention Is All You Need» и параллельный Self-Attention</h2>
      <p>В июне 2017 года восемь исследователей из Google Brain и Google Research (Ашиш Васвани, Ноам Шазир и коллеги) опубликовали статью <strong>«Attention Is All You Need»</strong>. Они сделали дерзкий шаг: полностью выкинули рекуррентные связи и свёртки, оставив в основе архитектуры один механизм — <strong>масштабируемое самовнимание (Self-Attention)</strong>.</p>
      <p>Механика внутри устроена как дифференцируемый поиск по таблице в матричной форме:</p>
      <ol>
        <li>Каждый токен последовательности проецируется в три вектора: <strong>Query (Q)</strong> — «что я ищу», <strong>Key (K)</strong> — «чем я сам описываюсь», <strong>Value (V)</strong> — «какую информацию я отдаю».</li>
        <li>Матрицы всех токенов сразу перемножаются одной операцией: <code>Attention(Q, K, V) = softmax(Q · Kᵀ / √d_k) · V</code>.</li>
        <li>Каждый токен за <strong>один шаг</strong> (длину пути <code>O(1)</code>) напрямую обменивается информацией с любым другим токеном в окне контекста, а позиционные кодировки (Positional Encoding, позже RoPE) подсказывают модели порядок слов.</li>
      </ol>
      <p>На видеокарте всё это свелось к набору гигантских плотных перемножений матриц (GEMM). Время обучения моделей перевода упало с недель до часов, а главное — архитектура начала линейно масштабироваться на сотни и тысячи GPU одновременно.</p>
      <p>У такого прорыва немедленно обнаружилась обратная сторона: матрица попарных весов внимания <code>Q · Kᵀ</code> имеет размер <code>N × N</code>, где <code>N</code> — длина контекста. Если увеличить длину текста в 10 раз (с 1 000 до 10 000 токенов), число вычислений и объём промежуточной памяти внимания вырастают в <strong>100 раз</strong> (квадратичная сложность <code>O(N²)</code>).</p>

      <div class="widget-card" id="attnCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">RNN vs Transformer vs FlashAttention: цена длины контекста</div>
            <div class="widget-subtitle">Увеличивайте длину текста N — наблюдайте за параллелизмом и квадратичным взрывом памяти O(N²)</div>
          </div>
          <span class="badge badge-cobalt" id="attnRegimeBadge">O(N²) память</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="attnModeBar">
            <button type="button" class="tab-btn active" data-mode="standard">Стандартный Attention (2017)</button>
            <button type="button" class="tab-btn" data-mode="flash">FlashAttention с SRAM-тайлингом (2022)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l41Ctx">Длина контекста N (токенов)</label>
                <span class="calc-field-val" id="l41CtxVal">4 096 токенов</span>
              </div>
              <input type="range" id="l41Ctx" min="0" max="8" step="1" value="3" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l41Heads">Число голов внимания (heads) × батч</label>
                <span class="calc-field-val" id="l41HeadsVal">32 × 4</span>
              </div>
              <input type="range" id="l41Heads" min="1" max="8" step="1" value="4" />
            </div>
          </div>

          <div class="calc-metrics" id="attnMetrics"></div>
          <div class="calc-verdict" id="attnVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="bert-to-gpt-and-scaling">От BERT к GPT и законы масштабирования (Scaling Laws)</h2>
      <p>Оригинальный Transformer 2017 года состоял из двух половин: кодировщика (Encoder) и декодера (Decoder) для перевода с одного языка на другой. В 2018 году индустрия разделилась на два лагеря:</p>
      <ul>
        <li><strong>BERT (Google, 2018)</strong> взял только Encoder: маскировал случайные слова в тексте и учился их угадывать. Он отлично решал классификацию и поиск, но требовал дообучения (fine-tuning) под каждую отдельную задачу.</li>
        <li><strong>GPT (OpenAI, 2018–2020)</strong> оставил только Decoder с простой целью — предсказывать следующий токен по предыдущим (causal language modeling).</li>
      </ul>
      <p>Перелом наступил в 2020 году, когда OpenAI опубликовала две судьбоносные работы: <strong>Scaling Laws</strong> (Джаред Каплан и др.) и <strong>GPT-3</strong> (175 миллиардов параметров). Оказалось, что ошибка предсказания следующего токена падает по гладкой степенной зависимости, если одновременно растить три ресурса: бюджет вычислений (FLOPs), размер модели (<code>N</code>) и объём текстов (<code>D</code>). Никаких признаков потолка не наблюдалось — а на масштабе GPT-3 декодер вдруг научился выполнять переводы, писать код и следовать примерам прямо из текста запроса (in-context learning) без переобучения весов.</p>
      <p>Спустя два года, в 2022-м, лаборатория DeepMind выпустила статью <strong>Chinchilla</strong> (Хоффманн и др.) и поправила ранние расчёты. Оказалось, что GPT-3 (175B параметров на 300B токенов) была сильно <strong>недообучена</strong>: модель слишком большая, а данных мало. Chinchilla на 70B параметров, обученная на 1.4 трлн токенов при том же бюджете вычислений, обыграла 280-миллиардную Gopher. Родилось практическое правило оптимума обучения: примерно <strong>20 токенов на каждый параметр</strong> (<code>D ≈ 20 · N</code>) при бюджете вычислений <code>C ≈ 6 · N · D</code>.</p>
      <p>Но уже в 2023–2024 годах (семейство Meta Llama 2 и Llama 3) экономика внесла ещё одну поправку: правило Chinchilla минимизирует цену <em>обучения</em>, но модель после релиза отвечает на миллиарды запросов. Поэтому Llama 3 8B намеренно «переучили» на <strong>15 триллионах токенов</strong> (почти 1 900 токенов на параметр!), чтобы получить качество крупной модели в дешёвом и быстром теле маленькой.</p>

      <div class="widget-card" id="chinchillaWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор Scaling Laws и бюджета обучения (C ≈ 6 · N · D)</div>
            <div class="widget-subtitle">Задайте вычислительный бюджет и стратегию — сравните подходы 2020, 2022 и 2024 годов</div>
          </div>
          <span class="badge badge-accent" id="chinchillaBudgetBadge">10²³ FLOPs</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="scalingStratBar">
            <button type="button" class="tab-btn" data-strat="kaplan">Стиль GPT-3 (2020 · ~2 ток/пар)</button>
            <button type="button" class="tab-btn active" data-strat="chinchilla">Chinchilla (2022 · 20 ток/пар)</button>
            <button type="button" class="tab-btn" data-strat="overtrain">Стиль Llama 3 (2024 · 200 ток/пар)</button>
          </div>

          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l41FlopsExp">Вычислительный бюджет обучения (10^X FLOPs)</label>
                <span class="calc-field-val" id="l41FlopsVal">10²³ FLOPs (уровень Chinchilla / GPT-3)</span>
              </div>
              <input type="range" id="l41FlopsExp" min="20" max="25" step="0.5" value="23" />
            </div>
          </div>

          <div class="calc-metrics" id="chinchillaMetrics"></div>
          <div class="calc-verdict" id="chinchillaVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="flash-attention-hardware">Как приручили O(N²): FlashAttention и возвращение физики кэшей</h2>
      <p>Квадратичная матрица внимания <code>N × N</code> долго не давала растить окно контекста выше 2 048–4 096 токенов: на 32 000 токенах одни промежуточные веса внимания сжирали гигабайты видеопамяти и десятки раз гоняли данные туда-сюда по шине HBM.</p>
      <p>В 2022 году Три Дао (Стэнфорд) предложил <strong>FlashAttention</strong>. Замечательная деталь: алгоритм считает <em>математически точно тот же</em> Self-Attention без приближений, но перестраивает порядок операций под иерархию памяти GPU. Вместо того чтобы записывать гигантскую матрицу <code>N × N</code> в медленную видеопамять HBM, FlashAttention режет матрицы <code>Q</code>, <code>K</code>, <code>V</code> на маленькие блоки (тайлы), целиком помещающиеся в сверхбыструю накристальную память <strong>SRAM</strong> (~20 МБ на чипе, скорость ~19 ТБ/с), и на лету пересчитывает <code>softmax</code>. Расход памяти HBM упал с <code>O(N²)</code> до линейного <code>O(N)</code>, а скорость выросла в 2–4 раза. Это прямое эхо урока про кэш-линии CPU из 1970-х — только на GPU.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на инженерные причины</h2>
      <p>Проверьте, почему Transformer вытеснил RNN, как работают законы масштабирования и какую роль сыграл FlashAttention.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 41</div>
            <div class="widget-subtitle">6 вопросов про Self-Attention, Scaling Laws и память GPU</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что осталось за кадром и мост к следующему уроку</h2>
      <p>Чтобы обучать трансформеры на триллионах токенов и одновременно обслуживать аналитику глобальных сервисов, индустрии пришлось решить ещё одну задачу — <strong>как хранить, очищать и обрабатывать петабайты сырых данных</strong>, не разорившись на старых кластерах Hadoop и дорогих шкафах DWH.</p>
      <p>В <strong>Уроке 42</strong> разберём эволюцию стека данных от дискового MapReduce к вычислениям в памяти (Spark), открытым табличным форматам (Iceberg / Delta Lakehouse) и неожиданному контр-тренду DuckDB. А затем в <strong>Уроке 43</strong> вернёмся к самим LLM и увидим, какие бутылочные горлышки всплыли, когда обученные модели вышли в продакшен для сотен миллионов пользователей.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и прикиньте инженерный компромисс: ваша компания хочет выпустить открытую модель, которую тысячи команд будут запускать у себя на одной видеокарте (инференс). Почему вы выберете стратегию «переобучения» в духе Llama 3 (8B параметров на 15T токенов), а не оптимум Chinchilla (например, 70B параметров на 1.4T токенов)?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Ashish Vaswani et al. — «Attention Is All You Need» (Google, NeurIPS 2017)</strong> — оригинальная статья архитектуры Transformer.</li>
        <li><strong>Jared Kaplan et al. — «Scaling Laws for Neural Language Models» (OpenAI, 2020)</strong> — открытие степенных законов роста качества языковых моделей.</li>
        <li><strong>Jordan Hoffmann et al. — «Training Compute-Optimal Large Language Models» (DeepMind, Chinchilla, 2022)</strong> — уточнение баланса между числом параметров и объёмом токенов.</li>
        <li><strong>Tri Dao et al. — «FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness» (NeurIPS 2022)</strong> — как учёт иерархии SRAM/HBM снял квадратичное потребление памяти.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. RNN vs Transformer vs FlashAttention Explorer */
    const ctxOptions = [512, 1024, 2048, 4096, 8192, 16384, 32768, 65536, 131072];
    let attnMode = 'standard';

    const modeBar = rootEl.querySelector('#attnModeBar');
    const ctxEl = rootEl.querySelector('#l41Ctx');
    const headsEl = rootEl.querySelector('#l41Heads');
    const ctxVal = rootEl.querySelector('#l41CtxVal');
    const headsVal = rootEl.querySelector('#l41HeadsVal');
    const attnBadge = rootEl.querySelector('#attnRegimeBadge');
    const attnMetrics = rootEl.querySelector('#attnMetrics');
    const attnVerdict = rootEl.querySelector('#attnVerdict');

    function formatMemGB(bytes) {
      const mb = bytes / (1024 * 1024);
      if (mb < 1024) return `${mb.toFixed(1)} МБ`;
      return `${(mb / 1024).toFixed(2)} ГБ`;
    }

    function updateAttn() {
      if (!ctxEl || !attnMetrics) return;
      const N = ctxOptions[Number(ctxEl.value)] || 4096;
      const batch = Number(headsEl.value);
      const heads = 32;
      const headDim = 128;

      ctxVal.textContent = `${N.toLocaleString('ru-RU')} токенов`;
      headsVal.textContent = `${heads} голов × батч ${batch}`;

      // Standard attention materializes (batch * heads * N * N) scores in FP16 (2 bytes) + softmax copy (~4 bytes total)
      const stdBytes = batch * heads * N * N * 4;
      // FlashAttention only stores Q, K, V, O tensors in HBM: ~4 * batch * heads * N * headDim * 2 bytes
      const flashBytes = 4 * batch * heads * N * headDim * 2;

      const activeBytes = attnMode === 'standard' ? stdBytes : flashBytes;
      const memGB = activeBytes / (1024 * 1024 * 1024);
      const fits80GB = memGB <= 60;

      if (attnMode === 'standard') {
        attnBadge.className = fits80GB ? 'badge badge-accent' : 'badge badge-rose';
        attnBadge.textContent = fits80GB ? 'O(N²) · помещается' : 'O(N²) · OOM на 80 ГБ GPU';
      } else {
        attnBadge.className = 'badge badge-emerald';
        attnBadge.textContent = 'FlashAttention · O(N) HBM';
      }

      const ratio = (stdBytes / Math.max(1, flashBytes)).toFixed(1);
      const verdictText =
        attnMode === 'standard'
          ? memGB > 60
            ? `При длине ${N.toLocaleString('ru-RU')} токенов одна промежуточная матрица внимания (N × N) требует ${formatMemGB(stdBytes)} видеопамяти — это мгновенный Out-Of-Memory даже на H100 (80 ГБ). Переключитесь на FlashAttention, чтобы увидеть эффект тайлинга в SRAM.`
            : `RNN потребовала бы ${N.toLocaleString('ru-RU')} последовательных шагов, тогда как Transformer считает всю последовательность параллельно за 1 проход. Но при росте N матрица весов растёт квадратично — попробуйте сдвинуть ползунок к 32K–128K.`
          : `FlashAttention режет Q, K, V на блоки и считает softmax прямо в быстрой накристальной SRAM, не сбрасывая матрицу N × N в HBM. Экономия видеопамяти на этом контексте: в ${ratio}× (${formatMemGB(flashBytes)} вместо ${formatMemGB(stdBytes)}).`;

      attnMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Шагов синхронизации (обучение)</div>
          <div class="metric-value">1 vs ${N.toLocaleString('ru-RU')}</div>
          <div class="metric-hint">Transformer параллельно vs RNN по одному</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Память HBM под внимание</div>
          <div class="metric-value">${formatMemGB(activeBytes)}</div>
          <div class="metric-hint">${attnMode === 'standard' ? 'квадратичный рост O(N²)' : 'линейный рост O(N)'}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Пар связей токен↔токен</div>
          <div class="metric-value">${((N * N) / 1e6).toFixed(N >= 1024 ? 1 : 2)} млн</div>
          <div class="metric-hint">на каждую голову внимания</div>
        </div>
      `;
      attnVerdict.innerHTML = `<strong>Механика масштаба:</strong> ${verdictText}`;
    }

    if (modeBar) {
      modeBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          attnMode = btn.dataset.mode;
          modeBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateAttn();
        });
      });
    }
    [ctxEl, headsEl].forEach((el) => {
      if (el) el.addEventListener('input', updateAttn);
    });
    updateAttn();

    /* 2. Chinchilla Scaling Laws Calculator */
    let stratKey = 'chinchilla';
    const strategies = {
      kaplan: {
        ratio: 2,
        name: 'Стиль GPT-3 (2020)',
        note: 'Ставка на максимальный размер сети при малом числе токенов (~2 токена на параметр). Модель получается огромной и дорогой в инференсе, а часть её весов остаётся недообученной.'
      },
      chinchilla: {
        ratio: 20,
        name: 'Chinchilla-оптимум (2022)',
        note: 'Оптимальная точка минимума функции потерь для заданного бюджета FLOPs: ~20 токенов на параметр. Даёт лучшее качество на каждый доллар, потраченный на обучение.'
      },
      overtrain: {
        ratio: 200,
        name: 'Inference-оптимум (Llama 3)',
        note: 'Сознательное «переобучение» меньшей модели на 10× большем объёме текстов (200+ токенов на параметр). Обучение чуть менее эффективно по FLOPs, но готовая модель в разы меньше и дешевле для миллионов пользователей.'
      }
    };

    const stratBar = rootEl.querySelector('#scalingStratBar');
    const flopsEl = rootEl.querySelector('#l41FlopsExp');
    const flopsVal = rootEl.querySelector('#l41FlopsVal');
    const budgetBadge = rootEl.querySelector('#chinchillaBudgetBadge');
    const chinchillaMetrics = rootEl.querySelector('#chinchillaMetrics');
    const chinchillaVerdict = rootEl.querySelector('#chinchillaVerdict');

    const scaleMilestones = {
      20: 'уровень малых моделей (~GPT-2)',
      21: 'уровень исследовательских моделей 1B–3B',
      22: 'уровень ранних 7B–13B моделей',
      23: 'уровень GPT-3 / Chinchilla',
      24: 'уровень Llama 3 70B / ранних frontier-моделей',
      25: 'уровень передовых кластеров (Llama 3 405B+)'
    };

    function formatCount(val) {
      if (val >= 1e12) return `${(val / 1e12).toFixed(2)} трлн`;
      if (val >= 1e9) return `${(val / 1e9).toFixed(1)} млрд`;
      if (val >= 1e6) return `${(val / 1e6).toFixed(0)} млн`;
      return String(Math.round(val));
    }

    function updateChinchilla() {
      if (!flopsEl || !chinchillaMetrics) return;
      const exp = Number(flopsEl.value);
      const C = Math.pow(10, exp);
      const strat = strategies[stratKey];

      // C = 6 * N * D, D = ratio * N => N = sqrt(C / (6 * ratio))
      const N = Math.sqrt(C / (6 * strat.ratio));
      const D = strat.ratio * N;

      // H100 sustained BF16 at ~40% MFU ≈ 400 TFLOPS = 4e14 FLOP/s => 3.456e19 FLOPs per GPU-day
      const gpuDays = C / (4e14 * 86400);
      const gpuDaysText =
        gpuDays < 1 ? `${(gpuDays * 24).toFixed(1)} GPU-часов` : gpuDays < 10000 ? `${Math.round(gpuDays).toLocaleString('ru-RU')} GPU-дней` : `${(gpuDays / 1000).toFixed(1)}k GPU-дней`;

      const milestone = scaleMilestones[Math.floor(exp)] || 'масштаб крупного кластера';
      const expStr = Number.isInteger(exp) ? `10^${exp}` : `3.2 × 10^${Math.floor(exp)}`;

      budgetBadge.textContent = `${expStr} FLOPs`;
      flopsVal.textContent = `${expStr} FLOPs (${milestone})`;

      chinchillaMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Число параметров (N)</div>
          <div class="metric-value">${formatCount(N)}</div>
          <div class="metric-hint">вес в BF16: ~${((N * 2) / 1e9).toFixed(1)} ГБ</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Токенов для обучения (D)</div>
          <div class="metric-value">${formatCount(D)}</div>
          <div class="metric-hint">соотношение: ${strat.ratio} ток/параметр</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Время на H100 (40% MFU)</div>
          <div class="metric-value">${gpuDaysText}</div>
          <div class="metric-hint">на 1 024 GPU: ${(gpuDays / 1024).toFixed(1)} дн.</div>
        </div>
      `;
      chinchillaVerdict.innerHTML = `<strong>${strat.name}:</strong> ${strat.note}`;
    }

    if (stratBar) {
      stratBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          stratKey = btn.dataset.strat;
          stratBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateChinchilla();
        });
      });
    }
    if (flopsEl) flopsEl.addEventListener('input', updateChinchilla);
    updateChinchilla();

    /* 3. Quiz (answer distribution: [0, 2, 1, 3, 0, 2] -> 0:2, 1:1, 2:2, 3:1) */
    const quizData = [
      {
        q: '1. Какое главное аппаратное ограничение рекуррентных сетей (RNN/LSTM) сняла архитектура Transformer (2017)?',
        options: [
          'Последовательную зависимость шагов по времени, из-за которой токены предложения нельзя было обрабатывать параллельно на тысячах ядер GPU',
          'Невозможность хранить веса нейросети в формате чисел с плавающей точкой',
          'Ограничение максимального размера словаря в 256 символов ASCII',
          'Несовместимость рекуррентных сетей с операционной системой Linux'
        ],
        answer: 0,
        explanation: 'В RNN состояние h_t зависит от h_{t-1}, поэтому GPU не может распараллелить обработку текста по длине последовательности. Self-Attention заменил цикл одним матричным перемножением.'
      },
      {
        q: '2. Почему в оригинальном Self-Attention рост длины контекста N в 4 раза приводит к росту объёма матрицы весов внимания в 16 раз?',
        options: [
          'Потому что для каждого слова приходится обучать отдельную копию всей нейросети',
          'Потому что видеокарта автоматически переходит с FP16 на 64-битные числа',
          'Потому что каждый из N токенов сравнивается с каждым из N токенов (матрица Q · Kᵀ имеет размер N × N, сложность O(N²))',
          'Потому что позиционные кодировки занимают экспоненциальную память'
        ],
        answer: 2,
        explanation: 'Попарное сравнение всех токенов со всеми даёт прямой путь длины O(1) между любыми словами, но ценой матрицы внимания размером N × N.'
      },
      {
        q: '3. Что доказала статья Chinchilla (DeepMind, 2022) о планировании бюджета обучения LLM?',
        options: [
          'Что для улучшения качества нужно растить только число параметров, а датасет можно оставить прежним',
          'Что при фиксированном бюджете вычислений параметры модели (N) и число обучающих токенов (D) нужно масштабировать пропорционально (оптимум обучения ~20 токенов на параметр)',
          'Что языковые модели перестают улучшаться после 1 миллиарда параметров',
          'Что обучение на CPU экономически выгоднее обучения на GPU'
        ],
        answer: 1,
        explanation: 'Ранние гиганты вроде GPT-3 и Gopher оказались недообучены по объёму данных. Меньшая Chinchilla (70B), получившая в 4 раза больше токенов при тех же FLOPs, превзошла 280B Gopher.'
      },
      {
        q: '4. Зачем в 2023–2024 годах модели вроде Llama 3 8B стали намеренно обучать далеко за пределами оптимума Chinchilla (15 трлн токенов вместо ~160 млрд)?',
        options: [
          'Потому что авторы ошиблись в формуле C = 6·N·D',
          'Потому что на 8B-модели невозможно запустить механизм Self-Attention',
          'Чтобы искусственно увеличить счета за аренду дата-центров при обучении',
          'Чтобы получить компактную модель, которая будет в разы быстрее и дешевле в эксплуатации (инференсе) при миллионах запросов после релиза'
        ],
        answer: 3,
        explanation: 'Закон Chinchilla оптимизирует стоимость самого обучения. Если модель будут запускать миллионы пользователей, выгоднее потратить больше FLOPs один раз на тренировке ради дешёвой и компактной модели в проде.'
      },
      {
        q: '5. Как FlashAttention (2022) радикально снизил расход видеопамяти HBM и ускорил работу с длинным контекстом без потери математической точности?',
        options: [
          'Разбил матрицы Q, K, V на маленькие тайлы и вычислял softmax по кускам прямо в быстрой накристальной SRAM, не записывая гигантскую матрицу N × N в HBM',
          'Отбросил 90% самых редких слов в каждом документе до входа в сеть',
          'Перенёс хранение матрицы внимания с видеокарты на жёсткий диск SSD',
          'Заменил Self-Attention обратно на рекуррентную сеть LSTM'
        ],
        answer: 0,
        explanation: 'FlashAttention — классическая IO-aware оптимизация под иерархию памяти: пересчитывая кусочки в быстрой SRAM, алгоритм обходит узкое горлышко HBM и снижает память с O(N²) до O(N).'
      },
      {
        q: '6. Почему к 2020-м годам декодерные трансформеры (GPT) с задачей «предскажи следующий токен» стали универсальной основой LLM, потеснив энкодеры вроде BERT?',
        options: [
          'Потому что BERT физически не работает на видеокартах NVIDIA',
          'Потому что декодеру вообще не нужен механизм внимания',
          'Потому что предсказание следующего токена позволяет учиться на всём тексте интернета без ручной разметки, а на большом масштабе модель решает разные задачи по текстовой инструкции (in-context learning)',
          'Потому что декодер занимает ровно 1 мегабайт оперативной памяти'
        ],
        answer: 2,
        explanation: 'Самообучение на предсказании следующего токена дало почти бездонный источник данных и единый текстовый интерфейс для перевода, кода, суммаризации и рассуждений.'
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
