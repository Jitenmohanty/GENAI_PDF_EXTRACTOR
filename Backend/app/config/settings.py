from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "AI Knowledge Base Assistant"
    DEBUG: bool = True
    API_VERSION: str = "v1"

    MONGODB_URI: str
    MONGODB_DB_NAME: str = "GENAI"

    CHROMA_API_KEY: str
    CHROMA_TENANT: str
    CHROMA_DATABASE: str
    CHROMA_COLLECTION_NAME: str = "documents"

    OPENAI_API_KEY: Optional[str] = None
    GOOGLE_API_KEY: Optional[str] = None

    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200
    MAX_TOKENS: int = 4000
    TEMPERATURE: float = 0.7

    MAX_FILE_SIZE: int = 10 * 1024 * 1024
    ALLOWED_EXTENSIONS: list = [".pdf", ".txt", ".md"]

    model_config = {
        "env_file": ".env",
        "case_sensitive": True
    }

settings = Settings()
