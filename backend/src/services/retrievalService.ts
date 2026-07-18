import Chunk from "../models/Chunk";
import { Types } from "mongoose";

export const cosineSimilarity = (a: number[], b: number[]): number => {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Naive retrieval: pulls every chunk for a document into memory and scores
 * them with cosine similarity. Fine for a demo (few hundred chunks per doc).
 * Will NOT scale to large documents or large corpora - swap for a real
 * vector index (pgvector / Qdrant / Atlas Vector Search) if that matters.
 */
export const retrieveTopChunks = async (
  documentId: string | Types.ObjectId,
  queryEmbedding: number[],
  topK = 5
): Promise<{ text: string; score: number }[]> => {
  const chunks = await Chunk.find({ document: documentId }).lean();

  const scored = chunks.map((c) => ({
    text: c.text,
    score: cosineSimilarity(queryEmbedding, c.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
};
