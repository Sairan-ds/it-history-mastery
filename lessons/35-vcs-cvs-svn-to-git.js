window.ITH_LESSONS['35-vcs-cvs-svn-to-git'] = {
  lead: 'До 2005 года создание новой ветки в коде могло стоить команде дня ручной работы, а её слияние назад называли «merge hell». Линус Торвальдс за две недели перевернул модель хранения кода: заменил списки патчей на контентно-адресуемый граф снимков.',
  html: `
    <section class="lesson-section">
      <h2 id="svn-wall">Стена эпохи: папки final_v2, блокировки и «merge hell» в CVS/SVN</h2>
      <p>Первые программисты сохраняли версии в папках <code>src_backup_oct12</code> и пересылали друг другу текстовые патчи через <code>diff</code> и <code>patch</code>. В 1980–2000-х индустрия перешла на централизованные системы контроля версий: сначала <strong>RCS</strong> и <strong>CVS (1986)</strong>, затем <strong>Subversion / SVN (2000)</strong>, который исправил главные дыры CVS (добавил атомарные коммиты и версионирование папок).</p>
      <p>Но у централизованной архитектуры оставались три тяжёлые болезни:</p>
      <ul>
        <li><strong>Привязка к одному серверу.</strong> История проекта жила только на центральном сервере. Без сети (в поезде, самолёте или при падении офисного сервера) программист не мог ни сделать локальный коммит, ни посмотреть <code>log</code>, ни переключить ветку.</li>
        <li><strong>Мучительные ветки и слияния.</strong> В SVN ветка моделировалась как виртуальная копия дерева каталогов (<code>/branches/feature-x</code>), а ранние версии SVN вообще не помнили, какие ревизии уже были влиты из ветки в <code>trunk</code>. Повторный мерж превращался в ручную склейку сотен конфликтов («merge hell»). В результате команды боялись создавать ветки и неделями держали незавершённый код на ноутбуке.</li>
        <li><strong>Хранение цепочек дельт.</strong> Чтобы понять состояние файла в далёкой ревизии, системе приходилось накладывать цепочку текстовых различий (дельт) друг на друга, а повреждение байта на сервере могло незаметно испортить историю без криптографической проверки.</li>
      </ul>

      <div class="callout callout-trap">
        <div class="callout-title">Кризис апреля 2005 года: разрыв ядра Linux с BitKeeper</div>
        <p>Сообщество ядра Linux с 2002 года использовало проприетарную распределённую систему <strong>BitKeeper</strong> (компания выдавала бесплатную лицензию разработчикам открытого ядра при условии не писать конкурента). В апреле 2005 года один из участников сообщества попытался реверс-инжинирить сетевой протокол BitKeeper, и владелец лицензии отозвал бесплатный доступ. Тысячи разработчиков ядра в один день остались без инструмента. Линус Торвальдс посмотрел на существующие открытые системы (CVS, SVN, Monotone), счёл их слишком медленными и за две недели написал прототип <strong>Git</strong>.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="git-internals">Прорыв Git: контентно-адресуемая файловая система и DAG снимков</h2>
      <p>Торвальдс сформулировал для Git жёсткие инженерные цели: полная распределённость (у каждого разработчика на диске полная копия истории), криптографическая защита от порчи данных и скорость на уровне секунды для слияния огромного ядра Linux. Решение оказалось поразительно простым на уровне структур данных. Git — это маленькая контентно-адресуемая база ключ-значение (внутри папки <code>.git/objects</code>), где ключом служит SHA-1 хэш содержимого, а вся история строится из трёх базовых объектов:</p>
      <ol>
        <li><strong>Blob</strong> — сжатое содержимое одного файла (без имени файла!). Если два файла в разных папках одинаковы, Git хранит один blob.</li>
        <li><strong>Tree</strong> — «снимок каталога»: таблица имён файлов, прав доступа и ссылок на SHA-1 хэши их blob или вложенных tree.</li>
        <li><strong>Commit</strong> — снимок всего проекта в момент времени: ссылка на корневой <code>tree</code>, ссылки на родительский коммит (или два родителя при слиянии — так получается направленный ациклический граф, <strong>DAG</strong>), автор, дата и сообщение.</li>
      </ol>
      <p>А что такое <strong>ветка</strong> в Git? Обычный текстовый файл длиной 41 байт (40 символов SHA-1 хэша коммита + перевод строки) в папке <code>.git/refs/heads/</code>. Поэтому команда <code>git branch</code> выполняется за миллисекунду, не копирует файлы и не ходит в сеть. Посмотрите на граф объектов ниже и сравните его с цепочкой дельт SVN.</p>

      <div class="widget-card" id="gitDagWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Внутри .git: граф снимков (SHA-1 DAG) против дельт SVN</div>
            <div class="widget-subtitle">Переключайте модель и кликайте по узлам — видно, почему ветка весит 41 байт, а историю нельзя тихо подменить</div>
          </div>
          <div class="tabs-bar" style="margin: 0;">
            <button type="button" class="tab-btn active" data-vcs="git">Git (снимки + DAG)</button>
            <button type="button" class="tab-btn" data-vcs="svn">SVN (дельты на сервере)</button>
          </div>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" id="vcsSvg" viewBox="0 0 780 235" role="img" aria-label="Схема хранения версий в Git и SVN"></svg>
          </div>
          <div class="diagram-inspector" id="vcsInspector"></div>
        </div>
      </div>

      <h3>Почему неизменяемый SHA-1 граф защищает от тихой порчи данных</h3>
      <p>Поскольку хэш каждого коммита вычисляется из хэша его корневого дерева и хэшей всех родительских коммитов, история образует криптографическую цепочку (похожую по идее на дерево Меркла). Невозможно поменять даже один бит в файле пятилетней давности так, чтобы не изменились хэши всех последующих коммитов. На диске же Git всё равно экономит место: при сборке мусора (<code>git gc</code>) похожие версии blob сжимаются внутри <strong>packfile</strong> с помощью дельта-сжатия, но на логическом уровне модель всегда остаётся моделью полных снимков.</p>
    </section>

    <section class="lesson-section">
      <h2 id="git-speed-and-github">Скорость локальной работы и культурный взрыв GitHub (2008)</h2>
      <p>Разница в модели данных напрямую перевелась в привычки программистов. Когда создание ветки и просмотр истории занимают миллисекунды на локальном диске, разработчик спокойно заводит отдельную ветку под каждый баг или эксперимент, делает десятки промежуточных коммитов и без страха рефакторит код. Проверьте разницу в задержках на калькуляторе ниже.</p>

      <div class="widget-card" id="vcsSpeedWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Цена повседневных операций: Централизованный SVN vs Локальный Git</div>
            <div class="widget-subtitle">Задайте сетевую задержку до сервера и глубину истории — сравните отклик инструментов</div>
          </div>
          <span class="badge badge-cobalt" id="vcsSpeedBadge">Локальный диск vs WAN</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="netRtt">Задержка до сервера (RTT)</label>
                <span class="calc-field-val" id="netRttVal">80 мс</span>
              </div>
              <input type="range" id="netRtt" min="5" max="300" step="5" value="80" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="repoFiles">Размер репозитория (тыс. файлов)</label>
                <span class="calc-field-val" id="repoFilesVal">10 тыс.</span>
              </div>
              <input type="range" id="repoFiles" min="1" max="50" step="1" value="10" />
            </div>
          </div>
          <div class="calc-metrics" id="vcsSpeedMetrics"></div>
          <div class="calc-verdict" id="vcsSpeedVerdict"></div>
        </div>
      </div>

      <p>Вторым толчком стал запуск <strong>GitHub в 2008 году</strong> (Том Престон-Вернер, Крис Ванстрат и Пи Джей Хайетт). Сам по себе Git был распределённым инструментом для пересылки патчей по электронной почте (как до сих пор работает ядро Linux). GitHub добавил поверх Git удобный веб-интерфейс, кнопку <strong>Fork</strong> и механизм <strong>Pull Request</strong> с построчным code review и обсуждением прямо рядом с диффом. Это снизило порог участия в чужом проекте с часов до минут и породило массовую культуру современного Open Source.</p>

      <div class="callout callout-note">
        <div class="callout-title">Обратная сторона Git</div>
        <p>За простоту внутренней модели Git заплатил запутанным интерфейсом командной строки (знаменитая разница между <code>checkout</code>, <code>reset</code> и <code>revert</code>, из-за которой в 2019 году пришлось вводить более ясные <code>git switch</code> и <code>git restore</code>) и плохой работой с большими бинарными файлами (игры, 3D-ассеты, веса ML-моделей — для них позже прикрутили костыль Git LFS). Гигантские монорепозитории Google (Piper) и Meta (Sapling) потребовали виртуальных файловых систем поверх VCS, потому что скачивать всю историю целиком на один ноутбук стало невозможно.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по эволюции VCS и архитектуре Git</h2>
      <p>Проверим, как внутреннее устройство Git объясняет его скорость и поведение.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 35</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к Agile и CI/CD</h2>
      <p>Git научил команды мгновенно плодить десятки параллельных веток с фичами. И сразу появилась новая ловушка: если разработчик два месяца сидит в своей длинной ветке, то даже быстрый <code>git merge</code> не спасёт от смысловых конфликтов архитектуры, когда придёт день всё склеить перед релизом.</p>
      <p>В <strong>Уроке 36</strong> разберём, как индустрия перешла от редких релизов на дисках и «недель интеграции» к частым коротким итерациям, Continuous Integration, фича-флагам и метрикам DORA.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и объясните своими словами, почему в Git команда <code>git commit --amend</code> (исправление последнего коммита) безопасна до <code>git push</code>, но ломает работу коллег после того, как вы уже отправили ветку на общий сервер. Подсказка: вспомните, как вычисляется SHA-1 хэш коммита.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Scott Chacon &amp; Ben Straub — «Pro Git» (гл. 10: Git Internals)</strong> — лучший открытый разбор объектов blob, tree, commit и packfiles (git-scm.com/book).</li>
        <li><strong>Linus Torvalds — Tech Talk on Git (Google, 2007)</strong> — жёсткая и честная лекция создателя Git о том, почему он отверг централизованную модель CVS/SVN.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Git DAG vs SVN Delta Explorer */
    const vcsSvg = rootEl.querySelector('#vcsSvg');
    const vcsInspector = rootEl.querySelector('#vcsInspector');
    const vcsBtns = rootEl.querySelectorAll('#gitDagWidget .tab-btn');

    const vcsModels = {
      git: {
        nodes: {
          ref: {
            title: 'Ветка main (.git/refs/heads/main)',
            badge: 'Размер: 41 байт',
            desc: 'Ветка в Git — это не папка с копиями файлов, а обычный текстовый файл с 40-символьным SHA-1 хэшем коммита, на который она указывает.',
            aLabel: 'Почему это быстро',
            a: 'Создание новой ветки — запись 41 байта на локальный SSD (< 1 мс), даже если в проекте 100 000 файлов.',
            bLabel: 'Что такое HEAD',
            b: 'Файл <code>.git/HEAD</code> хранит ссылку на текущую ветку (например, <code>ref: refs/heads/main</code>) или прямой хэш (detached HEAD).'
          },
          commit: {
            title: 'Объект Commit (c3a9f1)',
            badge: 'Снимок + ссылка на родителя',
            desc: 'Хранит SHA-1 корневого дерева (tree), SHA-1 родительского коммита (parent: 91e4b2), автора, время и текст сообщения. Хэш самого коммита зависит от всех этих полей.',
            aLabel: 'Общий предок (merge-base)',
            a: 'Поскольку коммиты хранят явные ссылки на родителей (включая двух родителей при мерже), Git точно находит общего предка для трёхстороннего слияния.',
            bLabel: 'Целостность',
            b: 'Изменить старый коммит незаметно нельзя: поменяется его хэш, а значит, сломаются ссылки всех потомков.'
          },
          tree: {
            title: 'Объект Tree (8b21d0)',
            badge: 'Снимок структуры каталога',
            desc: 'Список записей вида <code>права | тип | SHA-1 | имя_файла</code>. Если в новом коммите изменился только <code>app.js</code>, дерево переиспользует старый SHA-1 для неизменного <code>README.md</code>.',
            aLabel: 'Дедупликация',
            a: 'Неизменившиеся файлы вообще не копируются в новых коммитах — дерево просто указывает на существующий blob.',
            bLabel: 'Экономия места',
            b: 'На диске Git дополнительно упаковывает похожие blob в packfile с дельта-сжатием.'
          },
          blob: {
            title: 'Объект Blob (содержимое файла)',
            badge: 'Контентно-адресуемый',
            desc: 'Хранит только сжатые байты файла, без имени и без пути. Хэш вычисляется от содержимого (<code>blob &lt;size&gt;\\0&lt;bytes&gt;</code>).',
            aLabel: 'Следствие',
            a: 'Два файла с одинаковым содержимым в разных папках хранятся в базе Git ровно один раз.',
            bLabel: 'Бинарный предел',
            b: 'Большие бинарники (видео, PSD) плохо сжимаются дельтами и раздувают локальный клон всем участникам.'
          }
        },
        svg: `
          <defs>
            <marker id="gitArr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
            </marker>
          </defs>
          <g style="color: var(--text-muted);">
            <line class="svg-arrow" x1="158" y1="62" x2="210" y2="62" marker-end="url(#gitArr)" />
            <line class="svg-arrow" x1="362" y1="62" x2="416" y2="62" marker-end="url(#gitArr)" />
            <line class="svg-arrow" x1="286" y1="98" x2="286" y2="136" marker-end="url(#gitArr)" />
            <line class="svg-arrow" x1="362" y1="168" x2="430" y2="152" marker-end="url(#gitArr)" />
            <line class="svg-arrow" x1="362" y1="178" x2="430" y2="196" marker-end="url(#gitArr)" />
          </g>
          <g class="svg-node active" data-part="ref" tabindex="0">
            <rect x="20" y="34" width="136" height="56" rx="10" />
            <text class="node-label" x="88" y="58" text-anchor="middle">HEAD → main</text>
            <text class="node-sub" x="88" y="76" text-anchor="middle">файл 41 байт</text>
          </g>
          <g class="svg-node" data-part="commit" tabindex="0">
            <rect x="212" y="28" width="148" height="68" rx="10" />
            <text class="node-label" x="286" y="54" text-anchor="middle">Commit c3a9f1</text>
            <text class="node-sub" x="286" y="72" text-anchor="middle">parent: 91e4b2</text>
            <text class="node-sub" x="286" y="86" text-anchor="middle">tree: 8b21d0</text>
          </g>
          <g class="svg-node" data-part="commit" tabindex="0">
            <rect x="418" y="34" width="148" height="56" rx="10" />
            <text class="node-label" x="492" y="58" text-anchor="middle">Commit 91e4b2</text>
            <text class="node-sub" x="492" y="76" text-anchor="middle">родитель (DAG)</text>
          </g>
          <g class="svg-node" data-part="tree" tabindex="0">
            <rect x="212" y="138" width="148" height="64" rx="10" />
            <text class="node-label" x="286" y="166" text-anchor="middle">Tree 8b21d0</text>
            <text class="node-sub" x="286" y="185" text-anchor="middle">снимок каталога</text>
          </g>
          <g class="svg-node" data-part="blob" tabindex="0">
            <rect x="432" y="124" width="174" height="44" rx="9" />
            <text class="node-label" x="519" y="144" text-anchor="middle">Blob f41a (app.js v2)</text>
            <text class="node-sub" x="519" y="160" text-anchor="middle">новый объект</text>
          </g>
          <g class="svg-node" data-part="blob" tabindex="0">
            <rect x="432" y="178" width="212" height="44" rx="9" />
            <text class="node-label" x="538" y="198" text-anchor="middle">Blob 19c0 (README.md)</text>
            <text class="node-sub" x="538" y="214" text-anchor="middle">общий с commit 91e4b2!</text>
          </g>
        `
      },
      svn: {
        nodes: {
          server: {
            title: 'Центральный сервер SVN (Единая точка отказа)',
            badge: 'Требует сеть для истории и коммитов',
            desc: 'Вся история ревизий (r1, r2, ..., r5400) хранится на одном сервере. На компьютере программиста лежит только рабочая копия одной текущей ревизии.',
            aLabel: 'Плюс модели',
            a: 'Простая ментальная модель (линейные номера ревизий r101, r102) и лёгкий частичный чекаут подпапки.',
            bLabel: 'Главная боль',
            b: 'Без доступа к серверу нельзя коммитить, смотреть <code>svn log</code> или создавать ветки. Падение сервера останавливает всю команду.'
          },
          deltas: {
            title: 'Цепочка дельт по файлам (r1 → Δ2 → Δ3 → Δ4)',
            badge: 'Патчи поверх базового файла',
            desc: 'Изменения мыслятся как последовательность текстовых различий к файлам. Ветки создаются копированием папки <code>/trunk</code> в <code>/branches/x</code> на сервере.',
            aLabel: 'Проблема слияний (merge hell)',
            a: 'До SVN 1.5 система не отслеживала историю слияний (mergeinfo), из-за чего повторный мерж из ветки накатывал те же патчи повторно и порождал хаос конфликтов.',
            bLabel: 'Культурное следствие',
            b: 'Команды боялись ветвиться и держали сырые правки локально без коммитов неделями.'
          }
        },
        svg: `
          <defs>
            <marker id="svnArr" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
            </marker>
          </defs>
          <g style="color: var(--text-muted);">
            <line class="svg-arrow" x1="256" y1="115" x2="314" y2="115" marker-end="url(#svnArr)" />
            <line class="svg-arrow" x1="454" y1="115" x2="494" y2="115" marker-end="url(#svnArr)" />
            <line class="svg-arrow" x1="612" y1="115" x2="652" y2="115" marker-end="url(#svnArr)" />
          </g>
          <g class="svg-node active" data-part="server" tabindex="0">
            <rect x="24" y="42" width="230" height="146" rx="12" />
            <text class="node-label" x="139" y="84" text-anchor="middle">Центральный SVN-сервер</text>
            <text class="node-sub" x="139" y="108" text-anchor="middle">/trunk + /branches/...</text>
            <text class="node-sub" x="139" y="130" text-anchor="middle">Каждый commit / branch = сеть</text>
            <text class="node-sub" x="139" y="152" text-anchor="middle">Офлайн-работа невозможна</text>
          </g>
          <g class="svg-node" data-part="deltas" tabindex="0">
            <rect x="316" y="76" width="136" height="78" rx="10" />
            <text class="node-label" x="384" y="108" text-anchor="middle">Файл A (r1)</text>
            <text class="node-sub" x="384" y="128" text-anchor="middle">базовая версия</text>
          </g>
          <g class="svg-node" data-part="deltas" tabindex="0">
            <rect x="496" y="76" width="114" height="78" rx="10" />
            <text class="node-label" x="553" y="108" text-anchor="middle">+ Δ r2</text>
            <text class="node-sub" x="553" y="128" text-anchor="middle">патч 1</text>
          </g>
          <g class="svg-node" data-part="deltas" tabindex="0">
            <rect x="654" y="76" width="106" height="78" rx="10" />
            <text class="node-label" x="707" y="108" text-anchor="middle">+ Δ r3</text>
            <text class="node-sub" x="707" y="128" text-anchor="middle">патч 2</text>
          </g>
        `
      }
    };

    let currVcs = 'git';
    function renderVcsModel(mode) {
      currVcs = mode;
      vcsBtns.forEach((b) => b.classList.toggle('active', b.dataset.vcs === mode));
      const cfg = vcsModels[mode];
      vcsSvg.innerHTML = cfg.svg;
      const firstKey = Object.keys(cfg.nodes)[0];
      vcsSvg.querySelectorAll('.svg-node').forEach((node) => {
        node.addEventListener('click', () => renderVcsInspector(node.dataset.part));
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            renderVcsInspector(node.dataset.part);
          }
        });
      });
      renderVcsInspector(firstKey);
    }

    function renderVcsInspector(key) {
      const info = vcsModels[currVcs].nodes[key];
      if (!info || !vcsInspector) return;
      vcsSvg.querySelectorAll('.svg-node').forEach((n) => n.classList.toggle('active', n.dataset.part === key));
      vcsInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">${info.aLabel}</div>
            <div>${info.a}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">${info.bLabel}</div>
            <div>${info.b}</div>
          </div>
        </div>
      `;
    }

    vcsBtns.forEach((b) => b.addEventListener('click', () => renderVcsModel(b.dataset.vcs)));
    if (vcsSvg) renderVcsModel('git');

    /* 2. SVN vs Git Speed Calculator */
    const rttInput = rootEl.querySelector('#netRtt');
    const filesInput = rootEl.querySelector('#repoFiles');
    const rttVal = rootEl.querySelector('#netRttVal');
    const filesVal = rootEl.querySelector('#repoFilesVal');
    const speedMetrics = rootEl.querySelector('#vcsSpeedMetrics');
    const speedVerdict = rootEl.querySelector('#vcsSpeedVerdict');

    function renderVcsSpeed() {
      const rtt = Number(rttInput.value);
      const filesK = Number(filesInput.value);
      rttVal.textContent = `${rtt} мс`;
      filesVal.textContent = `${filesK} тыс.`;

      // Estimates in ms
      const svnBranchMs = Math.round(rtt * 4 + filesK * 12 + 350);
      const gitBranchMs = 2; // write 41 bytes locally
      const svnCommitMs = Math.round(rtt * 5 + 420);
      const gitCommitMs = Math.round(15 + filesK * 0.8);
      const svnLogMs = Math.round(rtt * 3 + 280);
      const gitLogMs = 12;

      const speedup = Math.round(svnBranchMs / gitBranchMs);

      speedMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Создать ветку (branch)</div>
          <div class="metric-value">Git ~${gitBranchMs} мс</div>
          <div class="metric-hint">SVN: ~${(svnBranchMs / 1000).toFixed(2)} с (в ${speedup}× медленнее)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Зафиксировать коммит</div>
          <div class="metric-value">Git ~${gitCommitMs} мс</div>
          <div class="metric-hint">SVN: ~${(svnCommitMs / 1000).toFixed(2)} с (ждёт сервер)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Просмотр истории (log)</div>
          <div class="metric-value">Git ~${gitLogMs} мс</div>
          <div class="metric-hint">SVN: ~${(svnLogMs / 1000).toFixed(2)} с · Git работает офлайн</div>
        </div>
      `;
      speedVerdict.innerHTML = `<strong>Почему это поменяло процесс разработки:</strong> при задержке сети ${rtt} мс (удалённая команда или VPN) каждая операция в SVN прерывает поток мыслей разработчика. В Git коммит, ветвление и <code>git log</code> работают с локальным SSD за миллисекунды — сеть нужна только в момент осознанного <code>push / pull</code>.`;
    }

    if (rttInput && filesInput) {
      [rttInput, filesInput].forEach((el) => el.addEventListener('input', renderVcsSpeed));
      renderVcsSpeed();
    }

    /* 3. Quiz (answers distributed: [1, 0, 3, 2, 0, 3]) */
    const quizData = [
      {
        q: '1. Какое конкретное событие в апреле 2005 года подтолкнуло Линуса Торвальдса за две недели написать Git?',
        options: [
          'Закрытие компании GitHub из-за нехватки серверов',
          'Отзыв бесплатной лицензии на проприетарную систему BitKeeper у сообщества разработчиков ядра Linux',
          'Выход первой версии операционной системы Windows Vista',
          'Появление языка программирования JavaScript'
        ],
        answer: 1,
        explanation: 'Ядро Linux жило на BitKeeper с 2002 года. После конфликта вокруг реверс-инжиниринга протокола доступ отозвали, и сообществу срочно понадобилась быстрая открытая распределённая VCS.'
      },
      {
        q: '2. Чем на физическом уровне является ветка (branch) внутри локального репозитория Git?',
        options: [
          'Маленьким текстовым файлом длиной 41 байт, содержащим SHA-1 хэш коммита, на который указывает ветка',
          'Полной копией всех исходных файлов проекта в отдельной скрытой папке',
          'Таблицей в реляционной базе данных PostgreSQL',
          'Записью в реестре DNS центрального сервера'
        ],
        answer: 0,
        explanation: 'Поскольку ветка — это просто подвижный указатель на коммит, <code>git branch</code> работает мгновенно и почти не тратит места на диске.'
      },
      {
        q: '3. Как Git защищает историю коммитов от незаметной порчи диска или тихой подмены старых файлов?',
        options: [
          'Хранит три бумажные распечатки кода в дата-центре',
          'Запрещает редактировать любые файлы длиннее 100 строк',
          'Требует вводить пароль администратора перед каждым чтением файла',
          'Вычисляет криптографический хэш (SHA-1/SHA-256) каждого объекта, дерева и коммита вместе со ссылками на родителей — изменение одного бита в прошлом меняет все последующие хэши'
        ],
        answer: 3,
        explanation: 'Цепочка хэшей (граф Меркла) гарантирует целостность: никто не сможет незаметно подменить строчку в коммите двухлетней давности без пересчёта всей ветки.'
      },
      {
        q: '4. Почему в модели Git хранение полных снимков (trees + blobs) в каждом коммите не приводит к гигантскому раздуванию диска?',
        options: [
          'Потому что Git автоматически удаляет коммиты старше 30 дней',
          'Потому что Git хранит только комментарии, а сам код удаляет',
          'Неизменившиеся файлы не копируются (дерево ссылается на прежний blob по хэшу), а похожие объекты сжимаются в packfile с помощью дельт',
          'Потому что Git хранит все файлы на серверах Google'
        ],
        answer: 2,
        explanation: 'Логически каждый коммит — полный снимок, но физически общие blob дедуплицируются по хэшу, а сборка мусора упаковывает старые версии с дельта-сжатием.'
      },
      {
        q: '5. Какую главную проблему Subversion (SVN) сняла распределённая модель Git с явным графом родителей (DAG)?',
        options: [
          'Зависимость от центрального сервера для каждого коммита и болезненные слияния веток («merge hell») без точной истории общих предков',
          'Отсутствие подсветки синтаксиса в текстовом редакторе',
          'Невозможность компилировать программы на языке C',
          'Слишком маленький размер жёстких дисков у ноутбуков'
        ],
        answer: 0,
        explanation: 'Локальная полная история и явный граф слияний сделали ветки дешёвыми, а трёхсторонний merge предсказуемым.'
      },
      {
        q: '6. Что добавил GitHub (2008) поверх движка Git, радикально ускорив сотрудничество разработчиков?',
        options: [
          'Заменил формат SHA-1 на хранение файлов в Excel',
          'Отменил необходимость писать тесты перед слиянием кода',
          'Сделал Git платной проприетарной программой для одного компьютера',
          'Удобный веб-слой вокруг репозиториев: мгновенные форки (Fork) и Pull Request со встроенным построчным code review'
        ],
        answer: 3,
        explanation: 'Git дал распределённый движок, а GitHub превратил его в социальную и рабочую платформу с низким порогом входа для ревью и вклада в открытые проекты.'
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
