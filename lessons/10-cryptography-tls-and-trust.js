window.ITH_LESSONS['10-cryptography-tls-and-trust'] = {
  lead: 'Интернет построили как открытую почтовую систему без конвертов. Чтобы в нём заработали банки и магазины, пришлось решить две несвязанные задачи: как договориться о секрете на глазах у подслушивающего и как отличить настоящий банк от поддельного.',
  html: `
    <section class="lesson-section">
      <h2 id="open-wire-wall">Стена открытой сети: проблема передачи ключа</h2>
      <p>В 1994 году веб уже умел показывать каталоги товаров, но торговать по-настоящему не мог. Пакеты IP шли от домашнего модема до сервера через десяток чужих маршрутизаторов. Любой администратор по дороге мог запустить сниффер и прочитать пароли, логины и номера карт открытым текстом.</p>
      <p>Шифры человечество знало тысячи лет, и к 1970-м уже существовал быстрый симметричный стандарт DES: оба собеседника используют один и тот же секретный ключ. В обычной жизни военные возили ключи в опечатанных чемоданах с курьерами. В интернете курьера нет. Если покупатель и Amazon никогда не встречались раньше, как им передать друг другу секретный ключ по проводу, который прямо сейчас кто-то слушает?</p>
      <p>Казалось, здесь логический тупик: чтобы защитить канал, нужен общий ключ; чтобы безопасно передать ключ, нужен уже защищённый канал.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Математический поворот 1976–1977 годов</div>
        <p>Уитфилд Диффи и Мартин Хеллман (1976) показали, что два незнакомца могут выработать общий секрет прямо в открытом эфире, смешивая публичные и личные числа с помощью модульной арифметики. Через год Ривест, Шамир и Адлеман опубликовали алгоритм <strong>RSA</strong> с разделением на открытый ключ (закрыть замок может любой) и закрытый ключ (открыть — только владелец). Оказалось, что в британской разведке GCHQ похожие схемы придумали на несколько лет раньше, но держали их под грифом секретности.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hybrid-and-ssl">Гибридное шифрование и рождение SSL в Netscape</h2>
      <p>Когда в 1994 году инженер Netscape <strong>Тахер Эльгамаль</strong> и его команда начали проектировать протокол <strong>SSL (Secure Sockets Layer)</strong> для защиты браузерного трафика, они сразу наткнулись на физику процессоров. Асимметричная математика (RSA, Диффи–Хеллман) работает с гигантскими целыми числами длиной 1024–4096 бит и тратит в сотни раз больше тактов CPU, чем симметричный шифр вроде RC4 или AES. Шифровать картинку или HTML-страницу через RSA на серверах 1990-х означало положить сервер от пары десятков клиентов.</p>
      <p>Выходом стало <strong>гибридное шифрование</strong>, которое работает в HTTPS до сих пор:</p>
      <ol>
        <li><strong>На старте соединения (рукопожатие):</strong> клиент и сервер тратят дорогую асимметричную криптографию ровно один раз, чтобы согласовать временный <em>сеансовый симметричный ключ</em>.</li>
        <li><strong>Во время передачи данных:</strong> весь HTTP-трафик шифруется быстрым симметричным алгоритмом (сегодня это AES-GCM или ChaCha20-Poly1305) с аппаратным ускорением CPU.</li>
      </ol>
      <p>Первые попытки дались кровью. <strong>SSL 1.0</strong> вообще не дожил до релиза из-за дыр. <strong>SSL 2.0 (1995)</strong> сломали почти сразу: слабые 40-битные экспортные ключи (требование законов США того времени, приравнивавших криптографию к оружию) и уязвимость к подмене списка шифров. Только <strong>SSL 3.0 (1996)</strong> и его стандартизированный наследник <strong>TLS 1.0 (1999)</strong> заложили рабочий фундамент.</p>
      <p>Но и позже старые конструкции регулярно пробивали: атаки <strong>BEAST (2011)</strong>, <strong>POODLE (2014)</strong>, <strong>Heartbleed (2014, баг в OpenSSL)</strong>, <strong>FREAK / Logjam (2015)</strong>. Главная беда старого TLS 1.2 с обменом ключами через статический RSA была ещё хуже: если злоумышленник годами записывал зашифрованный трафик, а потом крал приватный ключ сервера, он мог задним числом расшифровать всю переписку прошлого.</p>
    </section>

    <section class="lesson-section">
      <h2 id="tls-handshake">TLS 1.2 против TLS 1.3: скорость и Forward Secrecy</h2>
      <p>В 2018 году вышел стандарт <strong>TLS 1.3 (RFC 8446)</strong>. Авторы выкинули из протокола всё легаси: устаревшие шифры (RC4, 3DES, SHA-1), небезопасное сжатие и статический обмен ключами RSA. Обязательным стал эфемерный обмен Диффи–Хеллмана на эллиптических кривых (<strong>ECDHE</strong>): для каждой сессии ключи генерируются заново и стираются после закрытия сокета. Даже если завтра украдут сертификат сервера, вчерашний записанный трафик расшифровать нельзя. Это свойство называется <strong>Perfect Forward Secrecy (PFS)</strong>.</p>
      <p>Одновременно TLS 1.3 срезал лишний сетевой оборот. В TLS 1.2 клиент сначала спрашивал, какие параметры поддерживает сервер, и только на втором обороте отправлял ключевой материал (2 RTT). В TLS 1.3 клиент сразу угадывает популярную кривую (обычно X25519) и кладёт свой ключевой вклад в самое первое сообщение <code>ClientHello</code>. Рукопожатие уложилось в <strong>1 RTT</strong> (а при повторном визите — в 0-RTT).</p>

      <div class="widget-card" id="tlsStepperWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Пошаговый разбор рукопожатия: TLS 1.2 vs TLS 1.3</div>
            <div class="widget-subtitle">Переключайте версию протокола, листайте шаги и меняйте сетевую задержку (RTT)</div>
          </div>
          <span class="badge badge-cobalt" id="tlsModeBadge">TLS 1.2 · 2 RTT</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="tlsModeTabs" role="tablist">
            <button type="button" class="tab-btn active" data-mode="tls12">TLS 1.2 (RSA, 2-RTT)</button>
            <button type="button" class="tab-btn" data-mode="tls13">TLS 1.3 (ECDHE, 1-RTT)</button>
            <button type="button" class="tab-btn" data-mode="tls13_0rtt">TLS 1.3 (0-RTT Resumption)</button>
          </div>

          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="tlsRttSlider">Задержка сети (1 RTT, например Москва ↔ Франкфурт)</label>
                <span class="calc-field-val" id="tlsRttVal">60 мс</span>
              </div>
              <input type="range" id="tlsRttSlider" min="10" max="240" step="10" value="60" />
            </div>
          </div>

          <div class="calc-metrics" id="tlsMetrics"></div>

          <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 14px 0 10px;">
            <span class="mono" style="font-size: 12.5px; color: var(--text-muted);" id="tlsStepCounter">Шаг 1 из 4</span>
            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn btn-sm btn-secondary" id="tlsPrevBtn">← Назад</button>
              <button type="button" class="btn btn-sm btn-primary" id="tlsNextBtn">Следующий шаг →</button>
            </div>
          </div>

          <div id="tlsStepBox" class="diagram-inspector" style="margin-top: 0;"></div>
          <div class="calc-verdict" id="tlsSecurityVerdict" style="margin-top: 12px;"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="pki-and-letsencrypt">Кто на том конце провода: PKI, скандалы CA и революция Let's Encrypt</h2>
      <p>Шифрование само по себе не спасает от подмены собеседника (атака <strong>Man-in-the-Middle, MitM</strong>). Если злоумышленник на публичном Wi-Fi перехватит соединение, он просто проведёт рукопожатие с вашим браузером от своего имени, а потом откроет второе соединение с банком. Канал будет зашифрован — прямо с мошенником.</p>
      <p>Чтобы браузер понимал, что открытый ключ действительно принадлежит <code>bank.example</code>, в 1990-х построили иерархию <strong>PKI (Public Key Infrastructure)</strong> и <strong>центры сертификации (Certificate Authorities, CA)</strong>. Производители ОС и браузеров (Microsoft, Apple, Mozilla, Google) заранее зашивают в систему список из нескольких десятков корневых сертификатов (Root CA). Если такой центр подписал цифровой сертификат сайта, браузер показывает замок.</p>
      <p>У этой схемы есть врождённая слабость: <em>модель «слабейшего звена»</em>. Любой из сотен доверенных CA в мире технически способен выпустить валидный сертификат для <code>google.com</code> или <code>github.com</code>. В 2011 году злоумышленники взломали голландский центр сертификации <strong>DigiNotar</strong> и выписали более 500 поддельных сертификатов, включая домены Google, для перехвата трафика пользователей в Иране. DigiNotar обанкротился за несколько недель, а индустрия придумала страховку: <strong>Certificate Transparency (CT)</strong> — публичный журнал только на добавление, куда обязаны попадать все выданные сертификаты, чтобы владельцы доменов мгновенно видели подделки.</p>

      <div class="widget-card" id="pkiDiagramWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Цепочка доверия PKI: как браузер проверяет замок HTTPS</div>
            <div class="widget-subtitle">Кликните по любому узлу цепочки, чтобы увидеть зону ответственности и риски взлома</div>
          </div>
          <span class="badge badge-emerald">X.509 · PKI · CT Logs</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 190" role="img" aria-label="Цепочка доверия PKI от корневого центра сертификации к браузеру">
              <defs>
                <marker id="pkiArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>
              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="168" y1="92" x2="206" y2="92" marker-end="url(#pkiArrow)" />
                <line class="svg-arrow" x1="362" y1="92" x2="400" y2="92" marker-end="url(#pkiArrow)" />
                <line class="svg-arrow" x1="560" y1="92" x2="598" y2="92" marker-end="url(#pkiArrow)" />
              </g>

              <g class="svg-node active" data-node="root" tabindex="0">
                <rect x="16" y="46" width="152" height="92" rx="10" />
                <text class="node-label" x="92" y="80" text-anchor="middle">Root CA</text>
                <text class="node-sub" x="92" y="100" text-anchor="middle">Офлайн в хранилище</text>
                <text class="node-sub" x="92" y="116" text-anchor="middle">Вшит в ОС/браузер</text>
              </g>

              <g class="svg-node" data-node="inter" tabindex="0">
                <rect x="208" y="46" width="154" height="92" rx="10" />
                <text class="node-label" x="285" y="80" text-anchor="middle">Intermediate CA</text>
                <text class="node-sub" x="285" y="100" text-anchor="middle">Подписан Root CA</text>
                <text class="node-sub" x="285" y="116" text-anchor="middle">Выдаёт серт. сайтам</text>
              </g>

              <g class="svg-node" data-node="leaf" tabindex="0">
                <rect x="402" y="46" width="158" height="92" rx="10" />
                <text class="node-label" x="481" y="80" text-anchor="middle">Leaf Certificate</text>
                <text class="node-sub" x="481" y="100" text-anchor="middle">shop.example.com</text>
                <text class="node-sub" x="481" y="116" text-anchor="middle">Срок: 90 дней (ACME)</text>
              </g>

              <g class="svg-node" data-node="browser" tabindex="0">
                <rect x="600" y="46" width="164" height="92" rx="10" />
                <text class="node-label" x="682" y="80" text-anchor="middle">Браузер + CT Logs</text>
                <text class="node-sub" x="682" y="100" text-anchor="middle">Проверка подписей,</text>
                <text class="node-sub" x="682" y="116" text-anchor="middle">домена и журнала CT</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="pkiInspector"></div>
        </div>
      </div>

      <h3>Как Let's Encrypt перевёл весь интернет на HTTPS</h3>
      <p>Ещё в 2014 году больше половины сайтов работали по открытому HTTP. Причины были не в математике, а в рутине и деньгах: сертификат у коммерческого CA стоил от $50 до $1000 в год, его нужно было оформлять вручную, подтверждать по почте и не забывать продлевать раз в год (падающие просроченные сертификаты до сих пор регулярно роняют сервисы крупных компаний).</p>
      <p>В 2015–2016 годах некоммерческий проект <strong>Let's Encrypt</strong> (при поддержке EFF, Mozilla и Akamai) сломал эту бизнес-модель. Они сделали сертификаты бесплатными и выпустили открытый протокол автоматической проверки владения доменом <strong>ACME</strong>. Бот на сервере сам доказывает, что контролирует домен, получает сертификат на 90 дней и автоматически обновляет его по cron. К 2020-м доля HTTPS-загрузок страниц в браузерах превысила 95%.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, насколько чётко разделяются задачи шифрования, обмена ключами и проверки подлинности сервера.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 10</div>
            <div class="widget-subtitle">6 вопросов о Диффи–Хеллмане, гибридном шифровании, TLS 1.3 и PKI</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>Криптография и TLS закрыли вопрос безопасности канала: по сети потекли деньги, личная почта и корпоративные данные. При этом возникли новые инженерные проблемы:</p>
      <ol>
        <li><strong>Цена терминации TLS на входе:</strong> десятки тысяч шифрованных соединений нагружали серверы приложений, что позже ускорило появление отдельных балансировщиков, Nginx и CDN на краю сети (Уроки 18 и 20).</li>
        <li><strong>Соединение безопасно, но страница всё ещё статична (Урок 11):</strong> как только интернет-торговля и почта переехали в браузер, пользователям понадобился живой интерфейс без перезагрузки всей страницы на каждый клик.</li>
        <li><strong>Новая гонка шифрования:</strong> к 2024–2026 годам браузеры начали внедрять постквантовый обмен ключами (ML-KEM / Kyber поверх X25519), чтобы защитить сегодняшнюю переписку от будущих квантовых компьютеров («собери сейчас, расшифруй потом»).</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на практический вопрос из продакшена: <em>что именно произойдёт с безопасностью сайта, если злоумышленник украл приватный ключ вашего TLS-сертификата? Сможет ли он расшифровать трафик прошлой недели при TLS 1.3, и что он всё-таки сможет сделать прямо сейчас?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Whitfield Diffie &amp; Martin Hellman — «New Directions in Cryptography» (1976)</strong> — статья, открывшая эпоху криптографии с открытым ключом.</li>
        <li><strong>RFC 8446 — The Transport Layer Security (TLS) Protocol Version 1.3 (2018)</strong> — спецификация современного TLS с 1-RTT и обязательным Forward Secrecy.</li>
        <li><strong>Josh Aas et al. — «Let's Encrypt: An Automated Certificate Authority to Encrypt the Entire Web» (CCS 2019)</strong> — разбор архитектуры ACME и перевода веба на HTTPS.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. TLS 1.2 vs TLS 1.3 Handshake Stepper */
    const tlsModes = {
      tls12: {
        badge: 'TLS 1.2 · 2 RTT',
        tlsRtts: 2,
        pfs: 'Нет (при статическом RSA)',
        verdict:
          '<strong>Цена TLS 1.2 (RSA):</strong> до первого байта HTTP нужно 3 полных оборота сети (1 RTT на TCP + 2 RTT на TLS). Если злоумышленник записывал трафик, а спустя год украл приватный ключ сервера, он расшифрует все старые сессии.',
        steps: [
          {
            dir: 'Клиент → Сервер (0.5 RTT)',
            title: 'ClientHello',
            detail: 'Браузер отправляет поддерживаемую версию TLS, случайное число (Client Random) и длинный список шифров. Ключевого материала ещё нет.'
          },
          {
            dir: 'Сервер → Клиент (1.0 RTT)',
            title: 'ServerHello + Certificate + ServerHelloDone',
            detail: 'Сервер выбирает шифр, присылает своё случайное число и цепочку X.509-сертификатов. Прошёл первый полный RTT.'
          },
          {
            dir: 'Клиент → Сервер (1.5 RTT)',
            title: 'ClientKeyExchange + ChangeCipherSpec + Finished',
            detail: 'Браузер проверяет сертификат, придумывает Pre-Master Secret, шифрует его публичным RSA-ключом сервера и отправляет обратно.'
          },
          {
            dir: 'Сервер → Клиент (2.0 RTT)',
            title: 'ChangeCipherSpec + Finished → старт HTTP',
            detail: 'Сервер расшифровывает секрет своим приватным RSA-ключом, подтверждает готовность, и только после этого браузер шлёт HTTP-запрос.'
          }
        ]
      },
      tls13: {
        badge: 'TLS 1.3 · 1 RTT',
        tlsRtts: 1,
        pfs: 'Да (обязательный ECDHE)',
        verdict:
          '<strong>Выигрыш TLS 1.3:</strong> протокол экономит целый сетевой оборот и делает Forward Secrecy обязательным. Сеансовый ключ собирается из одноразовых эллиптических ключей и исчезает после сессии — кража сертификата не вскроет архивный трафик.',
        steps: [
          {
            dir: 'Клиент → Сервер (0.5 RTT)',
            title: 'ClientHello + KeyShare (X25519)',
            detail: 'Браузер не ждёт согласования параметров: он сразу генерирует одноразовую пару ключей ECDHE и отправляет открытую часть (KeyShare) в первом же пакете.'
          },
          {
            dir: 'Сервер → Клиент (1.0 RTT)',
            title: 'ServerHello + KeyShare + [Encrypted Certificate & Finished]',
            detail: 'Сервер генерирует свой одноразовый ключ ECDHE — обе стороны уже могут вычислить общий секрет! Сертификат сервера летит уже зашифрованным.'
          },
          {
            dir: 'Клиент → Сервер (сразу после 1.0 RTT)',
            title: 'Finished + первый HTTP-запрос в том же полёте',
            detail: 'Браузер проверяет подпись сертификата и одновременно с Finished отправляет зашифрованный GET-запрос, не теряя второй RTT.'
          }
        ]
      },
      tls13_0rtt: {
        badge: 'TLS 1.3 · 0-RTT',
        tlsRtts: 0,
        pfs: 'Частично (риск Replay Attack)',
        verdict:
          '<strong>Компромисс 0-RTT:</strong> при повторном визите клиент использует ранее выданный билет сессии (PSK) и шлёт HTTP-данные в первом же пакете TLS. Подвох — 0-RTT-данные уязвимы к повторному воспроизведению (replay attack), поэтому туда нельзя класть оплату или POST-запросы, меняющие состояние.',
        steps: [
          {
            dir: 'Клиент → Сервер (0 RTT на TLS)',
            title: 'ClientHello (PSK) + Early Data (HTTP GET)',
            detail: 'После TCP-рукопожатия клиент сразу шлёт зашифрованный идемпотентный GET-запрос, используя общий ключ из прошлой сессии.'
          },
          {
            dir: 'Сервер → Клиент (0.5 RTT)',
            title: 'ServerHello + свежий ECDHE + HTTP-ответ',
            detail: 'Сервер принимает ранний запрос, сразу возвращает ответ и одновременно обновляет эфемерные ключи для дальнейших пакетов.'
          }
        ]
      }
    };

    const tlsModeTabs = rootEl.querySelectorAll('#tlsModeTabs .tab-btn');
    const tlsModeBadge = rootEl.querySelector('#tlsModeBadge');
    const tlsRttSlider = rootEl.querySelector('#tlsRttSlider');
    const tlsRttVal = rootEl.querySelector('#tlsRttVal');
    const tlsMetrics = rootEl.querySelector('#tlsMetrics');
    const tlsStepCounter = rootEl.querySelector('#tlsStepCounter');
    const tlsStepBox = rootEl.querySelector('#tlsStepBox');
    const tlsSecurityVerdict = rootEl.querySelector('#tlsSecurityVerdict');
    const tlsPrevBtn = rootEl.querySelector('#tlsPrevBtn');
    const tlsNextBtn = rootEl.querySelector('#tlsNextBtn');

    let tlsMode = 'tls12';
    let tlsStepIdx = 0;

    function renderTls() {
      const cfg = tlsModes[tlsMode];
      const rtt = Number(tlsRttSlider.value);
      const tcpRtts = 1;
      const totalHandshakeMs = (tcpRtts + cfg.tlsRtts) * rtt;
      const step = cfg.steps[tlsStepIdx];

      tlsModeBadge.textContent = cfg.badge;
      tlsRttVal.textContent = `${rtt} мс`;

      tlsMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Задержка до HTTP-запроса</div>
          <div class="metric-value">${totalHandshakeMs} мс</div>
          <div class="metric-hint">1 RTT (TCP) + ${cfg.tlsRtts} RTT (TLS)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Оборотов TLS</div>
          <div class="metric-value">${cfg.tlsRtts} RTT</div>
          <div class="metric-hint">${cfg.tlsRtts === 2 ? 'классическая схема' : cfg.tlsRtts === 1 ? 'ускорение вдвое' : 'повторная сессия'}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Forward Secrecy</div>
          <div class="metric-value" style="font-size: 14.5px;">${cfg.pfs}</div>
          <div class="metric-hint">защита старых записей</div>
        </div>
      `;

      tlsStepCounter.textContent = `Шаг ${tlsStepIdx + 1} из ${cfg.steps.length}`;
      tlsStepBox.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${step.title}</div>
          <span class="badge badge-accent">${step.dir}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${step.detail}</p>
      `;
      tlsSecurityVerdict.innerHTML = cfg.verdict;
      if (tlsPrevBtn) tlsPrevBtn.disabled = tlsStepIdx === 0;
      if (tlsNextBtn) tlsNextBtn.disabled = tlsStepIdx === cfg.steps.length - 1;
    }

    tlsModeTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        tlsMode = btn.dataset.mode;
        tlsStepIdx = 0;
        tlsModeTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderTls();
      });
    });
    if (tlsRttSlider) tlsRttSlider.addEventListener('input', renderTls);
    if (tlsPrevBtn) {
      tlsPrevBtn.addEventListener('click', () => {
        if (tlsStepIdx > 0) {
          tlsStepIdx -= 1;
          renderTls();
        }
      });
    }
    if (tlsNextBtn) {
      tlsNextBtn.addEventListener('click', () => {
        if (tlsStepIdx < tlsModes[tlsMode].steps.length - 1) {
          tlsStepIdx += 1;
          renderTls();
        }
      });
    }
    renderTls();

    /* 2. PKI Chain SVG Inspector */
    const pkiNodes = {
      root: {
        title: 'Корневой центр сертификации (Root CA)',
        badge: 'Хранится офлайн в бункере',
        role: 'Его публичный сертификат заранее встроен в Windows, macOS, Linux, iOS, Android и Firefox. Браузер доверяет ему безоговорочно, потому что цепочку нужно где-то замкнуть.',
        history: 'Корневой приватный ключ держат на отключённых от сети аппаратных модулях (HSM) и достают несколько раз в год только для подписи промежуточных центров.',
        consequence: 'Если корневой центр скомпрометирован или нарушил правила аудита, разработчики ОС вынуждены выпускать экстренное обновление и удалять его из хранилища доверия — как это случилось с DigiNotar и Symantec.'
      },
      inter: {
        title: 'Промежуточный центр (Intermediate CA)',
        badge: 'Рабочий уровень выдачи',
        role: 'Сертификат, подписанный корневым CA. Именно его ключами каждый день подписываются миллионы сертификатов конечных сайтов.',
        history: 'Промежуточный слой ввели ради изоляции ущерба: если его взломают, Root CA может отозвать один промежуточный сертификат, не заставляя миллиарды устройств обновлять ОС.',
        consequence: 'Частая ошибка администраторов — забыть положить промежуточный сертификат в конфиг Nginx. Тогда часть мобильных браузеров не может достроить цепочку до корня и рвёт соединение.'
      },
      leaf: {
        title: 'Конечный сертификат сайта (Leaf / End-Entity)',
        badge: 'Срок действия 90 дней (или 47 к 2029)',
        role: 'Связывает конкретное доменное имя (Subject Alternative Name) с публичным ключом вашего сервера и заверяет эту связку подписью Intermediate CA.',
        history: 'Раньше сертификаты покупали на 3–5 лет. Let\'s Encrypt ввёл 90-дневный срок, чтобы приучить команды к автоматизации ACME и сократить окно жизни украденных ключей.',
        consequence: 'Если приватный ключ утек, злоумышленник сможет выдавать себя за ваш сайт (MitM), пока сертификат не отзовут или он не истечёт. При этом в TLS 1.3 прошлый записанный трафик останется нерасшифрованным.'
      },
      browser: {
        title: 'Проверка в браузере и журналы Certificate Transparency',
        badge: 'Подпись + Домен + Срок + CT',
        role: 'Браузер проверяет математическую подпись всей цепочки до встроенного Root CA, сверяет домен в адресной строке, проверяет даты действия и наличие записи в публичных CT-логах.',
        history: 'Старые механизмы отзыва сертификатов (CRL и OCSP) работали медленно и часто пропускали проверку при сбое сети (soft-fail). Поэтому Chrome и Safari сделали ставку на короткие сроки жизни и CT-логи.',
        consequence: 'Сертификат подтверждает только одно: вы подключились к владельцу домена из адресной строки. Замок HTTPS не означает, что сайт не фишинговый — фишинговый домен bank-login-secure.xyz тоже легко получает валидный сертификат.'
      }
    };

    const pkiInspector = rootEl.querySelector('#pkiInspector');
    const pkiEls = rootEl.querySelectorAll('#pkiDiagramWidget .svg-node');
    function renderPki(key) {
      const info = pkiNodes[key];
      if (!info || !pkiInspector) return;
      pkiEls.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      pkiInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-emerald">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Как устроено на практике</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Риски и ограничения</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    pkiEls.forEach((node) => {
      node.addEventListener('click', () => renderPki(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderPki(node.dataset.node);
        }
      });
    });
    renderPki('root');

    /* 3. Quiz (answers balanced: [1, 3, 0, 2, 1, 3]) */
    const quizData = [
      {
        q: '1. Почему в HTTPS не шифруют весь HTTP-трафик напрямую с помощью RSA, а используют гибридную схему?',
        options: [
          'Потому что RSA умеет шифровать только латинские буквы без цифр',
          'Потому что асимметричная криптография на порядки медленнее симметричной (AES/ChaCha20) и нагрузила бы CPU серверов',
          'Потому что RSA запрещено использовать дольше 5 секунд подряд',
          'Потому что браузеры не поддерживают асимметричные ключи для тела HTTP-ответа'
        ],
        answer: 1,
        explanation: 'Асимметричные алгоритмы решают проблему обмена ключом на старте сессии. Дальше обе стороны переключаются на быстрый симметричный шифр с общим сеансовым ключом.'
      },
      {
        q: '2. Что даёт обязательное свойство Forward Secrecy (ECDHE) в TLS 1.3?',
        options: [
          'Позволяет открывать сайт без проверки сертификата',
          'Уменьшает размер HTTP-заголовков на 50%',
          'Защищает сайт от SQL-инъекций и XSS',
          'Даже если приватный ключ сертификата сервера украдут позже, записанный ранее зашифрованный трафик нельзя будет расшифровать'
        ],
        answer: 3,
        explanation: 'Для каждой сессии ECDHE создаёт временные ключи, которые удаляются после закрытия соединения. Долгоживущий ключ сертификата служит только для подписи, а не для шифрования секрета сессии.'
      },
      {
        q: '3. За счёт чего TLS 1.3 сократил полное рукопожатие с 2 RTT (как в TLS 1.2) до 1 RTT?',
        options: [
          'Клиент сразу прикладывает свой ключевой вклад (KeyShare) к первому сообщению ClientHello, не дожидаясь ответа сервера',
          'TLS 1.3 полностью убрал TCP-рукопожатие',
          'Сервер перестал отправлять свой сертификат браузеру',
          'Шифрование в TLS 1.3 начинается только после третьего HTTP-запроса'
        ],
        answer: 0,
        explanation: 'В TLS 1.3 список допустимых кривых жёстко сузили, поэтому браузер сразу угадывает кривую (обычно X25519) и отправляет ключевой параметр в первом пакете.'
      },
      {
        q: '4. Какую конкретную угрозу закрывает система центров сертификации (PKI / CA)?',
        options: [
          'Потерю сетевых пакетов на беспроводных каналах',
          'Перегрузку сервера от DDoS-атаки',
          'Атаку посредника (MitM), при которой перехватчик подсовывает браузеру собственный открытый ключ вместо ключа настоящего сайта',
          'Ошибки в JavaScript-коде на странице'
        ],
        answer: 2,
        explanation: 'Само по себе шифрование лишь скрывает трафик от наблюдателя. Сертификат, подписанный доверенным CA, доказывает браузеру, что ключ действительно принадлежит владельцу домена.'
      },
      {
        q: '5. Зачем после взлома центра сертификации DigiNotar (2011) индустрия ввела журналы Certificate Transparency (CT)?',
        options: [
          'Чтобы хранить приватные ключи всех сайтов в одном открытом репозитории',
          'Чтобы каждый выданный в мире сертификат публично фиксировался в логе и владельцы доменов могли быстро обнаружить тайный поддельный выпуск',
          'Чтобы заменить протокол DNS на блокчейн',
          'Чтобы ускорить вычисление хэш-функции SHA-256'
        ],
        answer: 1,
        explanation: 'В модели PKI любой взломанный CA способен тайно выписать сертификат на чужой домен. Обязательная публикация в публичных append-only журналах CT сделала такую подделку немедленно заметной.'
      },
      {
        q: '6. Что стало главным фактором массового перехода веба на HTTPS после 2015 года (проект Let\'s Encrypt)?',
        options: [
          'Появление нового математического алгоритма вместо RSA и AES',
          'Запрет на регистрацию доменов без покупки аппаратного токена',
          'Отказ от использования TCP-порта 80 в маршрутизаторах',
          'Бесплатные сертификаты в связке с открытым протоколом автоматического выпуска и продления ACME'
        ],
        answer: 3,
        explanation: 'Главным барьером были цена и ручная возня с продлением. Автоматизация через ACME и нулевая цена убрали трение для миллионов сайтов и хостингов.'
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
