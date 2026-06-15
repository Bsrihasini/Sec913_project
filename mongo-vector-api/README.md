# MongoDB Vector Help Search

This small Node API gives your existing React Help Center a MongoDB Atlas Vector Search backend using dummy local JSON embeddings. No OpenAI key is required.

## Collections

Create these inside database `project_DB`:

- `onboarding_logs`
- `help_embeddings`
- `interaction_history`

Your current `project(1)` collection can stay as-is, but the required collection names above should also exist.

## Atlas Vector Index

Create an Atlas Vector Search index on:

- Database: `project_DB`
- Collection: `help_embeddings`
- Index name: `help_embedding_vector_index`
- JSON definition: copy from `vector-index.json`

The index uses `embedding` as the vector field, `1536` dimensions, and cosine similarity. Keep `EMBEDDING_DIMENSIONS=1536` in `.env` unless you also change `vector-index.json`.

## Run

```bash
cd mongo-vector-api
npm install
copy .env.example .env
npm run seed
npm start
```

Edit only this value in `.env`:

```txt
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

The seed data lives in:

```txt
data/helpDocs.json
```

Then test from your React app Help Center with:

- `How to complete onboarding`
- `Steps to configure profile`

The frontend already calls:

```txt
POST http://localhost:8001/api/help/search
```
