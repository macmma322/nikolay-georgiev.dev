import type { L } from '@/i18n';

/**
 * Page titles, meta descriptions, breadcrumb names and Open Graph alt texts,
 * read by SEO.astro for every route. A page title renders as
 * "<title> · <name>" and the home page as "<name> · <home.title>". Titles stay
 * within about 60 characters with the suffix, descriptions within 120–160,
 * and every line states only facts that are on the site.
 */
export const seo = {
  /** The person in running text; og:site_name stays 'Nikolay Georgiev' in both. */
  name: { en: 'Nikolay Georgiev', bg: 'Николай Георгиев' },
  home: {
    /** After the name: the role and main stack recruiters search for. */
    title: {
      en: 'Software Engineer, React and Node.js',
      bg: 'Софтуерен инженер, React и Node.js',
    },
    description: {
      en: 'Software engineer in Varna, Bulgaria: React, Next.js, TypeScript, Node.js and PostgreSQL in production platforms, plus local AI, embedded and systems work.',
      bg: 'Софтуерен инженер от Варна: React, Next.js, TypeScript, Node.js и PostgreSQL в работещи платформи, както и локален AI, вградени системи и системен софтуер.',
    },
  },
  work: {
    title: {
      en: 'Work: case studies from web to bare metal',
      bg: 'Проекти: от браузъра до хардуера',
    },
    description: {
      en: 'Case studies with their real status: a voxel sandbox game, education and community platforms, a local-first AI assistant, a radio-controlled boat and a Rust OS.',
      bg: 'Проекти, всеки с реалния си статус: воксел игра, платформи за обучение и общност, локален AI асистент, радиоуправляема лодка и операционна система на Rust.',
    },
  },
  lab: {
    title: {
      en: 'Lab: tools, AI agents and what comes next',
      bg: 'Лаборатория: инструменти и AI агенти',
    },
    description: {
      en: 'Tools Nikolay Georgiev built around his main systems, how he works with AI coding agents, and what comes next, such as a Java and Spring Boot ledger.',
      bg: 'Инструментите около основните системи на Николай Георгиев, работата му с AI агенти и какво предстои – например счетоводна платформа на Java и Spring Boot.',
    },
  },
  about: {
    title: {
      en: 'About: software engineer near Varna',
      bg: 'За мен: софтуерен инженер край Варна',
    },
    description: {
      en: 'Nikolay Georgiev, software engineer near Varna and junior backend developer at DXC, builds full-stack platforms in React, Next.js, Node.js and PostgreSQL.',
      bg: 'Николай Георгиев, софтуерен инженер от Варна и младши бекенд разработчик в DXC, изгражда full-stack платформи с React, Next.js, Node.js и PostgreSQL.',
    },
  },
  contact: {
    title: {
      en: 'Contact: email, phone, GitHub, LinkedIn',
      bg: 'Контакт: имейл, телефон, GitHub, LinkedIn',
    },
    description: {
      en: 'Contact Nikolay Georgiev, software engineer in Varna, Bulgaria, about remote or Varna-based roles: email, phone, GitHub, LinkedIn and a PDF CV.',
      bg: 'Свържете се с Николай Георгиев, софтуерен инженер от Варна, за работа дистанционно или на място: имейл, телефон, GitHub, LinkedIn и CV.',
    },
  },
  cv: {
    title: {
      en: 'CV: a PDF in English or Bulgarian',
      bg: 'CV: PDF на български или английски',
    },
    description: {
      en: 'The CV of Nikolay Georgiev, software engineer in Varna: experience, selected projects and skills, written as a PDF in your browser, free and without an account.',
      bg: 'CV на Николай Георгиев, софтуерен инженер от Варна: опит, избрани проекти и умения, записани като PDF в браузъра ви, безплатно и без акаунт.',
    },
  },
  setup: {
    title: {
      en: 'Setup: hardware, tools and decisions',
      bg: 'Техника: хардуер, инструменти и решения',
    },
    description: {
      en: 'The workstation, audio chain and hardware behind Nikolay Georgiev’s projects, the decisions its limits forced, and an honest roadmap. Not sponsored.',
      bg: 'Компютрите, аудиотехниката и хардуерът зад проектите на Николай Георгиев, решенията, наложени от ограниченията им, и честен план за развитие. Без спонсори.',
    },
  },
  openSource: {
    title: {
      en: 'Open source: Engineering Blueprint',
      bg: 'Отворен код: Engineering Blueprint',
    },
    description: {
      en: 'Nikolay Georgiev’s MIT-licensed Engineering Blueprint for AI coding agents, public repositories with exact licenses, and open-source credits.',
      bg: 'Инженерната рамка Engineering Blueprint под лиценз MIT от Николай Георгиев, публични хранилища с точните им лицензи и благодарности към отворения код.',
    },
  },
  blueprint: {
    title: {
      en: 'Engineering Blueprint: portable CLAUDE.md',
      bg: 'Engineering Blueprint: преносим CLAUDE.md',
    },
    description: {
      en: 'Read Nikolay Georgiev’s MIT-licensed Engineering Blueprint: core CLAUDE.md rules, companion profiles, lifecycle workflows and capability guidance.',
      bg: 'Пълният текст на Engineering Blueprint (CLAUDE.md) от Николай Георгиев: инженерни принципи, профили, работни процеси и сигурност под лиценз MIT.',
    },
  },
  knowledgeGraph: {
    title: {
      en: 'Knowledge graph demo for AI coding agents',
      bg: 'Граф на знанията: демо за AI агенти',
    },
    description: {
      en: 'An illustrative, sanitized knowledge graph from Nikolay Georgiev’s local-first knowledge system: decisions, code graphs, bounded retrieval and safe sync.',
      bg: 'Илюстративен санитизиран граф от локалната система за знания на Николай Георгиев: решения, графи на кода, ограничено извличане и безопасна синхронизация.',
    },
  },
  blueprintSetup: {
    title: {
      en: 'Set up AI coding agents with one prompt',
      bg: 'Настройка на AI агенти с един промпт',
    },
    description: {
      en: 'Choose Claude Code, Codex or Antigravity, your system and project type, and get one setup prompt plus tested commands for the Engineering Blueprint.',
      bg: 'Изберете Claude Code, Codex или Antigravity, система и вид проект и вземете един промпт и проверени команди за настройка на Engineering Blueprint.',
    },
  },
  blueprintArchitecture: {
    title: {
      en: 'Architecture for AI coding agents',
      bg: 'Архитектура за работа с AI агенти',
    },
    description: {
      en: 'One set of rules, thin adapters, three agents and a person who decides: how the Engineering Blueprint fits together, and which parts are public or private.',
      bg: 'Общи правила, тънки адаптери, три агента и човек, който решава: как се свързват частите на Engineering Blueprint и кои от тях са публични или частни.',
    },
  },
  blueprintCapabilities: {
    title: {
      en: 'Capability catalogue for AI agents',
      bg: 'Каталог на възможности за AI агенти',
    },
    description: {
      en: 'Search the skills, MCP servers and tools Nikolay Georgiev reviewed for AI-assisted engineering, each with its license, status, agents and limits.',
      bg: 'Търсете сред уменията, MCP сървърите и инструментите, прегледани от Николай Георгиев за работа с AI, с техния лиценз, статус и ограничения.',
    },
  },
  blueprintWorkflows: {
    title: {
      en: 'AI-assisted engineering workflow',
      bg: 'Работен процес с AI агенти',
    },
    description: {
      en: 'Fifteen stages from project discovery to handoff, scaled to the risk of the change, with measured examples of using less context and their limits.',
      bg: 'Петнадесет етапа от запознаването с проекта до предаването според риска на промяната, с измерени примери за по-малък контекст и ограниченията им.',
    },
  },
  blueprintCoordination: {
    title: {
      en: 'How AI coding agents hand over work',
      bg: 'Предаване на работа между AI агенти',
    },
    description: {
      en: 'Two worked examples with made-up data: Claude gives Codex a bounded task, and Antigravity continues from a handoff page. What is tested and what is not.',
      bg: 'Два примера с измислени данни: Claude възлага задача на Codex, а Antigravity продължава от страница за предаване. Какво е проверено и какво не е.',
    },
  },
  notFound: {
    title: { en: 'Page not found', bg: 'Няма такава страница' },
    description: {
      en: 'This address does not exist on nikolay-georgiev.dev. The case studies, the lab and the contact details are one click away.',
      bg: 'Този адрес не съществува на nikolay-georgiev.dev. Проектите, лабораторията и контактите са само на един клик.',
    },
  },
  breadcrumb: {
    home: { en: 'Home', bg: 'Начало' },
    work: { en: 'Work', bg: 'Проекти' },
    lab: { en: 'Lab', bg: 'Лаборатория' },
    setup: { en: 'Setup', bg: 'Техника' },
    about: { en: 'About', bg: 'За мен' },
    contact: { en: 'Contact', bg: 'Контакт' },
    cv: { en: 'CV', bg: 'CV' },
    openSource: { en: 'Open source', bg: 'Отворен код' },
    blueprint: { en: 'CLAUDE.md blueprint', bg: 'CLAUDE.md' },
    knowledgeGraph: { en: 'Knowledge graph', bg: 'Граф на знанията' },
    blueprintSetup: { en: 'Setup', bg: 'Настройка' },
    blueprintArchitecture: { en: 'Architecture', bg: 'Архитектура' },
    blueprintCapabilities: { en: 'Capabilities', bg: 'Възможности' },
    blueprintWorkflows: { en: 'Workflows', bg: 'Работни процеси' },
    blueprintCoordination: { en: 'Coordination', bg: 'Координация' },
  },
  imageAlt: {
    /** The home card, also used by About, Lab, Contact and the 404s. */
    site: {
      en: 'Nikolay Georgiev, software engineer in Varna, Bulgaria',
      bg: 'Николай Георгиев, софтуерен инженер във Варна, България',
    },
    /** The Work index card: its title and the six case-study plates. */
    work: {
      en: 'Work by Nikolay Georgiev: technical drawings of the case studies',
      bg: 'Проекти на Николай Георгиев: технически чертежи на проектите',
    },
    /** A case study's card: its name and kicker, as printed on the card. */
    project: {
      en: (name: string, kicker?: string) =>
        `${kicker ? `${kicker}: ` : ''}${name}, a case study by Nikolay Georgiev`,
      bg: (name: string, kicker?: string) =>
        `${kicker ? `${kicker}: ` : ''}${name}, проект на Николай Георгиев`,
    },
  },
  /** Person.knowsAbout in JSON-LD: areas the case studies back up. */
  knowsAbout: {
    en: [
      'Frontend development',
      'Full-stack web development',
      'Backend development',
      'React',
      'Next.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Realtime web applications',
      'Local-first AI systems',
      'Embedded systems',
      'Rust',
    ],
    bg: [
      'Фронтенд разработка',
      'Full-stack уеб разработка',
      'Бекенд разработка',
      'React',
      'Next.js',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'REST API',
      'Уеб приложения в реално време',
      'Локални AI системи',
      'Вградени системи',
      'Rust',
    ],
  },
  /** Person.alumniOf in JSON-LD. */
  university: {
    en: 'University of Ruse "Angel Kanchev"',
    bg: 'Русенски университет „Ангел Кънчев“',
  },
  city: { en: 'Varna', bg: 'Варна' },
} as const satisfies Record<
  string,
  L | L<readonly string[]> | Record<string, L | L<(name: string, kicker?: string) => string>>
>;
