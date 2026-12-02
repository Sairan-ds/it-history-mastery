window.ITH_LESSONS['03-birth-of-operating-systems'] = {
  lead: 'Первые компьютеры не имели операционной системы вообще: программист бронировал машинный зал на час, заряжал свою стопку перфокарт и получал всю память целиком. Как только железо подорожало до миллионов долларов, такой простой стал разорительным.',
  html: `
    <section class="lesson-section">
      <h2 id="idle-wall">Стена 1950-х: миллионный компьютер ждёт человека</h2>
      <p>В середине 1950-х мейнфрейм IBM 704 стоил около 2 миллионов долларов (с поправкой на инфляцию — больше 20 млн сегодня). На нём не было ни окон, ни многозадачности, ни даже файловой системы. Программист приходил в машинный зал в назначенный слот, вручную загружал колоду перфокарт в считыватель, запускал программу и смотрел на мигающие лампы консоли.</p>
      <p>Если в коде обнаруживалась опечатка, человек застывал у пульта на десять минут, разбирая дампы памяти, а машина за миллионы долларов просто стояла. Из-за ручной смены лент и карт процессор работал полезно меньше 10–15% суток. Это и была главная стена эпохи: люди оказались в миллионы раз медленнее транзисторов.</p>

      <h3>Первая попытка: пакетные мониторы (Batch Processing)</h3>
      <p>В 1956 году инженеры исследовательского центра General Motors и North American Aviation написали для IBM 704 систему <strong>GM-NAA I/O</strong> — один из первых прообразов ОС. Идея выглядела просто: программистов вообще не пускать к компьютеру. Вместо этого они сдавали стопки перфокарт оператору. Оператор склеивал десятки заданий на одну магнитную ленту, а крошечная программа-монитор в памяти мейнфрейма запускала их строго по очереди одно за другим.</p>
      <p>Загрузка процессора подскочила, но проявились две новые беды:</p>
      <ul>
        <li><strong>Мучительная обратная связь:</strong> отдал карты утром — получил распечатку с ошибкой в точке с запятой только вечером. На отладку одной задачи уходили недели.</li>
        <li><strong>Простой на вводе-выводе:</strong> пока задание читало медленную магнитную ленту или печатало таблицу (десятки миллисекунд), CPU всё равно сидел без работы.</li>
      </ul>
    </section>

    <section class="lesson-section">
      <h2 id="time-sharing">Разделение времени (Time-Sharing) и планировщик процессов</h2>
      <p>Выход в начале 1960-х предложили в MIT: профессор <strong>Фернандо Корбато</strong> с командой создал систему <strong>CTSS (Compatible Time-Sharing System, 1961)</strong>, а затем участвовал в проекте <strong>Multics</strong>. Идея перевернула отношение к компьютеру: вместо очереди пакетов к одной машине подключили десятки телетайпов (терминалов).</p>
      <p>Каждому пользователю процессор выдавал короткий <strong>квант времени</strong> (скажем, 10–50 миллисекунд). Пока один человек набирал команду на клавиатуре или его программа ждала диск, планировщик ОС прерывал её по аппаратному таймеру, сохранял регистры в памяти и мгновенно переключал CPU на задачу следующего пользователя. Для человека, который печатает пару символов в секунду, создавалась иллюзия, что весь огромный компьютер принадлежит только ему.</p>
      <p>Так родилась абстракция <strong>процесса</strong>: запущенная программа плюс её сохранённое состояние (регистры, счётчик команд, открытые файлы и карта памяти). Но за переключение контекста (context switch) пришлось платить накладными расходами: сохранением регистров, прогревом кэшей L1/L2 и сбросом буфера адресов TLB.</p>

      <div class="widget-card" id="schedulerWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор планировщика Time-Sharing</div>
            <div class="widget-subtitle">Подберите квант времени, число процессов и цену переключения контекста</div>
          </div>
          <span class="badge badge-accent" id="schedBadge">Сбалансировано</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="schedQuantum">Квант времени (time slice)</label>
                <span class="calc-field-val" id="schedQuantumVal">10 мс</span>
              </div>
              <input type="range" id="schedQuantum" min="1" max="100" step="1" value="10" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="schedProcs">Активных процессов на ядре</label>
                <span class="calc-field-val" id="schedProcsVal">8</span>
              </div>
              <input type="range" id="schedProcs" min="2" max="40" step="1" value="8" />
            </div>
            <div class="calc-field" style="grid-column: 1 / -1;">
              <div class="calc-field-top">
                <label for="schedSwitchCost">Цена Context Switch + прогрев кэша / TLB</label>
                <span class="calc-field-val" id="schedSwitchCostVal">100 мкс (0.10 мс)</span>
              </div>
              <input type="range" id="schedSwitchCost" min="10" max="2000" step="10" value="100" />
            </div>
          </div>
          <div class="calc-metrics" id="schedMetrics"></div>
          <div class="calc-verdict" id="schedVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="isolation-syscalls">Изоляция: User Space, Kernel Space и системные вызовы</h2>
      <p>Как только в одной оперативной памяти поселились десять чужих программ одновременно, всплыла катастрофическая проблема доверия. В ранних машинах любой код мог записать байты по любому физическому адресу, выключить прерывания таймера или напрямую переписать сектор на диске. Одна забытая проверка индекса в студенческой лабораторной роняла весь университетский мейнфрейм.</p>
      <p>Программно защитить память было невозможно: нельзя проверять каждую инструкцию интерпретатором без десятикратного замедления. Потребовалась поддержка прямо в кремнии процессора — <strong>привилегированные режимы исполнения</strong> (в архитектуре x86 известные как кольца защиты, где на практике используют <strong>Ring 0 — Kernel Space</strong> и <strong>Ring 3 — User Space</strong>).</p>
      <ul>
        <li>Обычные программы работают в <strong>User Space</strong>. Им запрещено напрямую трогать контроллер диска, сетевую карту, таймер или таблицы чужой памяти. Попытка выполнить привилегированную инструкцию вызывает аппаратное исключение, и ядро немедленно убивает нарушителя.</li>
        <li>Ядро ОС работает в <strong>Kernel Space</strong> и владеет всем железом. Чтобы прочитать файл или отправить байты в сеть, программа должна вежливо попросить ядро через <strong>системный вызов (syscall)</strong> — специальную инструкцию (<code>syscall</code> / <code>svc</code>), которая переводит CPU в Ring 0, проверяет права, выполняет операцию и возвращает управление обратно.</li>
      </ul>

      <div class="widget-card" id="ringDiagramWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Граница User Space / Kernel Space: путь системного вызова read()</div>
            <div class="widget-subtitle">Кликните по узлу, чтобы увидеть, что происходит на каждом шаге пересечения границы</div>
          </div>
          <span class="badge badge-cobalt">Ring 3 ↔ Ring 0</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 235" role="img" aria-label="Схема перехода User Space в Kernel Space при системном вызове">
              <defs>
                <marker id="l03Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <rect x="18" y="16" width="230" height="202" rx="14" fill="none" stroke="var(--cobalt)" stroke-dasharray="5 4" />
              <text x="34" y="38" fill="var(--cobalt)" font-family="var(--font-mono)" font-size="11" font-weight="700">USER SPACE (RING 3)</text>

              <rect x="284" y="16" width="478" height="202" rx="14" fill="none" stroke="var(--rose)" stroke-dasharray="5 4" />
              <text x="300" y="38" fill="var(--rose)" font-family="var(--font-mono)" font-size="11" font-weight="700">KERNEL SPACE (RING 0) + ЖЕЛЕЗО</text>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="176" y1="92" x2="210" y2="92" marker-end="url(#l03Arrow)" />
                <line class="svg-arrow" x1="256" y1="92" x2="306" y2="92" marker-end="url(#l03Arrow)" />
                <line class="svg-arrow" x1="446" y1="92" x2="480" y2="92" marker-end="url(#l03Arrow)" />
                <line class="svg-arrow" x1="616" y1="92" x2="646" y2="92" marker-end="url(#l03Arrow)" />
                <line class="svg-arrow" x1="548" y1="130" x2="548" y2="152" marker-end="url(#l03Arrow)" />
              </g>

              <g class="svg-node active" data-node="app" tabindex="0">
                <rect x="34" y="58" width="140" height="68" rx="10" />
                <text class="node-label" x="104" y="88" text-anchor="middle">Ваш процесс</text>
                <text class="node-sub" x="104" y="106" text-anchor="middle">libc: read(fd, buf)</text>
              </g>

              <g class="svg-node" data-node="trap" tabindex="0">
                <rect x="212" y="54" width="92" height="76" rx="10" />
                <text class="node-label" x="258" y="86" text-anchor="middle">syscall</text>
                <text class="node-sub" x="258" y="105" text-anchor="middle">Trap → Ring 0</text>
              </g>

              <g class="svg-node" data-node="kernel" tabindex="0">
                <rect x="308" y="58" width="136" height="68" rx="10" />
                <text class="node-label" x="376" y="86" text-anchor="middle">Ядро ОС (VFS)</text>
                <text class="node-sub" x="376" y="104" text-anchor="middle">Права + Page Cache</text>
              </g>

              <g class="svg-node" data-node="sched" tabindex="0">
                <rect x="482" y="58" width="132" height="70" rx="10" />
                <text class="node-label" x="548" y="86" text-anchor="middle">Планировщик</text>
                <text class="node-sub" x="548" y="104" text-anchor="middle">Sleep / Wakeup</text>
              </g>

              <g class="svg-node" data-node="hw" tabindex="0">
                <rect x="648" y="58" width="100" height="142" rx="10" />
                <text class="node-label" x="698" y="118" text-anchor="middle">Диск / NIC</text>
                <text class="node-sub" x="698" y="138" text-anchor="middle">DMA + IRQ</text>
              </g>

              <g class="svg-node" data-node="mmu" tabindex="0">
                <rect x="308" y="154" width="306" height="46" rx="10" />
                <text class="node-label" x="461" y="182" text-anchor="middle">MMU: изоляция страниц памяти процессов</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="ringInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="virtual-memory">Виртуальная память, страницы и кэш адресов TLB</h2>
      <p>Даже с кольцами привилегий оставалась головная боль с адресами. Допустим, программа А и программа Б обе скомпилированы так, чтобы хранить глобальные переменные по адресу <code>0x4000</code>. Если загрузить их в одну физическую RAM, они перезапишут друг друга. А когда память фрагментируется на мелкие «дырки» между завершёнными задачами, новому процессу невозможно выделить цельный кусок RAM.</p>
      <p>В 1962 году команда Тома Килберна на британском суперкомпьютере <strong>Manchester Atlas</strong> впервые воплотила в железе <strong>виртуальную память со страничной организацией</strong>. Между ядром процессора и оперативной памятью поставили аппаратный переводчик адресов — <strong>MMU (Memory Management Unit)</strong>.</p>
      <p>Вся память нарезается на одинаковые блоки — <strong>страницы (pages)</strong>, чаще всего по <strong>4 КБ</strong>. Каждому процессу ядро выдаёт собственную таблицу страниц (Page Table), которая сопоставляет виртуальный номер страницы (VPN) с реальным физическим кадром в RAM (PFN) и флагами прав (Read / Write / Execute / User).</p>
      <ul>
        <li>Обе программы могут спокойно писать по виртуальному адресу <code>0x4000</code> — MMU тихо переведёт их в совершенно разные физические области RAM.</li>
        <li>Если процесс обращается к чужой или невыделенной странице, MMU поднимает аппаратную ошибку, и ядро отправляет процессу сигнал <code>SIGSEGV</code> (Segmentation Fault).</li>
        <li>Если нужная страница сейчас выгружена на диск или ещё не загружена из бинарника (lazy loading), случается <strong>Page Fault</strong>: ядро подгружает страницу с диска, обновляет таблицу и прозрачно перезапускает ту же инструкцию.</li>
      </ul>
      <p>Появился новый тормоз: таблица страниц сама лежит в RAM! Если на каждый доступ к памяти делать ещё 4 чтения таблицы (многоуровневый Page Table Walk в 64-битных системах), любая программа замедлится в пять раз. Спас уже знакомый приём из Урока 2 — кэширование. Внутри MMU встроили сверхбыстрый ассоциативный кэш переводов <strong>TLB (Translation Lookaside Buffer)</strong>, который хранит десятки и сотни последних пар «виртуальная страница → физический кадр» и отвечает за ~1 такт.</p>

      <div class="widget-card" id="mmuStepperWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Пошаговый симулятор MMU: перевод адреса через TLB и Page Table</div>
            <div class="widget-subtitle">Выберите сценарий доступа к памяти и пройдите путь от виртуального адреса к физическому</div>
          </div>
          <span class="badge badge-emerald" id="mmuStepBadge">Шаг 1 / 4</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-scen="tlb_hit">TLB Hit (быстрый путь)</button>
            <button type="button" class="tab-btn" data-scen="pt_walk">TLB Miss → Page Table Walk</button>
            <button type="button" class="tab-btn" data-scen="page_fault">Page Fault (подгрузка с диска)</button>
            <button type="button" class="tab-btn" data-scen="segfault">Нарушение прав (SIGSEGV)</button>
          </div>

          <div id="mmuFlowVisual" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 14px 0;"></div>

          <div class="calc-metrics" id="mmuMetrics"></div>
          <div class="calc-verdict" id="mmuExplain"></div>

          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px;">
            <button type="button" class="btn btn-sm btn-secondary" id="mmuPrevBtn">← Назад</button>
            <button type="button" class="btn btn-sm btn-primary" id="mmuNextBtn">Следующий шаг →</button>
            <button type="button" class="btn btn-sm btn-secondary" id="mmuResetBtn">Сначала</button>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по рождению ОС</h2>
      <p>Проверьте, какие инженерные тупики породили процессы, кольца защиты, виртуальную память и TLB.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 3</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Уроку 4</h2>
      <p>К концу 1960-х инженеры уже умели делить время процессора, изолировать процессы и виртуализировать память. Но системы вроде <strong>OS/360</strong> и <strong>Multics</strong> распухли до миллионов строк на ассемблере конкретного железа. Стоило купить компьютер нового поколения — и всю операционную систему приходилось писать заново.</p>
      <p>В 1969 году двое инженеров Bell Labs, уставших от гигантизма Multics, нашли в углу списанный мини-компьютер PDP-7 и сделали ставку на радикальную простоту и переносимость. Так родились <strong>UNIX и язык C</strong> — тема Урока 4.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на вопрос с системных собеседований: <em>зачем базам данных (PostgreSQL, Oracle) и JVM на серверах с 128 ГБ RAM иногда включают Huge Pages (страницы по 2 МБ вместо стандартных 4 КБ)?</em> Подсказка: посчитайте, сколько записей понадобится в TLB для покрытия 64 ГБ памяти при страницах 4 КБ и при 2 МБ.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Remzi &amp; Andrea Arpaci-Dusseau — «Operating Systems: Three Easy Pieces» (OSTEP)</strong> — лучший бесплатный учебник по виртуализации CPU, памяти и планировщикам.</li>
        <li><strong>Fernando J. Corbató et al. — «An Experimental Time-Sharing System» (1962)</strong> — статья о CTSS в MIT, с которой началось интерактивное разделение времени.</li>
        <li><strong>T. Kilburn et al. — «One-Level Storage System» (1962)</strong> — описание первой аппаратной виртуальной памяти со страницами на компьютере Manchester Atlas.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Time-Sharing Scheduler Calculator */
    const schedWidget = rootEl.querySelector('#schedulerWidget');
    if (schedWidget) {
      const qSlider = schedWidget.querySelector('#schedQuantum');
      const pSlider = schedWidget.querySelector('#schedProcs');
      const cSlider = schedWidget.querySelector('#schedSwitchCost');
      const qVal = schedWidget.querySelector('#schedQuantumVal');
      const pVal = schedWidget.querySelector('#schedProcsVal');
      const cVal = schedWidget.querySelector('#schedSwitchCostVal');
      const badge = schedWidget.querySelector('#schedBadge');
      const metrics = schedWidget.querySelector('#schedMetrics');
      const verdict = schedWidget.querySelector('#schedVerdict');

      function renderSched() {
        const quantumMs = Number(qSlider.value);
        const procs = Number(pSlider.value);
        const costUs = Number(cSlider.value);
        const costMs = costUs / 1000;

        qVal.textContent = `${quantumMs} мс`;
        pVal.textContent = `${procs} проц.`;
        cVal.textContent = `${costUs} мкс (${costMs.toFixed(2)} мс)`;

        const cycleMs = quantumMs + costMs;
        const overheadPct = (costMs / cycleMs) * 100;
        const efficiencyPct = 100 - overheadPct;
        const switchesPerSec = Math.round(1000 / cycleMs);
        const worstResponseMs = Math.round((procs - 1) * cycleMs);

        let status = 'Сбалансировано';
        let badgeCls = 'badge badge-emerald';
        let note = '';

        if (overheadPct > 15) {
          status = 'Убийственный overhead';
          badgeCls = 'badge badge-rose';
          note = `<strong>Слишком мелкий квант или дорогое переключение:</strong> ${overheadPct.toFixed(1)}% процессорного времени сгорает впустую на сохранении регистров и остывшем кэше L1/TLB. Ядро занято переключением задач вместо самой работы.`;
        } else if (worstResponseMs > 250) {
          status = 'Тормозной отклик UI';
          badgeCls = 'badge badge-accent';
          note = `<strong>КПД высокий (${efficiencyPct.toFixed(1)}%), но интерактивность страдает:</strong> при ${procs} активных процессах и кванте ${quantumMs} мс нажатие клавиши может ждать своей очереди до ${worstResponseMs} мс — человек уже ощущает «подвисание» терминала.`;
        } else {
          note = `<strong>Здоровая зона планировщика:</strong> полезная работа занимает ${efficiencyPct.toFixed(1)}% CPU, а максимальная задержка возврата к задаче (~${worstResponseMs} мс) остаётся незаметной для интерактивного пользователя. Именно около 4–10 мс держит современный планировщик Linux (CFS/EEVDF).`;
        }

        badge.className = badgeCls;
        badge.textContent = status;

        metrics.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Полезная работа CPU</div>
            <div class="metric-value">${efficiencyPct.toFixed(1)}%</div>
            <div class="metric-hint">потери на switch: ${overheadPct.toFixed(1)}%</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Ожидание отклика (worst-case)</div>
            <div class="metric-value">${worstResponseMs} мс</div>
            <div class="metric-hint">круг из ${procs} процессов</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Переключений контекста</div>
            <div class="metric-value">${switchesPerSec} / с</div>
            <div class="metric-hint">на одно ядро CPU</div>
          </div>
        `;
        verdict.innerHTML = note;
      }

      qSlider.addEventListener('input', renderSched);
      pSlider.addEventListener('input', renderSched);
      cSlider.addEventListener('input', renderSched);
      renderSched();
    }

    /* 2. Ring 3 -> Ring 0 SVG Inspector */
    const ringNodes = {
      app: {
        title: 'Пользовательский процесс (Ring 3 / User Space)',
        speed: 'Изолированная песочница',
        role: 'Выполняет код вашего приложения и стандартной библиотеки (libc). Видит только своё виртуальное адресное пространство и не имеет права трогать порты ввода-вывода.',
        history: 'До появления привилегированных режимов любая ошибка указателя могла переписать саму ОС в соседних ячейках памяти.',
        consequence: 'Если процесс падает или зависает в бесконечном цикле, ОС просто снимает его по таймеру — остальные сервисы на сервере продолжают работать.'
      },
      trap: {
        title: 'Системный вызов (syscall / trap)',
        speed: 'Контролируемый шлюз (~100–300 нс)',
        role: 'Аппаратная инструкция переводит CPU из Ring 3 в Ring 0 и передаёт управление строго на заранее заданную точку входа в ядре — процесс не может выбрать произвольный адрес внутри ядра.',
        history: 'Системные вызовы стали тем самым стабильным контрактом между прикладным кодом и железом, благодаря которому программы переживают смену поколений дисков и сетевых карт.',
        consequence: 'Пересечение границы стоит сотен тактов (особенно после патчей Meltdown/KPTI). Поэтому для сверхбыстрого I/O сегодня придумали батчевые очереди вроде io_uring.'
      },
      kernel: {
        title: 'Ядро ОС и виртуальная файловая система (VFS)',
        speed: 'Ring 0 · полные права',
        role: 'Проверяет, имеет ли процесс право читать файл, проверяет буфер в памяти (Page Cache) и только при промахе формирует запрос к драйверу диска.',
        history: 'Объединение драйверов и кэша страниц в ядре избавило программистов от необходимости писать свой код для каждой модели контроллера диска.',
        consequence: 'Баг в ядре (в отличие от User Space) роняет всю машину (Kernel Panic / BSOD), поэтому критический код ядра пишут с особым консерватизмом.'
      },
      sched: {
        title: 'Планировщик процессов (Scheduler)',
        speed: 'Вытесняющая многозадачность',
        role: 'Как только процесс запросил медленный диск, планировщик переводит его в состояние Sleeping и тут же отдаёт CPU другому готовому процессу. Когда диск закончит, прерывание разбудит процесс.',
        history: 'Решил главную боль пакетных систем 1950-х: процессор перестал простаивать в ожидании ввода-вывода.',
        consequence: 'Современные серверы с тысячью потоков упираются в накладные расходы планировщика — позже это приведёт к событийным циклам (epoll/Nginx) и горутинам.'
      },
      hw: {
        title: 'Контроллер устройства (DMA + аппаратное прерывание IRQ)',
        speed: 'Микросекунды (NVMe) — миллисекунды (HDD)',
        role: 'Диск копирует прочитанные блоки напрямую в оперативную память (DMA), не отвлекая CPU, а по завершении посылает электрический сигнал прерывания (IRQ).',
        history: 'Механизм DMA и прерываний избавил процессор от бесконечного опроса «готово ли устройство?» в цикле.',
        consequence: 'Сетевые карты на 100 Гбит/с генерируют миллионы прерываний в секунду, из-за чего в современном Linux их обрабатывают пакетами (NAPI) или вообще обходят ядро (DPDK).'
      },
      mmu: {
        title: 'MMU (Memory Management Unit)',
        speed: 'Аппаратный перевод на каждом обращении',
        role: 'Переводит виртуальные адреса в физические и на каждом чтении/записи проверяет биты прав (User/Supervisor, Read/Write, No-Execute).',
        history: 'Без аппаратного MMU изоляция процессов в памяти была бы слишком медленной для практического использования.',
        consequence: 'Позволил реализовать Copy-on-Write при fork(), memory-mapped файлы (mmap) и защиту от исполнения данных в стеке (NX-бит).'
      }
    };

    const ringInspector = rootEl.querySelector('#ringInspector');
    const ringSvgNodes = rootEl.querySelectorAll('#ringDiagramWidget .svg-node');
    function renderRing(key) {
      const info = ringNodes[key];
      if (!info || !ringInspector) return;
      ringSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      ringInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.speed}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Зачем это ввели</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Последствия сегодня</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    ringSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderRing(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderRing(node.dataset.node);
        }
      });
    });
    renderRing('app');

    /* 3. MMU / TLB / Page Fault Stepper */
    const mmuWidget = rootEl.querySelector('#mmuStepperWidget');
    if (mmuWidget) {
      const scenarios = {
        tlb_hit: {
          vaddr: '0x0040_12A8',
          vpn: '0x00401',
          offset: '0x2A8',
          paddr: '0x07F3_22A8',
          totalCycles: '~4 такта (~1.2 нс)',
          steps: [
            {
              box: '1. CPU → Адрес',
              sub: 'VPN 0x00401 | +0x2A8',
              text: 'Программа читает переменную по виртуальному адресу 0x0040_12A8. MMU делит его на номер страницы (VPN = 0x00401) и смещение внутри 4 КБ страницы (Offset = 0x2A8).'
            },
            {
              box: '2. Поиск в TLB',
              sub: 'HIT! → PFN 0x07F32',
              text: 'MMU за 1 такт проверяет кэш TLB. Запись найдена: страница 0x00401 отображена на физический кадр 0x07F32, права User + Read разрешены.'
            },
            {
              box: '3. Сборка адреса',
              sub: '0x07F32 + 0x2A8',
              text: 'К найденному физическому кадру 0x07F32 приклеивается исходное смещение 0x2A8 — получается физический адрес 0x07F3_22A8.'
            },
            {
              box: '4. Чтение из L1/RAM',
              sub: 'Успех за ~1.2 нс',
              text: 'Данные мгновенно берутся из кэша L1d по физическому адресу. В 99% обычных обращений в память перевод обходится практически бесплатно благодаря TLB.'
            }
          ]
        },
        pt_walk: {
          vaddr: '0x0092_4010',
          vpn: '0x00924',
          offset: '0x010',
          paddr: '0x12A0_B010',
          totalCycles: '~140 тактов (~45 нс)',
          steps: [
            {
              box: '1. CPU → Адрес',
              sub: 'VPN 0x00924 | +0x010',
              text: 'Процесс впервые за долгое время обращается к странице 0x00924 (например, прыгнул по большому индексу в базе данных).'
            },
            {
              box: '2. Поиск в TLB',
              sub: 'MISS (нет в кэше)',
              text: 'В TLB этой записи нет (вытеснена другими страницами). Аппаратный Page Walker вынужден идти в оперативную память за таблицей страниц процесса.'
            },
            {
              box: '3. Page Table Walk',
              sub: '4 уровня дерева в RAM',
              text: 'На 64-битном x86-64 MMU проходит 4 уровня таблиц страниц (PML4 → PDPT → PD → PT), находит запись PFN = 0x12A0B и сохраняет перевод в TLB на будущее.'
            },
            {
              box: '4. Чтение данных',
              sub: 'Потеряно ~45 нс',
              text: 'Только после обхода таблицы процессор читает нужные байты по адресу 0x12A0_B010. Если у сервиса огромная куча и постоянные TLB-промахи, включают Huge Pages (2 МБ).'
            }
          ]
        },
        page_fault: {
          vaddr: '0x7F00_8100',
          vpn: '0x7F008',
          offset: '0x100',
          paddr: 'Выделен новый кадр',
          totalCycles: '~5 000 000 тактов (~1.5 мс)',
          steps: [
            {
              box: '1. CPU → Адрес',
              sub: 'VPN 0x7F008 | +0x100',
              text: 'Процесс читает страницу из файла, открытого через mmap(), или из памяти, ранее выгруженной в swap.'
            },
            {
              box: '2. TLB и Page Table',
              sub: 'Present = 0 (нет в RAM)',
              text: 'В TLB пусто, а в таблице страниц стоит флаг Present = 0: физического кадра в RAM сейчас нет. MMU поднимает аппаратное прерывание Page Fault.'
            },
            {
              box: '3. Ядро ОС (Ring 0)',
              sub: 'Чтение 4 КБ с диска',
              text: 'Обработчик ядра усыпляет процесс, заказывает чтение 4 КБ с SSD/HDD, выделяет свободный физический кадр в RAM и прописывает его в Page Table (Present = 1).'
            },
            {
              box: '4. Повтор инструкции',
              sub: 'Прозрачно для кода',
              text: 'Ядро возвращает управление процессу на ту же самую инструкцию! Теперь перевод срабатывает. Программа даже не узнала, что только что ждала диск миллисекунду.'
            }
          ]
        },
        segfault: {
          vaddr: '0xFFFF_8800_0040',
          vpn: 'Kernel Space!',
          offset: '0x040',
          paddr: 'ЗАБЛОКИРОВАНО',
          totalCycles: 'Процесс убит (SIGSEGV)',
          steps: [
            {
              box: '1. CPU → Адрес',
              sub: 'Попытка чтения ядра',
              text: 'Ошибочный (или вредоносный) код в Ring 3 пытается прочитать адрес из области памяти ядра ОС или по нулевому указателю NULL (0x0).'
            },
            {
              box: '2. Проверка в MMU',
              sub: 'Бит User = 0 (запрет!)',
              text: 'MMU проверяет флаги страницы в TLB/Page Table: текущий режим процессора — Ring 3, но у страницы запрещён доступ из User Space (или страница вообще не выделена).'
            },
            {
              box: '3. Исключение в ядро',
              sub: 'Access Violation',
              text: 'Аппаратура мгновенно обрывает инструкцию и передаёт управление обработчику исключений в Ring 0. Данные чужой памяти даже не попадают в регистры.'
            },
            {
              box: '4. Сигнал SIGSEGV',
              sub: 'Изоляция спасла ОС',
              text: 'Ядро принудительно завершает нарушителя с ошибкой Segmentation Fault (и при желании пишет core dump). Остальные процессы и сама ОС не пострадали.'
            }
          ]
        }
      };

      const scenBtns = mmuWidget.querySelectorAll('.tab-btn');
      const stepBadge = mmuWidget.querySelector('#mmuStepBadge');
      const flowVisual = mmuWidget.querySelector('#mmuFlowVisual');
      const mmuMetrics = mmuWidget.querySelector('#mmuMetrics');
      const mmuExplain = mmuWidget.querySelector('#mmuExplain');
      const prevBtn = mmuWidget.querySelector('#mmuPrevBtn');
      const nextBtn = mmuWidget.querySelector('#mmuNextBtn');
      const resetBtn = mmuWidget.querySelector('#mmuResetBtn');

      let currentScen = 'tlb_hit';
      let currentStep = 0;

      function renderMmu() {
        const s = scenarios[currentScen];
        const stepObj = s.steps[currentStep];
        stepBadge.textContent = `Шаг ${currentStep + 1} / ${s.steps.length}`;

        flowVisual.innerHTML = s.steps
          .map((st, idx) => {
            const isActive = idx === currentStep;
            const isDone = idx < currentStep;
            const border = isActive
              ? 'var(--accent)'
              : isDone
              ? 'var(--emerald)'
              : 'var(--border)';
            const bg = isActive
              ? 'var(--accent-soft)'
              : isDone
              ? 'var(--emerald-soft)'
              : 'var(--bg)';
            return `
              <div style="padding: 11px 10px; border-radius: 8px; border: 1.5px solid ${border}; background: ${bg}; transition: all 0.15s;">
                <div style="font-weight: 700; font-size: 12.5px; color: var(--text);">${st.box}</div>
                <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-secondary); margin-top: 4px;">${st.sub}</div>
              </div>
            `;
          })
          .join('');

        mmuMetrics.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Виртуальный адрес</div>
            <div class="metric-value" style="font-size: 15px;">${s.vaddr}</div>
            <div class="metric-hint">VPN: ${s.vpn} · Off: ${s.offset}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Физический результат</div>
            <div class="metric-value" style="font-size: 15px;">${currentStep >= 2 ? s.paddr : 'вычисляется...'}</div>
            <div class="metric-hint">страница 4 КБ</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Итоговая цена пути</div>
            <div class="metric-value" style="font-size: 15px;">${s.totalCycles}</div>
            <div class="metric-hint">с учётом MMU / ОС</div>
          </div>
        `;

        mmuExplain.innerHTML = `<strong>${stepObj.box}:</strong> ${stepObj.text}`;
        prevBtn.disabled = currentStep === 0;
        nextBtn.disabled = currentStep === s.steps.length - 1;
      }

      scenBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentScen = btn.dataset.scen;
          currentStep = 0;
          scenBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderMmu();
        });
      });
      prevBtn.addEventListener('click', () => {
        if (currentStep > 0) {
          currentStep -= 1;
          renderMmu();
        }
      });
      nextBtn.addEventListener('click', () => {
        if (currentStep < scenarios[currentScen].steps.length - 1) {
          currentStep += 1;
          renderMmu();
        }
      });
      resetBtn.addEventListener('click', () => {
        currentStep = 0;
        renderMmu();
      });
      renderMmu();
    }

    /* 4. Quiz (answers distributed: [1, 3, 0, 2, 3, 0]) */
    const quizData = [
      {
        q: '1. Какую экономическую проблему 1950-х решили пакетные мониторы, а затем системы разделения времени (Time-Sharing)?',
        options: [
          'Нехватку шрифтов для вывода графики на монитор',
          'Простой компьютеров стоимостью миллионы долларов, пока программисты вручную заряжали карты или программы ждали медленный ввод-вывод',
          'Отсутствие шифрования при передаче почты между континентами',
          'Перегрев многоядерных процессоров выше 4 ГГц'
        ],
        answer: 1,
        explanation: 'Машинное время стоило баснословно дорого. Пакетная обработка убрала паузы между запусками, а time-sharing (CTSS) позволило десяткам людей работать интерактивно, заполняя паузы ввода-вывода чужими задачами.'
      },
      {
        q: '2. Что произойдёт в планировщике Time-Sharing, если сделать квант времени (time slice) слишком коротким — например, 50 микросекунд?',
        options: [
          'Программы ускорятся вдвое за счёт большего параллелизма',
          'Виртуальная память перестанет требовать таблицу страниц',
          'Диск начнёт работать со скоростью кэша L1',
          'Значительная доля времени CPU уйдёт впустую на переключения контекста и постоянный прогрев остывшего кэша L1/TLB'
        ],
        answer: 3,
        explanation: 'Каждое переключение процесса имеет фиксированную цену (сохранение регистров, переключение таблицы страниц, остывшие кэши). Слишком мелкий квант превращает работу CPU в холостое перетасовывание задач.'
      },
      {
        q: '3. Зачем процессоры аппаратно разделяют выполнение на User Space (Ring 3) и Kernel Space (Ring 0)?',
        options: [
          'Чтобы обычные программы не могли напрямую трогать железо и чужую память, а обращались к ресурсам только через контролируемый шлюз системных вызовов',
          'Чтобы запускать на одном компьютере одновременно Windows и Linux без виртуализации',
          'Чтобы удвоить объём оперативной памяти на материнской плате',
          'Чтобы компиляторы могли обходиться без ассемблера'
        ],
        answer: 0,
        explanation: 'Программные проверки каждой инструкции были бы слишком медленными. Аппаратные кольца защиты гарантируют, что баг в одном приложении уронит только его, а не всю ОС.'
      },
      {
        q: '4. Как две запущенные программы могут одновременно хранить свои данные по одному и тому же адресу 0x4000 и не затирать друг друга?',
        options: [
          'Компилятор автоматически сдвигает адреса второй программы при каждом запуске',
          'Процессор по очереди выключает оперативную память первой программы',
          'MMU и отдельные таблицы страниц каждого процесса переводят одинаковый виртуальный адрес 0x4000 в разные физические кадры RAM',
          'Одна из программ на самом деле всегда работает прямо на жёстком диске'
        ],
        answer: 2,
        explanation: 'Виртуальная память даёт каждому процессу иллюзию личного линейного адресного пространства. Реальным размещением страниц в физической RAM управляет ядро через MMU.'
      },
      {
        q: '5. Какую проблему решает буфер TLB (Translation Lookaside Buffer) внутри процессора?',
        options: [
          'Хранит список пользователей, имеющих право входа в систему',
          'Сжимает файлы перед записью на жёсткий диск',
          'Предотвращает гонки потоков при работе с общими мьютексами',
          'Кэширует недавние переводы «виртуальная страница → физический кадр», чтобы не ходить каждый раз в медленную RAM за таблицей страниц'
        ],
        answer: 3,
        explanation: 'Без TLB каждое чтение памяти превращалось бы в 4–5 чтений из RAM из-за обхода многоуровневой таблицы страниц. TLB сводит большинство переводов к 1 такту.'
      },
      {
        q: '6. Всегда ли Page Fault — фатальная ошибка, убивающая программу?',
        options: [
          'Нет: чаще всего это штатный механизм подгрузки страницы (lazy loading, mmap, swap) — ядро загружает 4 КБ в RAM и прозрачно повторяет инструкцию',
          'Да, любой Page Fault немедленно вызывает Segmentation Fault (SIGSEGV)',
          'Нет, Page Fault возникает только при физическом отказе планки оперативной памяти',
          'Да, после Page Fault операционная система обязана перезагрузить компьютер'
        ],
        answer: 0,
        explanation: 'Обычный Page Fault (minor или major) — рабочая лошадка виртуальной памяти: благодаря ему программы запускаются мгновенно, не читая весь гигабайтный файл сразу. Убивает процесс только нарушение прав доступа или невыделенный адрес.'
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
