---
name: cadquery-engineering-cad
description: Author, verify, and export precision parametric B-Rep engineering parts and assemblies using Apache-2.0 CadQuery 2.8+ (Open CASCADE). Use for mechanical brackets, enclosures, mounting plates, clearances, STEP/STL manufacturing exports, and repeatable dimensional verification. Do not use for organic sculpting or game art meshes.
license: Apache-2.0
version: 1.0.0
---

# CadQuery Engineering CAD (Apache-2.0 Original Skill)

Use this skill for **dimension-critical mechanical and engineering geometry** where exact tolerances, clearances, B-Rep solids, and ISO-10303 STEP exports are required. Keep engineering CAD strictly separate from artistic/organic mesh tools (Blender sculpting, TripoSR/TripoSG, Sand3D organic foliage).

---

## 1. Environment Contract

- Run exclusively inside an isolated `uv`-managed Python 3.11 environment pinned to `cadquery==2.8.0` (`cadquery-ocp==7.9.3.1.1`) and `trimesh==5.2.2`.
- Never install CadQuery into system Python or alongside PyTorch AI-3D environments.
- Work in **millimetres (mm)** as the canonical engineering unit and document all datum origins explicitly.

---

## 2. Parametric Design Rules

1. **Parameters at top**: Define every key dimension (`plate_size`, `thickness`, `bolt_pitch`, `hole_diameter`, `clearance`, `fillet_radius`) as typed function arguments with sensible defaults and explicit clearance formulas (e.g., `barrel_od = bore_id - 2 * radial_clearance`).
2. **Feature order (B-Rep stability)**:
   - Primary solid body (`rect`/`circle`/`sketch` → `extrude`/`revolve`)
   - Major cutouts and bores (`faces(">Z").workplane().hole(...)`)
   - Fastener patterns (`pushPoints([...]).hole(...)` / `cboreHole(...)` / `cskHole(...)`)
   - Fillets and chamfers **last** (avoid applying fillets before booleans/holes where edge topology changes)
3. **Assemblies**: Combine mating parts with `cq.Assembly()` and explicit `cq.Location(...)` transforms; export assemblies via `asm.export("assembly.step")` (avoid deprecated `asm.save()`).

---

## 3. Mandatory Verification Gate (Every Part & Assembly)

Never claim a CAD part is ready without running automated programmatic verification:

1. **B-Rep Validity**: `assert solid.isValid()`
2. **Bounding Box Check**: Verify `BoundingBox().xlen/ylen/zlen` matches target envelope within `<= 1e-3 mm`.
3. **Feature / Hole Verification**: Inspect circular edge radii (`{round(e.radius(), 4) for e in wp.edges().vals() if e.geomType() == "CIRCLE"}`) to prove every bore and mounting hole matches the specification.
4. **Assembly Clearance & Interference**: For mating parts, compute boolean intersection volume (`part_a.intersect(part_b).val().Volume()`) and assert `< 1e-6 mm³` (zero unintended collision) alongside explicit radial/axial clearance margins.
5. **STEP & STL Export Verification**:
   - Export STEP (`cq.exporters.export(wp, path, exportType="STEP")`) and verify `ISO-10303-21` header.
   - Export STL (`tolerance=0.05, angularTolerance=0.1`) and verify `trimesh.load(stl, force="mesh").is_watertight == True`.
6. **Parametric & Repeatability Proof**:
   - Re-run with modified parameters and assert the measured geometry updates accurately.
   - Re-run with identical parameters and verify deterministic STL SHA-256 / volume parity.

---

## 4. Export Routing

- **CNC / CAD handoff**: `.step` (ISO-10303-21 B-Rep — lossless exact curves).
- **3D printing / slicers**: `.stl` (tessellated watertight mesh; verify wall thickness and clearance for print process).
- **Web / Blender visualization**: Import exported STL/STEP into Blender for PBR shading, decimation, and `glTF-Transform` → Khronos `glTF-Validator` before publishing.
