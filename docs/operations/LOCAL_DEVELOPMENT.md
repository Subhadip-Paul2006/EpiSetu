# Local development

**Verified checkout facts:** dependencies are in `requirements.txt`; source uses modern annotations/Pydantic v2 APIs. No `pyproject.toml`, lockfile, formatter, linter, CI, or tests are present. Python 3.11+ is a project target in existing docs, not independently verified as exclusive support.

PowerShell setup (not executed here):

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m eval.synthea_gen
```

The final command exists in source but was not run in this task. It prints synthetic examples and does not start an app. No SQLite database path is configured. Model, frontend, server, test/lint/type-check setup is absent. Do not use real data or install weights for this docs workflow. See [README](../../README.md) and [deployment](DEPLOYMENT.md).
