"""FastAPI wrapper around answer(), plus the single-page UI.

Phase 4 asks for a rate limit and a question-length cap before this goes
public — both are here, because "add it later" never happens.
"""

import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from ytrag import config

STATIC_DIR = Path(__file__).resolve().parent / "static"
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"
_ALT_DIST = Path(__file__).resolve().parents[1] / "frontend" / "dist"
_ALT_DIR = Path(__file__).resolve().parents[1] / "frontend"

if (FRONTEND_DIST / "index.html").exists():
    WEB_DIR = FRONTEND_DIST
elif (_ALT_DIST / "index.html").exists():
    WEB_DIR = _ALT_DIST
elif (FRONTEND_DIR / "index.html").exists():
    WEB_DIR = FRONTEND_DIR
elif (_ALT_DIR / "index.html").exists():
    WEB_DIR = _ALT_DIR
else:
    WEB_DIR = STATIC_DIR

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Instant startup lifespan."""
    yield


app = FastAPI(title="YT Lecture RAG", version="0.1.0", lifespan=lifespan)


class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=config.MAX_QUESTION_CHARS)
    top_k: int = Field(default=config.TOP_K, ge=1, le=20)


# A dict of deques is enough for one process on a free tier. Behind more than
# one worker this becomes per-worker, so move it to Redis before it matters.
_HITS: dict[str, deque] = defaultdict(deque)
# Timestamp of the last full purge — prevents the dict growing unboundedly
# when bots or unique IPs hammer the service over time.
_LAST_PURGE: float = 0.0
_PURGE_INTERVAL = 300  # purge stale IP entries every 5 minutes


def _rate_limit(request: Request) -> None:
    global _LAST_PURGE
    client = request.client.host if request.client else "unknown"
    now = time.monotonic()
    window = _HITS[client]

    while window and now - window[0] > config.RATE_LIMIT_WINDOW_SECONDS:
        window.popleft()

    if len(window) >= config.RATE_LIMIT_REQUESTS:
        raise HTTPException(
            status_code=429,
            detail=f"Slow down — max {config.RATE_LIMIT_REQUESTS} questions per "
            f"{config.RATE_LIMIT_WINDOW_SECONDS}s.",
        )
    window.append(now)

    # Periodically evict IPs whose deque is now empty so the dict never
    # accumulates a stale entry for every unique visitor since startup.
    if now - _LAST_PURGE > _PURGE_INTERVAL:
        _LAST_PURGE = now
        empty = [ip for ip, q in _HITS.items() if not q]
        for ip in empty:
            del _HITS[ip]


@app.get("/health")
def health():
    return {"status": "ok", "model": config.LLM_MODEL, "embed_model": config.EMBED_MODEL}


@app.get("/stats")
def stats():
    from ytrag.index import stats as index_stats
    info = index_stats()
    info.pop("videos", None)
    return info


@app.post("/search")
def search(payload: AskRequest, request: Request):
    """The main endpoint. No LLM, so no quota, no latency, no hallucination.

    Rate limiting is deliberately not applied here — this costs nothing beyond
    one embedding and one vector query, so there is no reason to ration it.
    """
    from ytrag.answer import search_only
    return search_only(payload.question, top_k=payload.top_k)


@app.post("/ask")
def ask(payload: AskRequest, request: Request):
    from groq import APIStatusError, RateLimitError
    from ytrag.answer import answer as answer_question
    _rate_limit(request)
    try:
        return answer_question(payload.question, top_k=payload.top_k)
    except RateLimitError as exc:
        raise HTTPException(
            status_code=429,
            detail="The language model's usage quota is exhausted. "
            "This is a provider limit, not a problem with your question — try again later.",
        )
    except APIStatusError as exc:
        raise HTTPException(status_code=502, detail=f"Language model error: {exc.status_code}")
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc))


# Cache /meta so repeated page-loads don't re-read every transcript JSON.
_META_CACHE: Optional[dict] = None
_META_CACHE_AT: float = 0.0
_META_TTL = 3600  # refresh at most once per hour


@app.get("/meta")
def meta():
    """Numbers the front page shows. Cached for 1 h — reading every transcript
    JSON on every page load was pointlessly expensive.
    """
    global _META_CACHE, _META_CACHE_AT
    now = time.monotonic()
    if _META_CACHE is not None and now - _META_CACHE_AT < _META_TTL:
        return _META_CACHE

    from ytrag.transcribe import cached_video_ids, load_transcript

    ids = cached_video_ids()
    seconds = 0.0
    for vid in ids:
        data = load_transcript(vid)
        if data and data.get("segments"):
            seconds += data["segments"][-1]["end"]
    result = {"lectures": len(ids), "hours": round(seconds / 3600, 1)}
    _META_CACHE = result
    _META_CACHE_AT = now
    return result


@app.get("/")
def index():
    return FileResponse(WEB_DIR / "index.html")


if (WEB_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=WEB_DIR / "assets"), name="assets")

if WEB_DIR.exists():
    app.mount("/static", StaticFiles(directory=WEB_DIR), name="static")
