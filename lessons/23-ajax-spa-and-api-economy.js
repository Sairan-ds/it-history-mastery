window.ITH_LESSONS['23-ajax-spa-and-api-economy'] = {
  lead: 'До середины 2000-х браузер умел только рисовать готовые HTML-страницы с сервера. Один объект XMLHttpRequest в Gmail и Google Maps перенёс рендеринг на клиент, похоронил SOAP/XML и заставил бэкенд превратиться в фабрику JSON API.',
  html: `
    <section class="lesson-section">
      <h2 id="mpa-wall">Стена классического веба: белая вспышка на каждый клик</h2>
      <p>В начале 2000-х типичный веб-сервис на PHP, Perl, Java Servlets, ASP.NET или раннем Ruby on Rails работал по схеме <strong>MPA (Multi-Page Application)</strong>. Браузер отправлял HTTP-запрос, сервер доставал данные из базы, подставлял их в шаблон и возвращал целиком новый HTML-документ: шапку, меню, подвал, стили и нужную таблицу.</p>
      <p>Для новостей и каталогов это подходило. Проблемы начинались в интерактивных приложениях вроде почты, таблиц или карт. Пометил письмо прочитанным, перелистнул страницу в таблице, нажал «лайк» — браузер выбрасывал весь текущий DOM, экран на долю секунды мигал белым, и сервер заново собирал 80 КБ разметки ради изменения одного флага в один байт.</p>
      <p>К этому добавлялась сетевая задержка. В 2004 году у большинства пользователей стоял ADSL или dial-up с RTT 80–250 мс. На каждый клик браузер тратил сотни миллисекунд на скачивание повторяющейся обёртки, пересчёт верстки и потерю позиции прокрутки. Настольные программы вроде Outlook или Excel на этом фоне казались магией.</p>

      <div class="callout callout-accent">
        <div class="callout-title">Цена серверного рендеринга в 2004 году</div>
        <p>Сервер тратил процессорное время не только на бизнес-логику и SQL, но и на склейку HTML-строк для миллионов клиентов. Причём 70–85% передаваемого по сети HTML при переходе между соседними экранами не менялось вообще.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="dead-ends">Тупиковые попытки: апплеты, Flash и скрытые фреймы</h2>
      <p>Инженеры пытались обойти ограничения браузера задолго до React. У каждой попытки быстро вылезали свои изъяны:</p>
      <ul>
        <li><strong>Java Applets и ActiveX (1995–2005).</strong> Идея выглядела логично: встроить внутрь страницы настоящую программу. На деле плагин долго запускался, требовал совпадения версии JVM у пользователя, выглядел чужеродно и регулярно открывал критические дыры в безопасности браузера.</li>
        <li><strong>Macromedia/Adobe Flash.</strong> В начале 2000-х на Flash строили целые интерфейсы и видеоплееры. Графика работала плавно, но контент не индексировался поисковиками, не поддерживал обычные ссылки и кнопку «Назад», съедал батарею ноутбуков и окончательно проиграл, когда Apple в 2007 году отказалась пускать Flash на iPhone.</li>
        <li><strong>Скрытый <code>&lt;iframe&gt;</code>.</strong> Хитрость от безысходности: форма отправлялась в невидимый фрейм размером 1×1 пиксель, а вернувшийся оттуда JavaScript копировал кусок HTML в основную страницу. Это работало, но ломало историю переходов и превращало отладку в мучение.</li>
      </ul>
      <p>Нужен был встроенный в сам браузер способ тихо сходить на сервер в фоне, забрать только изменившиеся данные и точечно обновить кусок экрана.</p>
    </section>

    <section class="lesson-section">
      <h2 id="ajax-breakthrough">Прорыв 2004–2005: XMLHttpRequest, Gmail и Google Maps</h2>
      <p>Ирония в том, что нужный инструмент появился ещё в 1999 году в Internet Explorer 5. Команда Microsoft сделала ActiveX-объект <code>XMLHTTP</code> ради веб-версии Outlook (Outlook Web Access), чтобы проверять новую почту без перезагрузки. Позже Mozilla, Safari и Opera реализовали его как стандартный <code>XMLHttpRequest</code>, но несколько лет о нём почти никто не вспоминал.</p>
      <p>Всё изменилось за двенадцать месяцев. В апреле 2004 года Google запустила <strong>Gmail</strong>, а в феврале 2005 года — <strong>Google Maps</strong>. В Gmail письма открывались мгновенно, черновики сохранялись в фоне, а интерфейс жил без единой белой вспышки. В Google Maps карту можно было таскать мышкой: браузер в фоне подгружал соседние квадратные тайлы, пока пользователь двигал курсор.</p>
      <p>В феврале 2005 года дизайнер Джесси Джеймс Гарретт дал этой связке технологий (JavaScript + DOM + <code>XMLHttpRequest</code> + асинхронный обмен данными) короткое имя <strong>AJAX</strong> (Asynchronous JavaScript and XML). Имя моментально стало отраслевым стандартом, хотя буква «X» в нём устарела почти сразу.</p>

      <div class="widget-card" id="archPerfWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор рендеринга: MPA vs SPA vs SSR-гибрид</div>
            <div class="widget-subtitle">Меняйте задержку сети, размер JS-бандла и число переходов за сессию</div>
          </div>
          <span class="badge badge-cobalt">TTFB · TTI · Трафик</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-mode="mpa">MPA (2003 · Серверный HTML)</button>
            <button type="button" class="tab-btn" data-mode="spa">CSR / SPA (2015 · React/Angular)</button>
            <button type="button" class="tab-btn" data-mode="ssr">SSR + Hydration (2020+ · Next/Nuxt)</button>
          </div>

          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="netRttRange">Сетевая задержка (RTT)</label>
                <span class="calc-field-val" id="netRttVal">80 мс</span>
              </div>
              <input type="range" id="netRttRange" min="20" max="250" step="10" value="80" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="bundleKbRange">Размер JS-бандла SPA (gzip)</label>
                <span class="calc-field-val" id="bundleKbVal">420 КБ</span>
              </div>
              <input type="range" id="bundleKbRange" min="100" max="1500" step="40" value="420" />
            </div>
            <div class="calc-field" style="grid-column: 1 / -1;">
              <div class="calc-field-top">
                <label for="clicksRange">Число кликов / переходов за сессию</label>
                <span class="calc-field-val" id="clicksVal">8 переходов</span>
              </div>
              <input type="range" id="clicksRange" min="1" max="20" step="1" value="8" />
            </div>
          </div>

          <div class="calc-metrics" id="archPerfMetrics"></div>
          <div class="calc-verdict" id="archPerfVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="soap-to-json">SOAP/XML против REST/JSON: победа простого формата</h2>
      <p>Пока фронтенд учился ходить на сервер в фоне, на бэкенде шла отдельная война форматов. В начале 2000-х корпоративным стандартом считался <strong>SOAP поверх XML</strong> (с описанием контрактов в WSDL и строгими схемами XSD). Чтобы получить баланс счёта, клиент оборачивал запрос в многослойный XML-конверт с пространствами имён, а в браузере приходилось тащить тяжёлый XML-парсер и писать десятки строк кода для обхода дерева узлов.</p>
      <p>Параллельно распространялись два гораздо более лёгких подхода:</p>
      <ol>
        <li><strong>REST (Рой Филдинг, диссертация 2000 года).</strong> Вместо туннелирования удалённых процедур через один URL <code>POST /soap</code> разработчики стали опираться на сам HTTP: ресурсы в URL (<code>/orders/42</code>), методы <code>GET/POST/PUT/DELETE</code>, коды ответов (<code>200</code>, <code>404</code>, <code>409</code>) и стандартное кэширование прокси-серверами.</li>
        <li><strong>JSON (Дуглас Крокфорд, 2001–2006).</strong> Подмножество синтаксиса объектов JavaScript. Никаких закрывающих тегов, никаких пространств имён, а браузер разбирал такой ответ в нативный объект за доли миллисекунды (позже через встроенный <code>JSON.parse</code>).</li>
      </ol>
      <p>Окончательно судьбу JSON API решил выход <strong>iPhone (2007) и Android (2008)</strong>. Компаниям понадобилось обслуживать сразу три клиента: веб-сайт, iOS и Android. Генерировать HTML на сервере для мобильных приложений бессмысленно. Бэкенд перестал быть «генератором страниц» и стал поставщиком данных по API. Так фронт и бэк разделились на независимые команды, отдельные репозитории и раздельные циклы релизов.</p>

      <div class="widget-card" id="wireFormatWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Сравнение форматов обмена: один и тот же запрос заказа</div>
            <div class="widget-subtitle">Сравните объём, читаемость и реальные компромиссы четырёх эпох API</div>
          </div>
          <span class="badge badge-accent" id="wireBytesBadge">SOAP/XML</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" role="tablist">
            <button type="button" class="tab-btn active" data-fmt="soap">SOAP / XML (2002)</button>
            <button type="button" class="tab-btn" data-fmt="rest">REST / JSON (2008)</button>
            <button type="button" class="tab-btn" data-fmt="graphql">GraphQL (2015)</button>
            <button type="button" class="tab-btn" data-fmt="grpc">gRPC / Protobuf (2015)</button>
          </div>
          <pre id="wireCodeBox"></pre>
          <div class="diagram-inspector" id="wireInspector"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="spa-and-pendulum">Эпоха SPA и обратный маятник: почему вернулся SSR</h2>
      <p>Когда логика в браузере переросла пару AJAX-запросов, прямой код на <strong>jQuery</strong> начал разваливаться. Стоило обновить один элемент корзины, как нужно было вручную синхронизировать счётчик в шапке, общую сумму, кнопку оформления и список скидок. Состояние приложения размазывалось по DOM-дереву.</p>
      <p>Началась гонка клиентских фреймворков:</p>
      <ul>
        <li><strong>Backbone.js и Ember (2010–2011)</strong> перенесли паттерн MVC прямо в браузер, добавив клиентский роутинг.</li>
        <li><strong>AngularJS (2010)</strong> привёл двустороннее связывание данных (two-way data binding): поменял переменную — обновился экран. На больших формах каскады пересчёта (digest cycle) начинали тормозить.</li>
        <li><strong>React (Facebook, 2013) и Vue (2014)</strong> закрепили модель однонаправленного потока данных и декларативных компонентов: <code>UI = f(state)</code>. Вместо ручных правок DOM разработчик описывает вид экрана от состояния, а фреймворк сам вычисляет минимальный набор изменений.</li>
      </ul>

      <h3>Побочный эффект: тяжёлый клиент и новый тупик</h3>
      <p>К 2016–2018 годам маятник качнулся слишком далеко. Обычные блоги и интернет-магазины начали отдавать пустой <code>&lt;div id="root"&gt;&lt;/div&gt;</code> и мегабайтный бандл JavaScript. Пока слабый смартфон в метро скачивал, парсил и компилировал скрипт, а затем делал три последовательных запроса к API (waterfall), пользователь 4–6 секунд смотрел на крутящийся спиннер. Поисковые роботы хуже индексировали такой контент, а дублирование валидации и типов между фронтом и бэком усложнило разработку.</p>
      <p>Индустрия не вернулась в 2003 год, а собрала гибрид. <strong>GraphQL</strong> (Facebook, 2015) убрал лишние поля и цепочки запросов к REST-эндпоинтам, а <strong>gRPC / Protobuf</strong> (Google, 2015) забрал внутреннее общение микросервисов. На фронтенде фреймворки вроде Next.js, Nuxt и SvelteKit вернули <strong>SSR (Server-Side Rendering)</strong>: первый экран рендерится на сервере ради мгновенного показа и SEO, а дальше браузер «оживляет» страницу (hydration) и работает как быстрое SPA. Даже в 2020-х идея минимального JS снова набрала силу в HTMX и серверных компонентах React (RSC).</p>

      <div class="callout callout-trap">
        <div class="callout-title">Типичная архитектурная ошибка</div>
        <p>Делать чистый SPA там, где пользователь открывает одну-две страницы из поисковика (медиа, лендинги, карточки товаров). На одном просмотре SPA проигрывает серверному HTML по времени до первого контента, потому что заставляет браузер сначала загрузить весь движок приложения.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по уроку</h2>
      <p>Проверьте, какие именно ограничения породили AJAX, JSON и обратный переход к гибридному рендерингу.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 23</div>
            <div class="widget-subtitle">6 вопросов на инженерные причины и компромиссы</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше и мост к Эпохе 5</h2>
      <p>К концу Эпохи 4 веб-приложения научились держать десятки тысяч соединений через Nginx, прятать горячие чтения в Redis, раздавать статику через CDN и общаться с браузерами и смартфонами через лёгкие JSON API. Фронтенд стал быстрым и «жадным» до данных.</p>
      <p>Именно в этот момент треснул последний бастион — <strong>хранилища данных</strong>. Один сервер реляционной базы уже не вмещал ни объёмы индекса Google, ни пиковый поток корзин Amazon, ни бешеный темп смены схем в веб-стартапах. В следующем уроке начинается Эпоха 5: три статьи Google (GFS, MapReduce, Bigtable), которые перевернули подход к серверам и базам данных.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и разберите два реальных сервиса: <strong>внутреннюю CRM-систему</strong>, где менеджер сидит по 8 часов в день, и <strong>каталог авиабилетов</strong>, куда люди приходят из Google. Для какого из них вы выберете чистый SPA, а для какого — SSR-гибрид? Обоснуйте выбор через TTFB, объём JS и количество переходов за сессию.</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и книги к уроку</h3>
      <ul>
        <li><strong>Jesse James Garrett — «Ajax: A New Approach to Web Applications» (2005)</strong> — короткое эссе, которое дало имя асинхронному вебу и объяснило сдвиг модели взаимодействия.</li>
        <li><strong>Roy T. Fielding — «Architectural Styles and the Design of Network-based Software Architectures» (2000)</strong> — диссертация, сформулировавшая принципы REST поверх HTTP.</li>
        <li><strong>Douglas Crockford — RFC 4627 (2006)</strong> — спецификация формата JSON, вытеснившего XML из веб-API.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. MPA vs SPA vs SSR Simulator */
    const perfWidget = rootEl.querySelector('#archPerfWidget');
    if (perfWidget) {
      let currentMode = 'mpa';
      const tabBtns = perfWidget.querySelectorAll('.tab-btn');
      const rttInput = perfWidget.querySelector('#netRttRange');
      const bundleInput = perfWidget.querySelector('#bundleKbRange');
      const clicksInput = perfWidget.querySelector('#clicksRange');
      const rttVal = perfWidget.querySelector('#netRttVal');
      const bundleVal = perfWidget.querySelector('#bundleKbVal');
      const clicksVal = perfWidget.querySelector('#clicksVal');
      const metricsEl = perfWidget.querySelector('#archPerfMetrics');
      const verdictEl = perfWidget.querySelector('#archPerfVerdict');

      function renderPerf() {
        const rtt = Number(rttInput.value);
        const bundleKb = Number(bundleInput.value);
        const clicks = Number(clicksInput.value);

        rttVal.textContent = `${rtt} мс`;
        bundleVal.textContent = `${bundleKb} КБ`;
        clicksVal.textContent = `${clicks} ${clicks === 1 ? 'переход' : clicks < 5 ? 'перехода' : 'переходов'}`;

        // Bandwidth assumed ~1.5 MB/s mobile 4G effective (~1500 KB/s => ~0.67 ms/KB)
        const transferMs = (kb) => Math.round(kb * 0.65);
        const jsParseMs = (kb) => Math.round(kb * 0.85);

        let fcpMs = 0;
        let ttiMs = 0;
        let sessionKb = 0;
        let navFeel = '';
        let verdict = '';

        if (currentMode === 'mpa') {
          const pageKb = 78;
          const serverRenderMs = 55;
          fcpMs = rtt + serverRenderMs + transferMs(pageKb) + 35;
          ttiMs = fcpMs + 30;
          sessionKb = pageKb * (1 + clicks);
          navFeel = `${fcpMs} мс + белая вспышка`;
          verdict =
            clicks <= 2
              ? `<strong>На короткой сессии (${clicks === 1 ? '1 переход' : '2 перехода'}) MPA выигрывает по первому показу (${fcpMs} мс):</strong> браузеру не нужно скачивать ${bundleKb} КБ JavaScript до отрисовки текста.`
              : `<strong>На длинной сессии (${clicks} ${clicks < 5 ? 'перехода' : 'переходов'}) MPA тратит ${sessionKb} КБ впустую:</strong> при каждом клике сервер заново собирает и пересылает ~78 КБ полного HTML, а экран мигает.`;
        } else if (currentMode === 'spa') {
          const shellKb = 4;
          const apiKb = 9;
          const firstApiMs = rtt + 35;
          fcpMs = rtt + transferMs(shellKb) + rtt + transferMs(bundleKb) + jsParseMs(bundleKb) + firstApiMs;
          ttiMs = fcpMs + 40;
          sessionKb = shellKb + bundleKb + apiKb * (1 + clicks);
          const nextClickMs = rtt + 35 + transferMs(apiKb);
          navFeel = `~${nextClickMs} мс без перезагрузки`;
          const clicksWord = clicks === 1 ? 'переход' : clicks < 5 ? 'перехода' : 'переходов';
          const clickPrep = clicks === 1 ? 'клике' : 'кликах';
          verdict =
            bundleKb >= 700 && clicks <= 3
              ? `<strong>Тяжёлый старт SPA (${ttiMs} мс до контента):</strong> при бандле ${bundleKb} КБ и ${rtt} мс RTT пользователь долго смотрит на пустой экран или спиннер. При ${clicks} ${clickPrep} цена старта не успевает окупиться.`
              : `<strong>Старт дольше (${fcpMs} мс), зато дальнейшая работа мгновенная (~${nextClickMs} мс/клик):</strong> за ${clicks} ${clicksWord} ушло всего ${sessionKb} КБ, потому что по сети летает чистый JSON (~9 КБ вместо 78 КБ HTML).`;
        } else {
          const ssrHtmlKb = 68;
          const hydrationBundleKb = Math.round(bundleKb * 0.72);
          const apiKb = 9;
          const serverRenderMs = 65;
          fcpMs = rtt + serverRenderMs + transferMs(ssrHtmlKb) + 35;
          ttiMs = fcpMs + transferMs(hydrationBundleKb) + jsParseMs(hydrationBundleKb);
          sessionKb = ssrHtmlKb + hydrationBundleKb + apiKb * clicks;
          const nextClickMs = rtt + 35 + transferMs(apiKb);
          navFeel = `~${nextClickMs} мс (клиентский роутинг)`;
          verdict = `<strong>Гибридный компромисс SSR + Hydration:</strong> первый текст виден почти так же быстро, как в MPA (${fcpMs} мс — хорошо для SEO и витрин), а последующие клики идут как в SPA (~${nextClickMs} мс). Цена решения — сложнее серверный рендеринг и пауза между показом (${fcpMs} мс) и полной интерактивностью (${ttiMs} мс).`;
        }

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Первый осмысленный экран</div>
            <div class="metric-value">${fcpMs} мс</div>
            <div class="metric-hint">TTI: ${ttiMs} мс</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Трафик за всю сессию</div>
            <div class="metric-value">${sessionKb} КБ</div>
            <div class="metric-hint">1 старт + ${clicks} перех.</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Ощущение при клике</div>
            <div class="metric-value" style="font-size: 15px;">${navFeel}</div>
            <div class="metric-hint">RTT сети: ${rtt} мс</div>
          </div>
        `;
        verdictEl.innerHTML = verdict;
      }

      tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          currentMode = btn.dataset.mode;
          tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderPerf();
        });
      });
      [rttInput, bundleInput, clicksInput].forEach((el) => el.addEventListener('input', renderPerf));
      renderPerf();
    }

    /* 2. Wire Format Comparator */
    const wireWidget = rootEl.querySelector('#wireFormatWidget');
    if (wireWidget) {
      const formats = {
        soap: {
          badge: '~540 байт · XML',
          code: `POST /OrderService HTTP/1.1
Content-Type: text/xml; charset=utf-8
SOAPAction: "http://shop.example/GetOrder"

<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <GetOrderResponse xmlns="http://shop.example/ns">
      <OrderId>4821</OrderId>
      <Status>PAID</Status>
      <Total currency="USD">149.50</Total>
    </GetOrderResponse>
  </soap:Body>
</soap:Envelope>`,
          title: 'SOAP / XML — корпоративный контракт начала 2000-х',
          pros: 'Строгая формальная схема (WSDL/XSD), автоматическая кодогенерация клиентов в Java/.NET, встроенные расширения WS-Security.',
          cons: 'Огромный синтаксический шум вокруг полезных данных, тяжёлый парсинг в браузере, игнорирование HTTP-кэшей из-за отправки всего через POST.'
        },
        rest: {
          badge: '~88 байт · JSON',
          code: `GET /api/v1/orders/4821 HTTP/1.1
Accept: application/json

200 OK
{
  "id": 4821,
  "status": "PAID",
  "total": 149.50,
  "currency": "USD"
}`,
          title: 'REST / JSON — стандарт веба и мобильных клиентов',
          pros: 'Компактный текст, мгновенный парсинг в JS (JSON.parse), понятная отладка в curl и DevTools, работает стандартное HTTP-кэширование (ETag, Cache-Control).',
          cons: 'При сложных экранах возникает over-fetching (прилетают 40 лишних полей) или under-fetching (приходится делать 5 отдельных запросов ради одной карточки).'
        },
        graphql: {
          badge: '~110 байт · Выборка полей',
          code: `POST /graphql HTTP/1.1
{
  "query": "{ order(id: 4821) { status total items { sku } } }"
}

200 OK
{
  "data": {
    "order": { "status": "PAID", "total": 149.5, "items": [{"sku": "KB-01"}] }
  }
}`,
          title: 'GraphQL — ответ Facebook на мобильные сети и разные экраны',
          pros: 'Клиент сам запрашивает ровно нужные поля и связанные сущности за один сетевой поход; строгая типизированная схема.',
          cons: 'Ломает простое HTTP-кэширование на уровне URL, требует защиты от тяжёлых вложенных запросов (N+1 на бэкенде решается DataLoader) и усложняет сервер.'
        },
        grpc: {
          badge: '~24 байта · Бинарный Protobuf',
          code: `// Контракт order.proto (компилируется в Go/Java/Rust/TS)
message OrderReply {
  int64 id = 1;       // тег поля 1 вместо строки "id"
  string status = 2;  // varint + байты
  double total = 3;
}
// По проводу HTTP/2 уходит бинарный пакет:
08 d5 25 12 04 50 41 49 44 19 00 00 00 00 00 b0 62 40`,
          title: 'gRPC / Protobuf — стандарт внутреннего общения сервисов',
          pros: 'Бинарный формат в 3–5 раз компактнее JSON и в разы быстрее сериализуется; мультиплексирование и стриминг поверх HTTP/2; жёсткие контракты.',
          cons: 'Не читается глазами без .proto-файла, неудобен напрямую в браузере (требует прокси gRPC-Web), поэтому чаще живёт между бэкенд-сервисами.'
        }
      };

      const btns = wireWidget.querySelectorAll('.tab-btn');
      const codeBox = wireWidget.querySelector('#wireCodeBox');
      const inspector = wireWidget.querySelector('#wireInspector');
      const badge = wireWidget.querySelector('#wireBytesBadge');

      function renderWire(key) {
        const f = formats[key];
        if (!f) return;
        btns.forEach((b) => b.classList.toggle('active', b.dataset.fmt === key));
        badge.textContent = f.badge;
        codeBox.textContent = f.code;
        inspector.innerHTML = `
          <div class="inspector-head">
            <div class="inspector-title">${f.title}</div>
          </div>
          <div class="inspector-grid">
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--emerald);">Почему выбирали</div>
              <div>${f.pros}</div>
            </div>
            <div class="inspector-cell">
              <div class="inspector-cell-label" style="color: var(--rose);">Чем пришлось платить</div>
              <div>${f.cons}</div>
            </div>
          </div>
        `;
      }

      btns.forEach((b) => b.addEventListener('click', () => renderWire(b.dataset.fmt)));
      renderWire('soap');
    }

    /* 3. Quiz (answers spread: [1, 3, 0, 2, 1, 3] — wait let's balance 0,1,2,3: [2, 0, 3, 1, 0, 3] -> 0:2, 1:1, 2:1, 3:2) */
    const quizData = [
      {
        q: '1. Какую главную проблему классических веб-сайтов (MPA) снял подход AJAX в Gmail (2004) и Google Maps (2005)?',
        options: [
          'Отсутствие шифрования трафика между браузером и сервером',
          'Нехватку оперативной памяти на серверах баз данных MySQL',
          'Необходимость заново рендерить и пересылать весь HTML-документ целиком на каждое мелкое действие пользователя',
          'Ограничение максимальной длины URL в протоколе HTTP/1.1'
        ],
        answer: 2,
        explanation: 'XMLHttpRequest позволил запрашивать в фоне только изменившиеся данные и точечно обновлять DOM без белой вспышки и потери состояния интерфейса.'
      },
      {
        q: '2. Почему формат JSON вытеснил XML в веб-API к концу 2000-х, хотя XML существовал раньше и поддерживал строгие схемы XSD?',
        options: [
          'JSON намного компактнее по сети, не требует громоздких конвертов и пространства имён, и почти бесплатно превращается в объекты JavaScript в браузере',
          'Браузеры полностью удалили поддержку парсинга XML в 2006 году',
          'JSON поддерживает бинарную потоковую передачу видео без кодирования',
          'XML нельзя было передавать поверх протокола HTTPS'
        ],
        answer: 0,
        explanation: 'Для веб-клиентов простота и низкий оверхед оказались важнее корпоративной бюрократии SOAP/WSDL. JSON стал общим языком браузеров, мобильных приложений и бэкенда.'
      },
      {
        q: '3. Какое событие конца 2000-х окончательно закрепило разделение на «бэкенд с JSON API» и независимых клиентов?',
        options: [
          'Выход стандарта HTML5 Canvas',
          'Запрет использования PHP в крупных корпорациях',
          'Появление первых SSD-дисков в дата-центрах',
          'Массовое появление смартфонов (iPhone, Android): мобильным приложениям нужны были чистые данные по API, а не готовый серверный HTML'
        ],
        answer: 3,
        explanation: 'Когда один бэкенд стал обслуживать веб-сайт, iOS и Android одновременно, отдача JSON по API стала единым контрактом вместо дублирования серверной логики.'
      },
      {
        q: '4. Какую инженерную боль разработчиков решили React и Vue по сравнению с ручным управлением DOM через jQuery?',
        options: [
          'Полностью убрали необходимость отправлять HTTP-запросы на сервер',
          'Убрали рассинхронизацию состояния, размазанного по DOM: интерфейс стал декларативно вычисляться из единого состояния приложения',
          'Уменьшили размер загружаемого JavaScript до нуля байт',
          'Заменили язык JavaScript в браузере на нативный байткод'
        ],
        answer: 1,
        explanation: 'В сложных SPA на jQuery ручные точечные мутации DOM приводили к багам рассинхронизации разных частей экрана. Декларативные компоненты связали отображение напрямую со state.'
      },
      {
        q: '5. Почему в 2016–2020 годах интернет-магазины и медиа массово потянулись от чистого SPA обратно к SSR-гибридам (Next.js, Nuxt)?',
        options: [
          'Тяжёлые JS-бандлы и цепочки API-запросов тормозили первый показ страницы на смартфонах и ухудшали SEO-индексацию',
          'Браузеры ограничили время жизни одной вкладки до 30 секунд',
          'Серверы перестали поддерживать формат JSON',
          'Чистые SPA нельзя было размещать за CDN'
        ],
        answer: 0,
        explanation: 'На первом заходе SPA тратит секунды на скачивание, парсинг JS и стартовые запросы. SSR отдаёт готовый HTML сразу, а затем подключает клиентскую интерактивность (hydration).'
      },
      {
        q: '6. В чём главный компромисс GraphQL по сравнению с классическим REST API?',
        options: [
          'GraphQL работает только поверх бинарного протокола UDP',
          'GraphQL запрещает использовать JSON в ответах сервера',
          'GraphQL вообще не поддерживает авторизацию пользователей',
          'Клиент избавляется от over-fetching и лишних запросов, но бэкенд теряет простое URL-кэширование HTTP и должен защищаться от тяжёлых вложенных запросов'
        ],
        answer: 3,
        explanation: 'Гибкость выборки переносит часть сложности на сервер: почти все запросы идут на один POST /graphql, а без DataLoader и лимитов глубины один клиентский запрос способен положить базу.'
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
