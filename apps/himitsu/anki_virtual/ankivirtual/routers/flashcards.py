from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import Flashcard, Theme
from schemas import FlashcardCreate, Flashcard as FlashcardSchema, ThemeCreate, Theme as ThemeSchema

router = APIRouter()

@router.post("/themes/", response_model=ThemeSchema)
def create_theme(theme: ThemeCreate, db: Session = Depends(get_db)):
    db_theme = Theme(**theme.dict())
    db.add(db_theme)
    db.commit()
    db.refresh(db_theme)
    return db_theme

@router.get("/themes/", response_model=List[ThemeSchema])
def get_themes(db: Session = Depends(get_db)):
    return db.query(Theme).all()

@router.get("/themes/{theme_id}/flashcards", response_model=List[FlashcardSchema])
def get_flashcards_by_theme(theme_id: int, db: Session = Depends(get_db)):
    return db.query(Flashcard).filter(Flashcard.theme_id == theme_id).all()

@router.post("/", response_model=FlashcardSchema)
def create_flashcard(flashcard: FlashcardCreate, db: Session = Depends(get_db)):
    db_flashcard = Flashcard(**flashcard.dict())
    db.add(db_flashcard)
    db.commit()
    db.refresh(db_flashcard)
    return db_flashcard

@router.get("/{flashcard_id}", response_model=FlashcardSchema)
def get_flashcard(flashcard_id: int, db: Session = Depends(get_db)):
    flashcard = db.query(Flashcard).filter(Flashcard.id == flashcard_id).first()
    if not flashcard:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    return flashcard

@router.delete("/{flashcard_id}")
def delete_flashcard(flashcard_id: int, db: Session = Depends(get_db)):
    flashcard = db.query(Flashcard).filter(Flashcard.id == flashcard_id).first()
    if not flashcard:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    db.delete(flashcard)
    db.commit()
    return {"message": "Flashcard deleted successfully"}