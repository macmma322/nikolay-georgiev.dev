# Optional engineering profiles

The blueprint is guidance for an agent and its human owner. A Markdown rule does not enforce permissions, isolate files, prove a test, grant model access or authorize spending.

## Which sections to read

Pick the row that matches the project. Read those sections when the work touches them, and leave the rest out of the session.

| Project | Sections |
|---|---|
| Any repository | Architecture · Security and capability admission · Lifecycle and learning |
| Backend | Backend and data |
| Frontend | Design, UX and motion · Web platform guidance |
| Commercial website | Commercial websites · Design, UX and motion · Web platform guidance |
| Full-stack | Backend and data · Design, UX and motion · Web platform guidance |
| Game | Game development · Local-first 3D asset production |
| Systems or kernel | Systems and kernel |
| Embedded or electronics | Embedded and electronics |
| AI application | AI applications · Backend and data |
| Creative or 3D | Local-first 3D asset production · Design, UX and motion |

## Architecture

Record system boundaries, data ownership, contracts, failure modes, deployment topology, rollback and the simplest viable alternative. Choose a separate service when deployment, ownership, scaling, security, compliance or fault-containment boundaries justify it.

## Design, UX and motion

Start with the primary user task and the product audience. Define hierarchy, responsive behavior, keyboard and touch behavior, accessible names, loading and failure states, reduced-motion behavior and a truthful fallback for advanced visuals. Use CSS or platform APIs before adding a runtime. Measure real interactions on target devices. For applicable web-platform work, follow the required Modern Web Guidance workflow in the shared constitution (CLAUDE.md, section 10.1).

### Web platform guidance

- For web-platform work, actively invoke the approved `modern-web-guidance`
  skill before choosing an implementation, changing an existing pattern or
  reviewing non-trivial browser-facing code. Installation alone is not use.
  This applies to websites, web apps and browser-based interfaces regardless
  of framework or which agent performs the task.
- Consult relevant guides for HTML, CSS, JavaScript browser APIs, responsive
  layouts, UI components, animations, accessibility, browser security,
  compatibility and performance. Pure copy edits, server-only changes and
  unrelated kernel, game or native desktop tasks do not require a lookup.
- Discover the installed capability using the provider's native mechanism and
  follow its documented search/retrieval workflow. Use focused, non-sensitive
  search terms. For Chrome extension work, use the separate
  `chrome-extensions` skill when available and approved.
- Determine the project's supported browsers first. Respect its explicit
  compatibility target; otherwise use Baseline Widely available as the
  starting point. Prefer supported native platform features when they simplify
  the solution; retain justified dependencies and progressive fallbacks.
  Do not adopt a newer API merely because it exists.
- Cross-check material compatibility, security or API claims with current
  authoritative documentation and validate the resulting implementation in
  the project's target browsers. Guidance complements design skills,
  browser automation and existing tests; it does not replace them.
- Use only admitted capabilities under the existing security and permission
  rules. If the skill is missing, unapproved or fails, disclose the limitation
  and use authoritative web documentation instead when permitted. Do not
  silently reinstall, bypass permissions or claim that a guide was consulted.
- In the closeout for non-trivial applicable work, record the guide IDs or
  titles actually consulted, the browser target, relevant decisions and
  verification results. If no applicable guide was found, record that fact.
  Do not perform redundant lookups for the same unchanged task context.

## Backend and data

- Treat the schema, the API contract and the migration as one change. Read the real schema before writing a query.
- Validate at every trust boundary, and check authorization on the server for each object, not only for each route.
- Make a migration reversible, or state plainly that it is not. Run it against a copy with realistic data before production.
- Define what happens on a timeout, a retry and a duplicate request. Payments and messages need an idempotency key.
- Test against a real database of the same engine when behavior depends on it.

## Commercial websites

- Start with the one action a visitor should take, then the questions that stop them from taking it.
- Publish only prices, claims, reviews and logos that the client has confirmed. Placeholder text never ships.
- Collect the least personal data that works, say what happens to it, and test the form from submission to inbox.
- Set budgets for loading and layout shift before choosing images, fonts or motion, and measure them on a mid-range phone.
- Check titles, descriptions, structured data, redirects and language alternates on the built site.

## Game development

- Keep the rules of the game outside the engine where you can, so they run in fast tests without an editor.
- Decide early what must be deterministic. Generation and saves that must match between machines use integers, not floating-point numbers.
- Only one agent or person opens the engine project at a time. Parallel work goes to separate worktrees or to engine-free code.
- A passing test does not show how a scene looks. Capture a real play session before calling visual work finished.
- Version the save format from the first playable build and test an old save against new code.

## Systems and kernel

- Pin the toolchain and the target. Record the exact command that builds and boots the image.
- Write down the memory, register and calling assumptions beside the unsafe code that depends on them.
- Boot in an emulator in CI and check for an expected line of output with a timeout. A build that links is not a boot.
- Test malformed and truncated input for every structure that crosses a boundary.
- Never let an agent write to a real disk or firmware. A person does that, with a recovery path ready.

## Embedded and electronics

- Take pins, voltages and limits from the datasheet or the schematic. An agent must not guess them.
- Put safety checks in front of anything that moves, and define the safe state for lost power, lost link and a stuck input.
- Keep logic that does not need the board in code that runs on a computer, and test it there.
- Flashing a device and powering an actuator are physical actions. A person approves each one.
- Record the board, the tool version and the measured result of a bench test.

## AI applications

- Treat model output as untrusted input. Validate it against a schema before it reaches a tool, a query or a page.
- Let the model choose among permitted actions. Code decides what is permitted.
- Keep a small evaluation set with real failures in it, and run it before changing a prompt or a model.
- Record the model version, the cost ceiling and what happens when the provider is unavailable.
- Say what data leaves the machine and where it goes, and get consent where it is personal.

## Security and capability admission

Treat skills, plugins, MCP servers and prompts as untrusted input. Record the upstream, exact revision, digest, permissions, network destinations, data classes, license, cost, tests and rollback before activation. A scanner is evidence for review, not a safety certification. Keep credentials outside the repository.

## Lifecycle and learning

Use explicit states such as planned, implemented, verified, integrated and released. Keep one canonical roadmap. Finish authorized engineering first, then offer a short explanation or optional exercise. Learning mode must not silently change execution authority.

## Provider adapters

Keep the shared constitution provider-neutral and adapters thin. Verify each provider's discovery rules, model names, tool boundaries and native configuration format. Do not claim that a file loaded by one provider is active in another.

## Local-first 3D asset production

Activate 3D capabilities only on tasks that need them; keep backend and routine code sessions free of modeling tool overhead. Before choosing a tool, classify the asset by category (hard-surface, precision mechanical, organic, voxel/blocky, material, collider, animation), dimensional accuracy, visual style, target runtime, triangle and texture budgets, available GPU/VRAM and license constraints.

### Canonical capability routing

- **Hard-surface and parametric props (Route A/B)**: Generate a deterministic parameterized recipe in Sculta (or CadQuery for precision B-Rep CAD), verify watertight geometry and dimensions, refine materials and bevels in headless Blender Python, optimize for the target runtime, and validate with Khronos glTF Validator. Never invent exact hardware dimensions—verify against official specs or mark as approximate.
- **Organic characters and creatures (Route C)**: Gather anatomical references first. Use manual/procedural Blender sculpting or a qualified, license-compatible local image-to-3D model (such as MIT-licensed TripoSG or TripoSR within measured VRAM limits), then repair, retopologize, UV-unwrap and texture in Blender. Never ship raw generative meshes without inspection.
- **Rigging and animation (Route D)**: Preserve working existing rigs unless a defect requires replacement. Evaluate Blender Rigify or a qualified local auto-rigger, then test extreme poses, bone weights, clipping, stretching and root motion in the target runtime.
- **Voxel/blocky assets, PBR materials and colliders (Route E/F/G)**: Preserve established project art direction and scale; prefer verified CC0 libraries (Poly Haven, ambientCG, Kenney, Quaternius) or procedural Blender/Material Maker PBR before AI textures; use primitive or verified convex hull colliders rather than dense visual meshes.
- **Rendering, web and engine delivery (Route H/I/J)**: Require controlled visual evidence renders for every significant asset—a successful export is not visual approval. For web delivery, keep generation at development time, lazy-load runtime models with static fallbacks, honor strict CSP rules (avoid WASM decoders such as meshopt/Draco where `wasm-unsafe-eval` is disallowed), and measure before-and-after FCP, LCP, TBT, CLS and interaction frame budgets.
- **Resource coordination and provenance**: Serialize incompatible GPU-heavy jobs (local inference, Cycles rendering, graphical engine tests) with stale-safe lockfiles and free-VRAM/disk checks; never kill unrelated user processes. Record source recipes, tool revisions, weight licenses, bounding dimensions, triangle/vertex counts, output hashes and validation results for significant assets.
