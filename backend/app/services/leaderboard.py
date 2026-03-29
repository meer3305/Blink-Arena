from sqlalchemy import Select, select
from sqlalchemy.orm import Session

from app.models.score import Score


def _base_ranked_query(mode: str | None = None) -> Select[tuple[Score]]:
    query = select(Score)
    if mode and mode != "all":
        query = query.where(Score.mode == mode)
    return query.order_by(Score.score.desc(), Score.completion_time.asc(), Score.created_at.asc())


def fetch_top_scores(db: Session, mode: str = "all", limit: int = 10) -> list[Score]:
    return list(db.scalars(_base_ranked_query(mode).limit(limit)))


def find_rank(db: Session, score_obj: Score, mode: str = "all") -> int:
    ordered = list(db.scalars(_base_ranked_query(mode)))
    for idx, row in enumerate(ordered, start=1):
        if row.id == score_obj.id:
            return idx
    return len(ordered)


def save_score(db: Session, payload) -> Score:
    score = Score(
        player_name=payload.player_name,
        department=payload.department,
        mode=payload.mode,
        score=payload.score,
        completion_time=payload.completion_time,
        accuracy=payload.analytics.accuracy,
        reaction_time_ms=payload.analytics.reaction_time_ms,
        total_blinks=payload.analytics.total_blinks,
        miss_rate=payload.analytics.miss_rate,
    )
    db.add(score)
    db.commit()
    db.refresh(score)
    return score
