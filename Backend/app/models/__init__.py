# app/models/__init__.py
from .document import DocumentResponse, DocumentCreate, DocumentListResponse
from .chat import ChatQueryRequest, ChatQueryResponse, ChatHistoryResponse

__all__ = [
    "DocumentResponse",
    "DocumentCreate", 
    "DocumentListResponse",
    "ChatQueryRequest",
    "ChatQueryResponse",
    "ChatHistoryResponse"
]