from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import math
from database import get_db
from models import Review, Flashcard
from schemas import ReviewCreate, Review as ReviewSchema

router = APIRouter()

class SpacedRepetitionAlgorithm:
    @staticmethod
    def calculate_next_review(quality: int, easiness: float, interval: int, repetitions: int):
        """
        Implementação do algoritmo SM-2 (SuperMemo 2)
        quality: 0-5 (0=complete blackout, 5=perfect response)
        """
        if quality >= 3:
            if repetitions == 0:
                interval = 1
            elif repetitions == 1:
                interval = 6
            else:
                interval = round(interval * easiness)
            repetitions += 1
        else:
            repetitions = 0
            interval = 1
        
        easiness = easiness + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
        if easiness < 1.3:
            easiness = 1.3
        
        next_review = datetime.now() + timedelta(days=interval)
        
        return easiness, interval, repetitions, next_review

@router.post("/", response_model=ReviewSchema)
def create_review(review: ReviewCreate, db: Session = Depends(get_db)):
    # Check if flashcard exists
    flashcard = db.query(Flashcard).filter(Flashcard.id == review.flashcard_id).first()
    if not flashcard:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    
    # Get last review for this flashcard
    last_review = db.query(Review).filter(
        Review.flashcard_id == review.flashcard_id
    ).order_by(Review.reviewed_at.desc()).first()
    
    # Calculate spaced repetition values
    if last_review:
        easiness, interval, repetitions, next_review = SpacedRepetitionAlgorithm.calculate_next_review(
            quality=review.quality,
            easiness=last_review.easiness,
            interval=last_review.interval,
            repetitions=last_review.repetitions
        )
    else:
        easiness, interval, repetitions, next_review = SpacedRepetitionAlgorithm.calculate_next_review(
            quality=review.quality,
            easiness=2.5,
            interval=1,
            repetitions=0
        )
    
    # Create new review record
    db_review = Review(
        flashcard_id=review.flashcard_id,
        quality=review.quality,
        easiness=easiness,
        interval=interval,
        repetitions=repetitions,
        next_review=next_review
    )
    
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    
    return db_review

@router.get("/due")
def get_due_flashcards(db: Session = Depends(get_db)):
    """Get flashcards that are due for review"""
    current_time = datetime.now()
    
    # Get flashcards that are due for review
    due_reviews = db.query(Review).filter(
        Review.next_review <= current_time
    ).all()
    
    # Get flashcards that have never been reviewed
    reviewed_flashcard_ids = db.query(Review.flashcard_id).distinct().all()
    reviewed_ids = [r[0] for r in reviewed_flashcard_ids]
    
    never_reviewed = db.query(Flashcard).filter(
        ~Flashcard.id.in_(reviewed_ids)
    ).all()
    
    due_flashcards = []
    for review in due_reviews:
        flashcard = db.query(Flashcard).filter(Flashcard.id == review.flashcard_id).first()
        if flashcard:
            due_flashcards.append({
                "flashcard": flashcard,
                "next_review": review.next_review,
                "repetitions": review.repetitions
            })
    
    for flashcard in never_reviewed:
        due_flashcards.append({
            "flashcard": flashcard,
            "next_review": None,
            "repetitions": 0
        })
    
    return {"due_flashcards": due_flashcards, "total_due": len(due_flashcards)}

@router.get("/stats/{flashcard_id}")
def get_flashcard_stats(flashcard_id: int, db: Session = Depends(get_db)):
    """Get review statistics for a specific flashcard"""
    reviews = db.query(Review).filter(Review.flashcard_id == flashcard_id).all()
    
    if not reviews:
        return {"message": "No reviews found for this flashcard"}
    
    total_reviews = len(reviews)
    avg_quality = sum(r.quality for r in reviews) / total_reviews
    last_review = max(reviews, key=lambda r: r.reviewed_at)
    
    return {
        "total_reviews": total_reviews,
        "average_quality": round(avg_quality, 2),
        "last_review": last_review.reviewed_at,
        "next_review": last_review.next_review,
        "current_interval": last_review.interval,
        "repetitions": last_review.repetitions
    }