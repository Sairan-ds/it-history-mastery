window.ITH_LESSONS['31-linux-namespaces-and-docker'] = {
  lead: 'Docker не изобрёл контейнеры: изолировать процессы в Linux умели ещё в 2008 году, а в FreeBSD — в 2000-м. Но именно формат слоёного образа и одна команда docker run в 2013 году закрыли многолетнюю войну «у меня на ноутбуке работает, а на проде падает».',
  html: `
    <section class="lesson-section">
      <h2 id="snowflake-wall">Стена эпохи: ад зависимостей и серверы-снежинки</h2>
      <p>В 2010 году типичный деплой выглядел так: разработчик писал код на ноутбуке с Python 2.7 и свежей <code>libssl</code>, отдавал архив администратору, а тот раскладывал файлы на продакшен-сервер с Ubuntu двухлетней давности. Рядом на том же сервере уже крутился старый биллинг, которому требовалась прежняя версия OpenSSL. Обновишь библиотеку — сломаешь биллинг. Не обновишь — не запустится новый релиз.</p>
      <p>За годы ручных правок каждый сервер превращался в <strong>«снежинку» (snowflake server)</strong>: уникальную комбинацию пакетов, забытых кронов и правок в <code>/etc</code>, которую страшно трогать и невозможно повторить на чистой машине.</p>
      <p>Индустрия перепробовала два выхода, и оба упёрлись в ограничения:</p>
      <ul>
        <li><strong>Конфигурационный менеджмент (Chef, Puppet, Ansible).</strong> Инженеры описывали установку пакетов скриптами. Но скрипты выполнялись поверх живого меняющегося состояния ОС: сегодня репозиторий <code>apt</code> отдал минорную версию библиотеки чуть новее, и «одинаковые» серверы начинали вести себя по-разному.</li>
        <li><strong>Виртуальные машины (одна VM на сервис).</strong> Изоляция была железной, но дорогой. Каждая VM тащила отдельное гостевое ядро ОС, резервировала гигабайты оперативной памяти, весила на диске 2–10 ГБ и стартовала 30–90 секунд. Держать на ноутбуке разработчика десять таких VM одновременно было физически невозможно.</li>
      </ul>

      <div class="callout callout-accent">
        <div class="callout-title">Аналогия из логистики</div>
        <p>До 1956 года грузчики часами перекладывали мешки, бочки и ящики вручную при каждой перевалке с грузовика на корабль. Появление стандартного стального контейнера Малкольма Маклина ускорило порты в десятки раз: крану всё равно, что внутри ящика — зерно или станки. Программистам нужен был точно такой же стандарт упаковки кода вместе со всеми библиотеками, но без тяжести целой виртуальной машины.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="linux-primitives">Из чего на самом деле сделан контейнер: никакой магии</h2>
      <p>Популярное заблуждение — представлять контейнер как «маленькую виртуальную машину». С точки зрения ядра Linux контейнера вообще не существует. Есть обычный процесс Linux, который запускается на том же самом ядре хоста, что и остальные программы, но заключён в три механизма ядра:</p>
      <ol>
        <li><strong>Namespaces (пространства имён, 2002–2013).</strong> Определяют, <em>что процесс может видеть</em>. Через системный вызов <code>clone()</code> или <code>unshare()</code> процессу выдают личное дерево PID (он думает, что он <code>PID 1</code>), свой сетевой стек с IP-адресом и таблицей маршрутов (<code>net</code>), свою точку монтирования корня файловой системы (<code>mnt</code>), своё имя хоста (<code>uts</code>), IPC и таблицу пользователей (<code>user</code>).</li>
        <li><strong>cgroups (Control Groups, Google, 2007).</strong> Определяют, <em>сколько ресурсов процесс может съесть</em>. Инженеры Google (Пол Менаж и Рохит Сет) добавили в ядро Linux иерархические лимиты CPU, оперативной памяти и дискового I/O. Если процесс внутри контейнера утёк по памяти, OOM Killer прибьёт только его, не положив весь хост.</li>
        <li><strong>Слоёная файловая система с Copy-on-Write (AUFS → OverlayFS).</strong> Позволяет склеить несколько неизменяемых каталогов-слоёв (<code>lowerdir</code>: базовый Alpine/Debian + рантайм Python + библиотеки) с одним тонким слоем для записи (<code>upperdir</code>). Десять контейнеров на одном хосте делят общие слои на диске и в кэше страниц памяти, не копируя гигабайты.</li>
      </ol>
      <p>Посмотрите на интерактивной схеме ниже, где проходит граница изоляции у виртуальной машины и у контейнера — кликните по компонентам стека.</p>

      <div class="widget-card" id="vmContainerWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Анатомия стека: Виртуальная машина vs Контейнер Linux</div>
            <div class="widget-subtitle">Переключайте режим и кликайте по слоям — видно, почему контейнер стартует за миллисекунды</div>
          </div>
          <div class="tabs-bar" style="margin: 0;">
            <button type="button" class="tab-btn active" data-mode="container">Контейнер (Docker / containerd)</button>
            <button type="button" class="tab-btn" data-mode="vm">Виртуальная машина (KVM)</button>
          </div>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" id="stackSvg" viewBox="0 0 780 250" role="img" aria-label="Сравнение архитектуры виртуальной машины и контейнера"></svg>
          </div>
          <div class="diagram-inspector" id="stackInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="docker-2013">Почему победил Docker (2013), а не LXC и не FreeBSD Jails</h2>
      <p>Изоляция процессов без гипервизора появилась задолго до Docker: <code>chroot</code> (1979), FreeBSD Jails (2000), Solaris Zones (2004), OpenVZ (2005) и Linux Containers / LXC (2008). Даже сама первая версия Docker (внутри PaaS-стартапа dotCloud Соломона Хайкса) была обёрткой вокруг LXC.</p>
      <p>Почему LXC оставался инструментом для узкого круга системных администраторов, а Docker за два года стал стандартом всей индустрии? Хайкс и команда решили <strong>задачу дистрибуции и удобства разработчика</strong>:</p>
      <ul>
        <li><strong>Dockerfile.</strong> Текстовый рецепт сборки окружения, который живёт в том же Git-репозитории, что и код.</li>
        <li><strong>Контентно-адресуемые слои и кэш.</strong> Каждый шаг рецепта создаёт неизменяемый слой с SHA-256 хэшем. Если зависимости не менялись, повторная сборка переиспользует слои за секунду, а по сети скачивается только изменившаяся дельта.</li>
        <li><strong>Registry (Docker Hub).</strong> Единый «npm для системных окружений»: вместо ручной сборки Postgres или Redis достаточно написать <code>docker run postgres:16</code>.</li>
        <li><strong>Неизменяемый артефакт (immutable artifact).</strong> Один и тот же образ по хэшу проходит ноутбук разработчика, CI-тесты, стейджинг и продакшен. Состояние больше не собирается скриптами на живом сервере.</li>
      </ul>

      <div class="widget-card" id="dockerfileWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор кэша слоёв Dockerfile и Multi-stage сборки</div>
            <div class="widget-subtitle">Сравните наивный Dockerfile, правильный порядок слоёв и multi-stage при правке одной строки кода</div>
          </div>
          <span class="badge badge-emerald" id="dfModeBadge">Оптимизировано</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="dfStrategyBar">
            <button type="button" class="tab-btn" data-strat="naive">1. Наивный (COPY . . сначала)</button>
            <button type="button" class="tab-btn active" data-strat="cached">2. Раздельные слои (кэш)</button>
            <button type="button" class="tab-btn" data-strat="multistage">3. Multi-stage (distroless/slim)</button>
          </div>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 14px;">
            <span style="font-size: 13px; color: var(--text-muted); font-weight: 600;">Что изменил разработчик:</span>
            <button type="button" class="btn btn-sm btn-primary" data-change="code" id="dfChangeCode">Поправил 1 строку в app.py / main.go</button>
            <button type="button" class="btn btn-sm btn-secondary" data-change="deps" id="dfChangeDeps">Обновил библиотеку в lockfile</button>
          </div>
          <pre id="dfPreview" style="margin-top: 0;"></pre>
          <div class="calc-metrics" id="dfMetrics"></div>
          <div class="calc-verdict" id="dfVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="side-effects">Побочный эффект: общее ядро и зоопарк контейнеров</h2>
      <p>За скорость старта в миллисекунды контейнеры заплатили ослаблением границы изоляции. Поскольку все контейнеры на машине вызывают одно и то же ядро Linux напрямую через сотни системных вызовов (syscalls), критическая уязвимость в ядре (например, Dirty COW в 2016 году или Dirty Pipe в 2022-м) позволяет злоумышленнику сбежать из контейнера на хост (container escape).</p>
      <p>Поэтому там, где на одном сервере запускается недоверенный чужой код (например, AWS Lambda, Fargate или онлайн-песочницы), поверх контейнеров снова возвращают лёгкую аппаратную изоляцию: <strong>AWS Firecracker</strong> (микро-VM на KVM со стартом ~125 мс) или <strong>gVisor</strong> (перехват сисколов в user space).</p>
      <p>В 2015 году индустрия зафиксировала формат образов и рантаймов в открытом стандарте <strong>OCI (Open Container Initiative)</strong>, отвязав контейнеры от одной компании Docker Inc. — так появились <code>containerd</code>, <code>CRI-O</code> и <code>Podman</code>.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по контейнерам и ядру Linux</h2>
      <p>Проверьте, как устроены контейнеры под капотом и чем они отличаются от виртуальных машин.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 31</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: от одного контейнера к тысячам</h2>
      <p>Упаковать приложение в образ и запустить его командой <code>docker run</code> на одном сервере оказалось элементарно. Проблемы начались в день, когда контейнеров стало двести, а серверов — тридцать: кто перезапустит контейнер, если физическая машина сгорела ночью? Как раскатить новую версию без разрыва активных соединений? Как один контейнер найдёт IP другого, если они переезжают между хостами?</p>
      <p>В <strong>Уроке 32</strong> разберём, как Google десять лет решал эту задачу системой Borg, а затем подарил индустрии оркестратор Kubernetes.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте на вопрос с собеседования: <em>почему на macOS или Windows команда <code>docker run</code> всё равно вынуждена запускать скрытую виртуальную машину Linux, а на Linux-сервере в проде работает напрямую без гипервизора?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>OCI Image &amp; Runtime Specifications</strong> — открытые стандарты формата слоёных образов и запуска контейнеров (opencontainers.org).</li>
        <li><strong>Solomon Hykes — «The future of Linux Containers» (PyCon, 2013)</strong> — знаменитое 5-минутное демо, с которого начался взлёт Docker.</li>
        <li><strong>Alexandru Agache et al. — «Firecracker: Lightweight Virtualization for Serverless Applications» (NSDI, 2020)</strong> — почему в мультиарендном облаке снова понадобилась аппаратная граница поверх контейнеров.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. VM vs Container Interactive Stack SVG */
    const stackSvg = rootEl.querySelector('#stackSvg');
    const stackInspector = rootEl.querySelector('#stackInspector');
    const modeBtns = rootEl.querySelectorAll('#vmContainerWidget .tab-btn');

    const stackInfo = {
      container: {
        nodes: {
          apps: {
            title: 'Процессы приложений (Контейнеры A, B, C)',
            badge: 'Старт: 50–300 мс · RAM: только процесс',
            desc: 'С точки зрения хоста это обычные Linux-процессы, которые видны в общем <code>ps aux</code> на хосте. Внутри контейнера процесс считает себя PID 1 и видит только свои файлы и сеть.',
            leftLabel: 'Механика',
            left: 'У каждого контейнера своя папка зависимостей (Python 3.11 vs 3.12, своя OpenSSL), собранная в OCI-образе.',
            rightLabel: 'Риск',
            right: 'Запуск под root внутри контейнера без user namespaces повышает ущерб при побеге через баг ядра.'
          },
          ns: {
            title: 'Linux Namespaces + cgroups + seccomp',
            badge: 'Изоляция видимости + лимиты ресурсов',
            desc: 'Namespaces (PID, NET, MNT, UTS, IPC, USER) прячут от процесса чужие процессы и файлы. cgroups ограничивают доли CPU, потолок памяти и скорость диска, а seccomp фильтрует опасные системные вызовы.',
            leftLabel: 'Системные вызовы',
            left: '<code>clone(CLONE_NEWPID | CLONE_NEWNET | ...)</code>, иерархия файлов в <code>/sys/fs/cgroup</code>.',
            rightLabel: 'Чего не даёт',
            right: 'Не создаёт второго ядра ОС: все сисколы всё равно летят в общее ядро хоста.'
          },
          overlay: {
            title: 'OverlayFS (Copy-on-Write слои)',
            badge: 'Общие read-only слои',
            desc: 'Базовые слои образа монтируются только на чтение и разделяются между всеми контейнерами на машине. Запись идёт в тонкий верхний слой (upperdir), который исчезает при удалении контейнера.',
            leftLabel: 'Экономия',
            left: '20 контейнеров на одном базовом образе Debian занимают место одной копии базового слоя, а не двадцати.',
            rightLabel: 'Ловушка',
            right: 'Писать базы данных и логи прямо в writable layer контейнера медленно и опасно — для состояния используют volumes.'
          },
          hostkernel: {
            title: 'Общее ядро Linux хоста',
            badge: '1 ядро на весь сервер',
            desc: 'Один планировщик задач, один сетевой стек и один кэш страниц памяти (page cache) обслуживают все контейнеры напрямую без эмуляции железа.',
            leftLabel: 'Плюс',
            left: 'Почти нулевой оверхед на CPU и RAM, мгновенный запуск сотен контейнеров на одном сервере.',
            rightLabel: 'Ограничение',
            right: 'Внутри Linux-хоста нельзя запустить Windows-контейнер; критическая уязвимость ядра затрагивает все контейнеры на узле.'
          }
        },
        svg: `
          <g class="svg-node active" data-part="apps" tabindex="0">
            <rect x="24" y="16" width="224" height="54" rx="10" />
            <text class="node-label" x="136" y="40" text-anchor="middle">Контейнер A (App + Libs)</text>
            <text class="node-sub" x="136" y="57" text-anchor="middle">PID 1 внутри · ~40 МБ RAM</text>
          </g>
          <g class="svg-node" data-part="apps" tabindex="0">
            <rect x="278" y="16" width="224" height="54" rx="10" />
            <text class="node-label" x="390" y="40" text-anchor="middle">Контейнер B (App + Libs)</text>
            <text class="node-sub" x="390" y="57" text-anchor="middle">PID 1 внутри · ~65 МБ RAM</text>
          </g>
          <g class="svg-node" data-part="apps" tabindex="0">
            <rect x="532" y="16" width="224" height="54" rx="10" />
            <text class="node-label" x="644" y="40" text-anchor="middle">Контейнер C (App + Libs)</text>
            <text class="node-sub" x="644" y="57" text-anchor="middle">PID 1 внутри · ~25 МБ RAM</text>
          </g>

          <g class="svg-node" data-part="overlay" tabindex="0">
            <rect x="24" y="84" width="732" height="44" rx="10" />
            <text class="node-label" x="390" y="105" text-anchor="middle">OverlayFS (Copy-on-Write слои) + containerd / runc</text>
            <text class="node-sub" x="390" y="121" text-anchor="middle">Общие неизменяемые слои (lowerdir) + тонкий слой записи (upperdir)</text>
          </g>

          <g class="svg-node" data-part="ns" tabindex="0">
            <rect x="24" y="140" width="732" height="44" rx="10" />
            <text class="node-label" x="390" y="161" text-anchor="middle">Граница изоляции: Namespaces (видимость) + cgroups (лимиты CPU/RAM) + seccomp</text>
            <text class="node-sub" x="390" y="177" text-anchor="middle">Обычные процессы ядра, изолированные программными таблицами</text>
          </g>

          <g class="svg-node" data-part="hostkernel" tabindex="0">
            <rect x="24" y="196" width="732" height="44" rx="10" />
            <text class="node-label" x="390" y="217" text-anchor="middle">Общее ядро Linux хоста + Физическое железо</text>
            <text class="node-sub" x="390" y="233" text-anchor="middle">Без дублирования ОС · Прямой доступ к page cache и планировщику</text>
          </g>
        `
      },
      vm: {
        nodes: {
          vmapp: {
            title: 'Приложения внутри отдельных VM',
            badge: 'Старт: 20–90 сек · Образ: 2–10 ГБ',
            desc: 'Каждое приложение работает внутри собственной полноценной ОС (может быть Linux, Windows или BSD на одном и том же физическом сервере).',
            leftLabel: 'Плюс',
            left: 'Можно запускать абсолютно разные ОС и версии ядер рядом на одном сервере.',
            rightLabel: 'Минус',
            right: 'Тяжёлые диски, долгий холодный старт и ручной или медленный цикл пересборки образов.'
          },
          guestkernel: {
            title: 'Дублируемые гостевые ядра ОС (Guest OS × 3)',
            badge: 'Жёсткая граница по памяти и ядру',
            desc: 'Каждая VM держит собственный экземпляр ядра ОС, systemd, сетевой стек и файловый кэш. Память, выделенная под VM, часто простаивает внутри неё и не отдаётся соседу.',
            leftLabel: 'Безопасность',
            left: 'Даже получив root внутри гостевого ядра, атакующий упирается в аппаратную границу гипервизора.',
            rightLabel: 'Цена',
            right: 'Сотни мегабайт RAM и десятки процентов CPU уходят на обслуживание копий ОС вместо полезного кода.'
          },
          hyper: {
            title: 'Гипервизор (KVM / Xen / ESXi) + VT-x / AMD-V',
            badge: 'Аппаратная изоляция CPU',
            desc: 'Работает в привилегированном аппаратном режиме процессора, транслирует таблицы страниц памяти (EPT/NPT) и эмулирует виртуальные устройства (virtio).',
            leftLabel: 'Где незаменим',
            left: 'Публичные облака, запуск недоверенного кода (Firecracker в AWS Lambda) и строгая мультитенантность.',
            rightLabel: 'Связка с контейнерами',
            right: 'В реальном продакшене почти всегда комбинируют: облако даёт VM для изоляции клиентов, а внутри VM крутятся контейнеры.'
          }
        },
        svg: `
          <g class="svg-node active" data-part="vmapp" tabindex="0">
            <rect x="24" y="16" width="224" height="50" rx="10" />
            <text class="node-label" x="136" y="38" text-anchor="middle">App A + Libs</text>
            <text class="node-sub" x="136" y="55" text-anchor="middle">VM 1 (Ubuntu)</text>
          </g>
          <g class="svg-node" data-part="vmapp" tabindex="0">
            <rect x="278" y="16" width="224" height="50" rx="10" />
            <text class="node-label" x="390" y="38" text-anchor="middle">App B + Libs</text>
            <text class="node-sub" x="390" y="55" text-anchor="middle">VM 2 (Windows)</text>
          </g>
          <g class="svg-node" data-part="vmapp" tabindex="0">
            <rect x="532" y="16" width="224" height="50" rx="10" />
            <text class="node-label" x="644" y="38" text-anchor="middle">App C + Libs</text>
            <text class="node-sub" x="644" y="55" text-anchor="middle">VM 3 (Alpine)</text>
          </g>

          <g class="svg-node" data-part="guestkernel" tabindex="0">
            <rect x="24" y="78" width="224" height="54" rx="10" />
            <text class="node-label" x="136" y="102" text-anchor="middle">Гостевое ядро ОС #1</text>
            <text class="node-sub" x="136" y="119" text-anchor="middle">+ systemd + RAM кэш</text>
          </g>
          <g class="svg-node" data-part="guestkernel" tabindex="0">
            <rect x="278" y="78" width="224" height="54" rx="10" />
            <text class="node-label" x="390" y="102" text-anchor="middle">Гостевое ядро ОС #2</text>
            <text class="node-sub" x="390" y="119" text-anchor="middle">+ драйверы + RAM кэш</text>
          </g>
          <g class="svg-node" data-part="guestkernel" tabindex="0">
            <rect x="532" y="78" width="224" height="54" rx="10" />
            <text class="node-label" x="644" y="102" text-anchor="middle">Гостевое ядро ОС #3</text>
            <text class="node-sub" x="644" y="119" text-anchor="middle">+ init + RAM кэш</text>
          </g>

          <g class="svg-node" data-part="hyper" tabindex="0">
            <rect x="24" y="146" width="732" height="94" rx="10" />
            <text class="node-label" x="390" y="178" text-anchor="middle">Гипервизор (KVM / Xen / Nitro) + Аппаратная изоляция (VT-x / AMD-V)</text>
            <text class="node-sub" x="390" y="200" text-anchor="middle">Физическое железо сервера · Жёсткая изоляция ценой дублирования ядер ОС</text>
            <text class="node-sub" x="390" y="220" text-anchor="middle">Холодный старт 20–90 с · Образы по 2–10 ГБ</text>
          </g>
        `
      }
    };

    let currentMode = 'container';
    function renderStackMode(mode) {
      currentMode = mode;
      modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
      const cfg = stackInfo[mode];
      stackSvg.innerHTML = cfg.svg;
      const firstKey = Object.keys(cfg.nodes)[0];
      bindStackNodes();
      renderStackInspector(firstKey);
    }

    function renderStackInspector(partKey) {
      const cfg = stackInfo[currentMode];
      const info = cfg.nodes[partKey];
      if (!info || !stackInspector) return;
      stackSvg.querySelectorAll('.svg-node').forEach((n) => n.classList.toggle('active', n.dataset.part === partKey));
      stackInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.badge}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.desc}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">${info.leftLabel}</div>
            <div>${info.left}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--rose);">${info.rightLabel}</div>
            <div>${info.right}</div>
          </div>
        </div>
      `;
    }

    function bindStackNodes() {
      stackSvg.querySelectorAll('.svg-node').forEach((node) => {
        node.addEventListener('click', () => renderStackInspector(node.dataset.part));
        node.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            renderStackInspector(node.dataset.part);
          }
        });
      });
    }

    modeBtns.forEach((btn) => btn.addEventListener('click', () => renderStackMode(btn.dataset.mode)));
    if (stackSvg) renderStackMode('container');

    /* 2. Dockerfile Layer Cache & Multi-stage Simulator */
    const dfSpecs = {
      naive: {
        badge: 'Кэш ломается при каждом коммите',
        badgeCls: 'badge badge-rose',
        code: `FROM golang:1.22              # 840 МБ (компилятор + утилиты)
WORKDIR /app
COPY . .                      # Слой 2: меняется при ЛЮБОЙ правке кода!
RUN go mod download           # Слой 3: сбрасывается вместе со слоем 2
RUN go build -o server .      # Слой 4: сборка бинарника
CMD ["./server"]`,
        codeChange: { time: '94 сек', cacheHit: '1 / 4 слоёв', size: '1 080 МБ', verdict: 'Правка одной строки в коде инвалидировала COPY . ., и Docker заново скачал все зависимости из сети. Вдобавок в продакшен уехал весь компилятор Go размером гигабайт.' },
        depsChange: { time: '98 сек', cacheHit: '1 / 4 слоёв', size: '1 080 МБ', verdict: 'При обновлении зависимостей снова пересобирается всё целиком, а образ остаётся огромным и содержит лишние инструменты для атакующего (curl, gcc, shell).' }
      },
      cached: {
        badge: 'Быстрая пересборка (кэш зависимостей)',
        badgeCls: 'badge badge-accent',
        code: `FROM golang:1.22              # 840 МБ
WORKDIR /app
COPY go.mod go.sum ./         # Слой 2: меняется редко
RUN go mod download           # Слой 3: берётся из кэша!
COPY . .                      # Слой 4: меняется часто
RUN go build -o server .      # Слой 5: быстрая пересборка
CMD ["./server"]`,
        codeChange: { time: '7 сек', cacheHit: '3 / 5 слоёв', size: '1 080 МБ', verdict: 'Порядок инструкций от редко меняющихся к часто меняющимся спас время сборки (7 сек вместо 94). Но итоговый образ всё ещё весит больше гигабайта, потому что компилятор остался внутри.' },
        depsChange: { time: '91 сек', cacheHit: '1 / 5 слоёв', size: '1 080 МБ', verdict: 'Lockfile изменился — слои зависимостей честно пересобрались, и новый кэш сохранится для всех следующих правок кода.' }
      },
      multistage: {
        badge: 'Multi-stage: быстро и 24 МБ в прод',
        badgeCls: 'badge badge-emerald',
        code: `FROM golang:1.22 AS builder   # Стадия сборки (не попадёт в прод)
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o server .

FROM gcr.io/distroless/static # Финальный образ: только CA-сертификаты + бинарник
COPY --from=builder /app/server /server
ENTRYPOINT ["/server"]`,
        codeChange: { time: '8 сек', cacheHit: '4 / 6 слоёв', size: '24 МБ', verdict: 'Пересборка заняла 8 секунд, а в продакшен поехал минимальный образ 24 МБ без компилятора, пакетного менеджера и даже без /bin/sh. Деплой и автоскейлинг ускорились в десятки раз.' },
        depsChange: { time: '92 сек', cacheHit: '1 / 6 слоёв', size: '24 МБ', verdict: 'Зависимости скачались один раз на стадии builder, но в финальный образ попал только скомпилированный бинарник 24 МБ.' }
      }
    };

    let dfStrat = 'cached';
    let dfChange = 'code';
    const dfPreview = rootEl.querySelector('#dfPreview');
    const dfMetrics = rootEl.querySelector('#dfMetrics');
    const dfVerdict = rootEl.querySelector('#dfVerdict');
    const dfModeBadge = rootEl.querySelector('#dfModeBadge');
    const dfStratBtns = rootEl.querySelectorAll('#dfStrategyBar .tab-btn');
    const dfCodeBtn = rootEl.querySelector('#dfChangeCode');
    const dfDepsBtn = rootEl.querySelector('#dfChangeDeps');

    function renderDockerfileSim() {
      const s = dfSpecs[dfStrat];
      const run = dfChange === 'code' ? s.codeChange : s.depsChange;
      dfStratBtns.forEach((b) => b.classList.toggle('active', b.dataset.strat === dfStrat));
      if (dfCodeBtn && dfDepsBtn) {
        dfCodeBtn.className = dfChange === 'code' ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-secondary';
        dfDepsBtn.className = dfChange === 'deps' ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-secondary';
      }
      if (dfModeBadge) {
        dfModeBadge.textContent = s.badge;
        dfModeBadge.className = s.badgeCls;
      }
      if (dfPreview) dfPreview.textContent = s.code;
      if (dfMetrics) {
        dfMetrics.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Время пересборки в CI</div>
            <div class="metric-value">${run.time}</div>
            <div class="metric-hint">после push в репозиторий</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Попадание в кэш слоёв</div>
            <div class="metric-value">${run.cacheHit}</div>
            <div class="metric-hint">переиспользовано по SHA-256</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Размер образа в Registry</div>
            <div class="metric-value">${run.size}</div>
            <div class="metric-hint">скачивается на каждую ноду</div>
          </div>
        `;
      }
      if (dfVerdict) dfVerdict.innerHTML = `<strong>Что произошло:</strong> ${run.verdict}`;
    }

    dfStratBtns.forEach((b) => b.addEventListener('click', () => { dfStrat = b.dataset.strat; renderDockerfileSim(); }));
    if (dfCodeBtn) dfCodeBtn.addEventListener('click', () => { dfChange = 'code'; renderDockerfileSim(); });
    if (dfDepsBtn) dfDepsBtn.addEventListener('click', () => { dfChange = 'deps'; renderDockerfileSim(); });
    renderDockerfileSim();

    /* 3. Quiz (answers distributed: [1, 3, 0, 2, 1, 3]) */
    const quizData = [
      {
        q: '1. Чем контейнер Linux принципиально отличается от виртуальной машины (VM)?',
        options: [
          'Контейнер запускает отдельный эмулятор процессора x86 на языке Go',
          'Контейнер делит общее ядро ОС хоста с другими процессами, изолируясь через namespaces и cgroups, а не поднимает собственное гостевое ядро',
          'Контейнер хранит все файлы только в оперативной памяти и не умеет обращаться к сети',
          'Контейнер полностью защищён от любых уязвимостей ядра Linux'
        ],
        answer: 1,
        explanation: 'Отсутствие гостевого ядра и гипервизора делает контейнеры лёгкими и мгновенными на старте, но означает общую поверхность атаки ядра хоста.'
      },
      {
        q: '2. За что отвечают cgroups (Control Groups), добавленные инженерами Google в ядро Linux?',
        options: [
          'За сжатие Docker-образов при отправке в Docker Hub',
          'За шифрование сетевых пакетов между двумя дата-центрами',
          'За скрытие чужих PID и сетевых интерфейсов от процесса',
          'За ограничение и учёт потребления физических ресурсов (CPU, памяти, дискового I/O) группой процессов'
        ],
        answer: 3,
        explanation: 'Namespaces скрывают видимость, а cgroups ставят жёсткие квоты на CPU, RAM и I/O, чтобы один «прожорливый» контейнер не задушил весь сервер.'
      },
      {
        q: '3. Почему в 2013 году массовый успех пришёл именно к Docker, хотя LXC и FreeBSD Jails уже существовали много лет?',
        options: [
          'Docker предложил удобный стандарт упаковки и доставки: Dockerfile, слоёные кэшируемые образы, Registry (Docker Hub) и простой UX одной команды',
          'Docker первым придумал системный вызов clone() в ядре Linux',
          'Docker был единственным инструментом, работавшим без сети',
          'LXC и FreeBSD Jails требовали платную лицензию за каждый запущенный процесс'
        ],
        answer: 0,
        explanation: 'Технологии изоляции уже лежали в ядре. Docker превратил их в переносимый артефакт сборки и доставки, которым легко пользоваться разработчикам.'
      },
      {
        q: '4. Зачем в Dockerfile сначала копируют файл зависимостей (package-lock.json / go.mod) и ставят пакеты, а сам исходный код копируют позже?',
        options: [
          'Потому что Docker запрещает копировать исходный код в первом слое',
          'Потому что так бинарник занимает меньше памяти в RAM во время работы',
          'Чтобы при частых правках кода слой с тяжёлыми зависимостями брался из кэша, а не переустанавливался заново при каждом коммите',
          'Чтобы скрыть исходный код от ядра Linux'
        ],
        answer: 2,
        explanation: 'Как только меняется один слой, Docker сбрасывает кэш для всех последующих шагов. Вынесение редко меняющихся зависимостей наверх экономит минуты на каждой сборке.'
      },
      {
        q: '5. Как OverlayFS экономит диск при запуске 15 контейнеров на одном базовом образе?',
        options: [
          'Удаляет библиотеки из диска после старта первого процесса',
          'Монтирует общие неизменяемые слои образа (lowerdir) один раз только на чтение и выделяет каждому контейнеру лишь тонкий слой записи (Copy-on-Write)',
          'Переносит все файлы контейнеров на внешний сервер Docker Hub',
          'Сжимает оперативную память хоста алгоритмом ZIP'
        ],
        answer: 1,
        explanation: 'Механизм Copy-on-Write позволяет всем контейнерам делить одни и те же базовые файлы на диске и в кэше ядра, копируя файл лишь при попытке его изменить.'
      },
      {
        q: '6. Почему облачные провайдеры (например, AWS Lambda / Fargate) не запускают контейнеры разных незнакомых клиентов напрямую на одном ядре Linux без дополнительной прослойки?',
        options: [
          'Потому что Linux позволяет запустить не более 10 контейнеров на одном сервере',
          'Потому что контейнеры не поддерживают протокол HTTPS',
          'Потому что cgroups работают только внутри виртуальных машин Windows',
          'Потому что общее ядро имеет широкую поверхность системных вызовов, и уязвимость ядра может позволить сбежать в чужой контейнер; поэтому добавляют микро-VM вроде Firecracker'
        ],
        answer: 3,
        explanation: 'Для мультиарендности с недоверенным кодом изоляции namespaces недостаточно — поверх контейнеров ставят лёгкую аппаратную границу (Firecracker) или перехватчик сисколов (gVisor).'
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
