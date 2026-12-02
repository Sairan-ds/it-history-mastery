window.ITH_LESSONS['08-tcp-ip-and-dns'] = {
  lead: 'Успех ARPANET быстро породил Вавилонскую башню: радиосети, спутниковые каналы и локальный Ethernet не понимали друг друга. Чтобы склеить их в единый Интернет без единого хозяина, понадобились тонкая «талия» IP, аварийный тормоз TCP и распределённая телефонная книга DNS.',
  html: `
    <section class="lesson-section">
      <h2 id="network-of-networks">Стена «сетей из сетей» и песочные часы IP</h2>
      <p>К середине 1970-х пакетные сети начали множиться по всему миру: наземная <strong>ARPANET</strong> (пакеты до 1000 бит), мобильная радиосеть <strong>PRNET</strong>, трансатлантическая спутниковая <strong>SATNET</strong> и локальный <strong>Ethernet</strong> в офисах. У каждой была своя физика, разный максимальный размер кадра, разные адреса и разная доля потерь. Попытки ставить сложные переводчики между каждой парой сетей проваливались — на 10 сетей требовалось 45 разных трансляторов, и при добавлении новой сети всё трещало.</p>
      <p>В мае 1974 года <strong>Винт Серф</strong> и <strong>Боб Кан</strong> опубликовали статью <em>«A Protocol for Packet Network Intercommunication»</em>. Они сформулировали принцип, который определил судьбу сети на полвека: <strong>«глупая сеть с умными краями» (End-to-End Principle)</strong>. Маршрутизаторы между сетями вообще не должны хранить состояние соединений, гарантировать порядок или помнить, кто с кем общается. Их единственная работа — перебросить универсальный конверт <strong>IP-пакета</strong> на один шаг ближе к цели.</p>
      <p>Позже стек разделили на два независимых слоя: <strong>IP</strong> (доставка отдельных пакетов best-effort поверх чего угодно — от оптоволокна до почтовых голубей) и <strong>TCP</strong> на конечных компьютерах (сборка потока по порядку, контрольные суммы и повтор потерянных пакетов). Вся архитектура интернета приобрела форму <strong>песочных часов</strong>: внизу — десятки разных каналов (Wi-Fi, LTE, Ethernet, оптика), вверху — тысячи приложений (HTTP, SSH, видео, игры), а в узкой талии посередине — один простой протокол <strong>IP</strong>. 1 января 1983 года (<em>Flag Day</em>) вся ARPANET официально переключилась со старого NCP на TCP/IP — эту дату считают днём рождения Интернета.</p>
    </section>

    <section class="lesson-section">
      <h2 id="congestion-collapse">Коллапс перегрузки 1986 года и спасение от Вана Якобсона</h2>
      <p>В октябре 1986 года молодой Интернет едва не погиб от собственного успеха. Пропускная способность канала между лабораторией LBL и Университетом Беркли (всего 360 метров, три маршрутизатора) внезапно рухнула с <strong>32 кбит/с до 40 бит/с</strong> — падение в 800 раз. Оборудование было исправно, провода целы, но сеть превратилась в стоячую пробку.</p>
      <p>Инженер <strong>Ван Якобсон</strong> (LBL) разобрал дампы трафика и увидел пугающую петлю положительной обратной связи: ранний TCP 1983 года не знал о перегрузках сети. Каждый компьютер сразу вываливал в канал всё окно пакетов целиком. Буферы роутеров переполнялись и сбрасывали пакеты. Отправители не получали подтверждений (ACK), решали «пакет потерялся» — и отправляли <strong>повторные копии</strong> в ту же забитую трубу, хотя старые копии ещё стояли в очереди. На каждый полезный пакет приходилось по десятку дубликатов.</p>
      <p>В 1988 году Якобсон добавил в TCP элегантный механизм распределённой вежливости без центрального диспетчера — <strong>Congestion Control</strong> (описан в знаменитой статье <em>«Congestion Avoidance and Control»</em>):</p>
      <ul>
        <li><strong>Slow Start (медленный старт):</strong> новое соединение начинает с маленького окна перегрузки (<code>cwnd</code> — 1–10 пакетов) и удваивает его каждый оборот (RTT), быстро прощупывая свободную ёмкость канала.</li>
        <li><strong>Congestion Avoidance (AIMD — аддитивный рост, мультипликативное падение):</strong> достигнув порога <code>ssthresh</code>, отправитель наращивает скорость осторожно (+1 пакет за RTT). Как только потерян пакет (признак переполненного буфера), TCP <strong>мгновенно режет окно вдвое</strong> (или сбрасывает до 1 при жёстком таймауте).</li>
      </ul>
      <p>Характерный «зубчатый» график (пила TCP) спас Интернет от пробок на десятилетия вперёд. Проверьте разницу между 1986 годом и алгоритмом Якобсона в симуляторе ниже.</p>

      <div class="widget-card" id="tcpCongestionWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор коллапса 1986 года и TCP Congestion Control (Slow Start + AIMD)</div>
            <div class="widget-subtitle">Сравните «слепой» TCP 1986 года и алгоритм Вана Якобсона на канале с узким горлышком</div>
          </div>
          <span class="badge badge-emerald" id="tcpBadge">TCP Reno (AIMD)</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-algo="reno">TCP 1988+ (Slow Start + AIMD)</button>
            <button type="button" class="tab-btn" data-algo="collapse1986">TCP 1986 (Без контроля перегрузки)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="tcpPipe">Ёмкость узкого горлышка (пакетов / RTT)</label>
                <span class="calc-field-val" id="tcpPipeVal">24 пак./RTT</span>
              </div>
              <input type="range" id="tcpPipe" min="8" max="48" step="2" value="24" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="tcpRtt">Задержка круга (RTT)</label>
                <span class="calc-field-val" id="tcpRttVal">40 мс</span>
              </div>
              <input type="range" id="tcpRtt" min="10" max="200" step="10" value="40" />
            </div>
          </div>

          <div class="calc-metrics" id="tcpMetrics"></div>

          <div style="margin: 14px 0; padding: 12px; border-radius: 10px; background: var(--bg); border: 1px solid var(--border);">
            <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 8px;">
              Динамика окна отправки (cwnd) за 24 раунда RTT (пунктир = предел канала)
            </div>
            <svg id="tcpChartSvg" viewBox="0 0 700 170" style="width: 100%; height: auto; display: block;" role="img" aria-label="График окна перегрузки TCP по раундам RTT"></svg>
          </div>

          <div class="calc-verdict" id="tcpVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hosts-to-dns">От файла HOSTS.TXT к распределённой книге DNS (1983)</h2>
      <p>Машины понимают числовые IP-адреса вроде <code>192.0.2.44</code>, но людям нужны имена. В 1970-х задачу решали поразительно просто: в Стэнфордском центре NIC (под руководством Элизабет Фейнлер) держали один текстовый файл <strong><code>HOSTS.TXT</code></strong> со списком всех компьютеров сети. Хочешь добавить новый университетский сервер — звонишь по телефону в SRI, его вписывают в файл, а ночью все хосты сети скачивают свежую копию по FTP.</p>
      <p>Когда сеть перевалила за тысячу хостов, плоский файл сломался по трём фронтам: канал до сервера SRI захлёбывался от ночных скачиваний, постоянно случались конфликты одинаковых имён, а правки не успевали доходить до всех. В 1983 году <strong>Пол Мокапетрис</strong> опубликовал RFC 882 и 883, предложив <strong>DNS (Domain Name System)</strong> — глобальную иерархическую базу с делегированием прав и кэшированием по <strong>TTL</strong>.</p>
      <p>Вместо одного хозяина пространство имён нарезали на дерево зон: корень (<code>.</code>) знает только, кто отвечает за домены верхнего уровня (<code>.com</code>, <code>.org</code>, <code>.ru</code>); зона <code>.com</code> знает, какой сервер отвечает за <code>example.com</code>; а владелец <code>example.com</code> сам без звонков в SRI заводит любые поддомены. Пройдите путь реального DNS-запроса в инспекторе ниже.</p>

      <div class="widget-card" id="dnsExplorerWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Трассировщик DNS: как имя превращается в IP-адрес</div>
            <div class="widget-subtitle">Выберите состояние кэша (холодный, тёплый, горячий) — следите за числом сетевых походов и задержкой</div>
          </div>
          <span class="badge badge-cobalt" id="dnsModeBadge">Холодный кэш (4 шага)</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-cache="cold">Холодный кэш (полный обход)</button>
            <button type="button" class="tab-btn" data-cache="tld">В кэше есть TLD (.com)</button>
            <button type="button" class="tab-btn" data-cache="warm">Горячий кэш (TTL не истёк)</button>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px;" id="dnsDomainBar">
            <button type="button" class="btn btn-sm btn-primary" data-dom="api.shop.com">api.shop.com</button>
            <button type="button" class="btn btn-sm btn-secondary" data-dom="docs.kernel.org">docs.kernel.org</button>
            <button type="button" class="btn btn-sm btn-secondary" data-dom="mail.uni.edu">mail.uni.edu</button>
          </div>

          <div id="dnsStepsGrid" style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px;"></div>
          <div class="calc-metrics" id="dnsMetrics"></div>
          <div class="calc-verdict" id="dnsVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="osi-and-bgp">Почему TCP/IP победил стандарт OSI и на чём держится BGP</h2>
      <p>В 1980-х государства Европы, телеком-гиганты и комитет ISO пытались навязать индустрии «правильный» эталонный стандарт <strong>OSI (7 уровней)</strong>. У OSI была политическая поддержка и тысячи страниц спецификаций, а у TCP/IP — работающий бесплатный код внутри университетского 4.2BSD UNIX (1983). Пока комитеты годами согласовывали идеальные документы, программисты уже запускали сервисы на TCP/IP. Дэйв Кларк из IETF в 1992 году сформулировал девиз, объясняющий победу: <em>«Мы отвергаем королей, президентов и голосования. Мы верим в грубый консенсус и работающий код»</em>.</p>

      <div class="widget-card" id="netPillarsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Три архитектурных опоры Интернета: Песочные часы, OSI и BGP</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы увидеть причины решений и их уязвимые места сегодня</div>
          </div>
          <span class="badge badge-accent">1974–1989 → сегодня</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="hourglass">Песочные часы IP</button>
            <button type="button" class="tab-btn" data-tab="osi">TCP/IP против OSI</button>
            <button type="button" class="tab-btn" data-tab="bgp">BGP и доверие сетей</button>
          </div>

          <div class="tab-panel active" data-panel="hourglass">
            <p><strong>Смысл модели:</strong> любая новая технология связи (5G, Starlink) должна лишь научиться переносить IP-пакет — и поверх неё автоматически заработает весь софт мира. Любое новое приложение (TikTok, Zoom) говорит поверх IP — и работает на всех сетях.</p>
            <p><strong>Побочный эффект:</strong> «талия» оказалась настолько жёстко вцементирована в железо всей планеты, что переход с 32-битного <strong>IPv4</strong> (4.3 млрд адресов, закончились!) на 128-битный <strong>IPv6</strong> тянется уже больше 25 лет, а мир живёт на костыле NAT.</p>
          </div>
          <div class="tab-panel" data-panel="osi">
            <p><strong>Почему проиграл OSI:</strong> проектировался сверху вниз комитетами до проверки в бою; был тяжёлым, дорогим для лицензирования и пытался встроить контроль надёжности внутрь самой сети (в духе телефонных компаний).</p>
            <p><strong>Что осталось от OSI:</strong> терминология уровней — инженеры до сих пор называют балансировщики «L4» (транспорт TCP/UDP) и «L7» (приложения HTTP), хотя в реальных сетях работает стек TCP/IP.</p>
          </div>
          <div class="tab-panel" data-panel="bgp">
            <p><strong>Две салфетки 1989 года:</strong> когда Интернет стал объединять независимые коммерческие сети — <em>Автономные системы (AS)</em>, Кирк Лохид и Яков Рехтер буквально на двух салфетках в обед набросали протокол <strong>BGP (Border Gateway Protocol)</strong>. Соседние провайдеры просто объявляют друг другу: «через меня можно дойти до префикса X».</p>
            <p><strong>Побочный эффект:</strong> BGP строили в маленьком кругу учёных, где все верили друг другу на слово. Встроенной криптографической проверки маршрутов не было: до сих пор одна опечатка в конфиге провайдера способна увести мировой трафик в «чёрную дыру» или уронить Facebook/Cloudflare на часы (против этого сегодня постепенно внедряют RPKI).</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по TCP/IP, DNS и BGP</h2>
      <p>Проверьте, как увязаны «глупая сеть», коллапс 1986 года, DNS и протокол BGP.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 8</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Уроку 9</h2>
      <p>К 1989 году глобальный транспорт был готов: IP связывал разные континенты, TCP не давал сети захлебнуться в пробках, BGP склеивал провайдеров, а DNS переводил имена в адреса. Но пользоваться этой сетью всё ещё было неудобно: чтобы добыть документ в другом институте, нужно было знать FTP-сервер, логин, путь к папке и формат файла.</p>
      <p>В том же 1989 году физик ЦЕРНа <strong>Тим Бернерс-Ли</strong> положил поверх TCP/IP и DNS три предельно простые идеи — <strong>URL, HTTP и HTML</strong> — и даже разрешил ссылкам ломаться (<code>404 Not Found</code>). Так началась Всемирная паутина — тема Урока 9.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите реальную аварию продакшена: <em>вы переезжаете на новый IP-адрес сервера и поменяли A-запись в DNS, но часть пользователей ещё два часа стучится на старый выключенный сервер.</em> Почему это происходит и за сколько часов до переезда нужно заранее снизить параметр TTL?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Vinton G. Cerf &amp; Robert E. Kahn — «A Protocol for Packet Network Intercommunication» (IEEE, 1974)</strong> — фундаментальная статья, описавшая архитектуру TCP/IP.</li>
        <li><strong>Van Jacobson — «Congestion Avoidance and Control» (ACM SIGCOMM, 1988)</strong> — разбор коллапса 1986 года и алгоритмов Slow Start / AIMD.</li>
        <li><strong>J. H. Saltzer, D. P. Reed &amp; D. D. Clark — «End-to-End Arguments in System Design» (1984)</strong> — классическая работа о том, почему интеллект нужно выносить на края сети.</li>
        <li><strong>Paul Mockapetris — RFC 882 / RFC 1034 (Domain Names — Concepts and Facilities)</strong> — спецификация иерархической системы DNS.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. TCP Congestion Collapse (1986) vs Van Jacobson AIMD Simulator */
    const tcpWidget = rootEl.querySelector('#tcpCongestionWidget');
    if (tcpWidget) {
      const algoBtns = tcpWidget.querySelectorAll('.tab-btn');
      const pipeSlider = tcpWidget.querySelector('#tcpPipe');
      const rttSlider = tcpWidget.querySelector('#tcpRtt');
      const pipeVal = tcpWidget.querySelector('#tcpPipeVal');
      const rttVal = tcpWidget.querySelector('#tcpRttVal');
      const badgeEl = tcpWidget.querySelector('#tcpBadge');
      const metricsEl = tcpWidget.querySelector('#tcpMetrics');
      const svgEl = tcpWidget.querySelector('#tcpChartSvg');
      const verdictEl = tcpWidget.querySelector('#tcpVerdict');

      let algo = 'reno';

      function renderTcp() {
        const pipeCap = Number(pipeSlider.value); // packets per RTT
        const rttMs = Number(rttSlider.value); // ms
        pipeVal.textContent = `${pipeCap} пак./RTT`;
        rttVal.textContent = `${rttMs} мс`;

        const rounds = 24;
        const series = []; // { cwnd, goodput, retrans }

        if (algo === 'reno') {
          let cwnd = 2;
          let ssthresh = Math.max(8, Math.round(pipeCap * 0.85));
          for (let r = 1; r <= rounds; r++) {
            const sent = cwnd;
            const lost = sent > pipeCap;
            const goodput = lost ? pipeCap * 0.88 : Math.min(sent, pipeCap);
            const retrans = lost ? sent - pipeCap : 0;
            series.push({ r, cwnd: sent, goodput, retrans, lost });

            if (lost) {
              ssthresh = Math.max(4, Math.floor(cwnd / 2));
              cwnd = ssthresh; // Fast Recovery (Reno sawtooth)
            } else if (cwnd < ssthresh) {
              cwnd = Math.min(cwnd * 2, pipeCap + 4);
            } else {
              cwnd = cwnd + 1; // Additive Increase
            }
          }
        } else {
          // 1986 TCP without congestion control: blasts max window & aggressively retransmits
          let backlog = 0;
          const fixedWin = Math.max(pipeCap + 12, Math.round(pipeCap * 1.8));
          for (let r = 1; r <= rounds; r++) {
            const sent = fixedWin + backlog;
            const overflow = Math.max(0, sent - pipeCap);
            // Congestion collapse: duplicate retransmits drown useful packets
            const collapseFactor = Math.max(0.06, 1 / (1 + (r * 0.55)));
            const goodput = Math.max(0.5, pipeCap * collapseFactor);
            backlog = Math.min(pipeCap * 2.2, Math.round(overflow * 0.45));
            series.push({ r, cwnd: Math.min(pipeCap * 2.6, sent), goodput, retrans: sent - goodput, lost: true });
          }
        }

        const avgGoodputPkts = series.reduce((s, p) => s + p.goodput, 0) / rounds;
        const avgSentPkts = series.reduce((s, p) => s + p.cwnd, 0) / rounds;
        const efficiencyPct = Math.min(100, Math.round((avgGoodputPkts / pipeCap) * 100));
        const wastePct = Math.max(0, Math.round(((avgSentPkts - avgGoodputPkts) / avgSentPkts) * 100));
        // 1 packet ~ 1500 bytes = 12 000 bits
        const goodputMbps = ((avgGoodputPkts * 12000) / (rttMs / 1000)) / 1e6;

        badgeEl.className = algo === 'reno' ? 'badge badge-emerald' : 'badge badge-rose';
        badgeEl.textContent = algo === 'reno' ? 'TCP 1988+ · Пила AIMD' : 'TCP 1986 · Коллапс!';

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Полезный поток (Goodput)</div>
            <div class="metric-value">${goodputMbps.toFixed(2)} Мбит/с</div>
            <div class="metric-hint">${avgGoodputPkts.toFixed(1)} из ${pipeCap} пак./RTT</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Использование канала</div>
            <div class="metric-value">${efficiencyPct}%</div>
            <div class="metric-hint">RTT: ${rttMs} мс</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Мусорные повторы</div>
            <div class="metric-value">${wastePct}%</div>
            <div class="metric-hint">доля потерянных/дублей</div>
          </div>
        `;

        // Draw SVG chart
        const W = 700;
        const H = 170;
        const padL = 36;
        const padR = 16;
        const padT = 16;
        const padB = 26;
        const maxY = Math.max(pipeCap * 1.4, ...series.map((p) => p.cwnd)) * 1.08;
        const xOf = (idx) => padL + (idx / (rounds - 1)) * (W - padL - padR);
        const yOf = (val) => H - padB - (val / maxY) * (H - padT - padB);

        const capY = yOf(pipeCap);
        const cwndPoints = series.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.cwnd).toFixed(1)}`).join(' ');
        const goodPoints = series.map((p, i) => `${xOf(i).toFixed(1)},${yOf(p.goodput).toFixed(1)}`).join(' ');

        const lossDots = series
          .map((p, i) =>
            p.lost
              ? `<circle cx="${xOf(i).toFixed(1)}" cy="${yOf(p.cwnd).toFixed(1)}" r="3.5" fill="var(--rose)" />`
              : ''
          )
          .join('');

        svgEl.innerHTML = `
          <line x1="${padL}" y1="${H - padB}" x2="${W - padR}" y2="${H - padB}" stroke="var(--border-strong)" stroke-width="1" />
          <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${H - padB}" stroke="var(--border-strong)" stroke-width="1" />
          <line x1="${padL}" y1="${capY.toFixed(1)}" x2="${W - padR}" y2="${capY.toFixed(1)}" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="5 4" />
          <text x="${W - padR - 4}" y="${(capY - 5).toFixed(1)}" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5" text-anchor="end">Предел трубы (${pipeCap} пак./RTT)</text>

          <polyline fill="none" stroke="${algo === 'reno' ? 'var(--cobalt)' : 'var(--rose)'}" stroke-width="2.5" points="${cwndPoints}" />
          <polyline fill="none" stroke="var(--emerald)" stroke-width="2" stroke-dasharray="3 2" points="${goodPoints}" />
          ${lossDots}

          <text x="${padL}" y="${H - 6}" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">RTT 1</text>
          <text x="${W / 2}" y="${H - 6}" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10" text-anchor="middle">RTT 12</text>
          <text x="${W - padR}" y="${H - 6}" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10" text-anchor="end">RTT 24</text>
          <text x="${padL + 6}" y="${padT + 10}" fill="var(--emerald)" font-family="var(--font-mono)" font-size="10.5">--- Полезный goodput</text>
          <text x="${padL + 165}" y="${padT + 10}" fill="${algo === 'reno' ? 'var(--cobalt)' : 'var(--rose)'}" font-family="var(--font-mono)" font-size="10.5">— Окно отправки (cwnd)</text>
        `;

        verdictEl.innerHTML =
          algo === 'reno'
            ? `<strong>Пила Вана Якобсона:</strong> соединение стартует с 2 пакетов (Slow Start), быстро находит потолок ${pipeCap} пак./RTT, при первой потере (красная точка) вдвое сбавляет темп и снова плавно растёт. Итог: ${efficiencyPct}% полезной загрузки и всего ~${wastePct}% повторов.`
            : `<strong>Коллапс 1986 года:</strong> без снижения окна отправитель шлёт в забитый канал всё больше дубликатов (красная линия улетает выше предела), а полезный goodput (зелёный пунктир) проваливается к нулю (${wastePct}% канала съедено бессмысленными повторами).`;
      }

      algoBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          algo = btn.dataset.algo;
          algoBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderTcp();
        });
      });
      pipeSlider.addEventListener('input', renderTcp);
      rttSlider.addEventListener('input', renderTcp);
      renderTcp();
    }

    /* 2. Interactive DNS Hierarchy Explorer */
    const dnsWidget = rootEl.querySelector('#dnsExplorerWidget');
    if (dnsWidget) {
      const domains = {
        'api.shop.com': { tld: '.com', ns: 'ns1.shop.com', ip: '203.0.113.42', ttl: '300 с' },
        'docs.kernel.org': { tld: '.org', ns: 'ns1.kernel.org', ip: '198.51.100.17', ttl: '3600 с' },
        'mail.uni.edu': { tld: '.edu', ns: 'dns.uni.edu', ip: '192.0.2.88', ttl: '600 с' }
      };

      const cacheBtns = dnsWidget.querySelectorAll('.tab-btn');
      const domBtns = dnsWidget.querySelectorAll('#dnsDomainBar button');
      const modeBadge = dnsWidget.querySelector('#dnsModeBadge');
      const gridEl = dnsWidget.querySelector('#dnsStepsGrid');
      const metricsEl = dnsWidget.querySelector('#dnsMetrics');
      const verdictEl = dnsWidget.querySelector('#dnsVerdict');

      let cacheMode = 'cold';
      let currentDom = 'api.shop.com';

      function renderDns() {
        const d = domains[currentDom];
        const steps = [
          {
            title: '1. Рекурсивный резолвер',
            sub: 'Провайдер / 1.1.1.1 / 8.8.8.8',
            active: true,
            hit: cacheMode === 'warm',
            ms: 8
          },
          {
            title: '2. Корневой сервер (.)',
            sub: `Ответ: иди в зону ${d.tld}`,
            active: cacheMode === 'cold',
            hit: false,
            ms: 28
          },
          {
            title: `3. TLD-сервер (${d.tld})`,
            sub: `Ответ: NS → ${d.ns}`,
            active: cacheMode === 'cold' || cacheMode === 'tld',
            hit: false,
            ms: 34
          },
          {
            title: `4. Авторитетный (${d.ns})`,
            sub: `A → ${d.ip} (TTL ${d.ttl})`,
            active: cacheMode !== 'warm',
            hit: cacheMode !== 'warm',
            ms: 42
          }
        ];

        const activeSteps = steps.filter((s) => s.active);
        const totalMs = activeSteps.reduce((sum, s) => sum + s.ms, 0);
        const udpPairs = activeSteps.length;

        modeBadge.textContent =
          cacheMode === 'cold'
            ? 'Холодный кэш (4 запроса)'
            : cacheMode === 'tld'
            ? 'Тёплый кэш TLD (3 запроса)'
            : 'Горячий кэш (1 запрос)';

        gridEl.innerHTML = steps
          .map((st) => {
            const border = st.hit
              ? 'var(--emerald)'
              : st.active
              ? 'var(--accent)'
              : 'var(--border)';
            const bg = st.hit
              ? 'var(--emerald-soft)'
              : st.active
              ? 'var(--accent-soft)'
              : 'var(--bg)';
            const opacity = st.active ? '1' : '0.45';
            const badgeTxt = !st.active ? 'Пропущен (кэш)' : st.hit ? `Ответ: ${d.ip}` : `+${st.ms} мс`;
            return `
              <div style="padding: 11px 10px; border-radius: 8px; border: 1.5px solid ${border}; background: ${bg}; opacity: ${opacity};">
                <div style="font-weight: 700; font-size: 12.5px; color: var(--text);">${st.title}</div>
                <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-secondary); margin-top: 4px;">${st.sub}</div>
                <div style="font-family: var(--font-mono); font-size: 10.5px; color: var(--accent); margin-top: 6px; font-weight: 700;">${badgeTxt}</div>
              </div>
            `;
          })
          .join('');

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Итоговый IP-адрес</div>
            <div class="metric-value" style="font-size: 16px;">${d.ip}</div>
            <div class="metric-hint">домен: ${currentDom}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Задержка резолва</div>
            <div class="metric-value">${totalMs} мс</div>
            <div class="metric-hint">сетевых хопов: ${udpPairs}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Время жизни в кэше</div>
            <div class="metric-value">${d.ttl}</div>
            <div class="metric-hint">параметр TTL записи</div>
          </div>
        `;

        verdictEl.innerHTML =
          cacheMode === 'warm'
            ? `<strong>Сила кэширования DNS:</strong> резолвер уже держит <code>${currentDom} → ${d.ip}</code> в памяти (пока не истекли ${d.ttl}). Корневые и TLD-серверы планеты вообще не потревожены — именно так DNS выдерживает миллиарды запросов в секунду.`
            : cacheMode === 'tld'
            ? `<strong>Типичный случай в сети:</strong> адреса серверов зоны <code>${d.tld}</code> почти всегда лежат в кэше резолвера на сутки. Остаётся спросить TLD и авторитетный сервер <code>${d.ns}</code> (~${totalMs} мс).`
            : `<strong>Полный иерархический обход:</strong> если кэш пуст, резолвер идёт сверху вниз — корень <code>(.)</code> → <code>${d.tld}</code> → <code>${d.ns}</code>. Зато ни один сервер на Земле не обязан хранить все домены мира, как старый <code>HOSTS.TXT</code>.`;
      }

      cacheBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          cacheMode = btn.dataset.cache;
          cacheBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderDns();
        });
      });

      domBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentDom = btn.dataset.dom;
          domBtns.forEach((b) => {
            b.classList.toggle('btn-primary', b === btn);
            b.classList.toggle('btn-secondary', b !== btn);
          });
          renderDns();
        });
      });

      renderDns();
    }

    /* 3. Net Pillars Tabs */
    const pillarsWidget = rootEl.querySelector('#netPillarsWidget');
    if (pillarsWidget) {
      const buttons = pillarsWidget.querySelectorAll('.tab-btn');
      const panels = pillarsWidget.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 4. Quiz (answers distributed: [3, 1, 2, 0, 1, 3]) */
    const quizData = [
      {
        q: '1. Что означает принцип «песочных часов» с узкой талией IP в архитектуре Интернета?',
        options: [
          'Что скорость Интернета ограничена шириной одного трансатлантического кабеля',
          'Что все веб-сайты обязаны использовать одинаковый дизайн и шрифты',
          'Что каждый IP-пакет автоматически удаляется через ровно один час',
          'Что один простой сетевой протокол (IP) связывает множество разных физических каналов внизу (Wi-Fi, оптика, 5G) и тысячи приложений наверху (HTTP, SSH, игры)'
        ],
        answer: 3,
        explanation: 'Узкая талия IP позволила физическим сетям и прикладным протоколам развиваться совершенно независимо друг от друга.'
      },
      {
        q: '2. Что стало непосредственной причиной коллапса перегрузки Интернета в октябре 1986 года (падение канала с 32 кбит/с до 40 бит/с)?',
        options: [
          'Физический обрыв кабеля между двумя университетами',
          'Отсутствие контроля перегрузки в раннем TCP: хосты заваливали переполненную сеть бесконечными повторными копиями пакетов, вытесняя полезный трафик',
          'Вирусная DDoS-атака с миллионов домашних компьютеров',
          'Переполнение файла HOSTS.TXT на сервере в Стэнфорде'
        ],
        answer: 1,
        explanation: 'Без снижения скорости при потерях отправители усугубляли пробку собственными ретрансмитами. Ван Якобсон разорвал эту петлю в 1988 году.'
      },
      {
        q: '3. Как алгоритм TCP Congestion Control (AIMD) Вана Якобсона реагирует на потерю пакета, сигнализирующую о перегрузке?',
        options: [
          'Удваивает скорость отправки, чтобы «пробить» очередь на маршрутизаторе',
          'Немедленно разрывает TCP-соединение и просит пользователя перезагрузить роутер',
          'Резко сокращает окно отправки (вдвое при быстром восстановлении), а затем снова наращивает его осторожно по шагу за RTT',
          'Переключает трафик с IP на протокол DNS'
        ],
        answer: 2,
        explanation: 'Мультипликативное падение быстро разгружает переполненные буферы, а аддитивный рост позволяет множеству потоков справедливо делить общую полосу.'
      },
      {
        q: '4. Почему в 1983 году пришлось заменить централизованный текстовый файл HOSTS.TXT на распределённую систему DNS?',
        options: [
          'Плоский файл перестал масштабироваться: скачивание его копий забивало сервер SRI, возникали конфликты имён, а администрирование в одной точке не поспевало за ростом сети',
          'Потому что текстовые файлы не поддерживались в операционной системе UNIX',
          'Потому что файл HOSTS.TXT не мог хранить IP-адреса длиннее 8 бит',
          'Потому что корпорация AT&T запатентовала расширение .TXT'
        ],
        answer: 0,
        explanation: 'DNS решила проблему через делегирование зон ответственности (корень → TLD → владелец домена) и агрессивное кэширование ответов по TTL.'
      },
      {
        q: '5. Почему в реальных сетях победил стек TCP/IP, а не поддержанный правительствами и корпорациями 7-уровневый стандарт OSI?',
        options: [
          'TCP/IP был в 7 раз быстрее за счёт отсутствия заголовков в пакетах',
          'TCP/IP раньше дал простой, бесплатный и работающий код (в 4.2BSD UNIX), пока комитеты OSI годами спорили о громоздких спецификациях',
          'Стандарт OSI вообще не умел передавать данные по проводам Ethernet',
          'В TCP/IP изначально была встроена защита от всех сетевых атак и шифрование'
        ],
        answer: 1,
        explanation: '«Грубый консенсус и работающий код» победили идеальный бумажный стандарт. Учебная модель OSI осталась только как удобный словарь уровней (L4, L7).'
      },
      {
        q: '6. Какая врождённая слабость протокола BGP (1989) до сих пор периодически приводит к глобальным сбоям маршрутизации в Интернете?',
        options: [
          'BGP умеет соединять не более 256 автономных систем во всём мире',
          'BGP работает исключительно поверх спутниковых каналов связи',
          'BGP требует ручного перезапуска всех маршрутизаторов планеты каждый день',
          'BGP изначально строился на взаимном доверии провайдеров без криптографической проверки объявленных маршрутов, поэтому опечатка или атака (BGP hijack) может увести чужой трафик'
        ],
        answer: 3,
        explanation: 'Протокол создавался для небольшого доверенного круга сетей. Чтобы закрыть эту дыру, сегодня провайдеры внедряют криптографическую валидацию маршрутов RPKI.'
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
