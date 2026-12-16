# Ръководство за настройка

[English](SETUP.md)

Тук е описано как да използвате инженерните правила (`CLAUDE.md`) с Claude
Code, OpenAI Codex или Google Antigravity: в нов проект, в хранилище, което
вече има инструкции, или като лична настройка за всички проекти.

Предпочитате агентът да го направи? [Страницата за
настройка](https://nikolay-georgiev.dev/bg/open-source/setup) съставя един
промпт според вашия агент, система, проект и обхват.

## Какво получавате

`CLAUDE.md` е обикновен Markdown файл с правила за работа на AI агент за
програмиране: инженерни принципи, йерархия на доказателствата, работен процес
според риска, правила за Git, тестване, сигурност и документация. Агентът го
чете като контекст. Това са насоки, а не задължителна конфигурация: файлът не
инсталира нищо, не дава достъп до модели, не променя права и не настройва
други инструменти.

## Изберете колко да приложите

| Ниво                        | Какво добавяте                                                                                                                         | Кога да го изберете                                   |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| **Основно (Core)**          | Файла с правилата и входния файл, който агентът чете                                                                                    | Искате по-добра отправна точка още днес               |
| **Стандартно (Standard)**   | Основното плюс [профилите](PROFILES.md), [работните процеси](WORKFLOWS.md) и [манифест на възможностите](MANIFEST.example.json)         | В хранилището работят няколко души или агенти         |
| **Разширено (Advanced)**    | Стандартното плюс [шаблона за знания](modules/knowledge-template/README.bg.md) и инструменти, които преглеждате един по един            | Работата продължава много сесии и решенията се губят  |

Ниво „пълна среда“ няма. Пощенската кутия, супервайзорът и таблото на автора са
частни и не са част от това хранилище.

## Какво ви трябва

**Git** и един от поддържаните агенти, инсталиран и с вход в акаунт.
Използвайте официалната команда за вашата система. Тези команди изтеглят и
изпълняват инсталатора на самия доставчик, затова първо отворете
страницата по връзката, ако предпочитате друг начин.

| Агент              | macOS, Linux, WSL                                                   | Windows PowerShell                                                                        | Проверка           | Официално ръководство                                          |
| ------------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------ | -------------------------------------------------------------- |
| Claude Code        | `curl -fsSL https://claude.ai/install.sh \| bash`                   | `irm https://claude.ai/install.ps1 \| iex`                                                | `claude --version` | [Setup](https://code.claude.com/docs/en/setup)                 |
| OpenAI Codex       | `curl -fsSL https://chatgpt.com/codex/install.sh \| sh`             | `powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 \| iex"` | `codex --version`  | [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)          |
| Google Antigravity | `curl -fsSL https://antigravity.google/cli/install.sh \| bash`      | `irm https://antigravity.google/cli/install.ps1 \| iex`                                   | `agy --version`    | [Antigravity](https://antigravity.google/docs/install?tab=cli) |

Влезте в акаунта си през самия агент: стартирайте `claude` или `codex` и
следвайте указанията или изпълнете `agy login`. Никога не поставяйте парола
или ключ във файл на проекта или в промпт. Claude Code изисква платен план,
акаунт в Console или поддържан облачен доставчик.

Под Windows [Git for Windows](https://git-scm.com/downloads/win) дава на Claude
Code и инструмента Bash; без него Claude Code използва PowerShell.

## Къде всеки агент търси инструкции

| Агент       | В проекта                                                                                | Лична настройка       | Бележки                                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Claude Code | `./CLAUDE.md` или `./.claude/CLAUDE.md`; бележки само за вас в `./CLAUDE.local.md`        | `~/.claude/CLAUDE.md` | Включва друг файл с ред `@path`. Чете сам `AGENTS.md` само когато няма `CLAUDE.md`.                                   |
| Codex       | `AGENTS.md` във всяка папка от корена на хранилището до тази, в която стартирате         | `~/.codex/AGENTS.md`  | Няма документиран синтаксис за включване. Ограничението по подразбиране за всички файлове общо е 32 KiB.              |
| Antigravity | `AGENTS.md` или `GEMINI.md` от работната папка нагоре до корена на хранилището           | `~/.gemini/AGENTS.md` | Чете и `.agents/rules/*.md`. Всеки файл трябва да има `trigger` във frontmatter, иначе се пропуска без предупреждение. |

Източници: [паметта на Claude Code](https://code.claude.com/docs/en/memory),
[AGENTS.md в Codex](https://learn.chatgpt.com/docs/agent-configuration/agents-md),
[правилата в Antigravity](https://antigravity.google/docs/rules). Проверени на
16.12.2026 г. Gemini CLI е по-стар, отделен продукт със собствени настройки;
вижте [GEMINI.example.md](GEMINI.example.md).

## 1. Вземете файловете

Клонирайте хранилището **до** проекта си, а не вътре в него, и изберете точна
ревизия. `v2.0.0` е последното издание с етикет; на същото място може да
сложите и пълен хеш на къмит.

```bash
git clone https://github.com/macmma322/engineering-blueprint.git
git -C engineering-blueprint checkout v2.0.0
```

Прочетете `CLAUDE.md`, преди да го използвате. Той ще насочва агента ви във
всяка сесия.

**Трябва ви само единият файл?** Изтеглете го или използвайте бутона **Изтегли
CLAUDE.md** на <https://nikolay-georgiev.dev/bg/open-source>:

```bash
# macOS, Linux, WSL
curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o engineering-blueprint.md
```

```powershell
# Windows PowerShell
Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile engineering-blueprint.md
```

## 2. Използвайте го в нов проект

Изпълнете командите от корена на проекта. Те никога не презаписват
съществуващ файл.

**Само Claude Code:**

```bash
# macOS, Linux, WSL
if [ -e CLAUDE.md ]; then
  echo "CLAUDE.md already exists: follow step 3 instead."
else
  curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o CLAUDE.md
fi
```

```powershell
# Windows PowerShell
if (Test-Path CLAUDE.md) {
  Write-Host "CLAUDE.md already exists: follow step 3 instead."
} else {
  Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile CLAUDE.md
}
```

**Codex, Antigravity или няколко агента:** сложете същите правила в
`AGENTS.md`, който Codex и Antigravity четат директно, и нека `CLAUDE.md` го
включва. Правилата са в един файл и агентите не може да се разминат. Командите
използват клонираното хранилище от стъпка 1.

```bash
# macOS, Linux, WSL
[ -e AGENTS.md ] || cp ../engineering-blueprint/CLAUDE.md AGENTS.md
[ -e CLAUDE.md ] || printf '@AGENTS.md\n' > CLAUDE.md
```

```powershell
# Windows PowerShell
if (-not (Test-Path AGENTS.md)) { Copy-Item ../engineering-blueprint/CLAUDE.md AGENTS.md }
if (-not (Test-Path CLAUDE.md)) { Set-Content CLAUDE.md '@AGENTS.md' -Encoding ascii }
```

Пропуснете реда за `CLAUDE.md`, ако никой не използва Claude Code.

След това попълнете **раздел 0**: заменете всяко `<PLACEHOLDER>` с името на
проекта, стека, основния клон за интеграция и точните команди за стартиране,
тестване и компилиране. Изтрийте разделите, които не ви трябват. Добавете
файловете в Git, за да работи целият екип по едни и същи правила.

## 3. Добавете го към хранилище, което вече има инструкции

Запазете своите файлове и сложете общите правила до тях. Така правилата на
проекта остават ваши, а общите лесно се обновяват.

**Само Claude Code:**

```bash
# macOS, Linux, WSL
mkdir -p .claude
curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o .claude/engineering-blueprint.md
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .claude | Out-Null
Invoke-WebRequest https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -OutFile .claude/engineering-blueprint.md
```

Добавете един ред в съществуващия си `CLAUDE.md`, извън блок с код:

```text
@.claude/engineering-blueprint.md
```

**Codex, Antigravity или няколко агента:** използвайте една обща папка.

```bash
# macOS, Linux, WSL
mkdir -p .agents
[ -e .agents/engineering-blueprint.md ] || cp ../engineering-blueprint/CLAUDE.md .agents/engineering-blueprint.md
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .agents | Out-Null
if (-not (Test-Path .agents/engineering-blueprint.md)) { Copy-Item ../engineering-blueprint/CLAUDE.md .agents/engineering-blueprint.md }
```

После добавете съответния ред във всеки входен файл:

- `CLAUDE.md`: `@.agents/engineering-blueprint.md`
- `AGENTS.md`: двете изречения от [AGENTS.example.md](AGENTS.example.md), с
  които искате от агента да прочете файла. Codex няма синтаксис за включване,
  затова поискайте потвърждение в стъпка 6.

Накрая направете същите три проверки за всеки агент:

1. Изтрийте **раздел 0** от копираните правила; вашият файл вече описва
   проекта.
2. Прочетете двата файла за противоречия. Ако две правила си противоречат,
   агентът може да следва което и да е от тях, затова оставете това, което
   имате предвид, и изтрийте другото.
3. Правилата във вашия файл трябва изрично да казват, когато отменят общите,
   например „Използвай Yarn, не npm, въпреки общите правила.“

Пример за кратък файл на проект, който включва правилата, има в
[`examples/CLAUDE.project-example.md`](examples/CLAUDE.project-example.md).

## 4. Направете го личната си настройка

Така правилата важат за всеки проект на машината ви заедно със собствения файл
на проекта. Стъпката променя файл на ниво потребител, затова първо вижте какво
има в него. Командите никога не заменят съществуващ файл.

**Claude Code:**

```bash
# macOS, Linux, WSL
mkdir -p ~/.claude
if [ -e ~/.claude/CLAUDE.md ]; then
  curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o ~/.claude/engineering-blueprint.md
  echo "Add this line to ~/.claude/CLAUDE.md: @~/.claude/engineering-blueprint.md"
else
  curl -fsSL https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md -o ~/.claude/CLAUDE.md
fi
```

```powershell
# Windows PowerShell
$dir = Join-Path $env:USERPROFILE '.claude'
New-Item -ItemType Directory -Force $dir | Out-Null
$url = 'https://raw.githubusercontent.com/macmma322/engineering-blueprint/main/CLAUDE.md'
if (Test-Path (Join-Path $dir 'CLAUDE.md')) {
  Invoke-WebRequest $url -OutFile (Join-Path $dir 'engineering-blueprint.md')
  Write-Host "Add this line to $dir\CLAUDE.md: @~/.claude/engineering-blueprint.md"
} else {
  Invoke-WebRequest $url -OutFile (Join-Path $dir 'CLAUDE.md')
}
```

**Codex** чете `~/.codex/AGENTS.md` (или папката в `CODEX_HOME`), а
**Antigravity** чете `~/.gemini/AGENTS.md`. Изпълнете реда за агента, който
използвате, от папката, в която е клонираното хранилище:

```bash
# macOS, Linux, WSL
mkdir -p ~/.codex && { [ -e ~/.codex/AGENTS.md ] || cp engineering-blueprint/CLAUDE.md ~/.codex/AGENTS.md; }
mkdir -p ~/.gemini && { [ -e ~/.gemini/AGENTS.md ] || cp engineering-blueprint/CLAUDE.md ~/.gemini/AGENTS.md; }
```

```powershell
# Windows PowerShell
foreach ($dir in "$HOME/.codex", "$HOME/.gemini") {
  New-Item -ItemType Directory -Force $dir | Out-Null
  if (-not (Test-Path "$dir/AGENTS.md")) { Copy-Item engineering-blueprint/CLAUDE.md "$dir/AGENTS.md" }
}
```

Ако файлът вече съществува, нищо не се копира: пренесете ръчно разделите,
които искате.

В личния файл оставете раздел 0 за общи предпочитания или го изтрийте;
подробностите за конкретен проект са място в неговия собствен файл.

**Няколко проекта?** Пазете едно клонирано хранилище на една ревизия, задайте
личната настройка веднъж и дайте на всяко хранилище кратък файл с неговите
факти и команди.

## 5. Добавете профили и възможности (стандартно и разширено ниво)

Копирайте само това, което ще използвате. Изпълнете от корена на проекта:

```bash
# macOS, Linux, WSL
mkdir -p .agents/blueprint
for f in PROFILES.md WORKFLOWS.md MANIFEST.example.json; do
  [ -e ".agents/blueprint/$f" ] || cp "../engineering-blueprint/$f" .agents/blueprint/
done
```

```powershell
# Windows PowerShell
New-Item -ItemType Directory -Force .agents/blueprint | Out-Null
foreach ($f in 'PROFILES.md', 'WORKFLOWS.md', 'MANIFEST.example.json') {
  if (-not (Test-Path ".agents/blueprint/$f")) { Copy-Item "../engineering-blueprint/$f" .agents/blueprint/ }
}
```

- В `PROFILES.md` оставете разделите, които таблицата в началото посочва за
  вашия вид проект, и изтрийте останалите.
- Не включвайте тези файлове автоматично. Добавете един ред във входния файл:
  "Read the matching section of `.agents/blueprint/PROFILES.md` before work in
  that area." Текст, който се зарежда във всяка сесия, отнема внимание във
  всяка сесия.
- Запишете всеки външен инструмент в манифеста, преди някой да го инсталира.
  [Каталогът на възможностите](CAPABILITIES.bg.md) е списък с отправни точки, а
  не рецепта за инсталиране на всичко.

За разширеното ниво следвайте
[шаблона за знания](modules/knowledge-template/README.bg.md). В него има схеми,
примери и фрагменти за куки, но няма готова среда за изпълнение.

## 6. Проверете дали е зареден

Започнете нова сесия в проекта, после:

| Агент       | Проверка                                                                                                                                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Claude Code | Изпълнете `/context`. Файлът с правилата или файлът, който го включва, се вижда под **Memory files**. Разрешете включването на файл извън проекта, когато бъдете попитани.                                        |
| Codex       | Изпълнете `codex --ask-for-approval never "List the instruction sources you loaded."` или задайте същия въпрос в сесия. Ако вашият `AGENTS.md` само сочи към правилата, поискайте едно правило от тях.            |
| Antigravity | Няма документирана команда, която показва заредените правила. Попитайте кои файлове с инструкции важат за работната папка, а после поискайте едно правило от тях.                                                 |

Агент, който казва само „да“, не е доказал нищо. Поискайте да цитира правило и
да посочи файла.

## Как да го пригодите

- **Пазете го кратък.** Всеки ред се чете във всяка сесия. Целете се под около
  200 реда на файл и изтрийте това, което екипът ви не използва.
- **Бъдете конкретни.** „Пусни `npm test -- --run` преди commit“ се спазва
  по-надеждно от „тествай кода“.
- **Разделяйте по области**, когато проектът порасне: `.claude/rules/*.md` за
  Claude Code, `.agents/rules/*.md` за Antigravity, `AGENTS.md` в подпапката за
  Codex.
- **Лични бележки** за едно хранилище сложете в `CLAUDE.local.md` и го
  добавете в `.gitignore`.
- Когато правило се окаже грешно, променете файла, а не промпта си.

## Как да го обновявате

- **Клонирано хранилище:** `git -C engineering-blueprint fetch --tags`,
  прочетете [историята на промените](CHANGELOG.md), преминете на новия етикет
  или къмит и го сравнете с вашето копие (`git diff --no-index`). Вземете
  промените, които искате.
- **Копиран файл:** копирайте го отново само ако не сте го редактирали; иначе
  първо сравнете. Затова в стъпка 3 собствените ви правила стоят в отделен
  файл.

## Как да го премахнете

Всичко дотук са текстови файлове на известни места, затова е достатъчно да ги
премахнете:

1. В проект: върнете назад къмита, с който сте ги добавили. Ако още няма
   къмит, изтрийте само файловете, които сте добавили: `AGENTS.md` или
   `CLAUDE.md`, ако са създадени в стъпка 2, `.claude/engineering-blueprint.md`,
   `.agents/engineering-blueprint.md` и `.agents/blueprint/`. После премахнете
   реда, който сочи към тях.
2. При лична настройка: изтрийте копирания файл или реда, който сте добавили, в
   `~/.claude`, `~/.codex` или `~/.gemini`.
3. Започнете нова сесия и повторете стъпка 6. Правилата не бива да се виждат.

Премахването на правилата не премахва агента. Claude Code има документирани
[стъпки за деинсталиране](https://code.claude.com/docs/en/setup#uninstall-claude-code);
за останалите използвайте официалното ръководство по-горе.

## Отстраняване на проблеми

| Проблем                                         | Какво да проверите                                                                                                                                                                                  |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Агентът не спазва правилата                     | Повторете стъпка 6. Ако файлът липсва, проверете името (под Linux и macOS главните букви имат значение) и че сте стартирали агента в папката на проекта или под нея.                                  |
| Включването с `@path` не работи                 | То работи само в Claude Code. Редът не бива да е в обратни кавички или в блок с код, а пътят е относителен спрямо файла, в който е. Разрешете външните включвания, когато бъдете попитани.            |
| Codex зарежда само част от правилата            | Всички файлове `AGENTS.md` споделят едно ограничение за размер (`project_doc_max_bytes`). Съкратете ги, преди да го увеличавате.                                                                      |
| Codex пренебрегва `AGENTS.md`                   | Проверете за `AGENTS.override.md` в същата папка: той има предимство.                                                                                                                                |
| Antigravity пренебрегва файл в `.agents/rules`  | Във frontmatter трябва да има `trigger: always_on`, `model_decision`, `glob` или `manual`. Вижте [примера](examples/antigravity-rule.example.md).                                                     |
| Две правила си противоречат                     | Изтрийте едното. Когато инструкциите не са съгласувани, агентът може да следва което и да е.                                                                                                          |
| `claude` не се разпознава                       | Отворете нов терминал след инсталацията. После вижте [Troubleshoot installation](https://code.claude.com/docs/en/troubleshoot-install). `claude doctor` показва диагностика, без да променя нищо.    |
| PowerShell не разпознава `irm` или `&&`         | Намирате се в CMD, а не в PowerShell, или обратното. Използвайте командата за вашата обвивка.                                                                                                        |
| Изтеглянето не става                            | Проверете дали `raw.githubusercontent.com` е достъпен или използвайте бутона за изтегляне на сайта.                                                                                                  |

## Как да допринесете

Issues и pull requests са добре дошли в
<https://github.com/macmma322/engineering-blueprint>. Най-лесно се приемат
малки, конкретни промени с обяснение; преди голяма преработка отворете issue.
Във файла не бива да има лични данни, лични пътища или правила, специфични за
конкретен проект.

## Лиценз

Правилата са публикувани под [лиценз MIT](LICENSE). Можете да ги използвате,
копирате, променяте, обединявате, публикувате, разпространявате,
сублицензирате и продавате, в лична или търговска работа, стига бележката за
авторското право и текстът на лиценза да останат със съществените части, които
използвате. Предоставят се без никаква гаранция.
