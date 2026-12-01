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
    en: 'Status: in development. Verified on one workstation; other devices so far only as independent simulated clones.',
    bg: 'Статус: в разработка. Проверено на една работна станция; другите устройства засега само като независими симулирани копия.',
  },

  parts: {
    label: { en: '01 · How it works', bg: '01 · Как работи' },
    title: { en: 'Five parts of the system', bg: 'Петте части на системата' },
    items: [
      {
        code: '01',
        title: { en: 'Project registry', bg: 'Регистър на проектите' },
        body: {
          en: 'Only projects on an explicit allowlist are read, each with a root path that stays on its own machine. Instead of merging graphs, a compact curated index describes the projects side by side, and confidential client work never leaves its own repository.',
          bg: 'Системата чете само проекти от изричен списък, всеки с локален път, който остава на собствената си машина. Вместо графите да се сливат, кратък подбран индекс описва проектите един до друг, а поверителната клиентска работа не напуска своето хранилище.',
        },
      },
      {
        code: '02',
        title: {
          en: 'Decision history with supersession',
          bg: 'История на решенията със замяна',
        },
        body: {
          en: 'Decisions, handoffs, verified benchmarks and known problems are durable records with a stable id, UTC timestamps, provenance (commit, branch, agent) and a status: observed, inferred, proposed, verified or superseded. A correction never deletes: the old record is marked superseded and points to its replacement, so the history stays auditable. "Verified" needs a test, a benchmark or a review.',
          bg: 'Решенията, предаванията на задачи, проверените измервания и известните проблеми са трайни записи със стабилен идентификатор, време в UTC, произход (къмит, клон, агент) и статус: наблюдавано, изведено, предложено, проверено или заменено. Поправката никога не изтрива: старият запис се маркира като заменен и сочи към новия, така че историята остава проследима. „Проверено“ изисква тест, измерване или преглед.',
        },
      },
      {
        code: '03',
        title: {
          en: 'Code graph vs. documentation freshness',
          bg: 'Граф на кода и актуалност на документацията',
        },
        body: {
          en: 'The code graph comes from deterministic local parsing of source files, with no language model involved. It is a disposable cache kept outside the repository, one per project, branch and worktree, so one branch never answers for another; the source and its tests stay authoritative. Changed Markdown is tracked by checksum and marked stale, so an agent reads those documents directly instead of trusting an old summary.',
          bg: 'Графът на кода се получава чрез детерминистичен локален анализ на изходните файлове, без езиков модел. Той е временен кеш извън хранилището, отделен за всеки проект, клон и работно копие, така че един клон никога не отговаря вместо друг; изходният код и тестовете му остават авторитетни. Променената документация в Markdown се следи по контролна сума и се маркира като остаряла, за да я прочете агентът директно, вместо да разчита на старо резюме.',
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

  demo: {
    label: { en: '02 · Demo', bg: '02 · Демо' },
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
    label: { en: '03 · Template', bg: '03 · Шаблон' },
    title: { en: 'Reusable template', bg: 'Шаблон за многократна употреба' },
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
