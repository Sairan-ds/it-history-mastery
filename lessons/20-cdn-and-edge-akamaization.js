window.ITH_LESSONS['20-cdn-and-edge-akamaization'] = {
  lead: 'В 1995 году Тим Бернерс-Ли предсказал, что веб задохнётся от собственной популярности: тысячи людей с разных континентов тянут одну и ту же картинку из одного сервера. Спасли интернет теория алгоритмов из MIT и физика оптоволокна.',
  html: `
    <section class="lesson-section">
      <h2 id="flash-crowd-wall">Стена 1998 года: эффект Slashdot и потолок скорости света</h2>
      <p>В конце 1990-х интернет перестал быть клубом университетов. Когда на популярном портале новостей появлялась ссылка на небольшой сайт (это явление прозвали <strong>«эффектом Slashdot»</strong>, или <em>flash crowd</em> — «флеш-толпа»), сервер сайта ложился за пару минут. В 1998 году выход трейлера «Звёздных войн» и онлайн-трансляция модного показа Victoria's Secret буквально положили магистральные каналы и серверы организаторов.</p>
      <p>Проблема состояла из двух неразрывно связанных стен:</p>
      <ul>
        <li><strong>Узкое горлышко центрального сервера (Origin).</strong> Если 500 000 человек одновременно скачивают видеоролик размером 10 МБ с одного дата-центра в Калифорнии, требуется канал в сотни гигабит в секунду. Покупать такой канал на весь год ради одного пикового часа экономически абсурдно.</li>
        <li><strong>Скорость света в стекле.</strong> Даже если поставить в Калифорнии самый быстрый сервер с Redis и Nginx (Уроки 18–19), свет в оптоволокне идёт в ~1.47 раза медленнее, чем в вакууме — около <strong>200 000 км/с</strong>. До Токио по кабелю примерно 9 000 км, значит один круговой проход пакета (RTT) физически не может быть короче 90 миллисекунд, а с учётом маршрутизаторов и непрямой прокладки кабелей выходит <strong>140–180 мс</strong>. TCP-рукопожатие + TLS + HTTP-запрос с десятком картинок растягивают открытие страницы на секунды.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки 1995–1998 годов</div>
        <p><strong>Попытка 1: зеркала вручную (Mirror Sites).</strong> Сайты вывешивали список ссылок «Скачать из США / Германии / Японии». Пользователи кликали наугад, зеркала отставали, а веб-страницы с сотней мелких иконок так не раздашь.</p>
        <p><strong>Попытка 2: кэширующие прокси у провайдеров (Squid).</strong> Провайдеры ставили у себя кэш-серверы, но при добавлении или поломке одного прокси в пуле классическая формула <code>hash(url) % N</code> перемешивала почти все ключи — и промахи снова обрушивались на Origin.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="consistent-hashing-akamai">Прорыв из MIT: консистентное хеширование и Akamai (1998)</h2>
      <p>В 1995 году создатель веба <strong>Тим Бернерс-Ли</strong> зашёл в гости к профессору прикладной математики MIT <strong>Тому Лейтону</strong> и описал «заторможенность интернета»: рано или поздно популярные сайты забьют каналы. Лейтон, аспирант <strong>Дэнни Левин</strong> и коллеги (Дэвид Каргер, Эрик Леман) взялись за математическую сторону задачи.</p>
      <p>В 1997 году на конференции STOC вышла их статья <em>«Consistent Hashing and Random Trees»</em>. Они придумали <strong>консистентное хеширование</strong>: и серверы кэша, и URL-адреса картинок отображаются хэш-функцией на одно воображаемое кольцо от <code>0</code> до <code>2³² − 1</code>. Каждый файл хранится на ближайшем сервере по часовой стрелке. Если один из 100 серверов падает или добавляется новый, переезжает лишь около <strong>1% объектов</strong>, а остальные 99% остаются на своих местах. (Спустя шесть лет эту же математику заберут Memcached, Amazon Dynamo и Apache Cassandra.)</p>
      <p>В 1998 году Лейтон и Левин основали компанию <strong>Akamai</strong> и перевернули экономику доставки контента. Вместо того чтобы строить три гигантских дата-центра, они начали договариваться с тысячами локальных интернет-провайдеров (ISP) по всему миру: «Мы бесплатно поставим нашу стойку серверов прямо в вашей сети. Вы сэкономите миллионы на платном транзитном трафике до США, а ваши абоненты получат мгновенный интернет».</p>
      <p>Крупные сайты начали «акамаизировать» ссылки на тяжёлые картинки, скрипты и видео — переводить их на сеть узлов на краю сети (<strong>Edge / PoP — Point of Presence</strong>). В 2001 году, когда на новостные сайты 11 сентября обрушился беспрецедентный трафик, многие Origin-серверы легли, а сайты за Akamai выстояли. В тот же день Дэнни Левин погиб на борту рейса 11, но созданная им архитектура стала фундаментом всего современного интернета.</p>

      <div class="widget-card" id="cdnCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор скорости света и разгрузки Origin через CDN</div>
            <div class="widget-subtitle">Задайте расстояние до сервера, пик флеш-толпы и Hit Rate на краю сети</div>
          </div>
          <span class="badge badge-emerald" id="cdnGainBadge">Ускорение RTT: ×10</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cdnDist">Расстояние клиент ↔ Origin (км)</label>
                <span class="calc-field-val" id="cdnDistVal">8 000 км (Атлантика / Азия)</span>
              </div>
              <input type="range" id="cdnDist" min="500" max="15000" step="500" value="8000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cdnRps">Пик флеш-толпы (RPS)</label>
                <span class="calc-field-val" id="cdnRpsVal">30 000 RPS</span>
              </div>
              <input type="range" id="cdnRps" min="1000" max="100000" step="1000" value="30000" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cdnSizeKb">Средний размер ответа (КБ)</label>
                <span class="calc-field-val" id="cdnSizeKbVal">120 КБ</span>
              </div>
              <input type="range" id="cdnSizeKb" min="10" max="1000" step="10" value="120" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="cdnHit">CDN Cache Hit Rate (%)</label>
                <span class="calc-field-val" id="cdnHitVal">95%</span>
              </div>
              <input type="range" id="cdnHit" min="0" max="99" step="1" value="95" />
            </div>
          </div>
          <div class="calc-metrics" id="cdnMetrics"></div>
          <div class="calc-verdict" id="cdnVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="how-cdn-works">Как запрос попадает в ближайший PoP и что происходит при промахе</h2>
      <p>Как браузер пользователя в Алматы или Берлине узнаёт, что ему нужно идти именно на сервер CDN в соседнем квартале, а не в Вирджинию? Для этого работают два сетевых механизма:</p>
      <ul>
        <li><strong>GeoDNS (подход раннего Akamai).</strong> Авторитативный DNS-сервер CDN смотрит на IP-адрес рекурсивного резолвера пользователя (или расширение EDNS Client Subnet) и возвращает IP ближайшего живого узла PoP с учётом его текущей загрузки.</li>
        <li><strong>BGP Anycast (подход Cloudflare, Fastly).</strong> Сотни дата-центров по всей планете анонсируют по протоколу BGP <em>один и тот же IP-адрес</em>. Маршрутизаторы интернета сами направляют пакеты по кратчайшему сетевому пути до ближайшего рабочего PoP. Если узел в одном городе отключается, BGP автоматически уводит трафик на соседний.</li>
      </ul>
      <p>Кликните по узлам схемы ниже, чтобы увидеть полный путь запроса от пользователя до Origin.</p>

      <div class="widget-card" id="cdnArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия CDN: от BGP Anycast до Origin Shield</div>
            <div class="widget-subtitle">Нажмите на любой слой доставки, чтобы разобрать его механику и цену</div>
          </div>
          <span class="badge badge-cobalt">Edge → Shield → Origin</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 205" role="img" aria-label="Архитектура доставки контента через CDN">
              <defs>
                <marker id="l20Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="154" y1="102" x2="206" y2="102" marker-end="url(#l20Arrow)" />
                <line class="svg-arrow" x1="382" y1="102" x2="434" y2="102" marker-end="url(#l20Arrow)" />
                <line class="svg-arrow" x1="584" y1="102" x2="628" y2="102" marker-end="url(#l20Arrow)" />
              </g>

              <text x="180" y="90" text-anchor="middle" fill="var(--emerald)" font-family="var(--font-mono)" font-size="10">~8 мс</text>
              <text x="408" y="90" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">MISS 5%</text>
              <text x="606" y="90" text-anchor="middle" fill="var(--cobalt)" font-family="var(--font-mono)" font-size="10">1 раз</text>

              <g class="svg-node active" data-cnode="user" tabindex="0">
                <rect x="18" y="54" width="136" height="96" rx="10" />
                <text class="node-label" x="86" y="92" text-anchor="middle">Пользователь</text>
                <text class="node-sub" x="86" y="112" text-anchor="middle">Anycast / GeoDNS</text>
              </g>

              <g class="svg-node" data-cnode="edge" tabindex="0">
                <rect x="208" y="42" width="174" height="120" rx="10" />
                <text class="node-label" x="295" y="76" text-anchor="middle">Edge PoP (у ISP)</text>
                <text class="node-sub" x="295" y="96" text-anchor="middle">TLS-терминация</text>
                <text class="node-sub" x="295" y="114" text-anchor="middle">Кэш + DDoS WAF</text>
                <text class="node-sub" x="295" y="132" text-anchor="middle">Edge Workers</text>
              </g>

              <g class="svg-node" data-cnode="shield" tabindex="0">
                <rect x="436" y="54" width="148" height="96" rx="10" />
                <text class="node-label" x="510" y="90" text-anchor="middle">Origin Shield</text>
                <text class="node-sub" x="510" y="110" text-anchor="middle">Схлопывание MISS</text>
                <text class="node-sub" x="510" y="126" text-anchor="middle">от 300 PoP в 1</text>
              </g>

              <g class="svg-node" data-cnode="origin" tabindex="0">
                <rect x="630" y="54" width="132" height="96" rx="10" />
                <text class="node-label" x="696" y="92" text-anchor="middle">Origin (ЦОД)</text>
                <text class="node-sub" x="696" y="112" text-anchor="middle">S3 / Бэкенд</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="cdnInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="from-static-to-edge">От картинок к защите от DDoS и вычислениям на краю (Edge)</h2>
      <p>Раз уж CDN-провайдеры (Akamai, Cloudflare, Fastly, Amazon CloudFront, а для видео — <strong>Netflix Open Connect</strong> с серверами прямо в стойках провайдеров) поставили сотни тысяч машин по всей планете и перехватили входной трафик, поверх них быстро выросли две новые функции:</p>
      <ul>
        <li><strong>Поглощение DDoS-атак.</strong> Ботнет на 500 Гбит/с мгновенно убьёт канал обычного дата-центра. Но когда трафик размазывается по 300 Anycast-точкам с суммарной пропускной способностью в сотни терабит в секунду, DDoS просто гасится на ближайшем Edge-узле, не доходя до Origin.</li>
        <li><strong>Edge Computing (Cloudflare Workers, Fastly Compute).</strong> Если на краю сети уже терминируется TLS и крутится лёгкий движок V8/WebAssembly (запуск изолята за миллисекунду вместо тяжёлого контейнера), там можно прямо в 10 мс от пользователя проверять JWT-токены, делать A/B-тесты, редиректы и собирать куски HTML.</li>
      </ul>
      <h3>Побочный эффект: головная боль инвалидации и «разделённый интернет»</h3>
      <p>Как и локальный кэш в Redis, глобальный CDN принёс две острые проблемы. Первая — <strong>мгновенный сброс кэша по всей планете (cache purge)</strong>: если на сайте опубликовали ошибочную цену, очистить 300 точек присутствия за секунду — сложная распределённая задача (к тому же любой забытый заголовок <code>Cache-Control: public</code> на приватной странице с чужим профилем превращается в тяжёлую утечку данных). Вторая — <strong>централизация края</strong>: баг в одном конфиге Cloudflare или Fastly сегодня способен за минуту выключить половину крупных сайтов мира.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как физика оптоволокна, консистентное хеширование и маршрутизация Anycast складываются в архитектуру CDN.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 20</div>
            <div class="widget-subtitle">6 вопросов про физику сети, Akamai и край интернета</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к следующему уроку</h2>
      <p>CDN забрал на себя статику, видео и защиту периметра. Но динамические запросы — корзина, оплата, личный кабинет, поиск — всё равно прилетали в основной дата-центр. И там упёрлись в предел одной машины: покупать сервер вдвое мощнее стало стоить в четыре раза дороже, а попытка поставить второй сервер рядом внезапно ломала авторизацию пользователей.</p>
      <p>В <strong>Уроке 21</strong> разберём переход от одного «суперсервера» к фермам машин, появление балансировщиков (HAProxy, Envoy, Google Maglev) и рождение stateless-веба.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите реальный баг безопасности: <em>инженер настроил CDN перед сайтом, чтобы ускорить загрузку, и добавил правило «кэшировать все GET-запросы с путём <code>/api/</code> на 5 минут». Через 10 минут пользователи начали видеть в личном кабинете чужие имена и заказы. Почему это произошло и какие два HTTP-заголовка (<code>Cache-Control</code> / <code>Vary</code>) защищают от такой аварии?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>David Karger et al. — «Consistent Hashing and Random Trees: Distributed Caching Protocols for Relieving Hot Spots on the World Wide Web» (STOC, 1997)</strong> — математическая основа Akamai и распределённого кэширования.</li>
        <li><strong>Erik Nygren, Ramesh K. Sitaraman, Jennifer Sun — «The Akamai Network: A Platform for High-Performance Internet Applications» (ACM SIGOPS, 2010)</strong> — подробное описание глобальной сети доставки контента и маршрутизации.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Speed-of-Light RTT & CDN Hit-Rate Calculator */
    const calcWidget = rootEl.querySelector('#cdnCalcWidget');
    if (calcWidget) {
      const distEl = calcWidget.querySelector('#cdnDist');
      const rpsEl = calcWidget.querySelector('#cdnRps');
      const sizeEl = calcWidget.querySelector('#cdnSizeKb');
      const hitEl = calcWidget.querySelector('#cdnHit');

      const distVal = calcWidget.querySelector('#cdnDistVal');
      const rpsVal = calcWidget.querySelector('#cdnRpsVal');
      const sizeVal = calcWidget.querySelector('#cdnSizeKbVal');
      const hitVal = calcWidget.querySelector('#cdnHitVal');
      const gainBadge = calcWidget.querySelector('#cdnGainBadge');
      const metricsEl = calcWidget.querySelector('#cdnMetrics');
      const verdictEl = calcWidget.querySelector('#cdnVerdict');

      function renderCdnCalc() {
        const distKm = Number(distEl.value);
        const rps = Number(rpsEl.value);
        const sizeKb = Number(sizeEl.value);
        const hitPct = Number(hitEl.value);

        const distTag = distKm <= 2000 ? 'внутри региона' : distKm <= 7000 ? 'через континент' : 'между континентами';
        distVal.textContent = `${distKm.toLocaleString('ru-RU')} км (${distTag})`;
        rpsVal.textContent = `${rps.toLocaleString('ru-RU')} RPS`;
        sizeVal.textContent = `${sizeKb} КБ`;
        hitVal.textContent = `${hitPct}%`;

        // Speed of light in fiber ~200 km/ms; real cable path factor ~1.35 + router hops ~10ms
        const originRttMs = Math.round((2 * distKm * 1.35) / 200 + 10);
        // Nearest Edge PoP ~40 km away
        const edgeRttMs = 8;

        // First byte (TCP 1 RTT + TLS 1.3 1 RTT + HTTP 1 RTT = 3 RTT)
        const originTtfbMs = originRttMs * 3 + 15;
        const edgeTtfbMs = edgeRttMs * 3 + 4;
        const rttSpeedup = originTtfbMs / edgeTtfbMs;

        // Bandwidth in Gbps (bytes * 8 / 1e9)
        const totalGbps = (rps * sizeKb * 1024 * 8) / 1e9;
        const originRps = Math.round(rps * (1 - hitPct / 100));
        const originGbps = totalGbps * (1 - hitPct / 100);

        gainBadge.textContent = `Быстрее старт: ×${rttSpeedup.toFixed(1)}`;
        gainBadge.className = `badge ${hitPct >= 85 ? 'badge-emerald' : 'badge-accent'}`;

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Задержка до Origin vs Edge</div>
            <div class="metric-value" style="font-size: 16px;">${originRttMs} мс → <span style="color: var(--emerald);">${edgeRttMs} мс</span></div>
            <div class="metric-hint">TTFB (TCP+TLS+HTTP): ${originTtfbMs} мс → ${edgeTtfbMs} мс</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Канал на Origin</div>
            <div class="metric-value" style="color: ${originGbps > 10 ? 'var(--rose)' : 'var(--emerald)'};">${originGbps.toFixed(2)} Гбит/с</div>
            <div class="metric-hint">из общих ${totalGbps.toFixed(1)} Гбит/с</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Долетает RPS до Origin</div>
            <div class="metric-value">${originRps.toLocaleString('ru-RU')}</div>
            <div class="metric-hint">срезано краем: ${hitPct}%</div>
          </div>
        `;

        verdictEl.innerHTML = `<strong>Физика и экономика:</strong> даже на бесконечном CPU Origin на расстоянии ${distKm.toLocaleString('ru-RU')} км не ответит быстрее <strong>${originTtfbMs} мс</strong> из-за скорости света в стекле. Ближайший PoP завершает TLS-рукопожатие за <strong>${edgeTtfbMs} мс</strong> (в ${rttSpeedup.toFixed(1)}× быстрее), а при Hit Rate ${hitPct}% канал до центрального ЦОД сжимается с <strong>${totalGbps.toFixed(1)} Гбит/с</strong> до <strong>${originGbps.toFixed(2)} Гбит/с</strong>.`;
      }

      [distEl, rpsEl, sizeEl, hitEl].forEach((el) => el.addEventListener('input', renderCdnCalc));
      renderCdnCalc();
    }

    /* 2. CDN Architecture SVG Inspector */
    const archWidget = rootEl.querySelector('#cdnArchWidget');
    if (archWidget) {
      const nodes = archWidget.querySelectorAll('.svg-node');
      const inspector = archWidget.querySelector('#cdnInspector');

      const infoMap = {
        user: {
          title: 'Клиент и маршрутизация к ближайшему узлу',
          badge: 'GeoDNS или BGP Anycast',
          role: 'Первый шаг — не допустить, чтобы пакет вообще улетел через океан. Браузер резолвит домен и попадает на ближайший живой узел CDN.',
          how: 'При GeoDNS умный DNS-сервер отдаёт локальный IP города; при BGP Anycast все 300 дата-центров делят один IP, а маршрутизаторы провайдеров сами выбирают ближайший путь.',
          effect: 'Пользователь подключается по TCP и проходит TLS-рукопожатие за 8–15 мс вместо 200–400 мс, даже если запрос потом окажется динамическим и пойдёт на Origin по прогретому соединению.'
        },
        edge: {
          title: 'Edge PoP (точка присутствия прямо внутри сети провайдера)',
          badge: 'Сотни городов мира',
          role: 'Хранит горячую статику (видео, картинки, JS/CSS), сжимает ответы (Brotli/Gzip), гасит DDoS на входе и исполняет лёгкий код Edge Workers.',
          how: 'Внутри крупного PoP стоят десятки серверов; выбор нужной машины под конкретный URL идёт по консистентному хешированию, чтобы не дублировать файлы и не терять кэш при перезагрузке узла.',
          effect: 'Провайдер (ISP) экономит деньги на платном внешнем канале, поэтому с радостью размещает стойки CDN (например, Netflix Open Connect) в своей серверной.'
        },
        shield: {
          title: 'Origin Shield (промежуточный кэш-щит)',
          badge: 'Защита от 300 одновременных MISS',
          role: 'Когда выходит новый ролик или сбрасывается кэш, все 300 Edge PoP по всему миру одновременно промахиваются и могут вместе устроить Origin мини-DDoS.',
          how: 'Вместо прямого похода на Origin все 300 Edge-узлов идут в один промежуточный региональный узел (Origin Shield). Он схлопывает (request collapsing) 300 одинаковых запросов в 1 обращение к Origin.',
          effect: 'Снижает нагрузку на ваш бэкенд и S3 при холодном кэше в десятки раз и резко повышает общий Hit Rate для редкого «длинного хвоста» файлов.'
        },
        origin: {
          title: 'Origin (исходный сервер / S3-хранилище)',
          badge: 'Источник истины',
          role: 'Хранит оригиналы файлов и отдаёт динамику, задавая правила кэширования через заголовки Cache-Control, ETag и Vary.',
          how: 'CDN держит до Origin постоянные прогретые TCP/TLS-соединения (connection pooling), поэтому даже при промахе (MISS) запрос долетает быстрее, чем напрямую с телефона пользователя.',
          effect: 'Владелец сайта платит не за гигантские каналы и защиту от DDoS на пиках, а за скромный и предсказуемый поток обновлений кэша.'
        }
      };

      function renderCdnNode(key) {
        const d = infoMap[key];
        if (!d) return;
        nodes.forEach((n) => n.classList.toggle('active', n.dataset.cnode === key));
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${d.title}</div>
            <span class="badge badge-cobalt">${d.badge}</span>
          </div>
          <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${d.role}</p>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--accent);">Механика внутри</div>
              <div>${d.how}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Зачем это нужно</div>
              <div>${d.effect}</div>
            </div>
          </div>
        `;
      }

      nodes.forEach((n) => {
        n.addEventListener('click', () => renderCdnNode(n.dataset.cnode));
        n.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            renderCdnNode(n.dataset.cnode);
          }
        });
      });
      renderCdnNode('user');
    }

    /* 3. Quiz (answers: [3, 0, 2, 1, 3, 2]) */
    const quizData = [
      {
        q: '1. Почему даже самый мощный сервер с бесконечным CPU и Redis в Калифорнии не сможет открыть сайт пользователю в Токио с сетевой задержкой 5 мс?',
        options: [
          'Потому что японские провайдеры искусственно тормозят американский трафик',
          'Потому что протокол HTTP/1.1 запрещает ответы быстрее 100 мс',
          'Потому что TCP не работает на расстояниях больше 1000 км',
          'Из-за физической скорости света в оптоволокне (~200 000 км/с): круговой проход (RTT) через океан физически занимает около 100–150 мс'
        ],
        answer: 3,
        explanation: 'Скорость света в стекле нельзя обойти апгрейдом CPU — единственный способ сократить задержку для удалённых пользователей это поставить сервер физически ближе к ним.'
      },
      {
        q: '2. Какую проблему в распределённом кэшировании решила статья MIT 1997 года о консистентном хешировании (Consistent Hashing)?',
        options: [
          'Минимизировала долю перемещаемых ключей (до ~1/N) при добавлении или отказе одного из N кэширующих серверов',
          'Ускорила сжатие видеопотока в 10 раз по сравнению с MPEG',
          'Заменила протокол DNS на одноранговую сеть без доменов',
          'Позволила передавать пакеты быстрее скорости света за счёт предсказания'
        ],
        answer: 0,
        explanation: 'В отличие от hash(url) % N, кольцо консистентного хеширования локализует изменения: при поломке одного сервера промахи затрагивают только его сектор.'
      },
      {
        q: '3. Почему локальные интернет-провайдеры (ISP) сами охотно размещают у себя серверы CDN (Akamai, Netflix Open Connect)?',
        options: [
          'Потому что CDN платит каждому абоненту провайдера напрямую',
          'Потому что без серверов Akamai не работает протокол IPv4',
          'Потому что отдача популярного видео и картинок из локальной стойки экономит провайдеру огромные деньги на платном внешнем транзитном канале и ускоряет интернет клиентам',
          'Потому что эти серверы используются провайдерами для майнинга криптовалют'
        ],
        answer: 2,
        explanation: 'Экономика CDN выгодна обеим сторонам: провайдер не гоняет один и тот же популярный сериал по платной магистрали миллион раз, а отдаёт его из локального кэша.'
      },
      {
        q: '4. Как работает маршрутизация BGP Anycast в современных CDN вроде Cloudflare?',
        options: [
          'Браузер сам скачивает таблицу координат всех серверов мира при каждом открытии вкладки',
          'Сотни дата-центров по всему миру анонсируют один и тот же IP-адрес, и маршрутизаторы интернета автоматически отправляют трафик в ближайший живой PoP',
          'Каждый пользователь получает свой персональный выделенный оптоволоконный кабель',
          'Весь трафик сначала летит в главный офис компании, а потом рассылается обратно'
        ],
        answer: 1,
        explanation: 'Anycast использует саму таблицу маршрутизации BGP: ближайший PoP перехватывает трафик естественным образом, а при его отключении сеть мгновенно переключает поток на соседа.'
      },
      {
        q: '5. Зачем в архитектуре крупных CDN между сотнями Edge PoP и исходным сервером (Origin) ставят слой Origin Shield?',
        options: [
          'Чтобы шифровать пароли пользователей алгоритмом MD5',
          'Чтобы полностью отключить кэширование на крайних узлах PoP',
          'Чтобы ограничивать скорость загрузки картинок до 56 Кбит/с',
          'Чтобы схлопнуть сотни одновременных промахов (MISS) из разных городов в один запрос к Origin и защитить его от перегрузки на холодном кэше'
        ],
        answer: 3,
        explanation: 'Без Origin Shield публикация нового популярного файла заставила бы все 300 PoP одновременно пойти на Origin за одной и той же копией.'
      },
      {
        q: '6. Какой опасный побочный эффект несёт ошибочная настройка заголовков кэширования на CDN?',
        options: [
          'CDN может перегреть процессор на телефоне пользователя',
          'У сайта перестанет продлеваться доменное имя',
          'При кэшировании приватных ответов (например, профиля с cookie) CDN начнёт отдавать персональные данные одного пользователя всем остальным посетителям',
          'Протокол TLS 1.3 автоматически откатится до незашифрованного HTTP/0.9'
        ],
        answer: 2,
        explanation: 'Утечка приватных страниц через общий кэш CDN (web cache deception / забытый Cache-Control: private, no-store) — один из самых опасных багов веб-инфраструктуры.'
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
