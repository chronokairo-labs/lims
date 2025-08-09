from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
from routers import flashcards, ai_generator, reviews

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AnkiVirtual - IA para Concursos",
    description="Aplicativo de flashcards com geração automática de questões usando IA local",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(flashcards.router, prefix="/api/flashcards", tags=["flashcards"])
app.include_router(ai_generator.router, prefix="/api/ai", tags=["ai-generator"])
app.include_router(reviews.router, prefix="/api/reviews", tags=["reviews"])

@app.get("/")
async def root():
    return {"message": "AnkiVirtual API - Sistema de Flashcards com IA para Concursos"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)