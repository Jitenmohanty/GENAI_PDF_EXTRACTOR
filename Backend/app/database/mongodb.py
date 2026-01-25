from pymongo import MongoClient
from pymongo.database import Database
from app.config.settings import settings

class MongoDB:
    client: MongoClient = None
    db: Database = None
    
    @classmethod
    def connect(cls):
        """Connect to MongoDB"""
        try:
            cls.client = MongoClient(settings.MONGODB_URI)
            cls.db = cls.client[settings.MONGODB_DB_NAME]
            # Test connection
            cls.client.admin.command('ping')
            print(f"✅ Connected to MongoDB: {settings.MONGODB_DB_NAME}")
        except Exception as e:
            print(f"❌ MongoDB connection failed: {e}")
            raise e
    
    @classmethod
    def disconnect(cls):
        """Disconnect from MongoDB"""
        if cls.client:
            cls.client.close()
            print("MongoDB connection closed")
    
    @classmethod
    def get_collection(cls, collection_name: str):
        """Get a collection from the database"""
        if cls.db is None:
            cls.connect()
        return cls.db[collection_name]

# Collections
def get_users_collection():
    return MongoDB.get_collection("users")

def get_documents_collection():
    return MongoDB.get_collection("documents")

def get_chat_sessions_collection():
    return MongoDB.get_collection("chat_sessions")

def get_chat_messages_collection():
    return MongoDB.get_collection("chat_messages")