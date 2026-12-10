# DocuMind AI
[![CI](https://github.com/serenesheikh23/documind/actions/workflows/ci.yml/badge.svg)](https://github.com/serenesheikh23/documind/actions/workflows/ci.yml)

A Retrieval-Augmented Generation (RAG) app where users can upload documents (PDF, TXT, MD) and ask questions about them. The app retrieves relevant text chunks and uses Google Gemini to generate answers with inline citations.

[**Live Demo**](https://documind-serenesheikh.vercel.app)

## 🏗️ Architecture

```text
INGEST: Browser -> Upload -> Extract Text -> Clean/Chunk -> Embed (Gemini) -> Store (Postgres + pgvector)

ASK: Browser -> Question -> Embed Query -> Vector Search (Cosine Distance) -> Build Prompt -> Gemini Generation -> Stream Answer + Citations

## 📸 Screenshots
