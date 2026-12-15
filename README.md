# 🎓 DSA.SEEK — YouTube Lecture Semantic Search & RAG

**Find the exact second any Data Structures & Algorithms topic was explained across YouTube video lectures.**

DSA.SEEK is an end-to-end Retrieval-Augmented Generation (RAG) platform that transcribes YouTube lecture playlists, indexes transcript moments into a vector database (**Qdrant**), and allows users to search in natural Hinglish/English. Clicking any search result jumps directly to that exact second inside an embedded video player.

---

## ⚡ Tech Stack

- **Frontend**: React 18, Vite 6, Tailwind CSS v3, Lucide Icons, YouTube IFrame Player API
- **Backend**: FastAPI, Python 3.11, `uv`
- **Embeddings**: SentenceTransformers (`all-MiniLM-L6-v2`, 384-dim)
- **Vector Database**: Qdrant Cloud
- **LLM**: Google Gemini 3.6 Flash (`google-genai`)

---

## 📁 Project Structure

```
dsa-seek/
├── frontend/             # React + Vite + Tailwind CSS App
│   ├── src/
│   │   ├── components/   # Header, SearchForm, ResultsList, AISummary, YouTubePlayer
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── backend/              # FastAPI Backend + RAG Pipeline
    ├── api/              # FastAPI endpoints (/search, /ask, /meta, /stats)
    ├── ytrag/            # Search & Vector Index modules
    ├── transcripts/      # Lecture transcript JSONs
    ├── pyproject.toml
    └── .env
```

---

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend

# Copy environment variables and set your Qdrant & Gemini API keys
cp .env.example .env

# Install dependencies with uv
uv sync

# Start backend server
uv run ytrag serve
```

### 2. Frontend Development Setup

```bash
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

Open **`http://localhost:5173`** (or **`http://127.0.0.1:8000`** for production build) in your browser!
