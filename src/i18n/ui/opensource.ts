/** The Open source page and the blueprint reader. */
export const openSource = {
  eyebrow: { en: 'Open source', bg: 'Отворен код' },
  title: { en: 'Open source', bg: 'Отворен код' },
  lede: {
    en: 'What I publish under open-source licenses, public engineering repositories with their actual license status, and the open-source projects my work depends on.',
    bg: 'Какво публикувам под лицензи за отворен код, публичните инженерни хранилища с реалния им лицензен статус и проектите с отворен код, на които разчита работата ми.',
  },
  guide: {
    title: { en: 'Engineering Blueprint V2', bg: 'Engineering Blueprint V2' },
    read: { en: 'Read the V2 guide', bg: 'Прочетете ръководството за V2' },
    tag: { en: 'Public v2.0.0 tag', bg: 'Публичен таг v2.0.0' },
    lede: {
      en: 'One project policy for different coding agents, with a way to retrieve project knowledge and choose tools for the task.',
      bg: 'Един набор от проектни правила за различни AI агенти, с насоки за намиране на знания и подбор на инструменти според задачата.',
    },
  },
  blueprint: {
    label: { en: '01 · Engineering framework', bg: '01 · Инженерна рамка' },
    title: {
      en: 'Engineering Blueprint V2',
      bg: 'Engineering Blueprint V2: инженерна рамка за AI разработка',
    },
    lede: {
      en: 'A provider-neutral engineering framework for coding agents. Start with one project policy, then add task profiles, scoped tooling and project knowledge. The V2 guide explains adoption, restoration and what the workstation measurements actually cover.',
      bg: 'Независима от доставчик инженерна рамка за работа с AI агенти. Започнете с общи проектни правила и добавете профили, подбрани инструменти и проектни знания. Ръководството за V2 обяснява интегрирането, възстановяването и обхвата на измерванията.',
    },
    read: { en: 'Read CLAUDE.md online', bg: 'Прочетете CLAUDE.md онлайн' },
    download: { en: 'Download CLAUDE.md', bg: 'Изтеглете CLAUDE.md' },
    copyLabel: { en: 'Copy CLAUDE.md as Markdown', bg: 'Копирайте CLAUDE.md като Markdown' },
    source: { en: 'Source on GitHub', bg: 'Изходен код в GitHub' },
    license: { en: 'MIT License', bg: 'Лиценз MIT' },
    facts: {
      format: { en: 'Format', bg: 'Формат' },
      formatValue: { en: 'Markdown & JSON', bg: 'Markdown и JSON' },
      license: { en: 'License', bg: 'Лиценз' },
      providers: { en: 'Agents', bg: 'Агенти' },
      providersValue: { en: 'Claude · Codex · Gemini', bg: 'Claude · Codex · Gemini' },
      sections: { en: 'CLAUDE.md sections', bg: 'Раздели в CLAUDE.md' },
      mirror: { en: 'Pinned revision', bg: 'Синхронизиран commit' },
      mirrorFiles: { en: 'files', bg: 'файла' },
    },
    architecture: {
      title: { en: 'Framework architecture', bg: 'Архитектура на рамката' },
      lede: {
        en: 'Plain files synchronized statically from the public repository at the pinned commit above. Adopt only the portable CLAUDE.md core, or layer optional profiles, pinned capability references and the knowledge module.',
        bg: 'Обикновени файлове, синхронизирани статично от публичното хранилище на посочения commit. Можете да използвате само преносимия CLAUDE.md или да добавите профили, заключени референции за инструменти и модула за знания.',
      },
      layers: [
        {
          code: '01',
          name: { en: 'Portable core & adapters', bg: 'Преносимо ядро и адаптери' },
          files: 'CLAUDE.md · AGENTS.example.md · GEMINI.example.md · SETUP.md',
          detail: {
            en: 'Shared engineering principles, evidence hierarchy, risk-scaled workflow, Git, testing and security rules with thin provider-neutral entrypoints and bilingual setup guides.',
            bg: 'Общи инженерни принципи, йерархия на доказателствата, процес според риска, Git, тестване и сигурност с тънки адаптери и двуезични ръководства за настройка.',
          },
        },
        {
          code: '02',
          name: {
            en: 'Profiles, lifecycle & coordination',
            bg: 'Профили, жизнен цикъл и координация',
          },
          files: 'PROFILES.md · WORKFLOWS.md',
          detail: {
            en: 'Optional guidance for architecture decisions, UI/UX and motion, security admission, new/adopt/resume/closeout flows, atomic task ownership and opt-in learning summaries.',
            bg: 'Допълнителни насоки за архитектура, UI/UX и движение, прием по сигурност, процеси за нов проект/внедряване/продължаване/приключване, атомарно заявяване на задачи и обучение.',
          },
        },
        {
          code: '03',
          name: {
            en: 'Optional capabilities & managers',
            bg: 'Допълнителни възможности и мениджъри',
          },
          files: 'CAPABILITIES.md · MANAGERS.md · MANIFEST.example.json',
          detail: {
            en: 'Curated starting points (Gitleaks, OSV-Scanner, Playwright, axe-core) and commit-pinned Vercel Skills (1.9.1, MIT) and Skillfish (1.0.39, AGPL-3.0) workflows separated from unpinned convenience commands.',
            bg: 'Подбрани отправни инструменти (Gitleaks, OSV-Scanner, Playwright, axe-core) и заключени по commit процеси за Vercel Skills (1.9.1, MIT) и Skillfish (1.0.39, AGPL-3.0), отделени от незаключените команди.',
          },
        },
        {
          code: '04',
          name: { en: 'Optional knowledge module', bg: 'Допълнителен модул за знания' },
          files: 'modules/knowledge-template/',
          detail: {
            en: 'An opt-in, local-first knowledge template: JSON schemas for decision and handoff records, example configuration, provider hook fragments and adoption guides. Code graphs come from Graphify, installed separately.',
            bg: 'Допълнителен шаблон за локална база от знания: JSON схеми за записи на решения и предавания, примерна конфигурация, фрагменти за куки на доставчиците и ръководства за възприемане. Графите на кода идват от Graphify, който се инсталира отделно.',
          },
        },
      ],
    },
    boundaries: {
      title: { en: 'Verified scope and limitations', bg: 'Проверен обхват и ограничения' },
      items: [
        {
          en: 'Guidance only: Markdown and example JSON files do not enforce host permissions, install CLIs or models, grant subscriptions, or run an automated multi-agent orchestrator.',
          bg: 'Само насоки: файловете Markdown и примерният JSON не налагат системни права, не инсталират инструменти или модели, не предоставят абонаменти и не са автоматичен оркестратор.',
        },
        {
          en: 'Native controls remain authoritative: sandboxes, tool allowlists, approvals and authentication stay in each provider CLI and operating system.',
          bg: 'Собствените механизми на доставчика остават водещи: изолацията, разрешените инструменти, одобренията и автентикацията се управляват от съответния CLI и ОС.',
        },
        {
          en: 'Public guidance only: personal workstation inventories, private recovery tooling and credentials are never included in the public repository or this website.',
          bg: 'Само публични насоки: лични инвентари на работни станции, частни инструменти за възстановяване и ключове не се включват в публичното хранилище или в този сайт.',
        },
      ],
    },
    quick: {
      title: { en: 'Quick start: single-file CLAUDE.md', bg: 'Бърз старт: единичен CLAUDE.md' },
      installUrl: 'https://code.claude.com/docs/en/setup',
      install: {
        before: { en: 'Install', bg: 'Инсталирайте' },
        link: { en: 'Claude Code', bg: 'Claude Code' },
        after: {
          en: '(or another coding agent that reads Markdown rules) and sign in. The blueprint is instructions only.',
          bg: '(или друг агент, който чете Markdown правила) и влезте в акаунта си. Рамката съдържа само инструкции.',
        },
      },
      run: {
        en: 'In the root of your project, download the file. The command leaves an existing CLAUDE.md untouched.',
        bg: 'В корена на проекта изтеглете файла. Командата не променя вече съществуващ CLAUDE.md.',
      },
      system: { en: 'Your system', bg: 'Вашата система' },
      copy: { en: 'Copy setup command', bg: 'Копирайте командата за настройка' },
      fill: {
        en: 'Fill in section 0 with your stack, branches and commands, and delete the sections you do not need.',
        bg: 'Попълнете раздел 0 със стека, клоновете и командите на проекта и изтрийте разделите, които не са ви нужни.',
      },
      check: {
        en: 'Start your agent in the project and verify the file loaded (for Claude Code, run /context and check Memory files).',
        bg: 'Стартирайте агента в проекта и проверете дали файлът е зареден (в Claude Code изпълнете /context и проверете Memory files).',
      },
      existing: {
        en: 'Already have a CLAUDE.md, or adopting across Claude Code, Codex and Gemini CLI? The setup guide covers side-by-side imports and updates.',
        bg: 'Вече имате CLAUDE.md или внедрявате рамката в Claude Code, Codex и Gemini CLI? Ръководството описва импортиране и обновяване.',
      },
      guide: { en: 'Read the setup guide', bg: 'Ръководство за настройка' },
      contribute: { en: 'Contribute on GitHub', bg: 'Предложете промяна в GitHub' },
    },
    advanced: {
      title: {
        en: 'Full adoption: profiles, adapters & pinned managers',
        bg: 'Пълно внедряване: профили, адаптери и заключени мениджъри',
      },
      lede: {
        en: 'Clone the full MIT repository when you want optional profiles, AGENTS/GEMINI example adapters, and the sanitized capability manifest alongside CLAUDE.md.',
        bg: 'Клонирайте цялото MIT хранилище, когато искате допълнителните профили, примерните адаптери AGENTS/GEMINI и примерния манифест за възможности заедно с CLAUDE.md.',
      },
      cloneLabel: { en: 'Clone full framework', bg: 'Клонирайте цялата рамка' },
      copyClone: { en: 'Copy clone command', bg: 'Копирайте командата за клониране' },
      managersLabel: {
        en: 'Pin your clone to this reviewed upstream commit',
        bg: 'Заключете клона към този проверен commit',
      },
      copyManagers: {
        en: 'Copy pinned checkout command',
        bg: 'Копирайте командата за заключения commit',
      },
      docsTitle: {
        en: 'Companion documents in the repository',
        bg: 'Съпътстващи документи в хранилището',
      },
    },
    licenseNote: {
      en: 'MIT License: use, copy, modify and redistribute it, commercially or not, as long as the copyright and license notice stay with it.',
      bg: 'Лиценз MIT: можете да го използвате, копирате, променяте и разпространявате, включително с търговска цел, стига бележката за авторското право и лиценза да остане с него.',
    },
    fullLicense: { en: 'Full license text', bg: 'Пълен текст на лиценза' },
  },
  repos: {
    label: { en: '02 · Public repositories', bg: '02 · Публични хранилища' },
    title: { en: 'Public repositories', bg: 'Публични хранилища' },
    lede: {
      en: 'Public repositories I own or contribute to, with the exact license GitHub reports. Public visibility alone is not an open-source license: repositories without a license are read-only engineering or research code.',
      bg: 'Публичните хранилища, които са мои или в които допринасям, с точния лиценз от GitHub. Самата публична видимост не означава лиценз за отворен код: хранилищата без лиценз са публичен инженерен или изследователски код само за четене.',
    },
    groups: {
      original: { en: 'Original projects', bg: 'Собствени проекти' },
      fork: { en: 'Forks', bg: 'Разклонения (forks)' },
      contribution: { en: 'Contributions', bg: 'Принос към чужди проекти' },
    },
    none: {
      en: 'Nothing to list yet.',
      bg: 'Засега няма какво да се покаже.',
    },
    noLicense: {
      en: 'No license: all rights reserved, read-only',
      bg: 'Без лиценз: всички права запазени, само за четене',
    },
    build: { en: 'Build instructions in the README', bg: 'Инструкции за компилиране в README' },
    forkOf: { en: 'Fork of', bg: 'Разклонение на' },
    updated: { en: 'Updated', bg: 'Обновено' },
  },
  credits: {
    label: { en: '03 · Built with', bg: '03 · Изградено с' },
    title: { en: 'Credits and licenses', bg: 'Благодарности и лицензи' },
    lede: {
      en: 'The open-source projects and third-party tools that matter most in my work, with their authors and licenses. “Used” means the code ships or runs in the project; “reference” means it informed the design and none of its code is included. Listing a project implies no endorsement or affiliation.',
      bg: 'Проектите с отворен код и външните инструменти, които имат най-голяма роля в работата ми, с авторите и лицензите им. „Използван“ означава, че кодът е част от проекта или работи в него; „ориентир“ – че е повлиял на дизайна, без да е включен негов код. Изброяването не означава одобрение или връзка с авторите.',
    },
    used: { en: 'Used', bg: 'Използван' },
    reference: { en: 'Reference', bg: 'Ориентир' },
    by: { en: 'by', bg: 'от' },
    caseStudy: { en: 'Case study', bg: 'Проект' },
    /** The block under a case study's stack. */
    builtWith: {
      en: 'Built with: credits and licenses',
      bg: 'Изградено с: благодарности и лицензи',
    },
    all: { en: 'All credits and licenses', bg: 'Всички благодарности и лицензи' },
    caption: { en: 'Credits for', bg: 'Благодарности за' },
    cols: {
      project: { en: 'Project', bg: 'Проект' },
      license: { en: 'License', bg: 'Лиценз' },
      use: { en: 'How it is used', bg: 'Как се използва' },
    },
  },
  contributing: {
    setup: {
      en: 'The tools and machines these rules are used with',
      bg: 'Инструментите и машините, с които се използват тези правила',
    },
    label: { en: '04 · Contributing', bg: '04 · Участие' },
    title: { en: 'How to take part', bg: 'Как да се включите' },
    points: [
      {
        en: 'Found a mistake or have a better rule for the blueprint? Open an issue or a pull request on its repository. Small, focused changes with a reason are the easiest to accept.',
        bg: 'Открихте грешка или имате по-добро правило за Engineering Blueprint? Отворете issue или pull request в хранилището му. Най-лесно се приемат малки, конкретни промени с обяснение.',
      },
      {
        en: 'For any other public repository, read its README and license first, then open an issue before a large change so we can agree on the approach.',
        bg: 'За всяко друго публично хранилище първо прочетете README и лиценза, а преди голяма промяна отворете issue, за да се разберем за подхода.',
      },
      {
        en: 'Spotted a credit that is missing or wrong on this page? Email me and I will correct it.',
        bg: 'Липсва ли благодарност или има грешка на тази страница? Пишете ми и ще я поправя.',
      },
    ],
  },
  reader: {
    eyebrow: { en: 'Engineering Blueprint', bg: 'Engineering Blueprint' },
    back: { en: 'Open source', bg: 'Отворен код' },
    englishOnly: {
      en: '',
      bg: 'Основният документ CLAUDE.md е на английски: така го четат AI агентите и така е най-полезен в хранилище.',
    },
    mirrorLabel: { en: 'Synchronized mirror', bg: 'Синхронизирано огледало' },
    companionLabel: { en: 'Companion framework files', bg: 'Съпътстващи файлове на рамката' },
    tocLabel: { en: 'Document sections', bg: 'Раздели в документа' },
  },
} as const satisfies Record<string, unknown>;
