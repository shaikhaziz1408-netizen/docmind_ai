# DocMind AI

Upload a PDF, ask questions about it, get answers grounded in the document's text (RAG).

Not production-hardened — see **Known limitations** before you consider deploying this anywhere real.

## Stack

- **Frontend:** React + Vite + TypeScript + Tailwind, React Router
- **Backend:** Node.js + Express + TypeScript + MongoDB (Mongoose)
- **Auth:** JWT (email/password, bcrypt-hashed)
- **PDF parsing:** `pdf-parse`
- **Embeddings + chat:** OpenAI API (`text-embedding-3-small`, `gpt-4o-mini`)
- **Retrieval:** embeddings stored in MongoDB, cosine similarity computed in Node at query time (no separate vector DB)

## Project structure

```
docmind-ai/
├── backend/
│   └── src/
│       ├── config/       # DB connection
│       ├── models/       # User, Document, Chunk, ChatMessage
│       ├── middleware/   # JWT auth, multer upload, error handling
│       ├── controllers/  # auth, document, chat
│       ├── routes/
│       ├── services/     # pdfService, embeddingService, llmService, retrievalService
│       └── utils/        # chunking, token generation
└── frontend/
    └── src/
        ├── api/          # axios client + typed request functions
        ├── context/       # AuthContext
        ├── components/   # Navbar, Sidebar, PDFViewer, ChatInput, ChatBubble, ProtectedRoute
        └── pages/        # Landing, Login, Register, Dashboard, Upload, Chat
```

## Setup

### Prerequisites
- Node.js 18+ (needs native `fetch`)
- A running MongoDB instance (local or Atlas)
- An OpenAI API key with billing enabled

### Backend

```bash
cd backend
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, OPENAI_API_KEY
npm install
npm run dev             # http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:5000/api
npm install
npm run dev             # http://localhost:5173
```

Open the frontend, register an account, upload a PDF, wait for status to flip to `ready`, then chat.

## How it works

1. Upload → multer saves the PDF to `backend/uploads/`, `pdf-parse` extracts raw text.
2. Text is split into overlapping ~220-word chunks (`utils/chunkText.ts`).
3. Each chunk is embedded via OpenAI and stored in MongoDB alongside the raw vector.
4. On a chat message: the question is embedded, compared against all of that document's chunk embeddings via cosine similarity, top 5 are pulled as context, and sent to the chat model with instructions to answer only from that context.
5. Both the question and answer are saved to `ChatMessage` for history.

## Known limitations (read before relying on this)

- **Upload blocks the request.** PDF parsing + embedding all chunks happens synchronously inside the upload endpoint. A large PDF will make the HTTP request hang for a while. Move this to a background job queue (BullMQ, etc.) if you need it to not block.
- **Retrieval doesn't scale.** Every chat message pulls *all* chunks for a document into memory and scores them one by one in Node. Fine for a document with a few hundred chunks; falls over on large corpora or many concurrent users. Swap in a real vector index (pgvector, Qdrant, MongoDB Atlas Vector Search) if that matters to you.
- **No PDF preview.** `PDFViewer.tsx` exists but the backend doesn't expose a static file route yet — add `app.use('/uploads', express.static(...))` and pass a real URL if you want the actual PDF rendered next to the chat.
- **Scanned/image-only PDFs will fail.** `pdf-parse` only extracts embedded text; there's no OCR step.
- **No rate limiting or upload virus scanning.** Anyone with an account can upload arbitrary PDFs and spend your OpenAI budget.
- **JWT middleware doesn't re-verify the user exists** on every request (only decodes the token) — fine for a demo, not for something where account deletion/ban needs to take effect immediately.
- **No tests.** Nothing here is covered by automated tests.
