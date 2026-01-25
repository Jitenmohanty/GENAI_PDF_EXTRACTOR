from datetime import datetime
from bson import ObjectId
from typing import Optional, List
from app.database.mongodb import get_chat_sessions_collection, get_chat_messages_collection
from app.services.vector_service import VectorService
from app.services.llm_service import LLMService
from app.models.chat import (
    ChatQueryResponse, 
    SourceReference, 
    ChatHistoryResponse,
    ChatSession,
    ChatMessage
)

class ChatService:
    
    def __init__(self):
        self.sessions_collection = get_chat_sessions_collection()
        self.messages_collection = get_chat_messages_collection()
        self.vector_service = VectorService()
        self.llm_service = LLMService()
    
    async def process_query(
        self,
        question: str,
        user_id: str,
        llm_preference: str = "auto",
        session_id: Optional[str] = None,
        document_ids: Optional[List[str]] = None
    ) -> ChatQueryResponse:
        """Process a chat query using RAG"""
        
        # Get or create session
        if not session_id:
            session_id = await self._create_session(user_id, question)
        
        # Prepare filter for vector search
        filter_dict = None
        if document_ids and len(document_ids) > 0:
            if len(document_ids) == 1:
                filter_dict = {"document_id": document_ids[0]}
            else:
                filter_dict = {"document_id": {"$in": document_ids}}
        
        # Search for relevant chunks
        search_results = await self.vector_service.similarity_search(
            query=question,
            k=5,
            filter_dict=filter_dict
        )
        
        # Generate answer
        answer, llm_used = await self.llm_service.generate_answer(
            question=question,
            context_chunks=search_results,
            llm_preference=llm_preference
        )
        
        # Format sources
        sources = []
        for result in search_results:
            sources.append(SourceReference(
                document_id=result['metadata']['document_id'],
                filename=result['metadata']['filename'],
                chunk_index=result['metadata']['chunk_index'],
                relevance_score=round(1 - result['distance'], 3),
                content_preview=result['content'][:200] + "..."
            ))
        
        # Save messages
        await self._save_message(session_id, user_id, "user", question)
        await self._save_message(session_id, user_id, "assistant", answer, sources, llm_used)
        
        # Update session
        self.sessions_collection.update_one(
            {"_id": ObjectId(session_id)},
            {
                "$set": {"updated_at": datetime.utcnow()},
                "$inc": {"message_count": 2}
            }
        )
        
        return ChatQueryResponse(
            answer=answer,
            sources=sources,
            llm_used=llm_used,
            session_id=session_id,
            created_at=datetime.utcnow()
        )
    
    async def _create_session(self, user_id: str, first_question: str) -> str:
        """Create a new chat session"""
        
        # Generate title from first question
        title = await self.llm_service.generate_title(first_question)
        
        session_data = {
            "user_id": user_id,
            "title": title,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "message_count": 0
        }
        
        result = self.sessions_collection.insert_one(session_data)
        return str(result.inserted_id)
    
    async def _save_message(
        self,
        session_id: str,
        user_id: str,
        role: str,
        content: str,
        sources: Optional[List[SourceReference]] = None,
        llm_used: Optional[str] = None
    ):
        """Save a chat message"""
        
        message_data = {
            "session_id": session_id,
            "user_id": user_id,
            "role": role,
            "content": content,
            "sources": [s.dict() for s in sources] if sources else None,
            "llm_used": llm_used,
            "created_at": datetime.utcnow()
        }
        
        self.messages_collection.insert_one(message_data)
    
    async def get_chat_history(self, session_id: str) -> Optional[ChatHistoryResponse]:
        """Get chat history for a session"""
        
        if not ObjectId.is_valid(session_id):
            return None
        
        # Get session
        session = self.sessions_collection.find_one({"_id": ObjectId(session_id)})
        if not session:
            return None
        
        session["_id"] = str(session["_id"])
        
        # Get messages
        messages = []
        cursor = self.messages_collection.find(
            {"session_id": session_id}
        ).sort("created_at", 1)
        
        for msg in cursor:
            msg["_id"] = str(msg["_id"])
            messages.append(ChatMessage(**msg))
        
        return ChatHistoryResponse(
            session=ChatSession(**session),
            messages=messages
        )
    
    async def list_user_sessions(self, user_id: str) -> List[ChatSession]:
        """List all sessions for a user"""
        
        sessions = []
        cursor = self.sessions_collection.find(
            {"user_id": user_id}
        ).sort("updated_at", -1)
        
        for session in cursor:
            session["_id"] = str(session["_id"])
            sessions.append(ChatSession(**session))
        
        return sessions