# Работа с няколко устройства

Как няколко машини споделят трайни знания безопасно и как се настройва едно устройство. Синхронизира се само частното хранилище за знания. Хранилищата с код, кеширането, данните за достъп и конфигурацията на устройството не се синхронизират.

> **Статус.** Поведението при няколко устройства е проверено само със **симулирани** устройства: независими локални клонове плюс празно (bare) отдалечено хранилище. Само една физическа работна станция е изпитана докрай. Разглеждайте стъпките за Windows и Linux по-долу като пример за преглед, не като изпитан инсталатор. Вижте [SECURITY-AND-LIMITATIONS](SECURITY-AND-LIMITATIONS.bg.md).

## Модел на синхронизация

| Правило | Подробности |
|---|---|
| **Едно частно Git хранилище** | Само трайни записи: регистър, дневник на решенията, прегледи на документацията, сесии, описания на устройства. Проверете, че е частно, **преди първия push**. |
| **Само fast-forward** | Синхронизацията изтегля (fetch) и после обновява с `merge --ff-only`. Никога не прави force-push и не пренаписва историята. |
| **Само добавяне, уникални файлове** | Сесии, устройства, решения, събития за решения и прегледи на документацията се пишат веднъж под уникални имена, така че устройствата рядко засягат един и същ файл. |
| **Проверка преди commit** | Забранени имена на файлове, бинарни файлове, невалиден JSON, нарушения на схемата, шаблони за тайни и (ако е инсталиран) `gitleaks detect --no-git --redact` блокират commit. |
| **Офлайн опашка** | При проблем с мрежата или автентикацията чакащите промени се записват в локален манифест на опашка и се опитват отново по-късно. Нищо не се губи. Проверено: офлайн, после връщане на мрежата отчита `synced`. |
| **Разминаване** | Ако историите са се разделили, локалните файлове се запазват, върху свежата отдалечена база се преиграват само валидирани уникални записи само с добавяне, а всяка редакция на **споделен** файл се записва като явен **запис за конфликт** за човек. Никога не се решава автоматично. |
| **Hooks изключени по време на синхронизация** | Git командите се изпълняват с `core.hooksPath`, сочещ към изключена папка, така че отдалечено съдържание не може да изпълни код. |
| **Никога pull в непочистени клонове за разработка** | Синхронизацията засяга само хранилището за знания. Не изтегля в клоновете на проектите. Bootstrap и прилагането на възможности отказват да пишат в непочистено дърво. |
| **Тайните никога не се синхронизират** | Конфигурацията на устройството, локалните пътища, данните за достъп и ключовете остават на устройството. Всяко устройство се автентикира със собствен SSH ключ или мениджър на идентификационни данни. Никога не копирайте ключове между устройства. |
| **Уникален ид на устройство** | Дайте на всяко устройство собствен `device_id` в локалната му конфигурация. |

Commit-ите използват noreply идентичност.

## Структура на всяко устройство

```text
~/.ks/
  knowledge.json                  конфигурация на устройството (ид, пътища); никога не се комитва
  knowledge.local-projects.json   пътищата до клоновете на това устройство за всеки регистриран проект
  knowledge-base/                 клон на ЧАСТНОТО хранилище за знания
  venv-graphify/                  изолирана, фиксирана инсталация на Graphify
  runtime/<commit>/               инструментите за знания при прегледан commit
  runtime/CURRENT                 активният commit (връщане назад: запишете предишния ид)
  bin/ks.py                       стартер (по подразбиране --config към ~/.ks/knowledge.json)
  cache/                          графи, лизинги на сесии, логове (за изхвърляне)
  backups/<batch>/                обратими пакети промени с манифест
```

## Windows (PowerShell)

```powershell
# 1. Фиксиран Graphify. Сравнете хеша на wheel с прегледания ПРЕДИ инсталиране.
python -m pip download graphifyy==0.9.124 --no-deps --only-binary=:all: -d $HOME\.ks\dl
(Get-FileHash $HOME\.ks\dl\graphifyy-0.9.124-py3-none-any.whl).Hash
uv venv $HOME\.ks\venv-graphify --python 3.14
uv pip install --python $HOME\.ks\venv-graphify $HOME\.ks\dl\graphifyy-0.9.124-py3-none-any.whl

# 2. Среда за изпълнение при прегледан commit, от клон на вашето частно хранилище за средата
$sha = git rev-parse --short=12 HEAD
New-Item -ItemType Directory -Force $HOME\.ks\runtime\$sha | Out-Null
git archive HEAD RUNTIME_DIR | tar -x -C $HOME\.ks\runtime\$sha     # RUNTIME_DIR съдържа инструментите за знания
Set-Content -NoNewline $HOME\.ks\runtime\CURRENT $sha
# копирайте стартера и скрипта за планиране в $HOME\.ks\bin\

# 3. Хранилище за знания (частно). Проверете видимостта ПРЕДИ какъвто и да е push.
gh repo view OWNER/KNOWLEDGE-REPO --json visibility        # трябва да е PRIVATE
git clone https://github.com/OWNER/KNOWLEDGE-REPO $HOME\.ks\knowledge-base
git -C $HOME\.ks\knowledge-base config user.email "YOUR-NOREPLY-ADDRESS"

# 4. Конфигурация на устройството: копирайте config\knowledge.example.json в $HOME\.ks\knowledge.json и задайте
#    device.device_id (уникален за всяко устройство), knowledge_repo.local_path, cache.root_path и
#    graphify.binary ($HOME\.ks\venv-graphify\Scripts\graphify.exe). Оставете "projects": [].

# 5. Регистрирайте клоновете на това устройство (идентичността идва от общия регистър)
python $HOME\.ks\bin\ks.py project adopt --path $HOME\work\my-app     # свързва, ако вече е регистриран
python $HOME\.ks\bin\ks.py doctor

# 6. Hooks на доставчиците (първо архивирайте настройките им) и по желание планирана задача.
```

## Linux (bash)

```bash
# 1. Фиксиран Graphify. Сравнете хеша на wheel с прегледания ПРЕДИ инсталиране.
python3 -m pip download graphifyy==0.9.124 --no-deps --only-binary=:all: -d ~/.ks/dl
sha256sum ~/.ks/dl/graphifyy-0.9.124-py3-none-any.whl
uv venv ~/.ks/venv-graphify --python 3.14
uv pip install --python ~/.ks/venv-graphify ~/.ks/dl/graphifyy-0.9.124-py3-none-any.whl

# 2. Среда за изпълнение при прегледан commit, от клон на вашето частно хранилище за средата
sha=$(git rev-parse --short=12 HEAD)
mkdir -p ~/.ks/runtime/"$sha"
git archive HEAD RUNTIME_DIR | tar -x -C ~/.ks/runtime/"$sha"
printf %s "$sha" > ~/.ks/runtime/CURRENT
# копирайте стартера и скрипта за планиране в ~/.ks/bin/

# 3. Хранилище за знания (частно). Проверете видимостта ПРЕДИ какъвто и да е push.
gh repo view OWNER/KNOWLEDGE-REPO --json visibility        # трябва да е PRIVATE
git clone https://github.com/OWNER/KNOWLEDGE-REPO ~/.ks/knowledge-base
git -C ~/.ks/knowledge-base config user.email "YOUR-NOREPLY-ADDRESS"

# 4. Конфигурация на устройството: копирайте config/knowledge.example.json в ~/.ks/knowledge.json и задайте
#    уникален device.device_id, knowledge_repo.local_path, cache.root_path и
#    graphify.binary (~/.ks/venv-graphify/bin/graphify). Оставете "projects": [].

# 5. Регистрирайте клоновете на това устройство
python3 ~/.ks/bin/ks.py project adopt --path ~/work/my-app
python3 ~/.ks/bin/ks.py doctor

# 6. Таймер по желание: подгответе единиците, прегледайте ги, после ги включете
python3 ~/.ks/bin/ks.py stage-systemd --target-dir ~/.config/systemd/user
systemctl --user daemon-reload && systemctl --user enable --now ks-sync.timer
```

## Hooks на доставчиците

Първо архивирайте настройките на доставчика и слейте до съществуващите hooks.

- **Claude Code**: изпълнявайте `ks hook --provider claude --event SessionStart|Stop|SessionEnd` с таймаут 30 секунди, както в [`../adapters/claude-hooks.example.json`](../adapters/claude-hooks.example.json). Чете собствения ид на сесията и работната папка от payload.
- **Codex CLI** има куки `SessionStart`, `Stop` и `SessionEnd`, които се изпълняват едва след като ги прегледате и одобрите ([Codex hooks](https://learn.chatgpt.com/codex/hooks)). `SessionEnd` разполага най-много с три секунди, затова нека прави само един кратък локален запис. Където куките не са одобрени, например при нова настройка на `codex exec`, сесиите приключват с изтичане на лизинга. Алтернативата с изрична обвивка е в [`../adapters/codex-wrapper.md`](../adapters/codex-wrapper.md).
- **Gemini CLI**: непроверено. Вижте [`../adapters/gemini-hooks.example.json`](../adapters/gemini-hooks.example.json) и списъка с ограничения.

## Връщане назад

- Среда за изпълнение: запишете предишния commit ид в `runtime/CURRENT`.
- Настройки на доставчици, умения, добавки: възстановете от манифеста на архива на пакета промени (първо преглед, после прилагане).
- Планировчик: премахнете задачата или изключете таймера.
- Всичко в `~/.ks` може да се изтрие. Частното хранилище за знания пази трайните записи.
