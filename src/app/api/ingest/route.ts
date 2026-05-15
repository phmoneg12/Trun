import { NextRequest, NextResponse } from "next/server";
import { ingestKnowledgeBase, getAllKnowledgeDocuments, deleteDocument } from "@/lib/vectorStore";
import { getSchoolById } from "@/lib/database";
import { extractTextFromFile, extractTextFromURL, isSupportedFileType } from "@/lib/textExtractor";

// Maximum file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    // Handle multipart file upload
    if (contentType.includes("multipart/form-data")) {
      return handleFileUpload(request);
    }

    // Handle JSON body (text or URL)
    const body = await request.json();
    const { schoolId, content, url } = body;

    if (!schoolId) {
      return NextResponse.json(
        { error: "schoolId is required" },
        { status: 400 }
      );
    }

    // Verify school exists
    const school = getSchoolById(schoolId);
    if (!school) {
      return NextResponse.json(
        { error: "School not found" },
        { status: 404 }
      );
    }

    // URL scraping mode
    if (url) {
      try {
        const extractedText = await extractTextFromURL(url);
        if (!extractedText.trim()) {
          return NextResponse.json(
            { error: "No content could be extracted from the URL" },
            { status: 400 }
          );
        }
        await ingestKnowledgeBase(schoolId, extractedText, "url", url);
        return NextResponse.json({
          success: true,
          message: "URL content ingested successfully",
          sourceType: "url",
          sourceName: url,
        });
      } catch (error: any) {
        return NextResponse.json(
          { error: `Failed to process URL: ${error.message}` },
          { status: 400 }
        );
      }
    }

    // Text content mode
    if (!content) {
      return NextResponse.json(
        { error: "content or url is required" },
        { status: 400 }
      );
    }

    await ingestKnowledgeBase(schoolId, content, "text", "Manual Entry");

    return NextResponse.json({
      success: true,
      message: "Knowledge base ingested successfully",
      sourceType: "text",
      sourceName: "Manual Entry",
    });
  } catch (error) {
    console.error("Ingestion error:", error);
    return NextResponse.json(
      { error: "Failed to ingest knowledge base" },
      { status: 500 }
    );
  }
}

async function handleFileUpload(request: NextRequest): Promise<NextResponse> {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const schoolId = formData.get("schoolId") as string | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!schoolId) {
      return NextResponse.json({ error: "schoolId is required" }, { status: 400 });
    }

    // Verify school exists
    const school = getSchoolById(schoolId);
    if (!school) {
      return NextResponse.json({ error: "School not found" }, { status: 404 });
    }

    // Validate file type
    if (!isSupportedFileType(file.name)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.name}. Supported: PDF, DOCX, TXT, MD, CSV, JSON, XML, HTML` },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum is 10MB.` },
        { status: 400 }
      );
    }

    // Read file buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Extract text from file
    let extractedText: string;
    try {
      extractedText = await extractTextFromFile(buffer, file.name);
    } catch (error: any) {
      return NextResponse.json(
        { error: `Failed to extract text from file: ${error.message}` },
        { status: 400 }
      );
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        { error: "No text content could be extracted from the file" },
        { status: 400 }
      );
    }

    // Ingest the extracted text
    await ingestKnowledgeBase(schoolId, extractedText, "file", file.name);

    return NextResponse.json({
      success: true,
      message: `File "${file.name}" processed and ingested successfully`,
      sourceType: "file",
      sourceName: file.name,
    });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json(
      { error: "Failed to process file upload" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const schoolId = searchParams.get("schoolId");

    if (!schoolId) {
      return NextResponse.json(
        { error: "schoolId is required" },
        { status: 400 }
      );
    }

    // Verify school exists
    const school = getSchoolById(schoolId);
    if (!school) {
      return NextResponse.json(
        { error: "School not found" },
        { status: 404 }
      );
    }

    const documents = getAllKnowledgeDocuments(schoolId);

    return NextResponse.json({
      success: true,
      items: documents.map((doc) => ({
        id: doc.id,
        content: doc.content,
        sourceType: doc.sourceType || "text",
        sourceName: doc.sourceName || "",
        createdAt: doc.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get knowledge error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve knowledge base" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const schoolId = searchParams.get("schoolId");
    const itemId = searchParams.get("id");

    if (!schoolId || !itemId) {
      return NextResponse.json(
        { error: "schoolId and id are required" },
        { status: 400 }
      );
    }

    // Verify school exists
    const school = getSchoolById(schoolId);
    if (!school) {
      return NextResponse.json(
        { error: "School not found" },
        { status: 404 }
      );
    }

    const success = await deleteDocument(schoolId, itemId);

    if (!success) {
      return NextResponse.json(
        { error: "Item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Item deleted successfully",
    });
  } catch (error) {
    console.error("Delete knowledge error:", error);
    return NextResponse.json(
      { error: "Failed to delete knowledge item" },
      { status: 500 }
    );
  }
}
