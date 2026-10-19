import os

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

# Allowlist de origens CORS via ambiente (separadas por vírgula).
# Padrão restrito às origens de desenvolvimento local; "*" desativa credentials.
_allowed_origins_raw = os.getenv("ANKI_ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
allowed_origins = [origin.strip() for origin in _allowed_origins_raw.split(",") if origin.strip()]
allow_credentials = "*" not in allowed_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allow_credentials,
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
    # Bind restrito a loopback por padrão; use HOST/PORT para expor em rede.
    uvicorn.run(app, host=os.getenv("HOST", "127.0.0.1"), port=int(os.getenv("PORT", "8000")), reload=False)