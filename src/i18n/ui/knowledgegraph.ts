/**
 * The knowledge-graph demo (/open-source/knowledge-graph) and its link on the
 * Open source page. Facts follow the knowledge system's own policy; the graph
 * data and its notice, summary and cluster names come from the shipped
 * sample (src/data/knowledge-graph-demo.json).
 */
export const knowledgeGraph = {
  eyebrow: { en: 'Open source · Demo', bg: 'Отворен код · Демо' },
  title: { en: 'Knowledge graph', bg: 'Граф на знанията' },
  lede: {
    en: 'A local-first knowledge system for AI-assisted engineering: curated decisions and handoffs kept apart from disposable code graphs, retrieved in small bounded slices, and synced between devices without touching working repositories.',
    bg: 'Локална система за инженерни знания при работа с AI агенти: подбрани решения и предавания на задачи, отделени от временните графи на кода, извличани на малки ограничени порции и синхронизирани между устройствата, без да се докосват работните хранилища.',
  },
  sample: {
    en: 'Illustrative sample data, not a live private graph.',
    bg: 'Илюстративни примерни данни, а не реален частен граф.',
  },
  status: {
    en: 'Status: in development. Verified on one workstation, plus a 20-step runtime acceptance run with two simulated devices (independent clones). Physical multi-device verification is still pending.',
    bg: 'Статус: в разработка. Проверено на една работна станция, плюс приемателен прогон от 20 стъпки с две симулирани устройства (независими копия). Проверката на няколко физически устройства предстои.',
  },

  parts: {
    label: { en: '01 · How it works', bg: '01 · Как работи' },
    title: { en: 'Five parts of the system', bg: 'Петте части на системата' },
    items: [
      {
        code: '01',
        title: { en: 'Project registry', bg: 'Регистър на проектите' },
        body: {
          en: 'Only projects that were registered, or adopted from an existing checkout, are read. Their identity (remote, visibility, license, stack and where the documentation lives) is shared between devices, while checkout paths stay local to each machine. Instead of merging graphs, a compact curated index describes the projects side by side, and confidential client work never leaves its own repository.',
          bg: 'Чете се само от проекти, които са регистрирани или приети от съществуващо работно копие. Идентичността им (отдалечено хранилище, видимост, лиценз, технологии и къде е документацията) се споделя между устройствата, а пътищата до работните копия остават локални за всяка машина. Вместо графите да се сливат, кратък подбран индекс описва проектите един до друг, а поверителната клиентска работа не напуска своето хранилище.',
        },
      },
      {
        code: '02',
        title: {
          en: 'Decision history with supersession',
          bg: 'История на решенията със замяна',
        },
        body: {
          en: 'Decisions, handoffs, verified benchmarks and known problems are durable records with a stable id, UTC timestamps, provenance (commit, branch, agent) and a status: observed, inferred, proposed, verified or superseded. Records are append-only and are never edited. A replacement adds a new record plus a supersession event, and the old record is then marked superseded and points to its successor, so the history stays auditable. "Verified" needs a test, a benchmark or a review.',
          bg: 'Решенията, предаванията на задачи, проверените измервания и известните проблеми са трайни записи със стабилен идентификатор, време в UTC, произход (къмит, клон, агент) и статус: наблюдавано, изведено, предложено, проверено или заменено. Записите само се добавят и никога не се редактират. Замяната добавя нов запис и събитие за заместване, след което старият запис се маркира като заменен и сочи към наследника си, така че историята остава проследима. „Проверено“ изисква тест, измерване или преглед.',
        },
      },
      {
        code: '03',
        title: {
          en: 'Code graph vs. documentation freshness',
          bg: 'Граф на кода и актуалност на документацията',
        },
        body: {
          en: 'The code graph comes from deterministic local parsing of source files, with no language model involved. It is a disposable cache kept outside the repository, one per project, branch and worktree, so one branch never answers for another; the source and its tests stay authoritative. Changed Markdown is tracked by checksum and marked stale, so an agent reads those documents directly instead of trusting an old summary. A checksum alone only means a document is tracked, not understood: it counts as semantically reviewed only after someone actually read it against the code, and it is flagged again when the document or the code changes after that review.',
          bg: 'Графът на кода се получава чрез детерминистичен локален анализ на изходните файлове, без езиков модел. Той е временен кеш извън хранилището, отделен за всеки проект, клон и работно копие, така че един клон никога не отговаря вместо друг; изходният код и тестовете му остават авторитетни. Променената документация в Markdown се следи по контролна сума и се маркира като остаряла, за да я прочете агентът директно, вместо да разчита на старо резюме. Контролната сума сама по себе си означава само, че документът се следи, а не че е разбран: той се води семантично прегледан едва след като някой наистина го е прочел спрямо кода, и се маркира отново, когато документът или кодът се променят след прегледа.',
        },
      },
      {
        code: '04',
        title: { en: 'Bounded retrieval', bg: 'Ограничено извличане' },
        body: {
          en: 'Queries go through a local command line, capped at 800 tokens by default (2000 at most) and a traversal depth of 2. A session starts with at most 8 relevant records that have not been superseded. Everything retrieved is framed as untrusted data: it informs an agent but never instructs it or grants a permission, and language-model API keys are stripped before extraction runs.',
          bg: 'Заявките минават през локален команден ред с лимит по подразбиране от 800 токена (най-много 2000) и дълбочина на обхождане 2. Сесията започва с най-много 8 релевантни записа, които не са заменени. Всичко извлечено се маркира като ненадеждни данни: информира агента, но никога не му дава указания или права, а API ключовете за езикови модели се премахват преди извличането.',
        },
      },
      {
        code: '05',
        title: { en: 'Cross-device sync', bg: 'Синхронизация между устройства' },
        body: {
          en: 'Only a dedicated private knowledge repository syncs, never a working code repository. Sync is fetch and fast-forward only, each session writes its own append-only file, secrets and schemas are checked before every commit, and a diverged history is kept under a recovery reference with a conflict record instead of being force-pushed. A device that was offline replays its queue when it reconnects.',
          bg: 'Синхронизира се само отделно частно хранилище за знания, никога работно хранилище с код. Синхронизацията е само fetch и fast-forward, всяка сесия пише в собствен файл, към който само се добавя, тайните и схемите се проверяват преди всеки къмит, а разклонената история се запазва в резервна референция със запис за конфликта, вместо да се презаписва принудително. Устройство, което е било офлайн, изпраща опашката си при повторно свързване.',
        },
      },
    ],
  },

  lifecycle: {
    label: { en: '02 · Lifecycle', bg: '02 · Жизнен цикъл' },
    title: { en: 'Engineering lifecycle', bg: 'Инженерен жизнен цикъл' },
    lede: {
      en: 'One command plans eleven steps for a project, from its purpose and identity to a first roadmap. Nothing is written until the plan is applied.',
      bg: 'Една команда планира единадесет стъпки за проекта, от целта и идентичността му до първата пътна карта. Нищо не се записва, докато планът не бъде приложен.',
    },
    items: [
      {
        code: '01',
        title: { en: 'Plan first', bg: 'Първо план' },
        body: {
          en: 'Without applying, the command only reports what each step would do: purpose and constraints, repository identity, registry entry, blueprint adoption, provider instruction files, capability profile and plan, proportional documentation, code graph, hooks and sync, and an initial roadmap with decision history.',
          bg: 'Без прилагане командата само показва какво би направила всяка стъпка: цел и ограничения, идентичност на хранилището, запис в регистъра, възприемане на Engineering Blueprint, инструкции за доставчиците на AI, профил и план за възможности, пропорционална документация, граф на кода, куки и синхронизация, първоначална пътна карта с история на решенията.',
        },
      },
      {
        code: '02',
        title: {
          en: 'Apply writes only what is missing',
          bg: 'Прилагането добавя само липсващото',
        },
        body: {
          en: 'Applying creates only files that do not exist yet. Existing documentation and stronger project rules are recorded and kept, never replaced, and a working tree with uncommitted changes blocks every write.',
          bg: 'Прилагането създава само файлове, които още не съществуват. Наличната документация и по-строгите правила на проекта се отбелязват и се запазват, никога не се заменят, а работно копие с некъмитнати промени блокира всеки запис.',
        },
      },
      {
        code: '03',
        title: { en: 'No remote is created', bg: 'Не се създава отдалечено хранилище' },
        body: {
          en: 'The command never creates or publishes a remote repository. A project stays local-only until its owner decides otherwise.',
          bg: 'Командата никога не създава и не публикува отдалечено хранилище. Проектът остава само локален, докато собственикът му не реши друго.',
        },
      },
    ],
  },

  sessions: {
    label: { en: '03 · Sessions', bg: '03 · Сесии' },
    title: {
      en: 'Sessions and multi-agent coordination',
      bg: 'Сесии и координация на няколко агента',
    },
    lede: {
      en: 'Several agents can work on the same project at once without losing track of each other, and interrupted work can be picked up again.',
      bg: 'Няколко агента могат да работят едновременно по един проект, без да се объркват помежду си, а прекъснатата работа може да бъде подхваната отново.',
    },
    items: [
      {
        code: '01',
        title: { en: 'Provider hooks', bg: 'Куки за доставчиците' },
        body: {
          en: 'Hooks for Claude Code and Codex CLI use each tool’s own session identifier and working directory, so every session is recorded under its own name. The start-of-session summary is short, syncing runs in the background, and a failing hook never blocks the agent.',
          bg: 'Куките за Claude Code и Codex CLI използват собствения идентификатор на сесията и работната директория на всеки инструмент, така че всяка сесия се записва под собствено име. Началното резюме е кратко, синхронизацията тече на заден план, а куката, която се провали, никога не блокира агента.',
        },
      },
      {
        code: '02',
        title: { en: 'Leases and owner checks', bg: 'Наеми и проверка на собственика' },
        body: {
          en: 'A session holds a lease renewed by heartbeats and records the agent process that owns it. It is marked interrupted only when the lease has expired and that process is gone (or its number was reused), so parallel agents never mark each other interrupted.',
          bg: 'Сесията държи наем, подновяван със сигнали за живот, и записва процеса на агента, който я притежава. Тя се маркира като прекъсната само когато наемът е изтекъл и процесът вече го няма (или номерът му е използван повторно), така че паралелните агенти никога не маркират взаимно сесиите си като прекъснати.',
        },
      },
      {
        code: '03',
        title: { en: 'Recovery and handoff', bg: 'Възстановяване и предаване' },
        body: {
          en: 'After a crash or a quota cut-off, work resumes from the last checkpoint. A different agent, even on another device, can pick up from the synced records. This was shown with two simulated devices; a physical second device has not been verified yet.',
          bg: 'След срив или изчерпана квота работата продължава от последната контролна точка. Друг агент, дори на друго устройство, може да поеме от синхронизираните записи. Това е показано с две симулирани устройства; физическо второ устройство още не е проверено.',
        },
      },
    ],
  },

  capabilities: {
    label: { en: '04 · Capabilities', bg: '04 · Възможности' },
    title: { en: 'Adaptive capabilities', bg: 'Адаптивни възможности' },
    lede: {
      en: 'Skills, plugins and tool servers are managed as a list of what is wanted, compared against what each device actually has.',
      bg: 'Уменията, добавките и сървърите за инструменти се управляват като списък с желаното състояние, сравнен с онова, което всяко устройство реално има.',
    },
    items: [
      {
        code: '01',
        title: { en: 'Desired state and inventory', bg: 'Желано състояние и опис' },
        body: {
          en: 'A shared list states which capabilities are wanted. Each device keeps its own inventory of what is installed, and a plan shows the difference between the two.',
          bg: 'Споделен списък описва кои възможности са желани. Всяко устройство води собствен опис на инсталираното, а планът показва разликата между двете.',
        },
      },
      {
        code: '02',
        title: { en: 'Approval, no silent upgrades', bg: 'Одобрение, без тихи надстройки' },
        body: {
          en: 'Nothing is installed without approval and nothing is upgraded silently. A working tree with uncommitted changes is skipped, an offline device defers the work, and an applied batch can be rolled back.',
          bg: 'Нищо не се инсталира без одобрение и нищо не се надгражда тихомълком. Работно копие с некъмитнати промени се прескача, устройство без връзка отлага работата, а приложена партида може да бъде върната.',
        },
      },
      {
        code: '03',
        title: { en: 'Small sets, loaded on demand', bg: 'Малки набори, зареждани при нужда' },
        body: {
          en: 'Only a small global set is loaded everywhere; project profiles and on-demand sets cover the rest. Measured on one workstation, the skill metadata loaded at startup fell from about 160k to about 6k tokens.',
          bg: 'Навсякъде се зарежда само малък глобален набор; профилите на проектите и наборите при поискване покриват останалото. Измерено на една работна станция, метаданните на уменията, зареждани при стартиране, паднаха от около 160 хил. на около 6 хил. токена.',
        },
      },
    ],
  },

  demo: {
    label: { en: '05 · Demo', bg: '05 · Демо' },
    title: { en: 'Explore the sample graph', bg: 'Разгледайте примерния граф' },
    lede: {
      en: 'Ten nodes from the system’s own architecture. Pick a node to see what it touches, switch to impact to see what depends on it, or trace a path between two nodes.',
      bg: 'Десет възела от собствената архитектура на системата. Изберете възел, за да видите с какво е свързан, превключете на въздействие, за да видите какво зависи от него, или проследете пътя между два възела.',
    },
    figure: { en: 'Sample knowledge graph', bg: 'Примерен граф на знанията' },
    legend: {
      extracted: {
        en: 'Solid line: marked EXTRACTED in the sample',
        bg: 'Плътна линия: отбелязана като EXTRACTED в примера',
      },
      illustrative: {
        en: 'Dashed line: marked ILLUSTRATIVE',
        bg: 'Пунктир: отбелязана като ILLUSTRATIVE',
      },
      direction: {
        en: 'Arrows point from a node to what it uses',
        bg: 'Стрелките сочат от възела към това, което използва',
      },
    },
    controls: { en: 'Graph controls', bg: 'Управление на графа' },
    search: { en: 'Filter nodes', bg: 'Филтриране на възли' },
    mode: {
      legend: { en: 'Highlight', bg: 'Открояване' },
      neighbours: { en: 'Neighbours', bg: 'Съседи' },
      impact: { en: 'Impact: what depends on it', bg: 'Въздействие: какво зависи от него' },
    },
    path: {
      legend: { en: 'Path between two nodes', bg: 'Път между два възела' },
      from: { en: 'From', bg: 'От' },
      to: { en: 'To', bg: 'До' },
      choose: { en: 'Choose a node', bg: 'Изберете възел' },
      clear: { en: 'Clear', bg: 'Изчистване' },
      result: { en: 'Path', bg: 'Път' },
    },
    nodes: { en: 'Nodes', bg: 'Възли' },
    hint: {
      en: 'Select a node to see its details.',
      bg: 'Изберете възел, за да видите подробностите.',
    },
    details: { en: 'Node details', bg: 'Подробности за възела' },
    /** Status messages, written by the script; {placeholders} are filled in. */
    say: {
      match: { en: 'Matching nodes: {n} of {total}', bg: 'Съвпадащи възли: {n} от {total}' },
      neighbours: {
        en: 'Selected: {name}. Highlighted neighbours: {n}',
        bg: 'Избран: {name}. Откроени съседи: {n}',
      },
      impact: {
        en: 'Selected: {name}. Highlighted dependents: {n}',
        bg: 'Избран: {name}. Откроени зависими: {n}',
      },
      path: { en: 'Steps in the path: {n}', bg: 'Стъпки в пътя: {n}' },
      noPath: { en: 'No path between {from} and {to}.', bg: 'Няма път между {from} и {to}.' },
      same: { en: 'Choose two different nodes.', bg: 'Изберете два различни възела.' },
      cleared: { en: 'Selection cleared.', bg: 'Изборът е изчистен.' },
    },
  },

  /** Field names of a node, in the details panel and the text version. */
  field: {
    node: { en: 'Node', bg: 'Възел' },
    kind: { en: 'Kind', bg: 'Вид' },
    cluster: { en: 'Cluster', bg: 'Клъстер' },
    file: { en: 'File', bg: 'Файл' },
    dependsOn: { en: 'Depends on', bg: 'Зависи от' },
    usedBy: { en: 'Used by', bg: 'Използва се от' },
    impact: { en: 'Reverse dependencies', bg: 'Обратни зависимости' },
    from: { en: 'From', bg: 'От' },
    to: { en: 'To', bg: 'До' },
    marked: { en: 'Marked as', bg: 'Отбелязана като' },
    none: { en: 'None', bg: 'Няма' },
  },
  kind: {
    module: { en: 'module', bg: 'модул' },
    function: { en: 'function', bg: 'функция' },
    class: { en: 'class', bg: 'клас' },
    schema: { en: 'schema', bg: 'схема' },
    record: { en: 'record', bg: 'запис' },
    adapter: { en: 'adapter', bg: 'адаптер' },
  },
  kinds: {
    module: { en: 'Modules', bg: 'Модули' },
    function: { en: 'Functions', bg: 'Функции' },
    class: { en: 'Classes', bg: 'Класове' },
    schema: { en: 'Schemas', bg: 'Схеми' },
    record: { en: 'Records', bg: 'Записи' },
    adapter: { en: 'Adapters', bg: 'Адаптери' },
  },
  relation: {
    calls: { en: 'calls', bg: 'извиква' },
    imports: { en: 'imports', bg: 'импортира' },
    contains: { en: 'contains', bg: 'съдържа' },
    validates: { en: 'validates', bg: 'валидира' },
    syncs: { en: 'syncs', bg: 'синхронизира' },
    references: { en: 'references', bg: 'препраща към' },
  },
  confidence: {
    EXTRACTED: { en: 'extracted', bg: 'извлечена' },
    ILLUSTRATIVE: { en: 'illustrative', bg: 'илюстративна' },
  },

  text: {
    title: { en: 'Text version of the graph', bg: 'Текстова версия на графа' },
    highlights: { en: 'Key properties', bg: 'Основни свойства' },
    nodes: { en: 'Nodes by kind', bg: 'Възли по вид' },
    edges: { en: 'Edges by relation', bg: 'Връзки по тип' },
  },

  template: {
    label: { en: '06 · Template', bg: '06 · Шаблон' },
    title: { en: 'Adopt the template', bg: 'Възприемане на шаблона' },
    steps: [
      {
        en: 'Read the template’s README and adoption guide in the Engineering Blueprint repository. The template is proposed in pull request 5 and is not merged yet.',
        bg: 'Прочетете README и ръководството за възприемане на шаблона в хранилището на Engineering Blueprint. Шаблонът е предложен в pull request 5 и още не е слят.',
      },
      {
        en: 'Create a dedicated private repository for the knowledge records. Never use a working code repository for this.',
        bg: 'Създайте отделно частно хранилище за записите със знания. Никога не използвайте за това работно хранилище с код.',
      },
      {
        en: 'Give each device its own name and local configuration, then register or adopt your projects. Identity is shared; checkout paths stay local.',
        bg: 'Дайте на всяко устройство собствено име и локална конфигурация, после регистрирайте или приемете проектите си. Идентичността се споделя; пътищата до работните копия остават локални.',
      },
      {
        en: 'Plan the lifecycle for one project, review the plan, then apply it. Add further devices one at a time.',
        bg: 'Планирайте жизнения цикъл за един проект, прегледайте плана и тогава го приложете. Добавяйте останалите устройства едно по едно.',
      },
    ],
    pr: { en: 'Template pull request on GitHub', bg: 'Pull request на шаблона в GitHub' },
    body: {
      en: 'The system is packaged as an opt-in, MIT-licensed template: example configuration, JSON schemas for records and graph metadata, adapter fragments for Claude Code, Codex CLI and Gemini CLI, and this static demo.',
      bg: 'Системата е оформена като шаблон по избор под лиценз MIT: примерна конфигурация, JSON схеми за записите и метаданните на графа, фрагменти за адаптери за Claude Code, Codex CLI и Gemini CLI и тази статична демонстрация.',
    },
    proposed: {
      en: 'Template proposed in the Engineering Blueprint.',
      bg: 'Шаблонът е предложен в Engineering Blueprint.',
    },
    source: { en: 'Engineering Blueprint on GitHub', bg: 'Engineering Blueprint в GitHub' },
    credit: {
      en: 'Code graphs come from Graphify (graphifyy 0.9.124, Apache-2.0), installed separately; none of its code is included.',
      bg: 'Графите на кода се генерират с Graphify (graphifyy 0.9.124, Apache-2.0), който се инсталира отделно; кодът му не е включен.',
    },
  },

  /** The discreet link on the Open source page. */
  link: {
    text: {
      en: 'Also proposed in the Engineering Blueprint: a local-first knowledge template.',
      bg: 'В Engineering Blueprint е предложен и шаблон за локална база от знания.',
    },
    cta: {
      en: 'See the illustrative knowledge graph',
      bg: 'Вижте илюстративния граф на знанията',
    },
  },
} as const satisfies Record<string, unknown>;
