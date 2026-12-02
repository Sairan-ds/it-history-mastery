window.ITH_LESSONS['21-load-balancers-and-stateless-web'] = {
  lead: 'Покупать всё более мощный сервер легко только на старте: дальше цена железа взлетает по экспоненте, а один сгоревший блок питания кладёт весь бизнес. Но стоило поставить второй сервер рядом, как пользователи начали терять свои корзины и вылетать из аккаунтов.',
  html: `
    <section class="lesson-section">
      <h2 id="scale-up-wall">Стена вертикального роста: кривая стоимости и точка отказа</h2>
      <p>В 1990-х рост сайта решали покупкой машины побольше (<strong>Scale Up</strong> — вертикальное масштабирование). Задыхается сервер с двумя процессорами? Покупаем четырёхпроцессорный Sun Enterprise. Не хватает снова? Берём стойку за полмиллиона долларов.</p>
      <p>На масштабе массового веба 2000-х эта стратегия упёрлась в две жёсткие стены:</p>
      <ul>
        <li><strong>Нелинейная экономика железа.</strong> Сервер в 2 раза мощнее стоит не в 2 раза дороже, а в 3–4 раза. Машина в 16 раз мощнее обычного ПК стоила уже в 50–100 раз дороже, потому что требовала специализированных материнских плат, шины когерентности кэшей и эксклюзивного охлаждения.</li>
        <li><strong>Единая точка отказа (SPOF).</strong> Каким бы дорогим ни был единственный суперсервер, ему нужно обновлять ядро Linux, выкатывать новый релиз кода или менять сгоревшую планку памяти. Каждая перезагрузка останавливала весь сервис целиком.</li>
      </ul>

      <div class="widget-card" id="scaleCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор Scale Up против Scale Out</div>
            <div class="widget-subtitle">Сравните цену, запас мощности и выживаемость при поломке 1 машины</div>
          </div>
          <span class="badge badge-emerald" id="scaleVerdictBadge">Scale Out выгоднее</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="scaleRps">Целевая нагрузка (тыс. RPS)</label>
                <span class="calc-field-val" id="scaleRpsVal">40 тыс. RPS</span>
              </div>
              <input type="range" id="scaleRps" min="5" max="150" step="5" value="40" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="scaleFailure">Симуляция отказа 1 сервера</label>
                <span class="calc-field-val" id="scaleFailureVal">Штатная работа</span>
              </div>
              <input type="range" id="scaleFailure" min="0" max="1" step="1" value="0" />
            </div>
          </div>
          <div class="calc-metrics" id="scaleMetrics"></div>
          <div class="calc-verdict" id="scaleStory"></div>
        </div>
      </div>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки раннего горизонтального роста</div>
        <p><strong>Попытка 1: DNS Round Robin.</strong> В DNS-запись сайта вписывали сразу 4 IP-адреса. Но DNS ничего не знает о здоровье серверов: если Сервер #2 сгорел, кэширующие DNS-резолверы провайдеров ещё часами (пока не истечёт TTL) продолжали отправлять на мёртвый IP четверть всех клиентов.</p>
        <p><strong>Попытка 2: Sticky Sessions («липкие сессии»).</strong> Когда перед серверами поставили первый балансировщик, обнаружилась беда: PHP/Java/Rails хранили сессию (авторизацию и корзину) в локальной памяти или на диске конкретного сервера. Первый клик попадал на Сервер #1 (вход выполнен), второй — на Сервер #2 (тот про сессию не знает и выкидывает на экран логина!). В ответ придумали «приклеивать» клиента по IP или cookie к одному серверу (<em>sticky sessions</em>). Это временно скрыло симптом, но сломало саму идею отказоустойчивости: падение или деплой одного сервера всё равно сбрасывали сессии тысяч приклеенных к нему людей, а офисы за общим NAT-адресом перегружали один узел из десяти.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="stateless-breakthrough">Прорыв: Stateless-веб и «стадо вместо питомцев»</h2>
      <p>Настоящий поворот случился, когда инженеры сформулировали жёсткое правило: <strong>сервер приложения не имеет права хранить в своей памяти или на локальном диске ничего уникального, что жалко потерять через секунду</strong>. Такая архитектура получила название <strong>Stateless</strong>.</p>
      <p>Куда переехало состояние? Его вынесли наружу — либо в общее быстрое хранилище (<strong>Redis / Memcached</strong> для сессий и корзин, <strong>S3</strong> для загруженных фото, <strong>PostgreSQL</strong> для заказов), либо прямо на сторону клиента в виде криптографически подписанного токена (<strong>signed cookie / JWT</strong>). Попробуйте «уронить» Сервер #2 в симуляторе ниже и сравните поведение двух схем.</p>

      <div class="widget-card" id="statelessWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор отказа узла: Sticky Sessions против Stateless</div>
            <div class="widget-subtitle">Переключите архитектуру и нажмите «Отключить Сервер #2», чтобы увидеть судьбу активных пользователей</div>
          </div>
          <span class="badge badge-emerald" id="slStatusBadge">Все 3 узла в строю</span>
        </div>
        <div class="widget-body">
          <div style="display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center; margin-bottom: 14px;">
            <div class="tabs-bar" style="margin-bottom: 0;">
              <button type="button" class="tab-btn active" data-arch="sticky">Stateful (Sticky Sessions в RAM)</button>
              <button type="button" class="tab-btn" data-arch="stateless">Stateless (сессия в Redis / JWT)</button>
            </div>
            <button type="button" class="btn btn-sm btn-primary" id="killNodeBtn">Уронить Сервер #2</button>
          </div>

          <div class="diagram-canvas">
            <svg class="arch-svg" id="statelessSvg" viewBox="0 0 760 220" role="img" aria-label="Сравнение Stateful и Stateless при отказе узла"></svg>
          </div>
          <div class="calc-verdict" id="statelessStory"></div>
        </div>
      </div>

      <p>Отказ от состояния породил знаменитую метафору облачной инженерии <strong>«Pets vs. Cattle»</strong> («питомцы против стада», популяризованную Рэнди Байасом и Биллом Бейкером): раньше каждому серверу давали имя (<code>zeus</code>, <code>apollo</code>), бережно лечили его вручную и боялись трогать. Stateless-серверы — как стадо: у них безликие номера, заболевшую машину просто убивают и за 30 секунд поднимают новую из образа. Именно это свойство сделало возможными <strong>деплой без простоя</strong> (Rolling Update, Blue-Green, Canary с <em>graceful shutdown</em> — когда балансировщик перестаёт слать новые запросы на обновляемый узел и ждёт 10 секунд завершения текущих) и <strong>автоскейлинг</strong> (утром кластер сам растёт с 4 до 40 машин, а ночью сжимается обратно).</p>
    </section>

    <section class="lesson-section">
      <h2 id="lb-evolution">Эволюция балансировщиков: от железных коробок F5 к HAProxy, Envoy и Maglev</h2>
      <p>Как только за одним доменом встали десятки stateless-машин, распределитель трафика (<strong>Load Balancer</strong>) стал критическим узлом. За 20 лет он прошёл четыре поколения — переключите вкладки, чтобы увидеть, какая стена двигала переход.</p>

      <div class="widget-card" id="lbEvoWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Четыре поколения балансировщиков нагрузки</div>
            <div class="widget-subtitle">От сетевого уровня DNS до программных L4/L7 балансировщиков масштаба Google</div>
          </div>
          <span class="badge badge-cobalt">1998 → 2001 → 2016</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-lb="f5">Аппаратные (F5 BIG-IP · 1998)</button>
            <button type="button" class="tab-btn" data-lb="haproxy">HAProxy / Nginx (L7 · 2001–2004)</button>
            <button type="button" class="tab-btn" data-lb="maglev">Google Maglev (L4 · 2008/2016)</button>
            <button type="button" class="tab-btn" data-lb="envoy">Envoy Proxy (Cloud-Native · 2016)</button>
          </div>
          <div class="diagram-inspector" id="lbInspector" style="margin-top: 0;"></div>
        </div>
      </div>

      <h3>Побочный эффект: состояние никуда не исчезло — оно сжалось внизу</h3>
      <p>Stateless-приложения научились масштабироваться одной кнопкой до тысячи копий. Но состояние бизнеса не испарилось — оно целиком переехало в нижний слой (PostgreSQL, Redis, S3), и теперь 500 веб-серверов одновременно били в одну базу данных. А когда монолит начали пилить на десятки микросервисов (каждый за своим балансировщиком), синхронные HTTP/RPC-вызовы между ними сплелись в хрупкую паутину задержек и каскадных сбоев.</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, как уложилась логика Scale Out, stateless-дизайна и балансировки нагрузки.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 21</div>
            <div class="widget-subtitle">6 вопросов про балансировщики, sticky sessions и zero-downtime</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к следующему уроку</h2>
      <p>К 2008–2010 годам веб-слой стал горизонтально масштабируемым и не боялся смерти отдельных серверов. Но внутри компаний выросла новая стена: при оформлении заказа или регистрации бэкенд синхронно дёргал по сети платёжку, отправку писем, поиск, антифрод и аналитику. Если тормозил один из них — падал весь заказ, а интеграции превратились в спагетти из <code>N × M</code> связей.</p>
      <p>В <strong>Уроке 22</strong> разберём, как асинхронные очереди и неизменяемый журнал событий <strong>Apache Kafka</strong> (LinkedIn, 2011) разорвали эту жёсткую связку.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и проведите аудит воображаемого легаси-приложения, которое вы хотите перевести с 1 сервера на 5 серверов за балансировщиком. <em>Назовите три конкретных места в коде (кроме сессий входа), где может прятаться скрытое локальное состояние (state), которое сломается на 5 машинах — например, загрузка аватарок, cron-задачи или rate limiting. Как вынесете каждое из них?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>Daniel E. Eisenbud et al. — «Maglev: A Fast and Reliable Software Network Load Balancer» (Google, USENIX NSDI, 2016)</strong> — как Google заменил дорогие аппаратные балансировщики программными L4-кластерами на обычном Linux.</li>
        <li><strong>Willy Tarreau — «Making Applications Scalable with Load Balancing» (HAProxy Architecture Guide)</strong> — классическое руководство по L4/L7 балансировке, health checks и graceful shutdown.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    function pluralRu(n, one, few, many) {
      const abs = Math.abs(Math.trunc(n));
      const m100 = abs % 100;
      const m10 = abs % 10;
      if (m100 >= 11 && m100 <= 19) return many;
      if (m10 === 1) return one;
      if (m10 >= 2 && m10 <= 4) return few;
      return many;
    }

    /* 1. Scale Up vs Scale Out Calculator */
    const scaleWidget = rootEl.querySelector('#scaleCalcWidget');
    if (scaleWidget) {
      const rpsEl = scaleWidget.querySelector('#scaleRps');
      const failEl = scaleWidget.querySelector('#scaleFailure');
      const rpsVal = scaleWidget.querySelector('#scaleRpsVal');
      const failVal = scaleWidget.querySelector('#scaleFailureVal');
      const badgeEl = scaleWidget.querySelector('#scaleVerdictBadge');
      const metricsEl = scaleWidget.querySelector('#scaleMetrics');
      const storyEl = scaleWidget.querySelector('#scaleStory');

      function renderScale() {
        const kRps = Number(rpsEl.value);
        const failed = Number(failEl.value) === 1;

        rpsVal.textContent = `${kRps} тыс. RPS`;
        failVal.textContent = failed ? 'Сгорел 1 сервер!' : 'Штатная работа';

        // 1 commodity node = 10k RPS, costs $2,500
        // Scale Out needs N + 1 (redundancy) + 2 lightweight LB nodes ($1,500 each)
        const minNodes = Math.max(2, Math.ceil(kRps / 10));
        const totalOutNodes = minNodes + 1;
        const scaleOutCost = totalOutNodes * 2500 + 3000;

        // Scale Up: single box superlinear cost curve ~ 2500 * (kRps/10)^1.85
        const mult = kRps / 10;
        const scaleUpCost = Math.round(2500 * Math.pow(Math.max(0.6, mult), 1.85));
        const exceedsSingleBox = kRps > 90;

        const scaleUpAvail = failed ? '0% (полный простой)' : exceedsSingleBox ? 'Перегрузка (>1 узла)' : '100%';
        const scaleOutAvail = failed ? '100% (резерв N+1 взял трафик)' : '100%';

        if (failed) {
          badgeEl.textContent = 'Scale Up упал · Scale Out жив';
          badgeEl.className = 'badge badge-rose';
        } else if (scaleOutCost < scaleUpCost || exceedsSingleBox) {
          badgeEl.textContent = 'Scale Out дешевле и надёжнее';
          badgeEl.className = 'badge badge-emerald';
        } else {
          badgeEl.textContent = 'На малом объёме Scale Up проще';
          badgeEl.className = 'badge badge-accent';
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Цена 1 мощного сервера (Scale Up)</div>
            <div class="metric-value" style="color: ${exceedsSingleBox || failed ? 'var(--rose)' : 'var(--text)'};">${exceedsSingleBox ? 'Упёрлись в потолок' : '$' + scaleUpCost.toLocaleString('en-US')}</div>
            <div class="metric-hint">статус: ${scaleUpAvail}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Ферма из ${totalOutNodes} машин + LB (Scale Out)</div>
            <div class="metric-value" style="color: var(--emerald);">$${scaleOutCost.toLocaleString('en-US')}</div>
            <div class="metric-hint">статус: ${scaleOutAvail}</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Запас при отказе 1 узла</div>
            <div class="metric-value">${failed ? minNodes + ' / ' + totalOutNodes : totalOutNodes + ' ' + pluralRu(totalOutNodes, 'узел', 'узла', 'узлов')}</div>
            <div class="metric-hint">ёмкость остатка: ${(minNodes * 10)} тыс. RPS</div>
          </div>
        `;

        if (failed) {
          storyEl.innerHTML = `<strong>Авария 1 сервера:</strong> при Scale Up бизнес полностью стоит (0% доступности), пока админ меняет сгоревший блок питания или материнскую плату. В ферме Scale Out (схема N+1) балансировщик за 2 секунды замечает провал health check и переводит трафик на оставшиеся ${minNodes} машин — пользователи ничего не замечают.`;
        } else if (exceedsSingleBox) {
          storyEl.innerHTML = `<strong>Физический потолок:</strong> ${kRps} тыс. RPS уже вообще не помещаются в один серийный сервер (или требуют эксклюзивного мейнфрейма за миллионы). Горизонтальный кластер из ${totalOutNodes} обычных машин решает задачу за $${scaleOutCost.toLocaleString('en-US')} с линейным ростом цены.`;
        } else if (scaleOutCost >= scaleUpCost) {
          storyEl.innerHTML = `<strong>Честный вывод для стартапа:</strong> на скромных ${kRps} тыс. RPS один мощный сервер действительно дешевле ($${scaleUpCost.toLocaleString('en-US')} против $${scaleOutCost.toLocaleString('en-US')}) и проще в настройке. Горизонтальный рост покупают на этом объёме не ради цены, а ради деплоя без простоя и выживания при поломке (переключите ползунок отказа).`;
        } else {
          storyEl.innerHTML = `<strong>Экономика Scale Out:</strong> на ${kRps} тыс. RPS экспоненциальная кривая цены топового железа обгоняет ферму из ${totalOutNodes} стандартных серверов ($${scaleUpCost.toLocaleString('en-US')} против $${scaleOutCost.toLocaleString('en-US')}). И при этом кластер выдерживает смерть любого узла.`;
        }
      }

      [rpsEl, failEl].forEach((el) => el.addEventListener('input', renderScale));
      renderScale();
    }

    /* 2. Stateful (Sticky) vs Stateless Failure SVG Simulator */
    const slWidget = rootEl.querySelector('#statelessWidget');
    if (slWidget) {
      let arch = 'sticky';
      let node2Down = false;
      const archBtns = slWidget.querySelectorAll('[data-arch]');
      const killBtn = slWidget.querySelector('#killNodeBtn');
      const statusBadge = slWidget.querySelector('#slStatusBadge');
      const svgEl = slWidget.querySelector('#statelessSvg');
      const storyEl = slWidget.querySelector('#statelessStory');

      function renderStateless() {
        killBtn.textContent = node2Down ? 'Вернуть Сервер #2 в строй' : 'Уронить Сервер #2';
        statusBadge.textContent = node2Down ? 'Сервер #2 упал!' : 'Все 3 узла в строю';
        statusBadge.className = `badge ${node2Down ? 'badge-rose' : 'badge-emerald'}`;

        const n2Stroke = node2Down ? 'var(--rose)' : 'var(--border-strong)';
        const n2Fill = node2Down ? 'var(--rose-soft)' : 'var(--surface)';

        const showShared = arch === 'stateless';
        const line2Color = node2Down ? 'var(--rose)' : 'var(--text-muted)';
        const rerouteVisible = node2Down && arch === 'stateless';

        svgEl.innerHTML = `
          <defs>
            <marker id="l21Arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="currentColor"></polygon>
            </marker>
          </defs>

          <!-- User & LB -->
          <rect x="18" y="76" width="112" height="68" rx="10" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5" />
          <text x="74" y="106" text-anchor="middle" fill="var(--text)" font-family="var(--font-sans)" font-size="12" font-weight="700">Юзер Анна</text>
          <text x="74" y="124" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">Корзина: 3 товара</text>

          <rect x="176" y="68" width="132" height="84" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8" />
          <text x="242" y="102" text-anchor="middle" fill="var(--text)" font-family="var(--font-sans)" font-size="12" font-weight="700">Load Balancer</text>
          <text x="242" y="122" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">${arch === 'sticky' ? 'Sticky → #2' : 'Health Check OK'}</text>

          <g style="color: var(--text-muted);">
            <line class="svg-arrow" x1="130" y1="110" x2="174" y2="110" marker-end="url(#l21Arrow)" />
            <line class="svg-arrow" x1="308" y1="88" x2="378" y2="46" style="stroke: ${rerouteVisible ? 'var(--emerald)' : 'var(--text-muted)'}; stroke-width: ${rerouteVisible ? 2.5 : 1.4};" marker-end="url(#l21Arrow)" />
            <line class="svg-arrow" x1="308" y1="110" x2="378" y2="110" style="stroke: ${line2Color}; stroke-dasharray: ${node2Down ? '4 4' : 'none'};" />
            <line class="svg-arrow" x1="308" y1="132" x2="378" y2="174" marker-end="url(#l21Arrow)" />
          </g>

          <!-- App Servers -->
          <rect x="380" y="18" width="166" height="52" rx="9" fill="${rerouteVisible ? 'var(--emerald-soft)' : 'var(--surface)'}" stroke="${rerouteVisible ? 'var(--emerald)' : 'var(--border-strong)'}" stroke-width="${rerouteVisible ? 2 : 1.5}" />
          <text x="463" y="42" text-anchor="middle" fill="var(--text)" font-family="var(--font-sans)" font-size="12" font-weight="700">Сервер #1</text>
          <text x="463" y="58" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">${arch === 'sticky' ? 'Сессия Анны: НЕТ' : 'Stateless · Читает Redis'}</text>

          <rect x="380" y="84" width="166" height="52" rx="9" fill="${n2Fill}" stroke="${n2Stroke}" stroke-width="1.8" />
          <text x="463" y="108" text-anchor="middle" fill="${node2Down ? 'var(--rose)' : 'var(--text)'}" font-family="var(--font-sans)" font-size="12" font-weight="700">${node2Down ? 'Сервер #2 (DEAD)' : 'Сервер #2'}</text>
          <text x="463" y="124" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">${arch === 'sticky' ? (node2Down ? 'RAM потеряна!' : 'RAM: сессия Анны') : 'Stateless'}</text>

          <rect x="380" y="150" width="166" height="52" rx="9" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5" />
          <text x="463" y="174" text-anchor="middle" fill="var(--text)" font-family="var(--font-sans)" font-size="12" font-weight="700">Сервер #3</text>
          <text x="463" y="190" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">${arch === 'sticky' ? 'Сессия Анны: НЕТ' : 'Stateless · Читает Redis'}</text>

          ${showShared ? `
            <g style="color: var(--emerald);">
              <line class="svg-arrow" x1="546" y1="44" x2="604" y2="96" style="stroke: var(--emerald);" marker-end="url(#l21Arrow)" />
              <line class="svg-arrow" x1="546" y1="176" x2="604" y2="124" style="stroke: var(--emerald);" marker-end="url(#l21Arrow)" />
            </g>
            <rect x="606" y="64" width="136" height="92" rx="10" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="1.8" />
            <text x="674" y="100" text-anchor="middle" fill="var(--text)" font-family="var(--font-sans)" font-size="12" font-weight="700">Общий Redis</text>
            <text x="674" y="118" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">session:anna</text>
            <text x="674" y="134" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10">Корзина цела!</text>
          ` : `
            <rect x="606" y="70" width="136" height="80" rx="10" fill="var(--bg)" stroke="var(--border)" stroke-dasharray="4 4" />
            <text x="674" y="106" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5">Общего слоя</text>
            <text x="674" y="122" text-anchor="middle" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5">сессий нет</text>
          `}
        `;

        if (arch === 'sticky' && !node2Down) {
          storyEl.innerHTML = `<strong>Stateful (пока всё живо):</strong> балансировщик приклеил Анну к Серверу #2. Пока узел не перезагружают, всё работает. Нажмите «Уронить Сервер #2», чтобы увидеть цену sticky sessions.`;
        } else if (arch === 'sticky' && node2Down) {
          storyEl.innerHTML = `<strong>Авария Sticky Sessions:</strong> Сервер #2 ушёл в перезагрузку вместе со своей оперативной памятью. Балансировщик перекинул следующий клик Анны на Сервер #1 — тот не знает её сессии! Анну выкидывает на экран логина, а корзина пуста. То же самое происходит при каждом обычном деплое кода.`;
        } else if (arch === 'stateless' && !node2Down) {
          storyEl.innerHTML = `<strong>Stateless (штатный режим):</strong> все три сервера взаимозаменяемы. Сессия и корзина Анны лежат в общем Redis (или подписанной cookie/JWT). Попробуйте «уронить» Сервер #2.`;
        } else {
          storyEl.innerHTML = `<strong>Беспростойная работа Stateless:</strong> Сервер #2 вылетел из ротации, но балансировщик мгновенно направил следующий запрос Анны на Сервер #1. Тот взял её токен, за 0.5 мс прочитал корзину из Redis и оформил заказ. Анна даже не заметила, что один сервер сгорел.`;
        }
      }

      archBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          arch = btn.dataset.arch;
          archBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderStateless();
        });
      });
      killBtn.addEventListener('click', () => {
        node2Down = !node2Down;
        renderStateless();
      });
      renderStateless();
    }

    /* 3. Load Balancer Evolution Tabs */
    const lbWidget = rootEl.querySelector('#lbEvoWidget');
    if (lbWidget) {
      const btns = lbWidget.querySelectorAll('[data-lb]');
      const inspector = lbWidget.querySelector('#lbInspector');

      const lbData = {
        f5: {
          title: 'Аппаратные балансировщики (F5 BIG-IP, Citrix NetScaler · конец 1990-х)',
          badge: 'Специализированные ASIC · $50k–$200k',
          desc: 'Отдельные дорогие железные коробки в стойке, ставились парами (Active/Standby). Первыми дали настоящие health checks, аппаратный SSL-offload и переключение при сбое.',
          limit: 'Потолок пропускной способности одной коробки и астрономическая цена. В облаке AWS или Google невозможно ставить физическую пару F5 на каждый микросервис.'
        },
        haproxy: {
          title: 'Программные L4/L7 балансировщики (HAProxy · 2001, Nginx · 2004)',
          badge: 'Event Loop на обычном Linux',
          desc: 'Вилли Тарро написал HAProxy на C вокруг неблокирующего цикла (epoll). На обычном сервере за $2000 он стал маршрутизировать HTTP по URL, заголовкам и cookie (L7), делать health checks и graceful drain.',
          limit: 'Один L7-балансировщик всё равно упирается в сетевую карту одной машины (~10–40 Гбит/с). Чтобы масштабировать сам вход, перед ним нужен уровень L4.'
        },
        maglev: {
          title: 'Google Maglev (Software L4 Load Balancer · 2008, статья NSDI 2016)',
          badge: 'BGP ECMP + Consistent Hashing · миллионы pps',
          desc: 'В Google входящий трафик с маршрутизаторов через BGP ECMP разбрасывается сразу на десятки обычных Linux-машин с Maglev. Каждый узел использует специальную таблицу консистентного хеширования, чтобы пакеты одного TCP-соединения всегда попадали на один и тот же бэкенд, даже если один из узлов Maglev упал.',
          limit: 'Работает на уровне L4 (TCP/UDP-пакеты, без разбора HTTP) в обход стека ядра (kernel bypass) — за ним уже стоят L7-прокси.'
        },
        envoy: {
          title: 'Envoy Proxy (Lyft, 2016 — стандарт Cloud-Native и Service Mesh)',
          badge: 'Динамическая конфигурация API · gRPC / HTTP/2',
          desc: 'В мире Kubernetes и микросервисов бэкенды появляются и исчезают каждую минуту — перезагружать текстовый конфиг Nginx руками невозможно. Envoy получает список живых адресов в реальном времени по API (xDS), умеет умные ретраи, circuit breaking, распределённый трейсинг и балансировку gRPC.',
          limit: 'Высокая сложность конфигурации при ручной эксплуатации — поэтому поверх Envoy обычно ставят управляющий слой (Istio, Kubernetes Gateway API).'
        }
      };

      function renderLb(key) {
        const d = lbData[key];
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${d.title}</div>
            <span class="badge badge-cobalt">${d.badge}</span>
          </div>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Инженерный прорыв</div>
              <div>${d.desc}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Ограничение / следующая стена</div>
              <div>${d.limit}</div>
            </div>
          </div>
        `;
      }

      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          btns.forEach((b) => b.classList.toggle('active', b === btn));
          renderLb(btn.dataset.lb);
        });
      });
      renderLb('f5');
    }

    /* 4. Quiz (answers: [0, 2, 3, 1, 2, 0]) */
    const quizData = [
      {
        q: '1. Почему вертикальное масштабирование (Scale Up) упирается в экономическую и архитектурную стену на высоком трафике?',
        options: [
          'Цена топового железа растёт быстрее мощности (суперлинейно), а один суперсервер остаётся единой точкой отказа при любой поломке или перезагрузке',
          'Потому что операционная система Linux не поддерживает больше 2 процессоров',
          'Потому что один мощный сервер всегда потребляет в 10 раз больше электричества на один запрос, чем 10 слабых',
          'Потому что веб-браузеры отказываются подключаться к серверам с памятью больше 64 ГБ'
        ],
        answer: 0,
        explanation: 'Вертикальный рост ограничен физическим потолком одного узла, резким скачком цены за каждое дополнительное ядро и полным простоем при аварии.'
      },
      {
        q: '2. Почему DNS Round Robin плохо подходит на роль единственного балансировщика нагрузки для отказоустойчивого сайта?',
        options: [
          'DNS умеет возвращать только один IP-адрес на домен',
          'DNS работает только с протоколом HTTPS и не поддерживает HTTP',
          'DNS не проверяет здоровье серверов в реальном времени, а закэшированный у провайдеров IP мёртвого сервера продолжает получать трафик до истечения TTL',
          'DNS Round Robin требует отдельного аппаратного чипа F5 у каждого пользователя'
        ],
        answer: 2,
        explanation: 'Кэширование DNS-записей по всей сети мешает быстро вывести упавший сервер из ротации — для этого нужен активный балансировщик с health checks.'
      },
      {
        q: '3. Какую главную проблему создаёт привязка клиентов через Sticky Sessions (хранение сессии в памяти одного сервера)?',
        options: [
          'Запрещает использовать протокол TLS',
          'Увеличивает размер HTML-страницы в 10 раз',
          'Не позволяет подключить базу данных PostgreSQL',
          'При падении или деплое этого сервера все приклеенные к нему пользователи теряют сессии и корзины, а балансировка перекашивается из-за офисов за общим NAT'
        ],
        answer: 3,
        explanation: 'Sticky sessions превращают серверы обратно в незаменимых «питомцев», ломая незаметный деплой и отказоустойчивость.'
      },
      {
        q: '4. Как stateless-приложения сохраняют авторизацию и корзину пользователя, если каждый следующий HTTP-запрос может попасть на другой сервер?',
        options: [
          'Просят пользователя вводить логин и пароль при каждом клике по странице',
          'Выносят состояние наружу — в общее быстрое хранилище (Redis/БД) или в криптографически подписанный токен на клиенте (signed cookie / JWT)',
          'Синхронно копируют всю оперативную память сервера по сети 1000 раз в секунду',
          'Хранят все сессии внутри DNS-записей домена'
        ],
        answer: 1,
        explanation: 'Вынос состояния в общий слой (Redis/БД/S3) или подписанный клиентский токен делает все экземпляры приложения полностью взаимозаменяемыми.'
      },
      {
        q: '5. Что такое Graceful Shutdown при выкатке нового релиза (Rolling / Blue-Green) за балансировщиком?',
        options: [
          'Мгновенное отключение питания сервера командой kill -9',
          'Остановка всего сайта на ночное техническое окно',
          'Сначала сервер выводится из балансировщика (перестаёт принимать новые запросы), спокойно дорабатывает уже открытые запросы за несколько секунд и только потом завершается',
          'Автоматический откат базы данных на вчерашний бэкап перед каждым релизом'
        ],
        answer: 2,
        explanation: 'Graceful shutdown исключает обрыв живых запросов (ошибки 502/504) во время обновлений и масштабирования.'
      },
      {
        q: '6. Зачем Google создал программный L4-балансировщик Maglev (2008/2016) с консистентным хешированием?',
        options: [
          'Чтобы заменить дорогие аппаратные балансировщики с потолком пропускной способности горизонтальным кластером обычных Linux-серверов, которые сохраняют привязку TCP-потоков даже при сбое узла балансировщика',
          'Чтобы заменить язык HTML на бинарный протокол внутри браузера Chrome',
          'Чтобы хранить все пользовательские файлы Google Диска внутри сетевой карты',
          'Чтобы полностью отказаться от протокола TCP в пользу ICMP'
        ],
        answer: 0,
        explanation: 'Maglev решил задачу «как отмасштабировать сам балансировщик»: BGP ECMP разбрасывает пакеты по десяткам узлов Maglev, а таблица консистентного хеширования не рвёт живые TCP-сессии при сбоях.'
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
