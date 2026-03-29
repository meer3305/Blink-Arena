from fastapi import APIRouter, Depends, Query, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.db import get_db
from app.schemas.score import LeaderboardResponse, ScoreOut, ScoreSubmit
from app.services.leaderboard import fetch_top_scores, find_rank, save_score
from app.services.ws import manager

router = APIRouter()


def to_score_out(items, db: Session, mode: str = "all") -> list[ScoreOut]:
    response: list[ScoreOut] = []
    for row in items:
        response.append(
            ScoreOut(
                id=row.id,
                player_name=row.player_name,
                department=row.department,
                mode=row.mode,
                score=row.score,
                completion_time=row.completion_time,
                accuracy=row.accuracy,
                reaction_time_ms=row.reaction_time_ms,
                total_blinks=row.total_blinks,
                miss_rate=row.miss_rate,
                created_at=row.created_at,
                rank=find_rank(db, row, mode),
            )
        )
    return response


@router.post("/scores", response_model=ScoreOut)
async def submit_score(payload: ScoreSubmit, db: Session = Depends(get_db)):
    stored = save_score(db, payload)
    rank = find_rank(db, stored, payload.mode)
    score_payload = ScoreOut(
        id=stored.id,
        player_name=stored.player_name,
        department=stored.department,
        mode=stored.mode,
        score=stored.score,
        completion_time=stored.completion_time,
        accuracy=stored.accuracy,
        reaction_time_ms=stored.reaction_time_ms,
        total_blinks=stored.total_blinks,
        miss_rate=stored.miss_rate,
        created_at=stored.created_at,
        rank=rank,
    )

    top = to_score_out(fetch_top_scores(db, payload.mode, settings.top_limit), db, payload.mode)
    await manager.broadcast(payload.mode, {"type": "leaderboard_update", "mode": payload.mode, "entries": [e.model_dump(mode="json") for e in top]})
    await manager.broadcast("all", {"type": "leaderboard_update", "mode": payload.mode, "entries": [e.model_dump(mode="json") for e in top]})

    return score_payload


@router.get("/leaderboard", response_model=LeaderboardResponse)
def get_leaderboard(
    mode: str = Query(default="all", pattern="^(all|classic|speed_blitz|survival|math_attack|duel)$"),
    db: Session = Depends(get_db),
):
    rows = fetch_top_scores(db, mode, settings.top_limit)
    return LeaderboardResponse(mode=mode, entries=to_score_out(rows, db, mode))


@router.websocket("/ws/leaderboard/{mode}")
async def leaderboard_socket(websocket: WebSocket, mode: str):
    await manager.connect(mode, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(mode, websocket)
