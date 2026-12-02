window.ITH_LESSONS['32-borg-to-kubernetes'] = {
  lead: 'Запустить пять контейнеров на одном сервере легко. Удержать пять тысяч контейнеров на двухстах серверах, когда машины падают каждую ночь, а деплои идут каждые десять минут, руками невозможно — так Google Borg переродился в Kubernetes.',
  html: `
    <section class="lesson-section">
      <h2 id="fleet-wall">Стена масштаба: почему bash-скрипты и SSH ломаются на сотне машин</h2>
      <p>После бума Docker в 2013–2014 годах компании быстро упаковали сервисы в контейнеры и сразу упёрлись в новую стену. Контейнер решил вопрос «как запустить процесс на одной машине», но оставил открытыми пять задач кластера:</p>
      <ul>
        <li><strong>Упаковка (bin packing).</strong> На какой из 80 машин сейчас есть свободные 2 ядра и 4 ГБ RAM, чтобы посадить новый контейнер, не оставляя пустых «огрызков» памяти?</li>
        <li><strong>Самовосстановление.</strong> В 3 часа ночи выключилась физическая нода с четырьмя репликами сервиса оплаты. Кто заметит пропажу и поднимет их на живых машинах за секунды?</li>
        <li><strong>Раскатка без простоя.</strong> Как заменить 20 контейнеров версии v1 на v2 по шагам, проверяя readiness-пробы и останавливая раскатку, если новая версия падает при старте?</li>
        <li><strong>Обнаружение сервисов (Service Discovery).</strong> Контейнеры постоянно переезжают и меняют IP-адреса. Как фронтенду знать, куда сейчас слать запросы?</li>
        <li><strong>Секреты и конфигурация.</strong> Как безопасно доставить пароли БД в сотню контейнеров, не зашивая их в образ?</li>
      </ul>
      <p>Первая реакция команд — писать императивные скрипты поверх SSH или Ansible: «зайди на хост-3, останови старый контейнер, скачай образ, запусти новый». Такие скрипты ломаются на первом же частичном сбое: если сеть моргнула посередине цикла, кластер застревает в полуобновлённом состоянии, и повторный запуск скрипта делает только хуже.</p>
    </section>

    <section class="lesson-section">
      <h2 id="borg-heritage">Десять лет опыта Google Borg и война оркестраторов (2014–2017)</h2>
      <p>В Google с этой проблемой столкнулись на десятилетие раньше. Примерно с 2003–2004 года почти все продакшен-нагрузки компании (Поиск, Gmail, Maps, а также фоновые пакетные расчёты) крутились внутри закрытого оркестратора <strong>Borg</strong>. В знаменитой статье 2015 года инженеры Google показали главный экономический выигрыш Borg: плотная совместная упаковка чувствительных к задержке веб-сервисов и фоновых задач экономила десятки процентов дата-центров — сотни миллионов долларов в год.</p>
      <p>В 2014 году инженеры Google (Джо Беда, Брендан Бёрнс и Крейг Маклаки) решили переосмыслить опыт Borg и его преемника Omega в открытом проекте <strong>Kubernetes</strong> (по-гречески «рулевой», сокращённо K8s). В 2015 году Google передал проект в нейтральный фонд CNCF (Cloud Native Computing Foundation), чтобы крупные компании и конкурирующие облака (AWS, Azure) не боялись диктата одного вендора.</p>

      <div class="widget-card" id="orchestratorWarWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Битва оркестраторов (2014–2017): Borg → Mesos vs Swarm vs Kubernetes</div>
            <div class="widget-subtitle">Переключите четыре системы, чтобы увидеть, почему именно Kubernetes стал стандартом</div>
          </div>
          <span class="badge badge-cobalt">CNCF · 2015</span>
        </div>
        <div class="widget-body">
          <div class="tabs-bar">
            <button type="button" class="tab-btn active" data-tab="borg">Google Borg (2004)</button>
            <button type="button" class="tab-btn" data-tab="mesos">Apache Mesos (2009)</button>
            <button type="button" class="tab-btn" data-tab="swarm">Docker Swarm (2014)</button>
            <button type="button" class="tab-btn" data-tab="k8s">Kubernetes (2014+)</button>
          </div>
          <div class="tab-panel active" data-panel="borg">
            <p><strong>Идея:</strong> единый кластерный планировщик (Borgmaster) с репликацией состояния на Paxos и агентами Borglet на каждой машине. Ввёл понятия <code>alloc</code> (прообраз Pod) и жёсткого разделения квот через cgroups.</p>
            <p><strong>Урок для K8s:</strong> в Borg машины делят один общий IP, а портами управляют вручную — это вызывало конфликты. В Kubernetes каждому Pod выдали собственный IP-адрес, избавив приложения от жонглирования портами.</p>
          </div>
          <div class="tab-panel" data-panel="mesos">
            <p><strong>Идея:</strong> двухуровневый планировщик из Беркли (использовался в Twitter и Airbnb). Mesos лишь предлагал свободные ресурсы фреймворкам вроде Marathon, Hadoop или Spark.</p>
            <p><strong>Почему уступил:</strong> высокий порог входа, сложная эксплуатация связки Mesos + ZooKeeper + Marathon и отсутствие единого простого API для прикладных сервисов. К 2018 году экосистема перетекла в K8s.</p>
          </div>
          <div class="tab-panel" data-panel="swarm">
            <p><strong>Идея:</strong> встроенный оркестратор от Docker Inc. с минимальным порогом входа — кластер поднимался одной командой <code>docker swarm init</code>.</p>
            <p><strong>Почему уступил:</strong> был слишком простым для крупных компаний (слабая расширяемость API, нехватка зрелых механизмов для stateful-нагрузок и сетевых политик), а главное — полностью контролировался одной коммерческой компанией. В 2017 году сама Docker добавила поддержку Kubernetes.</p>
          </div>
          <div class="tab-panel" data-panel="k8s">
            <p><strong>Идея:</strong> открытый декларативный API поверх <code>etcd</code> (Raft), модульная архитектура контроллеров, модель <strong>Pod</strong> (группа тесно связанных контейнеров с общим IP), метки (labels) вместо жёстких имён и единый стандарт расширений (CRD / Operators).</p>
            <p><strong>Почему победил:</strong> нейтральное управление в CNCF, поддержка всех трёх облачных гигантов (GKE, EKS, AKS) и расширяемость, благодаря которой Kubernetes превратился в платформу для построения других платформ.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="reconciliation-loop">Главная архитектурная идея: петля согласования (Reconciliation Loop)</h2>
      <p>Секрет живучести Kubernetes — отказ от императивных команд («запусти контейнер на сервере 2») в пользу <strong>декларативного термостата</strong>. Когда вы выставляете на кондиционере +22 °C, вы не командуете компрессору «включись на 4 минуты, потом выключись». Термостат в бесконечном цикле сравнивает желаемую температуру с текущей и сам включает или выключает охлаждение.</p>
      <p>В Kubernetes вся система состоит из независимых контроллеров, работающих по тому же принципу <em>Observe → Diff → Act</em>:</p>
      <ol>
        <li>Инженер отправляет YAML-манифест в <code>kube-apiserver</code> (например: «хочу 3 реплики <code>payments:v2</code>»).</li>
        <li><code>kube-apiserver</code> валидирует запрос и записывает желаемое состояние в распределённое хранилище <strong>etcd</strong> (построенное на алгоритме консенсуса Raft из Урока 28).</li>
        <li><strong>Controller Manager</strong> (Deployment/ReplicaSet controller) видит, что в кластере сейчас 2 живых Pod вместо желаемых 3, и создаёт объект нового Pod без привязки к машине.</li>
        <li><strong>kube-scheduler</strong> замечает непривязанный Pod, оценивает свободные CPU/RAM и правила размещения на узлах и назначает ему подходящую ноду.</li>
        <li>Агент <strong>kubelet</strong> на выбранной ноде видит своё новое задание и просит локальный рантайм (<code>containerd</code>) скачать образ и запустить контейнер.</li>
      </ol>
      <p>Если любой компонент (даже сам планировщик или контроллер) упадёт и перезапустится, ничего не потеряется: истина лежит в <code>etcd</code>, а петля снова сверит факт с планом. Попробуйте прогнать три боевых инцидента в симуляторе ниже.</p>

      <div class="widget-card" id="k8sLoopWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Симулятор петли согласования Kubernetes (Reconciliation Loop)</div>
            <div class="widget-subtitle">Запускайте сбои и деплои — следите, как контроллеры сами приводят Observed к Desired</div>
          </div>
          <span class="badge badge-emerald" id="k8sHealthBadge">Converged: 3 / 3</span>
        </div>
        <div class="widget-body">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
            <button type="button" class="btn btn-sm btn-secondary" data-action="killNode">Убить ноду worker-2</button>
            <button type="button" class="btn btn-sm btn-secondary" data-action="scale5">Масштаб: 3 → 5 реплик</button>
            <button type="button" class="btn btn-sm btn-secondary" data-action="badDeploy">Раскатить бажный v2 (CrashLoop)</button>
            <button type="button" class="btn btn-sm btn-primary" data-action="step" id="k8sStepBtn">Сделать 1 тик петли →</button>
            <button type="button" class="btn btn-sm btn-secondary" data-action="reset">Сброс</button>
          </div>
          <div class="calc-metrics" id="k8sMetrics"></div>
          <div id="k8sNodesGrid" style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 14px;"></div>
          <div class="calc-verdict" id="k8sLog"></div>
        </div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="k8s-tax">Честная цена: налог на сложность и когда K8s не нужен</h2>
      <p>Kubernetes превратился в «операционную систему дата-центра», но любая ОС такого масштаба несёт тяжёлый эксплуатационный налог:</p>
      <ul>
        <li><strong>Сложность сети и диагностики.</strong> Пакет до контейнера проходит через виртуальные интерфейсы (veth), CNI-оверлеи (Calico, Cilium), правила <code>iptables</code> или eBPF, Ingress-контроллер и kube-proxy. Поиск пропавшего пакета требует глубокого знания сетей Linux.</li>
        <li><strong>Разрастание YAML и абстракций.</strong> Для простого веб-приложения нужно описать Deployment, Service, Ingress, ConfigMap, Secret, HPA, PodDisruptionBudget и NetworkPolicy (а сверху ещё Helm-чарты или ArgoCD).</li>
        <li><strong>Обновления и Stateful-нагрузки.</strong> Обновлять кластер нужно регулярно (версии поддерживаются около года), а запуск нагруженных баз данных в K8s требует зрелых операторов и понимания локальных дисков.</li>
      </ul>

      <div class="callout callout-note">
        <div class="callout-title">Правило здравого смысла</div>
        <p>Если у вас 1–5 сервисов и команда из 4 инженеров, собственный кластер Kubernetes отнимет больше времени, чем принесёт пользы. В такой точке проще взять управляемый PaaS (Cloud Run, Fly.io, ECS Fargate) или пару серверов с <code>systemd</code> / Docker Compose. Kubernetes начинает окупаться, когда сервисов десятки, команд несколько и нужна единая самообслуживаемая платформа деплоя.</p>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="self-check">Проверка понимания: 6 вопросов по Borg и Kubernetes</h2>
      <p>Закрепим механику декларативного управления кластером.</p>

      <div class="widget-card" id="quizWidget">
        <div class="widget-header">
          <div>
            <div class="widget-title">Самопроверка по Уроку 32</div>
            <div class="widget-subtitle">6 вопросов с разбором инженерных причин</div>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" id="quizResetBtn">Сбросить</button>
        </div>
        <div class="widget-body" id="quizContainer"></div>
      </div>
    </section>

    <section class="lesson-section">
      <h2 id="next-bridge">Что сломалось дальше: мост к микросервисам</h2>
      <p>С приходом облаков, Docker и Kubernetes выкатить новый сервис перестало быть подвигом: поднял репозиторий, собрал образ, кинул YAML в кластер — и сервис в продакшене. Это сняло технический барьер, но подтолкнуло сотни компаний распилить свои монолиты на десятки микросервисов без оглядки на размер команды.</p>
      <p>В <strong>Уроке 33</strong> разберём, как закон Конвея и мандат Джеффа Безоса породили микросервисы, почему маленькие команды обожглись на «распределённом монолите» и зачем маятник качнулся к модульному монолиту.</p>

      <div class="callout callout-tip">
        <div class="callout-title">Мини-практика (5 минут в заметках)</div>
        <p>Откройте заметки (<kbd>N</kbd>) и сравните два подхода к деплою 3 реплик сервиса: (1) императивный скрипт, который по SSH запускает <code>docker run</code> на трёх серверах, и (2) декларативный Deployment в Kubernetes. Что произойдёт в каждом случае, если во время деплоя на сервере #2 пропадёт сеть на 5 минут?</p>
      </div>

      <div style="margin: 16px 0 24px;">
        <button type="button" class="btn btn-primary" id="practiceNotesBtn">Открыть заметки (N)</button>
      </div>

      <h3>Первоисточники к уроку</h3>
      <ul>
        <li><strong>Abhishek Verma et al. — «Large-scale cluster management at Google with Borg» (EuroSys, 2015)</strong> — классическая статья Google об упаковке нагрузок и уроках десятилетия эксплуатации Borg.</li>
        <li><strong>Brendan Burns et al. — «Borg, Omega, and Kubernetes» (ACM Queue, 2016)</strong> — прямой разбор от создателей K8s: какие решения перенесли из Borg, а от каких сознательно отказались.</li>
      </ul>
    </section>
  `,

  mount(rootEl, helpers) {
    /* 1. Orchestrator War Tabs */
    const warWidget = rootEl.querySelector('#orchestratorWarWidget');
    if (warWidget) {
      const btns = warWidget.querySelectorAll('.tab-btn');
      const panels = warWidget.querySelectorAll('.tab-panel');
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          btns.forEach((b) => b.classList.toggle('active', b === btn));
          panels.forEach((p) => p.classList.toggle('active', p.dataset.panel === id));
        });
      });
    }

    /* 2. Kubernetes Reconciliation Loop Stepper */
    const k8sMetrics = rootEl.querySelector('#k8sMetrics');
    const k8sNodesGrid = rootEl.querySelector('#k8sNodesGrid');
    const k8sLog = rootEl.querySelector('#k8sLog');
    const k8sHealthBadge = rootEl.querySelector('#k8sHealthBadge');

    let k8sState = null;
    function initK8sState() {
      k8sState = {
        desiredReplicas: 3,
        desiredVersion: 'v1',
        badV2: false,
        tick: 0,
        lastMsg: 'Кластер в равновесии: etcd хранит desired=3 (v1), на трёх нодах запущено по 1 здоровому Pod. Запустите сбой или деплой, затем нажимайте «Сделать 1 тик петли».',
        nodes: [
          { name: 'worker-1', alive: true, pods: [{ ver: 'v1', status: 'Running' }] },
          { name: 'worker-2', alive: true, pods: [{ ver: 'v1', status: 'Running' }] },
          { name: 'worker-3', alive: true, pods: [{ ver: 'v1', status: 'Running' }] }
        ],
        pendingPods: []
      };
    }

    function countRunning(verFilter) {
      let c = 0;
      k8sState.nodes.forEach((n) => {
        if (!n.alive) return;
        n.pods.forEach((p) => {
          if (p.status === 'Running' && (!verFilter || p.ver === verFilter)) c++;
        });
      });
      return c;
    }

    function countHealthyOrStarting(verFilter) {
      let c = 0;
      k8sState.nodes.forEach((n) => {
        if (!n.alive) return;
        n.pods.forEach((p) => {
          if (p.status !== 'CrashLoopBackOff' && (!verFilter || p.ver === verFilter)) c++;
        });
      });
      return c;
    }

    function renderK8s() {
      const runningTotal = countRunning();
      const runningDesiredVer = countRunning(k8sState.desiredVersion);
      const converged =
        runningDesiredVer === k8sState.desiredReplicas &&
        runningTotal === k8sState.desiredReplicas &&
        k8sState.pendingPods.length === 0 &&
        !k8sState.badV2;

      if (k8sHealthBadge) {
        if (k8sState.badV2) {
          k8sHealthBadge.textContent = `Rollout paused: v1 живы (${countRunning('v1')})`;
          k8sHealthBadge.className = 'badge badge-rose';
        } else if (converged) {
          k8sHealthBadge.textContent = `Converged: ${runningDesiredVer} / ${k8sState.desiredReplicas}`;
          k8sHealthBadge.className = 'badge badge-emerald';
        } else {
          k8sHealthBadge.textContent = `Reconciling: ${runningDesiredVer} / ${k8sState.desiredReplicas}`;
          k8sHealthBadge.className = 'badge badge-accent';
        }
      }

      k8sMetrics.innerHTML = `
        <div class="metric-tile">
          <div class="metric-label">Desired State (в etcd)</div>
          <div class="metric-value">${k8sState.desiredReplicas} × ${k8sState.desiredVersion}</div>
          <div class="metric-hint">цель в Deployment</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Observed Running</div>
          <div class="metric-value">${runningTotal} Pod</div>
          <div class="metric-hint">Pending в очереди: ${k8sState.pendingPods.length}</div>
        </div>
        <div class="metric-tile">
          <div class="metric-label">Живых нод / тик петли</div>
          <div class="metric-value">${k8sState.nodes.filter((n) => n.alive).length} / 3 · #${k8sState.tick}</div>
          <div class="metric-hint">Observe → Diff → Act</div>
        </div>
      `;

      k8sNodesGrid.innerHTML = k8sState.nodes
        .map((n) => {
          const border = n.alive ? 'var(--border)' : 'var(--rose)';
          const bg = n.alive ? 'var(--bg)' : 'var(--rose-soft)';
          const podsHtml =
            n.pods.length === 0
              ? '<div style="font-size: 12px; color: var(--text-muted);">Нет подов</div>'
              : n.pods
                  .map((p) => {
                    const cls =
                      p.status === 'Running'
                        ? 'badge-emerald'
                        : p.status === 'CrashLoopBackOff'
                        ? 'badge-rose'
                        : 'badge-accent';
                    return `<span class="badge ${cls}" style="margin: 2px 4px 2px 0;">${p.ver} · ${p.status}</span>`;
                  })
                  .join('');
          return `
            <div style="padding: 12px; border-radius: var(--radius-md); border: 1px solid ${border}; background: ${bg};">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <strong class="mono" style="font-size: 12.5px;">${n.name}</strong>
                <span class="badge ${n.alive ? 'badge-cobalt' : 'badge-rose'}">${n.alive ? 'Ready' : 'NotReady'}</span>
              </div>
              <div>${podsHtml}</div>
            </div>
          `;
        })
        .join('');

      k8sLog.innerHTML = `<strong>Control Plane (тик #${k8sState.tick}):</strong> ${k8sState.lastMsg}`;
    }

    function stepK8s() {
      k8sState.tick++;
      const aliveNodes = k8sState.nodes.filter((n) => n.alive);
      if (aliveNodes.length === 0) {
        k8sState.lastMsg = 'Все ноды недоступны — kube-scheduler некуда разместить поды.';
        renderK8s();
        return;
      }

      // 1. Check if any ContainerCreating pods can transition
      let transitioned = false;
      k8sState.nodes.forEach((n) => {
        if (!n.alive) return;
        n.pods.forEach((p) => {
          if (p.status === 'ContainerCreating') {
            p.status = k8sState.badV2 && p.ver === 'v2' ? 'CrashLoopBackOff' : 'Running';
            transitioned = true;
          }
        });
      });
      if (transitioned) {
        if (k8sState.badV2) {
          k8sState.lastMsg = 'kubelet запустил новый Pod v2, но он упал по OOM/багу (CrashLoopBackOff) и не прошёл readinessProbe. Deployment ОСТАНОВИЛ раскатку: все старые Pod v1 продолжают принимать 100% трафика без простоя!';
        } else {
          k8sState.lastMsg = 'kubelet на нодах завершил запуск новых контейнеров и прошёл readinessProbe — поды перешли в Running и добавлены в Service endpoints.';
        }
        renderK8s();
        return;
      }

      // 2. Schedule pending pods
      if (k8sState.pendingPods.length > 0) {
        const pod = k8sState.pendingPods.shift();
        const target = aliveNodes.slice().sort((a, b) => a.pods.length - b.pods.length)[0];
        target.pods.push({ ver: pod.ver, status: 'ContainerCreating' });
        k8sState.lastMsg = `kube-scheduler выбрал наименее загруженную живую ноду ${target.name} и назначил туда Pod (${pod.ver}). Следующий тик — запуск в kubelet.`;
        renderK8s();
        return;
      }

      // 3. Bad deploy already paused?
      if (k8sState.badV2) {
        const hasCrash = aliveNodes.some((n) => n.pods.some((p) => p.status === 'CrashLoopBackOff'));
        if (!hasCrash) {
          k8sState.pendingPods.push({ ver: 'v2' });
          k8sState.lastMsg = 'Deployment Controller (RollingUpdate, maxSurge=1) создал 1 тестовый Pod v2 в очереди Pending, не трогая живые реплики v1.';
          renderK8s();
          return;
        }
        k8sState.lastMsg = 'Раскатка v2 заморожена на 1 упавшем Pod (CrashLoopBackOff). Трафик защищён: старые реплики v1 не удалены. Инженер может сделать <code>kubectl rollout undo</code>.';
        renderK8s();
        return;
      }

      // 4. Observe diff between desired and observed
      const currentCount = countHealthyOrStarting(k8sState.desiredVersion);
      if (currentCount < k8sState.desiredReplicas) {
        const missing = k8sState.desiredReplicas - currentCount;
        for (let i = 0; i < missing; i++) k8sState.pendingPods.push({ ver: k8sState.desiredVersion });
        k8sState.lastMsg = `ReplicaSet Controller сравнил факт (${currentCount}) с etcd (${k8sState.desiredReplicas}) и создал ${missing} недостающих Pod в статусе Pending. Нажмите тик ещё раз, чтобы kube-scheduler разложил их по нодам.`;
        renderK8s();
        return;
      }

      k8sState.lastMsg = 'Diff пуст (Observed == Desired). Контроллеры ничего не меняют и продолжают слушать события kube-apiserver.';
      renderK8s();
    }

    initK8sState();
    const k8sWidget = rootEl.querySelector('#k8sLoopWidget');
    if (k8sWidget) {
      k8sWidget.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const act = btn.dataset.action;
          if (act === 'reset') {
            initK8sState();
          } else if (act === 'killNode') {
            const w2 = k8sState.nodes[1];
            w2.alive = false;
            w2.pods = [];
            k8sState.lastMsg = 'Авария: нода worker-2 перестала слать heartbeat (NotReady) и потеряла свой Pod. Нажмите «Сделать 1 тик петли», чтобы увидеть реакцию контроллеров.';
          } else if (act === 'scale5') {
            k8sState.desiredReplicas = 5;
            k8sState.badV2 = false;
            k8sState.desiredVersion = 'v1';
            k8sState.pendingPods = [];
            k8sState.nodes.forEach((n) => {
              n.pods = n.pods.filter((p) => p.status !== 'CrashLoopBackOff' && p.ver === 'v1');
            });
            k8sState.lastMsg = 'Инженер выполнил <code>kubectl scale --replicas=5</code>. Значение в etcd обновлено до 5. Нажимайте тик петли для автодостройки.';
          } else if (act === 'badDeploy') {
            initK8sState();
            k8sState.desiredVersion = 'v2';
            k8sState.badV2 = true;
            k8sState.lastMsg = 'Инженер выкатил образ payments:v2 (со скрытым багом на старте). Нажимайте тик петли, чтобы увидеть, как RollingUpdate с readinessProbe защищает продакшен.';
          } else if (act === 'step') {
            stepK8s();
            return;
          }
          renderK8s();
        });
      });
      renderK8s();
    }

    /* 3. Quiz (answers distributed: [0, 2, 3, 1, 2, 0]) */
    const quizData = [
      {
        q: '1. Почему императивные скрипты деплоя поверх SSH плохо работают на кластере из десятков серверов?',
        options: [
          'При частичном сбое сети или сервера скрипт оставляет кластер в несогласованном полуобновлённом состоянии и не следит за живыми контейнерами после завершения работы',
          'Потому что протокол SSH нельзя запускать поверх Docker-контейнеров',
          'Потому что bash-скрипты не умеют передавать переменные окружения в Linux',
          'Потому что скрипты работают только с виртуальными машинами Windows'
        ],
        answer: 0,
        explanation: 'Императивный скрипт выполняет шаги один раз и завершается. Если машина сгорит через час, скрипт об этом не узнает — нужен постоянный контур обратной связи.'
      },
      {
        q: '2. Какую главную экономическую задачу решала внутренняя система Google Borg?',
        options: [
          'Полностью заменяла операционную систему Linux на серверах Google',
          'Увеличивала тактовую частоту процессоров Intel в дата-центрах',
          'Повышала утилизацию кластеров за счёт плотной совместной упаковки интерактивных сервисов и фоновых задач на одних и тех же машинах',
          'Хранила исходный код всех проектов Google вместо Git'
        ],
        answer: 2,
        explanation: 'В статье о Borg (2015) Google показал, что совместное размещение прод-сервисов и пакетных задач на одних узлах экономит десятки процентов парка машин.'
      },
      {
        q: '3. Как работает петля согласования (reconciliation loop) в контроллерах Kubernetes?',
        options: [
          'Раз в сутки перезагружает все серверы кластера для очистки памяти',
          'Хранит список подов в локальном текстовом файле на ноутбуке инженера',
          'Блокирует весь кластер на время каждого деплоя, пока все контейнеры не остановятся',
          'Непрерывно сравнивает желаемое состояние из etcd с фактическим состоянием кластера и пошагово устраняет расхождение'
        ],
        answer: 3,
        explanation: 'Модель термостата (Observe → Diff → Act) идемпотентна: даже если контроллер упадёт посередине операции, после перезапуска он снова сверится с etcd и доведёт систему до цели.'
      },
      {
        q: '4. Какую роль в архитектуре Kubernetes выполняет etcd?',
        options: [
          'Скачивает Docker-образы из реестра на рабочие узлы',
          'Служит отказоустойчивым распределённым хранилищем истины (на алгоритме Raft) для всей конфигурации и желаемого состояния кластера',
          'Выполняет балансировку HTTP-запросов между пользователями браузера',
          'Компилирует исходный код приложений перед сборкой контейнера'
        ],
        answer: 1,
        explanation: 'Все остальные компоненты control plane (apiserver, scheduler, controllers) не хранят собственное постоянное состояние — единственным источником правды выступает etcd.'
      },
      {
        q: '5. Что защищает пользователей от простоя, если инженер случайно выкатил сломанный образ v2 через Deployment RollingUpdate?',
        options: [
          'Kubernetes автоматически исправляет баг в исходном коде контейнера',
          'Алгоритм Raft откатывает коммит в Git-репозитории разработчика',
          'Новый Pod v2 не проходит readinessProbe, поэтому раскатка останавливается, а старые рабочие Pod v1 продолжают принимать трафик',
          'Сетевой драйвер блокирует все входящие запросы на время деплоя'
        ],
        answer: 2,
        explanation: 'Пока новый Pod не подтвердил готовность через readinessProbe, Kubernetes не переключает на него трафик и не гасит старые реплики.'
      },
      {
        q: '6. В каком случае внедрение собственного кластера Kubernetes чаще всего приносит больше вреда, чем пользы?',
        options: [
          'В небольшой команде с 2–4 простыми сервисами, где стоимость поддержки сети, YAML и обновлений кластера съедает время разработки продукта',
          'В компании со 120 микросервисами и 15 независимыми продуктовыми командами',
          'Когда нужна единая платформа самообслуживания и автоскейлинг для десятков приложений в нескольких облаках',
          'Когда компании требуется стандартный API для запуска пакетных и веб-нагрузок на общем парке машин'
        ],
        answer: 0,
        explanation: 'Kubernetes — мощная, но тяжёлая платформа. Для маленькой команды управляемый PaaS или простой Docker Compose на двух серверах часто оказываются быстрее и дешевле.'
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
