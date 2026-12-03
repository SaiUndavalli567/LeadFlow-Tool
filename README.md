# LeadFlow

A small dashboard that lists all your projects in a left sidebar, with details for the selected one on the right.

## Run

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Projects

- `projects.json` – committed list (public repos only).
- `projects.local.json` – git-ignored list for private repos. Same format; loaded automatically if present.
- Set `"location": "laptop"` on an entry to show it under **Other laptop**.

Entry format:

```json
{ "name": "repo", "owner": "user", "visibility": "public", "pushed_at": "2026-01-01", "url": "https://github.com/user/repo", "location": "github" }
```
