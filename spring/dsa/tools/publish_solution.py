"""Publish Week N assignment solution from private folder to student site after deadline.

Reads private directory from DSA_PRIVATE_DIR env var or git-ignored .private-config.json.
"""
import argparse
import json
import os
from pathlib import Path

DSA_ROOT = Path(__file__).resolve().parents[1]
MARKER = "INSTRUCTOR" + "-ONLY"


def resolve_private_dir():
    env = os.environ.get("DSA_PRIVATE_DIR")
    if env:
        return Path(env)
    cfg = DSA_ROOT / ".private-config.json"
    if cfg.exists():
        data = json.loads(cfg.read_text())
        if data.get("privateDir"):
            return Path(data["privateDir"])
    raise SystemExit("Set DSA_PRIVATE_DIR or create git-ignored spring/dsa/.private-config.json")


def main():
    ap = argparse.ArgumentParser(description="Publish Week N assignment solution to spring/dsa/wN/")
    ap.add_argument("--week", type=int, required=True)
    args = ap.parse_args()

    priv = resolve_private_dir()
    src = priv / f"w{args.week}" / "assignment_solution_publishable.html"
    if not src.exists():
        raise SystemExit(f"Missing {src}")
    content = src.read_text()
    # Strip the instructor-only marker lines before publishing to the student site
    cleaned = "\n".join(ln for ln in content.splitlines() if MARKER not in ln) + "\n"
    dest = DSA_ROOT / f"w{args.week}" / "assignment-solution.html"
    dest.write_text(cleaned)
    print(f"Published Week {args.week} assignment solution to {dest}")


if __name__ == "__main__":
    main()
