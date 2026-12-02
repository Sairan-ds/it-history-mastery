window.ITH_LESSONS['39-mobile-revolution-and-edge-sync'] = {
  lead: 'Смартфон сломал три базовых допущения веб-архитектуры 2000-х: компьютер больше не включён в розетку, сеть рвётся каждые десять минут, а IP-адрес клиента меняется прямо посреди загрузки экрана.',
  html: `
    <section class="lesson-section">
      <h2 id="desktop-assumptions-broken">Стена смартфонов (2007–2012): почему десктопный бэкенд сажал батарею за три часа</h2>
      <p>Когда в 2007 году вышел первый iPhone, а через год Android и магазины приложений, веб-инженеры попытались перенести на телефоны привычные серверные паттерны: частые HTTP-опросы (polling), тяжёлые JSON-ответы на десятки полей, отдельные REST-запросы на каждый блок экрана и долгие TCP-соединения.</p>
      <p>На ноутбуке у розетки с Ethernet-кабелем этот подход работал терпимо. В кармане пользователя всё рассыпалось из-за физики мобильного железа:</p>
      <ul>
        <li><strong>Хвост энергии радиомодуля (Radio Tail Energy).</strong> Чтобы отправить даже 100 байт по 3G/4G, сотовый модем просыпается из спящего режима, переходит на максимальную мощность передачи (DCH / Connected) и после ответа сервера <strong>держит радиомодуль активным ещё 5–12 секунд</strong> в ожидании следующих пакетов. Если 10 приложений независимо шлют пинги раз в минуту, модем почти никогда не засыпает, а телефон разряжается за полдня.</li>
        <li><strong>Постоянная смена IP-адресов.</strong> Вы вышли из квартиры: телефон переключился с домашнего Wi-Fi на вышку LTE. Для протокола TCP соединение жёстко привязано к четвёрке <code>(src_ip, src_port, dst_ip, dst_port)</code>. Старое соединение молча зависает до таймаута, а новое требует заново пройти рукопожатие TCP и TLS.</li>
        <li><strong>Высокая задержка и потери пакетов.</strong> На сотовой сети RTT легко вырастает до 80–150 мс, а при 1–2% потерь в метро протокол TCP останавливает доставку всех потоков поверх HTTP/2, пока не приедет один потерянный сегмент (Head-of-Line blocking на уровне транспорта).</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки начала 2010-х</div>
        <p>Первая реакция индустрии — «мобильные версии сайтов» <code>m.example.com</code> с урезанным HTML и фоновые демоны внутри приложений, которые держали собственные постоянные TCP-сокеты ради уведомлений. Apple и Google быстро увидели, что 15 фоновых сокетов убивают автономность за пару часов, и жёстко ограничили работу приложений в фоне на уровне ОС (App Nap, Doze Mode).</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="push-and-radio-physics">APNs, FCM и дисциплина радиомодуля: один сокет ОС на всех</h2>
      <p>Раз приложениям нельзя просыпаться по собственному расписанию, задача доставки событий переехала в саму операционную систему. В 2009 году Apple запустила <strong>APNs</strong> (Apple Push Notification Service), а Google позже построила <strong>C2DM → GCM → FCM</strong>.</p>
      <p>Идея гениально простая: вместо двадцати независимых TCP-соединений от мессенджера, почты, банка и доставки ОС держит <strong>ровно один</strong> оптимизированный постоянный канал к серверам Apple или Google с редкими heartbeat-пакетами. Все серверы мира отправляют короткие уведомления на этот шлюз, а ОС будит нужное приложение только тогда, когда пришло реальное сообщение.</p>
      <p>Вместе с push-каналами в мобильных ОС появились системные планировщики фоновых задач (<code>WorkManager</code> в Android, <code>BGTaskScheduler</code> в iOS). Они складывают несрочные синхронизации (аналитику, бэкап фото, обновление ленты) в одно временное окно, чтобы разбудить радиомодуль один раз вместо десяти и оплатить «хвост энергии» единожды.</p>

      <div class="widget-card" id="radioBatteryWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор сотового радиомодуля и расхода батареи</div>
            <div class="widget-subtitle">Сравните наивный polling с системным push-каналом и батчингом на уровне ОС</div>
          </div>
          <span class="badge badge-rose" id="radioStatusBadge">Высокий расход</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="radioStrategyBar">
            <button type="button" class="tab-btn active" data-strategy="poll30">Polling каждые 30 сек</button>
            <button type="button" class="tab-btn" data-strategy="poll5m">Polling каждые 5 мин</button>
            <button type="button" class="tab-btn" data-strategy="push">APNs/FCM + батчинг ОС</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l39Apps">Приложений с фоновой синхронизацией</label>
                <span class="calc-field-val" id="l39AppsVal">8 приложений</span>
              </div>
              <input type="range" id="l39Apps" min="1" max="20" step="1" value="8" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l39Signal">Условия приёма (мощность передатчика)</label>
                <span class="calc-field-val" id="l39SignalVal">Средний LTE</span>
              </div>
              <input type="range" id="l39Signal" min="1" max="3" step="1" value="2" />
            </div>
          </div>

          <div class="calc-metrics" id="radioMetrics"></div>
          <div class="calc-verdict" id="radioVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="quic-http3-migration">От TCP к QUIC (HTTP/3): как починили смену Wi-Fi ↔ LTE</h2>
      <p>Даже когда приложения научились беречь батарею, осталась проблема самого транспортного протокола. TCP проектировали в 1970-х для стационарных машин. На мобильной сети у него вскрылись три врождённых ограничения:</p>
      <ol>
        <li><strong>Долгий старт:</strong> чтобы открыть защищённое соединение TCP + TLS 1.2, требовалось 3 полных круга обмена пакетами (RTT) до отправки первого HTTP-запроса (даже с TLS 1.3 остаётся 2 RTT: TCP SYN/ACK + TLS). При мобильном RTT 100 мс пользователь терял 200–300 мс ещё до начала загрузки данных.</li>
        <li><strong>Привязка к IP-адресу:</strong> при выходе из зоны Wi-Fi сокет умирает.</li>
        <li><strong>Окостенение ядра и провайдеров (ossification):</strong> попытаться обновить TCP по всему миру невозможно — миллионы старых маршрутизаторов и корпоративных NAT сбрасывают пакеты с незнакомыми TCP-флагами.</li>
      </ol>
      <p>В 2012–2013 годах инженер Google Джим Роскинд предложил радикальный ход: построить новый надёжный транспорт <strong>поверх UDP в пространстве пользователя</strong>. Так появился <strong>QUIC</strong>, который в 2021–2022 годах стал стандартом IETF (RFC 9000) и основой <strong>HTTP/3</strong>.</p>
      <p>Внутри QUIC объединили три вещи, которые раньше жили в разных слоях:</p>
      <ul>
        <li><strong>Криптография встроена в рукопожатие.</strong> QUIC совмещает установку транспорта и TLS 1.3: первое соединение занимает <strong>1 RTT</strong>, а повторное к знакомому серверу — <strong>0 RTT</strong> (данные летят в первом же пакете).</li>
        <li><strong>Идентификатор соединения (Connection ID) вместо IP.</strong> Каждый пакет несёт 64-битный ID сессии. Когда смартфон меняет IP-адрес при переходе с Wi-Fi на LTE, сервер узнаёт клиента по Connection ID и продолжает отдавать видео или чат без обрыва.</li>
        <li><strong>Независимые потоки без транспортного HoL-blocking.</strong> Если потерялся пакет потока №2 (картинка), потоки №1 (API-ответ) и №3 (текст) спокойно доставляются приложению, не дожидаясь ретрансмиссии.</li>
      </ul>

      <div class="widget-card" id="quicSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор TCP+TLS 1.3 vs QUIC (HTTP/3) на мобильной сети</div>
            <div class="widget-subtitle">Меняйте задержку, потери и сценарий сети — следите за временем до первого байта и обрывами</div>
          </div>
          <span class="badge badge-cobalt" id="quicGainBadge">Выигрыш QUIC</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="quicScenarioBar">
            <button type="button" class="tab-btn active" data-scene="cold">Первый визит (Cold Start)</button>
            <button type="button" class="tab-btn" data-scene="warm">Повторный визит (0-RTT)</button>
            <button type="button" class="tab-btn" data-scene="roam">Переход Wi-Fi → LTE на ходу</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l39Rtt">Сетевая задержка (RTT)</label>
                <span class="calc-field-val" id="l39RttVal">90 мс</span>
              </div>
              <input type="range" id="l39Rtt" min="20" max="200" step="10" value="90" />
            </div>

            <div class="calc-field">
              <div class="calc-field-top">
                <label for="l39Loss">Потери пакетов в сотовой сети</label>
                <span class="calc-field-val" id="l39LossVal">1.5%</span>
              </div>
              <input type="range" id="l39Loss" min="0" max="5" step="0.5" value="1.5" />
            </div>
          </div>

          <div class="diagram-canvas">
            <svg class="arch-svg" id="quicSvg" viewBox="0 0 760 155" role="img" aria-label="Сравнение задержек TCP+TLS и QUIC"></svg>
          </div>
          <div class="calc-metrics" id="quicMetrics"></div>
          <div class="calc-verdict" id="quicVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="sqlite-bff-offline">SQLite на устройстве, BFF и GraphQL: перестройка API и данных</h2>
      <p>Мобильные приложения перекроили не только транспорт, но и архитектуру самих сервисов. Если на веб-странице можно было выкатить правку API и через секунду все браузеры получали свежий JavaScript, то в App Store старая версия приложения может жить на телефонах пользователей ещё два года.</p>
      <ul>
        <li><strong>SQLite — самая массовая база данных на планете.</strong> Чтобы приложение мгновенно открывалось в самолёте и в метро, состояние стали хранить локально на флеш-памяти телефона. На каждом смартфоне работают сотни баз SQLite (контакты, сообщения, кэш карт, заметки) — по числу активных копий в мире она обгоняет все серверные СУБД вместе взятые.</li>
        <li><strong>Offline-first и конфликты синхронизации.</strong> Когда два устройства редактируют одну заметку без сети, при появлении LTE приходится сливать изменения (векторные часы, Last-Write-Wins или структуры CRDT). Сложность распределённых систем переехала прямо на клиент.</li>
        <li><strong>Protobuf, BFF и GraphQL.</strong> Классический REST-эндпоинт для десктопа возвращал 80 полей JSON, из которых маленькому экрану смартфона нужны были 5, либо требовал 6 последовательных запросов ради одной карточки товара. Команды стали выносить промежуточный слой <strong>BFF (Backend for Frontend)</strong>, сжимать трафик бинарным <strong>Protobuf / gRPC</strong>, а Facebook в 2012 году (публично в 2015) создал <strong>GraphQL</strong> именно ради мобильного приложения, чтобы клиент за один запрос забирал строго нужные поля.</li>
      </ul>

      <div class="callout callout-accent">
        <div class="callout-title">Цена мобильной революции для бэкенда</div>
        <p>Обратная совместимость API стала законом выживания: удалить или переименовать поле в JSON нельзя, пока в проде остаются клиенты двухлетней давности. Бэкенды научились версионировать схемы, поддерживать идемпотентность повторных запросов (потому что телефон в метро легко отправит кнопку «Оплатить» дважды) и сжимать каждый килобайт ответа.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на инженерные причины</h2>
      <p>Проверьте, как физика радиомодуля, нестабильная сеть и старые версии клиентов изменили архитектуру бэкенда.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 39</div>
            <div class="widget-subtitle">6 вопросов о мобильной сети, батарее и API</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что осталось за кадром и мост к следующему уроку</h2>
      <p>К середине 2010-х мир оказался опутан миллиардами смартфонов. Они непрерывно загружали фотографии, голосовые сообщения, геолокацию и видео — объём неструктурированных данных вырос на порядки. Классические алгоритмы не умели распознавать лица на этих фотографиях или переводить речь на лету.</p>
      <p>Ответ пришёл с самой неожиданной стороны — из индустрии компьютерных игр. В <strong>Уроке 40</strong> разберём, как игровые видеокарты NVIDIA с их тысячами простых ядер и платформой CUDA вывели нейросети из 25-летней спячки и запустили революцию Deep Learning.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и спроектируйте защиту для кнопки «Перевести 5 000 ₽» в мобильном банке: пользователь нажал кнопку при въезде в тоннель, сервер списал деньги, но ответ потерялся в сети. Через 10 секунд приложение повторило запрос. Опишите, какой механизм на клиенте и сервере не даст списать сумму дважды.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и материалы к уроку</h3>
      <ul>
        <li><strong>Adam Langley et al. — «The QUIC Transport Protocol: Design and Internet-Scale Deployment» (Google, SIGCOMM 2017)</strong> — опыт внедрения QUIC на трафике Chrome и YouTube и реальные замеры сокращения задержек.</li>
        <li><strong>RFC 9000 / RFC 9114 (IETF, 2021–2022)</strong> — официальные спецификации QUIC и HTTP/3.</li>
        <li><strong>Ilya Grigorik — «High Performance Browser Networking»</strong> — лучшие главы про физику мобильных радиосетей (RRC states, tail energy) и оптимизацию сетевых протоколов.</li>
        <li><strong>Sam Newman — «Pattern: Backends For Frontends» (2015)</strong> — разбор того, зачем мобильным и веб-клиентам выделили отдельные API-фасады.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Mobile Radio Battery Simulator */
    let strategy = 'poll30';
    const stratBar = rootEl.querySelector('#radioStrategyBar');
    const appsEl = rootEl.querySelector('#l39Apps');
    const sigEl = rootEl.querySelector('#l39Signal');
    const appsVal = rootEl.querySelector('#l39AppsVal');
    const sigVal = rootEl.querySelector('#l39SignalVal');
    const radioBadge = rootEl.querySelector('#radioStatusBadge');
    const radioMetrics = rootEl.querySelector('#radioMetrics');
    const radioVerdict = rootEl.querySelector('#radioVerdict');

    const signalLevels = {
      1: { label: 'Отличный (вышка рядом)', mult: 0.75 },
      2: { label: 'Средний LTE (город)', mult: 1.0 },
      3: { label: 'Слабый (лифт / метро)', mult: 1.65 }
    };

    function updateRadio() {
      if (!appsEl || !radioMetrics) return;
      const apps = Number(appsEl.value);
      const sig = signalLevels[Number(sigEl.value)] || signalLevels[2];

      appsVal.textContent = `${apps} ${apps === 1 ? 'приложение' : apps < 5 ? 'приложения' : 'приложений'}`;
      sigVal.textContent = sig.label;

      let wakeupsPerHour = 0;
      let tailSecPerWake = 8;
      let story = '';

      if (strategy === 'poll30') {
        // Independent unsynchronized apps polling every 30s
        wakeupsPerHour = Math.min(360, Math.round(apps * 65));
        tailSecPerWake = 8;
        story = 'Независимые таймеры разных приложений будят модем почти непрерывно. После каждого микрозапроса радиомодуль ещё 8 секунд жжёт энергию в хвосте (tail state), не успевая уснуть.';
      } else if (strategy === 'poll5m') {
        wakeupsPerHour = Math.min(180, Math.round(apps * 11));
        tailSecPerWake = 8;
        story = 'Опрос раз в 5 минут снижает число пробуждений, но из-за рассинхронизации приложений модем всё равно просыпается десятки раз в час, а сообщения приходят с задержкой до 5 минут.';
      } else {
        // Unified OS push socket + batched background sync window
        wakeupsPerHour = Math.round(4 + Math.min(8, apps * 0.4));
        tailSecPerWake = 6;
        story = 'Один общий канал APNs/FCM и системный планировщик складывают фоновые обмены в редкие окна. Радиомодуль проводит более 95% времени в глубоком сне, а важные уведомления приходят мгновенно.';
      }

      const activeSecPerHour = Math.min(3600, wakeupsPerHour * (tailSecPerWake + 1.5));
      const activePct = Math.round((activeSecPerHour / 3600) * 100);
      // Rough 8h background radio drain (% of a 4000mAh battery)
      const drain8h = Math.min(85, Math.max(2, Math.round((activePct * 0.48 + 1.5) * sig.mult)));

      if (drain8h >= 35) {
        radioBadge.className = 'badge badge-rose';
        radioBadge.textContent = 'Батарея тает';
      } else if (drain8h >= 15) {
        radioBadge.className = 'badge badge-accent';
        radioBadge.textContent = 'Умеренный расход';
      } else {
        radioBadge.className = 'badge badge-emerald';
        radioBadge.textContent = 'Энергоэффективно';
      }

      radioMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Пробуждений модема в час</div>
          <div class="metric-value">${wakeupsPerHour}</div>
          <div class="metric-hint">каждое тянет хвост ~${tailSecPerWake} с</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Модем в активном режиме</div>
          <div class="metric-value">${activePct}%</div>
          <div class="metric-hint">доля времени на высокой мощности</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Фоновый расход за 8 часов</div>
          <div class="metric-value">~${drain8h}%</div>
          <div class="metric-hint">только на радиомодуль (без экрана)</div>
        </div>
      `;
      radioVerdict.innerHTML = `<strong>Физика батареи:</strong> ${story}`;
    }

    if (stratBar) {
      stratBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          strategy = btn.dataset.strategy;
          stratBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateRadio();
        });
      });
    }
    [appsEl, sigEl].forEach((el) => {
      if (el) el.addEventListener('input', updateRadio);
    });
    updateRadio();

    /* 2. TCP+TLS vs QUIC Simulator */
    let quicScene = 'cold';
    const sceneBar = rootEl.querySelector('#quicScenarioBar');
    const rttEl = rootEl.querySelector('#l39Rtt');
    const lossEl = rootEl.querySelector('#l39Loss');
    const rttVal = rootEl.querySelector('#l39RttVal');
    const lossVal = rootEl.querySelector('#l39LossVal');
    const quicSvg = rootEl.querySelector('#quicSvg');
    const quicMetrics = rootEl.querySelector('#quicMetrics');
    const quicVerdict = rootEl.querySelector('#quicVerdict');
    const quicGainBadge = rootEl.querySelector('#quicGainBadge');

    function updateQuic() {
      if (!rttEl || !quicSvg || !quicMetrics) return;
      const rtt = Number(rttEl.value);
      const loss = Number(lossEl.value);

      rttVal.textContent = `${rtt} мс`;
      lossVal.textContent = `${loss.toFixed(1)}%`;

      // Compute latency until first app payload arrives
      const lossPenaltyTcp = Math.round(loss * rtt * 1.15);
      const lossPenaltyQuic = Math.round(loss * rtt * 0.35);

      let tcpMs = 0;
      let quicMs = 0;
      let tcpLabel = '';
      let quicLabel = '';
      let verdict = '';
      let migrationText = '';

      if (quicScene === 'cold') {
        // TCP+TLS1.3: 1 RTT TCP + 1 RTT TLS + 1 RTT HTTP = 3 RTT
        // QUIC: 1 RTT combined handshake + 1 RTT HTTP = 2 RTT
        tcpMs = Math.round(3 * rtt + lossPenaltyTcp);
        quicMs = Math.round(2 * rtt + lossPenaltyQuic);
        tcpLabel = 'TCP (1 RTT) + TLS 1.3 (1 RTT) + HTTP (1 RTT)';
        quicLabel = 'QUIC+TLS (1 RTT) + HTTP/3 (1 RTT)';
        migrationText = 'Не требуется';
        verdict = 'Даже при первом подключении QUIC убирает один полный сетевой круг, объединив транспортное и криптографическое рукопожатие. При потере пакета TCP дополнительно тормозит все потоки сразу.';
      } else if (quicScene === 'warm') {
        // TCP+TLS1.3 session resumption still needs 1 RTT TCP + 1 RTT HTTP (or 0-RTT TLS after TCP) = 2 RTT
        // QUIC 0-RTT sends HTTP request in the very first packet = 1 RTT
        tcpMs = Math.round(2 * rtt + lossPenaltyTcp);
        quicMs = Math.round(1 * rtt + lossPenaltyQuic);
        tcpLabel = 'TCP SYN/ACK (1 RTT) + 0-RTT TLS/HTTP (1 RTT)';
        quicLabel = 'QUIC 0-RTT: запрос летит в 1-м пакете (1 RTT)';
        migrationText = 'Кэшированный токен сессии';
        verdict = 'При возвращении в приложение с известным сервером QUIC отправляет полезные данные прямо в первом пакете (0-RTT), пока TCP всё ещё тратит целый круг на SYN/SYN-ACK.';
      } else {
        // Wi-Fi -> LTE migration: TCP hangs (detection timeout ~1500ms or reconnect 3 RTT), QUIC migrates via Connection ID (~1 RTT)
        tcpMs = Math.round(1200 + 3 * rtt + lossPenaltyTcp);
        quicMs = Math.round(1.2 * rtt + lossPenaltyQuic);
        tcpLabel = 'Таймаут мёртвого сокета + новый TCP + TLS + HTTP';
        quicLabel = 'Миграция по Connection ID без разрыва сессии';
        migrationText = 'TCP: разрыв · QUIC: без разрыва';
        verdict = 'Главный козырь QUIC на смартфонах: при смене IP-адреса TCP-сокет обрывается и ждёт обнаружения таймаута и нового рукопожатия, а QUIC продолжает ту же сессию по 64-битному Connection ID.';
      }

      const maxBar = Math.max(tcpMs, quicMs, 400);
      const tcpW = Math.max(40, Math.round((tcpMs / maxBar) * 520));
      const quicW = Math.max(40, Math.round((quicMs / maxBar) * 520));
      const savedMs = Math.max(0, tcpMs - quicMs);
      const speedup = (tcpMs / Math.max(1, quicMs)).toFixed(1);

      quicGainBadge.textContent = `QUIC быстрее в ${speedup}× (−${savedMs} мс)`;

      quicSvg.innerHTML = `
        <text x="14" y="24" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11.5" font-weight="700">TCP + TLS 1.3 (HTTP/2)</text>
        <text x="746" y="24" text-anchor="end" fill="var(--rose)" font-family="var(--font-mono)" font-size="12" font-weight="700">${tcpMs} мс</text>
        <rect x="14" y="34" width="732" height="28" rx="7" fill="var(--bg-subtle)" stroke="var(--border)" />
        <rect x="14" y="34" width="${Math.min(732, Math.round((tcpMs / maxBar) * 732))}" height="28" rx="7" fill="var(--rose-soft)" stroke="var(--rose)" stroke-width="1.5" />
        <text x="24" y="52" fill="var(--text)" font-family="var(--font-sans)" font-size="11.5">${tcpLabel}</text>

        <text x="14" y="96" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11.5" font-weight="700">QUIC поверх UDP (HTTP/3)</text>
        <text x="746" y="96" text-anchor="end" fill="var(--emerald)" font-family="var(--font-mono)" font-size="12" font-weight="700">${quicMs} мс</text>
        <rect x="14" y="106" width="732" height="28" rx="7" fill="var(--bg-subtle)" stroke="var(--border)" />
        <rect x="14" y="106" width="${Math.min(732, Math.round((quicMs / maxBar) * 732))}" height="28" rx="7" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="1.5" />
        <text x="24" y="124" fill="var(--text)" font-family="var(--font-sans)" font-size="11.5">${quicLabel}</text>
      `;

      quicMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Время до ответа: TCP+TLS</div>
          <div class="metric-value">${tcpMs} мс</div>
          <div class="metric-hint">включая штраф HoL: +${lossPenaltyTcp} мс</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Время до ответа: QUIC</div>
          <div class="metric-value">${quicMs} мс</div>
          <div class="metric-hint">независимые потоки: +${lossPenaltyQuic} мс</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Смена Wi-Fi ↔ LTE</div>
          <div class="metric-value" style="font-size: 15px;">${migrationText}</div>
          <div class="metric-hint">выигрыш: ${savedMs} мс (${speedup}×)</div>
        </div>
      `;
      quicVerdict.innerHTML = `<strong>Разбор сценария:</strong> ${verdict}`;
    }

    if (sceneBar) {
      sceneBar.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          quicScene = btn.dataset.scene;
          sceneBar.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
          updateQuic();
        });
      });
    }
    [rttEl, lossEl].forEach((el) => {
      if (el) el.addEventListener('input', updateQuic);
    });
    updateQuic();

    /* 3. Quiz (answer distribution: [1, 3, 0, 2, 1, 3] -> 0:1, 1:2, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Почему частый фоновый polling (например, запрос раз в 30 секунд от каждого приложения) так быстро разряжает смартфон?',
        options: [
          'Потому что парсинг маленького JSON загружает все 8 ядер CPU на 100%',
          'Потому что после каждой передачи сотовый модем держит высокую мощность ещё 5–12 секунд (tail energy), и частые рассинхронизированные запросы не дают ему уснуть',
          'Потому что TCP запрещает шифрование пакетов меньше 1 КБ',
          'Потому что сотовые вышки намеренно отключают батарею при частых HTTP GET'
        ],
        answer: 1,
        explanation: 'Главная трата энергии в мобильной сети приходится не на передачу самих байтов, а на пробуждение модема и «хвост» удержания высокой мощности после ответа.'
      },
      {
        q: '2. Какую архитектурную проблему решили системные push-каналы APNs (Apple) и FCM (Google)?',
        options: [
          'Заменили протокол DNS для мобильных устройств',
          'Позволили приложениям напрямую писать в память друг друга без разрешений ОС',
          'Полностью убрали необходимость использовать базы данных на сервере',
          'Объединили доставку уведомлений для всех приложений в один постоянный сокет операционной системы вместо десятков фоновых соединений'
        ],
        answer: 3,
        explanation: 'ОС держит один энергоэффективный канал связи и будит конкретное приложение только при приходе события. Это спасает аккумулятор без потери скорости доставки сообщений.'
      },
      {
        q: '3. Как протокол QUIC (HTTP/3) сохраняет активный видеозвонок или загрузку, когда пользователь выходит из дома и смартфон переключается с Wi-Fi на LTE?',
        options: [
          'QUIC привязывает сессию к 64-битному Connection ID внутри пакетов, а не к паре IP-адрес + порт',
          'QUIC заставляет домашний роутер пересылать трафик на сотовую вышку оператора',
          'QUIC запрещает телефону менять IP-адрес до завершения звонка',
          'QUIC дублирует каждый пакет сразу через спутниковую связь'
        ],
        answer: 0,
        explanation: 'В TCP соединение идентифицируется четвёркой IP и портов, поэтому смена сети его обрывает. В QUIC идентификатор сессии отвязан от сетевого адреса.'
      },
      {
        q: '4. Почему QUIC построили поверх UDP в пространстве пользователя вместо того, чтобы «дописать» новые возможности прямо в TCP внутри ядра ОС?',
        options: [
          'Потому что в Linux исходный код TCP закрыт патентами',
          'Потому что UDP гарантирует доставку пакетов без потерь аппаратно',
          'Из-за окостенения сети (ossification): старые маршрутизаторы, NAT и файрволы режут нестандартные TCP-расширения, а обновлять ядра на миллиардах устройств заняло бы десятилетия',
          'Потому что UDP работает в два раза быстрее скорости света'
        ],
        answer: 2,
        explanation: 'Промежуточное сетевое оборудование (middleboxes) пропускает UDP и не мешает развивать логику протокола внутри браузеров и приложений. Надёжность, контроль перегрузки и шифрование QUIC реализует сам поверх UDP.'
      },
      {
        q: '5. Зачем Facebook придумал GraphQL, а многие мобильные команды выносят отдельный слой BFF (Backend for Frontend)?',
        options: [
          'Чтобы полностью отказаться от HTTPS и ускорить сеть за счёт открытого текста',
          'Чтобы мобильный клиент забирал за один компактный запрос ровно те поля, которые нужны его экрану, без лишнего трафика и цепочек из 5–6 REST-вызовов',
          'Чтобы перенести выполнение SQL-запросов прямо на смартфон пользователя без авторизации',
          'Чтобы запретить десктопному сайту пользоваться теми же микросервисами'
        ],
        answer: 1,
        explanation: 'В мобильных сетях с высоким RTT лишние последовательные запросы и пересылка десятков ненужных полей заметно тормозят отрисовку экрана и тратят трафик и заряд.'
      },
      {
        q: '6. Какое жёсткое правило эволюции бэкенд-API появилось с массовым распространением нативных мобильных приложений?',
        options: [
          'Сервер обязан раз в неделю полностью менять формат всех URL',
          'На сервере больше не нужна идемпотентность, так как смартфоны никогда не дублируют запросы',
          'Все данные приложения должны храниться только в оперативной памяти телефона без SQLite',
          'Нельзя ломать старые контракты API без долгой обратной совместимости, потому что часть пользователей месяцами и годами не обновляет приложение из магазина'
        ],
        answer: 3,
        explanation: 'В отличие от веба, где клиент обновляется при перезагрузке вкладки, старые сборки iOS/Android продолжают слать запросы ещё очень долго. Поэтому изменения API делают аддитивными и версионируют.'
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
