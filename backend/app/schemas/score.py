from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field

GameMode = Literal["classic", "speed_blitz", "survival", "math_attack", "duel"]


class AnalyticsPayload(BaseModel):
    accuracy: float = Field(ge=0, le=100)
    reaction_time_ms: float = Field(ge=0)
    total_blinks: int = Field(ge=0)
    miss_rate: float = Field(ge=0, le=100)


class ScoreSubmit(BaseModel):
    player_name: str = Field(min_length=1, max_length=64)
    department: str | None = Field(default=None, max_length=64)
    mode: GameMode
    score: int = Field(ge=0)
    completion_time: float = Field(gt=0)
    analytics: AnalyticsPayload


class ScoreOut(BaseModel):
    id: int
    player_name: str
    department: str | None
    mode: GameMode
    score: int
    completion_time: float
    accuracy: float
    reaction_time_ms: float
    total_blinks: int
    miss_rate: float
    created_at: datetime
    rank: int


class LeaderboardResponse(BaseModel):
    mode: GameMode | Literal["all"]
    entries: list[ScoreOut]
