import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { MongoClient } from 'mongodb';
import { createLocalEmbedding } from './localEmbedding.js';

const app = express();
const port = Number(process.env.PORT || 8001);
const dbName = process.env.MONGODB_DB || 'project_DB';
const embeddingModel = process.env.EMBEDDING_MODEL || 'dummy-local-json';
const dimensions = Number(process.env.EMBEDDING_DIMENSIONS || 1536);

const mongoClient = new MongoClient(process.env.MONGODB_URI);

app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

function getDb() {
  return mongoClient.db(dbName);
}

function createEmbedding(text) {
  return createLocalEmbedding(text, dimensions);
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, service: 'mongo-vector-api' });
});

app.post('/api/help/search', async (request, response) => {
  try {
    const query = String(request.body?.query || '').trim();

    if (!query) {
      return response.status(400).json({ message: 'query is required', results: [] });
    }

    const queryEmbedding = createEmbedding(query);
    const db = getDb();

    const results = await db.collection('help_embeddings')
      .aggregate([
        {
          $vectorSearch: {
            index: 'help_embedding_vector_index',
            path: 'embedding',
            queryVector: queryEmbedding,
            numCandidates: 100,
            limit: 3
          }
        },
        {
          $project: {
            _id: 0,
            slug: 1,
            title: 1,
            content: 1,
            category: 1,
            score: { $meta: 'vectorSearchScore' }
          }
        }
      ])
      .toArray();

    await db.collection('interaction_history').insertOne({
      userId: request.body?.userId ?? null,
      currentStepId: request.body?.currentStepId ?? null,
      query,
      results: results.map((item) => ({
        slug: item.slug,
        title: item.title,
        score: item.score
      })),
      createdAt: new Date()
    });

    await db.collection('onboarding_logs').insertOne({
      userId: request.body?.userId ?? null,
      eventType: 'semantic_help_search',
      message: `Semantic help search: ${query}`,
      createdAt: new Date()
    });

    response.json({
      source: 'mongodb-vector',
      results: results.map((item) => ({
        ...item,
        source: 'mongodb-vector'
      }))
    });
  } catch (error) {
    console.error(error);
    response.status(500).json({
      message: 'MongoDB vector search failed',
      detail: error.message,
      results: []
    });
  }
});

async function start() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and add your Atlas connection string.');
  }

  await mongoClient.connect();
  await Promise.all([
    getDb().createCollection('onboarding_logs').catch(() => null),
    getDb().createCollection('help_embeddings').catch(() => null),
    getDb().createCollection('interaction_history').catch(() => null)
  ]);

  app.listen(port, () => {
    console.log(`Mongo vector API running at http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
