from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ThemeBase(BaseModel):
    name: str
    description: Optional[str] = None

class ThemeCreate(ThemeBase):
    pass

class Theme(ThemeBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class FlashcardBase(BaseModel):
    question: str
    answer: str
    difficulty: Optional[int] = 1

class FlashcardCreate(FlashcardBase):
    theme_id: int

class Flashcard(FlashcardBase):
    id: int
    theme_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class ReviewBase(BaseModel):
    quality: int

class ReviewCreate(ReviewBase):
    flashcard_id: int

class Review(ReviewBase):
    id: int
    flashcard_id: int
    easiness: float
    interval: int
    repetitions: int
    next_review: Optional[datetime] = None
    reviewed_at: datetime
    
    class Config:
        from_attributes = True

class AIGenerationRequest(BaseModel):
    theme: str
    num_questions: Optional[int] = 5
    difficulty: Optional[str] = "medium"

class AIGenerationResponse(BaseModel):
    questions: List[dict]
    theme_id: int