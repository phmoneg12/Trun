import fs from "fs";
import path from "path";
import crypto from "crypto";
import { ContentSourceType } from "@/types";

function generateId(): string {
  return crypto.randomUUID();
}

export interface DocumentVector {
  id: string;
  content: string;
  embedding: number[];
  schoolId: string;
  sourceType: ContentSourceType;
  sourceName: string;
  createdAt: Date;
}

interface VectorStoreData {
  documents: DocumentVector[];
}

const STORE_PATH = process.env.VECTOR_STORE_PATH || "./data/vectorstore.json";

let store: VectorStoreData = { documents: [] };

function ensureDataDir(): void {
  const dir = path.dirname(STORE_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadStore(): void {
  ensureDataDir();
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, "utf-8");
      const data = JSON.parse(raw);
      store = {
        documents: data.documents.map((doc: any) => ({
          ...doc,
          createdAt: new Date(doc.createdAt),
        })),
      };
    } catch (error) {
      console.error("Failed to load vector store:", error);
      store = { documents: [] };
    }
  }
}

function saveStore(): void {
  ensureDataDir();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}

// Initialize on load
loadStore();

export async function getEmbedding(text: string): Promise<number[]> {
  const HF_API_KEY = process.env.HUGGINGFACE_API_KEY;
  const MODEL_ID = "sentence-transformers/all-MiniLM-L6-v2";

  // If no API key, return simple hash-based embedding (for demo only)
  if (!HF_API_KEY) {
    return simpleHashEmbedding(text);
  }    try {
    const response = await fetch(
      `https://router.huggingface.co/hf-inference/models/${MODEL_ID}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${HF_API_KEY}`,
        },
        body: JSON.stringify({ inputs: text, normalize: true }),
      }
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new Error(`HF API error (${response.status}): ${errorBody || response.statusText}`);
    }

    const data = await response.json();
    // Response is an array of arrays (one per input)
    return data[0];
  } catch (error) {
    console.error("HuggingFace API error:", error);
    if (String(error).includes("does not have sufficient permissions")) {
      console.warn(
        "HINT: Your HuggingFace token lacks inference permissions. " +
        "Create a new token at https://huggingface.co/settings/tokens " +
        "with 'Make calls to the inference API' enabled."
      );
    }
    return simpleHashEmbedding(text);
  }
}

// Fallback: generate a deterministic pseudo-embedding from text (not semantically meaningful but works for demo)
function simpleHashEmbedding(text: string): number[] {
  const words = text.toLowerCase().split(/\s+/);
  const dimension = 384; // Same as MiniLM
  const embedding = new Array(dimension).fill(0);

  for (let i = 0; i < words.length; i++) {
    let hash = 0;
    for (let j = 0; j < words[i].length; j++) {
      hash = (hash << 5) - hash + words[i].charCodeAt(j);
      hash |= 0;
    }
    // Spread across dimensions
    for (let d = 0; d < dimension; d++) {
      embedding[d] += Math.sin(hash * (d + 1)) * 0.1;
    }
  }

  // Normalize
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  if (magnitude > 0) {
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] /= magnitude;
    }
  }

  return embedding;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
  }
  return dotProduct; // Already normalized vectors, dot product is cosine similarity
}

export async function addDocument(
  schoolId: string,
  content: string,
  sourceType: ContentSourceType = "text",
  sourceName: string = ""
): Promise<string> {
  const embedding = await getEmbedding(content);
  const doc: DocumentVector = {
    id: generateId(),
    content,
    embedding,
    schoolId,
    sourceType,
    sourceName,
    createdAt: new Date(),
  };
  store.documents.push(doc);
  saveStore();
  return doc.id;
}

export async function bulkAddDocuments(
  schoolId: string,
  contents: string[],
  sourceType: ContentSourceType = "text",
  sourceName: string = ""
): Promise<string[]> {
  const ids: string[] = [];
  for (const content of contents) {
    const id = await addDocument(schoolId, content, sourceType, sourceName);
    ids.push(id);
  }
  return ids;
}

export async function searchDocuments(
  schoolId: string,
  query: string,
  limit: number = 5
): Promise<{ id: string; content: string; score: number }[]> {
  const queryEmbedding = await getEmbedding(query);

  const results = store.documents
    .filter((doc) => doc.schoolId === schoolId)
    .map((doc) => ({
      id: doc.id,
      content: doc.content,
      score: cosineSimilarity(queryEmbedding, doc.embedding),
    }))
    .filter((result) => result.score > 0.2) // Threshold for relevance
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}

export function getAllDocuments(schoolId: string): DocumentVector[] {
  return store.documents.filter((doc) => doc.schoolId === schoolId);
}

export function getAllKnowledgeDocuments(schoolId: string): DocumentVector[] {
  return getAllDocuments(schoolId);
}

export async function deleteDocument(schoolId: string, docId: string): Promise<boolean> {
  const index = store.documents.findIndex(
    (doc) => doc.schoolId === schoolId && doc.id === docId
  );
  if (index === -1) return false;
  store.documents.splice(index, 1);
  saveStore();
  return true;
}

export function chunkText(text: string, chunkSize: number = 500): string[] {
  const chunks: string[] = [];
  const sentences = text.match(/[^.!?。！？]+[.!?。！？]*/g) || [text];

  let currentChunk = "";
  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length > chunkSize && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = sentence;
    } else {
      currentChunk += sentence;
    }
  }
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

export async function ingestKnowledgeBase(
  schoolId: string,
  rawText: string,
  sourceType: ContentSourceType = "text",
  sourceName: string = ""
): Promise<void> {
  const chunks = chunkText(rawText);
  await bulkAddDocuments(schoolId, chunks, sourceType, sourceName);
}
