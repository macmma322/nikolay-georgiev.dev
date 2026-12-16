"""Render the CAPABILITIES tables from catalogue/capabilities.json.

python scripts/render_capabilities.py           write both files
python scripts/render_capabilities.py --check   fail when a file is out of date
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOGUE = ROOT / "catalogue/capabilities.json"
START, END = "<!-- catalogue:start -->", "<!-- catalogue:end -->"

CATEGORIES = {
    "providers": ("AI providers", "AI доставчици"),
    "knowledge": ("Knowledge and persistent context", "Знания и траен контекст"),
    "coordination": ("Agent coordination", "Координация на агентите"),
    "efficiency": ("Engineering efficiency", "Ефективност на работата"),
    "decisions": ("Interactive decisions", "Интерактивни решения"),
    "managers": ("Skill and capability management", "Управление на умения и възможности"),
    "web": ("Web design", "Уеб дизайн"),
    "browser": ("Browser verification", "Проверка в браузър"),
    "3d": ("3D creation", "3D създаване"),
    "game": ("Game development", "Разработка на игри"),
    "audio": ("Audio and video", "Звук и видео"),
    "visualization": ("Technical visualization", "Техническа визуализация"),
    "compute": ("Local and remote compute", "Локални и отдалечени изчисления"),
    "security": ("Security, delivery and verification", "Сигурност, внедряване и проверка"),
}
STATUSES = {
    "production": ("Used in production", "В реална употреба"),
    "development": ("Used during development", "Използва се при разработка"),
    "installed": ("Installed and qualified", "Инсталирано и проверено"),
    "on-demand": ("Available on demand", "Достъпно при нужда"),
    "admitted": ("Admitted, not installed", "Одобрено, но неинсталирано"),
    "candidate": ("Candidate", "Кандидат"),
    "reference": ("Reference only", "Само за справка"),
    "rejected": ("Rejected or redundant", "Отхвърлено или излишно"),
    "awaiting": ("Awaiting verification", "Очаква проверка"),
}
HEAD = {
    "en": ("Capability", "What it does", "Status", "License", "Know before you use it"),
    "bg": ("Възможност", "Какво прави", "Статус", "Лиценз", "Преди да го използвате"),
}


def tables(entries: list[dict], lang: str) -> str:
    column = 0 if lang == "en" else 1
    out: list[str] = []
    for category, names in CATEGORIES.items():
        out += [f"## {names[column]}", "", "| " + " | ".join(HEAD[lang]) + " |", "|---|---|---|---|---|"]
        for e in (x for x in entries if x["category"] == category):
            name = f"[{e['name']}]({e['url']})" if e["url"] else e["name"]
            if e["version"]:
                name += f" {e['version']}"
            cells = (name, e["summary"][lang], STATUSES[e["status"]][column], e["license"], e["limits"][lang])
            out.append("| " + " | ".join(c.replace("|", "\\|") for c in cells) + " |")
        out.append("")
    return "\n".join(out)


def render(path: Path, lang: str) -> tuple[str, str]:
    entries = json.loads(CATALOGUE.read_text(encoding="utf-8"))["capabilities"]
    current = path.read_text(encoding="utf-8")
    head, rest = current.split(START)
    tail = rest.split(END)[1]
    return current, f"{head}{START}\n\n{tables(entries, lang)}\n{END}{tail}"


def stale(write: bool) -> list[str]:
    found = []
    for rel, lang in (("CAPABILITIES.md", "en"), ("CAPABILITIES.bg.md", "bg")):
        path = ROOT / rel
        current, wanted = render(path, lang)
        if current != wanted:
            found.append(rel)
            if write:
                path.write_text(wanted, encoding="utf-8", newline="\n")
    return found


if __name__ == "__main__":
    check = "--check" in sys.argv[1:]
    changed = stale(write=not check)
    print(("out of date: " if check else "updated: ") + (", ".join(changed) or "none"))
    raise SystemExit(1 if check and changed else 0)
