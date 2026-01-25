import chromadb
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.documents import Document
from typing import List, Dict, Any
from app.config.settings import settings

class VectorService:
    
    def __init__(self):
        self.client = None
        self.collection = None
        self.embeddings = None
        self.vector_store = None
        self._initialize()
    
    def _initialize(self):
        """Initialize ChromaDB client and collection"""
        try:
            # Initialize ChromaDB client
            self.client = chromadb.HttpClient(
                host="api.trychroma.com",
                ssl=True,
                headers={"x-chroma-token": settings.CHROMA_API_KEY},
                tenant=settings.CHROMA_TENANT,
                database=settings.CHROMA_DATABASE
            )
            
            # Initialize embeddings (prefer OpenAI, fallback to Gemini)
            if settings.OPENAI_API_KEY:
                self.embeddings = OpenAIEmbeddings(
                    openai_api_key=settings.OPENAI_API_KEY
                )
            elif settings.GOOGLE_API_KEY:
                self.embeddings = GoogleGenerativeAIEmbeddings(
                    model="models/embedding-001",
                    google_api_key=settings.GOOGLE_API_KEY
                )
            else:
                raise ValueError("No embedding API key configured")
            
            # Get or create collection
            self.collection = self.client.get_or_create_collection(
                name=settings.CHROMA_COLLECTION_NAME
            )
            
            print(f"✅ ChromaDB initialized: {settings.CHROMA_COLLECTION_NAME}")
            
        except Exception as e:
            print(f"❌ ChromaDB initialization failed: {e}")
            raise e
    
    async def add_documents(
        self, 
        chunks: List[Document], 
        document_id: str
    ) -> int:
        """Add document chunks to vector store"""
        
        texts = [chunk.page_content for chunk in chunks]
        metadatas = []
        ids = []
        
        for i, chunk in enumerate(chunks):
            metadata = {
                "document_id": document_id,
                "filename": chunk.metadata.get("filename", ""),
                "file_type": chunk.metadata.get("file_type", ""),
                "chunk_index": i,
                "total_chunks": len(chunks)
            }
            metadatas.append(metadata)
            ids.append(f"{document_id}_chunk_{i}")
        
        # Generate embeddings
        embeddings = self.embeddings.embed_documents(texts)
        
        # Add to ChromaDB
        self.collection.add(
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas,
            ids=ids
        )
        
        return len(chunks)
    
    async def similarity_search(
        self, 
        query: str, 
        k: int = 5,
        filter_dict: Dict[str, Any] = None
    ) -> List[Dict]:
        """Search for similar documents"""
        
        # Generate query embedding
        query_embedding = self.embeddings.embed_query(query)
        
        # Search
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=k,
            where=filter_dict
        )
        
        # Format results
        formatted_results = []
        if results['documents'] and len(results['documents']) > 0:
            for i in range(len(results['documents'][0])):
                formatted_results.append({
                    "content": results['documents'][0][i],
                    "metadata": results['metadatas'][0][i],
                    "distance": results['distances'][0][i] if results.get('distances') else 0,
                })
        
        return formatted_results
    
    async def delete_document(self, document_id: str) -> bool:
        """Delete all chunks of a document"""
        try:
            # Get all chunks for this document
            results = self.collection.get(
                where={"document_id": document_id}
            )
            
            if results['ids']:
                self.collection.delete(ids=results['ids'])
                return True
            return False
            
        except Exception as e:
            print(f"Error deleting document from vector store: {e}")
            return False