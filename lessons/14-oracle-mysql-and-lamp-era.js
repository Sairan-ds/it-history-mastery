window.ITH_LESSONS['14-oracle-mysql-and-lamp-era'] = {
  lead: 'В 1990-х промышленные базы данных стоили как крыло самолёта. Пока Oracle продавала банкам лицензии на миллионы долларов, два шведских инженера собрали бесплатную и поначалу нестрогую MySQL — и запустили бум веб-стартапов на стеке LAMP.',
  html: `
    <section class="lesson-section">
      <h2 id="oracle-wall">Стена 1990-х: как Oracle опередила IBM и задрала цены</h2>
      <p>В 1977 году программист и предприниматель <strong>Ларри Эллисон</strong> вместе с Бобом Майнером и Эдом Оутсом прочитал открытые исследовательские статьи IBM о проекте System R. Пока огромная IBM осторожничала и боялась навредить продажам своей старой базы IMS, Эллисон увидел шанс: они назвали компанию Relational Software (позже <strong>Oracle</strong>), переписали идею на переносимом языке C и в 1979 году выпустили первую коммерческую SQL-СУБД — сразу под номером <em>Oracle Version 2</em>, чтобы покупатели не боялись сырой первой версии.</p>
      <p>К середине 1990-х Oracle стала золотым стандартом корпоративного мира. Банки, телекомы и авиакомпании платили любые деньги за зрелый оптимизатор, резервное копирование без остановки, кластеры и круглосуточную поддержку. Но вместе с мощью пришла суровая ценовая модель: лицензия Oracle считалась <strong>на каждое ядро процессора</strong> (плюс отдельные платные опции за партиционирование, диагностику и кластеризацию). Плюс сам сервер требовал дорогой UNIX-машины Sun Solaris и штатного администратора (Oracle DBA).</p>
      <p>И вот в 1995–2000 годах на сцену вышли веб-стартапы — форумы, каталоги, блоги, первые соцсети и доски объявлений. У команды из трёх студентов в гараже не было $250 000 на лицензии Oracle и ещё $100 000 на сервер Sun. Им нужна была база, которая ставится одной командой на дешёвый ПК с Linux за 800 долларов и сразу отдаёт страницы сайта.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Экономика порога входа</div>
        <p>Индустрия веба 2000-х выросла не на «самом строгом» софте, а на самом доступном. Бесплатная связка <strong>LAMP (Linux + Apache + MySQL + PHP/Perl/Python)</strong> снизила стоимость запуска интернет-компании со сотен тысяч долларов до стоимости аренды одного дешёвого сервера — примерно $50 в месяц.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="mysql-myisam">Рождение MySQL и парадокс MyISAM: скорость чтения ценой строгости</h2>
      <p>В 1995 году шведские разработчики <strong>Микаэль «Монти» Видениус</strong> и <strong>Давид Аксмарк</strong> делали простую базу данных для веб-клиентов в Швеции. Сначала они пробовали существующую mSQL, но она не поддерживала нужные индексы и тормозила. Тогда Монти переписал движок на C/C++, сохранив совместимый API — так появилась <strong>MySQL</strong>.</p>
      <p>Главной причиной популярности ранней MySQL стал её движок хранения по умолчанию — <strong>MyISAM</strong>. С точки зрения академических специалистов по базам данных (включая разработчиков PostgreSQL), MyISAM конца 1990-х выглядел пугающе:</p>
      <ul>
        <li><strong>Никаких транзакций и ACID:</strong> если питание пропадало посреди записи, таблица билась, и админ руками запускал <code>REPAIR TABLE</code>.</li>
        <li><strong>Никаких внешних ключей (FOREIGN KEY):</strong> база молча принимала синтаксис в <code>CREATE TABLE</code> и просто игнорировала его.</li>
        <li><strong>Блокировка всей таблицы (Table-Level Locking):</strong> пока один <code>UPDATE</code> менял одну строку в таблице на миллион записей, остальные запросы на запись (а часто и на чтение) вставали в очередь.</li>
        <li><strong>Тихое «прощение» ошибок:</strong> вставили слишком длинную строку — MySQL молча обрезала её; записали неверную дату — сохранила <code>0000-00-00</code> вместо ошибки.</li>
      </ul>
      <p>Почему же тогда на MySQL выросли <strong>Wikipedia, WordPress, Yahoo, LiveJournal, YouTube, Flickr и Facebook</strong>? Потому что 95% раннего веба состояло из простого чтения страниц (<code>SELECT * FROM posts WHERE id = 42</code>). На таких запросах лёгкий MyISAM летал быстрее тяжёлых транзакционных баз, ставился за две минуты, шёл в комплекте с каждым дешёвым виртуальным хостингом за $5 и имел понятную репликацию (master → slave), которую можно было настроить за вечер.</p>
    </section>

    <section class="lesson-section">
      <h2 id="innodb-and-oracle-buyout">Спасение через InnoDB, покупка Oracle и раскол с MariaDB</h2>
      <p>По мере роста сайтов компромиссы MyISAM начали больно бить по продакшену. В интернет-магазинах терялись заказы, на форумах с активными комментариями блокировка всей таблицы вешала весь сайт, а после каждого сбоя сервера админы часами чинили испорченные <code>.MYI</code>-файлы.</p>
      <p>Выход пришёл благодаря удачной архитектурной идее MySQL — <strong>подключаемым движкам хранения (Pluggable Storage Engines)</strong>. Парсер SQL и сетевой слой были отделены от того, как данные лежат на диске. В 2001 году в MySQL интегрировали транзакционный движок <strong>InnoDB</strong>, написанный финским инженером <strong>Хейкки Туури</strong>.</p>
      <p>InnoDB дал MySQL всё, чего не хватало: честный ACID, журнал предзаписи (redo log), блокировки на уровне отдельных строк (row-level locking), внешние ключи, кластеризованный первичный индекс и многоверсионность (MVCC) через Undo Log. В 2010 году, начиная с версии <strong>MySQL 5.5</strong>, InnoDB наконец стал движком по умолчанию, а MyISAM ушёл в прошлое.</p>
      <p>Но прямо в момент инженерного взросления случился корпоративный поворот, изменивший расклад сил на следующие 15 лет. В 2008 году компанию MySQL AB купила <strong>Sun Microsystems</strong> за $1 миллиард. А уже в 2009–2010 годах саму Sun купила <strong>Oracle</strong> — главный многолетний конкурент MySQL! Создатель MySQL Монти Видениус опасался, что Oracle задушит или закроет проект, и в 2009 году сделал открытый форк <strong>MariaDB</strong> (назвав его в честь младшей дочери, как когда-то назвал MySQL в честь старшей дочери Мю). Oracle не закрыла MySQL, но перевела часть корпоративных функций (пул потоков, аудит, горячий бэкап) в платную Enterprise-редакцию — и посеяла у индустрии стойкое недоверие, которое открыло дорогу PostgreSQL.</p>

      <div class="widget-card" id="lampCostWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Экономика стартапа 2000-х: Oracle против LAMP / MySQL</div>
            <div class="widget-subtitle">Меняйте число ядер CPU и характер нагрузки — сравните цену старта и инженерный риск</div>
          </div>
          <span class="badge badge-accent" id="lampCoresBadge">8 ядер CPU</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="lampWorkloadTabs" role="tablist">
            <button type="button" class="tab-btn active" data-wl="read">Блог / Каталог (95% чтение)</button>
            <button type="button" class="tab-btn" data-wl="oltp">Интернет-магазин / Платежи (запись + ACID)</button>
          </div>
          <div class="calc-controls" style="grid-template-columns: 1fr;">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="lampCoresSlider">Суммарно ядер CPU на кластере БД (прод + реплика)</label>
                <span class="calc-field-val" id="lampCoresVal">8 ядер</span>
              </div>
              <input type="range" id="lampCoresSlider" min="2" max="32" step="2" value="8" />
            </div>
          </div>
          <div class="calc-metrics" id="lampMetrics"></div>
          <div class="calc-verdict" id="lampVerdict"></div>
        </div>
      </div>

      <div class="widget-card" id="engineCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Под капотом эпохи: Oracle vs MyISAM vs InnoDB vs MariaDB</div>
            <div class="widget-subtitle">Переключайте вкладки, чтобы сравнить блокировки, индексы, ACID и судьбу каждого движка</div>
          </div>
          <span class="badge badge-cobalt">Архитектурные компромиссы</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-tab="oracle">Oracle (1979+)</button>
            <button type="button" class="tab-btn" data-tab="myisam">MySQL + MyISAM</button>
            <button type="button" class="tab-btn" data-tab="innodb">MySQL + InnoDB</button>
            <button type="button" class="tab-btn" data-tab="mariadb">Покупка Oracle и MariaDB</button>
          </div>

          <div class="tab-panel active" data-panel="oracle">
            <p><strong>Сильные стороны:</strong> мощнейший оптимизатор запросов, зрелый MVCC с сегментами отката (Undo), RAC-кластеры, гранулярные блокировки, безупречная надёжность для банков и ERP.</p>
            <p><strong>Цена и ограничение:</strong> закрытый исходный код, лицензирование по ядрам + платные опции (Partitioning, Diagnostics Pack), зависимость от одного вендора и дорогая миграция в облака.</p>
          </div>

          <div class="tab-panel" data-panel="myisam">
            <p><strong>Сильные стороны:</strong> сверхпростое устройство (три файла на таблицу: <code>.frm</code>, <code>.MYD</code>, <code>.MYI</code>), мгновенный <code>SELECT COUNT(*)</code> из заголовка файла и очень быстрое чтение на малом количестве RAM.</p>
            <p><strong>Почему ушёл в историю:</strong> отсутствие транзакций и WAL (таблицы бились при сбоях), блокировка всей таблицы целиком при любом <code>UPDATE</code> и игнорирование <code>FOREIGN KEY</code>.</p>
          </div>

          <div class="tab-panel" data-panel="innodb">
            <p><strong>Сильные стороны:</strong> полноценный ACID, redo log + doublewrite buffer, блокировки строк, MVCC через Undo Log (обновление строки не раздувает саму таблицу так сильно, как в Postgres), кластеризованный первичный ключ (строки физически лежат в листьях B+Tree по <code>PRIMARY KEY</code>).</p>
            <p><strong>Особенность:</strong> вторичные индексы хранят значение <code>PRIMARY KEY</code>, а не физический адрес строки — поэтому слишком длинный первичный ключ (например, строковый UUID) раздувает все вторичные индексы сразу.</p>
          </div>

          <div class="tab-panel" data-panel="mariadb">
            <p><strong>Что произошло в 2009–2010:</strong> после поглощения Sun корпорацией Oracle создатель MySQL Монти Видениус вывел код в форк MariaDB, а часть экосистемы ушла в Percona Server (открытая сборка MySQL с корпоративными фичами).</p>
            <p><strong>Долгосрочный эффект:</strong> со временем MariaDB и MySQL разошлись по совместимости и оптимизаторам. Раздробленность лагеря MySQL и страх перед лицензиями Oracle заставили тысячи новых команд присмотреться к независимому PostgreSQL.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как экономика лицензий и инженерные компромиссы MyISAM/InnoDB сформировали веб-индустрию 2000-х.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 14</div>
            <div class="widget-subtitle">6 вопросов об Oracle, LAMP, MyISAM, InnoDB и покупке Sun</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и к чему это привело</h2>
      <p>Стек LAMP и MySQL с InnoDB вырастили целое поколение веб-гигантов — от YouTube до Facebook (где MySQL до сих пор держит социальный граф поверх тысяч шардов с движком MyRocks). Но к 2010-м вокруг MySQL накопились три раздражающие стены:</p>
      <ol>
        <li><strong>Корпоративный контроль Oracle:</strong> ключевые enterprise-фичи оказались в платной ветке, а сообщество раскололось между MySQL, MariaDB и Percona.</li>
        <li><strong>Нехватка богатого SQL и расширяемости:</strong> долгие годы в MySQL не было оконных функций, CTE, полноценных GIN-индексов, геоинформатики уровня PostGIS и строгой проверки типов по умолчанию (часть из них появилась только в MySQL 8.0 в 2018 году).</li>
        <li><strong>Усталость от зоопарка хранилищ (Урок 15):</strong> рядом с MySQL компаниям приходилось поднимать отдельные MongoDB, Elasticsearch и спецбазы. На сцену вышел давний академический проект из Беркли — <strong>PostgreSQL</strong>, который тихо готовил свой звёздный час тридцать лет.</li>
      </ol>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и подумайте над архитектурным уроком из истории LAMP: <em>почему в 2000 году решение стартапа взять «несовершенный, но бесплатный и мгновенно разворачиваемый» MySQL часто оказывалось правильнее, чем покупка «идеального» Oracle — и в какой момент жизненного цикла продукта этот долг по строгости данных (MyISAM → InnoDB) обязательно приходилось возвращать?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Michael Stonebraker &amp; Joseph Hellerstein — «Readings in Database Systems» (Red Book)</strong> — классический сборник с комментариями о развитии System R, Oracle и открытых СУБД.</li>
        <li><strong>Baron Schwartz, Peter Zaitsev, Vadim Tkachenko — «High Performance MySQL»</strong> — главный учебник по устройству InnoDB, MyISAM, блокировок и репликации.</li>
        <li><strong>Стенограммы и история MySQL / InnoDB (Heikki Tuuri, Monty Widenius)</strong> — как архитектура подключаемых движков спасла MySQL в эпоху высоконагруженного веба.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Startup Economics Calculator (Oracle vs MyISAM vs InnoDB) */
    const wlTabs = rootEl.querySelectorAll('#lampWorkloadTabs .tab-btn');
    const coresSlider = rootEl.querySelector('#lampCoresSlider');
    const coresVal = rootEl.querySelector('#lampCoresVal');
    const coresBadge = rootEl.querySelector('#lampCoresBadge');
    const lampMetrics = rootEl.querySelector('#lampMetrics');
    const lampVerdict = rootEl.querySelector('#lampVerdict');

    let workload = 'read';

    function pluralRu(n, one, few, many) {
      const m10 = n % 10;
      const m100 = n % 100;
      if (m10 === 1 && m100 !== 11) return one;
      if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
      return many;
    }

    function renderLampCalc() {
      const cores = Number(coresSlider.value);
      const coreWord = pluralRu(cores, 'ядро', 'ядра', 'ядер');
      coresVal.textContent = `${cores} ${coreWord}`;
      coresBadge.textContent = `${cores} ${coreWord} CPU`;

      // Historical Oracle Enterprise list pricing ~ $40k-$47.5k per processor (0.5x core factor on Intel x86 => ~$20k-$23.75k per core) + ~22% annual support
      const oracleLicenseK = Math.round(cores * 23.75);
      const oracleSupportK = Math.round(oracleLicenseK * 0.22);

      const myisamFit = workload === 'read' ? 'Высокая (быстрый SELECT)' : 'Опасно (нет ACID, table lock)';
      const innodbFit = workload === 'read' ? 'Хорошая + надёжность' : 'Оптимум (ACID + row locks)';

      lampMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Oracle Enterprise (прайс)</div>
          <div class="metric-value">~$${oracleLicenseK.toLocaleString('ru-RU')}K</div>
          <div class="metric-hint">+ ~$${oracleSupportK.toLocaleString('ru-RU')}K/год за поддержку (без доп. опций)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">MySQL + MyISAM ($0)</div>
          <div class="metric-value" style="font-size: 14.5px;">${myisamFit}</div>
          <div class="metric-hint">установка за 2 минуты на Linux</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">MySQL + InnoDB ($0)</div>
          <div class="metric-value" style="font-size: 14.5px;">${innodbFit}</div>
          <div class="metric-hint">стандарт по умолчанию с MySQL 5.5</div>
        </div>
      `;

      lampVerdict.innerHTML =
        workload === 'read'
          ? `<strong>Почему в 1999–2005 годах победил LAMP:</strong> на ${cores} ядрах разница в бюджете между Oracle (~$${oracleLicenseK}K) и бесплатным MySQL составляла целый годовой бюджет небольшой команды. Пока сайт в основном отдавал статьи и профили, простота и нулевая цена MyISAM перевешивали отсутствие транзакций.`
          : `<strong>Где MyISAM ломался и почему понадобился InnoDB:</strong> при активных записях и платежах блокировка всей таблицы в MyISAM ставила весь сайт в очередь, а обрыв питания портил файлы. Переключение таблицы на <code>ENGINE=InnoDB</code> возвращало ACID и строчные блокировки при той же нулевой стоимости лицензии ($0 против ~$${oracleLicenseK}K у Oracle).`;
    }

    wlTabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        workload = btn.dataset.wl;
        wlTabs.forEach((b) => b.classList.toggle('active', b === btn));
        renderLampCalc();
      });
    });
    if (coresSlider) {
      coresSlider.addEventListener('input', renderLampCalc);
      renderLampCalc();
    }

    /* 2. Engine Trade-off Tabs */
    const engineWidget = rootEl.querySelector('#engineCompareWidget');
    if (engineWidget) {
      const buttons = engineWidget.querySelectorAll('.tab-btn');
      const panels = engineWidget.querySelectorAll('.tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 3. Quiz (answers balanced: [1, 3, 0, 2, 3, 1]) */
    const quizData = [
      {
        q: '1. Как компании Oracle (1979) удалось выпустить первую коммерческую SQL-СУБД раньше самой IBM, в которой изобрели реляционную модель?',
        options: [
          'Oracle купила исходный код IBM IMS на аукционе',
          'Ларри Эллисон и команда использовали открытые публикации IBM о прототипе System R и быстро сделали продукт на C, пока IBM тянула с релизом DB2 ради защиты продаж IMS',
          'IBM подарила патент на SQL всем желающим в 1975 году',
          'Oracle работала только внутри веб-браузера Netscape'
        ],
        answer: 1,
        explanation: 'IBM публиковала научные статьи по System R, но медлила с коммерческим продуктом из-за страха каннибализировать выручку от IMS. Oracle успела занять рынок первой.'
      },
      {
        q: '2. Почему ранний MySQL с движком MyISAM всё равно захватил веб 2000-х, несмотря на отсутствие транзакций и внешних ключей?',
        options: [
          'Потому что браузеры умели подключаться напрямую только к MySQL',
          'Потому что MyISAM гарантировал строгий уровень изоляции Serializable',
          'Потому что MySQL запретил использовать язык SQL и перешёл на JSON',
          'Потому что он был бесплатным, мгновенно ставился на дешёвый Linux-хостинг и очень быстро выполнял простые операции чтения, из которых состоял ранний веб'
        ],
        answer: 3,
        explanation: 'Низкий порог входа, нулевая цена лицензии (в отличие от сотен тысяч долларов за Oracle) и скорость на read-heavy сайтах определили победу стека LAMP.'
      },
      {
        q: '3. Какая архитектурная проблема движка MyISAM сильнее всего мешала сайтам с частыми записями и комментариями?',
        options: [
          'Блокировка всей таблицы целиком (table-level locking) при обновлении, из-за которой один UPDATE тормозил остальных пользователей, плюс риск порчи таблицы при сбое питания',
          'Ограничение длины таблицы в 1000 строк',
          'Невозможность создать индекс по целочисленному полю',
          'Отсутствие поддержки протокола TCP/IP'
        ],
        answer: 0,
        explanation: 'Пока один запрос менял строку в MyISAM, вся таблица блокировалась. Плюс отсутствие WAL/redo log приводило к повреждению файлов таблиц при внезапной перезагрузке.'
      },
      {
        q: '4. Какое архитектурное свойство MySQL позволило относительно безболезненно заменить MyISAM на транзакционный InnoDB?',
        options: [
          'Автоматический перевод SQL-запросов в код на PHP',
          'Хранение всех таблиц в одном текстовом CSV-файле',
          'Модульная архитектура подключаемых движков хранения (Pluggable Storage Engines), отделившая парсер SQL от физического хранилища',
          'Полный отказ от использования жёстких дисков'
        ],
        answer: 2,
        explanation: 'Благодаря разделению верхнего слоя SQL и нижнего слоя движков хранения MySQL смог интегрировать InnoDB Хейкки Туури и постепенно перевести на него таблицы командой ALTER TABLE.'
      },
      {
        q: '5. Какую важную особенность устройства первичного ключа (PRIMARY KEY) нужно учитывать в движке InnoDB?',
        options: [
          'Первичный ключ в InnoDB запрещено индексировать',
          'В InnoDB нельзя использовать числа больше 65 535',
          'Первичный ключ хранится только в оперативной памяти и исчезает после перезагрузки',
          'Таблица физически организована как кластеризованный B+Tree по первичному ключу, а все вторичные индексы хранят значение PK, поэтому длинный случайный ключ раздувает все индексы'
        ],
        answer: 3,
        explanation: 'В InnoDB листья первичного индекса содержат сами строки таблицы, а вторичные индексы ссылаются на значение PK. Поэтому компактный монотонный первичный ключ критичен для производительности.'
      },
      {
        q: '6. К какому долгосрочному последствию для рынка БД привела покупка Sun Microsystems (и вместе с ней MySQL) корпорацией Oracle в 2010 году?',
        options: [
          'Oracle немедленно удалила MySQL из интернета и запретила его скачивать',
          'Появился форк MariaDB, часть корпоративных функций MySQL ушла в платную редакцию, а недоверие сообщества к контролю одного вендора ускорило массовый переход к PostgreSQL',
          'Все веб-компании вернулись на иерархическую базу IBM IMS',
          'Лицензия Oracle Enterprise стала бесплатной для всех стартапов'
        ],
        answer: 1,
        explanation: 'Риск зависимости от коммерческого гиганта и раскол экосистемы MySQL/MariaDB стали мощным политическим и экономическим толчком для роста независимого PostgreSQL.'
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
