# 📄 GenAI PDF Extractor & Chat Assistant

An AI-powered RAG (Retrieval-Augmented Generation) application that allows users to upload PDF documents and interact with them using multiple Large Language Models (LLMs).

## 🚀 Overview

The **GenAI PDF Extractor** is a full-stack application designed to streamline the process of extracting knowledge from PDF files. It leverages cutting-edge AI technologies to provide a seamless chat experience, allowing users to ask questions and get precise answers based on their uploaded documents.

---

## 🛠️ Features

-   **PDF Document Management**: Upload and process multiple PDF files.
-   **Intelligent Extraction**: Uses LangChain and PyPDF for robust text extraction and chunking.
-   **Vector Search**: Utilizes ChromaDB for efficient similarity search of document embeddings.
-   **Multi-LLM Support**: Supports integration with OpenAI and Google GenAI (Gemini).
-   **Persistent Storage**: Stores document metadata and chat history in MongoDB.
-   **Interactive UI**: A modern, responsive React-based interface with Tailwind CSS and Lucide icons.
-   **RAG Pipeline**: Optimized Retrieval-Augmented Generation for context-aware responses.

---

## 💻 Tech Stack

### Backend
-   **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
-   **AI Orchestration**: [LangChain](https://www.langchain.com/)
-   **Vector Database**: [ChromaDB](https://www.trychroma.com/)
-   **Database**: [MongoDB](https://www.mongodb.com/)
-   **LLMs**: OpenAI (GPT-4/3.5), Google Gemini
-   **PDF Processing**: PyPDF

### Frontend
-   **Framework**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **Icons**: [Lucide React](https://lucide.dev/)
-   **API Client**: Axios

---

## 📂 Project Structure

```text
Gen_Ai_PDF_Extractor/
├── Backend/                 # FastAPI Backend
│   ├── app/
│   │   ├── api/             # API Routes (Chat, Documents)
│   │   ├── config/          # Settings & Environment configs
│   │   ├── database/        # MongoDB & Vector DB connections
│   │   ├── models/          # Pydantic & MongoDB models
│   │   ├── services/        # Business logic (LLM, Vector, Chat services)
│   │   └── utils/           # Helper functions
│   ├── main.py              # Application entry point
│   └── requirements.txt     # Python dependencies
├── frontend/                # React Frontend
│   ├── src/
│   │   ├── components/      # UI Components
│   │   ├── pages/           # Page layouts
│   │   ├── services/        # API integration
│   │   └── assets/          # Static assets
│   ├── package.json         # Node dependencies
│   └── vite.config.js       # Vite configuration
└── README.md                # Project documentation
```

---

## ⚙️ Getting Started

### Prerequisites

-   [Python 3.9+](https://www.python.org/)
-   [Node.js 18+](https://nodejs.org/)
-   [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) or local MongoDB instance
-   API Keys for OpenAI and/or Google GenAI

### Backend Setup

1.  **Navigate to the Backend directory**:
    ```bash
    cd Backend
    ```
2.  **Create a virtual environment**:
    ```bash
    python -m venv venv
    source venv/bin/activate  # On Windows: venv\Scripts\activate
    ```
3.  **Install dependencies**:
    ```bash
    pip install -r requirements.txt
    ```
4.  **Configure environment variables**:
    Create a `.env` file in the `Backend` directory and add the following:
    ```env
    # LLM API Keys
    OPENAI_API_KEY=your_openai_key
    GOOGLE_API_KEY=your_google_key

    # Database
    MONGODB_URI=your_mongodb_connection_string
    
    # Chroma Config
    CHROMA_API_KEY=your_chroma_key
    CHROMA_DATABASE=GENAI_PDF_EXTRACTOR

    # RAG Settings
    CHUNK_SIZE=1000
    CHUNK_OVERLAP=200
    ```
5.  **Run the server**:
    ```bash
    python -m app.main
    ```

### Frontend Setup

1.  **Navigate to the frontend directory**:
    ```bash
    cd frontend
    ```
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Run the development server**:
    ```bash
    npm run dev
    ```

---

## 🧠 How It Works (RAG Flow)

The application follows a standard **Retrieval-Augmented Generation (RAG)** pipeline:

1.  **Ingestion**: When a PDF is uploaded, it's processed using `PyPDFLoader`.
2.  **Chunking**: The document is split into smaller chunks (default: 1000 chars) with overlap to preserve context.
3.  **Embedding**: Chunks are converted into vector embeddings using `SentenceTransformers`.
4.  **Vector Store**: These embeddings are stored in **ChromaDB**.
5.  **Retrieval**: When a user asks a question, the system searches ChromaDB for the most relevant document chunks.
6.  **Augmentation**: The relevant chunks are added to the prompt as context.
7.  **Generation**: The LLM (OpenAI or Gemini) generates a response based *only* on the provided context, ensuring accuracy and reducing hallucinations.

---

## 🔌 API Endpoints

### Documents
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/documents/upload` | Upload and process a PDF/TXT/MD file |
| `GET` | `/api/v1/documents` | List all uploaded documents |
| `GET` | `/api/v1/documents/{id}` | Get specific document details |
| `DELETE` | `/api/v1/documents/{id}` | Delete a document and its embeddings |

### Chat
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/v1/chat/query` | Ask a question (RAG-powered) |
| `GET` | `/api/v1/chat/history/{session_id}` | Retrieve chat history for a session |
| `GET` | `/api/v1/chat/sessions/{user_id}` | List all chat sessions for a user |

---

## 🛡️ License

Distributed under the MIT License.

---

## 🤝 Contributing

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request
