window.ITH_LESSONS['36-waterfall-agile-and-cicd'] = {
  lead: 'Долгое время считалось очевидным: чем реже и осторожнее выкатывать релизы, тем стабильнее продакшен. Многолетние исследования DORA доказали обратное — редкие гигантские релизы ломают бизнес в разы чаще и больнее, чем ежедневные маленькие деплои.',
  html: `
    <section class="lesson-section">
      <h2 id="waterfall-physics">Стена эпохи: физика софта на дисках и «неделя интеграции»</h2>
      <p>Каскадную модель (<strong>Waterfall</strong>) часто высмеивают задним числом, но в 1970–1990-х у неё была жёсткая физическая причина. Если вы выпускали Windows 95, Adobe Photoshop или прошивку для банкомата, софт печатали тиражом в миллионы компакт-дисков и развозили грузовиками по магазинам. Исправить опечатку в коде через час после релиза было физически невозможно.</p>
      <p>Из этой экономики вырос длинный конвейер: полгода написания спецификаций → год разработки в изолированных ветках → «неделя интеграции» → два месяца ручного тестирования → торжественный релиз раз в год. Ирония в том, что даже сам Уинстон Ройс в статье 1970 года, откуда пошла диаграмма каскада, прямо написал: <em>«такая модель без обратных связей рискованна и обречена на провал»</em>.</p>
      <p>Когда софт переехал в веб, компании по инерции притащили старый процесс в облака — и упёрлись в <strong>порочный круг страха релизов</strong>:</p>
      <ol>
        <li>Релиз делают раз в квартал, поэтому в нём копится 400 изменений от 40 программистов.</li>
        <li>В день выкладки продакшен падает; найти виновную правку среди 400 коммитов и откатить миграции БД занимает 14 часов.</li>
        <li>Руководство вводит ещё более строгий комитет по одобрению изменений (CAB) и дополнительную неделю ручных проверок.</li>
        <li>Релизы становятся ещё реже (раз в полгода), размер партии удваивается — и следующий релиз взрывается ещё сильнее.</li>
      </ol>
    </section>

    <section class="lesson-section">
      <h2 id="agile-and-ci">Прорыв 2001–2010: Agile, Continuous Integration и математика малых партий</h2>
      <p>В феврале 2001 года семнадцать инженеров (среди них Кент Бек, Мартин Фаулер, Роберт Мартин, Алистер Кокберн) собрались на горнолыжном курорте в Юте и написали короткий <strong>Манифест Agile</strong>. Его практическим сердцем стали не стикеры на доске, а инженерные практики Extreme Programming (XP) и <strong>Continuous Integration (CI)</strong>:</p>
      <ul>
        <li><strong>Сливай код в общую ветку каждый день (trunk-based / короткие ветки).</strong> Если больно интегрировать раз в полгода — делай это каждые два часа, пока расхождение составляет 30 строк, а не 30 000.</li>
        <li><strong>Автоматизированный конвейер (CI/CD).</strong> Каждый коммит сам запускает линтеры, юнит- и интеграционные тесты и собирает неизменяемый артефакт (контейнер). Человек больше не сидит ночью с 40-шаговой инструкцией деплоя в Word.</li>
        <li><strong>Малый размер партии (small batch size).</strong> Идея из бережливого производства Toyota (TPS): если выкатывается один маленький коммит и график ошибок пополз вверх, вы за секунду знаете, кто именно сломал систему, и откатываете одну конкретную правку.</li>
      </ul>
      <p>Посмотрите в симуляторе ниже, как интервал между релизами и покрытие автотестами меняют риск аварии и уровень команды по классификации DORA.</p>

      <div class="widget-card" id="batchSimWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор риска партии: редкий Big-Bang релиз vs CI/CD малыми шагами</div>
            <div class="widget-subtitle">Меняйте частоту релизов и покрытие автотестами — смотрите на размер очереди изменений и время восстановления (MTTR)</div>
          </div>
          <span class="badge badge-accent" id="doraTierBadge">Считаем...</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="relDays">Интервал между релизами</label>
                <span class="calc-field-val" id="relDaysVal">14 дн.</span>
              </div>
              <input type="range" id="relDays" min="1" max="120" step="1" value="14" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="ciDevs">Разработчиков в потоке</label>
                <span class="calc-field-val" id="ciDevsVal">20 чел.</span>
              </div>
              <input type="range" id="ciDevs" min="4" max="80" step="2" value="20" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="testCov">Автоматизация тестов и проверок</label>
                <span class="calc-field-val" id="testCovVal">65%</span>
              </div>
              <input type="range" id="testCov" min="10" max="95" step="5" value="65" />
            </div>
          </div>
          <div class="calc-metrics" id="batchMetrics"></div>
          <div class="calc-verdict" id="batchVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="deploy-vs-release">Deployment ≠ Release: фича-флаги и канареечные раскатки</h2>
      <p>Частый вопрос от бизнеса: «Если разработчики деплоят код по пять раз в день, значит ли это, что пользователи каждый час видят недоделанные кнопки?». Нет — современная индустрия разделила два понятия:</p>
      <ul>
        <li><strong>Deployment (выкладка)</strong> — техническая доставка нового бинарника на серверы продакшена. Новая функция при этом спрятана за условием <code>if (flags.isEnabled("new_checkout", user))</code> и выключена для клиентов.</li>
        <li><strong>Release (запуск фичи)</strong> — продуктовое решение включить функцию для сотрудников, затем для 5% трафика (<strong>canary rollout</strong>), проверить метрики ошибок и конверсии и довести до 100%.</li>
      </ul>
      <p>Если на 5% трафика обнаружился баг, инженеру не нужно пересобирать контейнеры и откатывать базу данных: он щёлкает рубильник фича-флага за полсекунды, и все клиенты возвращаются на проверенный путь. Пройдите этот сценарий по шагам ниже.</p>

      <div class="widget-card" id="canaryWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор раскатки: Dark Launch → Canary → Мгновенный Kill-Switch</div>
            <div class="widget-subtitle">Переключайте стадии выкладки — сравните время отката через фича-флаг и через пересборку</div>
          </div>
          <span class="badge badge-cobalt" id="canaryStatusBadge">Этап 1 / 5</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" id="canaryStageBar">
            <button type="button" class="tab-btn active" data-stage="0">1. Dark Deploy (0%)</button>
            <button type="button" class="tab-btn" data-stage="1">2. Сотрудники (Staff)</button>
            <button type="button" class="tab-btn" data-stage="2">3. Канарейка (5%)</button>
            <button type="button" class="tab-btn" data-stage="3">4. Скачок 500 → Kill-Switch!</button>
            <button type="button" class="tab-btn" data-stage="4">5. Фикс → 100%</button>
          </div>
          <div class="calc-metrics" id="canaryMetrics"></div>
          <div class="calc-verdict" id="canaryVerdict"></div>
        </div>
      </div>

      <h3>Исследование DORA (Accelerate, 2018): скорость и стабильность не враги</h3>
      <p>Николь Форсгрен, Джез Хамбл и Джин Ким проанализировали данные десятков тысяч инженеров в проекте DORA (DevOps Research and Assessment) и выделили 4 главные метрики эффективности поставки софта:</p>
      <ol>
        <li><strong>Deployment Frequency</strong> — как часто код доезжает до продакшена.</li>
        <li><strong>Lead Time for Changes</strong> — сколько времени проходит от коммита до работы в проде.</li>
        <li><strong>Change Failure Rate</strong> — какая доля деплоев вызывает сбой или откат.</li>
        <li><strong>MTTR (Mean Time to Recovery)</strong> — как быстро сервис возвращается в норму после аварии.</li>
      </ol>
      <p>Главное открытие DORA сломало старый миф: <strong>элитные команды одновременно деплоят в сотни раз чаще И при этом имеют в разы меньше сбоев и восстанавливаются за минуты вместо дней</strong>. Скорость и стабильность усиливают друг друга за счёт автоматизации и малых партий.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Побочные эффекты: карго-культ Agile и кладбище фича-флагов</div>
        <p>Когда компании копируют только внешние ритуалы Agile (ежедневные стендапы, сторипойнты, двухнедельные спринты), но не строят автотесты и CI/CD, получается «мини-водопад каждые две недели» с бесконечными созвонами. А бесконтрольные фича-флаги без даты удаления превращают код в лабиринт мёртвых веток <code>if/else</code> — знаменитый инцидент Knight Capital в 2012 году, когда случайное оживление старого флага сожгло $440 млн за 45 минут.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по Waterfall, Agile и CI/CD</h2>
      <p>Проверим причинно-следственную логику современной доставки софта.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 36</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: что именно скачивает наш быстрый CI-конвейер</h2>
      <p>Мы научились собирать и выкатывать код в продакшен за десять минут после коммита. Но загляните в логи любой современной CI-сборки: прежде чем скомпилировать 500 строк вашего собственного кода, пакетный менеджер за пять секунд скачивает из интернета 800 сторонних библиотек, написанных незнакомыми людьми со всего мира.</p>
      <p>В <strong>Уроке 37</strong> разберём, как Open Source и пакетные экосистемы ускорили индустрию на порядок — и как они привели к кризису цепочки поставок (<code>left-pad</code>, Log4Shell, <code>xz-utils</code>).</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и подумайте о базе данных: как выкатить обратно совместимую миграцию (например, переименование столбца <code>name</code> в <code>full_name</code>) при непрерывных деплоях без простоя? Почему просто выполнить <code>ALTER TABLE RENAME COLUMN</code> в одном релизе сломает старые контейнеры во время раскатки?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Nicole Forsgren, Jez Humble, Gene Kim — «Accelerate: The Science of Lean Software and DevOps» (2018)</strong> — статистическое исследование DORA о связи CI/CD, малых партий и стабильности.</li>
        <li><strong>Jez Humble &amp; David Farley — «Continuous Delivery» (2010)</strong> — фундаментальная книга по автоматизации сборки, деплоя и развязке релиза.</li>
        <li><strong>Winston W. Royce — «Managing the Development of Large Software Systems» (1970)</strong> — первоисточник диаграммы Waterfall и предупреждения автора о её хрупкости.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Batch Size vs DORA Risk Simulator */
    const daysInput = rootEl.querySelector('#relDays');
    const devsInput = rootEl.querySelector('#ciDevs');
    const covInput = rootEl.querySelector('#testCov');
    const daysVal = rootEl.querySelector('#relDaysVal');
    const devsVal = rootEl.querySelector('#ciDevsVal');
    const covVal = rootEl.querySelector('#testCovVal');
    const batchMetrics = rootEl.querySelector('#batchMetrics');
    const batchVerdict = rootEl.querySelector('#batchVerdict');
    const doraBadge = rootEl.querySelector('#doraTierBadge');

    function renderBatchSim() {
      const days = Number(daysInput.value);
      const devs = Number(devsInput.value);
      const cov = Number(covInput.value);

      daysVal.textContent = days === 1 ? 'Каждый день' : `${days} дн.`;
      devsVal.textContent = `${devs} чел.`;
      covVal.textContent = `${cov}%`;

      // ~0.9 merged PRs per dev per working day (scaled by 0.7 for calendar days)
      const changesPerRelease = Math.max(1, Math.round(devs * days * 0.65));
      // Failure probability grows superlinearly with batch interactions, mitigated by test automation
      const rawRisk = Math.min(88, 6 + Math.pow(changesPerRelease, 0.56) * 4.2);
      const cfr = Math.max(2, Math.min(82, Math.round(rawRisk * (1.25 - cov / 115))));
      // MTTR in minutes: finding culprit in changesPerRelease + manual vs automated rollback
      const mttrMin = Math.max(6, Math.round(5 + Math.log2(changesPerRelease + 1) * 22 * (1.3 - cov / 120) + (days > 30 ? 90 : 0)));

      let tier = '';
      let badgeCls = '';
      let verdict = '';
      if (days <= 2 && cov >= 70 && cfr <= 15) {
        tier = 'DORA: Elite';
        badgeCls = 'badge badge-emerald';
        verdict = `В одном релизе едет всего ~${changesPerRelease} изменений, прикрытых автотестами (${cov}%). Даже если проскочит баг, найти виновный коммит и откатить его можно за ~${mttrMin} мин без ночного героизма.`;
      } else if (days <= 14 && cov >= 50) {
        tier = 'DORA: High';
        badgeCls = 'badge badge-cobalt';
        verdict = `Рабочий ритм: партия из ~${changesPerRelease} правок ещё управляема, но при переходе к ежедневным деплоям и фича-флагам риск сбоя (${cfr}%) и время отката (${mttrMin} мин) упадут ещё в разы.`;
      } else if (days <= 45) {
        tier = 'DORA: Medium';
        badgeCls = 'badge badge-accent';
        verdict = `В релизе скапливается ~${changesPerRelease} изменений — правки разных команд начинают неожиданно конфликтовать в продакшене. На поиск причины сбоя уходит ~${(mttrMin / 60).toFixed(1)} ч.`;
      } else {
        tier = 'DORA: Low (Big-Bang)';
        badgeCls = 'badge badge-rose';
        verdict = `Классическая ловушка редких релизов: ~${changesPerRelease} изменений выливаются разом! Риск поломки взлетает до ${cfr}%, а разбор и откат тянут на ~${(mttrMin / 60).toFixed(1)} ч, провоцируя ещё больший страх перед следующим релизом.`;
      }

      if (doraBadge) {
        doraBadge.textContent = tier;
        doraBadge.className = badgeCls;
      }

      const mttrStr = mttrMin < 90 ? `${mttrMin} мин` : `${(mttrMin / 60).toFixed(1)} ч`;
      batchMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Изменений в одном релизе</div>
          <div class="metric-value">~${changesPerRelease}</div>
          <div class="metric-hint">размер партии (batch size)</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Риск сбоя (Change Failure Rate)</div>
          <div class="metric-value">${cfr}%</div>
          <div class="metric-hint">доля проблемных выкладок</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Среднее время отката (MTTR)</div>
          <div class="metric-value">${mttrStr}</div>
          <div class="metric-hint">поиск виновного + возврат</div>
        </div>
      `;
      batchVerdict.innerHTML = `<strong>Анализ DORA:</strong> ${verdict}`;
    }

    if (daysInput && devsInput && covInput) {
      [daysInput, devsInput, covInput].forEach((el) => el.addEventListener('input', renderBatchSim));
      renderBatchSim();
    }

    /* 2. Feature Flag + Canary Rollout Stepper */
    const canaryStages = [
      {
        badge: 'Этап 1 / 5 · Dark Launch',
        badgeCls: 'badge badge-cobalt',
        traffic: '0%',
        errRate: '0.02%',
        rollback: 'Не нужен',
        desc: 'Новый код выложен на все серверы продакшена (Deployment выполнен!), но флаг <code>new_checkout</code> выключен. Пользователи работают по старой ветке кода, риск нулевой.'
      },
      {
        badge: 'Этап 2 / 5 · Внутренний тест',
        badgeCls: 'badge badge-cobalt',
        traffic: '0.1% (Staff)',
        errRate: '0.02%',
        rollback: '0.5 сек (флаг)',
        desc: 'Флаг включён только для аккаунтов сотрудников компании прямо на боевой базе и платёжном шлюзе. Команда проверяет реальный сценарий до показа клиентам.'
      },
      {
        badge: 'Этап 3 / 5 · Canary 5%',
        badgeCls: 'badge badge-emerald',
        traffic: '5% клиентов',
        errRate: '0.03%',
        rollback: '0.5 сек (флаг)',
        desc: '5% случайных пользователей переведены на новую логику. Система мониторинга в реальном времени сравнивает метрики ошибок и задержек канарейки с контрольными 95%.'
      },
      {
        badge: 'Этап 4 / 5 · Сбой на 5% → Kill-Switch',
        badgeCls: 'badge badge-rose',
        traffic: '5% → 0% за 0.5 с',
        errRate: '4.8% → 0.02%',
        rollback: '0.5 сек (без деплоя!)',
        desc: 'На редких картах старого банка посыпались 500-е ошибки! Вместо панического отката контейнеров за 30 минут дежурный (или автоматика) гасит флаг за полсекунды. 95% пользователей вообще ничего не заметили.'
      },
      {
        badge: 'Этап 5 / 5 · Фикс и 100%',
        badgeCls: 'badge badge-emerald',
        traffic: '100% клиентов',
        errRate: '0.02%',
        rollback: 'Удалить флаг через 2 нед.',
        desc: 'Баг спокойно исправлен и покрыт автотестом, раскатка доведена до 100%. Важный финальный шаг: поставить задачу на удаление отработанного флага, чтобы не копить мёртвый код.'
      }
    ];

    const stageBtns = rootEl.querySelectorAll('#canaryStageBar .tab-btn');
    const canaryMetrics = rootEl.querySelector('#canaryMetrics');
    const canaryVerdict = rootEl.querySelector('#canaryVerdict');
    const canaryBadge = rootEl.querySelector('#canaryStatusBadge');

    function renderCanary(idx) {
      const st = canaryStages[idx];
      if (!st) return;
      stageBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.stage) === idx));
      if (canaryBadge) {
        canaryBadge.textContent = st.badge;
        canaryBadge.className = st.badgeCls;
      }
      canaryMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Трафик на новой фиче</div>
          <div class="metric-value">${st.traffic}</div>
          <div class="metric-hint">радиус поражения</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Ошибки 5xx (на фиче)</div>
          <div class="metric-value">${st.errRate}</div>
          <div class="metric-hint">сравнение с базой</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Время отката</div>
          <div class="metric-value">${st.rollback}</div>
          <div class="metric-hint">Deployment ≠ Release</div>
        </div>
      `;
      canaryVerdict.innerHTML = `<strong>Что происходит:</strong> ${st.desc}`;
    }

    stageBtns.forEach((b) => b.addEventListener('click', () => renderCanary(Number(b.dataset.stage))));
    renderCanary(0);

    /* 3. Quiz (answers distributed: [3, 2, 0, 1, 3, 0]) */
    const quizData = [
      {
        q: '1. Почему в 1980–90-х каскадная модель (Waterfall) с редкими релизами была логичной, а в эпоху веба и облаков стала тормозить бизнес?',
        options: [
          'Потому что в 1980-х программисты не умели писать циклы в коде',
          'Потому что веб-браузеры запрещают обновлять сайты реже раза в месяц',
          'Потому что Agile был запатентован и недоступен до 2010 года',
          'Раньше софт физически тиражировали на дисках и коробках без быстрого патчинга, а в вебе стоимость выкладки упала почти до нуля и главным риском стали редкие огромные партии изменений'
        ],
        answer: 3,
        explanation: 'Процессы всегда отражают физику доставки. Когда доставка сменилась с заводов компакт-дисков на HTTP-деплой за минуту, копить код по полгода стало вредно.'
      },
      {
        q: '2. Почему частые маленькие релизы (small batch size) статистически безопаснее редких «тщательно проверенных» больших релизов?',
        options: [
          'Потому что при маленьких релизах вообще не бывает багов',
          'Потому что операционная система быстрее запускает свежие бинарники',
          'В маленьком релизе меньше непредсказуемых пересечений между правками разных людей, а при сбое причина находится и откатывается за минуты вместо часов',
          'Потому что большие релизы не помещаются в оперативную память сервера'
        ],
        answer: 2,
        explanation: 'Чем больше изменений слито в одну кучу, тем сложнее предсказать их взаимное влияние и тем дольше искать, какая именно правка уронила продакшен.'
      },
      {
        q: '3. Что означает инженерный принцип «Deployment ≠ Release»?',
        options: [
          'Техническую выкладку кода на серверы отделяют от продуктового включения новой фичи пользователям с помощью фича-флагов и канареечных раскаток',
          'Разработчики никогда не должны знать, на каких серверах работает их код',
          'Новые версии можно выкладывать только в пятницу вечером',
          'Тестирование нужно проводить только после полного отключения старой версии'
        ],
        answer: 0,
        explanation: 'Развязка выкладки и включения позволяет безопасно катить код ежедневно и мгновенно отключать сбойную фичу рубильником без пересборки.'
      },
      {
        q: '4. Какой главный вывод сделали авторы исследования DORA (книга Accelerate)?',
        options: [
          'Чем быстрее команда деплоит, тем чаще и тяжелее у неё падает продакшен',
          'Высокая скорость поставки (Deployment Frequency, Lead Time) и высокая стабильность (низкий CFR и быстрый MTTR) не противоречат друг другу, а растут вместе у зрелых команд',
          'Ручное одобрение каждого релиза специальным комитетом (CAB) гарантирует отсутствие аварий',
          'Длина ежедневного стендапа напрямую определяет прибыльность компании'
        ],
        answer: 1,
        explanation: 'Статистика DORA опровергла миф о «выборе между скоростью и качеством»: автоматизация, CI/CD и малые партии одновременно ускоряют доставку и повышают надёжность.'
      },
      {
        q: '5. Какую инженерную опасность несут фича-флаги, если команда забывает их чистить после 100% раскатки?',
        options: [
          'Они автоматически стирают историю Git-репозитория',
          'Они запрещают использовать базы данных PostgreSQL',
          'Они увеличивают задержку сети между континентами',
          'Накапливается «кладбище флагов» с мёртвыми ветками кода, которые усложняют тестирование и могут случайно активироваться в будущем (как в аварии Knight Capital)'
        ],
        answer: 3,
        explanation: 'У каждого временного релизного фича-флага должен быть владелец и срок удаления, иначе комбинации старых флагов превращаются в мину замедленного действия.'
      },
      {
        q: '6. Что происходит, когда компания внедряет «карго-культ Agile» (стендапы и спринты), но не инвестирует в автотесты и CI/CD?',
        options: [
          'Возникают короткие «мини-водопады» с ручной интеграцией, страхом рефакторинга и ростом технического долга',
          'Скорость разработки всё равно вырастает в десять раз за счёт стикеров на доске',
          'Автоматически исчезает необходимость в системе контроля версий Git',
          'Серверы перестают нуждаться в мониторинге и логах'
        ],
        answer: 0,
        explanation: 'Гибкость процесса невозможна без гибкости кода. Без CI, автоматических тестов и лёгкого деплоя спринты превращаются в формальную бюрократию.'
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
