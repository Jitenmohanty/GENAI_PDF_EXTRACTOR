from pydantic import BaseModel, Field
from typing import Optional, List, Literal
from datetime import datetime
from bson import ObjectId

class ChatQueryRequest(BaseModel):
    question: str
    user_id: str = "default_user"
    llm: Literal["auto", "gemini", "openai"] = "auto"
    session_id: Optional[str] = None
    document_ids: Optional[List[str]] = None

class SourceReference(BaseModel):
    document_id: str
    filename: str
    chunk_index: int
    relevance_score: float
    content_preview: str

class ChatQueryResponse(BaseModel):
    answer: str
    sources: List[SourceReference]
    llm_used: str
    tokens_used: Optional[int] = None
    session_id: str
    created_at: datetime

class ChatMessage(BaseModel):
    id: str = Field(alias="_id")
    session_id: str
    user_id: str
    role: Literal["user", "assistant"]
    content: str
    sources: Optional[List[SourceReference]] = None
    llm_used: Optional[str] = None
    created_at: datetime
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class ChatSession(BaseModel):
    id: str = Field(alias="_id")
    user_id: str
    title: str
    created_at: datetime
    updated_at: datetime
    message_count: int = 0
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class ChatHistoryResponse(BaseModel):
    session: ChatSession
    messages: List[ChatMessage]