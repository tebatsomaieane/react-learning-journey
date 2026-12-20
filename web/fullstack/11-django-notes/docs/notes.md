# Notes

- Installed Django 6.1.4 / DRF 3.18.3 in this environment; requirements.txt pins those exact versions so the verified build is reproducible.
- The subagent that started this project failed at the reporting step, so the partially written files were completed and verified here.
- SSE uses a 25-second response window; the client receives an event and reloads. The browser stream is authenticated with the same JWT used by the API.
- `node_modules`, `.venv`, `db.sqlite3`, and `schema.yml` are ignored; only source is committed.
- The default `DJANGO_SECRET_KEY` in settings is a long dev-only placeholder to avoid insecure-key warnings in local runs; production should set a real secret via environment.
