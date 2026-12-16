"""Lightweight automated checks for the public Engineering Blueprint repository."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from render_capabilities import CATEGORIES, STATUSES, stale

ROOT = Path(__file__).resolve().parents[1]
REQUIRED_FILES = [
    "LICENSE",
    "README.md",
    "CLAUDE.md",
    "AGENTS.example.md",
    "GEMINI.example.md",
    "PROFILES.md",
    "WORKFLOWS.md",
    "CAPABILITIES.md",
    "CAPABILITIES.bg.md",
    "MANAGERS.md",
    "MANIFEST.example.json",
    "SETUP.md",
    "SETUP.bg.md",
    "CHANGELOG.md",
    "catalogue/capabilities.json",
    "examples/CLAUDE.project-example.md",
]
RTK_HOOKS = {
    "claude.PreToolUse.fragment.json": ("hooks", "claude"),
    "codex.hooks.fragment.json": ("hooks", "codex"),
    "antigravity.hooks.fragment.json": ("rtk-rewrite", "antigravity"),
}
REQUIRED_MANIFEST_FIELDS = {"schema_version", "project", "capabilities", "credentials"}
REQUIRED_CAPABILITY_FIELDS = {
    "id", "source", "exact_revision", "scope", "providers", "status",
    "digest", "license", "cost", "tests", "permissions", "network",
    "data_classes", "rollback",
}
# The website and the CAPABILITIES tables are built from the catalogue, so a typo
# in an enum would otherwise surface as a missing filter or an empty label there.
CATALOGUE_ENUMS = {
    "category": set(CATEGORIES),
    "status": set(STATUSES),
    "licenseClass": {
        "oss", "source-available", "proprietary-free", "commercial", "service",
        "standard", "mixed", "unlicensed", "private", "practice",
    },
    "cost": {"free", "free-tier", "subscription", "usage"},
    "runs": {"local", "remote", "both"},
    "activation": {"always", "on-demand", "web", "3d", "game", "ci", "approval", "none"},
    "install": {"upstream", "blueprint", "builtin", "private", "none"},
}
CATALOGUE_LISTS = {
    "providers": {"claude", "codex", "antigravity", "gemini"},
    "os": {"windows", "macos", "linux"},
    "profiles": {
        "general", "backend", "frontend", "commercial", "fullstack",
        "game", "systems", "embedded", "ai", "creative",
    },
}
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
SECRET_PREFIXES = (
    "sk-" + "ant-",
    "sk-" + "proj-",
    "gh" + "p_",
    "gh" + "o_",
    "github_" + "pat_",
    "ms" + "y_",
)
SECRET_RE = re.compile(
    r"(?:"
    + "|".join(re.escape(prefix) for prefix in SECRET_PREFIXES)
    + r"|AKIA[0-9A-Z]{16}|BEGIN (?:RSA|OPENSSH|EC) PRIVATE KEY|"
    + r"C:\\Users\\" + r"nikol|/home/" + r"nikol)",
    re.IGNORECASE,
)


def check_catalogue(errors: list[str]) -> None:
    try:
        data = json.loads((ROOT / "catalogue/capabilities.json").read_text(encoding="utf-8"))
        entries = data["capabilities"]
    except (OSError, ValueError, KeyError) as exc:
        errors.append(f"catalogue/capabilities.json cannot be read: {exc}")
        return
    ids = [e.get("id") for e in entries]
    errors += [f"catalogue: duplicate id {i}" for i in sorted({i for i in ids if ids.count(i) > 1})]
    for e in entries:
        where = f"catalogue[{e.get('id')}]"
        for field, allowed in CATALOGUE_ENUMS.items():
            if e.get(field) not in allowed:
                errors.append(f"{where}: {field} is {e.get(field)!r}")
        for field, allowed in CATALOGUE_LISTS.items():
            if not isinstance(e.get(field), list) or set(e[field]) - allowed:
                errors.append(f"{where}: {field} is {e.get(field)!r}")
        for field in ("name", "maintainer", "license"):
            if not e.get(field):
                errors.append(f"{where}: {field} is empty")
        for field in ("summary", "limits"):
            if not all(e.get(field, {}).get(lang) for lang in ("en", "bg")):
                errors.append(f"{where}: {field} needs English and Bulgarian text")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", e.get("verified", "")):
            errors.append(f"{where}: verified must be a date")
        if e.get("url") is not None and not str(e["url"]).startswith("https://"):
            errors.append(f"{where}: url must be https or null")
        # Private tooling must never look downloadable.
        if (e.get("licenseClass") == "private") != (e.get("install") == "private"):
            errors.append(f"{where}: private license and private install go together")
        if e.get("install") == "private" and e.get("url"):
            errors.append(f"{where}: private tooling must not carry a link")
    if not errors:
        errors += [f"{rel} is out of date: run python scripts/render_capabilities.py" for rel in stale(write=False)]


def main() -> int:
    errors: list[str] = []
    check_catalogue(errors)

    for rel in REQUIRED_FILES:
        if not (ROOT / rel).is_file():
            errors.append(f"missing required file: {rel}")

    license_path = ROOT / "LICENSE"
    if license_path.is_file() and "MIT License" not in license_path.read_text(encoding="utf-8"):
        errors.append("LICENSE must preserve the MIT License notice")

    manifest_path = ROOT / "MANIFEST.example.json"
    if manifest_path.is_file():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"MANIFEST.example.json invalid JSON: {exc}")
        else:
            missing = REQUIRED_MANIFEST_FIELDS - set(manifest.keys())
            if missing:
                errors.append(f"MANIFEST.example.json missing fields: {sorted(missing)}")
            if manifest.get("schema_version") != 1:
                errors.append(f"unexpected schema_version: {manifest.get('schema_version')!r}")
            caps = manifest.get("capabilities")
            if not isinstance(caps, list) or not caps:
                errors.append("MANIFEST.example.json capabilities must be a non-empty list")
            else:
                for idx, cap in enumerate(caps):
                    cap_missing = REQUIRED_CAPABILITY_FIELDS - set(cap.keys())
                    if cap_missing:
                        errors.append(f"capability[{idx}] missing fields: {sorted(cap_missing)}")

    adapter_dir = ROOT / "modules/rtk-token-optimization/adapters"
    for filename, (section, provider) in RTK_HOOKS.items():
        try:
            config = json.loads((adapter_dir / filename).read_text(encoding="utf-8"))
            command = config[section]["PreToolUse"][0]["hooks"][0]["command"]
        except (OSError, ValueError, KeyError, TypeError, IndexError):
            errors.append(f"{filename} must define the RTK hook")
            continue
        if command != f'"/replace-with-reviewed-absolute-path/rtk" hook {provider}':
            errors.append(f"{filename} must use the reviewed absolute RTK path placeholder")

    for path in sorted(ROOT.rglob("*")):
        if not path.is_file() or ".git" in path.parts:
            continue
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8", errors="replace")
        if SECRET_RE.search(text):
            errors.append(f"secret-like token or personal path detected in {rel}")
        if path.suffix.lower() == ".md":
            for target in LINK_RE.findall(text):
                target = target.strip()
                if not target or target.startswith(("http://", "https://", "mailto:", "#")):
                    continue
                link_path = target.split("#", 1)[0]
                if not link_path:
                    continue
                resolved = (path.parent / link_path).resolve()
                if not resolved.exists():
                    errors.append(f"broken local link in {rel}: {target}")

    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1
    print(json.dumps({"status": "ok", "checked_files": len(REQUIRED_FILES)}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
