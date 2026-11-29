# PyQuest Automated Verification Suite

Located outside `fall/cp1/pyquest/` so no test scripts or network mocks are ever served under the public PyQuest app. Contains **zero** real PyQuest answers, solutions, or credentials.

## Tests

1. **Security, Zero-Leakage, Git-Hygiene & SQL Audit** (Node built-ins only):
   ```bash
   node tools/pyquest-tests/security-scan.mjs
   ```

2. **Full Playwright + Real Pyodide Browser E2E Suite**:
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs
   ```
   Optional AFTER screenshots (always point outside the git repository):
   ```bash
   node tools/pyquest-tests/e2e-pyquest.mjs --screenshots-dir /tmp/pyquest-shots
   ```
