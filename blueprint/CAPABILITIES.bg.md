# Подбран каталог на възможности

Списъкът е умишлено кратък. Всеки инструмент изисква локален преглед, точна версия, проверка на лиценза и тест за съвместимост с конкретния доставчик.

| Възможност | Предназначение | Доставчици | Цена и сигурност | Официален източник |
|---|---|---|---|---|
| Vercel Skills | Откриване, инсталиране и заключване на умения | Claude Code, Codex, Gemini CLI и други | Open-source CLI. Проверете съдържанието и телеметрията преди употреба. | [vercel-labs/skills](https://github.com/vercel-labs/skills) |
| Skillfish | Откриване между агенти, пакети и манифести за възстановяване | Множество CLI агенти | Open-source CLI. Проверете достъпа до GitHub и телеметрията преди употреба. | [knoxgraeme/skillfish](https://github.com/knoxgraeme/skillfish) |
| Gitleaks | Сканиране за тайни | Всеки локален workflow | Предпочитайте локално сканиране. Не качвайте частен код към хоствани скенери. | [gitleaks/gitleaks](https://github.com/gitleaks/gitleaks) |
| OSV-Scanner | Проверка на зависимости | Всеки проект | Сканирайте lockfile-ите и записвайте версията и източника на проверката. | [google/osv-scanner](https://github.com/google/osv-scanner) |
| Playwright | Браузърна и end-to-end проверка | Уеб проекти | Използвайте синтетични акаунти и изолирани браузъри. Не прикачвайте личен профил. | [microsoft/playwright](https://github.com/microsoft/playwright) |
| axe-core | Автоматизирани проверки за достъпност | Уеб проекти | Резултатите са сигнал и се допълват с проверки от клавиатура и screen reader. | [dequelabs/axe-core](https://github.com/dequelabs/axe-core) |
| Sculta | Бързо детерминирано параметрично 3D моделиране на твърди повърхности (CLI и MCP) | Профил за 3D продукция по избор | GPL-3.0-or-later. Компилирайте от проверен commit с `serde_json >= 1.0.157`; винаги използвайте `--no-fs` (CLI) или `--root` (MCP). Ограничението на пътя не е OS sandbox. | [wrong-nebula/sculta](https://github.com/wrong-nebula/sculta) |
| Blender LTS и Blender Lab MCP | Общо 3D моделиране, PBR текстури, Rigify и Cycles/EEVEE рендериране | Headless Python CLI или интерактивен MCP | GPL-3.0-or-later. Предпочитайте headless `blender --background --python` за детерминирани задачи и Blender Lab MCP за интерактивен преглед; не пускайте дублиращи се Blender MCP сървъри. | [blender.org](https://www.blender.org/lab/mcp-server/) |
| trimesh | Програмен анализ на 3D мрежи, топология и колизионни обвивки | Python процеси | MIT. Изпълнявайте в изолирана виртуална среда. | [mikedh/trimesh](https://github.com/mikedh/trimesh) |
| Khronos glTF Validator | Валидация на glTF 2.0 / GLB геометрия и аксесори | Уеб и гейм процеси | Apache-2.0. Изисквайте нула грешки преди интеграция. | [KhronosGroup/glTF-Validator](https://github.com/KhronosGroup/glTF-Validator) |
| glTF Transform и meshoptimizer | Квантизация, WebP текстури и компресия на GLB | Уеб и гейм процеси | MIT. Подбирайте компресията според средата: `KHR_mesh_quantization` + `EXT_texture_webp` при строг CSP без `wasm-unsafe-eval`, и `EXT_meshopt_compression` при поддръжка на WASM/native декодер. | [donmccurdy/glTF-Transform](https://github.com/donmccurdy/glTF-Transform) |
| TripoSR / TripoSG (локален AI по избор) | Локална 3D реконструкция от референтно изображение | Профил за локален AI-3D по избор | MIT код и тегла (`safetensors` с предимство). Изолирани Python среди за всеки модел, последователно изпълнение на GPU задачи и отделна проверка на лицензите на кода и теглата. | [VAST-AI-Research/TripoSG](https://github.com/VAST-AI-Research/TripoSG) |

Публичният blueprint не инсталира тези инструменти и не твърди, че са безопасни по подразбиране. Използвайте актуалната документация и проверен локален манифест.
