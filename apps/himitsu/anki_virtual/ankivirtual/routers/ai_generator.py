from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import ollama
import json
from database import get_db
from models import Theme, Flashcard
from schemas import AIGenerationRequest, AIGenerationResponse

router = APIRouter()

class AIService:
    @staticmethod
    def generate_questions(theme: str, num_questions: int = 5, difficulty: str = "medium"):
        try:
            prompt = f"""
Gere {num_questions} questões de concurso público sobre o tema "{theme}" no nível {difficulty}.
Para cada questão, forneça:
1. Uma pergunta clara e objetiva
2. A resposta correta completa
3. Uma breve explicação da resposta

Formato JSON:
{{
    "questions": [
        {{
            "question": "Pergunta aqui...",
            "answer": "Resposta completa aqui...",
            "explanation": "Explicação da resposta..."
        }}
    ]
}}

Foque em questões que são comuns em concursos públicos brasileiros.
"""

            response = ollama.chat(model='llama2', messages=[
                {
                    'role': 'user',
                    'content': prompt
                }
            ])
            
            content = response['message']['content']
            
            # Try to parse JSON from the response
            try:
                result = json.loads(content)
                return result.get('questions', [])
            except json.JSONDecodeError:
                # If JSON parsing fails, create a simple format
                return [{
                    "question": f"Questão sobre {theme} (gerada automaticamente)",
                    "answer": "Esta é uma resposta de exemplo. Configure o Ollama para melhores resultados.",
                    "explanation": "Explicação exemplo."
                }]
                
        except Exception as e:
            # Fallback questions if Ollama is not available
            return [{
                "question": f"Questão sobre {theme} - Exemplo",
                "answer": f"Esta é uma questão de exemplo sobre {theme}. Configure o Ollama para gerar questões reais.",
                "explanation": "Configure o serviço Ollama para gerar questões automáticas."
            }]

@router.post("/generate", response_model=AIGenerationResponse)
def generate_flashcards(request: AIGenerationRequest, db: Session = Depends(get_db)):
    # Check if theme exists, if not create it
    theme_obj = db.query(Theme).filter(Theme.name == request.theme).first()
    if not theme_obj:
        theme_obj = Theme(name=request.theme, description=f"Tema gerado automaticamente: {request.theme}")
        db.add(theme_obj)
        db.commit()
        db.refresh(theme_obj)
    
    # Generate questions using AI
    questions = AIService.generate_questions(
        theme=request.theme,
        num_questions=request.num_questions,
        difficulty=request.difficulty
    )
    
    # Create flashcards in database
    created_flashcards = []
    for q in questions:
        flashcard = Flashcard(
            question=q.get('question', ''),
            answer=q.get('answer', ''),
            theme_id=theme_obj.id,
            difficulty=1 if request.difficulty == "easy" else 2 if request.difficulty == "medium" else 3
        )
        db.add(flashcard)
        created_flashcards.append(q)
    
    db.commit()
    
    return AIGenerationResponse(
        questions=created_flashcards,
        theme_id=theme_obj.id
    )

@router.get("/ollama-status")
def check_ollama_status():
    try:
        models = ollama.list()
        return {"status": "connected", "models": models}
    except Exception as e:
        return {"status": "disconnected", "error": str(e)}