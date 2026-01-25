from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from typing import List
import tempfile
import os
from app.config.settings import settings

class FileProcessor:
    
    def __init__(self):
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
            length_function=len,
        )
    
    async def process_file(self, file_content: bytes, filename: str, file_type: str) -> List[Document]:
        """Process uploaded file and return chunked documents"""
        
        # Create temporary file
        with tempfile.NamedTemporaryFile(delete=False, suffix=file_type) as tmp_file:
            tmp_file.write(file_content)
            tmp_path = tmp_file.name
        
        try:
            # Load document based on file type
            if file_type == ".pdf":
                loader = PyPDFLoader(tmp_path)
            elif file_type in [".txt", ".md"]:
                loader = TextLoader(tmp_path, encoding="utf-8")
            else:
                raise ValueError(f"Unsupported file type: {file_type}")
            
            # Load and split
            documents = loader.load()
            chunks = self.text_splitter.split_documents(documents)
            
            # Add metadata
            for i, chunk in enumerate(chunks):
                chunk.metadata.update({
                    "filename": filename,
                    "file_type": file_type,
                    "chunk_index": i,
                    "total_chunks": len(chunks)
                })
            
            return chunks
            
        finally:
            # Clean up temporary file
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
    
    def validate_file(self, filename: str, file_size: int) -> tuple[bool, str]:
        """Validate file extension and size"""
        
        file_ext = os.path.splitext(filename)[1].lower()
        
        if file_ext not in settings.ALLOWED_EXTENSIONS:
            return False, f"File type {file_ext} not allowed. Allowed: {settings.ALLOWED_EXTENSIONS}"
        
        if file_size > settings.MAX_FILE_SIZE:
            return False, f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE / (1024*1024)}MB"
        
        return True, "Valid"