from fastapi import APIRouter, UploadFile, File, HTTPException, Query, BackgroundTasks
from typing import Optional
import os
from app.services.document_service import DocumentService
from app.utils.file_processor import FileProcessor
from app.models.document import DocumentResponse, DocumentListResponse

router = APIRouter(prefix="/documents", tags=["Documents"])
document_service = DocumentService()
file_processor = FileProcessor()

@router.post("/upload", response_model=DocumentResponse, status_code=201)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    uploaded_by: str = Query("default_user")
):
    """
    Upload and process a document (PDF, TXT, MD)
    
    - Validates file type and size
    - Extracts text and chunks it
    - Stores in MongoDB and ChromaDB
    """
    
    # Get file details
    filename = file.filename
    file_ext = os.path.splitext(filename)[1].lower()
    
    # Read file content
    content = await file.read()
    file_size = len(content)
    
    # Validate file
    is_valid, message = file_processor.validate_file(filename, file_size)
    if not is_valid:
        raise HTTPException(status_code=400, detail=message)
    
    # Process document
    try:
        document = await document_service.create_document(
            file_content=content,
            filename=filename,
            file_type=file_ext,
            file_size=file_size,
            uploaded_by=uploaded_by
        )
        
        return document
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing document: {str(e)}")

@router.get("/", response_model=DocumentListResponse)
async def list_documents(
    uploaded_by: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    """
    List all documents with pagination
    
    - Filter by uploaded_by (optional)
    - Paginated results
    """
    
    return await document_service.list_documents(
        uploaded_by=uploaded_by,
        skip=skip,
        limit=limit
    )

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(document_id: str):
    """Get a single document by ID"""
    
    document = await document_service.get_document(document_id)
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return document

@router.delete("/{document_id}")
async def delete_document(document_id: str):
    """
    Delete a document
    
    - Removes from MongoDB
    - Removes embeddings from ChromaDB
    """
    
    success = await document_service.delete_document(document_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {"message": "Document deleted successfully", "document_id": document_id}