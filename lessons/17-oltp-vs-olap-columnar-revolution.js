window.ITH_LESSONS['17-oltp-vs-olap-columnar-revolution'] = {
  lead: 'Если повернуть таблицу на диске на 90 градусов и сложить значения по столбцам вместо строк, тот же самый отчёт ускоряется в 30–100 раз. За этим простым поворотом стоят ClickHouse, Parquet, BigQuery и вся современная аналитика.',
  html: `
    <section class="lesson-section">
      <h2 id="oltp-olap-wall">Стена эпохи: почему один запрос аналитика вешал продакшен</h2>
      <p>К концу 1990-х бизнес накопил сотни гигабайт истории продаж, кликов и платежей. Базы данных вроде Oracle, PostgreSQL и MySQL отлично справлялись с <strong>OLTP (Online Transaction Processing)</strong>: записать новый заказ, поменять статус доставки, найти профиль клиента по <code>user_id</code>. Во всех этих операциях нужна одна целая строка — или несколько соседних строк.</p>
      <p>Но у менеджеров и дата-аналитиков совсем другой паттерн — <strong>OLAP (Online Analytical Processing)</strong>: «посчитай выручку по регионам за последние 3 года среди новых клиентов». Такой запрос трогает 50 миллионов строк, но из 60 столбцов таблицы ему нужны ровно три: <code>created_at</code>, <code>region</code> и <code>amount</code>.</p>
      <p>В строковой базе все 60 столбцов одной записи лежат на диске вплотную друг к другу. Чтобы сложить <code>amount</code> (8 байт), СУБД вынуждена вычитать с диска и прогнать через оперативную память и кэш CPU всю строку целиком (скажем, 1 200 байт — вместе с адресом, email, комментарием курьеру и техническими полями). <strong>98% пропускной способности диска и кэша процессора тратилось впустую</strong> на данные, которые тут же выбрасывались.</p>

      <div class="callout callout-trap">
        <div class="callout-title">Тупиковые попытки 1990–2000-х</div>
        <p>Компании пытались спасаться двумя способами. Первый — обвешать таблицу десятками индексов и материализованных представлений (OLAP-кубы). Но аналитики каждый день задают новые непредсказуемые разрезы, а 30 индексов замедляли вставку новых данных в десять раз. Второй путь — покупать гигантские дисковые массивы и реплики под отчёты: это убирало нагрузку с живого магазина, но сам отчёт всё равно считался по 40 минут.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="cstore-turn">Прорыв C-Store (2005): поворот таблицы на 90 градусов</h2>
      <p>Идея хранить столбцы раздельно мелькала ещё в 1970-х (транспонированные файлы и Sybase IQ в 1990-х), но в мейнстрим её вывела статья <strong>Майкла Стоунбрейкера</strong> и коллег <em>«C-Store: A Column-oriented DBMS»</em> (VLDB, 2005), из которой выросла коммерческая СУБД <strong>Vertica</strong>. Стоунбрейкер сформулировал тезис «One Size Fits All — an Idea Whose Time Has Come and Gone»: универсальный строковый движок физически не может быть одинаково быстр и в OLTP, и в OLAP.</p>
      <p>В колоночной базе каждый столбец хранится в собственном файле (или наборе сжатых блоков). Если запрос просит <code>SELECT region, SUM(amount)</code>, движок даже не открывает файлы остальных 58 столбцов. Посмотрите на разницу физического чтения ниже.</p>

      <div class="widget-card" id="layoutCompareWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Раскладка на диске: Row-Store против Column-Store</div>
            <div class="widget-subtitle">Переключайте тип хранилища и вид запроса — оранжевым подсвечены блоки, которые придётся прочитать с диска</div>
          </div>
          <span class="badge badge-cobalt" id="layoutEffBadge">Полезные байты: 100%</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar" style="margin-bottom: 10px;">
            <button type="button" class="tab-btn active" data-store="row">Строковая БД (Postgres / MySQL)</button>
            <button type="button" class="tab-btn" data-store="col">Колоночная БД (ClickHouse / Parquet)</button>
          </div>
          <div class="tabs-bar">
            <button type="button" class="tab-btn active" data-query="olap">OLAP: SUM(amount) по всем строкам</button>
            <button type="button" class="tab-btn" data-query="oltp">OLTP: SELECT * WHERE id = 2</button>
          </div>

          <div class="diagram-canvas">
            <svg class="arch-svg" id="layoutSvg" viewBox="0 0 760 220" role="img" aria-label="Сравнение строкового и колоночного хранения на диске"></svg>
          </div>
          <div class="calc-verdict" id="layoutStory"></div>
        </div>
      </div>

      <h3>Два скрытых бонуса колонок: сверхсжатие и векторный CPU</h3>
      <p>Отказ от чтения лишних столбцов — только первая часть ускорения. Оказалось, что поворот данных включает ещё два мощных физических эффекта:</p>
      <ul>
        <li><strong>Сжатие в 10–30 раз лучше.</strong> В строковом блоке вперемешку лежат целое число <code>id</code>, строка <code>email</code>, дата и сумма — сжимать такую «кашу» алгоритму тяжело. В колоночном блоке лежат подряд миллион значений одного типа: например, столбец <code>country</code>, отсортированный по коду страны. Последовательность из 400 000 одинаковых «RU» схлопывается методом <strong>RLE (Run-Length Encoding)</strong> в пару байт: <code>("RU", 400000)</code>. Для дат и счётчиков работает <strong>Delta Encoding</strong> (хранится только разница +1, +3, +0 секунд), а для повторяющихся строк — <strong>Dictionary Encoding</strong> (замена длинных слов на короткие числовые коды).</li>
        <li><strong>Векторизованное исполнение и кэш L1/L2.</strong> В классической БД (модель Volcano) процессор крутит цикл по одной строке за раз, постоянно вызывая виртуальные функции и промахиваясь мимо кэша (Урок 2). В колоночном движке (ClickHouse, DuckDB, MonetDB/X100) столбец чисел лежит плотным непрерывным массивом — процессор прогоняет по нему пачки по 1024–4096 значений прямо через <strong>SIMD-инструкции</strong> (AVX2/AVX-512), складывая по 8–16 чисел за один такт.</li>
      </ul>

      <div class="widget-card" id="columnarCalcWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Калькулятор сканирования: строковая против колоночной БД</div>
            <div class="widget-subtitle">Задайте параметры таблицы и оцените объём дискового I/O на NVMe (2 ГБ/с)</div>
          </div>
          <span class="badge badge-emerald" id="colSpeedupBadge">Ускорение: ×1</span>
        </div>
        <div class="widget-body">
          <div class="calc-controls">
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="colRows">Строк в таблице (млн)</label>
                <span class="calc-field-val" id="colRowsVal">100 млн</span>
              </div>
              <input type="range" id="colRows" min="10" max="500" step="10" value="100" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="colTotalCols">Всего столбцов в таблице</label>
                <span class="calc-field-val" id="colTotalColsVal">50</span>
              </div>
              <input type="range" id="colTotalCols" min="10" max="120" step="5" value="50" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="colUsedCols">Столбцов в запросе</label>
                <span class="calc-field-val" id="colUsedColsVal">3</span>
              </div>
              <input type="range" id="colUsedCols" min="1" max="20" step="1" value="3" />
            </div>
            <div class="calc-field">
              <div class="calc-field-top">
                <label for="colComp">Степень сжатия колонок (RLE / Dict / Zstd)</label>
                <span class="calc-field-val" id="colCompVal">6× (типично)</span>
              </div>
              <input type="range" id="colComp" min="2" max="15" step="1" value="6" />
            </div>
          </div>
          <div class="calc-metrics" id="colMetrics"></div>
          <div class="calc-verdict" id="colVerdict"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="from-vertica-to-parquet">От Vertica к BigQuery, ClickHouse, Parquet и DuckDB</h2>
      <p>После C-Store колоночная идея быстро разошлась по всему миру больших данных:</p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Год</th>
              <th>Технология</th>
              <th>Зачем появилась</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">2005</td>
              <td><strong>C-Store / Vertica</strong></td>
              <td>Доказала на практике, что колоночное хранение со сжатием обгоняет строковые СУБД на два порядка в BI-отчётах.</td>
            </tr>
            <tr>
              <td class="mono">2010</td>
              <td><strong>Google Dremel → BigQuery</strong></td>
              <td>Показала, как хранить по столбцам даже вложенные структуры (JSON/Protobuf) и сканировать петабайты за секунды на тысячах узлов.</td>
            </tr>
            <tr>
              <td class="mono">2013</td>
              <td><strong>Apache Parquet</strong></td>
              <td>Сделал идеи Dremel открытым файловым форматом. Теперь аналитические данные лежат прямо в дешёвом S3, а не внутри проприетарной СУБД.</td>
            </tr>
            <tr>
              <td class="mono">2016</td>
              <td><strong>ClickHouse (open source)</strong></td>
              <td>Вырос в Яндексе для Яндекс.Метрики: движок MergeTree, разреженные индексы, работа с миллиардами событий в реальном времени.</td>
            </tr>
            <tr>
              <td class="mono">2019</td>
              <td><strong>DuckDB</strong></td>
              <td>«SQLite для аналитики»: встраиваемый векторизованный колоночный движок, который читает Parquet прямо с ноутбука без кластера.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="callout callout-accent">
        <div class="callout-title">Почему в Parquet и ClickHouse нет привычных B-деревьев</div>
        <p>Хранить индекс на каждую из 10 миллиардов строк обошлось бы дороже самих данных. Вместо этого колоночные форматы сортируют данные по ключу (например, по дате и <code>tenant_id</code>) и хранят <strong>метаданные по блокам (zone maps / min-max индексы)</strong>: «в чанке №14 даты от 10 по 12 мая». Запрос за июнь просто пропускает 95% файлов, даже не распаковывая их.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="side-effect">Побочный эффект: почему колоночные БД не вытеснили PostgreSQL</h2>
      <p>За скорость сканирования колоночные движки расплачиваются на точечных операциях. Вставить или обновить одну строку в таблице из 60 столбцов — значит пойти в 60 разных файлов, разжать нужные блоки, переписать их и заново сжать. Поэтому в ClickHouse или Parquet нельзя делать тысячи одиночных <code>INSERT</code> и <code>UPDATE</code> в секунду: данные копят пачками (batch) по тысячам строк, а обновления делают редко и асинхронно.</p>
      <p>Так архитектура компаний окончательно раскололась надвое: <strong>OLTP-база</strong> (PostgreSQL/MySQL) обслуживает живых пользователей, а поток изменений по ночам или через брокер событий (Урок 22) уезжает в <strong>OLAP-хранилище</strong> (ClickHouse, Snowflake, BigQuery, S3+Parquet).</p>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов на причинно-следственные связи</h2>
      <p>Проверьте, понимаете ли вы физику колоночного ускорения и границы его применимости.</p>
      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 17</div>
            <div class="widget-subtitle">6 вопросов о физике хранения, сжатии и векторизации</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: переход к эпохе High-Load веба</h2>
      <p>Мы закончили Эпоху 3 — историю баз данных от навигационного хаоса 1960-х до реляционной модели, B-деревьев, MVCC, PostgreSQL и колоночной революции. Но пока инженеры баз решали проблемы хранения, снаружи случился взрыв аудитории интернета.</p>
      <p>К 1999–2004 годам сайты столкнулись со стеной на самом входе: классические веб-серверы (Apache) начинали падать, когда к ним одновременно подключались 10 000 пользователей. В <strong>Уроке 18</strong> разберём легендарную проблему C10K и рождение Nginx.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и прикиньте схему для стартапа с сервисом доставки еды: <em>какие таблицы и операции вы оставите в PostgreSQL, а что перенесёте в ClickHouse или Parquet? Почему попытка писать каждый одиночный клик напрямую в ClickHouse по 1 строке на HTTP-запрос быстро положит сервер?</em></p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники и литература</h3>
      <ul>
        <li><strong>Mike Stonebraker et al. — «C-Store: A Column-oriented DBMS» (VLDB, 2005)</strong> — программная статья, запустившая волну современных колоночных СУБД.</li>
        <li><strong>Daniel Abadi, Samuel Madden, Miguel Ferreira — «Integrating Compression and Execution in Column-Oriented Database Systems» (SIGMOD, 2006)</strong> — разбор того, как вычислять агрегаты прямо по сжатым колонкам.</li>
        <li><strong>Sergey Melnik et al. — «Dremel: Interactive Analysis of Web-Scale Datasets» (Google, 2010)</strong> — архитектура, из которой выросли BigQuery и Apache Parquet.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Row-Store vs Column-Store SVG Visualizer */
    const layoutWidget = rootEl.querySelector('#layoutCompareWidget');
    if (layoutWidget) {
      let store = 'row';
      let query = 'olap';
      const storeBtns = layoutWidget.querySelectorAll('[data-store]');
      const queryBtns = layoutWidget.querySelectorAll('[data-query]');
      const svgEl = layoutWidget.querySelector('#layoutSvg');
      const effBadge = layoutWidget.querySelector('#layoutEffBadge');
      const storyEl = layoutWidget.querySelector('#layoutStory');

      const rows = [
        ['#1', 'RU', '1200', 'mail1@..', 'ул. Ленина 4'],
        ['#2', 'RU', '4500', 'mail2@..', 'пр. Мира 12'],
        ['#3', 'KZ', '890', 'mail3@..', 'Абая 21'],
        ['#4', 'KZ', '3100', 'mail4@..', 'Достык 8']
      ];
      const cols = ['id', 'country', 'amount', 'email', 'address'];

      function renderLayout() {
        const parts = [];
        let blocksRead = 0;
        let usefulCells = 0;
        let totalCellsRead = 0;

        if (store === 'row') {
          parts.push(`<text x="16" y="22" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">СТРОКОВЫЕ БЛОКИ НА ДИСКЕ (каждый блок хранит целую запись)</text>`);
          rows.forEach((r, rIdx) => {
            const y = 36 + rIdx * 42;
            const blockActive = query === 'olap' || rIdx === 1;
            if (blockActive) {
              blocksRead += 1;
              totalCellsRead += 5;
              usefulCells += query === 'olap' ? 1 : 5;
            }
            parts.push(`<rect x="16" y="${y}" width="728" height="34" rx="7" fill="${blockActive ? 'var(--accent-soft)' : 'var(--bg)'}" stroke="${blockActive ? 'var(--accent)' : 'var(--border-strong)'}" stroke-width="${blockActive ? 2 : 1.2}" />`);
            parts.push(`<text x="28" y="${y + 21}" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="10.5">Блок ${rIdx + 1}:</text>`);
            r.forEach((val, cIdx) => {
              const x = 92 + cIdx * 128;
              const cellUseful = blockActive && (query === 'oltp' || cIdx === 2);
              parts.push(`<rect x="${x}" y="${y + 5}" width="118" height="24" rx="5" fill="${cellUseful ? 'var(--emerald-soft)' : 'var(--surface)'}" stroke="${cellUseful ? 'var(--emerald)' : 'var(--border)'}" stroke-width="${cellUseful ? 1.6 : 1}" />`);
              parts.push(`<text x="${x + 59}" y="${y + 21}" text-anchor="middle" fill="var(--text)" font-family="var(--font-mono)" font-size="11">${cols[cIdx]}:${val}</text>`);
            });
          });
        } else {
          parts.push(`<text x="16" y="22" fill="var(--text-muted)" font-family="var(--font-mono)" font-size="11" font-weight="700">КОЛОНОЧНЫЕ ФАЙЛЫ НА ДИСКЕ (каждый столбец лежит отдельно и сжимается)</text>`);
          cols.forEach((cName, cIdx) => {
            const x = 16 + cIdx * 147;
            const colActive = query === 'oltp' || cIdx === 2;
            if (colActive) {
              blocksRead += 1;
              totalCellsRead += 4;
              usefulCells += query === 'olap' ? 4 : 1;
            }
            parts.push(`<rect x="${x}" y="36" width="136" height="170" rx="8" fill="${colActive ? 'var(--accent-soft)' : 'var(--bg)'}" stroke="${colActive ? 'var(--accent)' : 'var(--border-strong)'}" stroke-width="${colActive ? 2 : 1.2}" />`);
            parts.push(`<text x="${x + 68}" y="56" text-anchor="middle" fill="var(--text)" font-family="var(--font-mono)" font-size="11" font-weight="700">${cName}.col</text>`);
            rows.forEach((r, rIdx) => {
              const y = 66 + rIdx * 33;
              const cellUseful = colActive && (query === 'olap' || rIdx === 1);
              parts.push(`<rect x="${x + 10}" y="${y}" width="116" height="26" rx="5" fill="${cellUseful ? 'var(--emerald-soft)' : 'var(--surface)'}" stroke="${cellUseful ? 'var(--emerald)' : 'var(--border)'}" stroke-width="${cellUseful ? 1.6 : 1}" />`);
              parts.push(`<text x="${x + 68}" y="${y + 17}" text-anchor="middle" fill="var(--text)" font-family="var(--font-mono)" font-size="11">${r[cIdx]}</text>`);
            });
          });
        }

        svgEl.innerHTML = parts.join('');
        const effPct = Math.round((usefulCells / Math.max(1, totalCellsRead)) * 100);
        effBadge.textContent = `Полезных данных в чтении: ${effPct}%`;
        effBadge.className = `badge ${effPct >= 80 ? 'badge-emerald' : 'badge-rose'}`;

        if (store === 'row' && query === 'olap') {
          storyEl.innerHTML = `<strong>Строковая БД + OLAP (промах архитектуры):</strong> прочитано 4 блока (20 полей), хотя нужны только 4 значения <code>amount</code> (зелёные). Остальные 80% прочитанного — балласт (email, адреса, id). В реальной таблице из 50 столбцов балласт доходит до 98%.`;
        } else if (store === 'col' && query === 'olap') {
          storyEl.innerHTML = `<strong>Колоночная БД + OLAP (идеальное попадание):</strong> открыт всего 1 файл <code>amount.col</code>. 100% прочитанных байтов идут прямо в сумму, а числа лежат подряд в кэше CPU и складываются векторными инструкциями SIMD.`;
        } else if (store === 'row' && query === 'oltp') {
          storyEl.innerHTML = `<strong>Строковая БД + OLTP (идеальное попадание):</strong> для <code>SELECT * WHERE id = 2</code> достаточно одного чтения блока №2. Все 5 полей клиента лежат рядом, 100% полезного чтения.`;
        } else {
          storyEl.innerHTML = `<strong>Колоночная БД + OLTP (обратная сторона медали):</strong> чтобы собрать одну строку <code>id = 2</code>, приходится открыть все 5 разных файлов столбцов и разжать 5 блоков. На точечных запросах и одиночных UPDATE колонки проигрывают строковым СУБД.`;
        }
      }

      storeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          store = btn.dataset.store;
          storeBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderLayout();
        });
      });
      queryBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          query = btn.dataset.query;
          queryBtns.forEach((b) => b.classList.toggle('active', b === btn));
          renderLayout();
        });
      });
      renderLayout();
    }

    /* 2. Row vs Columnar I/O & Compression Calculator */
    const calcWidget = rootEl.querySelector('#columnarCalcWidget');
    if (calcWidget) {
      const rowsEl = calcWidget.querySelector('#colRows');
      const totalColsEl = calcWidget.querySelector('#colTotalCols');
      const usedColsEl = calcWidget.querySelector('#colUsedCols');
      const compEl = calcWidget.querySelector('#colComp');

      const rowsVal = calcWidget.querySelector('#colRowsVal');
      const totalColsVal = calcWidget.querySelector('#colTotalColsVal');
      const usedColsVal = calcWidget.querySelector('#colUsedColsVal');
      const compVal = calcWidget.querySelector('#colCompVal');
      const speedupBadge = calcWidget.querySelector('#colSpeedupBadge');
      const metricsEl = calcWidget.querySelector('#colMetrics');
      const verdictEl = calcWidget.querySelector('#colVerdict');

      function renderCalc() {
        const rowsM = Number(rowsEl.value);
        const totalCols = Number(totalColsEl.value);
        const usedCols = Math.min(Number(usedColsEl.value), totalCols);
        const colComp = Number(compEl.value);

        rowsVal.textContent = `${rowsM} млн`;
        totalColsVal.textContent = String(totalCols);
        usedColsVal.textContent = String(usedCols);
        const compNote = colComp <= 3 ? 'слабое (случайные UUID)' : colComp <= 8 ? 'типичное (Dict + Delta)' : 'высокое (сортировка + RLE)';
        compVal.textContent = `${colComp}× (${compNote})`;

        // Assume average 16 bytes raw per column + 24 bytes row header in row-store
        const rowStoreRawGB = (rowsM * 1e6 * (totalCols * 16 + 24)) / 1e9;
        // Typical OLTP row-store compression ~1.3x (often uncompressed heap pages + overhead)
        const rowReadGB = rowStoreRawGB / 1.1;

        // Columnar reads only usedCols, compressed by colComp
        const colRawNeededGB = (rowsM * 1e6 * (usedCols * 16)) / 1e9;
        const colReadGB = colRawNeededGB / colComp;

        // NVMe sequential throughput: 2.0 GB/s
        const rowSec = rowReadGB / 2.0;
        const colSec = colReadGB / 2.0;
        const speedup = rowReadGB / Math.max(0.001, colReadGB);

        speedupBadge.textContent = `Ускорение I/O: ×${speedup.toFixed(1)}`;
        speedupBadge.className = `badge ${speedup >= 10 ? 'badge-emerald' : 'badge-accent'}`;

        metricsEl.innerHTML = `
          <div class="metric-tile">
            <div class="metric-label">Чтение в Row-Store</div>
            <div class="metric-value" style="color: var(--rose);">${rowReadGB.toFixed(1)} ГБ</div>
            <div class="metric-hint">~${rowSec.toFixed(1)} сек на NVMe 2 ГБ/с</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Чтение в Columnar</div>
            <div class="metric-value" style="color: var(--emerald);">${colReadGB < 1 ? (colReadGB * 1000).toFixed(0) + ' МБ' : colReadGB.toFixed(2) + ' ГБ'}</div>
            <div class="metric-hint">~${colSec < 1 ? (colSec * 1000).toFixed(0) + ' мс' : colSec.toFixed(2) + ' сек'} на NVMe</div>
          </div>
          <div class="metric-tile">
            <div class="metric-label">Отброшено лишнего I/O</div>
            <div class="metric-value">${((1 - colReadGB / rowReadGB) * 100).toFixed(1)}%</div>
            <div class="metric-hint">экономия диска и шины памяти</div>
          </div>
        `;

        if (usedCols / totalCols > 0.6) {
          verdictEl.innerHTML = `<strong>Заметный нюанс:</strong> запрос читает больше половины всех столбцов (${usedCols} из ${totalCols}). Выигрыш (${speedup.toFixed(1)}×) теперь держится почти целиком на сжатии колонок, а не на отсечении лишних полей. Чем шире таблица и уже выборка столбцов, тем сильнее отрыв.`;
        } else {
          verdictEl.innerHTML = `<strong>Почему ускорение равно ×${speedup.toFixed(1)}:</strong> два множителя перемножаются. Отсечение ненужных столбцов срезало чтение в ${(totalCols / usedCols).toFixed(1)}×, а однородное сжатие колонок — ещё в ${(colComp / 1.1).toFixed(1)}×. В сумме отчёт вместо ${rowSec.toFixed(1)} секунд укладывается в ${colSec < 1 ? (colSec * 1000).toFixed(0) + ' миллисекунд' : colSec.toFixed(2) + ' сек'}.`;
        }
      }

      [rowsEl, totalColsEl, usedColsEl, compEl].forEach((el) => el.addEventListener('input', renderCalc));
      renderCalc();
    }

    /* 3. Quiz (answers: [0, 3, 1, 2, 0, 3]) */
    const quizData = [
      {
        q: '1. Почему аналитический запрос SUM(amount) по 50 млн строк работает так медленно в классической строковой БД (PostgreSQL/MySQL)?',
        options: [
          'Потому что на диске рядом с amount лежат все остальные столбцы каждой строки, и движок вынужден вычитывать с диска гигабайты ненужных данных',
          'Потому что в строковых БД нельзя складывать дробные числа с помощью функции SUM',
          'Потому что строковые БД не поддерживают NVMe-диски',
          'Потому что SQL-запросы с GROUP BY в них всегда исполняются без кэша ОС'
        ],
        answer: 0,
        explanation: 'Главная стена OLAP на строковых движках — бесполезный I/O: чтобы достать 2–3 нужные колонки, приходится читать с диска все 50–100 колонок каждой записи.'
      },
      {
        q: '2. За счёт чего данные в колоночном хранилище сжимаются в 5–20 раз сильнее, чем в строковом?',
        options: [
          'Колоночные базы хранят числа с потерей точности, как JPEG для картинок',
          'В колоночных базах данные вообще не хранятся на диске, только в RAM',
          'Строковые базы запрещают использовать алгоритмы сжатия вроде LZ4 и Zstd',
          'Внутри одной колонки подряд лежат значения одного типа с частыми повторами и малыми шагами, что идеально подходит для RLE, Delta и Dictionary Encoding'
        ],
        answer: 3,
        explanation: 'Однородность данных внутри столбца (одинаковые коды стран, плавно растущие timestamp, словари статусов) позволяет алгоритмам вроде RLE и Delta схлопывать мегабайты в килобайты.'
      },
      {
        q: '3. Что даёт векторизованное исполнение (vectorized execution) поверх колонок на уровне процессора?',
        options: [
          'Позволяет вообще отказаться от оперативной памяти на сервере',
          'Обрабатывает столбцы плотными массивами прямо в кэше L1/L2 с помощью SIMD-инструкций CPU вместо построчного цикла с промахами кэша',
          'Автоматически переводит SQL-запросы на язык Python',
          'Увеличивает тактовую частоту ядра процессора вдвое'
        ],
        answer: 1,
        explanation: 'Плотный массив чисел одного типа идеально ложится в cache lines и позволяет CPU складывать и фильтровать сразу по 8–16 значений за один такт (SIMD).'
      },
      {
        q: '4. Почему в ClickHouse или Apache Parquet нельзя делать десятки тысяч одиночных UPDATE и INSERT по одной строке в секунду?',
        options: [
          'Потому что формат Parquet доступен только на чтение и вообще не поддерживает добавление новых файлов',
          'Потому что колоночные СУБД не умеют работать с сетевыми соединениями TCP',
          'Потому что запись одной строки затрагивает десятки отдельных файлов столбцов и требует распаковки и перезаписи сжатых блоков',
          'Потому что закон ограничивает число вставок в аналитические хранилища'
        ],
        answer: 2,
        explanation: 'Колоночные движки оптимизированы под запись крупными пачками (batch) и редкие фоновые слияния. Одиночные правки создают колоссальное усиление записи (write amplification).'
      },
      {
        q: '5. Как Parquet и ClickHouse быстро отбрасывают 95% лишних данных по дате, не храня гигантское B-дерево на каждую из миллиардов строк?',
        options: [
          'Сортируют данные по ключу и хранят компактные min/max метаданные (zone maps / разреженный индекс) на уровне блоков по тысячи строк',
          'Каждый раз случайно выбирают 5% строк и умножают ответ на 20',
          'Держат отдельную копию таблицы в Redis для каждого дня недели',
          'Запрещают фильтрацию по дате в секции WHERE'
        ],
        answer: 0,
        explanation: 'Хранить минимум и максимум на каждый блок из 8192 или 65536 строк почти ничего не стоит, но позволяет движку пропускать целые диапазоны файлов без чтения и распаковки.'
      },
      {
        q: '6. Какую архитектурную границу закрепила революция C-Store / Vertica / Parquet в современных компаниях?',
        options: [
          'Полный отказ от реляционных БД в пользу текстовых CSV-файлов',
          'Перенос всех клиентских транзакций и корзины покупок внутрь ClickHouse',
          'Отказ от языка SQL в аналитике в пользу ручных программ на C',
          'Разделение на OLTP-базы для живых точечных транзакций (PostgreSQL/MySQL) и отдельные колоночные OLAP-хранилища (ClickHouse/BigQuery/Parquet) для аналитики'
        ],
        answer: 3,
        explanation: 'Физика диска и CPU делает строковое и колоночное хранение взаимоисключающими оптимумами, поэтому продакшен-транзакции и тяжёлая аналитика почти всегда живут в разных хранилищах.'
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
