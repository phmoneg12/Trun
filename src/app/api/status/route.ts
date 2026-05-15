import { NextResponse } from "next/server";
import { listSchools } from "@/lib/database";
import { getAllKnowledgeDocuments } from "@/lib/vectorStore";

export async function GET() {
  try {
    const schools = listSchools();
    let totalKnowledgeItems = 0;

    for (const school of schools) {
      const docs = getAllKnowledgeDocuments(school.id);
      totalKnowledgeItems += docs.length;
    }

    return NextResponse.json({
      success: true,
      data: {
        schoolsCount: schools.length,
        schools: schools.map((s) => ({
          id: s.id,
          name: s.name,
          domain: s.domain,
        })),
        totalKnowledgeItems,
        geminiKey: !!process.env.GEMINI_API_KEY,
        cerebrasKey: !!process.env.CEREBRAS_API_KEY,
        tavilyKey: !!process.env.TAVILY_API_KEY,
        huggingFaceKey: !!process.env.HUGGINGFACE_API_KEY,
      },
    });
  } catch (error) {
    console.error("Status check error:", error);
    return NextResponse.json(
      { error: "Failed to check system status" },
      { status: 500 }
    );
  }
}
