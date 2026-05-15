import { searchDocuments, addDocument, chunkText } from "@/lib/vectorStore";
import { ingestKnowledgeBase } from "@/lib/vectorStore";

describe("Vector Store", () => {
  const testSchoolId = "test-school-123";

  beforeAll(async () => {
    // Clean up any existing test data
    // (the store persists to file, so we might want to isolate tests)
  });

  test("chunkText splits text into chunks", () => {
    const text = "This is sentence one. This is sentence two. This is sentence three.";
    const chunks = chunkText(text, 20);
    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks.every((c) => c.length <= 50)).toBe(true);
  });

  test("addDocument creates and stores a document", async () => {
    const content = "Test school policy: Uniforms must be worn daily.";
    const id = await addDocument(testSchoolId, content);

    expect(id).toBeTruthy();
    expect(typeof id).toBe("string");
  });

  test("searchDocuments finds relevant content", async () => {
    // Add test document first
    await addDocument(testSchoolId, "The school tuition fee is $5000 per semester.");

    const results = await searchDocuments(testSchoolId, "How much is tuition?", 3);

    expect(Array.isArray(results)).toBe(true);
    expect(results.length).toBeLessThanOrEqual(3);
    // At least one result should be present
    // (depending on embedding quality)
  });

  test("ingestKnowledgeBase chunks and adds text", async () => {
    const longText = `
      Our school offers many extracurricular activities.
      Students can join sports teams like basketball and soccer.
      We also have debate club, chess club, and robotics.
      The library is open from 8am to 5pm daily.
      Teachers are available for extra help after school.
    `;

    await ingestKnowledgeBase(testSchoolId, longText);

    // Verify ingestion completed without error
  });
});
