from datetime import datetime
from bson import ObjectId
from typing import List, Optional
from app.database.mongodb import get_documents_collection
from app.services.vector_service import VectorService
from app.utils.file_processor import FileProcessor
from app.models.document import DocumentResponse, DocumentListResponse

class DocumentService:
    
    def __init__(self):
        self.collection = get_documents_collection()
        self.vector_service = VectorService()
        self.file_processor = FileProcessor()
    
    async def create_document(
        self,
        file_content: bytes,
        filename: str,
        file_type: str,
        file_size: int,
        uploaded_by: str
    ) -> DocumentResponse:
        """Process and store a new document"""
        
        # Process file into chunks
        chunks = await self.file_processor.process_file(file_content, filename, file_type)
        
        # Create document record in MongoDB
        document_data = {
            "filename": filename,
            "file_type": file_type,
            "file_size": file_size,
            "total_chunks": len(chunks),
            "uploaded_by": uploaded_by,
            "created_at": datetime.utcnow(),
            "status": "processing"
        }
        
        result = self.collection.insert_one(document_data)
        document_id = str(result.inserted_id)
        
        # Add chunks to vector store
        await self.vector_service.add_documents(chunks, document_id)
        
        # Update status
        self.collection.update_one(
            {"_id": result.inserted_id},
            {"$set": {"status": "processed"}}
        )
        
        # Fetch and return document
        document = self.collection.find_one({"_id": result.inserted_id})
        document["_id"] = str(document["_id"])
        
        return DocumentResponse(**document)
    
    async def get_document(self, document_id: str) -> Optional[DocumentResponse]:
        """Get a single document by ID"""
        
        if not ObjectId.is_valid(document_id):
            return None
        
        document = self.collection.find_one({"_id": ObjectId(document_id)})
        
        if document:
            document["_id"] = str(document["_id"])
            return DocumentResponse(**document)
        
        return None
    
    async def list_documents(
        self,
        uploaded_by: Optional[str] = None,
        skip: int = 0,
        limit: int = 50
    ) -> DocumentListResponse:
        """List all documents with pagination"""
        
        query = {}
        if uploaded_by:
            query["uploaded_by"] = uploaded_by
        
        total = self.collection.count_documents(query)
        
        cursor = self.collection.find(query).sort("created_at", -1).skip(skip).limit(limit)
        
        documents = []
        for doc in cursor:
            doc["_id"] = str(doc["_id"])
            documents.append(DocumentResponse(**doc))
        
        return DocumentListResponse(documents=documents, total=total)
    
    async def delete_document(self, document_id: str) -> bool:
        """Delete a document and its embeddings"""
        
        if not ObjectId.is_valid(document_id):
            return False
        
        # Delete from vector store
        await self.vector_service.delete_document(document_id)
        
        # Delete from MongoDB
        result = self.collection.delete_one({"_id": ObjectId(document_id)})
        
        return result.deleted_count > 0