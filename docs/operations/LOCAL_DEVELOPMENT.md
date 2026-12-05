# Local development

**Verified checkout facts:** no `package.json`, TypeScript config, lockfile, Telegram scaffold, formatter, linter, CI, or tests are present. The retained Python reference has `requirements.txt` and Pydantic v2 APIs. Python 3.11+ applies to that reference only, not the proposed application.

Optional Python reference setup (not executed here; installs dependencies only if deliberately chosen for separate reference work):

```powershell
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m eval.synthea_gen
```

The final command exists in source and prints synthetic examples; it does not start an app. No SQLite database path is configured. Target TypeScript work in Phase 1 must introduce a pinned package manifest, lockfile, compile step emitting compatible `tgcloud/` JavaScript, synthetic update tests and documented runtime checks. Node.js is local tooling, not the Telegram V8 runtime. Do not run Telegram login, push or migrate during this docs phase. Do not use real data or install weights. See [README](../../README.md) and [deployment](DEPLOYMENT.md).
