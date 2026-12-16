"""Validate and execute every PHY102 notebook; aggregate failures."""
from pathlib import Path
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
paths = [ROOT / "notebooks" / f"{prefix}Week_{week:02d}.ipynb"
         for prefix in ("Teaching_", "") for week in range(1, 15)]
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
