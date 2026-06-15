import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { MongoClient } from 'mongodb';
import { createLocalEmbedding } from './localEmbedding.js';

const mongoClient = new MongoClient(process.env.MONGODB_URI);

const dbName = process.env.MONGODB_DB || 'project_DB';
const embeddingModel = process.env.EMBEDDING_MODEL || 'dummy-local-json';
const dimensions = Number(process.env.EMBEDDING_DIMENSIONS || 1536);

function createEmbedding(text) {
  return createLocalEmbedding(text, dimensions);
}

async function readHelpDocs() {
  const file = await readFile(new URL('./data/helpDocs.json', import.meta.url), 'utf8');
  return JSON.parse(file);
}

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env and add your Atlas connection string.');
  }

  await mongoClient.connect();
  const db = mongoClient.db(dbName);
  const helpDocs = await readHelpDocs();

  await Promise.all([
    db.createCollection('onboarding_logs').catch(() => null),
    db.createCollection('help_embeddings').catch(() => null),
    db.createCollection('interaction_history').catch(() => null)
  ]);

  const collection = db.collection('help_embeddings');

  for (const doc of helpDocs) {
    const textForEmbedding = `${doc.title}\n${doc.content}`;
    const embedding = createEmbedding(textForEmbedding);

    await collection.updateOne(
      { slug: doc.slug },
      {
        $set: {
          ...doc,
          textForEmbedding,
          embedding,
          embeddingModel,
          dimensions,
          updatedAt: new Date()
        },
        $setOnInsert: {
          createdAt: new Date()
        }
      },
      { upsert: true }
    );
  }

  console.log(`Seeded ${helpDocs.length} help documents into ${dbName}.help_embeddings`);
  await mongoClient.close();
}

seed().catch(async (error) => {
  console.error(error);
  await mongoClient.close();
  process.exit(1);
});
