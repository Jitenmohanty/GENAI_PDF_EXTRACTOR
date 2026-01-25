from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import PromptTemplate
from typing import List, Dict, Tuple
from app.config.settings import settings

class LLMService:
    
    def __init__(self):
        self.openai_llm = None
        self.gemini_llm = None
        self._initialize_llms()
    
    def _initialize_llms(self):
        """Initialize available LLMs"""
        
        if settings.OPENAI_API_KEY:
            self.openai_llm = ChatOpenAI(
                model="gpt-3.5-turbo",
                temperature=settings.TEMPERATURE,
                openai_api_key=settings.OPENAI_API_KEY
            )
            print("✅ OpenAI LLM initialized")
        
        if settings.GOOGLE_API_KEY:
            self.gemini_llm = ChatGoogleGenerativeAI(
                model="gemini-2.5-flash",
                temperature=settings.TEMPERATURE,
                google_api_key=settings.GOOGLE_API_KEY
            )
            print("✅ Gemini LLM initialized")
        
        if not self.openai_llm and not self.gemini_llm:
            raise ValueError("No LLM API keys configured")
    
    def select_llm(self, preference: str, question: str) -> Tuple[any, str]:
        """Select appropriate LLM based on preference and question complexity"""
        
        if preference == "openai" and self.openai_llm:
            return self.openai_llm, "openai"
        
        if preference == "gemini" and self.gemini_llm:
            return self.gemini_llm, "gemini"
        
        # Auto selection based on question complexity
        question_length = len(question.split())
        
        # Complex questions (20+ words) -> OpenAI if available
        if question_length > 20 and self.openai_llm:
            return self.openai_llm, "openai"
        
        # Simple questions -> Gemini (faster & free)
        if self.gemini_llm:
            return self.gemini_llm, "gemini"
        
        # Fallback to OpenAI
        return self.openai_llm, "openai"
    
    async def generate_answer(
        self,
        question: str,
        context_chunks: List[Dict],
        llm_preference: str = "auto"
    ) -> Tuple[str, str]:
        """Generate answer using RAG"""
        
        # Select LLM
        llm, llm_used = self.select_llm(llm_preference, question)
        
        # Prepare context
        context = "\n\n".join([
            f"[Source: {chunk['metadata']['filename']}, Chunk {chunk['metadata']['chunk_index']}]\n{chunk['content']}"
            for chunk in context_chunks
        ])
        
        # Create prompt
        prompt_template = PromptTemplate(
            input_variables=["question", "context"],
            template="""You are a helpful AI assistant. Answer the question based on the provided context.
If the context doesn't contain enough information, say so clearly.

Context:
{context}

Question: {question}

Answer (be concise and cite sources when possible):"""
        )
        
        # Create chain using LCEL
        chain = prompt_template | llm
        
        # Generate answer
        response = await chain.ainvoke({"question": question, "context": context})
        
        return response.content.strip(), llm_used
    
    async def generate_title(self, question: str) -> str:
        """Generate a short title for chat session"""
        
        llm = self.gemini_llm if self.gemini_llm else self.openai_llm
        
        prompt = f"Generate a short 3-5 word title for this question: {question}"
        
        response = await llm.ainvoke(prompt)
        
        return response.content.strip().replace('"', '')