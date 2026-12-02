window.ITH_LESSONS['30-virtualization-and-aws-revolution'] = {
  lead: 'В 2002 году запуск нового веб-сервиса начинался с коммерческого предложения от Dell, полугода ожидания стоек и угадывания трафика на три года вперёд. Через четыре года Amazon превратил физический дата-центр в обычный HTTP-запрос.',
  html: `
    <section class="lesson-section">
      <h2 id="capex-wall">Стена 2000-х: железо на три года вперёд и пустые стойки</h2>
      <p>В начале 2000-х команда, которая задумала новый продукт, сначала решала не архитектурную задачу, а задачу по закупкам. Нужно было оценить, сколько пользователей придёт через год, заложить запас на праздничные пики, согласовать капитальный бюджет (CapEx), заказать серверы у IBM, Sun или Dell, дождаться доставки и арендовать стойки в коммерческом дата-центре (colocation).</p>
      <p>От идеи до первого запущенного процесса на сервере проходило от шести недель до шести месяцев. Ошибка в любую сторону дорого обходилась бизнесу:</p>
      <ul>
        <li><strong>Заказали с запасом, а трафик не пришёл.</strong> Купленные за сотни тысяч долларов машины стояли в стойках, крутили вентиляторы, ели электричество и устаревали, пока загрузка CPU болталась в районе 10–15%.</li>
        <li><strong>Угадали скромно, а сервис выстрелил.</strong> Поток пользователей клал базу и фронтенд за вечер, но докупить мощности завтра было невозможно. Пока ехала новая партия железа, клиенты уходили к конкурентам.</li>
      </ul>
      <p>Внутри самого Amazon к 2003 году эта проблема дошла до абсурда. Продуктовые команды тратили до 70% времени на сборку собственных баз, очередей и кластеров хранения с нуля, вместо того чтобы писать бизнес-логику. При этом розничный сайт Amazon требовал гигантский парк серверов под рождественскую распродажу в ноябре–декабре, а в остальные десять месяцев большая часть этих машин простаивала.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки до облаков</div>
        <p>Индустрия пыталась обойти дороговизну серверов двумя способами: <strong>shared hosting</strong> (десятки чужих сайтов на одной ОС, где один баг или всплеск трафика соседа ронял всех) и <strong>ручной арендой выделенных серверов</strong> (dedicated hosting, где инженер хостера по тикету вручную ставил Linux и отдавал доступ через пару дней). Оба варианта не давали ни изоляции, ни мгновенного масштабирования по API.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="hypervisor-breakthrough">Как одну машину безопасно поделили между чужими клиентами</h2>
      <p>Идея делить один физический компьютер на несколько изолированных виртуальных машин (VM) появилась ещё в IBM System/360-67 и CP/CMS в конце 1960-х. На массовой архитектуре x86 этот фокус долго не работал: в наборе инструкций Intel было 17 привилегированных команд, которые при выполнении в непривилегированном режиме не вызывали ловушку (trap), а тихо игнорировались или выдавали состояние реального железа. Классическая виртуализация «ломай и перехватывай» на x86 просто не срабатывала.</p>
      <p>Прорыв шёл в три этапа:</p>
      <ol>
        <li><strong>Бинарная трансляция VMware (1998–2001).</strong> Команда Менделя Розенблюма и Дианы Грин научилась на лету переписывать проблемные инструкции x86 в памяти до того, как они доходили до процессора. Так виртуализация пришла на обычные серверы Intel, хотя и теряла часть производительности на переписывании кода.</li>
        <li><strong>Паравиртуализация Xen (2003).</strong> Исследователи из Кембриджа (Йэн Пратт и коллеги) модифицировали гостевое ядро Linux так, чтобы оно знало о гипервизоре и само обращалось к нему через гипервызовы (hypercalls). Именно Xen лёг в основу первого Amazon EC2.</li>
        <li><strong>Аппаратная поддержка Intel VT-x и AMD-V (2005–2006) + KVM (2007).</strong> Производители CPU добавили отдельный аппаратный режим для гипервизора (VMX root / non-root). Позже Linux получил модуль KVM, превратив само ядро Linux в гипервизор первого типа.</li>
      </ol>
      <p>А ещё через десять лет AWS пошла дальше: в 2017 году она перенесла сетевую виртуализацию, диски EBS и управление безопасностью на отдельные специализированные платы <strong>AWS Nitro</strong>. Центральный процессор перестал тратить 15–20% ресурсов на обслуживание гипервизора и почти целиком достался клиенту.</p>

      <div class="widget-card" id="virtArchWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Эволюция серверного стека: от голого железа к AWS Nitro</div>
            <div class="widget-subtitle">Кликните по любому блоку схемы, чтобы сравнить изоляцию, накладные расходы и способ управления</div>
          </div>
          <span class="badge badge-cobalt">Bare Metal → Xen/KVM → Nitro API</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 230" role="img" aria-label="Сравнение архитектуры Bare Metal, гипервизора Xen/KVM и AWS Nitro">
              <defs>
                <marker id="cloudArrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="230" y1="115" x2="274" y2="115" marker-end="url(#cloudArrow)" />
                <line class="svg-arrow" x1="500" y1="115" x2="544" y2="115" marker-end="url(#cloudArrow)" />
              </g>

              <g class="svg-node active" data-node="bare" tabindex="0">
                <rect x="20" y="26" width="210" height="178" rx="12" />
                <text class="node-label" x="125" y="56" text-anchor="middle">1. Bare Metal (2000)</text>
                <text class="node-sub" x="125" y="78" text-anchor="middle">1 сервер = 1 ОС</text>
                <rect x="38" y="96" width="174" height="34" rx="6" style="fill: var(--bg-subtle); stroke: var(--border);" />
                <text class="node-sub" x="125" y="117" text-anchor="middle">App + Linux (загрузка 12%)</text>
                <rect x="38" y="142" width="174" height="44" rx="6" style="fill: var(--bg-subtle); stroke: var(--border);" />
                <text class="node-sub" x="125" y="162" text-anchor="middle">Физическое железо</text>
                <text class="node-sub" x="125" y="177" text-anchor="middle">Закупка: 2–6 месяцев</text>
              </g>

              <g class="svg-node" data-node="hypervisor" tabindex="0">
                <rect x="276" y="26" width="224" height="178" rx="12" />
                <text class="node-label" x="388" y="56" text-anchor="middle">2. Xen / KVM (2006)</text>
                <text class="node-sub" x="388" y="78" text-anchor="middle">Multi-tenant на одном CPU</text>
                <rect x="294" y="92" width="88" height="36" rx="6" style="fill: var(--bg-subtle); stroke: var(--border);" />
                <text class="node-sub" x="338" y="114" text-anchor="middle">VM A (Linux)</text>
                <rect x="394" y="92" width="88" height="36" rx="6" style="fill: var(--bg-subtle); stroke: var(--border);" />
                <text class="node-sub" x="438" y="114" text-anchor="middle">VM B (Win)</text>
                <rect x="294" y="138" width="188" height="24" rx="5" style="fill: var(--accent-soft); stroke: var(--accent-border);" />
                <text class="node-sub" x="388" y="154" text-anchor="middle">Гипервизор + VT-x (~15% CPU)</text>
                <rect x="294" y="168" width="188" height="24" rx="5" style="fill: var(--bg-subtle); stroke: var(--border);" />
                <text class="node-sub" x="388" y="184" text-anchor="middle">Физический сервер EC2</text>
              </g>

              <g class="svg-node" data-node="nitro" tabindex="0">
                <rect x="546" y="26" width="214" height="178" rx="12" />
                <text class="node-label" x="653" y="56" text-anchor="middle">3. AWS Nitro + API (2017+)</text>
                <text class="node-sub" x="653" y="78" text-anchor="middle">Offload + Control Plane</text>
                <rect x="564" y="92" width="178" height="36" rx="6" style="fill: var(--emerald-soft); stroke: var(--emerald-border);" />
                <text class="node-sub" x="653" y="114" text-anchor="middle">VM / Firecracker (~99% CPU)</text>
                <rect x="564" y="136" width="178" height="26" rx="5" style="fill: var(--cobalt-soft); stroke: var(--cobalt-border);" />
                <text class="node-sub" x="653" y="153" text-anchor="middle">Nitro ASIC: сеть VPC + EBS</text>
                <rect x="564" y="168" width="178" height="24" rx="5" style="fill: var(--bg-subtle); stroke: var(--border);" />
                <text class="node-sub" x="653" y="184" text-anchor="middle">HTTP API / Terraform IaC</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="virtInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="aws-2006">2006 год: S3, EC2 и инфраструктура как вызов функции</h2>
      <p>В 2003 году Крис Пинкхэм и Бенджамин Блэк написали внутри Amazon шестистраничную записку с описанием того, какой должна быть внутренняя платформа компании: полностью стандартизированной, автоматизированной и доступной через веб-сервисы. Затем Энди Джасси собрал команду, которая разглядела, что те же примитивы (хранилище, вычисления, очереди) нужны любой IT-компании мира.</p>
      <p>В 2006 году Amazon Web Services выпустила три базовых кирпича:</p>
      <ul>
        <li><strong>SQS (ранее в бете с 2004, обновлён в 2006)</strong> — управляемая очередь сообщений.</li>
        <li><strong>S3 (март 2006)</strong> — объектное хранилище без заранее купленных дисков: платишь за гигабайты и запросы, хранишь от килобайта до петабайтов.</li>
        <li><strong>EC2 (август 2006)</strong> — аренда виртуальных машин по цене $0,10 в час за инстанс (m1.small: 1,7 ГБ RAM, 1 виртуальное ядро).</li>
      </ul>
      <p>Главный сдвиг 2006 года был экономическим и культурным. В статье Беркли <em>«A View of Cloud Computing»</em> (2010) это сформулировали как <strong>превращение капитальных затрат (CapEx) в операционные (OpEx)</strong> и иллюзию бесконечных ресурсов. Стартап больше не тратил полмиллиона долларов на серверную до запуска MVP: он привязывал кредитку, поднимал три инстанса за 60 секунд, а если гипотеза не взлетала, выключал их и платил 40 долларов. Так выросли Netflix (переехавший в AWS после трёхдневного сбоя собственной базы данных в 2008 году), Airbnb, Instagram и Dropbox (который на раннем этапе хранил файлы прямо в S3).</p>

      <h3>Infrastructure as Code: дата-центр в текстовом файле</h3>
      <p>Как только серверы, подсети, балансировщики и правила файрвола стали управляться по HTTP API, возникла новая проблема: инженеры начали кликать настройки руками в веб-консоли AWS. Через год никто не знал, почему на проде открыт порт 8080 и как воссоздать точно такое же окружение для тестирования.</p>
      <p>Ответом стал подход <strong>Infrastructure as Code (IaC)</strong>: сначала CloudFormation (2011), а затем <strong>Terraform</strong> от HashiCorp (2014). Вместо кликов в браузере инженер описывал желаемую топологию сети и серверов в декларативном файле, хранил его в Git, прогонял через code review и применял командой <code>terraform apply</code>. Дата-центр стал версионируемым артефактом.</p>
    </section>

    <section class="lesson-section">
      <h2 id="cloud-economics">Обратная сторона облака: egress-налог и маятник репатриации</h2>
      <p>Облако сняло стену закупки железа, но предъявило свой счёт. Когда компания вырастает из стартапа с дёрганым трафиком в стабильный бизнес с предсказуемой нагрузкой, экономика переворачивается:</p>
      <ul>
        <li><strong>Наценка за эластичность.</strong> Аренда 100 серверов в облаке на 3 года подряд при стабильной загрузке стоит в 2–4 раза дороже, чем покупка собственного железа с колокейшном.</li>
        <li><strong>Плата за исходящий трафик (egress).</strong> Залить данные в AWS S3 бесплатно, а забрать их наружу в интернет стоит около $0,09 за гигабайт (при сотнях терабайт в месяц это превращается в десятки тысяч долларов, хотя реальная оптовая цена транзита на порядки ниже). Это экономический замок <strong>vendor lock-in</strong>: перевезти петабайты к конкуренту стоит целого состояния.</li>
        <li><strong>Управляемые сервисы как привязка.</strong> Чем глубже код завязан на DynamoDB, IAM, SQS и Lambda, тем труднее перенести систему на другого провайдера или своё железо.</li>
      </ul>
      <p>Попробуйте покрутить параметры нагрузки в калькуляторе ниже и посмотрите, где облако экономит сотни тысяч, а где собственное железо начинает выигрывать.</p>

      <div class="widget-card" id="cloudCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор экономики: Свои стойки (CapEx) vs Облако AWS (OpEx)</div>
            <div class="widget-subtitle">Меняйте форму трафика, масштаб и исходящий трафик — смотрите на простой железа и налог за egress</div>
          </div>
          <span class="badge badge-accent" id="cloudWinnerBadge">Считаем...</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="baseNodes">Средняя нагрузка (серверов)</label>
                <span class="calc-field-val" id="baseNodesVal">12</span>
              </div>
              <input type="range" id="baseNodes" min="2" max="60" step="2" value="12" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="peakRatio">Пик / среднее (во сколько раз)</label>
                <span class="calc-field-val" id="peakRatioVal">4.0×</span>
              </div>
              <input type="range" id="peakRatio" min="1" max="8" step="0.5" value="4" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="egressTb">Исходящий трафик (ТБ / мес)</label>
                <span class="calc-field-val" id="egressTbVal">15 ТБ</span>
              </div>
              <input type="range" id="egressTb" min="0" max="150" step="5" value="15" />
            </div>
          </div>
          <div class="calc-metrics" id="cloudMetrics"></div>
          <div class="calc-verdict" id="cloudVerdict"></div>
        </div>
      </div>

      <p>В 2022–2023 годах эта арифметика запустила волну частичной репатриации: например, компания 37signals (создатели Basecamp и HEY) публично показала расчёты, съехала с AWS на купленные серверы Dell в арендованных стойках и сократила годовые расходы на инфраструктуру на миллионы долларов. При этом для стартапов, сезонных пиков и команд без собственного отдела эксплуатации железа облако остаётся самым рациональным выбором.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по экономике и механике облаков</h2>
      <p>Разберём, почему облако появилось именно в 2006 году и какие компромиссы оно принесло.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 30</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к контейнерам и Docker</h2>
      <p>Облако научило индустрию получать чистый виртуальный сервер за минуту. Но внутри каждой виртуальной машины всё ещё стояла полноценная гостевая ОС весом в несколько гигабайт, которая загружалась десятки секунд, а настраивать на ней зависимости приложений приходилось скриптами Chef, Puppet или Ansible. На разных машинах версии библиотек всё равно разъезжались.</p>
      <p>В <strong>Уроке 31</strong> разберём, как инженеры отказались от дублирования гостевого ядра и собрали поверх примитивов Linux (<code>namespaces</code>, <code>cgroups</code>, OverlayFS) лёгкую упаковку — контейнеры Docker.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и прикиньте архитектуру для двух сервисов: (1) сервис продажи билетов на концерты с пиком трафика 20× в первый час после старта продаж и (2) видеохостинг с ровным трафиком 400 ТБ/мес. Где вы выберете публичное облако, а где гибрид со своими серверами и CDN — и почему?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Michael Armbrust et al. — «A View of Cloud Computing» (UC Berkeley, Communications of the ACM, 2010)</strong> — классическая статья с формулами экономики CapEx vs OpEx и списком рисков облаков.</li>
        <li><strong>Paul Barham et al. — «Xen and the Art of Virtualization» (SOSP, 2003)</strong> — работа, объяснившая паравиртуализацию, на которой стартовал Amazon EC2.</li>
        <li><strong>Anthony Liguori (AWS) — «The Nitro Project: Next Generation EC2 Infrastructure» (re:Invent, 2018)</strong> — доклад о выносе гипервизора на аппаратные платы.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Virtualization Stack Inspector */
    const virtData = {
      bare: {
        title: 'Голое железо (Bare Metal, 2000-е)',
        badge: 'Утилизация CPU: ~10–15%',
        desc: 'Одна физическая машина отдана одному сервису или группе процессов на общей ОС. Полный доступ к CPU и дискам без прослоек, но любая ошибка в библиотеке или всплеск памяти затрагивает весь хост.',
        pros: 'Нулевые накладные расходы на виртуализацию и предсказуемый доступ к сетевой карте и дискам.',
        cons: 'Покупка под годовой пик создаёт до 85% простоя. Поставка и монтаж нового сервера занимают недели и месяцы.'
      },
      hypervisor: {
        title: 'Гипервизор Xen / KVM + аппаратные VT-x / AMD-V (2006)',
        badge: 'Запуск VM: ~60 секунд',
        desc: 'Гипервизор делит физический сервер на изолированные виртуальные машины с собственными гостевыми ядрами ОС. Разные клиенты работают на одном сервере, не видя памяти и дисков друг друга.',
        pros: 'Стала возможна бизнес-модель AWS EC2: почасовая аренда долей физического сервера и самообслуживание по API.',
        cons: 'Гостевая ОС и программная эмуляция сети/дисков (Dom0 в Xen, QEMU в KVM) съедали до 15–20% CPU и гигабайты RAM.'
      },
      nitro: {
        title: 'AWS Nitro + Control Plane API / IaC (2017+)',
        badge: 'Накладные расходы CPU: < 1%',
        desc: 'Сетевой стек VPC, шифрование блочных дисков EBS и мониторинг перенесены на отдельные чипы (ASIC) на шине PCIe. Главный CPU почти целиком отдан клиентским нагрузкам и лёгким микро-VM (Firecracker).',
        pros: 'Производительность вплотную приближается к bare metal, а управление всей топологией идёт декларативно через API и Terraform.',
        cons: 'Сложный control plane и скрытые статьи расходов: кросс-зональный трафик, NAT Gateway и исходящий egress.'
      }
    };

    const virtInspector = rootEl.querySelector('#virtInspector');
    const virtNodes = rootEl.querySelectorAll('#virtArchWidget .svg-node');
    function renderVirt(key) {
      const item = virtData[key];
      if (!item || !virtInspector) return;
      virtNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      virtInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${item.title}</div>
          <span class="badge badge-cobalt">${item.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${item.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Что выиграли</div>
            <div>${item.pros}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">Чем заплатили</div>
            <div>${item.cons}</div>
          </div>
        </div>
      `;
    }
    virtNodes.forEach((node) => {
      node.addEventListener('click', () => renderVirt(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderVirt(node.dataset.node);
        }
      });
    });
    renderVirt('bare');

    /* 2. CapEx vs AWS OpEx & Egress Calculator */
    const baseInput = rootEl.querySelector('#baseNodes');
    const peakInput = rootEl.querySelector('#peakRatio');
    const egressInput = rootEl.querySelector('#egressTb');
    const baseVal = rootEl.querySelector('#baseNodesVal');
    const peakVal = rootEl.querySelector('#peakRatioVal');
    const egressVal = rootEl.querySelector('#egressTbVal');
    const cloudMetrics = rootEl.querySelector('#cloudMetrics');
    const cloudVerdict = rootEl.querySelector('#cloudVerdict');
    const cloudWinnerBadge = rootEl.querySelector('#cloudWinnerBadge');

    function fmtMoney(n) {
      return '$' + Math.round(n).toLocaleString('en-US');
    }

    function renderCloudCalc() {
      const avgNodes = Number(baseInput.value);
      const peakRatio = Number(peakInput.value);
      const egressTb = Number(egressInput.value);

      baseVal.textContent = `${avgNodes} шт.`;
      peakVal.textContent = `${peakRatio.toFixed(1)}×`;
      egressVal.textContent = `${egressTb} ТБ`;

      // On-Prem model: must buy for peak + 20% headroom, amortized over 36 months + colo/power + ops overhead
      const onPremNodes = Math.ceil(avgNodes * peakRatio * 1.15);
      // Assume $8,500 server amortized over 36 mo (~$236/mo) + $110/mo colo/power/net = $346/node/mo + $3,500 base hardware/ops floor
      const onPremComputeMo = onPremNodes * 346 + 3500;
      const onPremEgressMo = egressTb * 8; // ~$8 per TB transit in colo
      const onPremTotal = onPremComputeMo + onPremEgressMo;
      const idlePct = Math.max(0, Math.round((1 - avgNodes / onPremNodes) * 100));

      // AWS model: pays for avgNodes * 1.15 (autoscaling buffer) at ~$640/mo equivalent on-demand/mixed + $90/TB egress
      const awsComputeMo = avgNodes * 1.15 * 640;
      const awsEgressMo = egressTb * 90;
      const awsTotal = awsComputeMo + awsEgressMo;

      const diff = onPremTotal - awsTotal;
      const awsWins = diff > 0;
      const egressShare = awsTotal > 0 ? Math.round((awsEgressMo / awsTotal) * 100) : 0;

      if (cloudWinnerBadge) {
        cloudWinnerBadge.textContent = awsWins ? 'Выгоднее AWS (OpEx)' : 'Выгоднее свои стойки (CapEx)';
        cloudWinnerBadge.className = awsWins ? 'badge badge-emerald' : 'badge badge-rose';
      }

      cloudMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Свои стойки (в пересчёте на мес.)</div>
          <div class="metric-value">${fmtMoney(onPremTotal)}</div>
          <div class="metric-hint">Купить ${onPremNodes} машин · простой ${idlePct}%</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Облако AWS (Compute + Egress)</div>
          <div class="metric-value">${fmtMoney(awsTotal)}</div>
          <div class="metric-hint">Egress: ${fmtMoney(awsEgressMo)} (${egressShare}% чека)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Разница за 3 года</div>
          <div class="metric-value">${fmtMoney(Math.abs(diff) * 36)}</div>
          <div class="metric-hint">${awsWins ? 'экономия в облаке' : 'переплата за облако'}</div>
        </div>
      `;

      let story = '';
      if (egressShare >= 40) {
        story = `Исходящий трафик съедает ${egressShare}% облачного счёта (${fmtMoney(awsEgressMo)}/мес). В таких сценариях компании ставят перед облаком CDN (Cloudflare, Fastly) или выносят раздачу трафика на свои серверы с дешёвым транзитом.`;
      } else if (awsWins) {
        story = `При пиках ${peakRatio.toFixed(1)}× собственному дата-центру пришлось бы купить ${onPremNodes} серверов, из которых ${idlePct}% времени мощности простаивают. Автоскейлинг в облаке снимает переплату за пустое железо и позволяет стартовать без капитальных вложений.`;
      } else {
        story = `Нагрузка достаточно ровная (пик ${peakRatio.toFixed(1)}×), а масштаб уже окупает команду и стойки. Именно в этой зоне зрелые компании (как Dropbox в 2016 или 37signals в 2023) частично возвращаются на своё железо.`;
      }
      cloudVerdict.innerHTML = `<strong>Инженерный вывод:</strong> ${story}`;
    }

    if (baseInput && peakInput && egressInput) {
      [baseInput, peakInput, egressInput].forEach((el) => el.addEventListener('input', renderCloudCalc));
      renderCloudCalc();
    }

    /* 3. Quiz (answers distributed: [2, 0, 3, 1, 3, 0]) */
    const quizData = [
      {
        q: '1. Почему до появления облаков в 2006 году серверы в корпоративных дата-центрах в среднем загружались лишь на 10–15%?',
        options: [
          'Потому что процессоры x86 физически не поддерживали загрузку выше 20% без перегрева',
          'Потому что операционная система Linux искусственно ограничивала число процессов на сервере',
          'Потому что железо приходилось покупать с запасом под редкие пики на год–три вперёд, а в обычные дни эти мощности простаивали',
          'Потому что лицензии на веб-серверы запрещали использовать больше одного ядра'
        ],
        answer: 2,
        explanation: 'Долгая поставка железа вынуждала закладывать пиковый запас заранее (CapEx). Большую часть года купленные серверы грели воздух.'
      },
      {
        q: '2. Какую техническую проблему на архитектуре x86 решили VMware, Xen и позже Intel VT-x / AMD-V?',
        options: [
          'Изолированный запуск нескольких полноценных ОС на одном физическом сервере, несмотря на непривилегированные «неперехватываемые» инструкции x86',
          'Сжатие HTML-страниц на лету при передаче по модемной линии',
          'Автоматическую репликацию таблиц PostgreSQL между двумя континентами',
          'Замену механических жёстких дисков на твердотельные SSD'
        ],
        answer: 0,
        explanation: 'На раннем x86 часть чувствительных инструкций не генерировала trap для гипервизора. Бинарная трансляция, паравиртуализация и аппаратные расширения VT-x/AMD-V позволили безопасно делить один хост между чужими клиентами.'
      },
      {
        q: '3. Зачем AWS создала аппаратные платы Nitro для своих серверов EC2?',
        options: [
          'Чтобы запускать на серверах EC2 игровые 3D-движки без видеокарты',
          'Чтобы хранить резервные копии S3 прямо внутри оперативной памяти клиентов',
          'Чтобы полностью отказаться от протокола TCP/IP внутри дата-центров',
          'Чтобы вынести сетевую виртуализацию, диски EBS и функции безопасности с главного CPU и отдать клиенту почти 100% вычислительной мощности'
        ],
        answer: 3,
        explanation: 'Программная эмуляция сети и дисков в классических гипервизорах отъедала заметную часть CPU. Вынос этих задач на специализированные платы Nitro вернул производительность уровня bare metal.'
      },
      {
        q: '4. Какую боль эксплуатации решил переход к Infrastructure as Code (Terraform, CloudFormation)?',
        options: [
          'Полностью отменил плату за исходящий сетевой трафик в облаке',
          'Убрал ручную «клик-настройку» в веб-консоли, превратив топологию сетей и серверов в воспроизводимый код под версионным контролем',
          'Ускорил работу SQL-запросов без создания индексов',
          'Избавил приложения от необходимости шифровать трафик по TLS'
        ],
        answer: 1,
        explanation: 'Когда инфраструктура управляется по API, ручные правки в консоли приводят к дрейфу конфигураций. Декларативный IaC делает окружения повторяемыми и проверяемыми через code review.'
      },
      {
        q: '5. Почему плату за исходящий трафик (egress) в публичных облаках называют скрытым механизмом vendor lock-in?',
        options: [
          'Потому что облака берут комиссию за каждый входящий HTTP-запрос пользователя',
          'Потому что egress-трафик нельзя шифровать с помощью HTTPS',
          'Потому что провайдер блокирует выход трафика за пределы одного города',
          'Потому что загрузка данных в облако бесплатна, а их массовый вывод к другому провайдеру или на свои серверы стоит непропорционально дорого'
        ],
        answer: 3,
        explanation: 'При цене около $0,09 за гигабайт вывод сотен терабайт или петабайтов данных превращается в огромный единовременный или ежемесячный счёт, удерживая клиента внутри одного провайдера.'
      },
      {
        q: '6. В какой ситуации компания чаще всего задумывается о частичном возврате из облака на собственное железо (cloud repatriation)?',
        options: [
          'Когда нагрузка стала высокой, стабильной и предсказуемой, а расходы на аренду CPU и egress в разы превышают стоимость собственных стоек',
          'Когда стартап из трёх человек только проверяет первую гипотезу за две недели до запуска',
          'Когда трафик продукта возникает ровно один день в году во время сезонной распродажи',
          'Когда команде срочно нужно запустить тестовый стенд на два часа и удалить его'
        ],
        answer: 0,
        explanation: 'Главное преимущество облака — эластичность и нулевой стартовый CapEx. При ровной большой нагрузке и тяжёлом трафике наценка за эластичность перестаёт окупаться.'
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
