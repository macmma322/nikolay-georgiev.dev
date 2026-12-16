import type { L } from '@/i18n';

/**
 * Content of the Blueprint pages under /open-source. Everything here is
 * written for the public: private tooling is described by what it does, never
 * by commands, addresses, versions or paths, and the scenarios use made-up
 * data. Release facts come from the public repository's tags.
 */

/** The latest Git tag of the public repository. The mirrored commit is newer. */
export const RELEASE = { tag: 'v2.0.0', commit: '40ddc01', date: '2026-12-09' } as const;

/** The documentation routes, in reading order. Labels double as breadcrumbs. */
export const docs = [
  {
    id: 'setup',
    href: '/open-source/setup',
    label: { en: 'Setup', bg: 'Настройка' },
    about: {
      en: 'Pick your agent, system and scope. Get one prompt and the exact commands.',
      bg: 'Изберете агент, система и обхват. Получавате един промпт и точните команди.',
    },
  },
  {
    id: 'architecture',
    href: '/open-source/architecture',
    label: { en: 'Architecture', bg: 'Архитектура' },
    about: {
      en: 'How the parts fit together, and which of them are public.',
      bg: 'Как се свързват частите и кои от тях са публични.',
    },
  },
  {
    id: 'capabilities',
    href: '/open-source/capabilities',
    label: { en: 'Capabilities', bg: 'Възможности' },
    about: {
      en: 'Every tool I reviewed, with its license, status and limits.',
      bg: 'Всеки прегледан инструмент с лиценз, статус и ограничения.',
    },
  },
  {
    id: 'workflows',
    href: '/open-source/workflows',
    label: { en: 'Workflows', bg: 'Работни процеси' },
    about: {
      en: 'Fifteen stages from idea to handoff, scaled to the risk.',
      bg: 'Петнадесет етапа от идея до предаване според риска.',
    },
  },
  {
    id: 'knowledge',
    href: '/open-source/knowledge-graph',
    label: { en: 'Knowledge', bg: 'Знания' },
    about: {
      en: 'Decisions, code graphs and context that survive a session.',
      bg: 'Решения, графи на кода и контекст, които надживяват сесията.',
    },
  },
  {
    id: 'coordination',
    href: '/open-source/coordination',
    label: { en: 'Coordination', bg: 'Координация' },
    about: {
      en: 'How Claude, Codex and Antigravity hand work to each other.',
      bg: 'Как Claude, Codex и Antigravity си предават работа.',
    },
  },
  {
    id: 'rules',
    href: '/open-source/blueprint',
    label: { en: 'CLAUDE.md', bg: 'CLAUDE.md' },
    about: { en: 'The rules themselves, in full.', bg: 'Самите правила в пълен текст.' },
  },
] as const satisfies readonly { id: string; href: string; label: L; about: L }[];
export type DocId = (typeof docs)[number]['id'];

/* ---------- Overview ---------- */

export const problems: readonly { problem: L; answer: L }[] = [
  {
    problem: { en: 'Every session starts from zero.', bg: 'Всяка сесия започва от нулата.' },
    answer: {
      en: 'The rules, decisions and next step live in files that every agent reads.',
      bg: 'Правилата, решенията и следващата стъпка са във файлове, които всеки агент чете.',
    },
  },
  {
    problem: {
      en: 'The agent says it is done, and it is not.',
      bg: 'Агентът казва, че е готово, а не е.',
    },
    answer: {
      en: 'Done means the project’s own checks ran and their output is shown.',
      bg: 'Готово означава, че проверките на проекта са изпълнени и резултатът е показан.',
    },
  },
  {
    problem: {
      en: 'Two agents edit the same files.',
      bg: 'Два агента редактират едни и същи файлове.',
    },
    answer: {
      en: 'One writer per worktree, and a task with clear edges.',
      bg: 'Един автор на работно копие и задача с ясни граници.',
    },
  },
  {
    problem: {
      en: 'Tools pile up until nobody knows what runs.',
      bg: 'Инструментите се трупат, докато никой не знае какво работи.',
    },
    answer: {
      en: 'Each one is reviewed, pinned and loaded only when a task needs it.',
      bg: 'Всеки се преглежда, заключва се на версия и се зарежда само при нужда.',
    },
  },
];

export const availability: readonly { id: string; title: L; body: L; items: readonly L[] }[] = [
  {
    id: 'public',
    title: { en: 'Public, usable now', bg: 'Публично, може да се ползва' },
    body: {
      en: 'In the MIT-licensed repository. Copy it, change it, ship it.',
      bg: 'В хранилището под лиценз MIT. Копирайте го, променяйте го, използвайте го.',
    },
    items: [
      {
        en: 'CLAUDE.md rules and adapters for Codex and Antigravity',
        bg: 'Правилата в CLAUDE.md и адаптери за Codex и Antigravity',
      },
      {
        en: 'Profiles, workflows and a handoff template',
        bg: 'Профили, работни процеси и шаблон за предаване',
      },
      {
        en: 'Capability catalogue and an example manifest',
        bg: 'Каталог на възможностите и примерен манифест',
      },
      {
        en: 'Knowledge template: schemas, examples, guides',
        bg: 'Шаблон за знания: схеми, примери, ръководства',
      },
    ],
  },
  {
    id: 'private',
    title: { en: 'My own environment', bg: 'Моята собствена среда' },
    body: {
      en: 'Runs on my machines. Described here, not available to download.',
      bg: 'Работи на моите машини. Тук е само описано и не може да се изтегли.',
    },
    items: [
      {
        en: 'The tool that stores, searches and syncs knowledge',
        bg: 'Инструментът, който пази, търси и синхронизира знанията',
      },
      {
        en: 'Agent mailbox and task supervisor',
        bg: 'Пощенска кутия за агенти и супервайзор на задачи',
      },
      { en: 'Knowledge Hub dashboard', bg: 'Таблото Knowledge Hub' },
      { en: 'Local usage monitoring', bg: 'Локално следене на използването' },
    ],
  },
  {
    id: 'planned',
    title: { en: 'Planned or unproven', bg: 'Планирано или недоказано' },
    body: {
      en: 'No dates promised. Each needs its own review first.',
      bg: 'Без обещани срокове. Всяко първо трябва да мине отделен преглед.',
    },
    items: [
      {
        en: 'A public version of the knowledge tool',
        bg: 'Публична версия на инструмента за знания',
      },
      {
        en: 'Checks on a second physical device',
        bg: 'Проверка на второ физическо устройство',
      },
      {
        en: 'Automatic transfer when an agent reaches its limit',
        bg: 'Автоматично предаване, когато агент достигне лимита си',
      },
      {
        en: 'Catalogue entries marked candidate or awaiting verification',
        bg: 'Записите в каталога, които са кандидати или чакат проверка',
      },
    ],
  },
];

export const releases: readonly { title: L; when: L; points: readonly L[]; tag?: string }[] = [
  {
    title: { en: 'Next release, not tagged yet', bg: 'Следващо издание, още без етикет' },
    when: { en: 'Under review', bg: 'В преглед' },
    points: [
      {
        en: 'Setup for Claude Code, Codex and Antigravity, for new and existing projects',
        bg: 'Настройка за Claude Code, Codex и Antigravity, за нови и съществуващи проекти',
      },
      {
        en: 'A capability catalogue in English and Bulgarian, checked by a script',
        bg: 'Каталог на възможностите на английски и български, проверяван от скрипт',
      },
      {
        en: 'Short profiles for backend, commercial, game, systems, embedded and AI work',
        bg: 'Кратки профили за бекенд, търговски сайтове, игри, системи, вградени системи и AI',
      },
    ],
  },
  {
    title: { en: 'v2.0.0', bg: 'v2.0.0' },
    when: { en: '9 December 2026', bg: '9 декември 2026 г.' },
    tag: 'v2.0.0',
    points: [
      {
        en: 'The optional knowledge template, with schemas and adoption guides',
        bg: 'Допълнителният шаблон за знания със схеми и ръководства',
      },
      {
        en: 'On-demand web guidance and local 3D asset workflows',
        bg: 'Насоки за уеб при нужда и локални процеси за 3D модели',
      },
      {
        en: 'Reviewed output-reduction module with pinned hook examples',
        bg: 'Прегледан модул за по-кратък изход с примерни куки на точна версия',
      },
    ],
  },
];

/* ---------- Architecture ---------- */

export interface Part {
  /** The node of the drawing (src/data/diagrams/blueprint.ts) it belongs to. */
  id: string;
  access: 'public' | 'private' | 'provider' | 'yours';
  name: L;
  what: L;
  more: L;
}

export const parts: readonly Part[] = [
  {
    id: 'policies',
    access: 'public',
    name: { en: 'Shared rules', bg: 'Общи правила' },
    what: {
      en: 'CLAUDE.md, the profiles and the workflows.',
      bg: 'CLAUDE.md, профилите и работните процеси.',
    },
    more: {
      en: 'One source of policy for every agent: what counts as evidence, when to ask, how to test, how to use Git. They are guidance. Permissions stay with the provider and the operating system.',
      bg: 'Един източник на правила за всички агенти: какво е доказателство, кога да питат, как да тестват, как да работят с Git. Това са насоки. Разрешенията остават при доставчика и операционната система.',
    },
  },
  {
    id: 'adapters',
    access: 'public',
    name: { en: 'Provider adapters', bg: 'Адаптери за доставчици' },
    what: {
      en: 'Thin entry files in the place each agent looks.',
      bg: 'Тънки входни файлове там, където всеки агент търси.',
    },
    more: {
      en: 'Claude Code starts from CLAUDE.md and can import other files. Codex and Antigravity start from AGENTS.md. The adapter only points to the shared rules, so the text exists once.',
      bg: 'Claude Code започва от CLAUDE.md и може да включва други файлове. Codex и Antigravity започват от AGENTS.md. Адаптерът само сочи към общите правила, затова текстът съществува на едно място.',
    },
  },
  {
    id: 'project',
    access: 'yours',
    name: { en: 'Project instructions', bg: 'Инструкции на проекта' },
    what: {
      en: 'Facts, commands and exceptions of one repository.',
      bg: 'Факти, команди и изключения за едно хранилище.',
    },
    more: {
      en: 'They win over the shared rules when they say so. A project with stricter rules keeps them.',
      bg: 'Те имат предимство пред общите правила, когато това е изрично записано. Проект с по-строги правила ги запазва.',
    },
  },
  {
    id: 'agents',
    access: 'provider',
    name: {
      en: 'Claude Code, Codex, Antigravity',
      bg: 'Claude Code, Codex, Antigravity',
    },
    what: {
      en: 'Three separate products with their own accounts and limits.',
      bg: 'Три отделни продукта със собствени акаунти и лимити.',
    },
    more: {
      en: 'You install and sign in to them yourself. The Blueprint gives no access to a model and changes no permission. Antigravity and the older Gemini CLI find their files in different ways, so they are treated as two products.',
      bg: 'Инсталирате ги и влизате в тях сами. Blueprint не дава достъп до модел и не променя разрешения. Antigravity и по-старият Gemini CLI намират файловете си по различен начин, затова се разглеждат като два продукта.',
    },
  },
  {
    id: 'routing',
    access: 'public',
    name: { en: 'Capability routing', bg: 'Избор на възможности' },
    what: {
      en: 'A reviewed catalogue, and a rule: load the few tools a task needs.',
      bg: 'Прегледан каталог и едно правило: зареждат се само нужните инструменти.',
    },
    more: {
      en: 'The catalogue and an example manifest are public. My own pinned list of what each machine runs is private.',
      bg: 'Каталогът и примерният манифест са публични. Моят списък с точните версии на всяка машина е частен.',
    },
  },
  {
    id: 'graphify',
    access: 'public',
    name: { en: 'Code graph (Graphify)', bg: 'Граф на кода (Graphify)' },
    what: {
      en: 'An index of the source that answers “where is this used?”.',
      bg: 'Индекс на кода, който отговаря на „къде се използва това?“.',
    },
    more: {
      en: 'Graphify is a separate open-source project. The graph is a cache per branch. It points to files, and the files remain the proof.',
      bg: 'Graphify е отделен проект с отворен код. Графът е кеш за всеки клон. Той сочи към файлове, а доказателството остава в самите файлове.',
    },
  },
  {
    id: 'knowledge',
    access: 'public',
    name: { en: 'Decisions and knowledge', bg: 'Решения и знания' },
    what: {
      en: 'Short dated records: what was decided, why, and what replaced it.',
      bg: 'Кратки записи с дата: какво е решено, защо и какво го е заменило.',
    },
    more: {
      en: 'The record format, schemas and examples are public as the knowledge template. The tool I use to search and sync the records is private.',
      bg: 'Форматът, схемите и примерите са публични като шаблон за знания. Инструментът, с който търся и синхронизирам записите, е частен.',
    },
  },
  {
    id: 'mailbox',
    access: 'private',
    name: { en: 'Agent mailbox', bg: 'Пощенска кутия за агенти' },
    what: {
      en: 'Messages between agents that stay on the machine.',
      bg: 'Съобщения между агенти, които остават на машината.',
    },
    more: {
      en: 'An agent sends a bounded task or a question, and another picks it up at its next step. A message is information. It cannot approve anything.',
      bg: 'Един агент изпраща задача с ясни граници или въпрос, а друг го поема на следващата си стъпка. Съобщението е информация. То не може да одобри нищо.',
    },
  },
  {
    id: 'supervisor',
    access: 'private',
    name: { en: 'Task supervisor', bg: 'Супервайзор на задачи' },
    what: {
      en: 'Keeps track of who owns which task.',
      bg: 'Следи кой отговаря за коя задача.',
    },
    more: {
      en: 'It notices a session that stopped and keeps the task ready for someone else. It does not merge, deploy or spend.',
      bg: 'Забелязва спряла сесия и пази задачата готова за друг. Не слива, не внедрява и не харчи.',
    },
  },
  {
    id: 'worktrees',
    access: 'public',
    name: { en: 'Worktrees and ownership', bg: 'Работни копия и отговорност' },
    what: {
      en: 'One writer per Git worktree.',
      bg: 'Един автор на всяко работно копие в Git.',
    },
    more: {
      en: 'Plain Git, described in the workflows. It needs no extra software. Two agents never write to the same files.',
      bg: 'Обикновен Git, описан в работните процеси. Не изисква допълнителен софтуер. Два агента никога не пишат в едни и същи файлове.',
    },
  },
  {
    id: 'handoffs',
    access: 'public',
    name: { en: 'Context handoffs', bg: 'Предаване на контекст' },
    what: {
      en: 'One page that lets another agent continue.',
      bg: 'Една страница, с която друг агент може да продължи.',
    },
    more: {
      en: 'Goal, branch, last commit, what was verified, what failed and the next allowed action. The template is in WORKFLOWS.md.',
      bg: 'Цел, клон, последен къмит, какво е проверено, какво не е минало и следващото позволено действие. Шаблонът е в WORKFLOWS.md.',
    },
  },
  {
    id: 'quota',
    access: 'private',
    name: { en: 'Usage monitoring', bg: 'Следене на използването' },
    what: {
      en: 'Shows when a session should finish, pause or hand over.',
      bg: 'Показва кога сесията да приключи, да спре или да предаде работата.',
    },
    more: {
      en: 'Providers expose different amounts of data. When a reading is missing it is shown as unknown, never guessed.',
      bg: 'Доставчиците дават различно количество данни. Когато липсва стойност, тя се показва като неизвестна и не се предполага.',
    },
  },
  {
    id: 'hub',
    access: 'private',
    name: { en: 'Knowledge Hub', bg: 'Knowledge Hub' },
    what: {
      en: 'My dashboard over projects, graphs and decisions.',
      bg: 'Моето табло за проекти, графи и решения.',
    },
    more: {
      en: 'It is signed-in and private. The Knowledge page here shows the idea with a made-up graph.',
      bg: 'Частно е и изисква вход. Страницата „Знания“ тук показва идеята с измислен граф.',
    },
  },
  {
    id: 'compute',
    access: 'public',
    name: { en: 'Computation', bg: 'Изчисления' },
    what: {
      en: 'Local first. Remote only by choice.',
      bg: 'Първо локално. Отдалечено само по избор.',
    },
    more: {
      en: 'Heavy jobs such as local models or 3D run on my own hardware, one at a time. A remote GPU is an option for a single approved job, never a default.',
      bg: 'Тежките задачи, като локални модели или 3D, вървят на собствения ми хардуер, една по една. Отдалечен графичен процесор е възможност за отделна одобрена задача, никога по подразбиране.',
    },
  },
  {
    id: 'verification',
    access: 'public',
    name: { en: 'Verification and security', bg: 'Проверка и сигурност' },
    what: {
      en: 'The project’s tests, a fresh reviewer, a secret scan.',
      bg: 'Тестовете на проекта, нов рецензент, проверка за тайни.',
    },
    more: {
      en: 'Work reaches a project only through these. The checks are ordinary public tools such as Playwright, axe-core and Gitleaks.',
      bg: 'Работата стига до проекта само през тях. Проверките са обикновени публични инструменти като Playwright, axe-core и Gitleaks.',
    },
  },
];

/* ---------- Workflow ---------- */

export interface Stage {
  /** Lowest risk that needs the stage: 1 low, 2 medium, 3 high. */
  risk: 1 | 2 | 3;
  by: 'person' | 'agent' | 'both';
  name: L;
  body: L;
}

export const stages: readonly Stage[] = [
  {
    risk: 1,
    by: 'agent',
    name: { en: 'Discover the project', bg: 'Запознаване с проекта' },
    body: {
      en: 'Read the repository, its instructions and its current state before suggesting anything.',
      bg: 'Прочитане на хранилището, инструкциите и текущото състояние, преди да се предложи каквото и да е.',
    },
  },
  {
    risk: 1,
    by: 'agent',
    name: { en: 'Recall what is known', bg: 'Извличане на знания' },
    body: {
      en: 'Fetch the few decisions that apply. Keep the rest out of the context.',
      bg: 'Изваждат се няколкото решения, които важат. Останалото не влиза в контекста.',
    },
  },
  {
    risk: 3,
    by: 'both',
    name: { en: 'Argue the architecture', bg: 'Критичен разговор за архитектурата' },
    body: {
      en: 'The agent has to name the weakest point of my plan and the simplest alternative.',
      bg: 'Агентът трябва да назове най-слабото място в плана ми и най-простата алтернатива.',
    },
  },
  {
    risk: 2,
    by: 'person',
    name: { en: 'Settle open questions', bg: 'Решаване на отворените въпроси' },
    body: {
      en: 'One question at a time, in the style of Grill-me, until no guess is left.',
      bg: 'Въпрос по въпрос, в стила на Grill-me, докато не остане нито едно предположение.',
    },
  },
  {
    risk: 2,
    by: 'both',
    name: { en: 'Write requirements and decisions', bg: 'Изисквания и решения' },
    body: {
      en: 'What must be true, how to check it, and a decision record when the choice is hard to reverse.',
      bg: 'Какво трябва да е вярно, как се проверява и запис на решението, когато е трудно обратимо.',
    },
  },
  {
    risk: 1,
    by: 'both',
    name: { en: 'Choose model and tools', bg: 'Избор на модел и инструменти' },
    body: {
      en: 'Match the model and the effort to the task. Load only the tools it needs.',
      bg: 'Моделът и усилието се съобразяват със задачата. Зареждат се само нужните инструменти.',
    },
  },
  {
    risk: 2,
    by: 'both',
    name: { en: 'Assign the task', bg: 'Възлагане на задачата' },
    body: {
      en: 'One owner, a clear boundary and a condition for stopping to ask.',
      bg: 'Един отговорник, ясна граница и условие, при което се спира и се пита.',
    },
  },
  {
    risk: 2,
    by: 'agent',
    name: { en: 'Isolate it in a worktree', bg: 'Отделно работно копие' },
    body: {
      en: 'Its own branch and folder, so parallel work cannot collide.',
      bg: 'Собствен клон и папка, за да не се сблъска паралелната работа.',
    },
  },
  {
    risk: 1,
    by: 'agent',
    name: { en: 'Implement', bg: 'Реализация' },
    body: {
      en: 'The smallest change that meets the requirement, in the style of the code around it.',
      bg: 'Най-малката промяна, която изпълнява изискването, в стила на околния код.',
    },
  },
  {
    risk: 1,
    by: 'agent',
    name: { en: 'Test', bg: 'Тестване' },
    body: {
      en: 'Run the project’s own commands and show the output. This stage is never skipped.',
      bg: 'Изпълняват се командите на самия проект и се показва резултатът. Този етап никога не се пропуска.',
    },
  },
  {
    risk: 3,
    by: 'agent',
    name: { en: 'Review with fresh eyes', bg: 'Независим преглед' },
    body: {
      en: 'An agent that did not write the change, often from another provider, looks for what is wrong.',
      bg: 'Агент, който не е писал промяната, често от друг доставчик, търси какво не е наред.',
    },
  },
  {
    risk: 2,
    by: 'agent',
    name: { en: 'Check security', bg: 'Проверка на сигурността' },
    body: {
      en: 'Secrets, dependencies and permissions, for the parts that changed.',
      bg: 'Тайни, зависимости и разрешения в променените части.',
    },
  },
  {
    risk: 1,
    by: 'person',
    name: { en: 'Integrate', bg: 'Интегриране' },
    body: {
      en: 'I read the result and decide. Agents prepare a merge or a release; they do not approve one.',
      bg: 'Аз преглеждам резултата и решавам. Агентите подготвят сливане или издание, но не го одобряват.',
    },
  },
  {
    risk: 2,
    by: 'agent',
    name: { en: 'Keep what was learned', bg: 'Запазване на наученото' },
    body: {
      en: 'Record decisions and failed approaches, not a diary of the session.',
      bg: 'Записват се решенията и неуспешните подходи, а не дневник на сесията.',
    },
  },
  {
    risk: 2,
    by: 'agent',
    name: { en: 'Hand over or recover', bg: 'Предаване или възстановяване' },
    body: {
      en: 'Leave one page that another agent can continue from without the old conversation.',
      bg: 'Остава една страница, от която друг агент може да продължи без стария разговор.',
    },
  },
];

export const measurements: readonly { what: L; result: L; method: L; limit: L }[] = [
  {
    what: { en: 'Context of the first turn', bg: 'Контекст на първата стъпка' },
    result: { en: '98,689 → 31,678 tokens', bg: '98 689 → 31 678 токена' },
    method: {
      en: 'Claude Code started with every tool loaded, then with only the tools of one profile. Counts input, cache writes and cache reads.',
      bg: 'Claude Code, стартиран с всички инструменти и после само с инструментите на един профил. Броят се входът, записите и четенията от кеша.',
    },
    limit: {
      en: 'One workstation, one project. It is not a bill, and a plan’s limits may count it differently.',
      bg: 'Една работна станция, един проект. Това не е сметка, а лимитите на плана може да го отчитат по друг начин.',
    },
  },
  {
    what: { en: 'Output of read-only commands', bg: 'Изход на команди само за четене' },
    result: { en: '158,244 → 26,261 bytes', bg: '158 244 → 26 261 байта' },
    method: {
      en: 'Fourteen commands, such as listing and searching files, run raw and through RTK.',
      bg: 'Четиринадесет команди, например за списъци и търсене във файлове, изпълнени направо и през RTK.',
    },
    limit: {
      en: 'Bytes, not tokens or cost. Each command took about twice as long, and one failing compiler run got longer. Errors and test output are read in full.',
      bg: 'Байтове, а не токени или цена. Всяка команда отне около два пъти повече време, а при една неуспешна компилация изходът се увеличи. Грешките и тестовете се четат изцяло.',
    },
  },
  {
    what: { en: 'Finding code through a graph', bg: 'Търсене на код през граф' },
    result: { en: 'About 18 times less text', bg: 'Около 18 пъти по-малко текст' },
    method: {
      en: 'One bounded Graphify question compared with reading the matching source.',
      bg: 'Един ограничен въпрос към Graphify, сравнен с прочитането на съответния код.',
    },
    limit: {
      en: 'A single example. It says nothing about the accuracy of the answer or the cost of the whole task.',
      bg: 'Единичен пример. Не казва нищо за точността на отговора или за цената на цялата задача.',
    },
  },
  {
    what: { en: 'Listing the tool servers', bg: 'Списък на сървърите с инструменти' },
    result: { en: 'Over 90 → 2.22 seconds', bg: 'Над 90 → 2,22 секунди' },
    method: {
      en: 'The Codex command that lists MCP servers, before and after unused ones were removed.',
      bg: 'Командата на Codex, която показва MCP сървърите, преди и след премахването на неизползваните.',
    },
    limit: {
      en: 'The first figure is where the timer stopped. It measures startup, not the speed of a task.',
      bg: 'Първата стойност е моментът, в който измерването е спряно. Измерва се стартирането, а не скоростта на задача.',
    },
  },
];

export const habits: readonly { name: L; body: L }[] = [
  {
    name: { en: 'Small, relevant context', bg: 'Малък и уместен контекст' },
    body: {
      en: 'Ask the graph, then open the file. Read a section, not a folder.',
      bg: 'Първо въпрос към графа, после файлът. Чете се раздел, а не цяла папка.',
    },
  },
  {
    name: { en: 'A stable beginning', bg: 'Стабилно начало' },
    body: {
      en: 'Providers can reuse cached input when the start of a session does not change. New input costs more attention and often more money.',
      bg: 'Доставчиците може да използват повторно кеширания вход, когато началото на сесията не се променя. Новият вход изисква повече внимание и често повече пари.',
    },
  },
  {
    name: { en: 'Tools on demand', bg: 'Инструменти при нужда' },
    body: {
      en: 'Skills and MCP servers load for the task that needs them, not for every session.',
      bg: 'Уменията и MCP сървърите се зареждат за задачата, която ги изисква, а не за всяка сесия.',
    },
  },
  {
    name: { en: 'Few subagents', bg: 'Малко подагенти' },
    body: {
      en: 'Each one pays for its own context. One agent is the default; a second needs a reason.',
      bg: 'Всеки плаща за собствен контекст. По подразбиране работи един агент, а вторият трябва да има причина.',
    },
  },
  {
    name: { en: 'Effort that fits', bg: 'Подходящо усилие' },
    body: {
      en: 'Hard reasoning for hard decisions. A rename does not need it.',
      bg: 'Задълбочено мислене за трудните решения. Преименуване не се нуждае от него.',
    },
  },
  {
    name: { en: 'No second dead end', bg: 'Без повторна задънена улица' },
    body: {
      en: 'A failed approach is written down with its reason, so the next agent does not try it again.',
      bg: 'Неуспешният подход се записва с причината, за да не го опита отново следващият агент.',
    },
  },
  {
    name: { en: 'Stop before the limit', bg: 'Спиране преди лимита' },
    body: {
      en: 'Write the handoff while there is room for it. Another provider can continue.',
      bg: 'Предаването се пише, докато още има място за него. Друг доставчик може да продължи.',
    },
  },
];

export const applications: readonly {
  name: L;
  href?: string;
  kind: L;
  profiles: readonly string[];
  how: L;
}[] = [
  {
    name: { en: 'This portfolio', bg: 'Това портфолио' },
    href: '/open-source#credits',
    kind: { en: 'Personal website', bg: 'Личен сайт' },
    profiles: ['frontend', 'commercial'],
    how: {
      en: 'Browser tests in several engines, accessibility checks and an audit of every built page before a release.',
      bg: 'Тестове в няколко браузъра, проверки за достъпност и одит на всяка готова страница преди издание.',
    },
  },
  {
    name: { en: 'Engineering Blueprint', bg: 'Engineering Blueprint' },
    href: '/open-source/blueprint',
    kind: { en: 'Documentation and data', bg: 'Документация и данни' },
    profiles: ['general'],
    how: {
      en: 'A script checks every link, the manifest and the catalogue. Setup commands run in empty folders before they are published.',
      bg: 'Скрипт проверява всички връзки, манифеста и каталога. Командите за настройка се изпълняват в празни папки, преди да се публикуват.',
    },
  },
  {
    name: { en: 'Zone 32-19', bg: 'Zone 32-19' },
    href: '/work/zone-32-19',
    kind: { en: 'Community and commerce platform', bg: 'Платформа за общност и търговия' },
    profiles: ['fullstack', 'backend'],
    how: {
      en: 'Payments and migrations take the high-risk path, so every stage above applies.',
      bg: 'Плащанията и миграциите минават по пътя за висок риск, затова важат всички етапи по-горе.',
    },
  },
  {
    name: { en: 'Caelora', bg: 'Caelora' },
    href: '/work/caelora',
    kind: { en: 'Voxel game', bg: 'Вокселна игра' },
    profiles: ['game', 'creative'],
    how: {
      en: 'The rules of the game run without the engine, so agents can test them quickly. Visual work is judged by looking at it.',
      bg: 'Правилата на играта работят без енджина, затова агентите ги тестват бързо. Визуалната работа се оценява с поглед.',
    },
  },
  {
    name: { en: 'Malrynth', bg: 'Malrynth' },
    href: '/work/malrynth',
    kind: { en: 'Operating system', bg: 'Операционна система' },
    profiles: ['systems'],
    how: {
      en: 'A pinned toolchain, decision records for the boot contract, and a real boot in an emulator on every change.',
      bg: 'Инструменти на точна версия, записани решения за договора при зареждане и реално стартиране в емулатор при всяка промяна.',
    },
  },
  {
    name: { en: 'USS X Academy', bg: 'USS X Academy' },
    href: '/work/uss-x-academy',
    kind: { en: 'Education platform in production', bg: 'Учебна платформа в продукция' },
    profiles: ['fullstack', 'commercial'],
    how: {
      en: 'A live product: small changes, a written API contract and a person who approves every release.',
      bg: 'Работещ продукт: малки промени, писмен договор за API и човек, който одобрява всяко издание.',
    },
  },
  {
    name: { en: 'Stemini', bg: 'Stemini' },
    href: '/work/stemini',
    kind: { en: 'AI-assisted 3D printing', bg: '3D печат с помощта на AI' },
    profiles: ['ai', 'backend', 'creative'],
    how: {
      en: 'Model output is treated as untrusted. A person approves the cheap concept before the paid step.',
      bg: 'Резултатът от модела се приема за ненадежден. Човек одобрява евтината концепция преди платената стъпка.',
    },
  },
  {
    name: { en: 'KObait, the Arduino boat', bg: 'KObait, лодката с Arduino' },
    href: '/work/kobait',
    kind: { en: 'Embedded control', bg: 'Вградено управление' },
    profiles: ['embedded'],
    how: {
      en: 'Checks that run on a computer come first. A person does every step that moves hardware.',
      bg: 'Първо идват проверките, които вървят на компютър. Всяка стъпка, която задвижва хардуер, се прави от човек.',
    },
  },
  {
    name: {
      en: 'Client websites and an internal tool',
      bg: 'Клиентски сайтове и вътрешен инструмент',
    },
    kind: { en: 'Work without a public case study', bg: 'Работа без публичен проект в сайта' },
    profiles: ['commercial', 'fullstack'],
    how: {
      en: 'The same method, with the client’s content, design and data kept out of any shared record.',
      bg: 'Същият метод, като съдържанието, дизайнът и данните на клиента не влизат в никакви споделени записи.',
    },
  },
];

/* ---------- Coordination: made-up scenarios ---------- */

export const LANES = ['person', 'claude', 'codex', 'antigravity'] as const;
export type Lane = (typeof LANES)[number];
export interface Beat {
  lane: Lane;
  title: L;
  body: L;
  /** A made-up message or command, English like the files agents exchange. */
  packet?: string;
}

export const delegation: readonly Beat[] = [
  {
    lane: 'person',
    title: { en: 'I ask for a feature', bg: 'Аз искам нова функция' },
    body: {
      en: 'The sample shop needs a limit on login attempts. I set the goal and what must not change.',
      bg: 'Примерният магазин има нужда от лимит на опитите за вход. Задавам целта и какво не трябва да се променя.',
    },
  },
  {
    lane: 'claude',
    title: { en: 'Claude writes a bounded task', bg: 'Claude пише задача с ясни граници' },
    body: {
      en: 'The message names the files, the check that proves the result and the moment to stop and ask.',
      bg: 'Съобщението посочва файловете, проверката, която доказва резултата, и момента, в който се спира и се пита.',
    },
    packet: `to: codex
task: limit failed logins to 5 per 15 minutes
may change: api/auth/**, tests/auth/**
out of scope: session format, database schema
proof: npm test -- auth
stop and ask: if a schema change looks necessary`,
  },
  {
    lane: 'codex',
    title: {
      en: 'Codex accepts it in its own worktree',
      bg: 'Codex я приема в свое работно копие',
    },
    body: {
      en: 'A separate branch and folder. Nothing it does can touch the files Claude has open.',
      bg: 'Отделен клон и папка. Нищо от работата му не засяга файловете, които Claude е отворил.',
    },
    packet: 'git worktree add ../sample-shop-login-limit -b task/login-limit',
  },
  {
    lane: 'codex',
    title: { en: 'Codex builds and checks', bg: 'Codex реализира и проверява' },
    body: {
      en: 'It writes the limit and a test, and runs the agreed check.',
      bg: 'Написва лимита и тест и изпълнява уговорената проверка.',
    },
  },
  {
    lane: 'codex',
    title: { en: 'Codex reports back', bg: 'Codex се отчита' },
    body: {
      en: 'The report is short: branch, commit, check, and what it is not sure about.',
      bg: 'Отчетът е кратък: клон, къмит, проверка и онова, в което не е сигурен.',
    },
    packet: `to: claude
branch: task/login-limit
commit: a1b2c3d
proof: npm test -- auth, 14 passed
not sure: the counter resets when the server restarts`,
  },
  {
    lane: 'claude',
    title: { en: 'Claude reviews the diff', bg: 'Claude преглежда промяната' },
    body: {
      en: 'Claude reruns the check and reads the change. A report is a claim until then. It decides the restart problem matters and sends it back.',
      bg: 'Claude изпълнява проверката отново и прочита промяната. Дотогава отчетът е само твърдение. Решава, че проблемът при рестарт е важен, и връща задачата.',
    },
  },
  {
    lane: 'codex',
    title: { en: 'Codex fixes the one point', bg: 'Codex поправя посоченото' },
    body: {
      en: 'The counter moves to the store the shop already uses. The check passes again, with one more test.',
      bg: 'Броячът се премества в хранилището, което магазинът вече използва. Проверката минава отново с още един тест.',
    },
  },
  {
    lane: 'person',
    title: { en: 'I decide', bg: 'Аз решавам' },
    body: {
      en: 'I read the summary and the diff, then merge or not. No message between agents can do that for me.',
      bg: 'Прочитам обобщението и промяната и решавам дали да ги слея. Никое съобщение между агенти не може да го направи вместо мен.',
    },
  },
];

export const recovery: readonly Beat[] = [
  {
    lane: 'codex',
    title: { en: 'Codex is close to its limit', bg: 'Codex наближава лимита си' },
    body: {
      en: 'It stops while there is still room to write, and commits what it has to its branch.',
      bg: 'Спира, докато още има място за писане, и записва направеното в клона си.',
    },
  },
  {
    lane: 'codex',
    title: { en: 'It leaves one page', bg: 'Оставя една страница' },
    body: {
      en: 'The page holds facts that can be checked, not a summary of the conversation.',
      bg: 'На нея има факти, които могат да се проверят, а не резюме на разговора.',
    },
    packet: `# Handoff: export orders as CSV
- Goal and check: GET /orders.csv, npm test -- export
- Branch and last commit: task/csv-export, d4e5f6a
- Verified: 9 of 11 tests pass
- Failing: "keeps commas inside quotes" (2 cases)
- Did not work: joining fields by hand
- Next allowed action: use the CSV writer already in the project
- Needs a person: nothing`,
  },
  {
    lane: 'antigravity',
    title: { en: 'Antigravity picks it up', bg: 'Antigravity поема' },
    body: {
      en: 'It reads the page, then checks that the branch and the commit exist. The old conversation is not needed.',
      bg: 'Прочита страницата и после проверява дали клонът и къмитът съществуват. Старият разговор не е нужен.',
    },
    packet: `git switch task/csv-export
git rev-parse --short HEAD   # d4e5f6a, as written`,
  },
  {
    lane: 'antigravity',
    title: { en: 'It repeats the check first', bg: 'Първо повтаря проверката' },
    body: {
      en: 'Nine pass and two fail, as the page says. Only now does it trust the rest of it.',
      bg: 'Девет минават и два не минават, точно както пише. Едва сега се доверява на останалото.',
    },
  },
  {
    lane: 'antigravity',
    title: { en: 'It continues from the next action', bg: 'Продължава от следващото действие' },
    body: {
      en: 'It skips the approach that failed, uses the existing writer, and all eleven tests pass.',
      bg: 'Пропуска подхода, който не е проработил, използва наличния модул и всичките единадесет теста минават.',
    },
  },
  {
    lane: 'person',
    title: { en: 'I review one result', bg: 'Аз преглеждам един резултат' },
    body: {
      en: 'Two agents worked on it, and there is one branch to read.',
      bg: 'Работили са два агента, а за преглед има един клон.',
    },
  },
];

export const evidence: readonly { id: 'live' | 'simulated' | 'limit'; title: L; items: L[] }[] = [
  {
    id: 'live',
    title: { en: 'Tested with real agents', bg: 'Проверено с истински агенти' },
    items: [
      {
        en: 'Claude Code gives Codex a task, and Codex replies.',
        bg: 'Claude Code дава задача на Codex и Codex отговаря.',
      },
      {
        en: 'A message starts Antigravity in its command-line mode.',
        bg: 'Съобщение стартира Antigravity в режима му за команден ред.',
      },
      {
        en: 'A fresh Codex session continues from a handoff page.',
        bg: 'Нова сесия на Codex продължава от страница за предаване.',
      },
    ],
  },
  {
    id: 'simulated',
    title: { en: 'Tested only in simulation', bg: 'Проверено само със симулация' },
    items: [
      {
        en: 'Passing work on when a usage limit is reached. No real limit was used up for the test.',
        bg: 'Предаване на работата при достигнат лимит. За теста не е изчерпван истински лимит.',
      },
      {
        en: 'Expired messages, retries and several writers at once.',
        bg: 'Изтекли съобщения, повторни опити и няколко автора едновременно.',
      },
    ],
  },
  {
    id: 'limit',
    title: { en: 'Known limits', bg: 'Известни ограничения' },
    items: [
      {
        en: 'All agents run as the same user on one machine. A sender’s name is a label, not a proven identity.',
        bg: 'Всички агенти работят от името на един потребител на една машина. Името на подателя е етикет, а не доказана самоличност.',
      },
      {
        en: 'Messages arrive through session hooks. Codex runs a hook only after you trust it.',
        bg: 'Съобщенията пристигат през куки на сесията. Codex изпълнява кука само след като я одобрите.',
      },
      {
        en: 'An open Antigravity window does not receive messages. Only its command-line mode does.',
        bg: 'Отворен прозорец на Antigravity не получава съобщения. Получава ги само режимът за команден ред.',
      },
      {
        en: 'The mailbox is private. The task format, the handoff page and the worktree method are public.',
        bg: 'Пощенската кутия е частна. Форматът на задачата, страницата за предаване и методът с работни копия са публични.',
      },
    ],
  },
];
