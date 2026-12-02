window.ITH_LESSONS['04-unix-and-c-philosophy'] = {
  lead: 'В 1969 году амбициозный проект идеальной ОС Multics завяз в собственной сложности. Двое инженеров Bell Labs от скуки написали крошечную систему на списанной машине PDP-7, а через четыре года переписали её на языке C — и случайно заложили фундамент Linux, macOS, Android и облачных серверов.',
  html: `
    <section class="lesson-section">
      <h2 id="multics-to-pdp7">Крах амбиций Multics и рождение UNIX на PDP-7</h2>
      <p>В середине 1960-х MIT, General Electric и Bell Labs объединились, чтобы построить <strong>Multics</strong> — операционную систему будущего, которая должна была работать как электросеть: всегда включённой, безопасной и способной обслуживать тысячи терминалов. Проект оказался настолько громоздким, что к 1969 году съел годы разработки, требовал редкого дорогого мейнфрейма GE-645 и еле ворочался. Руководство Bell Labs потеряло терпение и вышло из проекта.</p>
      <p>Исследователи Bell Labs <strong>Кен Томпсон</strong> и <strong>Деннис Ритчи</strong>, привыкшие к удобному интерактивному time-sharing, внезапно остались без системы. В одном из кабинетов пылился старый, почти списанный мини-компьютер <strong>DEC PDP-7</strong> с памятью около 8 КБ слов. Томпсон хотел перенести на него свою игру <em>Space Travel</em>, а заодно проверить на практике простую идею иерархической файловой системы. За три недели лета 1969 года он в одиночку на ассемблере PDP-7 собрал ядро, оболочку (shell), редактор и ассемблер. Коллега Брайан Керниган в шутку окрестил скромную однопользовательскую замену «огромного Multics» каламбуром <strong>Unics</strong> — позже имя сократили до <strong>UNIX</strong>.</p>
      <p>Успех закрепила хитрость с начальством: чтобы получить бюджет на более мощный PDP-11 (1970), Томпсон и Ритчи пообещали сделать для патентного отдела Bell Labs систему верстки текстов (<code>roff</code> / <code>troff</code>). Машину купили — и UNIX получил первый реальный продакшен.</p>
    </section>

    <section class="lesson-section">
      <h2 id="why-c-language">Стена переносимости: зачем Деннис Ритчи придумал язык C</h2>
      <p>В начале 1970-х у всех операционных систем была одна общая болезнь: их писали на ассемблере конкретного процессора. Если производитель выпускал новый компьютер (скажем, Interdata 8/32 вместо DEC PDP-11), всю ОС приходилось переписывать с нуля. Высокоуровневые языки того времени (Fortran, PL/I, Algol) для ядра не годились: они прятали адреса памяти, тянули тяжёлый рантайм и генерировали слишком медленный код.</p>
      <p>Томпсон сначала попробовал свой компактный интерпретируемый язык <strong>B</strong> (потомок BCPL), но на PDP-11 с байтовой адресацией он работал медленно и не знал типов данных. Между 1971 и 1973 годами <strong>Деннис Ритчи</strong> переработал B, добавил типы (<code>char</code>, <code>int</code>, структуры <code>struct</code>), прямую работу с указателями и компиляцию в чистый машинный код без скрытого рантайма. Новый язык назвали <strong>C</strong>.</p>
      <p>Летом 1973 года Томпсон и Ритчи решились на шаг, который многим казался безумием: переписали почти всё ядро UNIX с ассемблера PDP-11 на C (на ассемблере оставили лишь ~5% машинно-зависимой обвязки). Размер ядра вырос примерно на треть, но цена оказалась смешной по сравнению с выигрышем: в 1977–1978 годах UNIX перенесли на совершенно другую архитектуру (Interdata 8/32) за несколько месяцев вместо лет. Язык C стал «переносимым ассемблером» на следующие полвека.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Урок Bell Labs: антимонопольный запрет, открывший исходный код университетам</div>
        <p>По антимонопольному соглашению 1956 года корпорации AT&amp;T (владельцу Bell Labs) было запрещено продавать компьютеры и коммерческий софт. Поэтому Bell Labs рассылала университетам магнитные ленты с полным исходным кодом UNIX на C почти по цене самой катушки (~$150–$200). Тысячи студентов и профессоров получили живой, читаемый код реальной ОС — именно так UNIX мгновенно стал языком всего поколения системных программистов.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="unix-philosophy">Философия UNIX: «всё есть файл» и конвейеры (pipes)</h2>
      <p>Помимо языка C, UNIX подарил индустрии архитектурный стиль, который до сих пор управляет и командной строкой, и микросервисами, и Docker. Его сформулировал руководитель лаборатории Bell Labs <strong>Дуг Макилрой</strong>: пишите программы, которые делают одну вещь хорошо, умеют работать вместе и обмениваются универсальным потоком текста.</p>
      <p>В 1973 году Макилрой уговорил Томпсона добавить в ядро механизм <strong>конвейеров (pipes, символ <code>|</code>)</strong>. Раньше, чтобы передать вывод одной утилиты на вход другой, приходилось сохранять промежуточный файл на диск. С появлением пайпов каждая программа получила три стандартных файловых дескриптора: <code>0 (stdin)</code>, <code>1 (stdout)</code> и <code>2 (stderr)</code>. Ядро соединяло <code>stdout</code> первого процесса с <code>stdin</code> второго через небольшой кольцевой буфер в RAM — и два независимых процесса работали параллельно, не зная друг о друге.</p>

      <div class="widget-card" id="pipeBuilderWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Конструктор UNIX-конвейера: разбор лога без единой строки кода</div>
            <div class="widget-subtitle">Включайте стадии конвейера по очереди и смотрите, как поток текста сужается до ответа</div>
          </div>
          <span class="badge badge-emerald" id="pipeStageBadge">5 стадий · 5 процессов</span>
        </div>
        <div class="widget-body">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px;" id="pipeToggleBar">
            <button type="button" class="tab-btn active" data-stage="0">1. cat access.log</button>
            <button type="button" class="tab-btn active" data-stage="1">2. | grep " 500 "</button>
            <button type="button" class="tab-btn active" data-stage="2">3. | awk '{print $2}'</button>
            <button type="button" class="tab-btn active" data-stage="3">4. | sort | uniq -c</button>
            <button type="button" class="tab-btn active" data-stage="4">5. | sort -rn | head -n 2</button>
          </div>

          <div style="font-family: var(--font-mono); font-size: 12.5px; padding: 10px 14px; border-radius: 8px; background: var(--code-bg); color: var(--code-text); margin-bottom: 12px; overflow-x: auto;" id="pipeCommandLine"></div>

          <div class="calc-metrics" id="pipeMetrics"></div>

          <div style="margin-top: 12px;">
            <div style="font-family: var(--font-mono); font-size: 11px; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px;">Поток stdout на выходе конвейера</div>
            <pre style="margin: 0; max-height: 210px; overflow-y: auto;"><code id="pipeOutput"></code></pre>
          </div>
          <div class="calc-verdict" style="margin-top: 12px;" id="pipeVerdict"></div>
        </div>
      </div>

      <h3>Единый интерфейс: почему «всё есть файл» упростило ядро</h3>
      <p>В других ОС 1970-х для чтения файла с диска, печати на терминал, записи на магнитную ленту и обмена по сети требовались разные наборы системных вызовов и форматы записей. В UNIX файл объявили просто плоским массивом байтов без навязанной структуры, а устройства, терминалы, каналы (pipes) и позже сокеты встроили в ту же таблицу файловых дескрипторов. Программа вызывает одни и те же <code>open()</code>, <code>read()</code>, <code>write()</code> и <code>close()</code> — ей всё равно, пишет она на SSD, в терминал, в <code>/dev/null</code> или в соседний процесс по пайпу.</p>

      <div class="widget-card" id="unixVfsWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Архитектура «Всё есть файл»: дескрипторы и системные вызовы UNIX</div>
            <div class="widget-subtitle">Кликните по узлу, чтобы увидеть, как 4 базовых вызова объединяют диск, пайпы и сеть</div>
          </div>
          <span class="badge badge-cobalt">open · read · write · close</span>
        </div>
        <div class="widget-body">
          <div class="diagram-canvas">
            <svg class="arch-svg" viewBox="0 0 780 240" role="img" aria-label="Таблица файловых дескрипторов UNIX и единый интерфейс VFS">
              <defs>
                <marker id="l04Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
                </marker>
              </defs>

              <g style="color: var(--text-muted);">
                <line class="svg-arrow" x1="162" y1="120" x2="206" y2="120" marker-end="url(#l04Arrow)" />
                <line class="svg-arrow" x1="364" y1="120" x2="412" y2="120" marker-end="url(#l04Arrow)" />
                <line class="svg-arrow" x1="550" y1="84" x2="604" y2="54" marker-end="url(#l04Arrow)" />
                <line class="svg-arrow" x1="550" y1="120" x2="604" y2="120" marker-end="url(#l04Arrow)" />
                <line class="svg-arrow" x1="550" y1="156" x2="604" y2="186" marker-end="url(#l04Arrow)" />
              </g>

              <g class="svg-node active" data-node="shell" tabindex="0">
                <rect x="20" y="76" width="140" height="88" rx="10" />
                <text class="node-label" x="90" y="112" text-anchor="middle">Процесс / Shell</text>
                <text class="node-sub" x="90" y="132" text-anchor="middle">fork() + exec()</text>
              </g>

              <g class="svg-node" data-node="fdtable" tabindex="0">
                <rect x="208" y="42" width="154" height="156" rx="10" />
                <text class="node-label" x="285" y="70" text-anchor="middle">Таблица FD</text>
                <text class="node-sub" x="285" y="96" text-anchor="middle">0 → stdin (pipe)</text>
                <text class="node-sub" x="285" y="116" text-anchor="middle">1 → stdout (tty)</text>
                <text class="node-sub" x="285" y="136" text-anchor="middle">2 → stderr</text>
                <text class="node-sub" x="285" y="156" text-anchor="middle">3 → /var/log/app</text>
                <text class="node-sub" x="285" y="176" text-anchor="middle">4 → TCP socket</text>
              </g>

              <g class="svg-node" data-node="vfs" tabindex="0">
                <rect x="414" y="66" width="134" height="108" rx="10" />
                <text class="node-label" x="481" y="110" text-anchor="middle">Единый VFS</text>
                <text class="node-sub" x="481" y="130" text-anchor="middle">read() / write()</text>
                <text class="node-sub" x="481" y="146" text-anchor="middle">Поток байтов</text>
              </g>

              <g class="svg-node" data-node="disk" tabindex="0">
                <rect x="606" y="24" width="154" height="54" rx="10" />
                <text class="node-label" x="683" y="48" text-anchor="middle">Файловая система</text>
                <text class="node-sub" x="683" y="65" text-anchor="middle">inode + блоки диска</text>
              </g>

              <g class="svg-node" data-node="pipebuf" tabindex="0">
                <rect x="606" y="93" width="154" height="54" rx="10" />
                <text class="node-label" x="683" y="117" text-anchor="middle">Pipe в RAM (64 КБ)</text>
                <text class="node-sub" x="683" y="134" text-anchor="middle">Backpressure ядра</text>
              </g>

              <g class="svg-node" data-node="devsock" tabindex="0">
                <rect x="606" y="162" width="154" height="54" rx="10" />
                <text class="node-label" x="683" y="186" text-anchor="middle">/dev/* и сокеты</text>
                <text class="node-sub" x="683" y="203" text-anchor="middle">Терминал, TCP, procfs</text>
              </g>
            </svg>
          </div>
          <div class="diagram-inspector" id="unixVfsInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="bsd-posix-linux">BSD, стандарт POSIX и путь к Linux (1991)</h2>
      <p>Как только исходники UNIX попали в университеты, в Калифорнийском университете в Беркли выросла своя ветка — <strong>BSD (Berkeley Software Distribution)</strong>. Именно в Беркли под руководством Билла Джоя и коллег к UNIX прикрутили виртуальную память, текстовый редактор <code>vi</code>, быструю файловую систему FFS и главное — <strong>стек TCP/IP и сокеты Беркли (4.2BSD, 1983)</strong>, на которых вырос интернет.</p>
      <p>В 1984 году суд разделил монополию AT&amp;T, и компания получила право продавать UNIX коммерчески. Крупные вендоры (Sun, IBM, HP, DEC) купили лицензии и начали тянуть систему в разные стороны — начались «войны UNIX». Чтобы спасти переносимость программ, институт IEEE в 1988 году закрепил стандарт <strong>POSIX</strong> — единый набор системных вызовов, сигналов и утилит.</p>

      <div class="widget-card" id="unixTreeWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">От PDP-7 до облаков: четыре развилки истории UNIX</div>
            <div class="widget-subtitle">Переключайте этапы, чтобы увидеть, откуда выросли Linux, macOS и Android</div>
          </div>
          <span class="badge badge-accent">1969 → 1991 → сегодня</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="u69">1969–1973: Bell Labs и C</button>
            <button type="button" class="tab-btn" data-tab="u77">1977–1983: BSD и сокеты</button>
            <button type="button" class="tab-btn" data-tab="u83">1983–1988: GNU и POSIX</button>
            <button type="button" class="tab-btn" data-tab="u91">1991+: Linux и macOS</button>
          </div>

          <div class="tab-panel active" data-panel="u69">
            <p><strong>Что произошло:</strong> Томпсон и Ритчи собрали простую ОС на PDP-7, перенесли её на PDP-11, переписали на языке C и добавили пайпы (<code>|</code>).</p>
            <p><strong>След сегодня:</strong> сама структура директорий (<code>/bin</code>, <code>/etc</code>, <code>/dev</code>, <code>/tmp</code>), модель <code>fork/exec</code> и язык C.</p>
          </div>
          <div class="tab-panel" data-panel="u77">
            <p><strong>Что произошло:</strong> Университет Беркли выпустил BSD, добавив стек TCP/IP и API сокетов (<code>socket</code>, <code>bind</code>, <code>listen</code>, <code>accept</code>).</p>
            <p><strong>След сегодня:</strong> сокеты Беркли перекочевали в Linux, Windows (Winsock) и macOS; на базе ядра Mach и пользовательского слоя FreeBSD позже собрали macOS и iOS.</p>
          </div>
          <div class="tab-panel" data-panel="u83">
            <p><strong>Что произошло:</strong> в ответ на закрытие кода коммерческих UNIX Ричард Столлман запустил проект <strong>GNU</strong> (компилятор GCC, bash, coreutils), а IEEE выпустил стандарт <strong>POSIX</strong>.</p>
            <p><strong>След сегодня:</strong> лицензия GPL и стандартные инструменты GNU, но проекту долго не хватало собственного рабочего ядра (GNU Hurd задерживался).</p>
          </div>
          <div class="tab-panel" data-panel="u91">
            <p><strong>Что произошло:</strong> в 1991 году 21-летний финский студент <strong>Линус Торвальдс</strong> написал на C бесплатное POSIX-совместимое ядро для обычных ПК Intel 386. Его соединили с утилитами GNU — получилась свободная система <strong>Linux</strong>.</p>
            <p><strong>След сегодня:</strong> Linux крутится почти на всех облачных серверах, суперкомпьютерах, роутерах и внутри каждого смартфона Android.</p>
          </div>
        </div>
      </div>

      <h3>Почему решения 1970-х до сих пор диктуют дизайн API</h3>
      <p>Наследие Bell Labs никуда не исчезло. Docker-контейнеры и Kubernetes построены на изоляции процессов Linux (namespaces и cgroups) и логируют события в <code>stdout/stderr</code> (как того требует 12-Factor App — чистый привет 1973 году). REST API и HTTP передают человекочитаемые текстовые потоки. Даже обратная сторона философии UNIX осталась с нами: из-за «голого» C без контроля границ массивов человечество десятилетиями расплачивается уязвимостями переполнения буфера (Memory Safety) — именно против этой родовой травмы 1970-х позже изобрели Java, Go и Rust.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по UNIX и языку C</h2>
      <p>Проверьте, почему скромная система на списанной машине обошла корпоративных гигантов.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 4</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Уроку 5</h2>
      <p>Язык C доказал, что системный код можно писать на переносимом языке высокого уровня без потери контроля над железом. Но свобода ручного управления памятью (<code>malloc</code> / <code>free</code> и арифметика указателей) принесла новую стену: чем крупнее становились прикладные программы, тем больше времени команды тратили на поиск утечек памяти, висячих указателей и аварий в продакшене.</p>
      <p>В Уроке 5 проследим эволюцию языков программирования: от первого оптимизирующего компилятора <strong>Fortran (1957)</strong> и рождения <strong>Garbage Collection в Lisp (1959)</strong> до виртуальной машины <strong>JVM, JIT-компиляции</strong> и цены GC-пауз для p99.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и ответьте: <em>почему в контейнерах Docker принято писать логи приложения в <code>stdout</code> и <code>stderr</code>, а не в ротируемый локальный файл <code>/var/log/app.log</code> внутри контейнера?</em> Свяжите это с принципом UNIX из 1973 года.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Dennis M. Ritchie — «The Evolution of the Unix Time-sharing System» (1979 / 1984)</strong> — рассказ соавтора из первых рук о PDP-7, появлении C и переписывании ядра.</li>
        <li><strong>Brian W. Kernighan — «UNIX: A History and a Memoir» (2019)</strong> — живые мемуары участника Bell Labs о том, как придумывали пайпы, grep, awk и C.</li>
        <li><strong>Dennis M. Ritchie &amp; Ken Thompson — «The UNIX Time-Sharing System» (CACM, 1974)</strong> — знаменитая 11-страничная статья, после которой университеты завалили Bell Labs запросами на ленты с исходниками.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Interactive UNIX Pipe Builder */
    const pipeWidget = rootEl.querySelector('#pipeBuilderWidget');
    if (pipeWidget) {
      const rawLogs = [
        '10:01:02 /api/pay 500 412ms',
        '10:01:03 /api/feed 200 18ms',
        '10:01:04 /api/pay 500 509ms',
        '10:01:05 /api/login 500 310ms',
        '10:01:06 /api/feed 200 14ms',
        '10:01:07 /api/pay 500 488ms',
        '10:01:08 /api/cart 500 220ms',
        '10:01:09 /api/login 500 295ms',
        '10:01:10 /api/pay 200 41ms',
        '10:01:11 /api/pay 500 530ms'
      ];

      const stageBtns = pipeWidget.querySelectorAll('#pipeToggleBar .tab-btn');
      const stageBadge = pipeWidget.querySelector('#pipeStageBadge');
      const cmdEl = pipeWidget.querySelector('#pipeCommandLine');
      const metricsEl = pipeWidget.querySelector('#pipeMetrics');
      const outputEl = pipeWidget.querySelector('#pipeOutput');
      const verdictEl = pipeWidget.querySelector('#pipeVerdict');

      let activeMaxStage = 4; // 0..4 inclusive

      function renderPipe() {
        stageBtns.forEach((btn) => {
          const idx = Number(btn.dataset.stage);
          btn.classList.toggle('active', idx <= activeMaxStage);
        });

        let lines = rawLogs.slice();
        const cmdParts = ['cat access.log'];
        let procCount = 1;
        let explanation = '';

        if (activeMaxStage >= 1) {
          lines = lines.filter((l) => l.includes(' 500 '));
          cmdParts.push('grep " 500 "');
          procCount += 1;
        }
        if (activeMaxStage >= 2) {
          lines = lines.map((l) => l.split(' ')[1]);
          cmdParts.push("awk '{print $2}'");
          procCount += 1;
        }
        if (activeMaxStage >= 3) {
          const counts = {};
          lines.forEach((ep) => {
            counts[ep] = (counts[ep] || 0) + 1;
          });
          lines = Object.keys(counts)
            .sort()
            .map((k) => `${String(counts[k]).padStart(4, ' ')} ${k}`);
          cmdParts.push('sort', 'uniq -c');
          procCount += 2;
        }
        if (activeMaxStage >= 4) {
          lines = lines
            .slice()
            .sort((a, b) => Number(b.trim().split(/\s+/)[0]) - Number(a.trim().split(/\s+/)[0]))
            .slice(0, 2);
          cmdParts.push('sort -rn', 'head -n 2');
          procCount += 2;
        }

        const explanations = [
          'Стадия 1: <code>cat</code> просто читает сырой файл построчно и пишет байты в свой <code>stdout</code>. На экране шум из всех кодов ответа.',
          'Стадия 2: ядро связало <code>stdout</code> процесса <code>cat</code> с <code>stdin</code> процесса <code>grep</code> через 64-килобайтный буфер в RAM. Промежуточный файл на диске не создаётся; в потоке остались только ошибки 500.',
          'Стадия 3: <code>awk</code> вырезал второй столбец (URL эндпоинта). Ни одна из утилит не знает о формате HTTP-логов — они работают просто с текстом и пробелами.',
          'Стадия 4: <code>sort</code> сгруппировал одинаковые URL подряд, а <code>uniq -c</code> посчитал повторы. Маленькие однозадачные программы сложились в аналитический запрос.',
          'Стадия 5: <code>sort -rn | head -n 2</code> выдал топ-2 самых аварийных ручки. Как только <code>head</code> прочитал 2 строки, он закрывает вход, а ядро посылает предыдущему процессу сигнал <code>SIGPIPE</code> — конвейер останавливается.'
        ];
        explanation = explanations[activeMaxStage];

        stageBadge.textContent = `${activeMaxStage + 1} стад. · ${procCount} проц.`;
        cmdEl.textContent = `$ ${cmdParts.join(' | ')}`;
        outputEl.textContent = lines.join('\n');

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Строк на выходе</div>
            <div class="metric-value">${lines.length} / ${rawLogs.length}</div>
            <div class="metric-hint">фильтрация потока</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Процессов параллельно</div>
            <div class="metric-value">${procCount}</div>
            <div class="metric-hint">пайпов в ядре: ${procCount - 1}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Временных файлов на диске</div>
            <div class="metric-value">0</div>
            <div class="metric-hint">всё идёт через RAM-буфер ядра</div>
          </div>
        `;
        verdictEl.innerHTML = explanation;
      }

      stageBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          activeMaxStage = Number(btn.dataset.stage);
          renderPipe();
        });
      });
      renderPipe();
    }

    /* 2. UNIX VFS & File Descriptors SVG Inspector */
    const vfsNodes = {
      shell: {
        title: 'Процесс и оболочка (Shell: fork + exec)',
        speed: 'Рождение процесса без переусложнения',
        role: 'В UNIX сам командный интерпретатор (shell) — обычная программа в User Space, а не часть ядра. Чтобы запустить утилиту, он клонирует себя (fork), подменяет дескрипторы 0/1 и загружает новый бинарник (exec).',
        history: 'Разделение fork() и exec() на два крошечных вызова позволило красиво реализовать перенаправление (>, <) и пайпы (|) без добавления десятков флагов в один монструозный вызов запуска.',
        consequence: 'Благодаря Copy-on-Write в MMU клонирование через fork() работает за микросекунды — на нём до сих пор держится, например, сохранение снимков памяти (RDB) в Redis.'
      },
      fdtable: {
        title: 'Таблица файловых дескрипторов процесса (FD 0, 1, 2, ...)',
        speed: 'Обычные целые числа',
        role: 'Каждый процесс видит открытые ресурсы как маленькие числа: 0 (ввод), 1 (вывод), 2 (ошибки), 3, 4 и далее. Программа не знает, что скрывается за числом 1 — экран, файл или сетевой канал.',
        history: 'Кен Томпсон в 1973 году просто перенаправлял fd 1 первого процесса и fd 0 второго в общий буфер ядра — и старые программы заработали в конвейерах без единой правки исходников!',
        consequence: 'Лимит открытых дескрипторов на процесс (ulimit -n, раньше 1024) стал классическим порогом при решении проблемы C10K на веб-серверах.'
      },
      vfs: {
        title: 'Единый файловый интерфейс (VFS)',
        speed: 'open · read · write · close',
        role: 'Слой ядра, который прячет разницу между дисками (ext4, APFS), сетевыми дисками (NFS), каналами в памяти и виртуальными файлами ядра (/proc) за четырьмя простыми операциями.',
        history: 'В мейнфреймах 1960-х ОС навязывала жёсткие форматы записей (фиксированные поля, индексы). UNIX отказался от них: файл — это просто поток байтов, а формат определяет программа.',
        consequence: 'Идея универсального интерфейса над потоками байтов напрямую вдохновила дизайн стандартных библиотек Go (io.Reader / io.Writer) и Rust (Read / Write).'
      },
      disk: {
        title: 'Файловая система на диске (inode + блоки)',
        speed: 'Имя отделено от данных',
        role: 'Метаданные файла (права, размер, ссылки на блоки диска) лежат в структуре inode, а директория — это просто таблица соответствий «имя → номер inode».',
        history: 'Разделение имени и inode сделало возможными жёсткие ссылки и безопасное удаление файла, пока другой процесс ещё продолжает его читать.',
        consequence: 'Знакомая боль продакшена: удалили огромный лог через rm, а место на диске не освободилось, потому что процесс всё ещё держит открытый файловый дескриптор на этот inode.'
      },
      pipebuf: {
        title: 'Буфер конвейера (Pipe) в памяти ядра',
        speed: 'Обычно 64 КБ в Linux · встроенный backpressure',
        role: 'Кольцевой буфер в RAM. Если писатель слишком быстр и буфер заполнен, ядро автоматически усыпляет писателя, пока читатель не разберёт данные.',
        history: 'Придумано Дугом Макилроем и реализовано Кеном Томпсоном за пару вечеров в 1973 году.',
        consequence: 'Автоматический backpressure не даёт быстрому производителю переполнить всю оперативную память — тот же принцип потом перенесли в реактивные стримы и брокеры сообщений.'
      },
      devsock: {
        title: 'Устройства (/dev/*), /proc и сетевые сокеты',
        speed: 'Железо и сеть как файлы',
        role: 'Физические устройства доступны через пути вроде /dev/sda, /dev/urandom или /dev/null. В Linux даже состояние ядра и процессов читается как текстовые файлы в /proc и /sys.',
        history: 'В 4.2BSD (1983) в ту же таблицу дескрипторов встроили сетевые сокеты TCP/IP, поэтому сокет можно читать тем же read() и ждать через select/poll/epoll.',
        consequence: 'Один системный вызов epoll_wait() в современном Linux способен одновременно следить за сотнями тысяч сетевых сокетов, пайпов и таймеров.'
      }
    };

    const vfsInspector = rootEl.querySelector('#unixVfsInspector');
    const vfsSvgNodes = rootEl.querySelectorAll('#unixVfsWidget .svg-node');
    function renderVfs(key) {
      const info = vfsNodes[key];
      if (!info || !vfsInspector) return;
      vfsSvgNodes.forEach((n) => n.classList.toggle('active', n.dataset.node === key));
      vfsInspector.innerHTML = `
        <div class="inspector-head">
          <div class="inspector-title">${info.title}</div>
          <span class="badge badge-cobalt">${info.speed}</span>
        </div>
        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">${info.role}</p>
        <div class="inspector-grid">
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--accent);">Историческая причина</div>
            <div>${info.history}</div>
          </div>
          <div class="inspector-cell">
            <div class="inspector-cell-label" style="color: var(--emerald);">Эхо в современных системах</div>
            <div>${info.consequence}</div>
          </div>
        </div>
      `;
    }
    vfsSvgNodes.forEach((node) => {
      node.addEventListener('click', () => renderVfs(node.dataset.node));
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          renderVfs(node.dataset.node);
        }
      });
    });
    renderVfs('shell');

    /* 3. UNIX Lineage Tabs */
    const treeWidget = rootEl.querySelector('#unixTreeWidget');
    if (treeWidget) {
      const buttons = treeWidget.querySelectorAll('.tab-btn');
      const panels = treeWidget.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 4. Quiz (answers distributed: [2, 0, 1, 3, 0, 2]) */
    const quizData = [
      {
        q: '1. Почему в 1973 году переписывание ядра UNIX с ассемблера PDP-11 на язык C стало переломным моментом в истории ОС?',
        options: [
          'Потому что код на C всегда работал в 10 раз быстрее ручного ассемблера',
          'Потому что язык C имел встроенный сборщик мусора и графический интерфейс',
          'Потому что впервые ОС можно было перенести на компьютер с совершенно другим процессором за месяцы вместо переписывания с нуля',
          'Потому что DEC запретила использовать ассемблер на машинах PDP-11'
        ],
        answer: 2,
        explanation: 'Ядро на C даже слегка выросло в размере, но впервые отвязалось от одного производителя железа. Именно переносимость дала UNIX вирусное распространение.'
      },
      {
        q: '2. Как устроен UNIX-конвейер (pipe, например cmd1 | cmd2) под капотом ядра?',
        options: [
          'Ядро соединяет stdout (fd 1) первого процесса со stdin (fd 0) второго через кольцевой буфер в RAM — процессы работают параллельно без временных файлов на диске',
          'Оболочка сначала полностью дожидается завершения cmd1, сохраняет файл в /tmp и только потом запускает cmd2',
          'Компилятор склеивает бинарный код cmd1 и cmd2 в один исполняемый файл перед запуском',
          'Процессы обмениваются данными исключительно через локальный TCP-порт 8080'
        ],
        answer: 0,
        explanation: 'Буфер в памяти ядра даёт и потоковую обработку данных больше размера RAM, и автоматический backpressure, если второй процесс читает медленнее первого.'
      },
      {
        q: '3. Почему в конце 1970-х исходный код UNIX оказался практически в каждом крупном университете США и Европы?',
        options: [
          'Деннис Ритчи выложил его на GitHub под лицензией MIT',
          'Антимонопольное соглашение 1956 года запрещало AT&T торговать коммерческим софтом, поэтому Bell Labs раздавала ленты с исходниками вузам по символической цене',
          'Правительство США обязало все университеты заменить Windows на UNIX',
          'Исходный код UNIX состоял всего из 50 строк и печатался в газетах'
        ],
        answer: 1,
        explanation: 'Беспрецедентная доступность живого исходного кода превратила UNIX в учебный стандарт и породила университетскую ветку BSD.'
      },
      {
        q: '4. Какой критически важный компонент современного интернета принесла университетская ветка BSD (4.2BSD, 1983)?',
        options: [
          'Первый веб-браузер с поддержкой JavaScript',
          'Язык запросов SQL и реляционную модель данных',
          'Аппаратную виртуализацию x86',
          'Реализацию стека TCP/IP и интерфейс сетевых сокетов (Berkeley Sockets), встроенных в модель файловых дескрипторов'
        ],
        answer: 3,
        explanation: 'API сокетов Беркли (socket, bind, listen, accept, connect) стал всеобщим стандартом сетевого программирования от Linux до Windows.'
      },
      {
        q: '5. Вы удалили через rm гигабайтный файл лога на сервере Linux, но df показывает, что место на диске не освободилось. Какая особенность архитектуры UNIX это объясняет?',
        options: [
          'rm удалил только имя файла в директории, но само хранилище (inode) освободится лишь тогда, когда работающий процесс закроет свой открытый файловый дескриптор',
          'Linux переносит все удалённые файлы в скрытую корзину на 30 дней',
          'Файлы больше 1 ГБ можно удалить только после перезагрузки ядра',
          'Команда rm работает только с файлами, созданными на языке C'
        ],
        answer: 0,
        explanation: 'Разделение имени в каталоге и структуры inode со счётчиком ссылок позволяет безопасно обновлять и удалять файлы на живой системе, пока их кто-то читает.'
      },
      {
        q: '6. Зачем в 1988 году понадобился стандарт POSIX и какую роль он сыграл в появлении Linux (1991)?',
        options: [
          'POSIX запретил использовать язык C в новых операционных системах',
          'POSIX определял физические размеры разъёмов на материнских платах IBM PC',
          'POSIX зафиксировал единый контракт системных вызовов во время «войн UNIX», благодаря чему новое ядро Линуса Торвальдса сразу смогло запускать готовые утилиты GNU',
          'POSIX был коммерческой базой данных от корпорации AT&T'
        ],
        answer: 2,
        explanation: 'Реализовав POSIX-совместимые системные вызовы, ядро Linux с первого года смогло скомпилировать и запустить bash, GCC и весь стек программ GNU.'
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
