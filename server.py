import json
import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parent
WEB_DIR = ROOT / "web"
CONFIG_PATH = ROOT / "config.json"
JOBS_PATH = ROOT / "data" / "jobs.json"
TRACKING_PATH = ROOT / "data" / "tracking.json"

DEFAULT_SITE = {
    "title": "The Shortlist",
    "tagline": "Top matches for you",
    "footer_note": "Data lives in data/jobs.json and data/tracking.json.",
}

app = FastAPI(title="The Shortlist", docs_url=None, redoc_url=None, openapi_url=None)
app.mount("/static", StaticFiles(directory=WEB_DIR), name="static")


class TrackingUpdate(BaseModel):
    status: Literal["new", "interested", "applied", "not_a_fit"] | None = None
    note: str | None = Field(default=None, max_length=4000)


def read_json(path: Path, fallback: dict) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return fallback
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=500, detail=f"Invalid JSON in {path.name}") from exc


def write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=path.parent, prefix=f".{path.name}.", suffix=".tmp")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2, ensure_ascii=False)
            handle.write("\n")
        os.replace(tmp, path)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


def text_value(value: object, fallback: str) -> str:
    return value.strip() if isinstance(value, str) and value.strip() else fallback


def join_labels(labels: list[str]) -> str:
    if not labels:
        return "Selected locations"
    if len(labels) == 1:
        return labels[0]
    if len(labels) == 2:
        return f"{labels[0]} and {labels[1]}"
    return f"{', '.join(labels[:-1])}, and {labels[-1]}"


def site_payload(config: dict) -> dict:
    site = config.get("site") if isinstance(config.get("site"), dict) else {}
    searches = config.get("searches") if isinstance(config.get("searches"), list) else []
    labels = [
        item["label"].strip()
        for item in searches
        if isinstance(item, dict) and isinstance(item.get("label"), str) and item["label"].strip()
    ]
    return {
        "title": text_value(site.get("title"), DEFAULT_SITE["title"]),
        "tagline": text_value(site.get("tagline"), DEFAULT_SITE["tagline"]),
        "scope": text_value(site.get("scope"), join_labels(labels)),
        "footer_note": text_value(site.get("footer_note"), DEFAULT_SITE["footer_note"]),
    }


def merge_state(jobs_doc: dict, tracking_doc: dict, config: dict) -> dict:
    tracking = tracking_doc.get("roles", {})
    roles = []
    for role in jobs_doc.get("roles", []):
        entry = tracking.get(role["id"], {})
        roles.append(
            {
                **role,
                "tracking": {
                    "status": entry.get("status", "new"),
                    "note": entry.get("note", ""),
                    "updated_at": entry.get("updated_at"),
                },
            }
        )
    roles.sort(key=lambda role: (role.get("fit_score") or 0, role.get("posted_at") or ""), reverse=True)
    return {
        "meta": {
            "generated_at": jobs_doc.get("generated_at"),
            "week_label": jobs_doc.get("week_label"),
            "summary": jobs_doc.get("summary", ""),
            "run_notes": jobs_doc.get("run_notes", []),
        },
        "site": site_payload(config),
        "roles": roles,
    }


@app.get("/")
def index() -> FileResponse:
    return FileResponse(WEB_DIR / "index.html", headers={"Cache-Control": "no-store"})


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/api/state")
def state() -> dict:
    jobs_doc = read_json(JOBS_PATH, {"roles": []})
    tracking_doc = read_json(TRACKING_PATH, {"roles": {}})
    config = read_json(CONFIG_PATH, {})
    return merge_state(jobs_doc, tracking_doc, config)


@app.patch("/api/jobs/{job_id}")
def update_job(job_id: str, update: TrackingUpdate) -> dict:
    jobs_doc = read_json(JOBS_PATH, {"roles": []})
    known_ids = {role["id"] for role in jobs_doc.get("roles", [])}
    if job_id not in known_ids:
        raise HTTPException(status_code=404, detail="Unknown job id")

    tracking_doc = read_json(TRACKING_PATH, {"roles": {}})
    roles = tracking_doc.setdefault("roles", {})
    entry = roles.setdefault(job_id, {"status": "new", "note": "", "updated_at": None})
    if update.status is not None:
        entry["status"] = update.status
    if update.note is not None:
        entry["note"] = update.note
    entry["updated_at"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    write_json(TRACKING_PATH, tracking_doc)
    return {"id": job_id, "tracking": entry}
