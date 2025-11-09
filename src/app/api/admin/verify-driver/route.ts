import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(request: NextRequest) {
  try {
    const { driverId, action } = await request.json();

    if (!driverId || !action) {
      return NextResponse.json(
        { error: "Driver ID and action are required" },
        { status: 400 }
      );
    }

    if (!["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Action must be 'approve' or 'reject'" },
        { status: 400 }
      );
    }

    const supabase = supabaseAdmin;

    // Update driver verification status
    const { data, error } = await supabase
      .from("drivers")
      .update({
        verified: action === "approve",
        active: action === "approve", // Set active based on approval
        updated_at: new Date().toISOString(),
      })
      .eq("id", driverId)
      .select()
      .single();

    if (error) {
      console.error("Error updating driver:", error);
      return NextResponse.json(
        { error: "Failed to update driver status" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Driver ${action === "approve" ? "approved" : "rejected"} successfully`,
      driver: data,
    });
  } catch (error) {
    console.error("Verify driver error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}