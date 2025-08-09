from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Boolean, ForeignKey
from sqlalchemy.relationship import relationship
from sqlalchemy.sql import func
from database import Base

class Theme(Base):
    __tablename__ = "themes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True)
    description = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    flashcards = relationship("Flashcard", back_populates="theme")

class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(Integer, primary_key=True, index=True)
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    theme_id = Column(Integer, ForeignKey("themes.id"))
    difficulty = Column(Integer, default=1)  # 1-5 scale
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    theme = relationship("Theme", back_populates="flashcards")
    reviews = relationship("Review", back_populates="flashcard")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    flashcard_id = Column(Integer, ForeignKey("flashcards.id"))
    quality = Column(Integer, nullable=False)  # 0-5 (SM-2 algorithm)
    easiness = Column(Float, default=2.5)
    interval = Column(Integer, default=1)
    repetitions = Column(Integer, default=0)
    next_review = Column(DateTime(timezone=True))
    reviewed_at = Column(DateTime(timezone=True), server_default=func.now())
    
    flashcard = relationship("Flashcard", back_populates="reviews")