import { NextRequest, NextResponse } from "next/server";
import { getSchoolById, updateSchool, deleteSchool } from "@/lib/database";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const existing = getSchoolById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "School not found" },
        { status: 404 }
      );
    }

    const success = updateSchool(id, body);
    
    if (!success) {
      return NextResponse.json(
        { error: "Failed to update school" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      school: getSchoolById(id),
    });
  } catch (error) {
    console.error("Update school error:", error);
    return NextResponse.json(
      { error: "Failed to update school" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    const existing = getSchoolById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "School not found" },
        { status: 404 }
      );
    }

    const success = deleteSchool(id);
    
    if (!success) {
      return NextResponse.json(
        { error: "Failed to delete school" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete school error:", error);
    return NextResponse.json(
      { error: "Failed to delete school" },
      { status: 500 }
    );
  }
}
