import { NextRequest, NextResponse } from "next/server";
import { getSchoolByDomain, getSchoolById } from "@/lib/database";

export async function GET(request: NextRequest) {
  try {
    const schoolIdParam = request.nextUrl.searchParams.get("schoolId");
    const requestDomain = request.headers.get("x-request-domain");
    
    let school;

    // 1. Try schoolId from query param (widget page direct calls)
    if (schoolIdParam) {
      school = getSchoolById(schoolIdParam);
    }

    // 2. Try domain from middleware header
    if (!school && requestDomain) {
      school = getSchoolByDomain(requestDomain);
    }

    // 3. Try domain from request itself
    if (!school) {
      const domain = new URL(request.url).hostname
        || request.headers.get("origin");
      if (domain) {
        school = getSchoolByDomain(domain.split(":")[0]);
      }
    }

    if (!school) {
      return NextResponse.json(
        { error: "School not found - check your configuration" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      config: {
        schoolId: school.id,
        primaryColor: school.primaryColor,
        botName: school.botName,
        botAvatar: school.botAvatar,
        welcomeMessage: school.welcomeMessage,
        systemPrompt: school.systemPrompt,
      },
    });
  } catch (error) {
    console.error("Widget config error:", error);
    return NextResponse.json(
      { error: "Failed to load widget config" },
      { status: 500 }
    );
  }
}
