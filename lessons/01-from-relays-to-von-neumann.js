window.ITH_LESSONS['01-from-relays-to-von-neumann'] = {
  lead: 'Почти каждое ограничение современных серверов — кэши, вирусы, виртуальная память и даже архитектура GPU — выросло из решений, принятых между 1936 и 1965 годами.',
  html: `
    <section class="lesson-section">
      <h2 id="why-binary">Зачем компьютеры считают в двоичном коде, а не в десятичном</h2>
      <p>Первые вычислительные машины пытались копировать человеческий счёт. В механических арифмометрах стояли зубчатые колёса с десятью положениями, а в знаменитом электронном компьютере <strong>ENIAC (1945)</strong> для хранения одной десятичной цифры использовали кольцо из десяти вакуумных ламп. Чтобы хранить число из десяти цифр, требовалось сто ламп.</p>
      <p>В физическом мире десять устойчивых уровней напряжения — плохая идея. Напряжение в сети плавает, нагретая лампа меняет сопротивление, сигнал на длинном проводе затухает. Различить 3,4 вольта и 4,1 вольта на тысячах элементов одновременно почти невозможно: машина начинает ошибаться.</p>
      <p>В 1937 году 21-летний магистрант MIT <strong>Клод Шеннон</strong> написал диссертацию, которая связала абстрактную булеву алгебру XIX века с электрическими переключателями. Если оставить всего два состояния — «ток есть» (1) и «тока нет» (0) — схема становится на порядок устойчивее к помехам, а любую логическую операцию (И, ИЛИ, НЕ) и любое сложение можно собрать из однотипных реле или ламп.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Урок инженерии из 1937 года</div>
        <p>Двоичная система победила не из-за математической красоты, а из-за физики шума. Максимальный запас по напряжению между «0» и «1» позволил потом уменьшить переключатели в миллиарды раз без потери надёжности.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="eniac-wall">Стена ENIAC: почему программирование занимало недели</h2>
      <p>В 1945 году ENIAC весил 27 тонн, занимал комнату площадью 167 м², потреблял 150 кВт энергии и содержал около 18 000 вакуумных ламп. Свою главную задачу (расчёт баллистических таблиц) он выполнял за секунды вместо недель ручного счёта. При этом у машины были две тяжёлые болезни:</p>
      <ul>
        <li><strong>Хрупкое железо.</strong> Вакуумные лампы работали как лампочки накаливания: грелись, притягивали насекомых и перегорали в среднем по нескольку штук в день. Инженеры тратили часы на поиск сгоревшей лампы среди восемнадцати тысяч.</li>
        <li><strong>Жёстко зашитая логика.</strong> Чтобы переключить ENIAC с расчёта траектории на другую формулу, команда программисток (среди них Джин Бартик, Бетти Холбертон и Кэтлин Макналти) расписывала схему на бумаге, а затем сутками вручную перетыкала сотни коммутационных кабелей и крутила тысячи поворотных переключателей.</li>
      </ul>
      <p>Выходила абсурдная экономика: машина считала за минуты, а перенастраивалась неделями. Стало понятно, что программа должна перестать быть «формой проводов» и превратиться в данные, которые можно быстро загрузить с ленты или перфокарт.</p>

      <div class="widget-card" id="eraCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Как менялся способ задать программу</div>
            <div class="widget-subtitle">Переключите три поколения, чтобы увидеть, какую боль снимало каждое</div>
          </div>
          <span class="badge badge-accent">1945 → 1950 → сегодня</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="eniac">ENIAC (1945)</button>
            <button type="button" class="tab-btn" data-tab="edvac">EDVAC / фон Нейман (1945–1949)</button>
            <button type="button" class="tab-btn" data-tab="modern">Современный CPU</button>
          </div>

          <div class="tab-panel active" data-panel="eniac">
            <p><strong>Как запускали задачу:</strong> вручную соединяли функциональные блоки кабелями, словно на телефонной станции, и выставляли переключатели.</p>
            <p><strong>Главный тупик:</strong> перенастройка занимала от нескольких дней до трёх недель. Программу нельзя было скопировать, передать по почте или заставить одну программу сгенерировать другую (о компиляторах речи ещё не шло).</p>
          </div>

          <div class="tab-panel" data-panel="edvac">
            <p><strong>Как запускали задачу:</strong> команды закодировали числами и положили в ту же оперативную память, где лежат данные. Процессор по очереди читает число-команду из памяти, расшифровывает его и выполняет.</p>
            <p><strong>Что это открыло:</strong> сменить задачу стало вопросом минут (загрузил новую ленту — и машина считает другое). Появились циклы, условные переходы, а затем ассемблеры, компиляторы и операционные системы.</p>
          </div>

          <div class="tab-panel" data-panel="modern">
            <p><strong>Что осталось от 1945 года:</strong> базовая модель та же (программа лежит в RAM рядом с данными). Поэтому, например, ошибка выхода за границы массива на C способна перезаписать адрес возврата в стеке и заставить CPU исполнить чужие данные как код.</p>
            <p><strong>Что пришлось достроить сверху:</strong> три уровня кэшей, раздельный L1 для инструкций и данных (элемент гарвардской архитектуры внутри чипа), бит запрета исполнения NX/DEP и предсказание переходов.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="von-neumann">Архитектура фон Неймана и её врождённое проклятие</h2>
      <p>Ещё в 1936 году <strong>Алан Тьюринг</strong> математически доказал существование «универсальной машины», способной исполнить любой алгоритм, если его описание подать ей на ту же ленту, что и входные данные. В 1945 году <strong>Джон фон Нейман</strong> (опираясь на инженерные наработки Преспера Эккерта и Джона Мокли по проекту EDVAC) описал практическую схему такой машины.</p>
      <p>Вся схема свелась к четырём блокам: память (единая для кода и данных), устройство управления со счётчиком команд, арифметико-логическое устройство (АЛУ) и ввод-вывод. Нажмите на любой узел ниже, чтобы увидеть его роль и проблему, которая выросла из этой схемы спустя десятилетия.</p>

      <div class="widget-card" id="vnDiagramWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Архитектура фон Неймана: путь одной инструкции</div>
            <div class="widget-subtitle">Кликните по узлу схемы, чтобы разобрать механику и цену решения</div>
          </div>
          <span class="badge badge-cobalt">Fetch → Decode → Execute</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 230" role="img" aria-label="Схема архитектуры фон Неймана и системной шины">
              <defs>
                <marker id="vnArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <!-- CPU Container -->
              <rect x="20" y="18" width="380" height="194" rx="14" fill="none" stroke="var(--border-strong)" stroke-dasharray="5 4" />
              <text x="36" y="40" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">ПРОЦЕССОР (CPU)</text>

              <!-- Arrows -->
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="178" y1="90" x2="222" y2="90" marker-end="url(#vnArrow)" />
                <line class="svg-arrow" x1="295" y1="126" x2="295" y2="146" marker-end="url(#vnArrow)" />
                <line class="svg-arrow" x1="400" y1="115" x2="454" y2="115" marker-end="url(#vnArrow)" />
                <line class="svg-arrow" x1="566" y1="115" x2="612" y2="115" marker-end="url(#vnArrow)" />
              </g>

              <g class="svg-node active" data-node="cu" tabindex="0">
                <rect x="38" y="58" width="140" height="64" rx="10" />
                <text class="node-label" x="108" y="86" text-anchor="middle">Control Unit</text>
                <text class="node-sub" x="108" y="104" text-anchor="middle">PC + Decode</text>
              </g>

              <g class="svg-node" data-node="regs" tabindex="0">
                <rect x="224" y="58" width="142" height="64" rx="10" />
                <text class="node-label" x="295" y="86" text-anchor="middle">Регистры</text>
                <text class="node-sub" x="295" y="104" text-anchor="middle">~0.3 нс (1 такт)</text>
              </g>

              <g class="svg-node" data-node="alu" tabindex="0">
                <rect x="224" y="148" width="142" height="48" rx="10" />
                <text class="node-label" x="295" y="177" text-anchor="middle">АЛУ (Счёт)</text>
              </g>

              <g class="svg-node" data-node="bus" tabindex="0">
                <rect x="456" y="76" width="110" height="78" rx="10" />
                <text class="node-label" x="511" y="108" text-anchor="middle">Шина памяти</text>
                <text class="node-sub" x="511" y="128" text-anchor="middle">Узкое горлышко</text>
              </g>

              <g class="svg-node" data-node="ram" tabindex="0">
                <rect x="614" y="52" width="146" height="126" rx="10" />
                <text class="node-label" x="687" y="98" text-anchor="middle">Единая RAM</text>
                <text class="node-sub" x="687" y="118" text-anchor="middle">Код + Данные</text>
                <text class="node-sub" x="687" y="138" text-anchor="middle">~80–100 нс</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="vnInspector"></div>
        </div>
      </div>

      <h3>Побочный эффект: «бутылочное горлышко фон Неймана»</h3>
      <p>В 1977 году создатель Fortran Джон Бэкус в своей лекции премии Тьюринга дал этой проблеме имя, которым пользуются до сих пор: <strong>von Neumann bottleneck</strong>. Поскольку процессор и память соединены одной сравнительно узкой шиной, и по ней идут одновременно и команды, и данные, вычислительное ядро большую часть жизни простаивает в ожидании очередного байта из RAM.</p>
      <p>В 1950-х это ещё не мешало: память и процессор работали примерно на одной скорости. Катастрофа развернулась позже, когда полупроводники разогнали процессоры в миллионы раз, а память осталась в десятки раз медленнее. Именно эта проблема в следующем уроке заставит индустрию изобрести кэши L1/L2/L3 — а ещё через сорок лет повторится один в один на видеокартах при генерации токенов LLM.</p>
    </section>

    <section class="lesson-section">
      <h2 id="transistor-moore">Транзистор, кремний и экономика закона Мура</h2>
      <p>Даже с гениальной архитектурой фон Неймана компьютер на вакуумных лампах никогда бы не поместился на столе: 100 000 ламп сжигали бы мегаватт энергии и требовали электростанцию под окном. Индустрии нужен был переключатель без нити накаливания, без хрупкого стекла и размером меньше миллиметра.</p>
      <p>В декабре 1947 года физики Bell Labs (Бардин, Браттейн и Шокли) собрали первый <strong>транзистор</strong> — твердотельный переключатель, который менял проводимость полупроводника без движущихся частей и нагрева. Появилась новая беда, которую назвали <em>«тиранией чисел»</em>: инженеры уже могли нарисовать схемы из сотен тысяч транзисторов, но спаивать их руками из отдельных деталей было невозможно — пайка ломалась и стоила целое состояние.</p>
      <p>Выход в 1958–1959 годах нашли Джек Килби (Texas Instruments) и Роберт Нойс (Fairchild Semiconductor). Нойс предложил <strong>планарную интегральную схему</strong>: вместо того чтобы паять детали проводами, все транзисторы и дорожки сразу «печатают» светом (фотолитографией) на одной плоской пластине кремния. С этого момента стоимость компьютера перестала расти пропорционально числу элементов: напечатать миллион транзисторов на чипе стало стоить почти столько же, сколько напечатать тысячу.</p>

      <div class="widget-card" id="mooreWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Машина времени: закон Мура и рождение разрыва CPU / RAM</div>
            <div class="widget-subtitle">Двигайте год от Intel 4004 (1971) до современных чипов — следите за ценой промаха в память</div>
          </div>
          <span class="badge badge-accent" id="mooreYearBadge">1971</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="mooreYear">Выберите год</label>
                <span class="calc-field-val" id="mooreYearLabel">1971 · Intel 4004</span>
              </div>
              <input type="range" id="mooreYear" min="0" max="6" step="1" value="0" />
            </div>
          </div>
          <div class="calc-metrics" id="mooreMetrics"></div>
          <div class="calc-verdict" id="mooreStory"></div>
        </div>
      </div>

      <p>В 1965 году сооснователь Intel Гордон Мур заметил, что число транзисторов на кристалле удваивается примерно каждые полтора–два года при той же цене. Это не закон физики, а самосбывающийся план полупроводниковой индустрии. На протяжении сорока лет он подарил программистам «бесплатный обед»: можно было писать менее оптимальный код на более высокоуровневых языках (от C к Java, Python и JavaScript), зная, что через два года новый процессор всё равно ускорит программу вдвое.</p>
      <p>Примерно в 2005 году «бесплатный обед» с ростом тактовой частоты закончился из-за тепловыделения (конец масштабирования Деннарда). Чтобы продолжать расти, индустрия свернула в сторону многоядерных CPU, распределённых кластеров и специализированных ускорителей (GPU/TPU). Именно отсюда выросли Go с горутинами, Rust с защитой от гонок данных и вся современная облачная архитектура.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, насколько прочно уложилась логика первого этапа. Здесь важно помнить не даты, а то, какая проблема породила каждое решение.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 1</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>К концу 1960-х компьютеры стали компактными, надёжными и программируемыми через память. И сразу же упёрлись в две новые стены:</p>
      <ol>
        <li><strong>Стена памяти (Урок 2):</strong> транзисторы ускорили процессор в сотни раз быстрее, чем оперативную память. Пришлось изобретать многоуровневые кэши и конвейеры.</li>
        <li><strong>Простой дорогого железа (Урок 3):</strong> машина всё ещё стоила миллионы, но простаивала, пока программисты по очереди загружали ленты. Пришлось изобретать операционную систему, процессы и виртуальную память.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте панель заметок (<kbd>N</kbd>) и попробуйте своими словами ответить на один вопрос из реального собеседования: <em>почему в 2026 году код, который последовательно читает массив из 10 млн чисел в памяти, может работать в 10–20 раз быстрее, чем обход связного списка того же размера, хотя число операций O(N) одинаковое?</em> В следующем уроке сверим ваш ответ с физикой cache lines.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Charles Petzold — «Code: The Hidden Language of Computer Hardware and Software»</strong> — лучшая книга, которая без сложной математики проводит путь от телеграфного реле до процессора и памяти.</li>
        <li><strong>Claude Shannon — «A Symbolic Analysis of Relay and Switching Circuits» (1938)</strong> — магистерская диссертация, заложившая проектирование цифровых схем.</li>
        <li><strong>John von Neumann — «First Draft of a Report on the EDVAC» (1945)</strong> — документ, с которого началась архитектура современных компьютеров.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Era Compare Tabs */
    const tabsWidget = rootEl.querySelector('#eraCompareWidget');
    if (tabsWidget) {
      const buttons = tabsWidget.querySelectorAll('.tab-btn');
      const panels = tabsWidget.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 2. Von Neumann SVG Node Inspector */
    const vnNodes = {
      cu: {
        title: 'Устройство управления (Control Unit + Program Counter)',
        speed: 'Задаёт ритм: Fetch → Decode → Execute',
        role: 'Хранит адрес следующей инструкции (Program Counter), запрашивает её из памяти, расшифровывает код операции и подаёт управляющие сигналы на АЛУ и регистры.',
        history: 'Именно наличие счётчика команд, который можно перезаписать инструкцией условного перехода (JUMP), превратило калькулятор в программируемую машину с циклами и ветвлениями.',
        consequence: 'Когда инструкции стали длиннее и сложнее, ждать завершения одной команды до начала следующей оказалось слишком медленно — так позже появились конвейеры (pipelining) и предсказание переходов.'
      },
      regs: {
        title: 'Регистры процессора',
        speed: 'Задержка: ~0.3 нс (1 такт CPU)',
        role: 'Крошечная сверхбыстрая память прямо внутри ядра (десятки ячеек по 64 бита), в которой лежат операнды прямо в момент вычисления.',
        history: 'Физически регистры сделаны на тех же быстрых транзисторах, что и само АЛУ, поэтому работают на полной частоте процессора без задержек на провода.',
        consequence: 'Из-за высокой цены и площади кристалла регистров очень мало. Задача любого оптимизирующего компилятора (GCC, LLVM) — как можно дольше удерживать горячие переменные в регистрах, не сбрасывая их в RAM.'
      },
      alu: {
        title: 'Арифметико-логическое устройство (АЛУ)',
        speed: 'Миллиарды операций в секунду',
        role: 'Складывает, умножает, сдвигает биты и сравнивает значения из регистров. Именно здесь работают логические вентили И/ИЛИ/НЕ из работы Шеннона.',
        history: 'В 1945 году на вакуумных лампах сложение занимало ~200 микросекунд. Сегодня одно ядро делает миллиарды сложений в секунду, а современные векторные блоки (AVX/NEON) и GPU считают десятки чисел за один такт.',
        consequence: 'АЛУ давно перестало быть главным тормозом большинства программ — почти всегда оно ждёт, пока данные доедут по шине из памяти, диска или сети.'
      },
      bus: {
        title: 'Системная шина — бутылочное горлышко фон Неймана',
        speed: 'Пропускная способность ограничена физикой контактов и проводов',
        role: 'Соединяет процессор с оперативной памятью. По ней передаются адреса, инструкции программы и сами данные.',
        history: 'В оригинальной схеме фон Неймана шина одна на код и на данные: процессор не может в один и тот же такт прочитать и следующую инструкцию, и число для сложения.',
        consequence: 'Разрыв между скоростью процессора и шиной памяти стал главной инженерной проблемой следующих 60 лет. Ради её обхода придумали кэши L1/L2/L3 (разделив L1 на код и данные), а в эпоху LLM столкнулись с той же стеной на HBM-памяти GPU.'
      },
      ram: {
        title: 'Единая оперативная память (RAM)',
        speed: 'Задержка: ~80–100 нс (в ~250–300 раз медленнее регистра)',
        role: 'Линейный массив байтов, где рядом лежат и скомпилированные инструкции программы, и рабочие структуры данных.',
        history: 'В первых машинах память делали на ртутных линиях задержки и ферритовых кольцах (отсюда до сих пор слово «core dump» — дамп магнитных сердечников). Затем её заменила полупроводниковая DRAM.',
        consequence: 'Хранение кода как данных сделало возможными компиляторы и ОС, но открыло класс атак (buffer overflow / инъекция шеллкода), против которых пришлось вводить аппаратную защиту страниц памяти (NX-бит, ASLR).'
      }
    };

    const vnInspector = rootEl.querySelector('#vnInspector');
    const svgNodes = rootEl.querySelectorAll('#vnDiagramWidget .svg-node');
    function renderVn(key) {
      const info = vnNodes[key];
      if (!info || !vnInspector) return;
      svgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      vnInspector.innerHTML = `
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
            <div class="inspector-cell-label" style="color: var(--emerald);">К чему это привело позже</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    svgNodes.forEach((node) => {
      node.addEventListener('click', () => renderVn(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderVn(node.dataset.node);
        }
      });
    });
    renderVn('cu');

    /* 3. Moore's Law & CPU-RAM Gap Time Machine */
    const mooreEras = [
      {
        year: 1971,
        chip: 'Intel 4004',
        transistors: '2 300',
        clock: '0.74 МГц',
        ramWaitCycles: '1–2 такта',
        ramCostPerMB: '~$700 000',
        story: 'Первый коммерческий микропроцессор на одном кристалле. Память работает примерно в том же ритме, что и CPU — кэши процессору пока не нужны, а программисты экономят каждый байт.'
      },
      {
        year: 1982,
        chip: 'Intel 80286',
        transistors: '134 000',
        clock: '6–12 МГц',
        ramWaitCycles: '2–4 такта',
        ramCostPerMB: '~$3 000',
        story: 'Эпоха первых IBM PC. Появляется защищённый режим памяти, чтобы программы перестали затирать друг друга. Частоты уже начинают обгонять DRAM.'
      },
      {
        year: 1993,
        chip: 'Intel Pentium',
        transistors: '3.1 млн',
        clock: '60 МГц',
        ramWaitCycles: '~10 тактов',
        ramCostPerMB: '~$40',
        story: 'Внутри самого процессора уже обязательно стоит встроенный кэш L1 (8 КБ под код и 8 КБ под данные — гарвардская схема внутри архитектуры фон Неймана), а рядом на материнской плате — L2.'
      },
      {
        year: 2000,
        chip: 'Pentium 4 / Athlon',
        transistors: '42 млн',
        clock: '1.5 ГГц',
        ramWaitCycles: '~100 тактов',
        ramCostPerMB: '~$1.50',
        story: 'Разрыв CPU и RAM стал огромным: одно обращение к оперативной памяти стоит сто потерянных тактов. Без агрессивного кэширования и предсказания ветвлений процессор простаивает.'
      },
      {
        year: 2006,
        chip: 'Core 2 Duo / Opteron',
        transistors: '291 млн',
        clock: '2.6 ГГц (потолок)',
        ramWaitCycles: '~200 тактов',
        ramCostPerMB: '~$0.10',
        story: 'Закончилось масштабирование Деннарда: поднимать частоту до 10 ГГц нельзя — чип расплавится. Индустрия переходит к многоядерности, а «бесплатное ускорение однопоточного кода» уходит в прошлое.'
      },
      {
        year: 2018,
        chip: 'AMD EPYC / Xeon',
        transistors: '19 млрд',
        clock: '3.5 ГГц × 32–64 ядра',
        ramWaitCycles: '~250–300 тактов',
        ramCostPerMB: '~$0.008',
        story: 'Облачная эпоха. Чтобы скрыть задержку в 300 тактов, CPU исполняет команды спекулятивно наперёд — и в 2018 году эта оптимизация неожиданно оборачивается аппаратными уязвимостями Spectre и Meltdown.'
      },
      {
        year: 2025,
        chip: 'Apple M4 / NVIDIA Blackwell',
        transistors: '100–208 млрд',
        clock: '4+ ГГц / тысячи ядер GPU',
        ramWaitCycles: '~300+ тактов (и HBM wall)',
        ramCostPerMB: '~$0.003',
        story: 'Транзисторы упираются в атомарный масштаб (~2 нм). Архитекторы объединяют чиплеты, ставят сверхширокую память HBM вплотную к кристаллу и проектируют отдельные ускорители под матрицы ИИ.'
      }
    ];

    const yearInput = rootEl.querySelector('#mooreYear');
    const yearBadge = rootEl.querySelector('#mooreYearBadge');
    const yearLabel = rootEl.querySelector('#mooreYearLabel');
    const mooreMetrics = rootEl.querySelector('#mooreMetrics');
    const mooreStory = rootEl.querySelector('#mooreStory');

    function renderMoore(idx) {
      const e = mooreEras[idx];
      if (!e || !mooreMetrics) return;
      yearBadge.textContent = String(e.year);
      yearLabel.textContent = `${e.year} · ${e.chip}`;
      mooreMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Транзисторов на чипе</div>
          <div class="metric-value">${e.transistors}</div>
          <div class="metric-hint">${e.clock}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Цена промаха в RAM</div>
          <div class="metric-value">${e.ramWaitCycles}</div>
          <div class="metric-hint">тактов простоя CPU</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Цена 1 МБ памяти</div>
          <div class="metric-value">${e.ramCostPerMB}</div>
          <div class="metric-hint">падение в ~200 млн раз</div>
        </div>
      `;
      mooreStory.innerHTML = `<strong>Что происходило в индустрии (${e.year}):</strong> ${e.story}`;
    }

    if (yearInput) {
      yearInput.addEventListener('input', () => renderMoore(Number(yearInput.value)));
      renderMoore(0);
    }

    /* 4. Interactive Quiz (varied answers: [2, 0, 3, 1, 0, 2]) */
    const quizData = [
      {
        q: '1. Почему в электронике двоичная система (0 и 1) победила десятичную схему раннего ENIAC?',
        options: [
          'Потому что двоичные числа занимают меньше знаков при записи на бумаге',
          'Потому что Алан Тьюринг запретил десятичные машины в своей статье',
          'Потому что два крайних состояния напряжения гораздо устойчивее к физическим помехам и дрейфу элементов, чем десять уровней',
          'Потому что в 1940-х ещё не умели складывать десятичные числа на реле'
        ],
        answer: 2,
        explanation: 'Два крайних уровня напряжения дают максимальный запас помехоустойчивости. Это позволило собирать схемы из миллионов, а затем и миллиардов крошечных транзисторов.'
      },
      {
        q: '2. Какую главную практическую проблему сняла архитектура с хранимой в памяти программой (EDVAC / фон Нейман)?',
        options: [
          'Необходимость днями и неделями физически перекоммутировать кабели и переключатели для смены задачи',
          'Перегорание вакуумных ламп от перегрева',
          'Нехватку интернет-соединения между университетами',
          'Ограничение максимального числа разрядов в арифметике'
        ],
        answer: 0,
        explanation: 'Пока программа была «формой проводов», машина простаивала неделями ради нескольких минут расчёта. Хранение инструкций в RAM позволило менять программу загрузкой данных и открыло дорогу компиляторам и ОС.'
      },
      {
        q: '3. Какую врождённую уязвимость безопасности породила идея хранить код и данные в одной памяти?',
        options: [
          'Уязвимость SQL-инъекции в базах данных',
          'Потерю сетевых пакетов в протоколе UDP',
          'Перегрев видеокарт при майнинге',
          'Возможность при переполнении буфера записать вредоносные байты в область данных и заставить процессор исполнить их как код'
        ],
        answer: 3,
        explanation: 'Для классической машины фон Неймана байты кода и байты данных неразличимы. Против этого позже ввели аппаратный бит запрета исполнения страниц данных (NX/DEP) и рандомизацию памяти (ASLR).'
      },
      {
        q: '4. Что такое «бутылочное горлышко фон Неймана»?',
        options: [
          'Ограничение длины имени файла в ранних ОС',
          'Простой процессора из-за того, что код и данные идут между быстрым CPU и более медленной памятью по общей ограниченной шине',
          'Невозможность подключить два монитора к одной материнской плате',
          'Ограничение скорости механического принтера'
        ],
        answer: 1,
        explanation: 'Джон Бэкус назвал так фундаментальное ограничение общей шины CPU↔RAM. Когда процессоры обогнали DRAM в сотни раз, обход этого горлышка стал главной темой аппаратной архитектуры.'
      },
      {
        q: '5. Какую проблему решили планарные интегральные схемы Роберта Нойса (1959) после изобретения транзистора?',
        options: [
          '«Тиранию чисел» — невозможность надёжно и дёшево спаивать вручную сотни тысяч отдельных транзисторов и проводов',
          'Отсутствие графического интерфейса с мышкой',
          'Несовместимость протоколов локальных сетей',
          'Высокую задержку вращающихся жёстких дисков'
        ],
        answer: 0,
        explanation: 'Фотолитография позволила «печатать» транзисторы и соединения сразу целиком на кремниевой пластине. Это запустило экономику закона Мура.'
      },
      {
        q: '6. Почему около 2005 года производители CPU перестали бесконечно повышать тактовую частоту одного ядра (3 → 6 → 12 ГГц) и перешли к многоядерности?',
        options: [
          'Потому что программисты попросили писать многопоточный код',
          'Потому что закончились свободные транзисторы на кремниевой пластине',
          'Из-за стены тепловыделения (конца масштабирования Деннарда): плотность мощности и нагрев кристалла стали расти слишком быстро',
          'Потому что операционные системы не поддерживали частоты выше 4 ГГц'
        ],
        answer: 2,
        explanation: 'С уменьшением транзисторов напряжение перестало снижаться пропорционально, а тепловыделение упёрлось в физический потолок охлаждения. Пришлось распараллеливать вычисления на множество ядер и кластеры.'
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
