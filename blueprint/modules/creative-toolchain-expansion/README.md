# Local 3D & Creative Toolchain Expansion (Zero-Additional-Cost, Commercial-Safe)

Evidence-based evaluation and admission matrix for local-first 3D & creative capabilities. Zero new subscriptions, zero paid API spend, zero unauthorized global configuration edits, zero commercial-license violations.

---

## 1. Evidence-Based Admission Matrix

| Candidate | Pinned Version / Commit | Code / Model License | Classification | Commercial / EU Safe? | Primary Rationale |
|---|---|---|---|---|---|
| **`CadQuery/cadquery`** | `cadquery==2.8.0`, `cadquery-ocp==7.9.3.1.1` | Apache-2.0 (OCCT LGPL-2.1 + exception) | **PREFERRED** (Precision Engineering CAD) | **YES** | 11/11 dimensional, STEP/STL, 0.25 mm clearance, zero-interference, watertight, byte-identical repeatability checks passed in `0.396 s` on Windows Python 3.11 via isolated `uv` venv. |
| **`Sandflow-ai/sand3d`** | `07f0e41d9c1cba1edd36e9cd4c76e27f11541e5d` | Apache-2.0 | **PREFERRED** (Structured Procedural Blender Modeling) | **YES** | Native `bpy 5.2` (Python 3.13) parity with installed Blender 5.2.2 LTS; 5/5 isolated assets (workbench, shelving, garage shutter, articulated mechanical press with joints, vegetation & rocks) built in `0.08–0.59 s` each, `0` Khronos validator errors/warnings/infos, byte-identical SHA-256 repeatability, ~2× fewer tokens than raw `bpy`. |
| **`img2threejs/img2threejs`** | `v2.0.1` (`eabbda4d282e8005c48ea7d3e31637ea37bd2200`) | Apache-2.0 | **OPTIONAL** (Procedural Browser 3D Props & Interactive Diagrams) | **YES** | Pure stdlib Python 3.10+ state-gated sculpt pipeline (`forge/`). Isolated Three.js demo verified on desktop & mobile (`1.5–2.0 ms` init, `60 FPS`, `0` console errors, full `prefers-reduced-motion` + part inspection). Use for fast interactive browser props; prefer Blender-exported optimized GLBs for multi-engine/high-detail assets (`3` vs `8` draw calls, richer chamfers). |
| **`lightningpixel/modly`** | Audited upstream `HEAD` + official extensions (`modly-trellis2-gguf v1.0.9`, `modly-triposg v1.0.3`, `modly-hunyuan3d-*`) | Core app: MIT. Official extensions: **MIXED / NON-COMMERCIAL / EU-RESTRICTED** | **OPTIONAL (Interactive GUI Only — NOT Admitted for Commercial/Zone Agent Automation)** | **NO (for official extensions)** | Core MIT app has zero built-in models and requires Electron GUI running for `tools/modly-cli/agent.py`. Official extensions fail commercial/supply-chain gates: `modly-hunyuan3d-*` (EU excluded), `modly-trellis2-gguf` (`nvdiffrast` NVIDIA Non-Commercial, `meshlib` commercial license required, `pymeshlab` GPL-3.0, unpinned `refs/heads/main.zip` + personal GitHub Pages wheel index), `modly-triposg` (installs `diso` `CC-BY-NC-4.0` on CUDA). Use direct headless isolated MIT `TripoSR` / `TripoSG` runners (with `diso` & `RMBG-1.4` excluded) instead. |
| **`flowful-ai/cad-skill`** | Audited upstream `main` | **PolyForm Noncommercial 1.0.0** | **REJECTED** | **NO** | Noncommercial license prohibits commercial production use. Replaced by our original Apache-2.0 `cadquery-engineering-cad` skill authored directly from official CadQuery 2.8.0 documentation. |
| **`Tencent-Hunyuan/HY-Motion-1.0`** | Audited upstream `master` | **Tencent HY-Motion 1.0 Community License** | **REJECTED / BLOCKED** | **NO (EU Excluded + Hardware)** | License Section 5(c) explicitly prohibits use/reproduction/output outside Territory (excludes EU, UK, South Korea). Hardware requires `24 GB` (Lite) to `26 GB` (Full) minimum VRAM (incompatible with 10 GB RTX 3080). Zero files downloaded or installed. |

---

## 2. Canonical Agent Routing Matrix

Agents select the **minimum appropriate tool** for each task — never invoke every capability in sequence:

| Task Type | Preferred Tool | Fallback | Notes / Boundaries |
|---|---|---|---|
| **Precision mechanical / engineering CAD (STEP/STL, tolerances, clearances)** | **CadQuery 2.8.0** (`cadquery-engineering-cad` skill) | OpenSCAD / FreeCAD | Keep engineering B-Rep CAD strictly separated from artistic mesh pipelines. |
| **Structured procedural Blender modeling (furniture, architectural fixtures, joints, terrain/foliage)** | **Sand3D** (via installed Blender 5.2.2 LTS) | Native Blender Python (`bpy`) / Sculta | Set Blender camera `clip_end = 50000` when rendering Sand3D mm-scale live scenes prior to metre-scale GLB export. |
| **Advanced scene assembly, sculpting, UV/PBR baking, rigging, Cycles/EEVEE rendering** | **Blender 5.2.2 LTS** (headless `bpy` for batch/CI; **Blender Lab MCP** for interactive sessions) | `ahujasid/mcp-for-blender` (disabled by default) | Sand3D complements, never replaces, native Blender capabilities. |
| **Local generative image-to-3D meshes (organic props / concept blockouts)** | **Isolated MIT `TripoSR` & `TripoSG`** (`uv` venvs, `enable_model_cpu_offload`, BSD marching cubes, zero `diso`/`RMBG-1.4`) | Existing Meshy credits (only when explicitly authorized for hero organic assets) | Verified on 10 GB RTX 3080 (`3.02 GB` TripoSR, `3.43 GB` TripoSG). Always refine in Blender + `glTF-Transform` + Khronos `glTF-Validator`. |
| **Lightweight procedural interactive browser 3D props** | **`img2threejs`** (Apache-2.0, `forge/` stdlib workflow) | Blender → `glTF-Transform` quantized GLB | Keep experimental browser geometry isolated until visually and performance verified. |
| **Cinematic video / concept generation** | Existing Higgsfield credits (only when explicitly authorized) | Local Blender Cycles/EEVEE camera renders | Zero automatic credit spend. |
| **Game engine integration** | **Unity MCP** (`mcpforunityserver 10.3.0`, shared HTTP `127.0.0.1:8080/mcp`) | Direct Unity Editor import + C# scripts | Keep active project branches untouched outside dedicated project tasks. |

---

## 3. Verification Evidence Summary (2026-12-08)

### 3.1 CadQuery 2.8.0 (Isolated Python 3.11 `uv` Venv)
- Synthetic 2-part NEMA-17 mounting flange (`42×42×6 mm`, Ø22.0 mm central bore, 4× Ø3.4 mm holes on `31.0 mm` pitch) + mating spacer (`Ø21.5 mm` barrel = exact `0.25 mm` radial clearance).
- **11/11 engineering checks passed** in `0.396 s`: exact bounding box, exact hole & bore radii, `0.0 mm³` boolean assembly interference, parameter modification (`9.0 mm` plate + `4.3 mm` M4 holes), valid `ISO-10303-21` STEP exports, `trimesh` watertightness on all 4 STLs, and byte-identical SHA-256 repeatability across runs.

### 3.2 Sand3D (`07f0e41d`) inside Native Blender 5.2.2 LTS (`bpy 5.2` / Python 3.13.13)
| Asset | Engine | Time | GLB Size | Triangles | Khronos Validator (E/W/I) |
|---|---|---:|---:|---:|---|
| `industrial_workbench.glb` | Sand3D | 0.09–0.47 s | 22.2 KB | 708 | `0 / 0 / 0` (byte-identical SHA-256 repeat) |
| `native_bpy_workbench.glb` | Native `bpy` | 0.08 s | 16.9 KB | 132 | `0 / 0 / 11` (un-filleted cubes, ~1.9× more code tokens) |
| `shelving_unit.glb` | Sand3D | 0.08 s | 12.4 KB | 132 | `0 / 0 / 0` |
| `garage_shutter.glb` | Sand3D | 0.12 s | 47.8 KB | 1,692 | `0 / 0 / 0` |
| `mechanical_assembly_{rest,posed}.glb` | Sand3D (`joint()` + `pose()`) | 0.11 s | 48.2 KB | 1,868 | `0 / 0 / 0` |
| `vegetation_and_rocks.glb` | Sand3D (`hull` + `displace` + `tufts`) | 0.59 s | 354.5 KB | 10,764 | `0 / 0 / 0` |

### 3.3 Local Commercially Clean AI-3D (RTX 3080, 10 GB VRAM, ~6.6 GB Free) vs Existing Meshy Baseline
- **`TripoSG` (100% MIT safetensors, `enable_model_cpu_offload`, BSD `skimage` marching cubes, zero `diso`/`RMBG-1.4`)**: `2.72 s` load, `36.58 s` inference, **`3,157 MiB` peak allocated / `3,434 MiB` peak reserved VRAM**, `1,082,246` raw tris → Blender decimate + `glTF-Transform` quantized `351.8 KB` (`25,636` tris, `0` errors/warnings/infos).
- **`TripoSR` (MIT, BSD `PyMCubes`) on 3 synthetic subjects** (zero network after cache, `2,378.5 MiB` alloc / `3,018.0 MiB` reserved VRAM):
  - `workshop_tool`: `0.60 s` inf + `3.61 s` MC → `280 KB` optimized GLB (`23,854` tris, `0` errors)
  - `industrial_furniture`: `0.36 s` inf + `3.07 s` MC → `642 KB` optimized GLB (`54,742` tris, `0` errors)
  - `decorative_object`: `0.31 s` inf + `2.96 s` MC → `1,144 KB` optimized GLB (`97,590` tris, `0` errors)
- **Existing Local Meshy Baseline (read-only inspection, zero credits spent)**: raw generate `5.19 MB` (`221,218` tris, `0` errors); textured `31.34 MB` (`221,218` tris, `1` warning `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE`, `1` info `NODE_MATRIX_DEFAULT`) — confirming both local AI-3D and paid Meshy require Blender + `glTF-Transform` post-processing.

### 3.4 `img2threejs` Procedural Three.js vs Blender-Exported Optimized GLB (Playwright Desktop 1440×900 & Mobile 390×844)
| Metric | Procedural Three.js (`img2threejs` pattern) | Optimized Blender GLB (`40.4 KB` quantized) |
|---|---|---|
| Binary asset download | `0 B` (~`2.8 KB` model JS) | `40,388 B` (`39.4 KB`) |
| Geometry init / parse | **`1.5–2.0 ms`** | `14.8–29.9 ms` |
| Draw calls / Triangles | `8` calls / `436` tris | **`3` calls** / `1,860` tris (chamfered) |
| SwiftShader FPS (Desktop / Mobile) | `60` / `60` | `35` / `60` |
| JS Heap / Page Errors | `9.54 MB` / `0` errors | `9.54 MB` / `0` errors |
| `prefers-reduced-motion` & part inspection | Verified (`reduced=true` halts animation) | Verified |

---

## 4. Reproducible Isolated Setup & Fallbacks

- **CadQuery**: `uv venv --python 3.11 <toolchain>/venvs/cadquery && uv pip install --python <venv> cadquery==2.8.0 trimesh==5.2.2`
- **Sand3D**: Clone `https://github.com/Sandflow-ai/sand3d` at pinned commit `07f0e41d9c1cba1edd36e9cd4c76e27f11541e5d`; pass `sys.path.insert(0, "<sand3d>/src")` into installed Blender 5.2 LTS (`--background --factory-startup --python`). Zero duplicate `bpy` wheel required.
- **img2threejs**: Clone `https://github.com/img2threejs/img2threejs` at pinned commit `eabbda4d282e8005c48ea7d3e31637ea37bd2200`; execute stdlib `forge/` scripts (`python3 forge/state.py`, `forge/next.py`).
- **Original Engineering CAD Skill**: See [`skills/cadquery-engineering-cad/SKILL.md`](skills/cadquery-engineering-cad/SKILL.md).
