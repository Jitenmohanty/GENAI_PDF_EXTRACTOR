from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid ObjectId")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, field_schema):
        field_schema.update(type="string")

class DocumentMetadata(BaseModel):
    filename: str
    file_type: str
    file_size: int
    total_chunks: int
    uploaded_by: str
    
class DocumentCreate(BaseModel):
    filename: str
    file_type: str
    file_size: int
    uploaded_by: str = "default_user"

class DocumentResponse(BaseModel):
    id: str = Field(alias="_id")
    filename: str
    file_type: str
    file_size: int
    total_chunks: int
    uploaded_by: str
    created_at: datetime
    status: str = "processed"
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class DocumentListResponse(BaseModel):
    documents: List[DocumentResponse]
    total: int