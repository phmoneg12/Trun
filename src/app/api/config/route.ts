import { NextRequest, NextResponse } from "next/server";
import {
  createSchool,
  getSchoolByDomain,
  getSchoolById,
  updateSchool,
  deleteSchool,
  listSchools,
} from "@/lib/database";

export async function GET() {
  try {
    const schools = listSchools();
    return NextResponse.json({ success: true, schools });
  } catch (error) {
    console.error("List schools error:", error);
    return NextResponse.json(
      { error: "Failed to list schools" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, domain, primaryColor, botName, botAvatar, welcomeMessage, systemPrompt } = body;

    if (!name || !domain) {
      return NextResponse.json(
        { error: "name and domain are required" },
        { status: 400 }
      );
    }

    // Check if domain already exists
    const existing = getSchoolByDomain(domain);
    if (existing) {
      return NextResponse.json(
        { error: "Domain already exists" },
        { status: 400 }
      );
    }

    const id = createSchool({
      name,
      domain,
      primaryColor: primaryColor || "#2563eb",
      botName: botName || "School Assistant",
      botAvatar: botAvatar || "",
      welcomeMessage: welcomeMessage || "Hello! How can I help you today?",
      systemPrompt: systemPrompt || "You are a helpful assistant for a school.",
    });

    return NextResponse.json({
      success: true,
      school: getSchoolById(id),
    });
  } catch (error) {
    console.error("Create school error:", error);
    return NextResponse.json(
      { error: "Failed to create school" },
      { status: 500 }
    );
  }
}
