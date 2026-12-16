/** The Blueprint pages under /open-source. Long content is in src/data/blueprint.ts. */
export const blueprint = {
  eyebrow: { en: 'Engineering Blueprint', bg: 'Engineering Blueprint' },
  nav: {
    label: { en: 'Blueprint documentation', bg: 'Документация на Blueprint' },
    trail: { en: 'You are here', bg: 'Вие сте тук' },
    home: { en: 'Open source', bg: 'Отворен код' },
    overview: { en: 'Overview', bg: 'Преглед' },
    releases: { en: 'Releases', bg: 'Издания' },
  },
  next: { en: 'Next', bg: 'Следва' },
  access: {
    public: { en: 'Public', bg: 'Публично' },
    private: { en: 'Private', bg: 'Частно' },
    provider: { en: 'Provider', bg: 'Доставчик' },
    yours: { en: 'Yours', bg: 'Ваше' },
  },

  overview: {
    cta: { en: 'Set it up with one prompt', bg: 'Настройте го с един промпт' },
    why: { en: 'What it solves', bg: 'Какво решава' },
    access: { en: 'What you can use today', bg: 'Какво може да се ползва днес' },
    accessLede: {
      en: 'The public part is complete without the private one. Nothing here asks you for access to my repositories.',
      bg: 'Публичната част е завършена и без частната. Нищо тук не изисква достъп до моите хранилища.',
    },
    guide: { en: 'Documentation', bg: 'Документация' },
    releases: { en: 'Releases', bg: 'Издания' },
    releasesLede: {
      en: 'Releases are Git tags in the public repository. This site mirrors one exact commit, which can be newer than the last tag.',
      bg: 'Изданията са Git етикети в публичното хранилище. Сайтът показва един точен къмит, който може да е по-нов от последния етикет.',
    },
    mirrored: { en: 'Commit shown on this site', bg: 'Къмит, показан в сайта' },
    tagged: { en: 'Latest tagged release', bg: 'Последно издание с етикет' },
    changelog: { en: 'Full changelog', bg: 'Пълна история на промените' },
    openTag: { en: 'Open this release', bg: 'Отворете това издание' },
    runtime: {
      en: 'Why there is no public runtime yet: the knowledge tool assumes my machines, my registry and a private repository. Removing those assumptions is a separate project with its own security review, so I publish the formats and the method first.',
      bg: 'Защо още няма публична версия на самия инструмент: той разчита на моите машини, моя регистър и частно хранилище. Премахването на тези зависимости е отделен проект със собствен преглед на сигурността, затова първо публикувам форматите и метода.',
    },
  },

  setup: {
    title: { en: 'Set up the Blueprint', bg: 'Настройте Blueprint' },
    lede: {
      en: 'Answer five questions. You get one prompt for your agent, or the commands to do it yourself. Nothing is installed from this page.',
      bg: 'Отговорете на пет въпроса. Получавате един промпт за вашия агент или командите, за да го направите сами. От тази страница не се инсталира нищо.',
    },
    form: {
      label: { en: '01 · Your setup', bg: '01 · Вашата настройка' },
      title: { en: 'Choose what fits', bg: 'Изберете подходящото' },
      agent: { en: 'Agent', bg: 'Агент' },
      os: { en: 'System', bg: 'Система' },
      scope: { en: 'Where it applies', bg: 'Къде важи' },
      level: { en: 'How much to adopt', bg: 'Колко да приложите' },
      profiles: { en: 'Kind of project', bg: 'Вид проект' },
      lang: { en: 'Language of the prompt', bg: 'Език на промпта' },
      personalNote: {
        en: 'A personal default covers every project, so it uses the Core level and the General profile. Add the rest inside a project.',
        bg: 'Личната настройка важи за всички проекти, затова използва основното ниво и общия профил. Останалото се добавя в самия проект.',
      },
      noScript: {
        en: 'The choices need JavaScript. Without it, this page shows the setup for Claude Code in a new project on macOS. The full guide covers the rest.',
        bg: 'Изборът изисква JavaScript. Без него страницата показва настройката за Claude Code в нов проект под macOS. Останалото е в пълното ръководство.',
      },
    },
    prompt: {
      label: { en: '02 · With your agent', bg: '02 · С вашия агент' },
      title: { en: 'Paste one prompt', bg: 'Поставете един промпт' },
      lede: {
        en: 'Start your agent in the project and paste this. It looks first, proposes a plan and waits for your approval.',
        bg: 'Стартирайте агента в проекта и поставете това. Той първо оглежда, предлага план и чака одобрението ви.',
      },
      copy: { en: 'Copy prompt', bg: 'Копирайте промпта' },
      download: { en: 'Download as Markdown', bg: 'Изтеглете като Markdown' },
      region: { en: 'Setup prompt', bg: 'Промпт за настройка' },
      updated: { en: 'Prompt and commands updated', bg: 'Промптът и командите са обновени' },
    },
    manual: {
      label: { en: '03 · By hand', bg: '03 · Ръчно' },
      title: { en: 'Or run it yourself', bg: 'Или го направете сами' },
      lede: {
        en: 'The same setup as commands. They never replace a file that is already there.',
        bg: 'Същата настройка като команди. Те никога не заменят файл, който вече съществува.',
      },
      copyAll: { en: 'Copy commands', bg: 'Копирайте командите' },
      copyStep: { en: 'Copy this step', bg: 'Копирайте тази стъпка' },
      step: { en: 'Step', bg: 'Стъпка' },
    },
    before: {
      label: { en: '04 · Before you start', bg: '04 · Преди да започнете' },
      title: { en: 'Install and sign in', bg: 'Инсталиране и вход' },
      lede: {
        en: 'You need Git and one agent. Install it from its maker, and sign in inside the agent itself.',
        bg: 'Трябват ви Git и един агент. Инсталирайте го от производителя му и влезте в акаунта си в самия агент.',
      },
      guide: { en: 'Official guide', bg: 'Официално ръководство' },
      items: {
        claude: {
          en: 'Needs a paid plan, a Console account or a supported cloud provider. Check with claude --version.',
          bg: 'Изисква платен план, акаунт в Console или поддържан облачен доставчик. Проверка: claude --version.',
        },
        codex: {
          en: 'Runs natively on Windows too. Check with codex --version.',
          bg: 'Работи и директно под Windows. Проверка: codex --version.',
        },
        antigravity: {
          en: 'Sign in with agy login. Check with agy --version. It replaced the older Gemini CLI, which has its own settings.',
          bg: 'Вход с agy login. Проверка: agy --version. Заменя по-стария Gemini CLI, който има собствени настройки.',
        },
      },
    },
    trouble: {
      label: { en: '05 · If something is wrong', bg: '05 · Ако нещо не е наред' },
      title: { en: 'Troubleshooting', bg: 'Отстраняване на проблеми' },
      items: [
        {
          q: { en: 'The agent ignores the rules', bg: 'Агентът не спазва правилата' },
          a: {
            en: 'Run the check for your agent again. If the file is missing, look at its name and case, and start the agent inside the project folder.',
            bg: 'Повторете проверката за вашия агент. Ако файлът липсва, проверете името и главните букви и стартирайте агента в папката на проекта.',
          },
        },
        {
          q: { en: 'The @ line does nothing', bg: 'Редът с @ не действа' },
          a: {
            en: 'Only Claude Code supports it. Keep it out of code blocks, and approve the import when asked. The path is relative to the file that holds the line.',
            bg: 'Поддържа го само Claude Code. Не го слагайте в блок с код и разрешете включването, когато бъдете попитани. Пътят е относителен спрямо файла, в който е редът.',
          },
        },
        {
          q: { en: 'Codex loads only part of the text', bg: 'Codex зарежда само част от текста' },
          a: {
            en: 'All AGENTS.md files share one size limit, 32 KiB by default. Shorten them first. Also look for an AGENTS.override.md, which wins.',
            bg: 'Всички файлове AGENTS.md споделят едно ограничение, по подразбиране 32 KiB. Първо ги съкратете. Потърсете и AGENTS.override.md, защото той има предимство.',
          },
        },
        {
          q: {
            en: 'Antigravity skips a file in .agents/rules',
            bg: 'Antigravity пропуска файл в .agents/rules',
          },
          a: {
            en: 'The file needs a trigger in its header, for example always_on. Without one it is dropped with no message.',
            bg: 'Във файла трябва да има trigger в началото, например always_on. Без него файлът се пропуска без съобщение.',
          },
        },
        {
          q: { en: 'Two rules disagree', bg: 'Две правила си противоречат' },
          a: {
            en: 'Delete one. An agent may follow either of them.',
            bg: 'Изтрийте едното. Агентът може да следва което и да е от тях.',
          },
        },
      ],
      guide: { en: 'Full setup guide', bg: 'Пълно ръководство за настройка' },
      source: { en: 'This revision on GitHub', bg: 'Тази ревизия в GitHub' },
      update: {
        en: 'To update, read the changelog, check out the newer tag and compare it with your copy. Take only the changes you want.',
        bg: 'За обновяване прочетете историята на промените, преминете на новия етикет и го сравнете с вашето копие. Вземете само промените, които искате.',
      },
      tested: {
        en: 'Tested on 16 December 2026: the commands for every choice ran in empty folders, with Bash and with Windows PowerShell 5.1. Codex and Antigravity loaded the rules from a sample project. Claude Code was not repeated that day, and macOS and Linux were not tried on real machines.',
        bg: 'Проверено на 16 декември 2026 г.: командите за всеки избор са изпълнени в празни папки с Bash и с Windows PowerShell 5.1. Codex и Antigravity заредиха правилата от примерен проект. Проверката с Claude Code не е повторена в този ден, а macOS и Linux не са пробвани на реални машини.',
      },
    },
  },

  architecture: {
    title: { en: 'How it fits together', bg: 'Как се свързват частите' },
    lede: {
      en: 'One set of rules, three agents, and a person who decides. Follow the lines, or open a part to see what it does.',
      bg: 'Един набор от правила, три агента и човек, който решава. Проследете връзките или отворете част, за да видите какво прави.',
    },
    legend: {
      public: { en: 'Public', bg: 'Публично' },
      private: { en: 'Private, described only', bg: 'Частно, само описано' },
      toPublic: { en: ': see the parts', bg: ': вижте частите' },
      toPrivate: { en: ': see the private parts', bg: ': вижте частните части' },
      privateNode: { en: ' (private, not published)', bg: ' (частно, непубликувано)' },
    },
    parts: {
      label: { en: '01 · Parts', bg: '01 · Части' },
      title: { en: 'What each part does', bg: 'Какво прави всяка част' },
      public: { en: 'Public, or already yours', bg: 'Публично или вече ваше' },
      private: { en: 'Private, in my environment', bg: 'Частно, в моята среда' },
    },
    who: {
      label: { en: '02 · Authority', bg: '02 · Правомощия' },
      title: { en: 'Who may decide what', bg: 'Кой какво може да решава' },
      rows: [
        {
          who: { en: 'You', bg: 'Вие' },
          may: {
            en: 'Approve a plan, an installation, a merge, a release and any spending.',
            bg: 'Одобрявате план, инсталиране, сливане, издание и всеки разход.',
          },
        },
        {
          who: { en: 'The project', bg: 'Проектът' },
          may: {
            en: 'Sets stricter rules than the shared ones. Its source and tests settle a dispute about facts.',
            bg: 'Задава по-строги правила от общите. Кодът и тестовете му решават споровете за факти.',
          },
        },
        {
          who: { en: 'An agent', bg: 'Агентът' },
          may: {
            en: 'Proposes, changes files inside its task, runs checks and reports.',
            bg: 'Предлага, променя файлове в рамките на задачата си, изпълнява проверки и се отчита.',
          },
        },
        {
          who: {
            en: 'A message, a web page, a retrieved note',
            bg: 'Съобщение, уеб страница, извлечена бележка',
          },
          may: {
            en: 'Informs. It never gives permission and never widens a task.',
            bg: 'Информира. Никога не дава разрешение и не разширява задача.',
          },
        },
      ],
    },
  },

  capabilities: {
    title: { en: 'Capability catalogue', bg: 'Каталог' },
    lede: {
      en: 'Every tool I reviewed for AI-assisted work: what it does, its license, whether I use it, and what to know first. It is a list to choose from, not a list to install.',
      bg: 'Всеки инструмент, който съм прегледал за работа с AI: какво прави, какъв е лицензът му, дали го използвам и какво да знаете предварително. Това е списък за избор, а не за инсталиране.',
    },
    count: { en: '{n} of {all} shown', bg: 'Показани {n} от {all}' },
    empty: {
      en: 'Nothing matches. Clear a filter or try a shorter word.',
      bg: 'Няма съвпадения. Махнете филтър или опитайте с по-кратка дума.',
    },
    filters: { en: 'Filter the catalogue', bg: 'Филтриране на каталога' },
    search: { en: 'Search', bg: 'Търсене' },
    category: { en: 'Category', bg: 'Категория' },
    provider: { en: 'Agent', bg: 'Агент' },
    status: { en: 'Status', bg: 'Статус' },
    access: { en: 'Availability', bg: 'Достъпност' },
    profile: { en: 'Kind of project', bg: 'Вид проект' },
    all: { en: 'All', bg: 'Всички' },
    reset: { en: 'Clear', bg: 'Изчистване' },
    legendTitle: { en: 'What the status words mean', bg: 'Какво означават статусите' },
    marks: {
      en: 'The letters beside each name are my own marks, not logos. Product names belong to their owners, and a listing implies no endorsement.',
      bg: 'Буквите до имената са мои означения, а не лога. Имената на продуктите принадлежат на собствениците им, а присъствието в списъка не означава одобрение.',
    },
    data: { en: 'Catalogue data (JSON)', bg: 'Данни на каталога (JSON)' },
    reviewed: { en: 'Reviewed', bg: 'Прегледано' },
    fields: {
      status: { en: 'Status', bg: 'Статус' },
      license: { en: 'License', bg: 'Лиценз' },
      maintainer: { en: 'Maintainer', bg: 'Поддържа се от' },
      version: { en: 'Reviewed version', bg: 'Прегледана версия' },
      versionNone: { en: 'Not pinned here', bg: 'Не е посочена' },
      providers: { en: 'Agents', bg: 'Агенти' },
      providersNone: { en: 'Not tied to an agent', bg: 'Не зависи от агент' },
      os: { en: 'Systems', bg: 'Системи' },
      profiles: { en: 'Useful for', bg: 'Полезно за' },
      profilesAll: { en: 'Any project', bg: 'Всеки проект' },
      cost: { en: 'Cost', bg: 'Цена' },
      runs: { en: 'Runs', bg: 'Работи' },
      activation: { en: 'Loaded', bg: 'Зарежда се' },
      install: { en: 'Where to get it', bg: 'Откъде се взема' },
      limits: { en: 'Know first', bg: 'Преди употреба' },
      example: { en: 'Example request', bg: 'Примерна заявка' },
      upstream: { en: 'Official source', bg: 'Официален източник' },
    },
    categories: {
      providers: { en: 'AI providers', bg: 'AI доставчици' },
      knowledge: { en: 'Knowledge and context', bg: 'Знания и контекст' },
      coordination: { en: 'Agent coordination', bg: 'Координация на агенти' },
      efficiency: { en: 'Efficiency', bg: 'Ефективност' },
      decisions: { en: 'Interactive decisions', bg: 'Интерактивни решения' },
      managers: { en: 'Skill management', bg: 'Управление на умения' },
      web: { en: 'Web design', bg: 'Уеб дизайн' },
      browser: { en: 'Browser checks', bg: 'Проверки в браузър' },
      '3d': { en: '3D creation', bg: '3D създаване' },
      game: { en: 'Game development', bg: 'Разработка на игри' },
      audio: { en: 'Audio and video', bg: 'Звук и видео' },
      visualization: { en: 'Technical diagrams', bg: 'Технически диаграми' },
      compute: { en: 'Local and remote compute', bg: 'Локални и отдалечени изчисления' },
      security: { en: 'Security and delivery', bg: 'Сигурност и внедряване' },
    },
    statuses: {
      production: {
        name: { en: 'Used in production', bg: 'В реална употреба' },
        about: { en: 'Part of something live.', bg: 'Част от нещо, което работи на живо.' },
      },
      development: {
        name: { en: 'Used during development', bg: 'Използва се при разработка' },
        about: {
          en: 'I work with it, and it ships in nothing.',
          bg: 'Работя с него, но не е част от готов продукт.',
        },
      },
      installed: {
        name: { en: 'Installed and qualified', bg: 'Инсталирано и проверено' },
        about: {
          en: 'It passed my checks. I do not rely on it daily yet.',
          bg: 'Премина проверките ми, но още не го ползвам ежедневно.',
        },
      },
      'on-demand': {
        name: { en: 'Available on demand', bg: 'Достъпно при нужда' },
        about: {
          en: 'Ready, but started only for a task that needs it.',
          bg: 'Готово е, но се стартира само за задача, която го изисква.',
        },
      },
      admitted: {
        name: { en: 'Admitted, not installed', bg: 'Одобрено, но неинсталирано' },
        about: {
          en: 'Reviewed and allowed. No project needs it yet.',
          bg: 'Прегледано и позволено. Още никой проект няма нужда от него.',
        },
      },
      candidate: {
        name: { en: 'Candidate', bg: 'Кандидат' },
        about: { en: 'Looks useful. Not approved.', bg: 'Изглежда полезно. Не е одобрено.' },
      },
      reference: {
        name: { en: 'Reference only', bg: 'Само за справка' },
        about: {
          en: 'I read it for ideas. None of it runs.',
          bg: 'Чета го за идеи. Нищо от него не се изпълнява.',
        },
      },
      rejected: {
        name: { en: 'Rejected or redundant', bg: 'Отхвърлено или излишно' },
        about: { en: 'I decided against it, and say why.', bg: 'Отказах се и посочвам защо.' },
      },
      awaiting: {
        name: { en: 'Awaiting verification', bg: 'Очаква проверка' },
        about: { en: 'Not proven on my side yet.', bg: 'Още не е доказано при мен.' },
      },
    },
    access3: {
      public: { en: 'Public', bg: 'Публично' },
      private: { en: 'Private, described only', bg: 'Частно, само описано' },
      open: { en: 'Not settled yet', bg: 'Още не е решено' },
    },
    licenseClass: {
      oss: { en: 'open source', bg: 'отворен код' },
      'source-available': { en: 'source available', bg: 'достъпен код с ограничения' },
      'proprietary-free': { en: 'proprietary, free', bg: 'собственически, безплатен' },
      commercial: { en: 'commercial', bg: 'търговски' },
      service: { en: 'service terms', bg: 'условия на услуга' },
      standard: { en: 'open standard', bg: 'отворен стандарт' },
      mixed: { en: 'varies', bg: 'различен' },
      unlicensed: { en: 'no license', bg: 'без лиценз' },
      private: { en: 'not published', bg: 'непубликувано' },
      practice: { en: 'a practice, not software', bg: 'практика, а не софтуер' },
    },
    cost: {
      free: { en: 'Free', bg: 'Безплатно' },
      'free-tier': { en: 'Free tier, paid above it', bg: 'Безплатно до лимит, после платено' },
      subscription: { en: 'Needs a paid plan or account', bg: 'Изисква платен план или акаунт' },
      usage: { en: 'Paid by usage', bg: 'Плаща се според използването' },
    },
    runs: {
      local: { en: 'On your machine', bg: 'На вашата машина' },
      remote: { en: 'On a remote service', bg: 'В отдалечена услуга' },
      both: { en: 'On your machine, with a remote service', bg: 'На вашата машина и в услуга' },
    },
    activation: {
      always: { en: 'In every session', bg: 'Във всяка сесия' },
      'on-demand': { en: 'When a task asks for it', bg: 'Когато задачата го изисква' },
      web: { en: 'For web work', bg: 'При уеб задачи' },
      '3d': { en: 'For 3D work', bg: 'При 3D задачи' },
      game: { en: 'For game work', bg: 'При работа по игри' },
      ci: { en: 'In automated checks', bg: 'В автоматичните проверки' },
      approval: { en: 'After approval each time', bg: 'След одобрение всеки път' },
      none: { en: 'Never, it is not in use', bg: 'Никога, не се използва' },
    },
    install: {
      upstream: { en: 'From its own maintainer', bg: 'От собствения му създател' },
      blueprint: {
        en: 'In the public Blueprint repository',
        bg: 'В публичното хранилище на Blueprint',
      },
      builtin: { en: 'Built into the product', bg: 'Вградено в продукта' },
      private: { en: 'Not available', bg: 'Не е достъпно' },
      none: { en: 'Nothing to install', bg: 'Няма какво да се инсталира' },
    },
    providers: {
      claude: { en: 'Claude Code', bg: 'Claude Code' },
      codex: { en: 'Codex', bg: 'Codex' },
      antigravity: { en: 'Antigravity', bg: 'Antigravity' },
      gemini: { en: 'Gemini CLI', bg: 'Gemini CLI' },
    },
    os: {
      windows: { en: 'Windows', bg: 'Windows' },
      macos: { en: 'macOS', bg: 'macOS' },
      linux: { en: 'Linux', bg: 'Linux' },
    },
  },

  workflows: {
    title: { en: 'How I use it', bg: 'Как го използвам' },
    lede: {
      en: 'The same path for every project, and as little of it as the risk allows. Agents do the work. I make the decisions.',
      bg: 'Един и същ път за всеки проект и само толкова от него, колкото изисква рискът. Агентите вършат работата. Решенията са мои.',
    },
    path: {
      label: { en: '01 · The path', bg: '01 · Пътят' },
      title: { en: 'Fifteen stages, scaled to the risk', bg: 'Петнадесет етапа според риска' },
      risk: { en: 'How risky is the change?', bg: 'Колко рискована е промяната?' },
      low: { en: 'Low', bg: 'Нисък' },
      medium: { en: 'Medium', bg: 'Среден' },
      high: { en: 'High', bg: 'Висок' },
      lowHint: {
        en: 'Text, styling, a local tool',
        bg: 'Текст, стилове, локален инструмент',
      },
      mediumHint: {
        en: 'A feature, a refactor, a dependency',
        bg: 'Функция, преработка, зависимост',
      },
      highHint: {
        en: 'Sign-in, payments, migrations, anything hard to undo',
        bg: 'Вход, плащания, миграции, всичко трудно обратимо',
      },
      skip: { en: 'Not needed', bg: 'Не е нужно' },
      by: {
        person: { en: 'Person', bg: 'Човек' },
        agent: { en: 'Agent', bg: 'Агент' },
        both: { en: 'Both', bg: 'Заедно' },
      },
    },
    start: {
      label: { en: '02 · Starting points', bg: '02 · Начало' },
      title: { en: 'New or already running', bg: 'Нов или вече започнат' },
      fresh: {
        title: { en: 'A new project', bg: 'Нов проект' },
        items: [
          {
            en: 'Write down who it is for and what it will not do.',
            bg: 'Запишете за кого е и какво няма да прави.',
          },
          {
            en: 'Choose the smallest architecture that can work. Record the choices that are hard to change.',
            bg: 'Изберете най-малката архитектура, която върши работа. Запишете решенията, които трудно се променят.',
          },
          {
            en: 'Build one thin path through the whole system and test it.',
            bg: 'Изградете един тънък път през цялата система и го тествайте.',
          },
        ],
      },
      existing: {
        title: { en: 'An existing repository', bg: 'Съществуващо хранилище' },
        items: [
          {
            en: 'Read before changing: instructions, recent history, how it is built and tested.',
            bg: 'Първо четене, после промени: инструкции, скорошна история, как се компилира и тества.',
          },
          {
            en: 'Keep its rules. The Blueprint goes beside them and gives way where they are stricter.',
            bg: 'Запазете правилата му. Blueprint стои до тях и отстъпва там, където те са по-строги.',
          },
          {
            en: 'Run the checks first, so old failures are not mistaken for new ones.',
            bg: 'Първо изпълнете проверките, за да не се приемат стари грешки за нови.',
          },
        ],
      },
    },
    cost: {
      label: { en: '03 · Using less', bg: '03 · По-малко разход' },
      title: { en: 'Spend attention where it counts', bg: 'Вниманието там, където е нужно' },
      lede: {
        en: 'An agent works better with less text in front of it. Lower usage is a side effect.',
        bg: 'Агентът работи по-добре с по-малко текст пред себе си. По-малкият разход е страничен ефект.',
      },
      measured: { en: 'What I measured', bg: 'Какво измерих' },
      columns: {
        what: { en: 'What', bg: 'Какво' },
        result: { en: 'Result', bg: 'Резултат' },
        method: { en: 'How', bg: 'Как' },
        limit: { en: 'What it does not show', bg: 'Какво не показва' },
      },
      note: {
        en: 'Four comparisons on one Windows workstation in late 2026. They are examples, not a promise for your project. Fewer tokens do not translate directly into a plan’s limits.',
        bg: 'Четири сравнения на една работна станция с Windows в края на 2026 г. Това са примери, а не обещание за вашия проект. По-малкото токени не се превръщат пряко в лимит на абонамент.',
      },
    },
    projects: {
      label: { en: '04 · In practice', bg: '04 · На практика' },
      title: { en: 'Where it has been used', bg: 'Къде е използвано' },
      lede: {
        en: 'Each project takes the profiles that fit it. No project uses every tool in the catalogue.',
        bg: 'Всеки проект взема подходящите профили. Никой проект не използва всички инструменти от каталога.',
      },
    },
  },

  coordination: {
    title: { en: 'Agents that hand work over', bg: 'Агенти, които си предават работа' },
    lede: {
      en: 'Two worked examples: one agent gives another a task, and one agent continues where another stopped.',
      bg: 'Два примера: един агент възлага задача на друг и един агент продължава оттам, където друг е спрял.',
    },
    notice: {
      en: 'Illustration with made-up data. It is not a recording of a session.',
      bg: 'Илюстрация с измислени данни. Не е запис на реална сесия.',
    },
    lanes: {
      person: { en: 'Person', bg: 'Човек' },
      claude: { en: 'Claude', bg: 'Claude' },
      codex: { en: 'Codex', bg: 'Codex' },
      antigravity: { en: 'Antigravity', bg: 'Antigravity' },
    },
    delegate: {
      label: { en: '01 · Delegate and review', bg: '01 · Възлагане и преглед' },
      title: { en: 'One writes, another checks', bg: 'Един пише, друг проверява' },
    },
    recover: {
      label: { en: '02 · Continue', bg: '02 · Продължаване' },
      title: { en: 'A limit is not the end of the task', bg: 'Лимитът не е край на задачата' },
    },
    proof: {
      label: { en: '03 · Evidence', bg: '03 · Доказателства' },
      title: { en: 'What has been tested', bg: 'Какво е проверено' },
    },
    diy: {
      label: { en: '04 · Try it', bg: '04 · Опитайте' },
      title: { en: 'You need only Git', bg: 'Нужен ви е само Git' },
      body: {
        en: 'The method works without my mailbox. Give each agent its own worktree, write the task in a file, and paste it. The handoff template is in WORKFLOWS.md.',
        bg: 'Методът работи и без моята пощенска кутия. Дайте на всеки агент отделно работно копие, опишете задачата във файл и я поставете. Шаблонът за предаване е в WORKFLOWS.md.',
      },
      copy: { en: 'Copy worktree commands', bg: 'Копирайте командите за работно копие' },
      template: { en: 'Open the handoff template', bg: 'Отворете шаблона за предаване' },
    },
  },

  continuity: {
    label: { en: '05 · Continuity', bg: '05 · Приемственост' },
    title: { en: 'From a project to one page', bg: 'От проекта до една страница' },
    lede: {
      en: 'Five layers, from permanent to temporary. Each is smaller than the one above it, and an agent loads from the bottom up. Sample project, made-up content.',
      bg: 'Пет слоя, от трайно към временно. Всеки е по-малък от този над него, а агентът зарежда отдолу нагоре. Примерен проект с измислено съдържание.',
    },
    layers: [
      {
        name: { en: 'Source and tests', bg: 'Код и тестове' },
        keeps: { en: 'The truth about behavior', bg: 'Истината за поведението' },
        sample: 'sample-shop · 214 files',
      },
      {
        name: { en: 'Decisions and documents', bg: 'Решения и документи' },
        keeps: { en: 'Why it is built this way', bg: 'Защо е изградено така' },
        sample: 'ADR-007 · sessions live in the database',
      },
      {
        name: { en: 'Code graph', bg: 'Граф на кода' },
        keeps: { en: 'Where things are, for one branch', bg: 'Кое къде е, за един клон' },
        sample: 'login() ← 3 callers',
      },
      {
        name: { en: 'Checkpoint', bg: 'Контролна точка' },
        keeps: { en: 'What this session has proved so far', bg: 'Какво е доказала сесията досега' },
        sample: 'd4e5f6a · 9 of 11 tests pass',
      },
      {
        name: { en: 'Handoff page', bg: 'Страница за предаване' },
        keeps: { en: 'What the next agent needs to start', bg: 'Какво трябва на следващия агент' },
        sample: 'next: use the existing CSV writer',
      },
    ],
    more: { en: 'See a handoff step by step', bg: 'Вижте предаване стъпка по стъпка' },
  },
} as const satisfies Record<string, unknown>;
