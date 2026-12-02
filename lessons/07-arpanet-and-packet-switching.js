window.ITH_LESSONS['07-arpanet-and-packet-switching'] = {
  lead: 'Когда в 1960-х инженеры впервые решили соединить компьютеры разных университетов, телефонные корпорации предложили проверенный рецепт — выделенный канал на каждый сеанс. Оказалось, что компьютер разговаривает совсем не так, как человек по телефону.',
  html: `
    <section class="lesson-section">
      <h2 id="phone-wall">Стена телефонной сети: почему коммутация каналов сломалась на данных</h2>
      <p>Телефонная сеть, выстроенная компанией AT&amp;T за сто лет, работала по принципу <strong>коммутации каналов (Circuit Switching)</strong>. Когда вы звонили из Лос-Анджелеса в Бостон, телефонные станции прокладывали для вас выделенный физический (или временной) канал от трубки до трубки. Пока разговор длился, эта полоса принадлежала только вам: даже если оба собеседника молчали, никто другой не мог ею воспользоваться.</p>
      <p>Для человеческого голоса схема подходила прекрасно: люди говорят более-менее непрерывно, а голосу критически нужна ровная задержка без скачков. Но когда в 1960-х попытались соединять так компьютеры и удалённые терминалы, вылезли две фатальные проблемы:</p>
      <ul>
        <li><strong>Бурстовый (пульсирующий) трафик:</strong> программист за терминалом набирает команду 5 секунд (крошечная струйка байтов), нажимает Enter — компьютер мгновенно выплёвывает 20 строк ответа за 100 мс, а потом человек минуту читает экран. Выделенный канал простаивал впустую <strong>85–98% времени</strong>. Платить AT&amp;T за аренду междугородних линий, пустующих почти всю смену, было разорительно.</li>
        <li><strong>Хрупкая топология:</strong> телефонная сеть строилась иерархическим деревом с центральными узлами. Если один транзитный узел или кабель на пути выходил из строя, звонок мгновенно обрывался — нужно было заново перезванивать и устанавливать канал.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Реакция монополиста AT&amp;T на новую идею</div>
        <p>Когда в 1965 году инженер Пол Бэран пришёл к руководству AT&amp;T с предложением разбить данные на независимые блоки и отправлять их по общей сети, вице-президент компании отрезал: «Сначала вы должны объяснить, как работает телефонная сеть. А ваша схема в реальности не заработает». Телефонисты были настолько уверены в коммутации каналов, что спустя несколько лет даже отказались бесплатно забрать управление выросшей сетью ARPANET.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="packet-switching">Прорыв: коммутация пакетов и статистическое мультиплексирование</h2>
      <p>Почти одновременно три исследователя по обе стороны Атлантики пришли к одной и той же радикальной идее: не резервировать линию заранее. Вместо этого любое сообщение нарезают на короткие стандартизованные конверты — <strong>пакеты</strong> (с адресом отправителя, адресом получателя и порядковым номером) — и пускают их в общую сеть. На каждом перекрёстке маршрутизатор смотрит на адрес в заголовке и пересылает пакет дальше по свободному сейчас пути (<em>store-and-forward</em>).</p>
      <p>Главный экономический фокус этого подхода называется <strong>статистическим мультиплексированием</strong>. Поскольку 50 пользователей за терминалами редко нажимают Enter в одну и ту же миллисекунду, их редкие всплески трафика укладываются в один общий канал вперемешку. Там, где телефонная схема пропускала бы 10 человек, пакетная сеть легко обслуживает 40–60. Сравните обе модели на симуляторе ниже.</p>

      <div class="widget-card" id="switchingSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор канала: Коммутация каналов vs Коммутация пакетов</div>
            <div class="widget-subtitle">Меняйте число пользователей и «бурстовость» трафика — смотрите, кто выдержит нагрузку</div>
          </div>
          <span class="badge badge-emerald" id="swBadge">Выигрыш пакетов</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="swCap">Ширина магистрали</label>
                <span class="calc-field-val" id="swCapVal">20 Мбит/с</span>
              </div>
              <input type="range" id="swCap" min="10" max="100" step="10" value="20" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="swPeak">Пиковая скорость одного юзера</label>
                <span class="calc-field-val" id="swPeakVal">2 Мбит/с</span>
              </div>
              <input type="range" id="swPeak" min="1" max="10" step="1" value="2" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="swDuty">Активность юзера (% времени передачи)</label>
                <span class="calc-field-val" id="swDutyVal">15% (бурстовый)</span>
              </div>
              <input type="range" id="swDuty" min="5" max="90" step="5" value="15" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="swUsers">Подключённых пользователей</label>
                <span class="calc-field-val" id="swUsersVal">35</span>
              </div>
              <input type="range" id="swUsers" min="5" max="80" step="5" value="35" />
            </div>
          </div>

          <div class="calc-metrics" id="swMetrics"></div>
          <div id="swBarVisual" style="margin: 14px 0;"></div>
          <div class="calc-verdict" id="swVerdict"></div>
        </div>
      </div>

      <div class="widget-card" id="pioneersWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три истока пакетной сети и неожиданное рождение Email</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы увидеть вклад каждого инженера</div>
          </div>
          <span class="badge badge-accent">1961–1971</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="baran">Пол Бэран (1964)</button>
            <button type="button" class="tab-btn" data-tab="davies">Дональд Дэвис (1965)</button>
            <button type="button" class="tab-btn" data-tab="kleinrock">Леонард Клейнрок (1961)</button>
            <button type="button" class="tab-btn" data-tab="email">Рэй Томлинсон (1971)</button>
          </div>

          <div class="tab-panel active" data-panel="baran">
            <p><strong>Задача в RAND Corporation:</strong> спроектировать военную сеть связи, способную пережить ядерный удар по половине узлов. Бэран показал, что централизованная «звезда» уязвима, а распределённая ячеистая сеть (mesh), гоняющая «блоки сообщений» по динамическим маршрутам, остаётся связной даже при массовых разрушениях.</p>
          </div>
          <div class="tab-panel" data-panel="davies">
            <p><strong>Задача в Национальной физической лаборатории Британии (NPL):</strong> не война, а экономика интерактивных компьютеров. Дэвис независимо пришёл к той же схеме, ввёл сам термин <strong>«packet»</strong> (пакет) и запустил первую работающую локальную пакетную сеть NPL в 1969 году.</p>
          </div>
          <div class="tab-panel" data-panel="kleinrock">
            <p><strong>Задача в MIT и UCLA:</strong> математическое доказательство. В диссертации 1961 года Клейнрок с помощью теории очередей доказал, что общий канал с очередью пакетов даёт в разы меньшую среднюю задержку, чем нарезка того же канала на жёсткие куски. В 1969 году именно его лаборатория в UCLA отправила первое сообщение по ARPANET.</p>
          </div>
          <div class="tab-panel" data-panel="email">
            <p><strong>Первое «убийственное приложение» (killer app):</strong> ARPANET строили ради удалённого запуска программ на дорогих суперкомпьютерах (Telnet, FTP). Но в 1971 году инженер BBN Рэй Томлинсон прикрутил к локальной почте передачу по сети и выбрал редкий знак <strong><code>@</code></strong> для разделения имени и хоста (<code>user@host</code>). Уже к 1973 году <strong>около 75% всего трафика ARPANET</strong> составляла электронная почта — люди хотели общаться друг с другом больше, чем делить машинное время.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="arpanet-imp">Первые узлы ARPANET (1969) и изобретение маршрутизатора (IMP)</h2>
      <p>Агентство передовых оборонных проектов США <strong>ARPA</strong> финансировало десятки университетских компьютеров по всей стране, и все они были разных несовместимых моделей (IBM, DEC PDP-10, SDS Sigma 7). Писать сетевой драйвер с нуля под каждую экзотическую ОС значило застрять на годы. Руководитель проекта <strong>Ларри Робертс</strong> (по идее Уэсли Кларка) принял гениальное архитектурное решение: поставить перед каждым университетским мейнфреймом одинаковый специализированный мини-компьютер-посредник — <strong>IMP (Interface Message Processor)</strong>.</p>
      <p>Контракт на IMP выиграла бостонская фирма <strong>BBN</strong>, собравшая их на базе защищённых мини-компьютеров Honeywell DDP-516. Хосту оставалось лишь отдавать сообщения своему IMP, а вся маршрутизация, разбиение на пакеты по ~1000 бит, проверка контрольных сумм и обход оборванных линий лежали на одинаковых IMP. По сути, так на свет появился первый <strong>сетевой маршрутизатор (router)</strong>.</p>
      <p>Вечером <strong>29 октября 1969 года</strong> в 22:30 студент UCLA Чарли Клайн попытался удалённо войти на компьютер Стэнфордского исследовательского института (SRI), набирая команду <code>LOGIN</code>. Он напечатал <code>L</code> — коллега в SRI по телефону подтвердил: «Вижу L!». Напечатал <code>O</code> — «Вижу O!». На букве <code>G</code> удалённая система SRI рухнула из-за переполнения буфера. Первым сообщением в истории интернета стало короткое <strong>«LO»</strong>. Через час баг поправили, и вход заработал. К декабрю 1969 года в сети работали уже 4 узла: UCLA, SRI, UCSB и Университет Юты.</p>

      <div class="widget-card" id="arpanetMapWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Карта первых 4 узлов ARPANET (декабрь 1969) и обход обрыва</div>
            <div class="widget-subtitle">Кликайте по узлам или «перережьте» кабель UCLA–SRI, чтобы увидеть динамическую маршрутизацию IMP</div>
          </div>
          <span class="badge badge-cobalt" id="arpaLinkBadge">Все линии 50 кбит/с исправны</span>
        </div>
        <div class="widget-body">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
            <button type="button" class="btn btn-sm btn-secondary" id="arpaToggleCutBtn">Перерезать линию UCLA ↔ SRI</button>
            <button type="button" class="btn btn-sm btn-primary" id="arpaSendBtn">Отправить пакет UCLA → SRI</button>
          </div>

          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 230" role="img" aria-label="Топология первых четырёх узлов ARPANET: UCLA, SRI, UCSB, Utah">
              <line id="linkUclaSri" x1="172" y1="86" x2="348" y2="62" stroke="var(--emerald)" stroke-width="3" />
              <line id="linkUclaUcsb" x1="172" y1="108" x2="348" y2="164" stroke="var(--border-strong)" stroke-width="2.5" />
              <line id="linkSriUcsb" x1="422" y1="96" x2="422" y2="140" stroke="var(--border-strong)" stroke-width="2.5" />
              <line id="linkSriUtah" x1="496" y1="68" x2="612" y2="104" stroke="var(--border-strong)" stroke-width="2.5" />

              <text id="linkUclaSriLabel" x="255" y="64" fill="var(--emerald)" font-family="var(--font-mono)" font-size="11" text-anchor="middle">50 кбит/с (прямой)</text>
              <text x="250" y="156" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" text-anchor="middle">50 кбит/с</text>
              <text x="456" y="122" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5">50 кбит/с</text>
              <text x="560" y="76" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5" text-anchor="middle">50 кбит/с</text>

              <g class="svg-node active" data-node="ucla" tabindex="0">
                <rect x="26" y="58" width="146" height="72" rx="10" />
                <text class="node-label" x="99" y="88" text-anchor="middle">UCLA (IMP #1)</text>
                <text class="node-sub" x="99" y="108" text-anchor="middle">SDS Sigma 7</text>
              </g>

              <g class="svg-node" data-node="sri" tabindex="0">
                <rect x="350" y="24" width="146" height="72" rx="10" />
                <text class="node-label" x="423" y="54" text-anchor="middle">SRI (IMP #2)</text>
                <text class="node-sub" x="423" y="74" text-anchor="middle">SDS 940 (Энгельбарт)</text>
              </g>

              <g class="svg-node" data-node="ucsb" tabindex="0">
                <rect x="350" y="142" width="146" height="72" rx="10" />
                <text class="node-label" x="423" y="172" text-anchor="middle">UCSB (IMP #3)</text>
                <text class="node-sub" x="423" y="192" text-anchor="middle">IBM 360/75</text>
              </g>

              <g class="svg-node" data-node="utah" tabindex="0">
                <rect x="614" y="76" width="146" height="72" rx="10" />
                <text class="node-label" x="687" y="106" text-anchor="middle">Utah (IMP #4)</text>
                <text class="node-sub" x="687" y="126" text-anchor="middle">DEC PDP-10</text>
              </g>
            </svg>
          </div>
          <div class="calc-verdict" id="arpaRouteVerdict" style="margin-bottom: 12px;"></div>
          <div class="diagram-inspector" id="arpaInspector"></div>
        </div>
      </div>

      <h3>Почему потеря пакетов — штатный режим, а не авария</h3>
      <p>В телефонной сети обрыв сигнала считался поломкой. В пакетной сети буфер маршрутизатора конечен: если десять отправителей одновременно пришлют всплеск пакетов в один выходной порт, очередь переполнится, и маршрутизатор <strong>просто молча выбросит лишние пакеты</strong>. Это не баг, а осознанный компромисс: простая сеть не гарантирует идеальную доставку (<em>best-effort</em>), зато остаётся дешёвой, быстрой и отказоустойчивой. А ответственность за повторную отправку потерянного пакета перенесли на конечные компьютеры.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по ARPANET и пакетам</h2>
      <p>Проверьте, почему пакетная модель вытеснила телефонную коммутацию каналов.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 7</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Уроку 8</h2>
      <p>ARPANET доказала, что пакетная коммутация работает. Но к середине 1970-х успехи породили новую стену: рядом с ARPANET выросли десятки других пакетных сетей — радиосеть <strong>PRNET</strong>, спутниковая <strong>SATNET</strong>, локальный <strong>Ethernet</strong> в Xerox PARC. У каждой был свой размер пакета, адресация и протокол, а общаться между собой они не умели. Вдобавок плоский текстовый файл <code>HOSTS.TXT</code> со списком всех компьютеров сети перестал помещаться в разумные рамки.</p>
      <p>В Уроке 8 разберём, как Винт Серф и Боб Кан склеили «сеть сетей» с помощью <strong>TCP/IP</strong>, как Ван Якобсон в 1988 году спас интернет от коллапса перегрузки и зачем придумали иерархический <strong>DNS и BGP</strong>.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте: <em>почему в современных дата-центрах и домашнем Wi-Fi видеозвонок (Zoom/WebRTC) иногда «квадратится» на секунду, но не останавливается ждать пропавший кадр, тогда как скачивание архива никогда не пропускает ни одного байта?</em> Как это связано с природой пакетной сети best-effort?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Paul Baran — «On Distributed Communications» (RAND Memorandum RM-3420-PR, 1964)</strong> — классический отчёт о распределённых ячеистых сетях и блоках сообщений.</li>
        <li><strong>Katie Hafner &amp; Matthew Lyon — «Where Wizards Stay Up Late: The Origins of the Internet» (1996)</strong> — захватывающая хроника создания ARPANET, IMP и электронной почты.</li>
        <li><strong>Leonard Kleinrock — «Communication Nets: Stochastic Message Flow and Delay» (1964)</strong> — математический фундамент пакетных очередей.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Circuit vs Packet Switching Utilization Simulator */
    const swWidget = rootEl.querySelector('#switchingSimWidget');
    if (swWidget) {
      const capSlider = swWidget.querySelector('#swCap');
      const peakSlider = swWidget.querySelector('#swPeak');
      const dutySlider = swWidget.querySelector('#swDuty');
      const usersSlider = swWidget.querySelector('#swUsers');

      const capVal = swWidget.querySelector('#swCapVal');
      const peakVal = swWidget.querySelector('#swPeakVal');
      const dutyVal = swWidget.querySelector('#swDutyVal');
      const usersVal = swWidget.querySelector('#swUsersVal');
      const badgeEl = swWidget.querySelector('#swBadge');
      const metricsEl = swWidget.querySelector('#swMetrics');
      const barEl = swWidget.querySelector('#swBarVisual');
      const verdictEl = swWidget.querySelector('#swVerdict');

      function renderSw() {
        const cap = Number(capSlider.value); // Mbps
        const peak = Number(peakSlider.value); // Mbps per active user
        const dutyPct = Number(dutySlider.value); // % of time transmitting
        const users = Number(usersSlider.value);

        capVal.textContent = `${cap} Мбит/с`;
        peakVal.textContent = `${peak} Мбит/с`;
        dutyVal.textContent = `${dutyPct}% ${dutyPct <= 25 ? '(бурстовый)' : dutyPct >= 65 ? '(постоянный поток)' : '(смешанный)'}`;
        usersVal.textContent = `${users} чел.`;

        // Circuit switching: hard slot reservation
        const maxCircuitUsers = Math.floor(cap / peak);
        const admittedCircuit = Math.min(users, maxCircuitUsers);
        const rejectedCircuit = Math.max(0, users - maxCircuitUsers);
        const circuitActualLoad = admittedCircuit * peak * (dutyPct / 100);
        const circuitUtilPct = Math.min(100, (circuitActualLoad / cap) * 100);

        // Packet switching: statistical multiplexing
        const avgPacketLoad = users * peak * (dutyPct / 100);
        const packetUtilPct = (avgPacketLoad / cap) * 100;
        // Rough overload/queuing indicator
        let packetStatus = 'Комфортно';
        let lossPct = 0;
        if (packetUtilPct > 100) {
          packetStatus = 'Перегрузка буферов!';
          lossPct = Math.min(65, Math.round(((packetUtilPct - 100) / packetUtilPct) * 100));
        } else if (packetUtilPct > 78) {
          packetStatus = 'Растут очереди (jitter)';
          lossPct = Math.round((packetUtilPct - 78) * 0.25);
        }

        const muxGain = maxCircuitUsers > 0 ? (Math.min(users, Math.floor((cap * 0.8) / (peak * (dutyPct / 100)))) / maxCircuitUsers) : 1;

        if (packetUtilPct > 100) {
          badgeEl.className = 'badge badge-rose';
          badgeEl.textContent = `Перегрузка (${Math.round(packetUtilPct)}%)`;
        } else if (rejectedCircuit > 0) {
          badgeEl.className = 'badge badge-emerald';
          badgeEl.textContent = `Пакеты вместили всех ${users}`;
        } else {
          badgeEl.className = 'badge badge-cobalt';
          badgeEl.textContent = 'Обе модели справляются';
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Коммутация каналов (телефон)</div>
            <div class="metric-value">${admittedCircuit} / ${users}</div>
            <div class="metric-hint">${rejectedCircuit > 0 ? `отказ «занято»: ${rejectedCircuit} чел.` : 'все получили слот'} · загрузка ${circuitUtilPct.toFixed(0)}%</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Коммутация пакетов (общая труба)</div>
            <div class="metric-value">${Math.min(999, Math.round(packetUtilPct))}%</div>
            <div class="metric-hint">${avgPacketLoad.toFixed(1)} из ${cap} Мбит/с · ${packetStatus}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Вероятные потери пакетов</div>
            <div class="metric-value">${lossPct}%</div>
            <div class="metric-hint">запас мультиплексирования: ~${Math.max(1, muxGain).toFixed(1)}×</div>
          </div>
        `;

        const circuitBarW = Math.min(100, Math.round(circuitUtilPct));
        const packetBarW = Math.min(100, Math.round(packetUtilPct));
        const packetBarColor = packetUtilPct > 100 ? 'var(--rose)' : packetUtilPct > 78 ? 'var(--accent)' : 'var(--emerald)';

        barEl.innerHTML = `
          <div style="display: grid; gap: 8px; font-family: var(--font-mono); font-size: 11.5px;">
            <div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: var(--text-secondary);">
                <span>Канальная сеть (полезная загрузка трубы)</span><span>${circuitUtilPct.toFixed(0)}% (макс. ${maxCircuitUsers} юз.)</span>
              </div>
              <div style="height: 10px; border-radius: 99px; background: var(--bg-subtle); overflow: hidden; border: 1px solid var(--border);">
                <div style="width: ${circuitBarW}%; height: 100%; background: var(--cobalt); transition: width 0.15s;"></div>
              </div>
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: var(--text-secondary);">
                <span>Пакетная сеть (статистическое мультиплексирование)</span><span>${Math.round(packetUtilPct)}% (${users} юз.)</span>
              </div>
              <div style="height: 10px; border-radius: 99px; background: var(--bg-subtle); overflow: hidden; border: 1px solid var(--border);">
                <div style="width: ${packetBarW}%; height: 100%; background: ${packetBarColor}; transition: width 0.15s;"></div>
              </div>
            </div>
          </div>
        `;

        if (packetUtilPct > 100) {
          verdictEl.innerHTML = `<strong>Цена статистического мультиплексирования:</strong> суммарный средний поток (${avgPacketLoad.toFixed(1)} Мбит/с) превысил трубу ${cap} Мбит/с. В отличие от телефона (который просто не пустил бы лишних абонентов), пакетная сеть пускает всех — буферы роутеров переполняются, и ~${lossPct}% пакетов приходится сбрасывать. В Уроке 8 увидим, как TCP учится притормаживать перед такой стеной.`;
        } else if (rejectedCircuit > 0) {
          verdictEl.innerHTML = `<strong>Победа пакетной коммутации:</strong> при активности ${dutyPct}% канальная сеть отказала ${rejectedCircuit} пользователям (резерв ${maxCircuitUsers} × ${peak} Мбит/с занят, хотя реально труба загружена всего на ${circuitUtilPct.toFixed(0)}%). Пакетная сеть обслуживает всех ${users} пользователей на той же магистрали при загрузке ${packetUtilPct.toFixed(0)}%.`;
        } else {
          verdictEl.innerHTML = `<strong>Запаса хватает обоим подходам:</strong> увеличьте число пользователей выше ${maxCircuitUsers} при низкой активности (10–20%), чтобы увидеть главный выигрыш пакетной модели на бурстовом компьютерном трафике.`;
        }
      }

      [capSlider, peakSlider, dutySlider, usersSlider].forEach((el) => el.addEventListener('input', renderSw));
      renderSw();
    }

    /* 2. Pioneers Tabs */
    const pTabs = rootEl.querySelector('#pioneersWidget');
    if (pTabs) {
      const buttons = pTabs.querySelectorAll('.tab-btn');
      const panels = pTabs.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 3. Interactive ARPANET 4-Node Map & Link-Cut Rerouting */
    const mapWidget = rootEl.querySelector('#arpanetMapWidget');
    if (mapWidget) {
      const arpaNodes = {
        ucla: {
          title: 'UCLA — Узел #1 (IMP #1 · SDS Sigma 7)',
          speed: '29 октября 1969 · 22:30',
          role: 'Центр измерений сети под руководством Леонарда Клейнрока. Именно отсюда Чарли Клайн отправил первые буквы «LO» в Стэнфорд.',
          history: 'IMP #1 в сером металлическом шкафу весом ~400 кг приехал в UCLA 30 августа 1969 года — и заработал в тот же день.',
          consequence: 'Отделение сетевой логики от хост-компьютера через IMP стало архитектурным шаблоном всех современных маршрутизаторов.'
        },
        sri: {
          title: 'SRI — Узел #2 (IMP #2 · SDS 940)',
          speed: 'Лаборатория Дугласа Энгельбарта',
          role: 'На этом компьютере работала система NLS (гипертекст) и позже хранился главный справочник всех имён компьютеров ARPANET — файл HOSTS.TXT (NIC).',
          history: 'При приёме первого слова LOGIN софт SRI попытался автодополнить команду после «LO», получил неожиданную букву «G» и рухнул.',
          consequence: 'Именно в SRI в 1970-х Элизабет Фейнлер поддерживала вручную файл HOSTS.TXT, пока его рост не заставил создать DNS.'
        },
        ucsb: {
          title: 'UCSB — Узел #3 (IMP #3 · IBM 360/75)',
          speed: 'Ноябрь 1969 · Интерактивная математика',
          role: 'Третий узел сети (Калифорнийский университет в Санта-Барбаре) создал первое кольцо с UCLA и SRI, позволив тестировать обходные маршруты.',
          history: 'Подключение мейнфрейма IBM к той же сети, что и SDS Sigma 7, доказало: IMP действительно связывает совершенно разное железо.',
          consequence: 'Наличие запасного плеча через UCSB впервые на практике подтвердило идею Пола Бэрана о живучести маршрутизации.'
        },
        utah: {
          title: 'University of Utah — Узел #4 (IMP #4 · DEC PDP-10)',
          speed: 'Декабрь 1969 · Компьютерная графика',
          role: 'Центр пионеров 3D-графики (Айван Сазерленд, Дэвид Эванс, а среди студентов — будущий основатель Adobe Джон Уорнок и сооснователь Pixar Эд Кэтмулл).',
          history: 'Вывел ARPANET за пределы Калифорнии; к 1971 году сеть выросла уже до 15 узлов от побережья до побережья, включая MIT и Гарвард.',
          consequence: 'Сеть перестала быть экспериментом одной лаборатории и начала объединять научные школы всей страны.'
        }
      };

      const inspector = mapWidget.querySelector('#arpaInspector');
      const routeVerdict = mapWidget.querySelector('#arpaRouteVerdict');
      const linkBadge = mapWidget.querySelector('#arpaLinkBadge');
      const toggleCutBtn = mapWidget.querySelector('#arpaToggleCutBtn');
      const sendBtn = mapWidget.querySelector('#arpaSendBtn');
      const linkUclaSri = mapWidget.querySelector('#linkUclaSri');
      const linkUclaUcsb = mapWidget.querySelector('#linkUclaUcsb');
      const linkSriUcsb = mapWidget.querySelector('#linkSriUcsb');
      const linkUclaSriLabel = mapWidget.querySelector('#linkUclaSriLabel');
      const svgNodes = mapWidget.querySelectorAll('.svg-node');

      let isCut = false;
      let sentCount = 0;

      function updateTopology(highlightSend) {
        if (isCut) {
          linkUclaSri.setAttribute('stroke', 'var(--rose)');
          linkUclaSri.setAttribute('stroke-dasharray', '6 5');
          linkUclaSriLabel.setAttribute('fill', 'var(--rose)');
          linkUclaSriLabel.textContent = 'ОБРЫВ КАБЕЛЯ!';

          linkUclaUcsb.setAttribute('stroke', 'var(--accent)');
          linkUclaUcsb.setAttribute('stroke-width', '3.5');
          linkSriUcsb.setAttribute('stroke', 'var(--accent)');
          linkSriUcsb.setAttribute('stroke-width', '3.5');

          linkBadge.className = 'badge badge-rose';
          linkBadge.textContent = 'Обрыв UCLA–SRI → обход через UCSB';
          toggleCutBtn.textContent = 'Восстановить линию UCLA ↔ SRI';
          routeVerdict.innerHTML = highlightSend
            ? `<strong>Пакет #${sentCount} доставлен в обход!</strong> IMP #1 обнаружил обрыв прямой линии к SRI, перестроил таблицу маршрутизации и отправил пакет маршрутом <code>UCLA → UCSB → SRI</code> (2 хопа, +18 мс). Соединение не оборвалось.`
            : `<strong>Линия UCLA ↔ SRI перерезана:</strong> в телефонной сети звонок бы оборвался. Маршрутизаторы IMP автоматически перенаправляют пакеты через транзитный узел <code>UCSB (IMP #3)</code>.`;
        } else {
          linkUclaSri.setAttribute('stroke', 'var(--emerald)');
          linkUclaSri.removeAttribute('stroke-dasharray');
          linkUclaSriLabel.setAttribute('fill', 'var(--emerald)');
          linkUclaSriLabel.textContent = '50 кбит/с (прямой)';

          linkUclaUcsb.setAttribute('stroke', 'var(--border-strong)');
          linkUclaUcsb.setAttribute('stroke-width', '2.5');
          linkSriUcsb.setAttribute('stroke', 'var(--border-strong)');
          linkSriUcsb.setAttribute('stroke-width', '2.5');

          linkBadge.className = 'badge badge-emerald';
          linkBadge.textContent = 'Все линии 50 кбит/с исправны';
          toggleCutBtn.textContent = 'Перерезать линию UCLA ↔ SRI';
          routeVerdict.innerHTML = highlightSend
            ? `<strong>Пакет #${sentCount} доставлен напрямую:</strong> <code>UCLA (IMP #1) → SRI (IMP #2)</code> по арендованной линии 50 кбит/с (1 хоп, ~15 мс).`
            : `<strong>Штатная топология декабря 1969 года:</strong> пакеты из UCLA в SRI идут напрямую за 1 хоп. Нажмите «Перерезать линию», чтобы проверить отказоустойчивость.`;
        }
      }

      function renderNode(key) {
        const info = arpaNodes[key];
        if (!info || !inspector) return;
        svgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${info.title}</div>
            <span class="badge badge-cobalt">${info.speed}</span>
          </div>
          <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--accent);">Деталь хроники</div>
              <div>${info.history}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Инженерный след</div>
              <div>${info.consequence}</div>
            </div>
          </div>
        `;
      }

      svgNodes.forEach((node) => {
        node.addEventListener('click', () => renderNode(node.dataset.node));
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            renderNode(node.dataset.node);
          }
        });
      });

      toggleCutBtn.addEventListener('click', () => {
        isCut = !isCut;
        updateTopology(false);
      });

      sendBtn.addEventListener('click', () => {
        sentCount += 1;
        updateTopology(true);
      });

      renderNode('ucla');
      updateTopology(false);
    }

    /* 4. Quiz (answers distributed: [2, 3, 0, 1, 2, 3]) */
    const quizData = [
      {
        q: '1. Почему телефонная коммутация каналов (Circuit Switching) оказалась крайне невыгодной для компьютерного трафика 1960-х?',
        options: [
          'Потому что телефонные провода физически не умели передавать двоичные нули и единицы',
          'Потому что телефонная сеть работала быстрее скорости оперативной памяти компьютеров',
          'Потому что компьютерный трафик бурстовый (короткие всплески и длинные паузы), и выделенная линия простаивала впустую 85–98% времени',
          'Потому что коммутация каналов требовала хранить все письма на одном сервере'
        ],
        answer: 2,
        explanation: 'Жёсткое резервирование полосы под каждого пользователя разоряло университеты, когда терминал отправлял байты лишь короткими импульсами.'
      },
      {
        q: '2. За счёт какого принципа пакетная сеть способна обслуживать на одном канале 20 Мбит/с сразу 40 пользователей с пиковой скоростью 2 Мбит/с каждый?',
        options: [
          'За счёт автоматического сжатия всех файлов в 10 раз на сетевой карте',
          'За счёт того, что маршрутизаторы увеличивают скорость света в кабеле',
          'За счёт запрета передавать данные днём в рабочие часы',
          'За счёт статистического мультиплексирования: пользователи активны лишь малую долю времени и редко шлют всплески в одну и ту же миллисекунду'
        ],
        answer: 3,
        explanation: 'Когда трафик пульсирующий, пики одних пользователей заполняют паузы других. Риск — возможные очереди и сброс пакетов, если все действительно замолчат и одновременно нажмут «отправить».'
      },
      {
        q: '3. Зачем архитекторы ARPANET поставили перед каждым университетским компьютером отдельный мини-компьютер IMP?',
        options: [
          'Чтобы вынести маршрутизацию и работу с пакетами в одинаковый стандартный шлюз, не переписывая сетевой стек с нуля под каждую несовместимую ОС мейнфреймов',
          'Чтобы шифровать всю переписку алгоритмом RSA',
          'Чтобы заменить жёсткие диски в университетских компьютерах',
          'Чтобы показывать графический интерфейс с мышкой'
        ],
        answer: 0,
        explanation: 'IMP стал первым специализированным маршрутизатором в истории: он спрятал сложность сети за простым интерфейсом между хостом и шлюзом.'
      },
      {
        q: '4. Как маршрутизатор в пакетной сети поступает, если его выходной буфер переполнился из-за одновременного всплеска трафика?',
        options: [
          'Останавливает всю сеть ARPANET и ждёт звонка от оператора',
          'Молча отбрасывает лишние пакеты (best-effort), перекладывая обнаружение потери и повторную отправку на конечные узлы',
          'Записывает лишние пакеты на магнитную ленту и отправляет курьером',
          'Автоматически переводит сеть в режим телефонной коммутации каналов'
        ],
        answer: 1,
        explanation: 'Отказ от сложных гарантий внутри ядра сети сделал маршрутизаторы простыми и быстрыми. Потеря пакета — штатный сигнал о перегрузке.'
      },
      {
        q: '5. Какое приложение неожиданно захватило ~75% всего трафика ARPANET уже к 1973 году, хотя сеть строили совсем для другого?',
        options: [
          'Онлайн-трансляции видео в реальном времени',
          'Распределённые SQL-базы данных',
          'Электронная почта (с символом @, предложенным Рэем Томлинсоном в 1971 году)',
          'Веб-браузеры с HTML-страницами'
        ],
        answer: 2,
        explanation: 'ARPANET задумывали для удалённого доступа к дорогим вычислительным ресурсам, но главным «убийственным приложением» оказалась простая переписка между людьми.'
      },
      {
        q: '6. Какое преимущество ячеистой (mesh) пакетной сети перед иерархической телефонной сетью обосновал Пол Бэран в отчёте RAND (1964)?',
        options: [
          'Ячеистая сеть не нуждается в проводах и работает только через спутники',
          'В ячеистой сети каждый пакет всегда идёт строго по одному и тому же физическому проводу',
          'Ячеистая сеть гарантирует нулевую задержку на любом расстоянии',
          'При выходе из строя части узлов или линий пакеты динамически обходят разрушенный участок по сохранившимся связям без разрыва связи'
        ],
        answer: 3,
        explanation: 'Отсутствие единой центральной точки отказа и динамическая маршрутизация пакетов сделали сеть устойчивой к локальным авариям.'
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
