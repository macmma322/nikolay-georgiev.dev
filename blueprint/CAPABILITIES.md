# Capability catalogue

[Български](CAPABILITIES.bg.md)

The tools, skills and services the maintainer uses, has tried or has rejected
around this blueprint. It is a reviewed record of one workstation, not a
shopping list: the blueprint works with none of them installed.

The tables are generated from
[`catalogue/capabilities.json`](catalogue/capabilities.json), which also holds
the providers, operating systems, cost model, review date and install
availability of each entry. Edit that file, then run
`python scripts/render_capabilities.py`. A searchable version is at
<https://nikolay-georgiev.dev/open-source/capabilities>.

## How to read the status

| Status | Meaning |
|---|---|
| Used in production | Part of something that real visitors or users reach |
| Used during development | Part of the maintainer's regular work |
| Installed and qualified | Installed and tested, used when a task calls for it |
| Available on demand | Set up or fetched for a single task |
| Admitted, not installed | Reviewed and approved, waiting for a task that needs it |
| Candidate | Promising, with an open question |
| Reference only | Read for ideas, not run |
| Rejected or redundant | Reviewed and turned down, with the reason |
| Awaiting verification | Reviewed, final approval still open |

"Not published" in the license column marks private tooling. It is listed so
the method makes sense, and it cannot be downloaded.

## Before you install anything

- Pin an exact version or commit, and record it in a manifest like
  [`MANIFEST.example.json`](MANIFEST.example.json).
- Read the license for your own use. "Source-available" and "free" are not the
  same as open source.
- Read the text of a skill before you enable it: it becomes an instruction to
  your agent. Check its telemetry and network access.
- Sculta: build from a reviewed commit with `serde_json >= 1.0.157` and use
  `--no-fs` (CLI) or a project-scoped `--root` (MCP). Its path guard is not an
  operating-system sandbox.
- Image-to-3D models: check the license of the code and of the weights
  separately, isolate each Python environment and run one GPU job at a time.
- Web delivery of 3D files: where the content security policy forbids
  `wasm-unsafe-eval`, use `KHR_mesh_quantization` and `EXT_texture_webp`
  instead of meshopt or Draco compression.

<!-- catalogue:start -->

## AI providers

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/overview) | Coding agent for the terminal, desktop app and editors. Reads CLAUDE.md, and AGENTS.md when no CLAUDE.md exists. | Used during development | Anthropic commercial terms | Needs a paid plan, a Console account or a supported cloud provider. Model work runs on the provider’s servers. |
| [OpenAI Codex CLI](https://learn.chatgpt.com/docs/codex/cli) | OpenAI’s coding agent. Reads AGENTS.md from the global folder and then from the repository root down to the working directory. | Used during development | Apache-2.0 (CLI) | The CLI is open source; the hosted models are not. User hooks run only after you review and trust them. |
| [Google Antigravity](https://antigravity.google/docs) | Google’s agentic editor and the agy command line. Reads AGENTS.md or GEMINI.md, plus modular rules in .agents/rules. | Installed and qualified | Google terms of service | In my tests a headless run could not use the shell, so it relays messages but does not implement unattended tasks. A rule file without valid frontmatter is dropped silently. |
| [Gemini CLI](https://geminicli.com/docs/cli/gemini-md/) | Google’s earlier terminal agent, replaced by the Antigravity CLI in June 2026. Its GEMINI.md still loads in Antigravity. | Rejected or redundant | Apache-2.0 | Its settings, skill folders and MCP configuration differ from Antigravity. Do not copy one setup onto the other. |

## Knowledge and persistent context

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Knowledge template](https://github.com/macmma322/engineering-blueprint/tree/main/modules/knowledge-template) | Schemas, example records and hook fragments for keeping decisions and handoffs as small, reviewable files. | Available on demand | MIT | A template, not a program: you provide the storage, the schedule and the review. |
| [Graphify](https://github.com/Graphify-Labs/graphify) 0.9.124 | Builds a graph of a codebase so an agent can ask where something lives before it opens whole files. | Used during development | Apache-2.0 | A graph is an index, not proof. Check the cited file and revision before you rely on an answer. |
| Knowledge lifecycle (ks) | My command-line runtime around Graphify: project registry, bounded queries, decision records, checkpoints and recovery. | Used during development | Not published | Private and tied to my workstation. The public knowledge template describes the same record model. |
| [Decision records](https://github.com/macmma322/engineering-blueprint/blob/main/modules/knowledge-template/docs/KNOWLEDGE-LIFECYCLE.md) | Accepted choices are written down with their reason, so the next session does not reopen them. | Used during development | MIT | Only useful while they are kept current: a replaced decision must say what replaced it. |
| [Structured handoffs](https://github.com/macmma322/engineering-blueprint/blob/main/modules/knowledge-template/examples/handoff.example.json) | A bounded record of the goal, the branch, what is verified and the next allowed action, so another session can continue. | Used during development | MIT | The receiving agent must still check the branch and rerun the tests. A handoff is a claim, not evidence. |

## Agent coordination

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| Agent mailbox | Durable messages, tasks and acknowledgements between Claude Code, Codex and Antigravity in a local SQLite file. No server and no background process. | Installed and qualified | Not published | Trusts everything that runs as the same operating-system user; identities are not signed. Messages are treated as untrusted input. |
| Task supervisor | Queues tasks with an acceptance check, records who owns each one and prepares a transfer when a provider runs low on quota. | Installed and qualified | Not published | Automatic execution is off by default and each transfer needs my approval. Quota exhaustion is covered by unit tests only, not by a live event. |
| [Worktrees and task ownership](https://github.com/macmma322/engineering-blueprint/blob/main/WORKFLOWS.md) | One writer per worktree and one owner per task. Ownership is claimed before the first edit and released at closeout. | Used during development | MIT | The public version is a rule agents follow. The leases that refuse a second writer exist only in my private runtime. |
| Quota awareness | Reads the usage each provider reports, so a large task is not started when it could not finish. | Installed and qualified | Not published | Visibility differs by provider, and an unreadable quota is recorded as unknown. I do not publish my own usage. |
| Knowledge Hub | My private dashboard for project graphs, capability states and decisions waiting for a person. | Used during development | Not published | Not published and not linked as a demo. The graph on my website is a synthetic sample. |

## Engineering efficiency

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [RTK (rtk-oss)](https://github.com/rtk-ai/rtk) 1.3.0 | Shortens routine command output before it reaches the model and keeps the raw output for recall. | Used during development | Apache-2.0 (rtk-oss build) | The hook works in Claude Code; in Codex and Antigravity it does not fire in my tests. Security reviews and failing tests still need raw output. |
| [Caveman](https://github.com/JuliusBrussee/caveman) 5.1.0 | Makes an agent’s chat replies shorter while code, commands and warnings stay exact. | Used during development | Apache-2.0 | One probe showed 32% fewer output tokens. That is a single measurement, and output is only part of a session. |
| [Ponytail](https://github.com/DietrichGebert/ponytail) 5.3.3 | Pushes an agent toward the smallest working change: reuse first, then the standard library, then new code. | Used during development | MIT | It must never remove validation, accessibility or a requested feature. Review still decides. |
| [On-demand context](https://github.com/macmma322/engineering-blueprint/blob/main/PROFILES.md) | Profiles, skills and MCP servers load for the task that needs them instead of in every session. | Used during development | MIT | A capability that never loads is easy to forget, so the catalogue has to say when to use it. |
| [TokenEconomizer](https://github.com/microsoft/TokenEconomizer) 0.1.0 | Microsoft’s set of token-saving practices for coding agents. Its findings informed my rules. | Rejected or redundant | MIT | Not installed as a plugin: it overlaps RTK, Caveman and on-demand loading, and overlapping rules cost tokens themselves. |
| [Kev decision engine](https://github.com/jaredpalmer/kev) | Small local models that answer multiple-choice questions with a confidence score. I tested it for routing decisions. | Reference only | Apache-2.0 | Not in use: it needs real samples from my own decisions before it could be trusted. |
| [Open-JEV](https://github.com/Zefan-Cai/Open-Jev) | An open decision model I compared with Kev on paper only. | Reference only | MIT | Never installed or benchmarked here, so no claim about its quality is made. |

## Interactive decisions

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Grill-me](https://github.com/mattpocock/skills) | The agent questions a plan one decision at a time until the open points are settled. | Used during development | MIT | Needs a person in the session. In an unattended run the questions become a written list instead. |
| [Grill-with-docs](https://github.com/mattpocock/skills) | The same questioning, checked against the project’s documents and shared vocabulary. | Installed and qualified | MIT | Only as good as the documents it reads. |
| [Claude Code questions](https://code.claude.com/docs/en/permission-modes) | Native multiple-choice questions (AskUserQuestion), used when the answer changes what happens next. | Used during development | Part of Claude Code | Not available to subagents, and denied in unattended runs. |
| [Codex interactive input](https://learn.chatgpt.com/docs/codex/cli) | Questions and approvals inside an interactive Codex session. | Installed and qualified | Part of Codex | In the version I tested the default mode could not ask structured questions, and codex exec is non-interactive. |
| [Antigravity planning](https://antigravity.google/docs) | Plan mode and clarifying questions before an edit. | Installed and qualified | Part of Antigravity | Interactive sessions only. |

## Skill and capability management

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Vercel Skills](https://github.com/vercel-labs/skills) 1.9.1 | Finds, installs and locks agent skills across providers with npx skills. | Awaiting verification | MIT | Pin the package and each skill’s source commit. Review the skill text before you use it: it becomes an instruction. |
| [Skillfish](https://github.com/knoxgraeme/skillfish) 1.0.39 | Searches for skills, bundles them and restores a pinned set from a manifest. | Awaiting verification | AGPL-3.0 | AGPL-3.0: run it as a tool, do not copy its code into a closed product. Review its telemetry setting first. |
| [Native plugin marketplaces](https://code.claude.com/docs/en/plugins) | Each provider’s own way to install plugins, skills and hooks. | Used during development | Per plugin | A marketplace listing is not a security review, and formats differ between providers. |
| [Model Context Protocol servers](https://modelcontextprotocol.io) | A standard way to connect an agent to external tools and data. | Used during development | Per server | Every server adds tools to the context and sees what you send it. Enable one for a task, then turn it off. |
| [Pinned capability manifest](https://github.com/macmma322/engineering-blueprint/blob/main/MANIFEST.example.json) | A reviewed list of what a project may use: source, exact revision, licence, permissions and rollback. | Used during development | MIT | The public file is an example. My own registry and its restoration scripts stay private. |

## Web design

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) 1.0.5 | Guides for native browser features, compatibility, performance and accessible interfaces. | Admitted, not installed | Apache-2.0; guides CC BY 4.0 | Approved, not installed on my machine yet. Without it, read the official web documentation and say so. |
| [Scrolltide free skills](https://github.com/scrolltide) | Five design skills: components, page sections, application UI, shaders and scroll-driven pages. | Installed and qualified | MIT; some library files proprietary | Some library files in two of the skills are proprietary: they must not be copied into a public repository. Loading in Codex and Antigravity is unverified. |
| [Awesome DESIGN.md](https://github.com/VoltAgent/awesome-design-md) | Example design-system documents written for coding agents. | Reference only | MIT (repository text) | The documents describe other companies’ brands. Learn the structure and write your own; do not copy a brand. |
| [React Bits](https://github.com/DavidHDev/react-bits) | Animated React components, read for ideas. | Reference only | MIT + Commons Clause | Source-available, not open source: it may be used in products, but the components may not be sold or redistributed. |
| [GSAP](https://gsap.com/standard-license) 3.15.1 | Timeline animation for sequences CSS cannot express. | Admitted, not installed | GSAP Standard “no charge” licence | Free to use but not open source. Not used in any of my projects yet; confirm the licence for paid-access products. |
| [Lenis](https://github.com/darkroomengineering/lenis) 1.3.30 | Smooth scrolling for the rare page that needs scroll-linked scenes in step. | Admitted, not installed | MIT | Native scrolling stays the default. Not used in any of my projects yet. |
| [Native CSS and view transitions](https://developer.mozilla.org/docs/Web/CSS) | Transitions, :has(), container queries and viewport reveals without an animation library. My website is built this way. | Used in production | Open standard | Check each newer feature against your supported browsers and keep a static fallback. |
| [WebMCP read-only tools](https://webmachinelearning.github.io/webmcp/) | Lets a browser agent query a page through declared tools. My website offers read-only tools over its public data. | Used in production | Open specification | Still experimental in browsers. Without support nothing runs and the page works the same. |
| [Interface review skills](https://github.com/vercel-labs/agent-skills) | Checklists an agent applies to hierarchy, states, touch targets and motion before it calls an interface finished. | Used during development | MIT (stated in the README) | A checklist finds omissions. It does not replace looking at the page. |

## Browser verification

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Playwright](https://github.com/microsoft/playwright) 1.56.1 | Runs real browsers for end-to-end tests, screenshots and checks at set scroll positions and screen sizes. | Used during development | Apache-2.0 | Use synthetic accounts and a clean browser profile, never your own. |
| [Chrome DevTools MCP and skills](https://github.com/ChromeDevTools/chrome-devtools-mcp) | Traces, network logs and guided checks for largest contentful paint, memory leaks and cookies. | Awaiting verification | BSD-3-Clause | Reviewed and pinned; my final approval is still open. It can read anything in the attached browser. |
| [axe-core](https://github.com/dequelabs/axe-core) | Automated accessibility rules, run on every page of my website in both languages. | Used during development | MPL-2.0 | Finds only part of the problems. Keyboard and screen-reader checks are still needed. |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse) | Lab measurements of loading, blocking time and layout shift. | Available on demand | Apache-2.0 | A lab score describes one run on one machine. Field data from real visits can differ. |

## 3D creation

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Blender and Blender Lab MCP](https://www.blender.org) 5.2 LTS | Modelling, baking, rigging and rendering, driven by Python in the background or interactively through MCP. | Used during development | GPL-3.0-or-later | The MCP server can run code inside Blender: use it on files you can afford to lose. |
| [Sculta](https://github.com/wrong-nebula/sculta) | Repeatable parametric modelling for hard-surface props. | Installed and qualified | GPL-3.0-or-later | Build from a reviewed commit and keep its file access limited to the project folder. |
| [CadQuery](https://github.com/CadQuery/cadquery) 2.8.0 | Precise CAD in Python, with STEP and STL output for parts that must fit. | Installed and qualified | Apache-2.0 | Never let an agent guess a hardware dimension: measure it or cite the datasheet. |
| [Sand3D](https://github.com/Sandflow-ai/sand3d) | Structured procedural modelling on top of an installed Blender. | Installed and qualified | Apache-2.0 | Tested with five sample assets on one machine. |
| [img2threejs](https://github.com/img2threejs/img2threejs) 2.0.1 | Turns a reference image into a small procedural Three.js object. | Available on demand | Apache-2.0 | Good for simple interactive props; detailed assets come out better through Blender. |
| [trimesh](https://github.com/mikedh/trimesh) 5.2.2 | Checks a mesh from Python: watertight or not, dimensions, convex hulls. | Installed and qualified | MIT | Reports geometry faults. It does not judge how the model looks. |
| [TripoSR](https://github.com/VAST-AI-Research/TripoSR) | Reconstructs a mesh from one image on a local GPU. | Available on demand | MIT (code and weights) | Raw output needs repair and retopology. It peaked at about 3 GB of VRAM in my test. |
| [TripoSG](https://github.com/VAST-AI-Research/TripoSG) | A newer single-image model with finer geometry than TripoSR. | Available on demand | MIT (code and weights) | About a million raw triangles in my test object: simplify before any use. |
| [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) | The reference check that a GLB file follows the glTF standard. | Used during development | Apache-2.0 | A valid file can still look wrong. Render it as well. |
| [glTF Transform](https://github.com/donmccurdy/glTF-Transform) 4.5.1 | Shrinks GLB files for the web: quantization, texture formats, duplicate removal. | Used during development | MIT | Choose compression the runtime can decode under its content security policy. |
| [gltfpack (meshoptimizer)](https://github.com/zeux/meshoptimizer) 1.3.0 | Simplifies and quantizes meshes from the command line. | Admitted, not installed | MIT | Approved, not in a project yet. Its strongest compression needs a decoder that a strict web policy may block. |

## Game development

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Unity](https://unity.com) 6000.3 | The engine that draws Caelora. The game’s rules stay in plain C#, outside the engine. | Used during development | Unity terms of service | One agent at a time may open a Unity project. Batch runs still need a licence. |
| [Procedural animation and IK](https://docs.unity3d.com/ScriptReference/MonoBehaviour.OnAnimatorIK.html) | Foot placement with Unity’s built-in inverse kinematics; no extra package. | Used during development | Part of Unity | Presentation only: it must never move the authoritative player position. |
| [Material Maker](https://github.com/RodZill4/material-maker) 1.8 | Offline node editor for procedural textures, exported as ordinary image maps. | Candidate | MIT | Offline tool, not a game dependency. Reviewed, but not approved or installed yet. |
| [Effekseer](https://github.com/effekseer/Effekseer) 1.80.8 | Particle-effect editor with an official Unity plugin. | Candidate | MIT | Candidate only: compatibility with my Unity and render-pipeline versions is unverified. |
| [Recast Navigation](https://github.com/recastnavigation/recastnavigation) 1.6.0 | Navigation-mesh library, read for its voxelisation and tiling ideas. | Reference only | Zlib | Architectural reference. Not part of Caelora. |
| [Voxel Tools for Godot](https://github.com/Zylann/godot_voxel) 1.7 | Voxel terrain for another engine, read for meshing and streaming design. | Reference only | MIT | Cannot run in Unity. Not part of Caelora. |
| [FastNoise Lite](https://github.com/Auburn/FastNoiseLite) 1.1.1 | Noise library, rejected for world generation. | Rejected or redundant | MIT | It uses floating-point maths; my worlds need integer noise that is identical on every machine. |
| [Jolt Physics](https://github.com/jrouwe/JoltPhysics) 5.7.0 | Rigid-body physics engine, kept as a reference. | Reference only | MIT | No current need: Caelora uses its own voxel collision. |
| [ozz-animation](https://github.com/guillaumeblanc/ozz-animation) 0.17.0 | Animation runtime, read for its data layout and compression. | Reference only | MIT | C++ only, with no verified C# port. |
| [Wicked Engine](https://github.com/turanszkij/WickedEngine) 0.72.156 | A complete open engine, read for renderer and job-system design. | Reference only | MIT | A separate engine, not a Unity library. |
| [Terrain3D](https://github.com/TokisanGames/Terrain3D) 1.1.0 | Heightmap terrain for Godot, rejected. | Rejected or redundant | MIT | Wrong engine and wrong terrain model for a Unity voxel game. |

## Audio and video

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Openverse API](https://api.openverse.org/v1/) | Searches openly licensed sounds and images and returns their licence data. | Available on demand | Per asset | It is an index and can be wrong: confirm the licence on the original page and record the source and checksum. |
| [Earshot](https://github.com/Leonxlnx/earshot) 1.0.0 | Analyses sound files locally so an agent can describe and compare them. | Candidate | MIT | Only the base install is tested. Its optional language-model extra can send audio elsewhere, so it stays off. |
| [Real SFX](https://github.com/Clipwing/skills) | A skill for matching sound effects to video. | Reference only | No licence file found | Reference only: without a licence there is no permission to use or copy it. |
| [FFmpeg](https://ffmpeg.org) | Converts, trims and measures audio and video. | Used during development | LGPL-2.1-or-later / GPL | The licence depends on how your build was configured. |

## Technical visualization

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [SeeCode](https://github.com/Aryanutkarsh/SeeCode) | Draws architecture, sequence, state and data diagrams as one HTML file from a short specification. | Installed and qualified | MIT | A diagram shows what the specification says, not what the code does. |
| [Anatomy](https://github.com/wheresryan22/anatomy) | Builds an explorable cutaway of how one thing is put together. | Installed and qualified | MIT | I removed its gallery publisher: it can push to a public repository. |
| [Machine](https://github.com/AirsupHQ/machine-skill) | Turns a process into an animated machine with moving parts. | Installed and qualified | MIT | Explanatory art, not a simulation. |
| [Factory](https://github.com/AirsupHQ/factory-skill) | Shows a workflow as a small factory floor. | Installed and qualified | MIT | Best for a few clear steps. Large systems become crowded. |
| [Teardown](https://github.com/elvarofficial/teardown) | Takes a product apart on screen, layer by layer. | Installed and qualified | MIT | It needs extra npm packages I did not install. |
| [Anima](https://github.com/Garinmckayl/anima) | Creates small illustrated animations for explanations. | Installed and qualified | MIT | Its separate command-line tool is not installed. |

## Local and remote compute

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Runs language models on your own machine. It serves the local model in J.A.R.V.I.S. | Used during development | MIT | Model weights have their own licences, separate from the program. |
| [Local open-weight models](https://huggingface.co/models) | Small models for private or repetitive work that should not leave the machine. | Available on demand | Per model | Tested on narrow tasks only. They do not replace the coding agents for engineering work. |
| Local GPU jobs | Rendering and model jobs run one at a time, after a check of free video memory. | Used during development | Practice | Measure before you load: a desktop already uses part of the memory. |
| [Google Colab MCP](https://github.com/googlecolab) | Runs one isolated job on a remote machine when the local one is not enough. | Available on demand | Google terms of service | Qualified with a processor-only test. Every job needs its own approval because it sends data out and may cost money. |
| [Hardware-aware routing](https://github.com/macmma322/engineering-blueprint/blob/main/PROFILES.md) | Decides where a job runs from its memory need, its privacy and its cost: local first, remote by approval. | Used during development | MIT | A written rule, not an automatic scheduler. |

## Security, delivery and verification

| Capability | What it does | Status | License | Know before you use it |
|---|---|---|---|---|
| [Gitleaks](https://github.com/gitleaks/gitleaks) 8.30.1 | Scans files and Git history for secrets before they are published. | Used during development | MIT | A clean scan is not proof. A leaked key must be rotated, not only deleted. |
| [OSV-Scanner](https://github.com/google/osv-scanner) | Checks lockfiles against the open vulnerability database. | Available on demand | Apache-2.0 | Reports known problems only. Decide per finding whether the code path is reachable. |
| [Git](https://git-scm.com) | History, branches and worktrees: the base for isolating agents and undoing their work. | Used in production | GPL-2.0-only | An agent should not push, merge or rewrite shared history without approval. |
| [GitHub and Actions](https://docs.github.com/actions) | Pull requests for review, and CI that repeats the checks on a clean machine. | Used in production | GitHub terms of service | A green check proves only what the workflow runs. Pin third-party actions to a commit. |
| [Railway](https://railway.com) | Hosts my website and deploys it from its main branch. | Used in production | Railway terms of service | A merge to the main branch deploys, so a merge needs a person’s approval. |
| [Native permission controls](https://code.claude.com/docs/en/permissions) | Sandboxes, allowlists and approval prompts inside each agent. These enforce; Markdown only advises. | Used during development | Part of each provider | Turning them off removes the only real barrier. The Blueprint never asks for that. |
| [Project verification](https://github.com/macmma322/engineering-blueprint/blob/main/CLAUDE.md) | Each project names its own checks, and nothing is called done until they have run on the exact change. | Used during development | MIT | Section 0 of CLAUDE.md must hold real commands, or the agent will guess. |

<!-- catalogue:end -->

This repository does not install these tools, certify them as safe or require
a specific subscription. Versions and licenses were checked on the review date
in the catalogue file; check the upstream project again before you rely on
them.
