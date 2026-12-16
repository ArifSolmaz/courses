"""Validate and execute every PHY102 notebook; aggregate failures."""
from pathlib import Path
import argparse
import ast
import os
import traceback
import subprocess
import sys
import nbformat
from nbclient import NotebookClient

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "qa-results" / "notebooks"
OUT.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("MPLBACKEND", "Agg")
failures = []
subprocess.run([sys.executable, str(ROOT / "qa/check_curriculum.py")], check=True)
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--sequence", choices=["all", "current", "archive"], default="all")
parser.add_argument("--start", type=int, default=1, choices=range(1, 15))
parser.add_argument("--end", type=int, default=14, choices=range(1, 15))
args = parser.parse_args()
if args.start > args.end:
    parser.error("--start must not exceed --end")
prefixes = {"all": ("Teaching_", ""), "current": ("Teaching_",), "archive": ("",)}
paths = [ROOT / "notebooks" / f"{prefix}Week_{week:02d}.ipynb"
         for prefix in prefixes[args.sequence] for week in range(args.start, args.end+1)]
for path in paths:
    try:
        nb = nbformat.read(path, as_version=4)
        nbformat.validate(nb)
        from IPython.core.inputtransformer2 import TransformerManager
        transformer = TransformerManager()
        for i, cell in enumerate(nb.cells):
            if cell.cell_type == "code":
                try:
                    ast.parse(transformer.transform_cell(cell.source))
                except SyntaxError as exc:
                    raise SyntaxError(f"{path.name}, cell {i}: {exc}") from exc
        client = NotebookClient(nb, timeout=240, kernel_name="python3",
                                resources={"metadata": {"path": str(path.parent)}},
                                allow_errors=False)
        client.execute()
        print(f"PASS {path.name}", flush=True)
    except Exception:
        failures.append(path.name)
        print(f"FAIL {path.name}", flush=True)
        traceback.print_exc()
    finally:
        if 'nb' in locals():
            nbformat.write(nb, OUT / path.name)
            del nb
print(f"Executed {len(paths)-len(failures)} of {len(paths)} notebooks", flush=True)
if failures:
    raise SystemExit("Notebook failures: " + ", ".join(failures))
