import { NextRequest, NextResponse } from "next/server";
import { searchDocuments } from "@/lib/vectorStore";
import { GoogleGenerativeAI } from "@google/generative-ai";
import OpenAI from "openai";
import { getSchoolById } from "@/lib/database";

const gemini = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || ""
);

const cerebras = new OpenAI({
  apiKey: process.env.CEREBRAS_API_KEY || "",
  baseURL: "https://api.cerebras.ai/v1",
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, history = [], schoolId: bodySchoolId } = body;

    if (!message) {
      return NextResponse.json(
        { error: "message is required" },
        { status: 400 }
      );
    }

    // Get school ID: first from middleware header, then from request body
    const schoolId = request.headers.get("x-request-school-id") || bodySchoolId;
    if (!schoolId) {
      return NextResponse.json(
        { error: "Unauthorized: missing school context" },
        { status: 403 }
      );
    }

    // Get school config
    const school = getSchoolById(schoolId);
    if (!school) {
      return NextResponse.json(
        { error: "School not found" },
        { status: 404 }
      );
    }

    // Step 1: Retrieve relevant documents from vector store
    const searchResults = await searchDocuments(schoolId, message, 5);
    const relevantDocs = searchResults.map((r) => r.content);

    let context = "";
    let useWebSearch = false;

    // Step 2: Use Cerebras to filter and summarize RAG results
    if (relevantDocs.length > 0) {
      const ragPrompt = `
        Given the following retrieved documents and the user's question, determine if these documents contain sufficient information to answer the question.
        If yes, extract and summarize ONLY the relevant information.
        If no, respond with "INSUFFICIENT" and explain why.
        
        Documents:
        ${relevantDocs.join("\n---\n")}
        
        Question: ${message}
      `;

      try {
        const cerebrasResponse = await cerebras.chat.completions.create({
          model: process.env.CEREBRAS_MODEL || "llama3.1-8b",
          messages: [{ role: "user", content: ragPrompt }],
          max_tokens: 500,
        });

        const ragSummary = cerebrasResponse.choices[0]?.message?.content || "";

        if (ragSummary.includes("INSUFFICIENT")) {
          useWebSearch = true;
        } else {
          context = ragSummary;
        }
      } catch (error) {
        console.error("Cerebras error:", error);
        context = relevantDocs.slice(0, 3).join("\n---\n");
      }
    } else {
      useWebSearch = true;
    }

    // Step 3: Web search fallback
    let webResults = "";
    if (useWebSearch && process.env.TAVILY_API_KEY) {
      try {
        const tavilyResponse = await fetch("https://api.tavily.com/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: process.env.TAVILY_API_KEY,
            query: message,
            max_results: 3,
          }),
        });

        const searchData = await tavilyResponse.json();
        webResults = searchData.results
          ?.map((r: { content: string }) => r.content)
          .join("\n---\n") || "";
      } catch (error) {
        console.error("Web search error:", error);
      }
    }

    // Step 4: Generate final response with Gemini
    const systemPrompt = school.systemPrompt || "You are a helpful school assistant.";
    const fullContext = context ? `Information from school database:\n${context}` : "";
    const webContext = webResults ? `Additional web information:\n${webResults}` : "";

    const geminiPrompt = `
${systemPrompt}

${fullContext}

${webContext}

Chat History:
${history
  .map((h: { role: string; content: string }) => `${h.role === "user" ? "Student" : "Assistant"}: ${h.content}`)
  .join("\n")}

Student: ${message}

Instructions:
- Answer based on the provided school and web context.
- If neither provides enough information, politely say you don't know.
- Keep responses concise and helpful.
- Use markdown for readability (bold, lists, code blocks if needed).
`;

    const geminiModel = gemini.getGenerativeModel({ model: process.env.GEMINI_MODEL || "gemini-2.0-flash" });

    const historyForGemini = history.map((h: { role: string; content: string }) => ({
      role: h.role === "user" ? "user" : "model",
      parts: [{ text: h.content }],
    }));

    const chat = geminiModel.startChat({ history: historyForGemini });
    const result = await chat.sendMessage(geminiPrompt);
    const text = result.response.text();

    // Return response with metadata
    return NextResponse.json({
      success: true,
      message: text,
      history: [
        ...history,
        { role: "user", content: message },
        { role: "assistant", content: text },
      ],
      usedRag: !!context,
      usedWebSearch: !!webResults,
    });
  } catch (error) {
    console.error("Widget chat error:", error);
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}
