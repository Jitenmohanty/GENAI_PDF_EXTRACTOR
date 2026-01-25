from fastapi import APIRouter, HTTPException
from typing import List
from app.services.chat_service import ChatService
from app.models.chat import (
    ChatQueryRequest,
    ChatQueryResponse,
    ChatHistoryResponse,
    ChatSession
)

router = APIRouter(prefix="/chat", tags=["Chat"])
chat_service = ChatService()

@router.post("/query", response_model=ChatQueryResponse)
async def query(request: ChatQueryRequest):
    """
    Ask a question using RAG
    
    - Searches relevant documents in ChromaDB
    - Generates answer using selected LLM (auto/gemini/openai)
    - Returns answer with source citations
    - Creates/updates chat session
    """
    
    try:
        response = await chat_service.process_query(
            question=request.question,
            user_id=request.user_id,
            llm_preference=request.llm,
            session_id=request.session_id,
            document_ids=request.document_ids
        )
        
        return response
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

@router.get("/history/{session_id}", response_model=ChatHistoryResponse)
async def get_chat_history(session_id: str):
    """
    Get full chat history for a session
    
    - Returns session metadata
    - Returns all messages in chronological order
    """
    
    history = await chat_service.get_chat_history(session_id)
    
    if not history:
        raise HTTPException(status_code=404, detail="Chat session not found")
    
    return history

@router.get("/sessions/{user_id}", response_model=List[ChatSession])
async def get_user_sessions(user_id: str):
    """
    Get all chat sessions for a user
    
    - Returns list of sessions ordered by most recent
    """
    
    sessions = await chat_service.list_user_sessions(user_id)
    
    return sessions